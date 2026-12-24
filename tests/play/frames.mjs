// node tests/play/frames.mjs title[,over_cook,...] <folder> [--fps 30] [--q 1] [--size 844x390] : films a scene inside the real built game, picture by picture, on a clock that waits for each one, so what is saved is what a phone at full speed shows. Then tests/play/flicker.py says which pictures do not belong.
import { mkdirSync, writeFileSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs'; import { chrome, BEFORE } from './before.mjs';
const [list, dir] = process.argv.slice(2), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, fps = +arg('fps', 30), [width, height] = arg('size', '844x390').split('x').map(Number);
const s = await serveDist(), b = await chrome();
for (const id of list.split(',')) {
  const k = id.split(':')[0], p = await (await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })).newPage(), log = [], errs = []; p.on('pageerror', e => errs.push(e.stack.slice(0, 300))); mkdirSync(`${dir}/${k}`, { recursive: true });
  await p.clock.install(); await p.goto(s.url + '?q=' + arg('q', 1)); await p.getByText('Play solo').tap(); await p.locator('.char').first().tap({ timeout: 90000 }); await p.locator('.start').tap({ timeout: 300000 }); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 300000 });
  await p.waitForFunction('__hh.game.state.scene && !__hh.game.state.scene.data.wait', null, { timeout: 300000 }); if (k !== 'intro') { await p.evaluate('__hh.game.sim.api.endScene()'); await p.waitForTimeout(1500); }
  await p.clock.pauseAt(await p.evaluate('Date.now()+3000'));
  if (k !== 'intro') await p.evaluate(([f]) => { const g = __hh.game, api = g.sim.api, S = api.state, id = g.session.pid; (0, eval)(f)({ api, goto: s => api.goto(s), lights() { S.lights.cellar = 'dim'; }, at(k, dx, dz, yaw = Math.PI) { const q = api.anchors[k]; api.tp(id, q.x + dx, q.y, q.z + dz, yaw); }, use(k) { g.sim.intent(id, { t: 'use', id: k }); }, place(k) { const q = api.anchors[k + '_0']; api.tp(id, q.x, q.y, q.z, 0); } }); }, [String(BEFORE[id])]);
  let seen = false, n = 0, after = 0; const look = () => p.evaluate(() => { const S = __hh.game.state, c = __hh.cinema?.probe(); return { k: S.scene?.k || '', t: S.scene ? S.t - S.scene.t0 : 0, shot: c ? c.shot : -1 }; });
  for (let i = 0; i < 4000 && after < fps * 1.5; i++) {
    await p.clock.runFor(i % 3 ? 33 : 34); const v = await look(); if (v.k === k) seen = true; else if (seen) after++; if (!seen) { if (i > 40 * fps) { errs.push(k + ' never started'); break; } continue; }
    await p.screenshot({ path: `${dir}/${k}/${String(n).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 }); log.push([n++, +v.t.toFixed(3), v.k, v.shot]);
  }
  writeFileSync(`${dir}/${k}/log.json`, JSON.stringify(log)); console.log(k, n, 'pictures', errs.length ? 'ERRORS ' + errs.join(' | ') : 'ok'); await p.context().close();
}
await b.close(); s.close(); process.exit(0);
