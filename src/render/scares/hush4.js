// The four ways the Hush catch goes. Same story every time, so act 6 can replay it: something brass has you, she takes you back.
// 0 face to face   1 dragged off backwards, she comes over the top   2 the dropped torch   3 her hands over your eyes
// Rules for all four: 1.5 s, black by 1.44. One brass hand on screen that is not hers. Her hands only ever hold, cover or cradle.
import { THREE, V, clamp, lerp, smooth, seeded, surface, blob, tube, torus, TAU, PI, K, heroMesh } from './kit.js';
import { key, pulse, U } from './stage.js';

const strobe = (t, a, b, n) => (t > a && t < b ? (Math.floor((t - a) * n) % 2 ? 0.35 : 1) : 1);
/** n = how many times she has caught this player before. Always 0 first, then the other three in an order of their own; never the same twice running. */
export function hushTurn(pid, n) {
  let h = 0; for (const c of String(pid || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; const r = ((n % 4) + 4) % 4; return r === 0 ? 0 : 1 + ((r - 1) + h % 3) % 3;
}
const snaps = (at, k = 'scare_thread_snap') => at.map(t => [t, k]);
const gone = (t, at) => { let n = 0, f = 1; for (const a of at) if (t >= a) { n++; f = clamp((t - a) / 0.22, 0, 0.99); } return n ? n - 1 + Math.max(f, 0.001) + (f >= 0.99 ? 0.009 : 0) : 0; };
const count = (t, at) => { const g = gone(t, at); return at.some(a => t >= a) ? Math.floor(g) + 1 + (g - Math.floor(g)) * 0.98 : 0; };
const put = (s, o, x, y, z, rx = 0, ry = 0, rz = 0, k = U) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(k); if (o.parent !== s.root) s.root.add(o); s.cast.push(o); return o; };

// ---------------------------------------------------------------- things on the floor (hero units)
function boards() {
  const R = seeded(8), parts = []; for (let i = 0; i < 15; i++) { const x = (i - 7) * 0.62, z0 = 1.2 + R() * 0.2; let z = z0; while (z > -14) { const L = 3 + R() * 3; parts.push({ g: surface(3, 10, (u, v) => { const e = Math.min(u, 1 - u) * 3; return [x + (u - 0.5) * 0.6, (e < 0.5 ? -0.05 : 0) + 0.012 * Math.sin(v * 9 + i), z - v * (L - 0.04)]; }, { closed: false }), color: ['#5a4230', '#4c3728', '#664b35', '#3f2e24'][Math.floor(R() * 4)], k: K.bark, rough: 0.8, paint: (px, py, pz, c) => c.multiplyScalar(0.75 + 0.35 * Math.sin(px * 40 + Math.sin(pz * 2) * 2) * 0.5) }); z -= L; } }
  const g = new THREE.Group(); g.add(heroMesh(parts, {})); return g;
}
function torch() { // lies along +X, lens at the +X end
  const g = new THREE.Group(), pr = [[-0.52, 0.0], [-0.5, 0.1], [-0.1, 0.105], [0.12, 0.105], [0.3, 0.17], [0.48, 0.18], [0.5, 0.15]];
  g.add(heroMesh([{ g: surface(18, 6, (u, v) => { const q = pr[Math.round(v * 6)], a = u * TAU; return [q[0], Math.sin(a) * q[1], Math.cos(a) * q[1]]; }), color: '#6a7384', k: K.metal, metal: 0.8, rough: 0.35 }, { g: blob(0.02, 0.155, 0.155, { w: 16, h: 10 }), color: '#fff2c8', emit: 2.4, p: [0.49, 0, 0] }, { g: torus(0.11, 0.02, 18, 6).rotateY(PI / 2), color: '#d94f30', k: K.cloth, p: [-0.3, 0, 0] }, { g: blob(0.05, 0.02, 0.03, { w: 8, h: 6 }), color: '#d94f30', k: K.cloth, p: [0.02, 0.11, 0] }], {})); return g;
}
function beam() { // the pool it throws on the boards: a hard-edged fan, flat, no haze
  const g = new THREE.Group(); g.add(heroMesh([{ g: surface(20, 1, (u, v) => { const a = (u - 0.5) * 0.62, r = v ? 9 : 0.25; return [Math.cos(a) * r, 0, Math.sin(a) * r]; }, { closed: false }), color: '#ffd89a', emit: 1 }], { transparent: true, additive: true, alpha: 0.5, ink: 0 }, 1002)); return g;
}
function hem() { // the bottom of her skirt, a hand above the boards. Whalebone, rags, and nothing standing in it
  const R = seeded(21), P = [], pr = y => lerp(1.65, 0.95, smooth(0.2, 3.2, y)); const at = (a, y, o = 0) => [Math.sin(a) * (pr(y) + o), y, Math.cos(a) * (pr(y) + o) * 0.8];
  P.push({ g: surface(56, 12, (u, v) => { const a = u * TAU, y = lerp(3.4, 0.24, v), n = 0.1 * Math.sin(a * 11 + 1) * v + 0.04 * Math.sin(a * 23) * v, torn = v > 0.9 ? 0.16 * Math.abs(Math.sin(a * 7.5)) + 0.1 * Math.abs(Math.sin(a * 17)) : 0, q = at(a, y, n); return [q[0], y + torn, q[2]]; }), color: '#aeb0b4', k: K.cloth, rough: 0.95, paint: (x, y, z, c) => c.multiplyScalar(lerp(0.12, 1, smooth(0.35, 1.7, y + 0.25 * Math.sin(x * 9) + 0.12 * Math.sin(x * 23 + z * 9)))) });
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + R() * 0.2, w = 0.16 + R() * 0.14, end = 0.02 + R() * 0.4; P.push({ g: surface(2, 12, (u, v) => { const y = lerp(3.2, end, v), q = at(a + (u - 0.5) * w * 2 * (v > 0.99 ? 0.05 : 1 - 0.55 * v) / pr(y) * 1.2, y, 0.1 + 0.05 * Math.sin(v * 8 + i) + (u === 0.5 ? 0.05 : 0)); return q; }, { closed: false }), color: i % 3 ? '#262c42' : '#39405a', k: K.cloth, rough: 0.95 }); }
  for (const y of [0.55, 1.5]) P.push({ g: tube(Array.from({ length: 25 }, (_, i) => at(i / 24 * TAU, y, 0.02)), 0.028, { seg: 48, sides: 5 }), color: '#c9c0a4', k: K.bark, rough: 0.5 });
  for (let i = 0; i < 6; i++) { const a = R() * TAU, q = at(a, 0.4, 0.05); P.push({ g: tube([q, [q[0], 0.22, q[2]], [q[0], 0.1, q[2]], [q[0], 0.0, q[2]]], [0.03, 0.014, 0.024, 0.004], { seg: 6, sides: 5 }), color: '#0c0e1c', k: K.wet, rough: 0.1 }); }
  const g = new THREE.Group(); g.add(heroMesh(P, {})); return g;
}

