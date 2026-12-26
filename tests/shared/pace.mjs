// node tests/shared/pace.mjs : the picture is only made less sharp when that helps, a crash does not spoil it for long, and everybody starts in third person.
import assert from 'node:assert/strict';
import { createPace, sharpness } from '../../src/render/pace.js';
const run = (p, secs, ms) => { let t = 0, changes = 0; while (t < secs) { const d = ms(p, t); if (p.step(d / 1000)) changes++; t += d / 1000; } return changes; };
const vsync = w => Math.ceil(w / 16.7 - 0.01) * 16.7, work = full => p => vsync(full * p.scale ** 2 * (p.tier ? 1 : 0.6));
{ const p = createPace(); assert.equal(run(p, 300, () => 16.7), 0); assert.deepEqual([p.tier, p.scale], [1, 1]); }
{ const p = createPace({ idle: 33.4 }); assert.equal(run(p, 300, () => 33.4), 0, 'Low Power Mode changes nothing'); }
{ const p = createPace(), n = run(p, 600, () => 33.4); assert(n <= 3, 'a cap we did not see coming is tried once, ' + n); assert.deepEqual([p.tier, p.scale], [1, 1], 'and the sharp picture comes back'); }
{ const p = createPace(), n = run(p, 600, work(22)); assert(p.scale < 1 && p.tier === 1); assert(n <= 5, 'no swinging back and forth: ' + n); assert(work(22)(p) < 17); }
{ const p = createPace(); run(p, 600, work(60)); assert.equal(p.tier, 0, 'a slow phone gets the simple drawing'); }
assert(sharpness(1, 0.75, 3) >= 1.3 && sharpness(0, 0.85, 3) > 1.05, 'never blocky'); assert.equal(sharpness(1, 1, 1), 1);

// the guard: localStorage and a page, as small as they come
const box = {}, tab = {}; globalThis.sessionStorage = { getItem: k => tab[k] ?? null, setItem: (k, v) => { tab[k] = v; } }; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } }; globalThis.document = { visibilityState: 'visible', addEventListener() {} }; const leave = []; globalThis.addEventListener = (k, f) => leave.push(f); globalThis.matchMedia = () => ({ matches: false }); globalThis.screen = { width: 402, height: 874 };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'iPhone OS 26_1', hardwareConcurrency: 6 }, configurable: true }); globalThis.setInterval = () => 0;
const { createGuard } = await import('../../src/guard.js'); let t = 1e12; const now = () => t, saved = () => JSON.parse(box['hh.guard']);
let g = createGuard(now, 'a'); assert.equal(g.light, 0); g.busy(true); t += 6e4;
g = createGuard(now, 'a'); assert.equal(g.light, 1, 'after a crash, one step'); g.busy(true); t += 5 * 6e4; g.busy(false); assert.equal(saved().light, 1);
g = createGuard(now, 'a'); assert.equal(g.light, 1); g.busy(true); t += 16 * 6e4; g.busy(false); assert.equal(saved().light, 0, 'a good visit takes it back');
{ delete box['hh.guard']; const seen = []; for (let i = 0; i < 5; i++) { g = createGuard(now, 'a'); seen.push(g.light); g.busy(true); t += 30e3; } assert.deepEqual(seen, [0, 1, 2, 3, 3], 'one step a crash: the simple picture only from the third in a row'); }
{ const shut = (tabKept, gap, doing) => { delete box['hh.guard']; delete tab['hh.tab']; g = createGuard(now, 'a'); g.busy(true); g.say(doing); t += gap; if (!tabKept) delete tab['hh.tab']; return createGuard(now, 'a'); };
  assert.equal(shut(false, 6e4, 'a3_up in kitchen').light, 0, 'a page that was shut and opened anew later is no crash'); assert.equal(g.died.length, 0); assert.equal(shut(false, 6e4, 'a3_up in kitchen').left, true, 'but the night can go on');
  assert.equal(shut(true, 6e4, 'a3_up in kitchen').light, 1, 'the same tab opened again by the phone is one'); assert.equal(shut(false, 5e3, 'a3_up in kitchen').light, 1, 'and so is a page back within seconds'); assert.equal(shut(false, 6e4, 'pictures and light').light, 1, 'and any end while the house is being built'); }
{ delete box['hh.guard']; g = createGuard(now, 'a'); g.busy(true); g.say('hall'); g.lost(); for (const f of leave) f(); g = createGuard(now, 'a'); assert.equal(g.light, 1, 'a lost picture makes the next house lighter'); assert.match(g.died.at(-1), /hall.*picture lost/, 'and is still noted after the page has closed'); }
box['hh.guard'] = JSON.stringify({ light: 2, at: t, n: 2, died: ['x'] }); g = createGuard(now, 'b'); assert.equal(g.light, 1, 'a new version takes one step back at most while the crash is fresh'); g.busy(true); g.say('kitchen'); g.note('sfx:pan'); t += 1500; g.note('cook_1'); assert.match(saved().doing, /kitchen.*sfx:pan 2s, cook_1 0s/); box['hh.guard'] = JSON.stringify({ light: 2, at: t, n: 2, died: ['x'] }); t += 4 * 864e5; g = createGuard(now, 'c'); assert.equal(g.light, 0, 'and starts afresh after some days'); assert.equal(g.died.length, 1, 'and keeps the note of what happened');

const { loadSettings, saveSettings } = await import('../../src/ui/settings.js');
assert.equal(loadSettings().view, 'third'); box['hh-settings'] = JSON.stringify({ view: 'first', music: 0.2 }); assert.equal(loadSettings().view, 'third', 'a phone that saved the old default'); assert.equal(loadSettings().music, 0.2);
saveSettings({ ...loadSettings(), view: 'first' }); assert.equal(loadSettings().view, 'first', 'a choice made now stays');
console.log('pace ok');
