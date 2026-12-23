// node tests/play/boot.mjs : the built page, solo, on a phone-sized screen: title, lobby, load, walk. Screenshots in .shots/boot-*.png
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
mkdirSync('.shots', { recursive: true }); const s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await c.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.stack?.slice(0, 500))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
const shot = n => p.screenshot({ path: `.shots/boot-${n}.png` }), t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s';
let fail = null; try {
  await p.goto(s.url + '?q=0&gate'); await p.waitForFunction('window.__hh', null, { timeout: 10000 }); await p.waitForTimeout(600); await shot('gate');
  await p.locator('.fr-wake').tap(); await p.waitForFunction('__hh.audio.stats().state === "running" && __hh.audio.score.playing() === "title"', null, { timeout: 9000 }); console.log('the first touch started the music', at()); await p.waitForSelector('.fr-wake', { state: 'detached' }); await p.waitForTimeout(900); await shot('title');
  await p.getByText('Play solo').tap({ timeout: 9000 }); await p.waitForTimeout(500); await shot('lobby'); console.log('lobby', at());
  await p.getByText('Go inside').tap({ timeout: 45000 }); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 70000 }); console.log('playing', at()); 
  await p.waitForFunction('__hh.game.state.scene?.k==="intro" && !__hh.game.state.scene.data.wait', null, { timeout: 30000 }); const t1 = await p.evaluate('__hh.game.state.t'); await p.waitForFunction('__hh.game.state.t - __hh.game.state.scene.t0 > 6', null, { timeout: 30000 }); await shot('intro'); if (await p.evaluate('document.querySelector(".hh-cine .cap.on") === null')) throw new Error('no caption in the intro');
  if (process.argv.includes('--film')) for (const T of process.argv.includes('--all') ? [12, 20, 25, 34, 50, 57, 66, 69, 74] : [20]) { await p.waitForFunction(`!__hh.game.state.scene || __hh.game.state.t - __hh.game.state.scene.t0 > ${T}`, null, { timeout: 90000 }); await shot('intro-' + T); }
  await p.locator('.hh-cine .skip').tap({ timeout: 9000 }); await p.waitForFunction('!__hh.game.state.scene', null, { timeout: 9000 }); console.log('intro skipped', at(), 'after', ((await p.evaluate('__hh.game.state.t')) - t1).toFixed(1), 's'); await p.waitForTimeout(2500); await shot('play');
  const z0 = await p.evaluate('__hh.game.mover.z'); await p.keyboard.down('KeyW'); await p.waitForTimeout(2500); await p.keyboard.up('KeyW'); const z1 = await p.evaluate('__hh.game.mover.z'); if (!(z0 - z1 > 0.5)) throw new Error(`did not walk: ${z0} to ${z1}`); console.log('walked', (z0 - z1).toFixed(1), 'm'); await shot('walk');
  for (const e of await p.evaluate('__hh.game.sim.errors')) errs.push('sim: ' + e);
} catch (e) { fail = e.message.slice(0, 400); await shot('fail').catch(() => {}); }
await b.close(); s.close(); for (const e of new Set(errs)) console.log('ERROR', e); if (fail) console.log('FAIL', fail); console.log(fail || errs.length ? 'boot failed' : 'boot ok'); process.exit(fail || errs.length ? 1 : 0);