const S0 = [0.2, 0.29, 0.36], S1 = [0.84, 0.92, 1.0], S2 = [0.84, 0.93, 1.02], S3 = [0.98];
const cold = [0.5, 0.7, 1.6];

export const HUSH = [
  // ---------------------------------------------------------------- 0. She drops from above and opens her arms. Something else has you from behind.
  { dur: 1.5, hero: ['heroHush', 'heroGear'], sfx: [[0, 'scare_hush'], ...snaps(S0), [0.42, 'scare_brass_grab'], [0.98, 'scare_brass_tear'], [1.12, 'scare_hush_hold']], frame(t, s) {
    const h = s.hero('heroHush'), brass = s.hero('heroGear'), p = s.aspect < 1, kind = smooth(0.92, 1.12, t), out = smooth(0.44, 0.9, t) * (1 - kind);
    h.set({ open: key(t, [0, 0.1], [0.1, 0.35, 'o'], [0.2, 0.7], [0.36, 0.95], [0.92, 0.8], [1.12, 0.12]), snap: count(t, S0), calm: t > 1.0, lids: key(t, [0, 0], [0.5, 0], [0.95, 0.15], [1.12, 0.6]), eye: key(t, [0, 1.6], [0.9, 1.2], [1.15, 0.6]), look: t < 0.45 ? [0, 0] : t < 0.95 ? [0, -0.45] : [0, -0.1] });
    s.view.fov = key(t, [0, 0], [0.1, 14, 'o'], [0.44, 10], [0.7, 30, 'o'], [0.95, 26], [1.1, 4, 'o']);
    s.view.y = key(t, [0.42, 0], [0.62, -1.05, 'i'], [0.95, -1.15], [1.15, -0.7]); s.view.z = key(t, [0.42, 0], [0.94, 0.95, 'o'], [1.12, 0.3, 'o']); s.view.pitch = key(t, [0, -0.25], [0.08, 0.1, 'o'], [0.44, 0.05], [0.65, 0.42, 'o'], [1.15, 0.12]);
    s.view.roll = key(t, [0.44, 0], [0.6, 0.35, 'o'], [0.95, -0.2], [1.12, 0.06]); s.lens(s.camera);
    s.face(h, { x: key(t, [0, -0.1], [0.09, 0, 'o'], [0.6, 0.05], [1.1, 0]), y: key(t, [0, 1.15], [0.075, 0.04, 'o'], [0.44, 0.0], [0.72, 0.16], [1.1, 0.02]), dy: -0.2, s: key(t, [0, 0.72], [0.1, 0.9, 'o'], [0.44, 1.0], [0.78, 0.56, 'o'], [0.94, 0.6], [1.1, 0.88, 'o'], [1.5, 0.95]),
      roll: key(t, [0, -0.7], [0.1, 0.1, 'o'], [0.44, -0.07], [0.8, 0.2], [1.12, 0.14]), pitch: key(t, [0, 0.55], [0.12, 0.05, 'o'], [0.95, 0.1], [1.15, 0.2]) });
    const close = smooth(0.96, 1.16, t), rea = smooth(0.5, 0.8, t) * (1 - close), arm = d => ({ arm: true, s: p ? lerp(0.55, 1, Math.max(out, close)) : 1, x: d * key(t, [0.06, p ? 1.9 : 1.4], [0.22, p ? 1.12 : 0.86, 'o'], [0.8, p ? 1.05 : 0.6], [1.16, p ? 1.12 : 0.74, 'o']), y: key(t, [0.06, -0.9], [0.22, 0.02, 'o'], [0.75, -0.15], [1.16, -0.2]) - (p ? lerp(0.55, 0.1, Math.max(out, close)) : 0) + d * 0.05, z: lerp(p ? lerp(0.25, 0.4, close) : 0.4, 0.62, out), roll: -d * lerp(lerp(0.42, 0.12, rea), p ? 0.75 : -0.45, close), yaw: d * lerp(0.35, 0.7, close), pitch: lerp(0.05, 0.75, rea) * (1 - close), curl: lerp(key(t, [0.1, 0.05], [0.4, 0.22], [0.8, 0.1]), 0.36, close) });
    if (!p || t > 0.14) { s.prop(h.hl, arm(-1)); s.prop(h.hr, arm(1)); }
    fromBehind(s, brass, t, 0.38, 1.0, p);
    s.light({ p0: [0.1, lerp(-0.45, 0.35, kind), -0.1], c0: [lerp(2.6, 2.1, kind), lerp(2.5, 1.45, kind), lerp(2.7, 0.95, kind)], c1: cold, amb: [0.03 + 0.2 * kind, 0.03 + 0.14 * kind, 0.05 + 0.06 * kind], rim: [0.45, 0.55, 1.1].map((q, i) => lerp(q, [0.7, 0.45, 0.25][i], kind)), gain: key(t, [0, 3.2], [0.14, 1.25], [0.9, 1.1], [1.2, 0.8]) * strobe(t, 0.12, 0.2, 24) });
    s.room(key(t, [0, 0.3], [0.1, 0.1], [0.44, 0.1], [0.7, 0.5], [0.95, 0.35], [1.2, 0.04]));
    s.white(pulse(t, 0, 0.034)); s.edge(0.5 * out, [0.12, 0.02, 0.0]); s.lids(key(t, [1.14, 0], [1.42, 1, 's'])); s.black(key(t, [1.36, 0], [1.44, 1]));
    s.shake([[0, 1.5, 0.2, 1, 0.12], ...S0.map(a => [a, 0.7, 0.8, 0.3]), [0.44, 1.9, 0.8, 1, 0.1], [0.62, 1.2, -0.8, 0.8], [0.78, 1.0, 0.8, 1], [0.97, 1.5, -0.5, 1]], h);
  } },

  // ---------------------------------------------------------------- 1. Off your feet and away backwards. She gets smaller. She is gone. She is right there, the wrong way up.
  { dur: 1.5, hero: ['heroHush', 'heroGear'], sfx: [[0, 'scare_brass_grab'], [0.1, 'scare_drag_boards'], [0.6, 'scare_lamp_out'], [0.72, 'scare_hush'], ...snaps(S1), [1.08, 'scare_brass_tear'], [1.18, 'scare_hush_hold']], frame(t, s) {
    const brass = s.hero('heroGear'), h = s.hero('heroHush'), p = s.aspect < 1, over = t >= 0.7, kind = smooth(1.04, 1.2, t), run = smooth(0.06, 0.6, t);
    s.view.fov = key(t, [0, 8], [0.12, 26, 'o'], [0.6, 34], [0.7, 6], [1.2, 0]); s.view.y = key(t, [0, 0], [0.14, -1.0, 'i'], [0.7, -1.2], [1.2, -0.9]); s.view.z = key(t, [0.05, 0], [0.62, 1.9, 'l'], [1.05, 2.1], [1.2, 1.6, 'o']); s.view.pitch = key(t, [0, -0.2], [0.14, 0.34, 'o'], [0.6, 0.26], [0.72, 0.1]);
    s.view.roll = over ? key(t, [0.7, 0.2], [1.0, -0.1]) : 0.16 * Math.sin(t * 26); s.lens(s.camera);
    if (!over) { // the whole of her, arms out, going away down the corridor. She is trying to keep up
      const c = s.actor('hush'), z = lerp(-1.25, -7.5, 1 - (1 - run) ** 1.5); c.pose({ x: 0.12 * Math.sin(t * 9) * run, y: lerp(-1.95, -1.25, smooth(0, 0.5, run)), z, yaw: PI, mode: 'chase', speed: 3, aware: 1, lit: lerp(1.15, 0.75, run), look: { x: 0, y: 0, z: 0 } }, t); s.cast.push(c.root);
    } else {
      const g = count(t, S1); h.set({ open: key(t, [0.7, 0.3], [0.8, 0.75, 'o'], [1.0, 1], [1.18, 0.12]), snap: g, fall: true, calm: t > 1.1, lids: key(t, [0.7, 0], [1.04, 0], [1.2, 0.6]), eye: key(t, [0.7, 2], [1.2, 0.7]), look: t < 1.04 ? [0, 0] : [0, 0.4] });
      s.face(h, { x: key(t, [0.7, 0.1], [0.78, 0, 'o']), y: key(t, [0.7, 1.7], [0.775, 0.02, 'o'], [1.04, -0.02], [1.2, 0.08]), dy: 0.3, s: key(t, [0.7, 0.7], [0.79, 0.86, 'o'], [1.04, 0.94], [1.5, 0.86]), roll: PI + key(t, [0.7, 0.5], [0.8, -0.09, 'o'], [1.04, 0.08], [1.2, -0.12]), pitch: key(t, [0.7, -0.5], [0.8, 0, 'o']) });
      if (t > 1.02) for (const [q, d] of [[h.hl, 1], [h.hr, -1]]) s.prop(q, { x: d * key(t, [1.02, p ? 1.7 : 1.3], [1.2, p ? 1.0 : 0.8, 'o']), y: key(t, [1.02, 1.5], [1.2, 0.35, 'o']), z: 0.42, roll: PI - d * 0.5, yaw: d * 0.6, curl: key(t, [1.02, 0.02], [1.24, 0.36]), s: p ? 0.8 : 1 });
    }
    if (t < 1.2) { // one hand, over your shoulder from the right, and it does not let go for the dark
      const tear = smooth(1.03, 1.18, t), j = (over ? 0.006 : 0.03) * Math.sin(t * 44), g = key(t, [0, 0.72], [0.07, 1, 'o']); s.prop(brass.hr, { tight: false, x: lerp(1.9, p ? 0.62 : 0.70, g) + tear * 1.1 + j, y: (p ? -0.74 : -0.42) + j * 1.5 - tear * 0.3, z: 0.25, roll: 1.12 - tear * 0.5, pitch: -0.4, yaw: PI, curl: key(t, [0, 0.1], [0.09, 0.5, 'b'], [1.02, 0.6], [1.08, 0.1, 'o']), s: p ? 0.62 : 1 }); }
    s.light({ p0: [0.1, over ? lerp(-0.4, 0.3, kind) : 0.1, -0.12], c0: [2.4, lerp(2.3, 1.6, kind), lerp(2.6, 1.0, kind)], c1: cold, amb: [0.03 + 0.18 * kind, 0.03 + 0.12 * kind, 0.06], rim: [lerp(0.45, 0.7, kind), 0.5, lerp(1.1, 0.3, kind)], gain: over ? key(t, [0.7, 3], [0.82, 1.2], [1.2, 0.85]) : 1.0 });
    s.room(over ? key(t, [0.7, 0.06], [1.2, 0.03]) : key(t, [0, 0.9], [0.5, 0.6], [0.6, 0.1])); s.white(pulse(t, 0, 0.034) + pulse(t, 0.72, 0.034)); s.edge(over ? 0.2 : 0.75, [0, 0, 0.01]);
    s.black(t >= 0.6 && t < 0.7 ? 1 : key(t, [1.36, 0], [1.44, 1])); s.lids(key(t, [1.2, 0], [1.42, 1, 's']));
    s.shake([[0, 1.9, 0.6, 1, 0.1], [0.16, 0.8, 0.9, 0.7, 0.34], [0.72, 1.7, 0.2, 1, 0.08], ...S1.map(a => [a, 0.8, 0.8, 0.4]), [1.08, 1.5, -0.5, 1]], over ? h : null);
  } },

  // ---------------------------------------------------------------- 2. You are on the floor in the dark. Only the torch is moving.
  { dur: 1.5, hero: ['heroHush', 'heroGear'], sfx: [[0, 'scare_torch_drop'], [0.08, 'scare_torch_roll'], [0.3, 'scare_hem'], [0.48, 'scare_brass_tap'], [0.56, 'scare_brass_tap'], [0.66, 'scare_lamp_out'], [0.76, 'scare_hush'], ...snaps(S2), [1.14, 'scare_hush_hold']], frame(t, s) {
    const h = s.hero('heroHush'), brass = s.hero('heroGear'), p = s.aspect < 1, face = t >= 0.76, kind = smooth(1.06, 1.24, t), w = Math.min(1, s.aspect / 1.4), fy = -0.17, bounce = 0.05 * Math.exp(-t * 9) * Math.abs(Math.cos(t * 30));
    s.view.y = key(t, [0, 0], [0.1, -1.25, 'i']); s.view.roll = key(t, [0, 0], [0.12, 0.5, 'o']); s.view.pitch = key(t, [0, 0], [0.1, -0.2, 'o']); s.lens(s.camera);
    put(s, s.extra('floor', boards), 0, fy - bounce, -0.2, 0.0, 0.07, 0.05);
    // it rolls across in front of you and swings round as it goes
    const roll = key(t, [0.02, 0], [0.62, 1, 'o']), tx = lerp(-0.42, 0.24, roll) * lerp(0.55, 1, w), tz = lerp(-0.62, -0.82, roll), ang = key(t, [0.02, 3.3], [0.16, 2.75, 'l'], [0.3, 1.72, 'l'], [0.48, 1.1, 'l'], [0.62, -0.5, 'i'], [0.76, -1.9, 'h'], [0.8, 2.9, 'h'], [1.5, 2.86]);
    const lit = t < 0.05 ? 0 : t < 0.66 ? strobe(t, 0.05, 0.16, 30) : face ? 1 : 0, T = put(s, s.extra('torch', torch), face ? 0.36 * lerp(0.6, 1, w) : tx, fy + 0.045 + bounce, face ? -0.62 : tz, 0, face ? 2.9 : ang, 0); T.children[0].rotation.x = roll * 14; T.children[0].material.uniforms.uEmit.value = lit * 1.2;
    const b = s.extra('beam', beam); if (lit) put(s, b, T.position.x, fy + 0.008, T.position.z, 0, T.rotation.y, 0.05); b.children[0].material.uniforms.uAlpha.value = 0.42 * lit;
    const dx = Math.cos(T.rotation.y), dz = -Math.sin(T.rotation.y);
    if (!face) { // what the beam goes over: a hem that nobody is standing in, then a hand that is not hers
      const H = s.extra('hem', hem); put(s, H, 0.02 * w, fy + 0.065 + 0.008 * Math.sin(t * 5), -1.62, 0, 0.3 + t * 0.12, 0, U * 0.92);
      const tap = t > 0.48 && t < 0.53 || t > 0.56 && t < 0.62 ? 1 : 0; if (t > 0.2) s.prop(brass.hr, { x: 0.5, y: 0, z: 0.6, curl: 0 }), put(s, brass.hr, 0.60 * lerp(0.42, 1, w), fy + 0.075, lerp(-1.4, -0.86, key(t, [0.4, 0], [0.48, 0.45, 'o'], [0.56, 0.45], [0.62, 1, 'o'])), 1.0 - 0.14 * tap, -0.5, 0.0, U * 1.05), brass.hr.curl(tap ? 0.34 : 0.14);
      const q = 0.5; s.light({ p0: [T.position.x + dx * q, fy + 0.16, T.position.z + dz * q], c0: [5.2 * lit, 4.2 * lit, 2.7 * lit], p1: [T.position.x, fy + 0.1, T.position.z + 0.1], c1: [0.55 * lit, 0.42 * lit, 0.28 * lit], amb: [0.012, 0.012, 0.03], rim: [0.05, 0.07, 0.16], far: 0.35, gain: 1.1 });
    } else { // she has come down to where you are. Cheek on the boards, like a mother looking under a bed
      h.set({ open: key(t, [0.76, 0.3], [0.84, 0.7], [1.02, 1], [1.2, 0.15]), snap: count(t, S2), lids: key(t, [0.76, 0], [1.06, 0], [1.24, 0.62], [1.4, 0.8]), eye: key(t, [0.76, 1.8], [1.2, 0.7]), look: [0, 0], ribbon: 'l' });
      s.face(h, { x: p ? -0.05 : -0.16, y: key(t, [0.76, 0.1], [0.84, 0.0, 'o']), s: key(t, [0.76, 0.8], [0.83, p ? 0.76 : 1.18, 'o'], [1.06, p ? 0.82 : 1.28], [1.5, p ? 0.78 : 1.2]), dx: 0, dy: -0.12, roll: 1.42 + key(t, [0.76, 0.3], [0.84, 0, 'o'], [1.1, 0.06]), yaw: 0, pitch: key(t, [0.76, 0.3], [0.84, 0.05, 'o']) });
      if (t < 1.3) { s.prop(brass.hr, { x: 0.5, y: 0, z: 0.4, curl: 0.4 }); put(s, brass.hr, 0.21 * lerp(0.6, 1, w), fy + 0.05 - 0.2 * kind, -0.48 - 0.15 * kind, 1.25, -0.5, 0, U * 0.7); brass.hr.curl(key(t, [0.76, 0.12], [0.93, 0.24, 'o'], [1.02, 0.36, 'o'], [1.14, 0.05])); }
      if (t > 1.0) s.prop(h.hl, { x: key(t, [1.0, -1.1], [1.2, -0.62, 'o'], [1.42, -0.2]), y: key(t, [1.0, 1.6], [1.2, 0.72, 'o'], [1.42, 0.2]), z: 0.34, roll: -2.5, yaw: 0.35, pitch: 0.1, curl: key(t, [1, 0.04], [1.4, 0.22]), s: p ? 0.7 : 0.9 }); // her hand comes down over your eyes, slowly
      s.light({ p0: [0.24 * lerp(0.6, 1, w), lerp(-0.13, -0.02, kind), -0.22], c0: [3.4, 2.7, 1.8], c1: [0.4, 0.55, 1.2], amb: [0.02 + 0.09 * kind, 0.02 + 0.07 * kind, 0.04], rim: [0.3, 0.32, 0.6], far: 1, gain: key(t, [0.76, 2.4], [0.84, 1.15], [1.24, 0.85]) });
    }
    s.room(key(t, [0, 0.4], [0.05, 0])); s.white(pulse(t, 0, 0.03) * 0.8 + pulse(t, 0.76, 0.03)); s.black(t >= 0.66 && t < 0.76 ? 1 : key(t, [1.34, 0], [1.44, 1])); s.lids(key(t, [1.16, 0], [1.42, 1, 's']));
    s.shake([[0, 1.6, 0.8, 1], [0.1, 0.9, 0.2, 1], [0.76, 1.8, 0.3, 1, 0.08], ...S2.map(a => [a, 0.8, 0.8, 0.4])], face ? h : null);
  } },

  // ---------------------------------------------------------------- 3. Guess who. Long hands close over your eyes from behind, and between the fingers something else is coming.
  { dur: 1.5, hero: ['heroHush', 'heroGear'], sfx: [[0, 'scare_hands_close'], [0.26, 'scare_brass_reach'], [0.62, 'scare_brass_grab'], [0.72, 'scare_hands_shut'], [0.9, 'scare_hush'], ...snaps(S3), [1.12, 'scare_hush_hold']], frame(t, s) {
    const h = s.hero('heroHush'), brass = s.hero('heroGear'), p = s.aspect < 1, w = clamp(s.aspect / 1.6, 0.42, 1.25), last = t >= 0.88, kind = smooth(1.04, 1.24, t);
    s.view.pitch = key(t, [0, 0], [0.08, 0.06, 'o'], [0.62, 0.02], [0.7, -0.05, 'o']); s.view.z = key(t, [0.0, 0], [0.6, 0.12], [0.72, 0.4, 'o']); s.view.fov = key(t, [0, 0], [0.6, -8], [0.7, 6, 'o']); s.lens(s.camera);
    // the brass hand, out of the dark, opening
    if (t > 0.16 && t < 0.88) { const g = key(t, [0.16, 0], [0.5, 0.5, 'l'], [0.6, 0.55], [0.67, 1, 'i']); s.prop(brass.hr, { x: key(t, [0.16, 0.1], [0.6, 0.02]), y: lerp(-0.62, -0.16, g), z: lerp(1.25, 0.3, g), roll: 0.1 + 0.1 * Math.sin(t * 7), pitch: lerp(0.7, 0.3, g), yaw: 0, curl: key(t, [0.16, 0.6], [0.5, 0.05, 'l'], [0.6, 0.0], [0.68, 0.35, 'i']), s: 1 }); }
    // hers: palms to your face, thumbs up, the way you play it with a small child
    const shut = key(t, [0, 0], [0.09, 0.74, 'o'], [0.24, 0.6], [0.6, 0.62], [0.72, 1, 'o'], [0.88, 1], [0.96, 0.0, 'o']);
    const hold = last ? key(t, [0.88, 1], [1.0, 0.0, 'o'], [1.16, 0.12], [1.42, 1]) : shut;
    for (const [q, d] of [[h.hl, -1], [h.hr, 1]]) for (let f = 0; f < 1; f++) s.prop(q, { tight: false, x: d * lerp(last ? 1.75 : 1.5, 0.5, hold) / (p ? 0.8 : 1), y: d * 0.16 - 0.05 + lerp(0.5, 0, Math.min(1, t * 10)) * -1, z: 0.17, roll: d * (PI / 2 - 0.12 + 0.1 * (1 - hold)), pitch: 0.0, yaw: d * 0.1, curl: lerp(0.02, 0.1, hold) + 0.03 * Math.sin(t * 6 + d), s: p ? 0.42 : 0.62 });
    if (last) { // one look, over your shoulder, from beside your cheek
      h.set({ open: key(t, [0.88, 0.5], [0.98, 0.9, 'o'], [1.2, 0.1]), snap: count(t, S3), lids: key(t, [0.88, 0], [1.02, 0.05], [1.24, 0.66]), eye: 1.2, look: key(t, [0.88, 0], [0.95, 1, 'o']) > 0.5 ? [-0.55, 0] : [0, 0], ribbon: 'r' });
      s.face(h, { x: key(t, [0.88, p ? 1.2 : 1.1], [0.96, p ? 0.18 : 0.34, 'o'], [1.5, p ? 0.12 : 0.26]), y: 0.02, dy: -0.24, s: p ? 0.92 : 1.02, yaw: key(t, [0.88, -1.1], [1.0, -0.55, 'o'], [1.24, -0.45]), roll: key(t, [0.88, 0.5], [0.98, 0.2, 'o'], [1.24, 0.12]) });
    } else h.set({ ribbon: 'r' });
    s.light(last ? { p0: [-0.25, lerp(-0.2, 0.2, kind), -0.1], c0: [2.6, lerp(2.4, 1.8, kind), lerp(2.6, 1.2, kind)], c1: cold, amb: [0.03 + 0.12 * kind, 0.03 + 0.09 * kind, 0.05], rim: [0.45, 0.5, 0.9], gain: key(t, [0.88, 2.6], [0.98, 1.15], [1.24, 0.85]) }
      : { p0: [0.05, -0.1, lerp(-0.75, -0.32, smooth(0.3, 0.66, t))], c0: [3.4, 2.3, 1.1], p1: [0, 0.3, 0.12], c1: [0.32, 0.38, 0.6], amb: [0.03, 0.03, 0.05], rim: [0.35, 0.42, 0.85], far: 0.8, gain: 1.15 });
    s.room(last ? 0.03 : key(t, [0, 0.8], [0.3, 0.45], [0.66, 0.2])); s.white(pulse(t, 0, 0.03) * 0.5 + pulse(t, 0.62, 0.03) * 0.7); s.black(t >= 0.76 && t < 0.88 ? 1 : key(t, [1.36, 0], [1.44, 1])); s.lids(key(t, [1.18, 0], [1.42, 1, 's']));
    s.shake([[0, 1.3, 0.9, 0.3], [0.62, 1.9, 0.3, 1, 0.08], [0.72, 0.7, 0.8, 0.2], [0.9, 1.4, 0.8, 0.5, 0.06], [0.98, 0.8, 0.8, 0.4]], last ? h : null);
  } },
];

// the brass fingers come in from behind you, over the bottom of the frame, and are torn off at `end`
function fromBehind(s, brass, t, from, end, p, jig = 0) {
  if (t <= from || t > end + 0.12) return; const g = key(t, [from, 0], [from + 0.09, 1, 'o'], [end - 0.04, 1], [end + 0.08, 0, 'i']), tear = smooth(end - 0.05, end + 0.08, t);
  for (const [q, d] of [[brass.hr, 1]]) s.prop(q, { x: d * (p ? 0.6 : 0.47) + d * tear * 0.5 + jig * 0.1, y: lerp(-2.0, -0.72, g) - tear * 0.6 + jig * 0.06 * d, z: 0.27, roll: -d * (0.2 + tear * 0.8), pitch: -0.55, yaw: PI, curl: key(t, [from + 0.02, 0.05], [from + 0.12, 0.5, 'b'], [end - 0.07, 0.56], [end, 0.1, 'o']), s: 0.95 });
}
