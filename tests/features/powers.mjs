// node tests/features/powers.mjs : what only one of the four can do. Alone, in a party, and with that friend missing.
import assert from 'node:assert/strict'; import { ANCHORS } from '../../src/shared/anchors.js';
// Until the house has gaps of its own, stand-ins with the same fields.
if (!Object.values(ANCHORS).some(a => a.small)) for (const a of [{ id: 'gap_a', room: 'parlor', x: -7.35, y: 0, z: 9.5, ry: 90, to: 'gap_b' }, { id: 'gap_b', room: 'foyer', x: -6.65, y: 0, z: 9.5, ry: 270, to: 'gap_a' }, { id: 'gap_c', room: 'library', x: 14, y: 0, z: 0.35, ry: 180 }]) ANCHORS[a.id] = { type: 'hide', small: true, ...a };
const { rig, STEP, W } = await import('../foes/bots.js'), { GAPS, HEAVY, SHOVE, MARGIN, POWER, NO_PRINTS, heavyOf, mouthOf, lead, through, aimed, flight, pitchTo, SMALL } = await import('../../src/shared/powers.js'), { getPrompts, createSim } = await import('../../src/sim/index.js'), { NOTE_AT } = await import('../../src/sim/features/items.js'), { CHASES, GRAB } = await import('../../src/shared/foes.js'), { BEAT } = await import('../../src/shared/hands.js'), { words } = await import('../../src/shared/text/index.js').catch(() => ({}));
const T = [], test = (n, f) => T.push([n, f]), WHO = { milo: 0, sage: 1, dex: 2, ivy: 3 };
const quiet = (s, step = 'a3_dolls') => { s.step = step; s.act = +step[1]; s.flags.hunt1_done = 1; s.scene = null; s.puz.later = []; for (const d of Object.values(s.doors)) { d.open = 0; d.locked = 0; } s.foes = {}; for (const r in W.ROOMS) s.puz.plan.rooms[r] = 1; };
function set(chars, step) { const g = rig(chars.length, 5), s = g.s; chars.forEach((c, i) => { s.players['p' + i].char = c; }); quiet(s, step); return g; }
const ids = (g, i) => g.prompts(g.bots[i]).map(p => p.id), use = (g, i, id) => g.intent(g.bots[i], { t: 'use', id }), hold = (g, i, id) => g.intent(g.bots[i], { t: 'hold', id, on: true });
const at = (g, i, a, yaw = 0) => { g.sim.api.tp('p' + i, a.x, a.y, a.z, yaw); g.flush(); }, run = (g, sec, f) => { for (let t = 0; t < sec; t += STEP) { if (f?.() === false) return; g.step(() => ({})); } };
const pair = GAPS.find(a => a.to && !['maze', 'cellar', 'kitchen'].includes(a.room)), hushAt = (g, a, mode = 'glide') => { g.s.foes.hush = { kind: 'hush', x: a.x, y: a.y, z: a.z, yaw: 0, mode, modeT: 0, tgt: null, vis: 1, _roam: 1, aware: 0, _rest: 0, _tr: [] }; return g.s.foes.hush; };

