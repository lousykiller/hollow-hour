// node tests/play/hits.mjs [suet,nettle,thorne,latch,keeper] [WxH] : hitting back at every boss in the built game, by touch, on a phone. Pictures in .shots/hit-*.png
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs'; import { BOSSES } from '../foes/brains.js';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const who = (process.argv[2] || 'suet,nettle,thorne,latch,keeper').split(','), [w, h] = (process.argv[3] || '844x390').split('x').map(Number); mkdirSync('.shots', { recursive: true }); const s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
// where you stand, where they are, and the moment that is held open while the phone (or a slow test machine) catches up
const AT = {
  suet: { p: [-14, 0, -13.5], f: [-14, 0, -15.4], hold: 'Object.assign(f, { mode: "stunned", modeT: 1, _stun: 60, _bonk: 0, _tell: 0, tell: 0, _fury: 2 })', label: 'BONK HIM', ok: 'f._bonk === 1 && f._fury < 2' },
  nettle: { p: [-14, 5, 7.6], f: [-15, 5, 6.5], hold: 'f._wait = 0; f._bl = 60; B.t = Math.max(B.t, 60); B.hitAt = undefined', label: 'SPIN HER', ok: 'f._spin > 0' },
  thorne: { p: [-14.5, 0, -46.5], f: [-14.5, 0, -51], hold: 'Object.assign(f, { _wait: 0, _brk: 0, _gagT: 0, _rch: null, _see: { pid: id, t: 0, x: P.x, y: 0, z: P.z }, mode: "lunge", modeT: 0.35 }); B.hitAt = undefined', label: 'THROW SNOW', ok: 'f._ball || f._wait > 0' },
  latch: { p: [20, 0, -6.5], f: [20, 0, -10], hold: 'B.tap = 99; B.swap = 99; B.stop = 0; B.still = 0; f._tap = { pid: id, t: 0.5 }; f.mode = "bow"', label: 'BOW BACK', ok: 'f._cour > 0' },
  keeper: { p: [3.2, 20, -13.2], f: null, hold: 'B.t = Math.max(B.t, 30); B.slam = null; f._rec = 9; B.fist = { x: 2, z: -14.8, t: 9 }; B.hand = 0; B.hitAt = undefined', label: 'KICK IT', ok: 'B.ow > 0' },
};
const one = async id => {
  const A = AT[id], F = BOSSES[id], errs = [], c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +process.env.DPR || 1, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(40000); p.on('pageerror', e => errs.push(e.stack.slice(0, 400))); p.on('console', m => { if (/^actors: /.test(m.text())) errs.push(m.text().slice(0, 300)); }); // the actors swallow their own errors and only warn
  const shot = n => p.screenshot({ path: `.shots/hit-${id}-${n}.png` }), need = (ok, what) => { if (!ok) throw Error(what); }, run = js => p.evaluate(`(() => { const g = __hh.game, api = g.sim.api, S = g.sim.state, id = g.session.pid, P = S.players[id], B = S.boss, f = S.foes['${id}']; ${js} })()`);
  try {
    await p.goto(s.url + '?q=1&explore'); await p.getByText('Play solo').tap(); await p.locator('.start').tap({ timeout: 90000 }); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 90000 });
    await p.waitForFunction('__hh.game.state.scene && !__hh.game.state.scene.data.wait', null, { timeout: 30000 }).then(() => p.evaluate('__hh.game.sim.api.endScene()')).catch(() => {});
    await run(`S.scene = null; S.lesson = S.visit = S.chase = null; for (const d of Object.values(S.doors)) d.locked = 0; Object.assign(S.flags, ${JSON.stringify(F.flags || {})}, { suet_met: 1, nettle_met: 1, latch_met: 1, lesson_suet: 1, lesson_nettle: 1, lesson_latch: 1, lesson_thorne: 1, lesson_hand: 1, thorne_met: 1 }); S.settings.nofoes = 0; S.cp = '${F.cp}'; S.step = '${F.step}'; S.act = ${+F.step[1]}; S.stepT = 30; for (const k in S.lights) { S.puz.plan.rooms[k] = 1; } api.tp(id, ${A.p}, 0); P.torch = true;`);
    await p.waitForSelector('.carded', { state: 'attached', timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => !document.querySelector('.carded'), null, { timeout: 40000 });
    if (id === 'suet') await run('if (f) f._br = 0'); await p.waitForFunction(`__hh.game.sim.state.boss?.id === '${id}'`, null, { timeout: 60000 }); if (id === 'keeper') await p.waitForFunction('!__hh.game.sim.state.boss.rest', null, { timeout: 60000 }).catch(() => {});
    await run(`B.rest = 0; B.t = Math.max(B.t, 3); clearInterval(window.__h); window.__h = setInterval(() => { const g = __hh.game, S = g.sim.state, id = g.session.pid, P = S.players[id], B = S.boss, f = S.foes['${id}']; if (!B || !f || S.scene) return; P.safe = S.t + 5; ${A.f ? `f.x = ${A.f[0]}; f.y = ${A.f[1]}; f.z = ${A.f[2]}; ` : ''}if (!P.stats.hits) { ${A.hold}; } }, 30); api.tp(id, ${A.p}, 0);`);
    if (id === 'latch') await p.locator('.hh-round.torch').tap(); // in the light he is held, and does not bow
    const btn = p.locator('.hh-round.ctx.on'); await p.waitForFunction(l => document.querySelector('.hh-round.ctx.on b')?.textContent === l, A.label); await p.waitForTimeout(700); await shot('1'); await btn.tap(); await p.waitForFunction(`(() => { const S = __hh.game.sim.state, B = S.boss, f = S.foes['${id}']; return S.players[__hh.game.session.pid].stats.hits === 1 && (${A.ok}); })()`, null, { timeout: 15000 });
    for (const n of [2, 3, 4]) { await shot(n); await p.waitForTimeout(150); } need(!errs.length, errs[0]); console.log(id, 'ok');
  } catch (e) { bad++; console.log(id, 'failed\n  ', String(e.message).split('\n')[0], errs[0] || ''); await shot('bad').catch(() => {}); console.log('  ', await run('return JSON.stringify([S.step, S.scene?.id, P.st, P.x, P.y, P.z, B && { id: B.id, rest: B.rest, t: B.t, hit: B.hit }, f && { m: f.mode, x: f.x, z: f.z }])').catch(() => '')); }
  await c.close();
};
for (const id of who) await one(id); await b.close(); s.close?.(); process.exit(bad ? 1 : 0);
