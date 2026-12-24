// node tests/play/scenes.mjs power[,title...] [--size 390x844] : each scene inside the real built game: how it starts, how it hands back to the player. .shots/scene-<k>-*.png
import { serveDist } from '../../tools/serve.mjs'; import { SCENES } from '../../src/shared/scenes.js'; import { BEFORE, chrome } from './before.mjs';
const i = process.argv.indexOf('--size'), [width, height] = (i > 0 ? process.argv[i + 1] : '844x390').split('x').map(Number);
const s = await serveDist(), b = await chrome(), p = await (await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })).newPage(), errs = [];
p.on('pageerror', e => errs.push(e.stack.slice(0, 400))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
await p.goto(s.url + '?q=0'); await p.getByText('Play solo').tap(); await p.locator('.char').first().tap({ timeout: 90000 }); await p.locator('.start').tap(); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 60000 });
await p.waitForFunction('__hh.game.state.scene && !__hh.game.state.scene.data.wait', null, { timeout: 30000 }); await p.evaluate('__hh.game.sim.api.endScene()'); await p.waitForTimeout(900);
for (const id of (process.argv[2] || 'power').split(',')) { const k = id.split(':')[0];
  await p.evaluate(([f]) => { const g = __hh.game, api = g.sim.api, S = api.state, id = g.session.pid; (0, eval)(f)({ api, goto: s => api.goto(s), lights() { S.lights.cellar = 'dim'; }, at(k, dx, dz, yaw = Math.PI) { const q = api.anchors[k]; api.tp(id, q.x + dx, q.y, q.z + dz, yaw); }, use(k) { g.sim.intent(id, { t: 'use', id: k }); }, place(k) { const q = api.anchors[k + '_0']; api.tp(id, q.x, q.y, q.z, 0); } }); }, [String(BEFORE[id])]);
  await p.waitForFunction(k => __hh.game.state.scene?.k === k, k, { timeout: 15000 }).catch(() => errs.push(k + ' never started')); const d = await p.evaluate('__hh.game.state.scene?.dur') || SCENES[k].dur;
  if (SCENES[k].free) { // the players keep their feet
    await p.waitForFunction(t => !__hh.game.state.scene || __hh.game.state.t - __hh.game.state.scene.t0 > t, d * 0.4, { timeout: 60000 }); await p.screenshot({ path: `.shots/scene-${k}-m.png` });
    const at = () => p.evaluate(() => { const q = Object.values(__hh.game.state.players)[0]; return [q.x, q.z, q.st]; }), a = await at(); await p.keyboard.down('KeyS'); await p.waitForTimeout(700); await p.keyboard.up('KeyS'); await p.waitForTimeout(200); const b = await at(); console.log(k, 'walked', Math.hypot(b[0] - a[0], b[1] - a[1]).toFixed(2), 'm while it played', b[2]); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.15 || b[2] !== 'ok') errs.push(k + ' froze the player');
  }
  await p.waitForFunction(t => !__hh.game.state.scene || __hh.game.state.t - __hh.game.state.scene.t0 > t, d - 1.2, { timeout: 90000 }); await p.screenshot({ path: `.shots/scene-${k}-a.png` });
  await p.waitForFunction(k => __hh.game.state.scene?.k !== k, k, { timeout: 90000 }); for (const n of [0, 1, 2, 3]) { await p.screenshot({ path: `.shots/scene-${k}-${'bcde'[n]}.png` }); await p.waitForTimeout(250); }
  console.log(k, 'done', await p.evaluate(() => { const S = __hh.game.state, m = Object.values(S.players)[0]; return [S.step, m.st, m.room, S.chase?.id, S.chase?.ph, __hh.audio.score?.stats().want].join(' '); }));
}
for (const e of await p.evaluate('__hh.game.sim.errors')) errs.push('sim: ' + e);
await b.close(); s.close(); for (const e of new Set(errs)) console.log('ERROR', e); console.log(errs.length ? 'scenes failed' : 'scenes ok'); process.exit(errs.length ? 1 : 0);