test('gaps: in the open floor, out of the wall, and pairs point at each other', () => {
  for (const a of GAPS) { const m = mouthOf(a), b = { x: m.x, y: m.y, z: m.z }; W.pushOut(b, () => false); assert(Math.hypot(b.x - m.x, b.z - m.z) < 0.25, a.id + ' opens into something'); assert.equal(W.roomAt(m.x, m.y + 0.2, m.z), a.room, a.id + ' room'); assert(W.path(m, { x: ANCHORS.fo_mid.x, y: 0, z: ANCHORS.fo_mid.z }, () => true), a.id + ' cannot be reached'); if (a.to) assert.equal(ANCHORS[a.to]?.to, a.id, a.id + ' is not a pair'); }
  return GAPS.length + ' gaps';
});
test('gaps: only Ivy is ever asked, and she comes out at the other end', () => {
  const g = set(['milo', 'sage', 'dex', 'ivy']), m = mouthOf(pair), to = ANCHORS[pair.to]; for (let i = 0; i < 4; i++) { at(g, i, m); assert.equal(ids(g, i).some(k => k.startsWith('powers:in')), i === 3, 'player ' + i); assert(!ids(g, i).includes('core:hide:' + pair.id)); at(g, i, ANCHORS.fo_mid); }
  at(g, 3, m); use(g, 3, 'powers:in:' + pair.id); assert.equal(g.s.players.p3.st, 'hidden'); assert.deepEqual(ids(g, 3).sort(), ['core:unhide', 'powers:on']);
  use(g, 3, 'powers:on'); assert.equal(g.s.players.p3.hide, to.id); use(g, 3, 'core:unhide'); const p = g.s.players.p3; assert.equal(p.st, 'ok'); assert.equal(p.room, to.room); assert(Math.hypot(p.x - mouthOf(to).x, p.z - mouthOf(to).z) < 0.1);
});
test('gaps: no way through to a room nobody has seen, and none in a set chase', () => {
  const g = set(['ivy']), m = mouthOf(pair); delete g.s.puz.plan.rooms[ANCHORS[pair.to].room]; g.s.players.p0.room = pair.room; assert.equal(through(g.s, pair), null); at(g, 0, m); assert(!ids(g, 0).some(k => k.startsWith('powers:in')), 'a dead end only asks when something hunts you'); g.s.chase = { id: 'h1', t: 0 }; assert(ids(g, 0).includes('powers:in:' + pair.id));
  g.s.puz.plan.rooms[ANCHORS[pair.to].room] = 1; assert(through(g.s, pair)); g.s.chase = { id: 'c1', ph: 'run' }; assert.equal(through(g.s, pair), null);
});
test('gaps: she saw Ivy go in. She looks, she counts, she leaves, and nobody is caught', () => {
  const g = set(['ivy', 'milo']), m = mouthOf(pair); at(g, 1, { x: 9, y: 5, z: 12 }); at(g, 0, m); const f = hushAt(g, mouthOf(pair, 3)); f.tgt = 'p0'; f.aware = 1; f.mode = 'chase'; f._see = { ...m }; f._seenT = 0; f._t = 0; g.s.chase = { id: 'h1', leg: 0, gap: 3, heat: 1, t: 0 }; use(g, 0, 'powers:in:' + pair.id);
  const seen = []; run(g, 30, () => { const k = g.s.foes.hush?.mode; if (k !== seen.at(-1)) seen.push(k); return !(k === 'idle'); }); assert(seen.includes('peer') && seen.includes('count'), seen.join(' ')); assert.equal(seen.at(-1), 'idle'); assert.equal(g.s.players.p0.st, 'hidden'); assert.equal(g.s.catches.length, 0); assert.equal(g.s.chase, null); assert.equal(g.ev.filter(e => e.k === 'nook_hand' && e.to === 'p0').length, 1); return seen.join(' ');
});
test('gaps: coming out in front of her is still a bad idea', () => {
  const g = set(['ivy']), m = mouthOf(pair); at(g, 0, m); g.s.chase = { id: 'h1', leg: 0, gap: 3, heat: 1, t: 0 }; use(g, 0, 'powers:in:' + pair.id); const f = hushAt(g, mouthOf(pair, 1), 'chase'); Object.assign(f, { tgt: 'p0', aware: 1, _see: m, _seenT: 0, _t: 0 }); run(g, 1.5); assert.equal(f.mode, 'peer'); use(g, 0, 'core:unhide'); g.s.players.p0.torch = false; run(g, 0.3); assert(['chase', 'reach', 'flinch'].includes(f.mode), f.mode); const slip = () => g.ev.some(e => e.t === 'free'); run(g, 9, () => !slip()); assert(slip(), 'she has her once, and she tears loose'); g.s.players.p0.safe = 0; run(g, 12, () => !g.s.catches.length); assert.equal(g.s.catches.length, 1); // the second time it is for keeps
 
});
test('gaps: in the first hunt she cannot be caught inside, and the chase goes on afterwards', () => {
  const a = GAPS.find(q => ['parlor', 'dining', 'foyer'].includes(q.room)); if (!a) return 'no gap there';
  const g = set(['ivy'], 'a1_hunt'); g.s.act = 1; delete g.s.flags.hunt1_done; at(g, 0, ANCHORS.c1_s); run(g, 40, () => g.s.chase?.ph !== 'run'); assert.equal(g.s.chase?.ph, 'run'); at(g, 0, mouthOf(a)); g.s.chase.pr.p0 = 12; use(g, 0, 'powers:in:' + a.id); assert.equal(g.s.players.p0.st, 'hidden'); const seen = new Set(); run(g, 45, () => { seen.add(g.s.foes.hush?.mode); }); assert.equal(g.s.catches.length, 0); assert(g.s.chase, 'still on'); assert(seen.has('peer') && seen.has('count'), [...seen].join(' ')); assert(!ids(g, 0).includes('powers:on'));
});

