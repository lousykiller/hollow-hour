// The faces you see from ten centimetres. Each hero: {group, hw, hh, set(params)} with the face at the origin, +Z to the lens.
import { THREE, V, clamp, lerp, smooth, seeded, surface, blob, tube, torus, sphere, gear, TAU, PI, K, heroMesh, headFront, paintMap, soft, crackLine, eyeMap, eyeball, teeth, hand, once } from './kit.js';

const grp = (...c) => { const g = new THREE.Group(); g.add(...c); return g; };
const C = h => new THREE.Color(h);

const cone = (r, l, s = 5) => new THREE.ConeGeometry(r, l, s);

// ============================================================ THE HUSH: see sewn.js
export { heroHush } from './sewn.js';

// ============================================================ NETTLE, SUET, LATCH: a file each
export { heroNettle } from './nettle_hero.js';
export { heroSuet } from './suet_hero.js';
export { heroLatch } from './latch_hero.js';
export { heroLocker } from './again_props.js';

// ============================================================ THORNE: a storm lantern with a face burning in it
function flameMap() {
  return paintMap(512, g => {
    const R = seeded(8); g.fillStyle = '#5a1200'; g.fillRect(-2, -2, 4, 4); soft(g, 0, -0.1, 0.9, 1.15, '255,120,20', 1, 0.2); soft(g, 0, -0.1, 0.62, 0.95, '255,214,120', 1, 0.3); soft(g, 0, 0.0, 0.5, 0.7, '255,250,225', 0.9, 0.3);
    for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 1.2; g.strokeStyle = i % 2 ? 'rgba(255,245,200,0.5)' : 'rgba(190,60,5,0.4)'; g.lineWidth = 0.02 + R() * 0.03; g.beginPath(); g.moveTo(x, -0.9); g.bezierCurveTo(x + (R() - 0.5) * 0.4, -0.3, x + (R() - 0.5) * 0.5, 0.3, x * 0.5, 1); g.stroke(); }
    // a face that has been screaming in there for a century: holes burnt soft at the edges
    for (const [x, y, rx, ry, rot] of [[-0.27, 0.27, 0.2, 0.25, 0.35], [0.27, 0.27, 0.2, 0.25, -0.35], [0, -0.48, 0.23, 0.44, 0], [-0.05, -0.03, 0.035, 0.09, 0.2], [0.05, -0.03, 0.035, 0.09, -0.2]]) { g.save(); g.translate(x, y); g.rotate(rot); soft(g, 0, 0, rx * 1.45, ry * 1.35, '120,24,0', 0.95, 0.45); soft(g, 0, 0, rx, ry, '10,1,0', 1, 0.72); soft(g, 0, 0, rx * 0.86, ry * 0.86, '6,0,0', 1, 0.8); g.restore(); }
    for (const d of [-1, 1]) { soft(g, d * 0.27, 0.24, 0.035, 0.035, '255,236,180', 1, 0.4); for (let i = 0; i < 5; i++) crackLine(g, R, d * (0.3 + 0.04 * i), 0.02, -1.6 + d * 0.1 * i, 0.6, 0.02, 'rgba(110,20,0,0.75)'); }
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.055; g.strokeStyle = 'rgba(255,170,70,0.75)'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(x * 1.2, -0.08 - Math.abs(i - 3) * 0.03); g.quadraticCurveTo(x * 0.6, -0.45, x * 1.3, -0.92 + Math.abs(i - 3) * 0.04); g.stroke(); }
  });
}
export function heroThorne() {
  const R = seeded(3), cu = { k: K.metal, metal: 0.8, rough: 0.35, color: '#a24a22' }, bk = { k: K.bark, color: '#4a3826', rough: 0.9 };
  const prof = (pts, w = 40) => surface(w, pts.length - 1, (u, v) => { const [y, r] = pts[Math.round(v * (pts.length - 1))], a = u * TAU; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
  const glass = dir => { // the globe breaks in a ring of fangs
    const out = []; for (let i = 0; i < 13; i++) { const a = -1.55 + i / 12 * 3.1, L = (0.34 + R() * 0.38) * (dir > 0 ? 1.1 : 0.9); out.push({ g: cone(0.12, L, 4).scale(1, 1, 0.3).rotateX(dir > 0 ? PI : 0).translate(0, -dir * L * 0.45, 0).rotateY(a), p: [Math.sin(a) * 0.70, dir > 0 ? 0.62 : -0.72, Math.cos(a) * 0.70], color: '#ffe0a8', k: K.smooth, rough: 0.05, emit: 0.55 }); } return out; };
  const top = heroMesh([{ g: prof([[0.55, 0.78], [0.62, 0.86], [0.7, 0.86], [0.76, 0.6], [1.0, 0.42], [1.04, 0.46], [1.16, 0.3], [1.2, 0.02]]), ...cu }, ...glass(1),
    // hat, rimed with snow, pulled low
    { g: surface(48, 6, (u, v) => { const a = u * TAU, r = lerp(0.62, 1.75, v); return [Math.sin(a) * r, 1.12 - v * v * 0.34 + 0.07 * Math.sin(a * 3 + 1) * v + 0.03 * Math.sin(a * 17) * v, Math.cos(a) * r]; }), color: '#1c1511', k: K.cloth, rough: 0.9, paint: (x, y, z, c) => { if (Math.hypot(x, z) > 1.55) c.lerp(C('#aab6cc'), 0.8); } }, { g: blob(0.66, 0.6, 0.66, { w: 24, h: 12, e1: 3 }), p: [0, 1.5, 0], color: '#17110e', k: K.cloth }], {});
  const bot = heroMesh([{ g: prof([[-0.62, 0.72], [-0.68, 0.88], [-0.78, 0.88], [-0.84, 0.66], [-1.05, 0.74], [-1.2, 0.74], [-1.25, 0.02]]), ...cu }, ...glass(-1)], {});
  const wires = []; for (const d of [-1, 1]) { wires.push({ g: tube([V(d * 0.5, 1.02, 0), V(d * 1.02, 0.6, 0.12), V(d * 1.05, -0.4, 0.12), V(d * 0.6, -1.05, 0)], 0.055, { seg: 24, sides: 8 }), ...cu }); }
  for (let i = 0; i < 9; i++) { const a = 1.9 + R() * 2.4, h = R(); wires.push({ g: tube([V(Math.sin(a) * 1.1, 0.9 - h, Math.cos(a) * 0.7), V(Math.sin(a) * 1.35, -0.2, Math.cos(a) * 0.8), V(Math.sin(a) * 1.15, -1.1, 0.2), V(Math.sin(a) * 2, -2.2, -0.5)], [0.05, 0.06, 0.07, 0.09], { seg: 26, sides: 6 }), ...bk }); }
  const cage = heroMesh(wires, {});
  const flame = heroMesh([{ g: surface(26, 26, (u, v) => { const a = (u - 0.5) * 2.6, e = (v - 0.5) * 2.5; return [Math.sin(a) * Math.cos(e * 0.8) * 0.62, Math.sin(e) * 0.86, Math.cos(a) * 0.34 * Math.cos(e) + 0.12]; }, { closed: false }), map: 1, emit: 1, k: K.smooth, rough: 1 }], { map: once('mflame', flameMap) });
  { const P = flame.geometry.attributes.position, U = flame.geometry.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + P.getX(i) / 1.45, 0.5 + P.getY(i) / 1.95); }
  flame.material.uniforms.uWob.value = 0.018;
  const hl = hand('briar', -1), hr = hand('briar', 1); hl.scale.setScalar(1.6); hr.scale.setScalar(1.6);
  // shears: two long blades that meet across the lens
  const blade = d => heroMesh([{ g: surface(4, 20, (u, v) => { const w = lerp(0.42, 0.04, v ** 1.6), y = v * 3.2; return [d * lerp(0, w, u), y, 0.03 * Math.sin(u * PI)]; }, { closed: false }), color: '#9aa3ae', k: K.metal, metal: 0.9, rough: 0.2, paint: (x, y, z, c) => { if (Math.abs(x) < 0.05) c.set('#e8eef6'); else if (Math.sin(y * 9 + x * 20) > 0.55) c.lerp(C('#5a2210'), 0.7); } }, { g: tube([V(d * 0.1, 0.05, 0), V(d * 0.3, -0.7, 0), V(d * 0.2, -1.5, 0)], 0.1, { seg: 10, sides: 8 }), color: '#3a2416', k: K.bark }], {}, 1002);
  const b1 = new THREE.Group(), b2 = new THREE.Group(); b1.add(blade(1)); b2.add(blade(-1)); const sh = grp(b1, b2); sh.shear = o => { b1.rotation.z = o; b2.rotation.z = -o; };
  return { group: grp(top, bot, cage, flame), extra: [hl, hr, sh], hl, hr, sh, hw: 0.9, hh: 1.0, set({ open = 0, burn = 1 }) { top.position.y = open * 0.42; top.rotation.x = -open * 0.22; bot.position.y = -open * 0.34; bot.rotation.x = open * 0.2; flame.scale.set(1 + open * 0.12, 1 + open * 0.42, 1 + open * 0.4); flame.material.uniforms.uEmit.value = burn; } };
}

// ============================================================ clock faces
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function dialPaint(g, R, r0, dirt = 1) {
  g.fillStyle = '#e2cf9c'; g.fillRect(-2, -2, 4, 4); soft(g, 0, 0, r0 * 1.15, r0 * 1.15, '120,70,20', 0.0); for (let i = 0; i < 30 * dirt; i++) soft(g, (R() - 0.5) * 2, (R() - 0.5) * 2, 0.1 + R() * 0.25, 0.1 + R() * 0.25, '90,50,16', 0.2);
  g.strokeStyle = '#1a0f06'; g.lineWidth = r0 * 0.02; for (const q of [0.97, 0.88]) { g.beginPath(); g.arc(0, 0, r0 * q, 0, TAU); g.stroke(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = r0 * (i % 5 ? 0.012 : 0.03); g.beginPath(); g.moveTo(Math.sin(a) * r0 * 0.88, Math.cos(a) * r0 * 0.88); g.lineTo(Math.sin(a) * r0 * 0.97, Math.cos(a) * r0 * 0.97); g.stroke(); }
  g.fillStyle = '#160c05'; g.font = '700 100px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ROMAN.forEach((t, i) => { const a = i / 12 * TAU; g.save(); g.translate(Math.sin(a) * r0 * 0.72, Math.cos(a) * r0 * 0.72); g.rotate(-a); g.scale(r0 * 0.0021, -r0 * 0.0026); g.fillText(t, 0, 0); g.restore(); });
}
const needle = (L, w, z) => { const s = new THREE.Shape(); s.moveTo(-w * 0.4, -L * 0.18); s.lineTo(w * 0.4, -L * 0.18); s.lineTo(w * 0.5, L * 0.55); s.lineTo(w * 1.5, L * 0.66); s.lineTo(0, L); s.lineTo(-w * 1.5, L * 0.66); s.lineTo(-w * 0.5, L * 0.55); return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 }).translate(0, 0, z); };

