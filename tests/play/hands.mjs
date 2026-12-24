// node tests/play/hands.mjs [dist] : the tasks for the hands, done with real touches in the built game: a crank in circles, a match in strokes, and a thumb that only rests.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { serveDist } from '../../tools/serve.mjs';
const pw = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright'), s = await serveDist(process.argv[2] || 'dist'), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0; const ok = (v, n, x = '') => { console.log(v ? 'ok  ' : 'FAIL', n, x); if (!v) bad++; };
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(); p.setDefaultTimeout(60000); p.on('pageerror', e => ok(false, 'page error', e.stack.slice(0, 300)));
const run = js => p.evaluate(`(() => { const g = __hh.game, api = g.sim.api, S = g.sim.state, id = g.session.pid, P = S.players[id]; ${js} })()`), cdp = await p.context().newCDPSession(p);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
await p.addInitScript(() => addEventListener('pointerdown', e => { window.__id = e.pointerId; }, true)); await p.goto(s.url + '?q=0&explore'); await p.getByText('Play solo').tap(); await p.locator('.char').first().tap({ timeout: 90000 }); await p.locator('.start').tap(); await p.waitForFunction('__hh.mode==="play"');
await p.waitForFunction('__hh.game.state.scene && !__hh.game.state.scene.data.wait', null, { timeout: 30000 }).then(() => p.evaluate('__hh.game.sim.api.endScene()')).catch(() => {});
async function at(step, act, prep, anchor, prompt) {
  await run(`S.scene = null; S.lesson = S.visit = S.chase = null; S.settings.nofoes = 1; S.step = '${step}'; S.act = ${act}; S.stepT = 30; ${prep}; const a = api.anchors['${anchor}'], k = (a.ry || 0) * Math.PI / 180; api.tp(id, a.x - Math.sin(k) * 1.1, a.y || 0, a.z - Math.cos(k) * 1.1, k); P.torch = true;`);
  await p.waitForFunction(q => __hh.game.prompts.some(r => r.id === q) && !document.querySelector('.carded'), prompt, { timeout: 25000 }).catch(() => {}); return run(`return g.prompts.map(r => r.id)`);
}
/** Puts the thumb on the button for a prompt, draws with it for some seconds, and says how far the hold got. */
async function hand(prompt, name, path, secs) {
  const box = await p.evaluate(q => { const r = __hh.game.prompts.find(r => r.id === q), el = [...document.querySelectorAll('.hh-prompt')].find(e => r && e.getBoundingClientRect().width && e.textContent.toLowerCase().includes(r.label.toLowerCase())); const c = el?.getBoundingClientRect(); return c && { x: c.x + c.width / 2, y: c.y + c.height / 2 }; }, prompt);
  if (!box) { ok(false, name + ': no button', JSON.stringify(await run('return g.prompts.map(r => [r.id, r.label])'))); return null; }
  await touch('touchStart', box.x, box.y); await p.waitForTimeout(300);
  // the thumb's path is drawn inside the page, sixty points a second, because this machine is too slow to send them one by one
  await p.evaluate(([x, y, src]) => { const path = eval(src), t0 = performance.now(); let at = 0, id = null; window.__got = []; const down = document.elementFromPoint(x, y); void down;
    window.__draw = setInterval(() => { const t = (performance.now() - t0) / 1000, g = __hh.game, P = g.sim.state.players[g.session.pid]; for (; at < t; at += 1 / 60) { const [dx, dy] = path(at); dispatchEvent(new PointerEvent('pointermove', { pointerId: window.__id, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: x + dx, clientY: y + dy })); } __got.push(P.hold ? { w: P.hold.w || 0, n: P.hold.n || 0 } : null); }, 16); }, [box.x, box.y, `(${path})`]);
  await p.waitForTimeout(secs * 500); await p.screenshot({ path: `.shots/hands-${name}.png` }); await p.waitForTimeout(secs * 500); const got = await p.evaluate(() => { clearInterval(window.__draw); return __got; });
  const seen = await p.evaluate('!document.querySelector(".hh-grip")?.hidden'); await touch('touchEnd'); await p.waitForTimeout(400);
  return { seen, holds: got.filter(Boolean).length / got.length, best: Math.max(0, ...got.map(g => g?.w || 0)), n: Math.max(0, ...got.map(g => g?.n || 0)), left: await p.evaluate('!document.querySelector(".hh-grip")?.hidden') };
}
const circle = t => [Math.cos(t * 6) * 44 - 44, Math.sin(t * 6) * 44], stroke = t => [Math.sin(t * 9) * 40, 0], rest = () => [0, 0];
const Z = 'S.puz.deal = { ...S.puz.deal, clocks: ["wh_wind", "di_wind", "li_wind"] }; S.puz.wind.read = 1; S.puz.wind.left = [0, 0, 0]; S.flags.house_wound = 0', wound = i => run(`return S.puz.wind.left[${i}] > 0`);
await run("S.step = 'a5_wind'; S.act = 5"); await p.waitForTimeout(6000); // the act's own opening has its say first
await at('a5_wind', 5, Z, 'wh_wind', 'wind:0'); const c = await hand('wind:0', 'turn', circle, 4); console.log(c); ok(c?.best > 0.5 && await wound(0), 'a thumb going round winds the clock'); ok(c && !c.left, 'and it goes away when the thumb lifts');
await at('a5_wind', 5, Z, 'di_wind', 'wind:1'); const r = await hand('wind:1', 'rest', rest, 22); console.log(r); ok(await wound(1), 'a thumb that only rests gets there too, slowly');
await at('a4_lamps', 4, 'S.puz.lamps.lit = [0, 0, 0, 0]', 'mz_lamp_1', 'lamps:0');
const m = await hand('lamps:0', 'swipe', stroke, 1.8); console.log(m); ok(m?.seen && m.best > 0.4 && m.n > 0.5, 'strokes light the match');
// the valve in the cellar, for somebody on their own: resting is enough, and then the wheel itself says let go
await at('a2_valve', 2, "S.flags.power_on = 0; Object.assign(S.puz.fuses, { K: S.puz.deal.fuses.K, G: S.puz.deal.fuses.G, U: S.puz.deal.fuses.U, steam: 0 })", 'ce_valve', 'fuses:valve');
const v = await hand('fuses:valve', 'valve', rest, 20); console.log(v); await p.waitForTimeout(700); await p.screenshot({ path: '.shots/hands-valve-after.png' }); ok(await run('return S.puz.fuses.steam > 5'), 'a resting thumb opens the valve, and the steam stays when it lifts'); ok(await run("return S.objective?.id === 'a2_valve_up'"), 'and the goal says where to run');
// the kitchen key, alone, by a slow thumb: when the ring is full the door is open, and not before
await at('a1_hunt', 1, "S.flags.c1_door = 1; delete S.flags.kitchen_open; delete S.flags.key_f; delete S.flags.key_stuck; api.lock('d_kitchen', 'story'); api.closeDoor('d_kitchen'); api.tp(id, -14, 0, -7.4, 0)", 'c1_end', 'kdoor:force');
await p.evaluate(() => { window.__ring = []; window.__t0 = __hh.game.state.t; window.__rt = setInterval(() => { const g = __hh.game, r = document.querySelector('.hh-grip:not([hidden]) [style*="--p"]'); __ring.push([+(g.state.t - __t0).toFixed(1), r ? +r.style.getPropertyValue('--p') : null, g.state.flags.key_f || 0, g.state.flags.kitchen_open || 0]); }, 100); });
const k = await hand('kdoor:force', 'key', 't => [Math.cos(t * 4) * 44 - 44, Math.sin(t * 4) * 44]', 9), log = await p.evaluate('clearInterval(__rt), __ring'); console.log(k, JSON.stringify(log.filter((_, i) => i % 5 === 0)));
ok(log.some(l => l[3]), 'the kitchen key opens the door'); ok(log.some(l => l[1] > 0.2) && log.every(l => l[1] === null || l[1] < 0.995 || l[3]), 'the ring is never full before the door is open');
await b.close(); s.close(); console.log(bad ? 'hands failed' : 'hands ok'); process.exit(bad ? 1 : 0);
