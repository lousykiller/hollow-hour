// node tests/play/scenes.mjs power[,title...] [--size 390x844] : each scene inside the real built game: how it starts, how it hands back to the player. .shots/scene-<k>-*.png
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { serveDist } from '../../tools/serve.mjs'; import { SCENES } from '../../src/shared/scenes.js';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const i = process.argv.indexOf('--size'), [width, height] = (i > 0 ? process.argv[i + 1] : '844x390').split('x').map(Number);
// where the story stands just before each one
const BEFORE = {
  truth: a => { const s = a.api.state, me = Object.keys(s.players)[0]; a.goto('a6_film'); a.at('ws_projector', 0, 1.2); s.catches.push({ pid: me, by: 'hush', room: 'foyer', x: 1.6, y: 0, z: 10.4, t: 300 }, { pid: me, by: 'hush', room: 'parlor', x: -13.4, y: 0, z: 10.2, t: 420 }); s.flags.film_done = 1; },
  odette: a => { const s = a.api.state; a.goto('a6_give'); a.at('ws_hush', 0, -1.6); s.flags.giver = Object.keys(s.players)[0]; s.flags.hush_voice = 1; },
  lift: a => { a.goto('a6_fold'); a.at('ws_hush', 0, -1.6); a.api.state.flags.fold_done = 1; },
  title: a => { a.goto('a0_enter'); a.place('sp_foyer'); },
  power: a => { a.lights(); const z = a.api.state.puz.fuses; z.K = 'copper'; z.G = 'glass'; z.U = 'iron'; a.goto('a2_valve'); a.at('ce_fusebox', 0, -1.6); a.api.state.flags.power_on = 1; a.api.lightsAll('on'); },
};
const s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await (await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })).newPage(), errs = [];
p.on('pageerror', e => errs.push(e.stack.slice(0, 400))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
await p.goto(s.url + '?q=0'); await p.getByText('Play solo').tap(); await p.locator('.start').tap(); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 60000 });
await p.waitForFunction('__hh.game.state.scene && !__hh.game.state.scene.data.wait', null, { timeout: 30000 }); await p.evaluate('__hh.game.sim.api.endScene()'); await p.waitForTimeout(900);
for (const k of (process.argv[2] || 'power').split(',')) {
  await p.evaluate(([f]) => { const g = __hh.game, api = g.sim.api, S = api.state, id = g.session.pid; (0, eval)(f)({ api, goto: s => api.goto(s), lights() { S.lights.cellar = 'dim'; }, at(k, dx, dz) { const q = api.anchors[k]; api.tp(id, q.x + dx, q.y, q.z + dz, Math.PI); }, place(k) { const q = api.anchors[k + '_0']; api.tp(id, q.x, q.y, q.z, 0); } }); }, [String(BEFORE[k])]);
  await p.waitForFunction(k => __hh.game.state.scene?.k === k, k, { timeout: 9000 }).catch(() => errs.push(k + ' never started')); const d = SCENES[k].dur;
  await p.waitForFunction(t => !__hh.game.state.scene || __hh.game.state.t - __hh.game.state.scene.t0 > t, d - 1.2, { timeout: 90000 }); await p.screenshot({ path: `.shots/scene-${k}-a.png` });
  await p.waitForFunction('!__hh.game.state.scene', null, { timeout: 90000 }); for (const n of [0, 1, 2, 3]) { await p.screenshot({ path: `.shots/scene-${k}-${'bcde'[n]}.png` }); await p.waitForTimeout(250); }
  console.log(k, 'done', await p.evaluate(() => { const S = __hh.game.state, m = Object.values(S.players)[0]; return [S.step, m.st, m.room, S.chase?.id, S.chase?.ph, __hh.audio.score?.stats().want].join(' '); }));
}
for (const e of await p.evaluate('__hh.game.sim.errors')) errs.push('sim: ' + e);
await b.close(); s.close(); for (const e of new Set(errs)) console.log('ERROR', e); console.log(errs.length ? 'scenes failed' : 'scenes ok'); process.exit(errs.length ? 1 : 0);
