// node tests/play/boot.mjs : the built page, solo, on a phone-sized screen: title, lobby, load, walk. Screenshots in .shots/boot-*.png
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
mkdirSync('.shots', { recursive: true }); const s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await c.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.stack?.slice(0, 500))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
const shot = n => p.screenshot({ path: `.shots/boot-${n}.png` }), t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s';
let fail = null; try {
  await p.goto(s.url + '?q=0'); await p.waitForFunction('window.__hh', null, { timeout: 10000 }); await p.waitForTimeout(600); await shot('title');
  await p.getByText('Play solo').tap({ timeout: 9000 }); await p.waitForTimeout(500); await shot('lobby'); console.log('lobby', at());
  await p.getByText('Go inside').tap({ timeout: 9000 }); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 70000 }); console.log('playing', at()); await p.waitForTimeout(2500); await shot('play');
  const z0 = await p.evaluate('__hh.game.mover.z'); await p.keyboard.down('KeyW'); await p.waitForTimeout(2500); await p.keyboard.up('KeyW'); const z1 = await p.evaluate('__hh.game.mover.z'); if (!(z0 - z1 > 0.5)) throw new Error(`did not walk: ${z0} to ${z1}`); console.log('walked', (z0 - z1).toFixed(1), 'm'); await shot('walk');
  for (const e of await p.evaluate('__hh.game.sim.errors')) errs.push('sim: ' + e);
} catch (e) { fail = e.message.slice(0, 400); await shot('fail').catch(() => {}); }
await b.close(); s.close(); for (const e of new Set(errs)) console.log('ERROR', e); if (fail) console.log('FAIL', fail); console.log(fail || errs.length ? 'boot failed' : 'boot ok'); process.exit(fail || errs.length ? 1 : 0);