// ============================================================ THE KEEPER: an old man, up to the seam
function keeperMap() {
  return paintMap(1024, g => {
    const R = seeded(26); g.fillStyle = '#c99a80'; g.fillRect(-2, -2, 4, 4);
    for (let i = 0; i < 80; i++) soft(g, (R() - 0.5) * 2, (R() - 0.5) * 2.2, 0.05 + R() * 0.2, 0.05 + R() * 0.15, R() < 0.5 ? '140,60,50' : '235,200,180', 0.18);
    for (let i = 0; i < 18; i++) soft(g, (R() - 0.7) * 1.2, 0.2 + R() * 0.8, 0.03 + R() * 0.04, 0.03 + R() * 0.03, '90,50,30', 0.55);
    g.lineCap = 'round';
    const wr = (x0, y0, cx, cy, x1, y1, w, a) => { g.strokeStyle = `rgba(66,26,22,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); g.strokeStyle = `rgba(255,220,200,${a * 0.35})`; g.lineWidth = w * 0.6; g.beginPath(); g.moveTo(x0, y0 - w); g.quadraticCurveTo(cx, cy - w, x1, y1 - w); g.stroke(); };
    for (let i = 0; i < 6; i++) wr(-0.6, 0.5 + i * 0.075, -0.25, 0.56 + i * 0.09 + (i % 2) * 0.03, 0.3, 0.46 + i * 0.08, 0.022, 0.75);
    for (let i = 0; i < 6; i++) wr(-0.44, 0.14 - i * 0.012, -0.58, 0.12 + (i - 3) * 0.09, -0.72, 0.16 + (i - 2.5) * 0.12, 0.014, 0.7);
    wr(-0.06, 0.32, -0.02, 0.45, -0.05, 0.56, 0.03, 0.8); wr(0.02, 0.32, 0.02, 0.45, 0.03, 0.55, 0.024, 0.7); wr(-0.16, -0.1, -0.4, -0.24, -0.5, -0.62, 0.03, 0.8); wr(-0.12, 0.0, -0.3, -0.12, -0.46, -0.04, 0.026, 0.7); wr(-0.1, 0.03, -0.3, -0.06, -0.5, 0.02, 0.02, 0.6);
    soft(g, -0.29, 0.16, 0.25, 0.2, '60,14,18', 0.9, 0.2); for (let i = 0; i < 9; i++) crackLine(g, R, -0.5 - R() * 0.2, 0.0 - R() * 0.4, R() * TAU, 0.35, 0.009, 'rgba(130,20,30,0.6)');
    soft(g, -0.02, -0.5, 0.34, 0.22, '40,6,8', 1, 0.5);
  });
}
export function heroKeeper() {
  const R = seeded(14), brass = { k: K.metal, metal: 0.9, rough: 0.28, color: '#b9852e' };
  const feats = [[-0.29, 0.16, 0.16, 0.12, -0.15], [-0.29, 0.36, 0.24, 0.07, 0.12], [0, 0.05, 0.075, 0.22, 0.14], [0, -0.13, 0.12, 0.09, 0.2], [-0.5, -0.04, 0.16, 0.1, 0.1], [-0.45, -0.38, 0.12, 0.2, -0.1], [0, -0.9, 0.22, 0.1, 0.12]];
  const warp = (p, m, f) => { const a = clamp(-(p[1] + 0.3) / 0.7, 0, 1); p[1] -= a * m * 0.36; const e = Math.hypot(p[0] / 0.3, (p[1] + 0.52 + m * 0.18) / (0.05 + m * 0.24)); p[2] -= smooth(1.05, 0.75, e) * 0.5 * f; };
  const face = heroMesh([{ g: headFront({ rx: 0.74, rz: 0.74, feats, warp, narrow: 0.2, w: 80, h: 90 }), map: 1, k: K.skin, rough: 0.4 },
    ...teeth(8, u => [u * 0.22, -0.43, 0.6 - u * u * 0.06], { len: 0.13, r: 0.034, jag: 0.3, blunt: 1 }).map((g, i) => ({ g, color: i % 3 ? '#c7b27c' : '#8a6a30', k: K.smooth, rough: 0.2 })),
    // plate and rivets along the seam
    { g: surface(16, 30, (u, v) => { const a = lerp(0.02, 1.5, u), e = lerp(-0.75, 1.25, v), rr = 1.0; return [Math.sin(a) * Math.cos(e) * 0.78 * rr, Math.sin(e) * rr, Math.cos(a) * Math.cos(e) * 0.77 * rr]; }, { closed: false }), ...brass, color: '#8a5a22' },
    ...Array.from({ length: 11 }, (_, i) => { const e = lerp(-0.7, 1.2, i / 10); return { g: sphere(0.03, 8, 6), ...brass, color: '#e0ae50', p: [0.05, Math.sin(e) * 1.04, Math.cos(e) * 0.84] }; })], { map: once('mkeep', keeperMap) });
  const hair = [];
  for (let i = 0; i < 96; i++) { const a = lerp(-2.5, 0.7, i / 95), L = 0.35 + R() * R() * 1.3, x = Math.sin(a), y = Math.cos(a), o = (R() - 0.5) * 0.7; hair.push({ g: tube([V(x * 0.6, 0.2 + y * 0.62, -0.05), V(x * 0.95, 0.2 + y * 0.95, 0.05), V(x * (0.95 + L * 0.5) + o * 0.3, 0.2 + y * (0.9 + L * 0.4) + o * 0.4, 0), V(x * (0.95 + L) + o, 0.1 + y * (0.9 + L * 0.6) + o, -0.1)], [0.035, 0.05, 0.028, 0.002], { seg: 12, sides: 4 }), color: i % 3 ? '#c9ccd6' : '#83869a', k: K.smooth, rough: 0.5 }); }
  for (const d of [-1, 1]) for (let i = 0; i < 9; i++) hair.push({ g: tube([V(d * 0.02 * i, -0.27, 0.80 - i * 0.012), V(d * (0.18 + i * 0.035), -0.29 - i * 0.018, 0.80 - i * 0.03), V(d * (0.42 + i * 0.04), -0.44 - i * 0.02, 0.56 - i * 0.02), V(d * (0.72 + i * 0.03), -0.36 + i * 0.03, 0.36)], [0.04, 0.055, 0.035, 0.002], { seg: 12, sides: 6 }), color: i % 2 ? '#e2e2e8' : '#a9abb6', k: K.smooth, rough: 0.6 });
  for (let i = 0; i < 10; i++) hair.push({ g: tube([V(-0.06 - i * 0.05, 0.36, 0.78 - i * 0.03), V(-0.1 - i * 0.06, 0.43 + R() * 0.05, 0.86 - i * 0.04), V(-0.2 - i * 0.06, 0.55 + R() * 0.12, 0.76 - i * 0.05)], [0.03, 0.032, 0.002], { seg: 6, sides: 5 }), color: '#d6d6de', k: K.hair });
  const hm = heroMesh(hair, {});
  const eye = heroMesh([{ g: eyeball(0.17), map: 1, k: K.smooth, rough: 0.02, emit: 0.03 }], { map: once('meyeK', () => eyeMap({ iris: '#7fa3b8', white: '#e6d5c2', veins: 40, pupil: 0.06 })) }); eye.position.set(-0.29, 0.15, 0.48);
  const lids = heroMesh([1, -1].map(d => ({ g: surface(20, 6, (u, v) => { const a = (u - 0.5) * 2.4; return [-0.29 + Math.sin(a) * 0.2, 0.15 + d * lerp(0.22, 0.02 + 0.10 * Math.cos(a * 1.2), v), 0.48 + Math.cos(a) * 0.2 - (1 - v) * 0.02]; }, { closed: false }), color: '#b07a66', k: K.skin, rough: 0.35 })), {});
  const dial = heroMesh([{ g: surface(48, 10, (u, v) => { const a = u * TAU, r = 0.46 * v; return [Math.sin(a) * r, Math.cos(a) * r, 0.07 * (1 - v * v)]; }), map: 1, k: K.smooth, rough: 0.2, emit: 0.55 }, { g: torus(0.48, 0.06, 48, 10), ...brass, rough: 0.2 }, { g: torus(0.56, 0.03, 48, 8), ...brass, color: '#7a4a18' }, ...Array.from({ length: 10 }, (_, i) => ({ g: sphere(0.03, 8, 6), ...brass, p: [Math.sin(i / 10 * TAU) * 0.52, Math.cos(i / 10 * TAU) * 0.52, 0.05] })),
    { g: gear(0.3, 14, 0.06, { hole: 0.4 }), ...brass, p: [0.42, -0.5, -0.05] }, { g: gear(0.2, 11, 0.06, { hole: 0.4 }), ...brass, color: '#8a5a22', p: [0.05, -0.62, -0.1] }], { map: once('mdialK', () => paintMap(512, g => dialPaint(g, seeded(4), 1, 0.7))) });
  { const U = dial.geometry.attributes.uv, P = dial.geometry.attributes.position; for (let i = 0; i < 49 * 11; i++) U.setXY(i, 0.5 + P.getX(i) / 0.46 / 2.2, 0.5 + P.getY(i) / 0.46 / 2.2); }
  const hands = [[0.24, 0.035, -1.62], [0.36, 0.026, -0.75]].map(([L, w, a]) => { const q = heroMesh([{ g: needle(L, w, 0.1), color: '#0e0805', rough: 0.3 }], {}); q.rotation.z = a; return q; });
  const clock = grp(dial, ...hands); clock.position.set(0.44, 0.2, 0.70); clock.rotation.y = 0.32; clock.scale.setScalar(0.84);
  const hl = hand('brass', -1), hr = hand('brass', 1); hl.scale.setScalar(1.9); hr.scale.setScalar(1.9);
  return { group: grp(face, hm, eye, lids, clock), extra: [hl, hr], hl, hr, hw: 0.8, hh: 1, set({ open = 0, look = [0, 0], glow = 1, tick = 0 }) { face.morph(open); eye.rotation.set(-look[1], look[0], 0); dial.material.uniforms.uEmit.value = glow; hands[1].rotation.z = -0.75 - tick; hands[0].rotation.z = -1.62 - tick / 12; } };
}

// ============================================================ GEAR FACE: a nursery clock with a hinge where its smile is
function dollDialMap() {
  return paintMap(1024, g => {
    const R = seeded(31); dialPaint(g, R, 1, 1.4);
    for (const d of [-1, 1]) { soft(g, d * 0.36, 0.24, 0.3, 0.3, '40,14,4', 0.85, 0.3); g.fillStyle = '#0a0402'; g.beginPath(); g.arc(d * 0.36, 0.24, 0.19, 0, TAU); g.fill(); soft(g, d * 0.55, -0.12, 0.17, 0.12, '200,50,40', 0.65); }
    for (let i = 0; i < 9; i++) crackLine(g, R, (R() - 0.5) * 1.4, (R() - 0.5) * 1.4, R() * TAU, 0.8, 0.014, 'rgba(30,14,4,0.9)');
    crackLine(g, R, 0.36, 0.42, 1.2, 0.6, 0.02, 'rgba(20,8,2,0.95)'); crackLine(g, R, -0.36, 0.05, -1.4, 0.7, 0.02, 'rgba(20,8,2,0.95)');
  });
}
export function heroGear() {
  const brass = { k: K.metal, metal: 0.9, rough: 0.28, color: '#c48c30' }, cut = -0.12, map = once('mdoll', dollDialMap);
  const jaw = d => {
    const g = surface(72, 40, (u, v) => { const x = (u - 0.5) * 2, lim = Math.sqrt(Math.max(0, 1 - x * x)), y0 = d > 0 ? Math.max(cut, -lim) : -lim, y1 = d > 0 ? lim : Math.min(cut, lim), y = lerp(y0, Math.max(y0, y1), v); return [x, y, 0.22 * Math.sqrt(Math.max(0, 1 - x * x - y * y))]; }, { closed: false }), U = g.attributes.uv, P = g.attributes.position;
    for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + P.getX(i) / 2.2, 0.5 + P.getY(i) / 2.2);
    const a0 = Math.asin(cut), arc = d > 0 ? [a0, PI - a0] : [PI - a0, TAU + a0];
    const parts = [{ g, map: 1, k: K.smooth, rough: 0.16 }, { g: torus(1.03, 0.085, 60, 10, arc[1] - arc[0]).rotateZ(arc[0]), ...brass }, { g: blob(1, 0.05, 0.16, { w: 20, h: 8, e1: 4, e2: 4 }), ...brass, color: '#6a4014', p: [0, cut + d * 0.03, 0.02] }];
    for (let i = 0; i < 15; i++) { const x = -0.88 + i * 0.1257, L = 0.17 + 0.12 * Math.abs(Math.sin(i * 2.3)) * (i % 2 ? 1 : 0.6); parts.push({ g: cone(0.062, L, 4).rotateX(d > 0 ? PI : 0), color: '#d9b25a', k: K.metal, metal: 0.9, rough: 0.2, p: [x + (d < 0 ? 0.06 : 0), cut - d * L * 0.4, 0.13 * Math.sqrt(1 - x * x * 0.9)] }); parts.push({ g: cone(0.045, L * 0.8, 4).rotateX(d > 0 ? PI : 0), color: '#8a6a2a', k: K.metal, metal: 0.9, p: [x, cut - d * L * 0.25, -0.12] }); }
    if (d > 0) for (const s of [-1, 1]) { parts.push({ g: blob(0.34, 0.26, 0.34, { w: 22, h: 14, deform: p => [p[0], Math.max(p[1], -0.03), p[2]] }), ...brass, rough: 0.15, p: [s * 0.62, 1.02, -0.05], r: [0, 0, -s * 0.55] }, { g: sphere(0.06, 10, 8), ...brass, p: [s * 0.77, 1.26, -0.05] }); }
    return heroMesh(parts, { map });
  };
  const up = jaw(1), lo = jaw(-1), lb = new THREE.Group(), ub = new THREE.Group(); lb.position.set(0, cut, -0.45); ub.position.set(0, cut, -0.45); lo.position.set(0, -cut, 0.45); up.position.set(0, -cut, 0.45); lb.add(lo); ub.add(up);
  const eyes = [-1, 1].map(s => { const e = heroMesh([{ g: eyeball(0.17), map: 1, k: K.smooth, rough: 0.02, emit: 0.35 }], { map: once('meyeG', () => eyeMap({ iris: '#ff5a10', white: '#d8c49a', veins: 16, pupil: 0.08, ring: '#3a0a00' })) }); e.position.set(s * 0.36, 0.24 - cut, 0.17 + 0.45); ub.add(e); return e; });
  const inn = heroMesh([{ g: gear(0.52, 18, 0.1, { hole: 0.35, spokes: 5 }), ...brass, p: [-0.2, cut, -0.35] }, { g: gear(0.4, 14, 0.1, { hole: 0.4 }), ...brass, color: '#8a5a20', p: [0.42, cut + 0.1, -0.3] }, { g: sphere(0.9, 16, 10), color: '#2a0a02', k: K.wet, p: [0, cut, -1.1] }, { g: sphere(0.16, 12, 8), color: '#ff4a08', emit: 1.4, p: [0, cut, -0.32] }], {});
  const nd = [[0.5, 0.05], [0.72, 0.035]].map(([L, w]) => { const q = heroMesh([{ g: needle(L, w, 0.05), color: '#0c0704', rough: 0.25 }], {}); q.position.set(0, 0.02 - cut, 0.24 + 0.45); ub.add(q); return q; });
  const hl = hand('brass', -1), hr = hand('brass', 1); hl.scale.setScalar(1.05); hr.scale.setScalar(1.05);
  return { group: grp(ub, lb, inn), extra: [hl, hr], hl, hr, hw: 1.08, hh: 1.1, set({ open = 0, look = [0, 0], glow = 1, tick = 0 }) { ub.rotation.x = -open * 0.42; lb.rotation.x = open * 0.55; ub.position.y = cut + open * 0.16; lb.position.y = cut - open * 0.16; inn.visible = open > 0.03; for (const e of eyes) { e.rotation.set(-look[1], look[0], 0); e.material.uniforms.uEmit.value = glow * 0.35; } nd[0].rotation.z = -1.62 - tick / 12; nd[1].rotation.z = -0.73 - tick; } };
}
