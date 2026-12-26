// node tests/play/home.mjs [WxH] : the residents at rest, in the built game, two chapters later: the cook takes his spoon, Nanny sits in her nursery, the butler at his door. Pictures in .shots/home-*.png
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const [w, h] = (process.argv[2] || '844x390').split('x').map(Number); mkdirSync('.shots', { recursive: true }); const s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), errs = [];
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +process.env.DPR || 1, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', e => errs.push(e.stack.slice(0, 400))); p.on('console', m => { if (/actors:/.test(m.text())) errs.push(m.text()); });
const run = js => p.evaluate(`(() => { const g = __hh.game, api = g.sim.api, S = g.sim.state, id = g.session.pid, P = S.players[id]; ${js} })()`), need = (ok, what) => { if (!ok) throw new Error(what); console.log('ok', what); };
let bad = 0; try {
  await p.goto(s.url + '?q=1&explore'); await p.getByText('Play solo').tap(); await p.locator('.char').first().tap({ timeout: 90000 }); await p.locator('.start').tap({ timeout: 90000 }); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 90000 });
  await p.waitForFunction('__hh.game.state.scene && !__hh.game.state.scene.data.wait', null, { timeout: 30000 }).then(() => p.evaluate('__hh.game.sim.api.endScene()')).catch(() => {});
  await run(`S.scene = null; S.lesson = S.visit = S.chase = null; for (const d of Object.values(S.doors)) d.locked = 0; Object.assign(S.flags, { hunt1_done: 1, power_on: 1, cook_done: 1, suet_calm: 1, over_suet: 1, suet_rest: 1, nettle_calm: 1, over_nettle: 1, nettle_rest: 1, carry_done: 1, thorne_calm: 1, over_thorne: 1, thorne_rest: 1, latch_pinned: 1, over_latch: 1, latch_rest: 1 }); for (const k in S.puz.case) S.puz.case[k].done = 1; api.lightsAll('on'); S.step = 'a5_wind'; S.act = 5; api.give('k_spoon'); P.torch = 1; if (!S.found.includes('k_spoon')) S.found.push('k_spoon');`);
  await p.waitForTimeout(9000); // the chapter card
  for (const [who, x, y, z, yaw] of [['suet', -14.6, 0, -12.4, -2.21], ['nettle', -15.4, 5, 7.3, 1.3], ['latch', 18.2, 0, -15.6, -0.57]]) {
    await run(`P.safe = S.t + 99; api.tp(id, ${x}, ${y}, ${z}, ${yaw});`); await p.waitForTimeout(6000); const n = await run(`const n = S.npcs.${who}; return n && [n.mode, Math.hypot(n.x - P.x, n.z - P.z)];`); need(n && n[1] < 6, `${who} is at home, ${n?.[0]}`); await p.screenshot({ path: `.shots/home-${who}.png` });
    if (who === 'suet') { const own = await run(`return Object.keys(S.foes).join()`); need(!/suet|nettle|latch/.test(own), 'and none of them hunts: ' + own); }
  }
  need(!errs.length, 'no errors ' + (errs[0] || ''));
} catch (e) { bad = 1; console.log('failed:', String(e.message).split('\n')[0], errs[0] || ''); await p.screenshot({ path: '.shots/home-bad.png' }).catch(() => {}); }
await b.close(); s.close?.(); console.log(bad ? 'home failed' : 'home ok'); process.exit(bad);
