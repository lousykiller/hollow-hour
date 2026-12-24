// The truth. The film runs on into tonight: the party's own catches, seen from outside. Then who has been behind them, then his voice, then his hand.
import * as THREE from 'three';
import { BETTER, cueAt, SCENES } from '../../../shared/scenes.js';
import { ANCHORS } from '../../../shared/anchors.js';
import { COLLIDERS } from '../../../shared/props.js';
import { getWorld } from '../../../sim/index.js';
import { EASE, mix, smooth, trail } from '../kit.js';
import { figure } from './shapes.js';
import { SCREEN } from '../../../shared/film.js';
import { LEFT_S } from '../../world/props/works_film.js';

const SAMPLE = [{ x: 1.6, y: 0, z: 10.4 }, { x: -13.4, y: 0, z: 10.2 }, { x: -12.5, y: 0, z: -2.6 }], HER = [0, -2.5], SHEET = [0, SCREEN.y, SCREEN.z], TAU = Math.PI * 2; // SAMPLE: for looking at this without a game
export default function truth(c) {
  const K = c.k, at = id => cueAt(K, id), END = SCENES[K].dur, free = K === 'truth_free', { group } = c, S = c.party, n = S.length;
  const STAND = at('sting_soft') - 1.7, SHEETS = STAND - BETTER, TURN = at('build-3') - 0.1, ASK = at('a6_voice_ask_1') - 0.25, FLOOR = at('a6_voice_ask_2') - 0.2, MOVE = at('a6_wren_move'), HAND = at('brass_punch'), FIST = at('a6_wren_shotgun') - 0.1, GONE = at('floor_flip'), LAST = GONE + 1.15;
  const R = free ? [0.6] : [0.6, at('a6_replay_2') - 0.25, at('a6_replay_3') - 0.35], W = getWorld(), hitI = (c.state.seed || 0) % (n || 1), BARE = R.at(-1) + 1.7, spot = i => 1.7 - ((i - hitI + n) % n) * 0.95; // whoever it was going to be stands at the end, next to Wren
  const cast = {}, shots = [], pulls = [], picks = (c.data.c?.length ? c.data.c : free ? [{ x: 0, y: 0, z: 10.6 }] : c.state.flags.longhand ? [...SAMPLE.slice(0, 2), { ...SAMPLE[2], by: 'longhand' }] : SAMPLE).map(q => ({ ...q, ...(q.by === 'longhand' ? outOf(q) : {}), who: S.find(p => p.pid === q.pid) || S[0] }));

  // ---- the replays. Somebody on the floor, her in front of them, and what had them by the ankle
  // The white glove goes last, whatever else there is, and there it comes off. One catch is shown three times: the lines need the hand twice before they need the answer
  const long = picks.at(-1).by === 'longhand', only = long && picks.length > 1 ? picks.length - 1 : picks.length, used = new Set();
  R.forEach((t0, i) => {
    const bare = long && i === R.length - 1, nq = bare ? picks.length - 1 : i % only, again = used.has(nq); used.add(nq);
    const q = clear(picks[nq]), stop = R[i + 1] ?? SHEETS, view = place(q, again ? 1 : 0), [dx, dz] = view.d, yaw = Math.atan2(dx, dz) * 180 / Math.PI, V = q.who, on = { from: t0, to: stop };
    if (free) {
      cast['v' + i] = { kind: V.char, variant: V.variant, wear: V.wear, ...on, y: q.y, path: [[t0, q.x, q.z, yaw]], acts: [[0, { torch: 1, beam: 1, face: 'neutral', look: null }], [t0 + 2.3, { look: 'floor0', face: 'scared' }]] };
      cast['h' + i] = { kind: 'hush', ...on, y: q.y, path: [[t0, q.x - dx * 3.6, q.z - dz * 3.6, yaw + 180], [stop, q.x - dx * 1.6, q.z - dz * 1.6, yaw + 180]], acts: [[0, { mode: 'chase', look: 'v0', lit: 0.9 }]] };
      cast['a' + i] = { kind: 'arm', ...on, y: q.y, path: [[t0, q.x + dx * 1.7, q.z + dz * 1.7, yaw]], acts: [[0, { mode: 'rise', gone: 1 }], [t0 + 1.9, { mode: 'rise', lit: 1 }]] };
    }
    pulls.push({ i, q, bare, v: bare ? 0 : again || !q.pid ? i : undefined, rec: again || !q.pid ? { ...q, pid: q.pid || 'x', by: q.by || 'hush', t: (q.t || 0) + (i + 1) / 100 } : q, d: [dx, dz], yaw: Math.atan2(dx, dz), pace: bare ? [1.2, 1] : [[0, 1], [0.35, 0.5], [1.15, 1]][i], t0, stop });
    const [cx, cz] = view.cam, mid = [q.x, q.y + 0.75, q.z], from = [cx, q.y + view.h, cz], side = view.side, look = i === 1 ? [q.x + dx * 1.1, q.y + 0.4, q.z + dz * 1.1] : [q.x - dx * 0.7, q.y + 0.95, q.z - dz * 0.7];
    shots.push({ t: t0, room: W.roomAt(q.x, q.y + 0.3, q.z), pos: [from, [mix(cx, q.x, 0.14) + side[0] * 0.3, from[1] - 0.12, mix(cz, q.z, 0.14) + side[1] * 0.3]], look: [mid, look], fov: i === 1 ? [50, 33] : [50, 43], hand: 1.6, ease: i === 1 ? 'io' : 'line', ...(bare && {
      look: () => { const T = c.T, a = smooth(BARE - 0.9, BARE + 0.2, T), b = smooth(BARE + 1.3, BARE + 2.3, T), y = q.y + mix(mix(0.6, 0.1, a), 1.3, b), s = mix(mix(-0.2, 0.0, a), -1.35, b); return [q.x + dx * s, y, q.z + dz * s]; },
      fov: () => mix(mix(48, 38, smooth(BARE - 0.9, BARE + 0.2, c.T)), 50, smooth(BARE + 1.3, BARE + 2.3, c.T)) }) });
  });

  // ---- the workshop
  S.forEach((p, i) => { const x = spot(i), hit = i === hitI, z = hit ? -5.2 : -4.9 + (i % 2) * 0.35;
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, from: SHEETS, path: [[0, x, z, 0], [TURN + 0.15 + i * 0.1, x, z, 0], [TURN + 0.8 + i * 0.1, x, z, 180], [ASK + 0.3, x, z, 180], [ASK + 0.9, x, z, -60], [MOVE + 0.05, x, z, -60], ...(hit ? [[MOVE + 0.32, x - 0.95, z - 0.95, -60], [HAND + 1.2, x - 0.95, z - 0.95, -125], [GONE - 0.1, x - 0.8, z - 0.85, -125], [GONE + 0.5, x - 0.55, z + 0.1, -148], [LAST, x - 0.55, z + 0.1, -148], [LAST + 0.6, x - 0.55, z + 0.1, 170]] : [[HAND + 0.5, x, z, -100], [GONE + 0.05, x, z, -100], [GONE + 0.75, ...NEAR(i, x, z)], [LAST, ...NEAR(i, x, z)], [LAST + 0.6, ...NEAR(i, x, z).slice(0, 2), 180]])], // the one she pushed goes after her
      acts: [[0, { look: 'sheet', face: 'scared' }], [TURN + 0.1, { look: 'her', face: 'scared' }], [ASK + 0.2, { look: 'tubes', face: 'scared' }], [FLOOR + 2.6, { look: 'floor', face: 'scared' }], ...(hit ? [[MOVE + 0.08, { anim: 'stumble', face: 'scared', look: 'wren' }]] : [[HAND, { anim: 'scared', look: 'wren' }]]), [HAND + 1.1, { anim: hit ? 'interact' : 'scared', look: 'wren', face: 'scared' }], [GONE - 0.1, { anim: hit ? undefined : 'scared', look: 'floor', face: 'scared' }], [GONE + 0.45, { anim: hit ? 'kneel' : 'interact', look: 'floor', face: hit ? 'scared' : 'sad' }], [LAST + 0.1, { look: 'her', face: 'scared' }]] }; });
  function NEAR(i, x, z) { const X = x - 0.3, Z = -4.45; return [X, Z, Math.atan2(X - spot(hitI), Z + 4.25) * 180 / Math.PI]; } // and the others come as close as they dare
  const hx = spot(hitI), hz = -5.2, HOLE = [hx, hz + 0.95];
  cast.wren = { from: SHEETS, path: [[0, hx + 1.15, hz - 0.1, 0], [TURN + 0.2, hx + 1.15, hz - 0.1, 0], [TURN + 0.7, hx + 1.15, hz - 0.1, 180], [MOVE - 0.12, hx + 1.15, hz - 0.1, 180], [MOVE + 0.12, hx + 0.05, hz - 0.1, 270], [END, hx + 0.05, hz - 0.1, 325]],
    acts: [[0, { look: 'sheet', face: 'sad' }], [TURN + 0.05, { look: 'her', face: 'neutral' }], [ASK + 0.2, { look: 'tubes', face: 'grit' }], [FLOOR + 2.3, { look: 'floor', face: 'scared' }], [MOVE - 0.05, { look: 'p' + hitI, face: 'grit', anim: 'interact' }], [HAND + 0.1, { anim: 'scream', face: 'scared', look: 'p' + hitI, lit: 0.8 }], [HAND + 1.0, { anim: 'held', face: 'scared', look: 'p' + hitI, lit: 0.6 }], [FIST + 0.3, { anim: 'held', face: 'brave', look: 'lens', lit: 0.6 }], [GONE - 0.35, { anim: 'interact', face: 'scared', look: 'lens', lit: 0.7 }], [GONE + 0.35, { gone: 1 }]] };
  cast.fist = { kind: 'arm', from: HAND - 0.02, to: GONE + 0.7, path: [[0, ...HOLE, 0]], acts: [[0, { mode: 'hold', lit: 1 }], [GONE - 0.1, { mode: 'retract', lit: 1 }]] };
  cast.her = { kind: 'hush', from: SHEETS, path: [[0, ...HER, 0]], acts: [[0, { mode: 'still', lit: 0.55, look: 'lens' }], [HAND + 0.1, { mode: 'reach', lit: 0.8, look: 'wren' }], [GONE + 0.5, { mode: 'still', lit: 0.8, look: 'floor' }], [LAST + 0.5, { mode: 'still', lit: 0.85, look: 'mid' }]] };

  // her shadow, on the sheet, between them and the light
  const pane = c.keep(new THREE.PlaneGeometry(1, 1)), fig = figure(); c.keep(fig.tex); const sh = new THREE.Mesh(pane, c.keep(new THREE.MeshBasicMaterial({ map: fig.tex, transparent: true, depthWrite: false }))); sh.renderOrder = 6; sh.rotation.y = 0; group.add(sh);
  const crack = new THREE.Mesh(c.keep(new THREE.CircleGeometry(0.62, 9)), c.keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.8, 0.25), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))); crack.rotation.x = -Math.PI / 2; crack.position.set(HOLE[0], 0.03, HOLE[1]); group.add(crack);

  let held = null; const H = id => held || c.head(id); // where the fist has her now
  shots.push(
    { t: SHEETS, pos: [[0.5, 1.75, -7.6], [0.1, 1.85, -8.6]], look: [[-0.35, SCREEN.y, SCREEN.z], [-0.75, SCREEN.y - 0.05, SCREEN.z]], fov: [44, 38], hand: 0.5, ease: 'io' }, // somebody is still on it
    { t: STAND, pos: [[0.35, 1.5, -2.9], [0.1, 1.55, -3.9]], look: [[0, 1.95, SCREEN.z], [0, 2.05, SCREEN.z]], fov: [44, 38], hand: 0.7, ease: 'line' }, // over their heads, the lit sheet
    { t: TURN, pos: [[2.5, 1.2, -8.9], [2.0, 1.35, -7.9]], look: [[0, 1.5, -3], [0, 1.75, -2.5]], fov: [44, 37], hand: 0.6, key: () => [[-0.6, 2.4, -8.6], [0, 1.4, -4]] }, // from the sheet, back at them. She has been there the whole time
    { t: ASK, pos: [[-3.4, 1.5, -8.4], [-4.1, 1.75, -9.1]], look: [[-6.6, 2.0, -9.7], [-6.7, 2.05, -9.7]], fov: [46, 40], hand: 0.6, key: () => [[-3.2, 0.6, -7.6], [-6.6, 2.0, -9.7]] }, // where he speaks from
    { t: FLOOR, pos: [[hx + 1.9, 0.62, hz - 2.7], [hx + 1.55, 0.45, hz - 2.3]], look: [[hx - 0.2, 1.2, hz + 0.3], [hx - 0.1, 0.95, hz + 0.2]], fov: [50, 46], hand: 1, ease: 'line', key: () => [[hx + 2.4, 2.4, hz - 3], [hx, 1.1, hz]] }, // his voice, and the boards start to glow
    { t: HAND - 0.02, pos: [[hx + 1.7, 0.7, hz - 2.7], [hx + 1.5, 0.8, hz - 2.5]], look: [[hx, 1.3, hz], [hx, 1.45, hz]], fov: [58, 48], hand: 6, ease: 'out', key: () => [[hx + 2.2, 2.6, hz - 3], [hx, 1.4, hz]] },
    { t: FIST, pos: () => { const h = H('wren'), k = smooth(FIST, GONE - 0.4, c.T); return [h[0] + mix(0.75, 0.55, k), h[1] + 0.2, h[2] - mix(1.55, 1.2, k)]; }, look: () => { const h = H('wren'); return [h[0] + 0.02, h[1] + 0.2, h[2]]; }, fov: 42, hand: 1.6, glow: 0.3, key: () => [[hx + 1.8, 2.7, hz - 2.2], H('wren'), 0.3] },
    { t: GONE - 0.3, pos: [[hx + 1.7, 1.25, hz - 2.6], [hx + 1.6, 1.15, hz - 2.45]], look: [[hx, 1.0, hz], [hx, 0.35, hz]], fov: 50, hand: 4, key: () => [[hx + 2.2, 2.6, hz - 3], [hx, 0.8, hz]] },
    { t: LAST, pos: [[1.0, 1.15, -4.35], [0.8, 1.2, -4.1]], look: [[0, 1.85, -2.5], [0, 2.05, -2.5]], fov: [58, 48], hand: 0.7, ease: 'line', key: () => [[1.6, 2.5, -6.4], [0, 1.9, -2.5]] });

  const inFilm = T => T >= R[0] && T < SHEETS;
  return {
    cast, shots, handover: 1, get room() { return 'workshop'; },
    state(T, V) { for (const id in V.lights) if (id !== 'workshop') V.lights[id] = 'dim'; V.lights.workshop = T < TURN ? 'film' : T > FLOOR + 1.2 ? 'red' : 'dim'; V.flags = { ...V.flags, film_done: 1 }; V.puz = { ...V.puz, film: { p: 1 + Math.min(1, Math.max(0.001, (T - SHEETS) / LEFT_S)), run: T < TURN ? 1 : 0, near: T < STAND ? 1 : 0 } }; },
    tick(T, dt, cam) {
      c.T = T; const s = cam.shot; mark('lens', s.pos); mark('sheet', SHEET); mark('tubes', [-6.6, 2, -9.6]); mark('mid', [0, 1.2, -5]); mark('floor', [HOLE[0], 0, HOLE[1]]);
      for (const p of pulls) { // the ankle and the hand must meet, wherever this is
        if (T < p.t0 || T >= p.stop) continue; mark('floor0', [p.q.x, p.q.y, p.q.z]); const V = p.q.who;
        if (!free) c.actors.replayCatch(p.rec, { t: Math.min(p.bare ? 6.38 : 4.98, p.pace[0] + (T - p.t0) * p.pace[1]), yaw: p.yaw, bare: p.bare, ...(p.v === undefined ? {} : { v: p.v }), kind: V.char, variant: V.variant, wear: V.wear }); // the monsters thread's own replay of that very catch
        c.light(p.q.x + p.d[0] * 1.6, p.q.y + 0.35, p.q.z + p.d[1] * 1.6, 0xff8a3c, 5, 4.5); c.light(s.pos[0], s.pos[1] + 0.9, s.pos[2], 0xcfdcff, 2.4, 8);
      }
      if (!free && T >= SHEETS) c.actors.replayCatch(pulls[0].rec, { t: 9 }); // and put it away
      // the sheet: tonight, then plain light, then somebody standing in it
      const up = smooth(STAND + 0.9, STAND + 2.4, T); sh.visible = T >= SHEETS && T < TURN && up > 0; if (sh.visible) { fig.draw(smooth(TURN - 0.9, TURN - 0.2, T) * 0.35, false); sh.position.set(0.1 + Math.sin(T * 1.1) * 0.015, SCREEN.y - (1 - up) * 1.9 - 0.15, SCREEN.z + 0.17); sh.scale.set(2.3, 2.6, 1); sh.material.opacity = 0.93; }
      if (T >= SHEETS && T < FLOOR + 1) c.light(0, 2.1, SCREEN.z + 1.3, 0xffd9a0, T < TURN ? 6 : 9, 12);
      // under the boards
      const heat = smooth(FLOOR + 1.6, MOVE, T) * (1 - smooth(GONE + 0.15, GONE + 0.8, T)); crack.material.opacity = heat * (T < HAND ? 0.4 : 0.8); crack.visible = heat > 0.01; if (heat > 0.01) c.light(HOLE[0], 0.4, HOLE[1], 0xff7a30, (T < FIST ? 9 : 5) * heat, 5.5);
      if (T >= FLOOR) c.light(hx + 1.6, 2.6, hz - 2.4, 0xffc890, 2.2, 7);
      // Wren, in the fist
      if (T >= HAND + 0.16 && T < GONE + 0.4) { const g = c.anchor('fist', 'hand'), w = c.root('wren'), f = c.root('fist'); if (g && w) { f.updateWorldMatrix(true, true); const k = EASE.out(Math.min(1, (T - HAND - 0.16) / 0.12)); g.getWorldPosition(_v); w.position.set(mix(w.position.x, _v.x, k), mix(w.position.y, _v.y - 0.6, k), mix(w.position.z, _v.z - 0.02, k)); held = trail(held, [w.position.x, w.position.y + 1.22, w.position.z], dt); } }
      if (T >= LAST) c.light(0.6, 2.4, -4.0, 0xa8bcff, 4, 6);
    },
    fade: T => T < R[0] ? 1 : 0,
    fear: T => T > HAND && T < GONE + 0.5 ? 0.9 : T > TURN ? 0.35 : 0,
    grade: T => inFilm(T) ? 'sepia(.62) contrast(1.28) brightness(1.16) saturate(.8)' : '',
    screen: T => ({ film: inFilm(T) ? { t: T, cut: Math.min(...R.map(r => T >= r ? T - r : 9)) } : null }),
  };
  /** The Long Hand takes people who are in a wardrobe. The picture needs them in front of it. */
  function outOf(q) { const a = Object.values(ANCHORS).find(a => a.type === 'hide' && Math.hypot(a.x - q.x, a.z - q.z) < 0.4 && Math.abs(a.y - q.y) < 1); if (!a) return {}; const r = a.ry * Math.PI / 180; return { x: a.x - Math.sin(r) * 1.7, y: a.y, z: a.z - Math.cos(r) * 1.7 }; }
  function mark(id, p) { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; }
  /** Room to play it in: which way they were being pulled, and where a camera can stand and see all three. */
  function clear(q) { // somewhere a camera can see it: right there, or a few steps away in the same room
    if (q.at) return q.at; let best = null, room = W.roomAt(q.x, q.y + 0.3, q.z);
    for (const [r, n] of [[0, 1], [1.3, 8], [2.6, 8], [3.9, 8]]) { for (let i = 0; i < n; i++) { const p = { ...q, x: q.x + Math.sin(i / n * TAU) * r, z: q.z + Math.cos(i / n * TAU) * r }; if (r && (W.roomAt(p.x, q.y + 0.3, p.z) !== room || !c.render.rig.free(p.x, q.y + 0.5, p.z))) continue; const v = place(p).v + r * 0.6; if (!best || v < best.v) best = { v, p }; } if (best?.v < 5) break; }
    return q.at = best?.p || q;
  }
  function place(q, other) {
    const boxes = COLLIDERS.filter(k => !k.flag && !k.on && k.b[3] > q.x - 5.2 && k.b[0] < q.x + 5.2 && k.b[5] > q.z - 5.2 && k.b[2] < q.z + 5.2 && k.b[4] > q.y + 0.15 && k.b[1] < q.y + 2.3).map(k => k.b);
    const ok = (x, y, z) => c.render.rig.free(x, y, z) && !boxes.some(b => x > b[0] - 0.08 && x < b[3] + 0.08 && y > b[1] && y < b[4] + 0.08 && z > b[2] - 0.08 && z < b[5] + 0.08), line = (x, z, X, Z, h, H = h) => { const l = Math.hypot(X - x, Z - z); let s = 0; for (let t = 0.2; t < l; t += 0.2) if (!ok(x + (X - x) * t / l, q.y + h + (H - h) * t / l, z + (Z - z) * t / l)) s++; return s; }; let best = null;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = [Math.sin(a), Math.cos(a)], cost = line(q.x, q.z, q.x + d[0] * 2.1, q.z + d[1] * 2.1, 0.5) + line(q.x, q.z, q.x - d[0] * 2.6, q.z - d[1] * 2.6, 0.9) * 1.2;
      for (const s of [-1, 1]) for (const D of [4.6, 3.9, 3.3, 2.8]) for (const b of [0, 0.5, -0.5]) for (const up of [1.35, 2.15]) { const e = [Math.sin(a + s * (Math.PI / 2 + b)), Math.cos(a + s * (Math.PI / 2 + b))], x = q.x + e[0] * D, z = q.z + e[1] * D; if (!ok(x, q.y + up, z) || !W.roomAt(x, q.y + 1, z)) continue;
        const v = cost * 3 + (line(x, z, q.x, q.z, up, 0.35) + line(x, z, q.x - d[0] * 1.6, q.z - d[1] * 1.6, up, 0.8) + line(x, z, q.x + d[0] * 1.2, q.z + d[1] * 1.2, up, 0.2)) * 2 + (up > 2 ? 1.2 : 0) + (4.6 - D) * 0.8 + Math.abs(b) * 0.4 + ((i + s + 1) % 5) * 0.05; if (!best || v < best.v) best = { v, d, cam: [x, z], side: [d[0] * s, d[1] * s], h: up }; } }
    if (best && other) { best.cam = [q.x + (best.cam[0] - q.x) * 0.7, q.z + (best.cam[1] - q.z) * 0.7]; best.h = Math.max(0.8, best.h - 0.5); }
    return best || { v: 99, d: [0, 1], cam: [q.x + 3, q.z], side: [0, 1], h: 1.35 };
  }
}
const _v = new THREE.Vector3();
