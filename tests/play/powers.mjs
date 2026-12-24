// node tests/play/powers.mjs [milo,sage,dex,ivy] [WxH] : each friend's power in the built game, by touch, on a phone. Pictures in .shots/power-*.png
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs'; import { build } from 'esbuild';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const who = (process.argv[2] || 'milo,sage,dex,ivy').split(','), [w, h] = (process.argv[3] || '844x390').split('x').map(Number); mkdirSync('.shots', { recursive: true }); const s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
const P = (await build({ stdin: { contents: "export * from './src/shared/powers.js'; export { ANCHORS } from './src/shared/anchors.js';", resolveDir: process.cwd() }, bundle: true, format: 'esm', write: false })).outputFiles[0].text, { HEAVY, GAPS, ANCHORS, mouthOf } = await import('data:text/javascript;base64,' + Buffer.from(P).toString('base64'));
const one = async char => {
  const errs = [], c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +process.env.DPR || 1, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', e => errs.push(e.stack.slice(0, 400)));
  const shot = n => p.screenshot({ path: `.shots/power-${char}-${n}.png` }), need = (ok, what) => { if (!ok) throw Error(what); }, ctx = () => p.evaluate(() => { const e = document.querySelector('.hh-ctx, .ctx'); return e && getComputedStyle(e).visibility !== 'hidden' && e.offsetParent !== null ? e.textContent : ''; });
  const go = (a, yaw, step = 'a2_sneak') => p.evaluate(([a, yaw, char, step]) => { const g = __hh.game, S = g.sim.state, id = g.session.pid; S.scene = null; S.players[id].char = char; S.players[id].torch = true; S.step = step; S.act = +step[1]; S.flags.hunt1_done = 1; S.lesson = S.visit = S.chase = null; for (const k in S.puz.items) if (k.startsWith('card_')) delete S.puz.items[k]; /* act 1 was skipped, so its cards still lie about */ for (const d of Object.values(S.doors)) d.locked = 0; for (const k in S.lights) S.puz.plan.rooms[k] = 1; g.sim.api.tp(id, a.x, a.y, a.z, yaw); }, [a, yaw, char, step]);
  const look = (from, to) => Math.atan2(from.x - to.x, from.z - to.z);
  try {
    await p.goto(s.url + '?q=1&explore'); await p.getByText('Play solo').tap(); await p.locator('.char').first().tap({ timeout: 90000 }); await p.locator('.start').tap({ timeout: 90000 }); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 90000 });
    await p.waitForFunction('__hh.game.state.scene && !__hh.game.state.scene.data.wait', null, { timeout: 30000 }).then(() => p.evaluate('__hh.game.sim.api.endScene()')).catch(() => {});
    await go(ANCHORS.fo_mid, 0); await p.waitForSelector('.carded', { state: 'attached', timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => !document.querySelector('.carded'), null, { timeout: 40000 }); // the act card
    if (char === 'milo') { await go({ x: 0, y: 0, z: 4 }, 1.45); await p.waitForFunction('__hh.render.powers.steps.length > 4', null, { timeout: 40000 }); await p.waitForTimeout(9000); /* his line */ await p.waitForFunction('__hh.render.powers.steps.length > 9', null, { timeout: 20000 }); await shot('prints'); await p.mouse.move(w * 0.6, h * 0.3); await p.mouse.down(); await p.mouse.move(w * 0.6, h * 0.62, { steps: 8 }); await p.mouse.up(); await p.waitForFunction('__hh.render.powers.steps.length > 9', null, { timeout: 20000 }); await p.waitForTimeout(400); await shot('prints2'); }
    if (char === 'dex') {
      const t = HEAVY.hv_foyer, from = { x: t.x - 1.2, y: t.y, z: t.z + 0.6 }; await go(from, look(from, t)); await p.waitForTimeout(1800); await shot('lift'); const pill = p.getByText('Lift', { exact: true }).first(), q = await pill.boundingBox(); need(q, 'no Lift button');
      await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.waitForFunction("Object.values(__hh.game.state.players)[0].carry?.startsWith('heavy:')", null, { timeout: 20000 }); await p.mouse.up(); await p.waitForTimeout(900); await shot('held');
      const b = p.getByText('THROW', { exact: true }).first(); need(await b.isVisible(), 'no THROW button'); await b.tap(); await p.waitForFunction("['air','gone'].includes(__hh.game.state.puz.powers.heavy.hv_foyer?.s)", null, { timeout: 15000 }); await shot('throw'); await p.waitForFunction("__hh.game.state.puz.powers.heavy.hv_foyer?.s === 'gone'"); await p.waitForTimeout(500); await shot('smash');
    }
    if (char === 'ivy') {
      const a = GAPS.find(g => g.id === 'gap_parlor') ?? GAPS[0], m = mouthOf(a, 1.1); await go(m, look(m, a)); await p.waitForTimeout(1800); await shot('gap'); await p.getByText('Crawl in', { exact: true }).first().tap(); await p.waitForFunction("Object.values(__hh.game.state.players)[0].st === 'hidden'"); await p.waitForTimeout(1200); await shot('inside');
      if (a.to) { const b = p.getByText('CRAWL ON', { exact: true }).first(); need(await b.isVisible(), 'no CRAWL ON button'); await b.tap(); await p.waitForFunction(`Object.values(__hh.game.state.players)[0].hide === '${a.to}'`); await p.waitForTimeout(900); await shot('other'); }
    }
    if (char === 'sage') {
      const n = ANCHORS.pa_portrait, from = mouthOf(n, 5); await p.evaluate(() => { __hh.game.sim.state.found = []; }); await go(from, look(from, n)); await p.waitForTimeout(1500); need(await p.evaluate('__hh.render.powers.glints.length') > 0, 'nothing glints'); for (const k of [1, 2, 3, 4]) { await p.waitForTimeout(350); await shot('glint' + k); }
      await p.evaluate(() => { const S = __hh.game.sim.state; S.found.push('note_portrait'); __hh.game.sim.api.emit({ t: 'note', id: 'note_portrait', to: __hh.game.session.pid }); }); await p.waitForTimeout(1500); await shot('note'); need(await p.locator('.hp-pencil').count(), 'no pencil line');
    }
    for (const e of await p.evaluate('__hh.game.sim.errors')) errs.push('sim: ' + e);
  } catch (e) { errs.push('FAIL ' + e.message.slice(0, 300)); await shot('fail').catch(() => {}); }
  console.log(char, errs.length ? 'failed' : 'ok'); errs.forEach(e => console.log('  ', e)); bad += errs.length; await c.close();
};
for (let i = 0; i < who.length; i += 2) await Promise.all(who.slice(i, i + 2).map(one)); // two at a time: four houses at once is too much for a small machine
await b.close(); s.close(); process.exit(bad ? 1 : 0);
