// node tests/play/again.mjs : a phone that has watched the opening to the end gets the short one. .shots/again-*.png
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { serveDist } from '../../tools/serve.mjs'; import { SCENES } from '../../src/shared/scenes.js';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), errs = [], D = SCENES.intro;
const night = async (tag) => { // from the front door to walking about; returns how far in the picture began
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.stack.slice(0, 400))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await p.goto(s.url + '?q=0'); await p.getByText('Play solo').tap(); await p.locator('.char').first().tap({ timeout: 90000 }); await p.locator('.start').tap(); await p.waitForFunction('__hh.game?.state.scene && !__hh.game.state.scene.data.wait', null, { timeout: 90000 });
  const from = await p.evaluate('__hh.game.state.t - __hh.game.state.scene.t0'); await p.waitForTimeout(1500); await p.screenshot({ path: `.shots/again-${tag}.png` });
  await p.waitForFunction('!__hh.game.state.scene', null, { timeout: 120000 }); await p.waitForTimeout(600); await p.screenshot({ path: `.shots/again-${tag}-end.png` }); const st = await p.evaluate('Object.values(__hh.game.state.players)[0].st'); if (st !== 'ok') errs.push(tag + ': left as ' + st); await p.close(); return from;
};
const one = await night('first'), two = await night('second'); console.log('first night starts at', one.toFixed(1), 's, the second at', two.toFixed(1), 's of', D.dur);
if (one > 3) errs.push('the first night was cut short'); if (two < D.again || two > D.again + 3) errs.push('the second night did not get the short opening');
await b.close(); s.close(); for (const e of new Set(errs)) console.log('ERROR', e); console.log(errs.length ? 'again failed' : 'again ok'); process.exit(errs.length ? 1 : 0);