test('the trunk: only Dex shoves it, once, and then the wardrobe is for everybody', () => {
  const g = set(['dex', 'milo']), [id, q] = Object.entries(SHOVE)[0], by = { x: q.x + 0.7, y: q.y, z: q.z }; at(g, 0, by); at(g, 1, by); assert(ids(g, 0).includes('powers:shove:' + id)); assert(!ids(g, 1).some(k => k.startsWith('powers')));
  assert(!ids(g, 1).includes('core:hide:od_hide')); hold(g, 0, 'powers:shove:' + id); run(g, 2); assert(g.s.flags[id]); assert(!ids(g, 0).some(k => k.startsWith('powers:shove'))); at(g, 1, { x: 12.3, y: q.y, z: q.z }); assert(W.path({ x: 14, y: 5, z: 12.4 }, { x: 12.1, y: 5, z: 12.4 }, g.s)); assert.equal(g.s.puz.powers.said.pw_dex_throw, undefined);
});
test('heavy things: on free floor, reachable, and never in the way of a chase', () => {
  for (const h of Object.values(HEAVY)) { const b = { x: h.x, y: h.y, z: h.z }; W.pushOut(b, () => false, 0.22, 0.6); assert(Math.hypot(b.x - h.x, b.z - h.z) < 0.02, h.id + ' stands in something'); assert.equal(W.roomAt(h.x, h.y + 0.2, h.z), h.room); assert.equal(W.groundAt(h.x, h.y + 0.1, h.z), h.y, h.id);
    assert(W.path({ x: ANCHORS.fo_mid.x, y: 0, z: ANCHORS.fo_mid.z }, h, () => true), h.id + ' cannot be reached'); for (const id in CHASES) { const R = CHASES[id].route.map(k => ANCHORS[k]); for (let i = 1; i < R.length; i++) { const [p, q] = [R[i - 1], R[i]]; if (Math.min(Math.abs(p.y - h.y), Math.abs(q.y - h.y)) > 2) continue; const dx = q.x - p.x, dz = q.z - p.z, k = Math.max(0, Math.min(1, ((h.x - p.x) * dx + (h.z - p.z) * dz) / (dx * dx + dz * dz || 1))); assert(Math.hypot(h.x - p.x - dx * k, h.z - p.z - dz * k) > 0.7, h.id + ' is on the way of ' + id); } } }
  return Object.keys(HEAVY).length + ' things';
});
const lift = (g, i, id) => { at(g, i, { x: HEAVY[id].x, y: HEAVY[id].y, z: HEAVY[id].z }); hold(g, i, 'powers:lift:' + id); run(g, POWER.lift + 0.2); };
test('Dex lifts, the others are never asked, and he walks at full speed with it', () => {
  const g = set(['dex', 'ivy']); at(g, 1, HEAVY.hv_foyer); assert(!ids(g, 1).some(k => k.startsWith('powers:'))); lift(g, 0, 'hv_foyer'); assert.equal(heavyOf(g.s.players.p0), 'hv_foyer'); assert(ids(g, 0).includes('powers:throw')); assert(!ids(g, 0).some(k => k.includes('lift')));
});
test('a throw lands, breaks, and brings the Hush to the noise and not to him', () => {
  const g = set(['dex']); lift(g, 0, 'hv_library'); at(g, 0, { x: 14.5, y: 0, z: 9 }, Math.PI); g.s.doors.d_library.open = 1; const f = hushAt(g, { x: 9, y: 0, z: 3 }); f._pause = 0; g.bots[0].m.yaw = -Math.PI / 2; g.step(() => ({ yaw: -Math.PI / 2 })); use(g, 0, 'powers:throw'); assert.equal(g.s.players.p0.carry, null); assert.equal(g.s.puz.powers.heavy.hv_library.s, 'air'); let hit = null; run(g, 2.6, () => { hit ??= g.ev.find(e => e.t === 'smash'); }); assert(hit); const p = g.s.players.p0, d = Math.hypot(hit.x - p.x, hit.z - p.z); assert(d > 2 && d < 8, 'flew ' + d); assert(f._go && Math.hypot(f._go.x - hit.x, f._go.z - hit.z) < 0.5, 'she goes to the crash'); return d.toFixed(1) + ' m';
});
test('a heavy throw stops her, roaming or in a set chase, every time: there are only so many heavy things', () => {
  const g = set(['dex']); lift(g, 0, 'hv_foyer'); at(g, 0, { x: 0, y: 0, z: 12 }); const f = hushAt(g, { x: 0, y: 0, z: 9 }, 'chase'); Object.assign(f, { tgt: 'p0', aware: 1, _see: { x: 0, y: 0, z: 12 }, _seenT: 0, _t: 0 }); g.s.chase = { id: 'h1', t: 0 }; g.bots[0].m.yaw = 0; g.bots[0].torch = false; use(g, 0, 'powers:throw'); let fl = 0; run(g, 1.2, () => { if (f.mode === 'reel') fl = 1; }); assert(fl);
  const c = set(['dex'], 'a1_hunt'); c.s.act = 1; delete c.s.flags.hunt1_done; at(c, 0, ANCHORS.c1_s); run(c, 40, () => c.s.chase?.ph !== 'run'); const h = c.s.foes.hush, p = c.s.players.p0, near = id => { p.carry = 'heavy:' + id; c.s.puz.powers.heavy[id] = { s: 'held', by: 'p0' }; c.s.puz.powers.heavy[id] = { s: 'air', a: [h.x, h.y + 1, h.z], v: [0, 0, 0], T: 0.05, t: c.s.t, by: 'p0' }; p.carry = null; run(c, 0.15); };
  c.s.chase.paused = 0; near('hv_foyer'); assert(c.s.chase.paused > 1.5, 'stopped'); c.s.chase.paused = 0; near('hv_west'); assert(c.s.chase.paused > 1.5, 'and again');
});
test('aiming: it flies where the arc was drawn, the arc stops at a foe, and nonsense is not an aim', () => {
  const g = set(['dex']), from = { x: 0, y: 0, z: 12 }; at(g, 0, from); const flew = aim => { g.s.players.p0.carry = 'heavy:hv_foyer'; g.s.puz.powers.heavy.hv_foyer = { s: 'held', by: 'p0' }; g.intent(g.bots[0], { t: 'use', id: 'powers:throw', aim }); return g.s.puz.powers.heavy.hv_foyer; };
  for (const [yaw, pitch] of [[0, 0], [0.5, 0.5], [-0.6, -0.8], [2, -0.2]]) { const e = flew([yaw, pitch, from.x + 0.3, from.z]), f = aimed(W, g.s, 'heavy', { ...from, x: 0.3 }, yaw, pitch); assert.deepEqual([e.a, e.v, e.T], [f.a, f.v, f.T]); }
  const near = Math.hypot(...[0, 2].map(i => flight(aimed(W, g.s, 'heavy', from, 0, -0.9), 9)[i] - [0, 0, 12][i])), far = Math.hypot(...[0, 2].map(i => flight(aimed(W, g.s, 'heavy', from, 0, 0.4), 9)[i] - [0, 0, 12][i])); assert(near < 3 && far > 6.5, near + ' ' + far);
  assert.equal(flew([0, 0, 40, 40]).a[0], 0, 'from where he is, not from across the house'); for (const bad of [null, 'x', [1, 2], [NaN, 0, 0, 0], [0, 9, 0, 0], {}]) { const e = flew(bad); assert.deepEqual(e.a, [0, 1.3, 12]); assert(e.v.every(Number.isFinite)); }
  const f = { hush: { x: 0, y: 0, z: 8 } }; assert.equal(aimed(W, g.s, 'heavy', from, 0, pitchTo('heavy', 4, 1.1), f).hit, 'hush'); assert.equal(aimed(W, g.s, 'heavy', from, 1.2, 0, f).hit, null); for (const k of ['heavy', 'snow']) for (let d = 1.7; d < (k === 'snow' ? 8.5 : 6); d += 0.7) assert.equal(aimed(W, g.s, k, { x: 0, y: 0, z: 13 }, 0, pitchTo(k, d, 1.2), { t: { x: 0, y: 0, z: 13 - d } }).hit, 't', k + ' ' + d); return `${near.toFixed(1)} to ${far.toFixed(1)} m`;
});
test('what he throws comes back, but never while anybody could see it', () => {
  const g = set(['dex']); g.s.puz.powers.heavy.hv_foyer = { s: 'gone', t: g.s.t }; at(g, 0, ANCHORS.fo_mid); run(g, POWER.back + 2, () => { g.s.players.p0.safe = g.s.t + 1; }); assert(g.s.puz.powers.heavy.hv_foyer, 'watched'); at(g, 0, { x: 16, y: 5, z: 8 }); run(g, 0.2); assert(!g.s.puz.powers.heavy.hv_foyer);
});
test('caught, hiding, leaving or in a scene with his arms full: nothing gets stuck, and a new host agrees', () => {
  for (const how of ['sleep', 'leave', 'scene', 'host']) { const g = set(['dex', 'sage']); lift(g, 0, 'hv_foyer'); if (how === 'sleep') g.sim.api.down('p0'); if (how === 'leave') g.sim.removePlayer('p0'); if (how === 'scene') { g.sim.api.scene('test', 1); } if (how === 'host') { g.swap(); assert.equal(heavyOf(g.s.players.p0), 'hv_foyer'); use(g, 0, 'powers:throw'); } run(g, 3); assert.equal(g.s.players.p0?.carry ?? null, null, how); assert.equal(g.s.puz.powers.heavy.hv_foyer.s, 'gone', how); }
});
test('small things: on free floor, reachable, by a wall, and away from everything else', () => {
  for (const h of Object.values(SMALL)) { assert.equal(W.roomAt(h.x, h.y + 0.2, h.z), h.room, h.id); assert(Math.abs(W.groundAt(h.x, h.y + 0.3, h.z) - h.y) < 0.02, h.id + ' floor'); assert(W.path({ x: h.x, y: h.y, z: h.z }, { x: 0, y: 0, z: 8 }, () => true), h.id + ' cannot be reached'); for (const o of [...Object.values(HEAVY), ...Object.values(SMALL)]) assert(o === h || Math.hypot(o.x - h.x, o.z - h.z) > 1.5 || o.room !== h.room, h.id + ' ' + o.id); for (const a of Object.values(ANCHORS)) assert(/^(c\d|h\d|pc_)/.test(a.id) || a.y !== h.y || Math.hypot(a.x - h.x, a.z - h.z) > 0.9, h.id + ' is on top of ' + a.id); }
  return Object.keys(SMALL).length + ' things';
});
const face = (g, i, h) => { const a = { x: h.x, y: h.y, z: h.z }, q = W.path(a, { x: 0, y: 0, z: 8 }, () => true)?.find(o => Math.hypot(o.x - h.x, o.z - h.z) > 0.5) || { x: 0, z: 8 }, d = Math.hypot(q.x - h.x, q.z - h.z), x = h.x + (q.x - h.x) / d * 0.8, z = h.z + (q.z - h.z) / d * 0.8; at(g, i, { x, y: h.y, z }, Math.atan2(x - h.x, z - h.z)); };
test('small things: standing in front of one, it is what the button is about', () => {
  const g = set(['sage']), bad = []; for (const k in g.s.puz.items) if (/^(card|sheet)_/.test(k)) delete g.s.puz.items[k]; for (const h of Object.values(SMALL)) { face(g, 0, h); const k = ids(g, 0)[0]; if (k !== 'powers:take:' + h.id) bad.push(h.id + ' loses to ' + k); } assert.equal(bad.join(', '), '');
});
test('anybody picks one up, one at a time, only once she walks, and it is always the last thing on offer', () => {
  const g = set(['milo', 'dex']), h = SMALL.sm_foyer_1, id = 'powers:take:sm_foyer_1'; g.s.flags.hunt1_done = 0; face(g, 0, h); assert(!ids(g, 0).includes(id)); g.s.flags.hunt1_done = 1; assert.equal(ids(g, 0).at(-1), id); face(g, 1, h); assert(ids(g, 1).includes(id));
  use(g, 0, id); const p = g.s.players.p0; assert.equal(p.small, 'sm_foyer_1'); assert.equal(p.carry, null); use(g, 1, id); assert(!g.s.players.p1.small); assert(!ids(g, 0).some(k => k.includes('take'))); assert(ids(g, 0).includes('powers:throw')); face(g, 0, SMALL.sm_foyer_2); assert(!ids(g, 0).some(k => k.includes('take')), 'one at a time');
  g.sim.api.down('p0'); run(g, 0.2); assert(!p.small); assert.equal(g.s.puz.powers.small.sm_foyer_1.s, 'gone');
});
test('a small throw: a hit tells the monsters, a miss fools nobody, and it comes back', () => {
  const g = set(['ivy', 'milo']), told = [], noise = []; g.sim.api.struck = (f, o) => { told.push([f, o]); return true; }; const was = g.sim.api.noise; g.sim.api.noise = (...a) => { if (a[3] > 5) noise.push(a); return was(...a); };
  const go = (yaw, pitch) => { g.s.puz.powers.small = { sm_foyer_1: { s: 'held', by: 'p0' } }; g.s.players.p0.small = 'sm_foyer_1'; at(g, 0, { x: 0, y: 0, z: 12 }); const o = g.prompts(g.bots[0]).find(q => q.id === 'powers:throw'); g.intent(g.bots[0], { t: 'use', id: 'powers:throw', aim: [yaw, pitch, 0, 12] }); assert.equal(g.s.players.p0.small, null); for (let t = 0; t < 1.8; t += STEP) { g.s.foes.hush && Object.assign(g.s.foes.hush, { x: 0, y: 0, z: 6, mode: 'hold', _pause: 9 }); g.step(() => ({})); } assert.equal(g.s.puz.powers.small.sm_foyer_1.s, 'gone'); return o; };
  let o = go(0, 0); assert(!o.at); assert.equal(told.length, 0); assert.equal(noise.length, 0); at(g, 1, { x: 0, y: 0, z: 6.6 }); hushAt(g, { x: 0, y: 0, z: 6 }, 'hold'); o = go(0, pitchTo('light', 6, 1.3)); assert(o.at && o.tap, 'it should start on her'); assert.equal(told.length, 1); assert.deepEqual([told[0][0], told[0][1].pid, told[0][1].k], ['hush', 'p0', 'light']); hushAt(g, { x: 0, y: 0, z: 6 }, 'hold'); go(0.5, 0); assert.equal(told.length, 1, 'a miss is a miss');
  g.s.foes = {}; at(g, 0, { x: 9, y: 5, z: 12 }); at(g, 1, { x: 9, y: 5, z: 10 }); run(g, POWER.smallBack + 1); assert(!g.s.puz.powers.small.sm_foyer_1);
});
test('Dex is worth two on a door, holds longer alone, and wakes a friend fast', () => {
  const g = set(['dex', 'milo', 'sage']); g.s.players.p1.st = 'asleep'; g.s.players.p1.stT = 20; for (const i of [0, 2]) { at(g, i, { x: g.s.players.p1.x + 0.5, y: 0, z: g.s.players.p1.z }); assert.equal(g.prompts(g.bots[i]).find(p => p.id === 'core:wake:p1').hold, (i ? GRAB.beats : GRAB.beatsDex) * BEAT.every); }
  const last = c => { const q = set(c); q.s.chase = { id: 'h1', t: 0 }; const d = q.s.doors.d_parlor; d.open = 0; d.slam = 0; c.forEach((_, i) => { q.s.players['p' + i].hold = { id: 'core:brace:d_parlor', t: 0 }; q.s.players['p' + i].seen = q.s.t; }); let t = 0; while (!q.sim.api.pound('d_parlor', STEP) && t < 20) t += STEP; return +t.toFixed(1); };
  const [solo, dex, two, twoD] = [last(['milo']), last(['dex']), last(['milo', 'sage']), last(['dex', 'sage'])]; assert(dex > solo && twoD > two); return `alone ${solo} s, Dex ${dex} s, two ${two} s, with Dex ${twoD} s`;
});

test('footprints: a room and no more, none outdoors or in the tower, and out of danger in a chase', () => {
  const g = set(['milo']), s = g.s, p = s.players.p0, o = (room, x, z, y = 0) => { s.objective = { id: 'x', text: 'x', room, x, y, z }; }; p.room = 'foyer'; o('parlor', -13, 9); assert.equal(lead(s, p).room, 'parlor'); p.room = 'parlor'; assert.equal(lead(s, p), null, 'in the room she says nothing');
  p.room = 'dining'; o('dining', W.doorById.d_kitchen.x, W.doorById.d_kitchen.z); assert.equal(lead(s, p).door, 'd_kitchen', 'a door is a way, not an answer'); for (const r of NO_PRINTS) { p.room = r; assert.equal(lead(s, p), null, r); } p.room = 'foyer'; s.objective = { id: 'x', text: 'x', find: 2 }; assert.equal(lead(s, p), null, 'the search is the puzzle');
  s.chase = { id: 'c1', ph: 'run' }; Object.assign(p, { room: 'dining', ...{ x: ANCHORS.c1_s.x, y: 0, z: ANCHORS.c1_s.z } }); assert(lead(s, p).run);
});
test('lines: each once, by the right friend, and none about a friend who is not here', () => {
  const g = set(['milo', 'ivy', 'dex']), a = pair, say = () => g.ev.filter(e => e.t === 'say' && /^pw_/.test(e.id)); at(g, 2, ANCHORS.li_riddle); at(g, 0, mouthOf(a)); run(g, 3); at(g, 1, mouthOf(a)); run(g, 30); const k = say().map(e => e.id + ':' + e.who); assert(k.includes('pw_ask_ivy:p0') && k.includes('pw_ivy:p1'), k.join(' ')); assert.equal(new Set(k).size, k.length);
  const h = set(['milo']); at(h, 0, mouthOf(a)); run(h, 20); at(h, 0, HEAVY.hv_foyer); run(h, 20); assert(!h.ev.some(e => /^pw_ask/.test(e.id || '')));
});
test('pencil notes: one for everything you can read, short, and no long dashes', () => {
  for (const id of [...Object.keys(NOTE_AT), 'note_sheet', 'note_fusebox', 'note_case_suet', 'note_case_nettle', 'note_case_thorne', 'note_case_latch']) { assert(MARGIN[id], id); assert(MARGIN[id].length < 95, id + ' is long'); assert(!/[\u2013\u2014]/.test(MARGIN[id])); }
});
const only = process.argv[2]; let bad = 0; for (const [n, f] of T) { if (only && !n.includes(only)) continue; try { const r = f(); console.log('PASS', n, r ? '   ' + r : ''); } catch (e) { bad++; console.log('FAIL', n, '\n    ', e.stack.split('\n').slice(0, 5).join('\n     ')); } } if (bad) { console.log(bad + ' failed'); process.exit(1); } console.log('powers ok');
