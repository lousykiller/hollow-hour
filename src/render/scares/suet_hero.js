// MR. SUET, close up. The pot is on the lens and the thing in the torn hole finds you; then he rears back, the oven bangs open and
// lights the pot from underneath, and the riveted frown comes away at one end. Behind the little door a table is laid for one.
// Same terms as every hero in heroes.js: faces +Z, eye at the focus. It has two layouts, the cut between them falls in the catch's black frame.
import { THREE, V, clamp, lerp, smooth, seeded, surface, blob, tube, TAU, PI, K, rig, merge, handParts, heroMaterial, heroMesh, paintMap, soft, crackLine, eyeball, once } from './kit.js';

import { cleaver } from './again_props.js';
import { suetPics, onClose } from '../characters/suet_cloth.js';

const C = h => new THREE.Color(h), gs = (x, w) => Math.exp(-(x / w) * (x / w));
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j), h = smooth(0, 1, z - k), n = (a, b, c) => hash(i + a, j + b, k + c);
  return lerp(lerp(lerp(n(0, 0, 0), n(1, 0, 0), f), lerp(n(0, 1, 0), n(1, 1, 0), f), g), lerp(lerp(n(0, 0, 1), n(1, 0, 1), f), lerp(n(0, 1, 1), n(1, 1, 1), f), g), h);
}
const SACKING = '#8f8369', OXB = '#6b2a27', LEATHER = '#5a3329', IRON = '#34323a', BONE = '#a99c84', WOOD = '#7d6549', PEWTER = '#8d8c88', GRAVY = '#2b1710', BRASS = '#c99a5c';
const soot = C('#110e10'), ox = C(OXB), verd = C('#4a6b5c'), rust = C('#6a3a24'), gravy = C(GRAVY), char = C('#1a120f');
const grime = (k = 0.35, f = 9) => (x, y, z, c) => c.multiplyScalar(1 - k + 1.8 * k * noise(x * f, y * f * 0.7, z * f));
const cut = (g, keep) => { const P = g.attributes.position, I = g.index.array, out = []; for (let i = 0; i < I.length; i += 3) { const m = a => (P.getComponent(I[i], a) + P.getComponent(I[i + 1], a) + P.getComponent(I[i + 2], a)) / 3; if (keep(m(0), m(1))) out.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(out); return g; };
// with his pictures in, copper, sackcloth and leather are photographed stuff (suet-close.webp): f(x, y, z, u, v) says which bit lies here, k is how bright, tint dyes it
const worn = (o, n, k, f, tint = '#ffffff') => { if (!suetPics()) return o; const lay = g => { const U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, ...onClose(n, ...f(P.getX(i), P.getY(i), P.getZ(i), U.getX(i), U.getY(i)))); return g; }, dye = C(tint).multiplyScalar(k), was = o.paint, e = C(0);
  return { ...o, map: 1, color: '#ffffff', g: typeof o.g === 'function' ? m => lay(o.g(m)) : lay(o.g), paint: (x, y, z, c) => { if (was) { e.set(0x808080); was(x, y, z, e); c.setScalar(clamp((e.r + e.g + e.b) / 3 / 0.2159, 0.05, 1.5)).multiply(dye); } else c.copy(dye); } }; }; // of the old paint only its light and dark stay: soot, char, folds
const sheet = (nu, nv, fn) => surface(nu, nv, fn, { closed: false });

// ------------------------------------------------------------ the pot. a = angle round it (0 is the front), y in face units
const EY = 0.12, EA = 0.36, RIM = -1.32, AX = -Math.sin(EA) * 1.62, AZ = -Math.cos(EA) * 1.62;
const dents = [[-0.95, 0.72, 0.30, 0.42, 0.42], [0.95, 0.95, 0.16, 0.25, 0.25], [-0.25, 0.75, 0.10, 0.22, 0.3], [-1.0, -0.6, 0.12, 0.3, 0.25]];
function potP(a, y, out = 0) {
  const q = clamp((y - RIM) / 2.8, 0, 1); let r = lerp(1.68, 1.58, q) * (y > 1.12 ? 0.86 + 0.14 * Math.sqrt(Math.max(0, 1 - ((y - 1.12) / 0.37) ** 2)) : 1) + out + 0.008 * Math.sin(a * 9 + y) + 0.009 * Math.sin(a * 23 + y * 9);
  for (const [a0, y0, d, wa, wy] of dents) r -= d * gs(a - a0, wa) * gs(y - y0, wy);
  return [AX + Math.sin(a) * r, y + 0.08 * Math.sin(a + 0.6) * q, AZ + Math.cos(a) * r];
}
// the hole, cut from the inside with something blunt: how far out from its middle a point is, 1 at the torn edge
const edge = th => 1 + 0.10 * Math.sin(th * 3 + 1) + 0.07 * Math.sin(th * 7) + 0.03 * Math.sin(th * 17);
const holeAt = (th, k) => { const r = k * edge(th), x = Math.cos(th) * 0.50 * r, y = Math.sin(th) * 0.35 * r; return [EA + (x + y * 0.16) / 1.62, EY + y - x * 0.14]; };
const holeE = (a, y) => { const X = (a - EA) * 1.62, Y = y - EY, d = 1 + 0.16 * 0.14, x = (X - 0.16 * Y) / d, q = (Y + 0.14 * X) / d, th = Math.atan2(q / 0.35, x / 0.50); return [Math.hypot(x / 0.50, q / 0.35) / edge(th), th]; };
const plateP = (u, v, o = 0.05) => { const s = (u - 0.5) * 2; return potP(-0.13 + s * 0.43, -0.63 - 0.20 * s * s + (v - 0.5) * 0.35 * (1 - 0.15 * Math.abs(s)) - 0.03 * s, o); };

function potParts() {
  const Cu = (o, k = 1.9) => worn(o, 'copper', k, (x, y, z) => [0.5 + Math.atan2(x - AX, z - AZ) / 3.8, 1 - (y - RIM) / 2.82]);
  const cu = { k: K.metal, metal: 0.8, rough: 0.32, color: '#b56c3a' }, R = seeded(41), parts = [];
  const paint = (x, y, z, c) => { const a = Math.atan2(x - AX, z - AZ), n = noise(x * 2.1 + 5, y * 1.8, z * 2), n2 = noise(x * 8, y * 5, z * 8); c.multiplyScalar(0.70 + 0.5 * n2); c.lerp(verd, 0.6 * smooth(0.60, 0.82, n) * smooth(1.0, 0.0, y)); c.lerp(rust, 0.5 * smooth(0.55, 0.8, noise(x * 4, y * 3, 7)));
    c.lerp(soot, 0.94 * smooth(0.62 + 0.25 * Math.sin(a * 5 + 1) + 0.13 * Math.sin(a * 11), 1.35, y)); for (const [a0, y1, w] of [[-0.62, 0.7, 0.035], [0.93, 0.9, 0.04], [0.27, -0.2, 0.022], [0.43, -0.16, 0.016]]) c.lerp(gravy, 0.9 * gs(a - a0 - 0.02 * Math.sin(y * 5), w * (0.7 + 0.5 * noise(y * 3, a0, 1))) * smooth(y1, y1 - 0.12, y)); // what he has cried, and what he has cooked
    const e = holeE(a, y)[0]; if (e < 1.9) c.lerp(soot, 0.75 * smooth(1.8, 1.05, e)); };
  const wall = sheet(80, 46, (u, v) => { let a = (u - 0.5) * 3.7, y = lerp(RIM, 1.47, v); const [e, th] = holeE(a, y); if (e < 1.12) [a, y] = holeAt(th, 1); const p = potP(a, y); return p; });
  parts.push(Cu({ g: cut(wall, (x, y) => x > 0.62 || x < -0.62 || holeE(Math.asin(clamp((x - AX) / 1.62, -1, 1)), y)[0] > 0.985), ...cu, paint }));
  parts.push(Cu({ g: surface(40, 3, (u, v) => { const p = potP(u * TAU, 1.47); return [lerp(p[0], AX, v), 1.47 + 0.05 * v, lerp(p[2], AZ, v)]; }), ...cu, paint }));
  parts.push(Cu({ g: tube(Array.from({ length: 25 }, (_, i) => V(...potP((i / 24 - 0.5) * 3.7, RIM, 0.03))), 0.085, { seg: 56, sides: 8 }), ...cu, color: '#c9753e', rough: 0.24, paint: grime(0.3) }, 1.9));
  parts.push({ g: sheet(56, 3, (u, v) => potP((u - 0.5) * 3.7, RIM + 0.14 + v * 0.22, 0.045 + 0.012 * Math.sin(v * PI))), ...cu, color: '#3a373b', metal: 0.5, rough: 0.5, paint: grime(0.4) }); // the iron band that keeps it on
  for (let i = 0; i < 15; i++) parts.push({ g: blob(0.062, 0.062, 0.04, { w: 10, h: 6 }), ...cu, color: BRASS, p: potP((i / 14 - 0.5) * 3.3, RIM + 0.25, 0.055) });
  // tongues of torn copper, bent out by a thumb. No two alike and none of them round
  for (let i = 0, a0 = 0.1; i < 13; i++) { const w = 0.15 + 0.17 * R(), L = 0.16 + 0.28 * R() * R() + 0.12 * R(), lift = 0.07 + 0.22 * R(), tw = (R() - 0.5) * 0.36, tone = 0.7 + 0.55 * R(), nick = 0.35 + 0.4 * R(), crease = R() < 0.5 ? 0.35 : 0.6; a0 += w; const mid = a0; a0 += w + 0.02;
    parts.push(Cu({ g: sheet(8, 9, (u, v) => { const s = (u - 0.5) * 2, W = Math.pow(1 - v, 0.8) * (1 + 0.22 * Math.sign(s) * gs(v - nick, 0.12)) + 0.03 * (hash(i, Math.round(v * 9), Math.round(u * 8)) - 0.5) * (Math.abs(s) > 0.9 ? 1 : 0), q = holeAt(mid + s * w * W + tw * v * v, 0.985 + v * L * (1 - 0.12 * s * s)); return potP(q[0], q[1], 0.006 + lift * (v < crease ? v * 0.55 : crease * 0.55 + (v - crease) * 1.7) + 0.022 * (1 - s * s) * (1 - v)); }), ...cu, color: '#c27a45', rough: 0.3, paint: (x, y, z, c) => { c.multiplyScalar(tone * (0.65 + 0.6 * noise(x * 11, y * 11, i))); c.lerp(rust, 0.6 * smooth(0.5, 0.75, noise(x * 7, y * 7, i + 4))); c.lerp(soot, 0.5 * smooth(0.55, 0.8, noise(x * 5, y * 5, i + 9))); } }, 1.8)); }
  // under the plate: a slot sawn for a mouth, thought better of, and riveted over. There is a moustache in there
  { const slot = (u, v) => { const s = (u - 0.5) * 2, h = 0.085 * Math.sqrt(Math.max(0, 1 - s * s)) * (1 + 0.35 * Math.sin(s * 13) + 0.2 * Math.sin(s * 31)); return potP(-0.13 + s * 0.33, -0.63 - 0.16 * s * s + (v - 0.5) * 2 * h, 0.012); };
    parts.push({ g: sheet(34, 3, slot), color: '#020101', emit: -1 }); parts.push({ g: tube([...Array.from({ length: 15 }, (_, i) => V(...slot(i / 14, 0))), ...Array.from({ length: 13 }, (_, i) => V(...slot(1 - (i + 1) / 14, 1)))], 0.013, { seg: 54, sides: 5 }), ...cu, color: '#d9935a' });
    for (let i = 0; i < 26; i++) { const s = (i - 12.5) / 13.6, r1 = R(), r2 = R(), L = 0.17 + 0.17 * r1; parts.push({ g: m => { const y0 = -0.62 - 0.16 * s * s, d = Math.sign(s || 1), at = (k, o) => V(...potP(-0.13 + s * 0.32 + d * (0.05 + 0.10 * k) * k * m * (0.6 + 0.8 * r2), y0 - L * k * (0.3 + 0.7 * m), o)); return tube([at(-0.1, -0.05), at(0.25, 0.005 + 0.05 * m), at(0.65, 0.005 + 0.06 * m), at(1 + 0.2 * r2, 0.005 + 0.03 * m)], [0.009, 0.013, 0.010, 0.002], { seg: 5, sides: 4 }); }, color: ['#7f7a70', '#5f5a54', '#96907f'][i % 3], k: K.hair, rough: 0.7 }); } }
  for (const k of [-1, 1]) { const Q = (d, o) => V(...potP(k * 1.52 + d * 0.30, 0.52, o)); parts.push(Cu({ g: tube([Q(-1, 0), Q(-0.9, 0.22), Q(0, 0.40), Q(0.9, 0.22), Q(1, 0)], 0.085, { seg: 20, sides: 9 }), ...cu, color: '#8a4826', paint: grime(0.4) }, 1.3)); for (const d of [-1, 1]) parts.push({ g: blob(0.12, 0.12, 0.09, { w: 12, h: 8 }), ...cu, color: BRASS, p: Q(d, 0.01).toArray() }); }
  for (const [a, l] of [[-0.62, 0.30], [0.93, 0.36], [0.27, 0.22], [-0.2, 0.14], [0.45, 0.15], [-1.1, 0.2]]) { const p = potP(a, RIM - 0.05, 0.05); parts.push({ g: m => { const q = l * (1 + 0.5 * m); return tube([V(p[0], p[1] + 0.06, p[2]), V(p[0], p[1] - q * 0.4, p[2]), V(p[0], p[1] - q * 0.8, p[2]), V(p[0], p[1] - q, p[2])], [0.07, 0.026, 0.045, 0.006], { seg: 9, sides: 7 }); }, color: GRAVY, k: K.smooth, rough: 0.15 }); }
  return parts;
}

// the frown: one end holds. Modelled round the rivet it swings from
const PIV = plateP(0.05, 0.5, 0.05);
function frownParts() {
  const at = (u, v, o) => m => { const p = plateP(u, v, o), k = smooth(0.12, 1, u); return [p[0] - PIV[0], p[1] - PIV[1], p[2] - PIV[2] + m * (0.30 * k * k + 0.10 * Math.sin(k * PI * 1.5) * (v - 0.5))]; };
  const fe = { k: K.metal, metal: 0.55, rough: 0.42 }, rimU = [...Array.from({ length: 11 }, (_, i) => [i / 10, 0]), ...Array.from({ length: 11 }, (_, i) => [1 - i / 10, 1]), [0, 0]];
  const parts = [0.028, 0.062].map((o, i) => ({ g: m => sheet(30, 6, (u, v) => { const e = Math.min(u * 6, (1 - u) * 6, v * 2.2, (1 - v) * 2.2, 1); return at(u, v, o + (i ? 0.018 * Math.sqrt(e) + 0.008 * Math.sin(u * 23) * Math.sin(v * 5) : 0))(m); }), ...fe, color: i ? '#5a565a' : '#2c2624', paint: (x, y, z, c) => { c.multiplyScalar(0.65 + 0.6 * noise(x * 9, y * 9, z * 5)); c.lerp(rust, 0.6 * smooth(0.5, 0.75, noise(x * 5 + 2, y * 6, 3))); } }));
  parts.push({ g: m => tube(rimU.map(([u, v]) => V(...at(u, v, 0.050)(m))), 0.026, { seg: 70, sides: 6 }), ...fe, color: '#2b292d' });
  for (const [u, v] of [[0.06, 0.5], [0.27, 0.80], [0.27, 0.20], [0.5, 0.82], [0.5, 0.18], [0.73, 0.80], [0.73, 0.20], [0.94, 0.5]]) parts.push({ g: m => { const p = at(u, v, 0.082)(m); return blob(0.055, 0.055, 0.045, { w: 10, h: 6 }).translate(...p); }, ...fe, color: BRASS, metal: 0.7, rough: 0.3 });
  for (const u of [0.73, 0.94]) parts.push({ g: m => { const p = at(u, 0.5, 0)(m); return tube([V(p[0], p[1], p[2] + 0.02), V(p[0] + 0.01, p[1], p[2] - 0.12), V(p[0] - 0.02, p[1] - 0.03, p[2] - 0.20)], [0.026, 0.022, 0.012], { seg: 4, sides: 6 }); }, ...fe, color: BRASS }); // shanks, pulled clean through
  return parts;
}

// ------------------------------------------------------------ the body, only there when he rears back
const OV = [0, -2.08, 0.10], S = 3.1;
const ROWS = [[-1.02, 0.74, 0.60], [-1.18, 0.66, 0.55], [-1.30, 0.84, 0.66], [-1.52, 1.42, 0.92], [-1.85, 1.86, 1.16], [-2.25, 2.08, 1.30], [-2.7, 2.14, 1.36], [-3.15, 1.98, 1.28], [-3.6, 1.45, 1.0], [-3.9, 0.8, 0.6], [-4.0, 0.1, 0.1]];
function sackP(a, t, out = 0) { // t counts rows
  t = clamp(t, 0, ROWS.length - 1); const i = Math.min(ROWS.length - 2, t | 0), f = t - i, A = ROWS[Math.max(0, i - 1)], B = ROWS[i], D = ROWS[i + 1], E = ROWS[Math.min(ROWS.length - 1, i + 2)], q = k => 0.5 * (2 * B[k] + (D[k] - A[k]) * f + (2 * A[k] - 5 * B[k] + 4 * D[k] - E[k]) * f * f + (3 * B[k] - A[k] - 3 * D[k] + E[k]) * f * f * f);
  const fo = 1 + 0.07 * Math.sin(a * 13 + Math.sin(a * 3)) * smooth(4.2, 1.6, t) + 0.022 * Math.sin(a * 5 + t * 2.7) + 0.012 * Math.sin(a * 11 - t * 1.8) + 0.02 * Math.sin(t * 6 + a * 2) * smooth(0.4, 1.1, Math.abs(a)) + 0.05 * gs(a + 0.85, 0.35) * gs(t - 5.8, 1);
  return [Math.sin(a) * (q(1) * fo + out), q(0) - 0.05 * Math.sin(a * 2 + 0.6), -1.24 + Math.cos(a) * (q(2) * fo + out)];
}
const around = (x, y) => Math.hypot((x - OV[0]) * 1.02, y - OV[1] - 0.04);
const ARCH = (() => { const p = [], add = (x, y) => p.push([(x + 0.010 * Math.sin(y * 14)) * S, y * S]); for (let i = 0; i < 4; i++) add(i / 3 * 0.150, -0.150 + 0.004 * i); add(0.164, -0.10); add(0.167, -0.03); for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; add(Math.cos(a) * 0.166, 0.035 + Math.sin(a) * 0.158); } add(-0.167, -0.03); add(-0.163, -0.09); for (let i = 3; i >= 0; i--) add(-i / 3 * 0.152, -0.150 - 0.003 * Math.sin(i)); return p; })(), NA = ARCH.length - 1;
const ringOf = (k, z, r, o = {}) => tube(ARCH.map(p => V(OV[0] + p[0] * k, OV[1] + p[1] * k, OV[2] + z)), r, { seg: 80, sides: 8, normal: [0, 0, 1], ...o });
const iron = { k: K.metal, metal: 0.45, rough: 0.48, color: IRON };

function bodyParts() {
  const parts = [], R = seeded(97), cloth = { k: K.cloth, rough: 0.95 }, Sk = (o, k = 0.95, ru = 3, rv = 3, tint) => worn(o, 'sack', k, (x, y, z, u, v) => [u * ru + 0.1, v * rv], tint), Le = (o, ru = 1, rv = 1) => worn(o, 'leather', 1.7, (x, y, z, u, v) => [u * ru, v * rv]);
  const pull = (p, r, z) => { const d = around(p[0], p[1]) / r; if (d >= 1 || d < 0.02) return p; return [OV[0] + (p[0] - OV[0]) / d, OV[1] + 0.04 + (p[1] - OV[1] - 0.04) / d, z ?? p[2]]; };
  const sackPaint = (x, y, z, c) => { c.multiplyScalar(0.55 + 0.7 * noise(x * 2.4, y * 1.3, z * 2.4)); c.lerp(ox, 0.5 * smooth(-2.7, -3.3, y + 0.3 * noise(x * 3, 1, 2)) + 0.3 * smooth(0.55, 0.8, noise(x * 1.4 + 3, y, 5))); c.lerp(soot, 0.5 * smooth(0.5, 0.8, noise(x * 3.6, y * 0.8, 9))); c.lerp(char, 0.97 * smooth(1.5, 0.85, around(x, y))); if (Math.sin(x * 9 + 0.5 * Math.sin(y * 3)) > 0.86) c.multiplyScalar(0.72); if (y > -1.36) c.multiplyScalar(0.5); };
  parts.push(Sk({ g: cut(sheet(56, 36, (u, v) => pull(sackP((u - 0.5) * 3.9, v * 10), 0.70, OV[2] - 0.05)), (x, y) => around(x, y) > 0.66), ...cloth, color: SACKING, paint: sackPaint }));
  for (const [t, r] of [[1.0, 0.05], [1.35, 0.042]]) parts.push({ g: tube(Array.from({ length: 19 }, (_, i) => V(...sackP((i / 18 - 0.5) * 3.8, t + 0.1 * Math.sin(i), 0.02))), r, { seg: 60, sides: 6 }), color: WOOD, k: K.bark });
  // the apron: scorched leather, burnt through where the oven is, one corner fallen
  const burn = (x, y) => { const X = x - OV[0], Y = y - OV[1] - 0.03, a = Math.atan2(Y, X); return Math.hypot(X, Y) / (0.90 + 0.06 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 11) + 0.02 * Math.sin(a * 23)); };
  const apron = (u, v, out = 0.05) => { const s = (u - 0.5) * 2; return sackP(s * lerp(0.50, 0.98, smooth(0, 0.6, v)), lerp(2.55, 9.2, v), out + 0.03 * Math.sin(s * 8 + v * 6) * v); };
  parts.push(Le({ g: cut(sheet(40, 32, (u, v) => { const p = apron(u, v), d = burn(p[0], p[1]); if (d >= 1 || d < 0.84) return p; return [OV[0] + (p[0] - OV[0]) / d, OV[1] + 0.03 + (p[1] - OV[1] - 0.03) / d, p[2] + 0.02 * (1 - d)]; }), (x, y) => y < -1.52 && burn(x, y) > 0.985 && !(x > 0.12 && y > -1.98 + 0.55 * (1.35 - x) && y > -1.62)), k: K.glove, rough: 0.6, color: LEATHER,
    paint: (x, y, z, c) => { c.multiplyScalar(0.6 + 0.6 * noise(x * 2, y * 1.6, z)); c.lerp(soot, 0.96 * smooth(1.5 + 0.5 * noise(Math.atan2(y - OV[1], x) * 4, 1, 1), 1.0, burn(x, y))); for (const [sx, sy, r] of [[-1.0, -2.75, 0.24], [1.05, -2.9, 0.2], [-0.55, -1.5, 0.16]]) { const e = Math.hypot(x - sx, y - sy) / r; c.lerp(soot, 0.7 * gs(e - 0.85, 0.28)); } } }));
  for (const k of [-1, 1]) parts.push(Le({ g: tube([0, 1, 2, 3].map(i => V(...sackP(k * (0.50 + i * 0.16), 2.75 - i * 0.55, 0.07))), 0.095, { seg: 16, sides: 6, flat: 0.35, normal: [0, 0, 1] }), k: K.glove, rough: 0.6, color: LEATHER, paint: grime(0.35, 6) }, 0.3, 1.5));
  // patch and bad sewing
  { const P = (u, v, o) => sackP(-1.12 + (u - 0.5) * 0.44 + 0.05 * v, 5.6 + (v - 0.5) * 2.4, o); parts.push(Sk({ g: sheet(14, 14, (u, v) => P(u, v, 0.045)), ...cloth, color: '#7c2622', paint: grime(0.4, 3) }, 1.5, 0.7, 1, '#b0382e')); for (let i = 0; i < 18; i++) { const q = i / 18 * 4, s = q | 0, f = q - s, [u, v] = s === 0 ? [f, 0] : s === 1 ? [1, f] : s === 2 ? [1 - f, 1] : [0, 1 - f]; parts.push({ g: tube([V(...P(0.5 + (u - 0.5) * 0.84, 0.5 + (v - 0.5) * 0.86, 0.06)), V(...P(0.5 + (u - 0.5) * 1.2, 0.5 + (v - 0.5) * 1.14, 0.05))], 0.017, { seg: 2, sides: 5 }), color: '#3a1a18', k: K.cloth }); } }
  for (let i = 0; i < 9; i++) { const t = 3.2 + i * 0.52, a = 1.12 + 0.05 * Math.sin(i * 2); parts.push({ g: tube([V(...sackP(a - 0.05, t - 0.1 * R(), 0.02)), V(...sackP(a + 0.06, t + 0.12 * R(), 0.02))], 0.018, { seg: 2, sides: 5 }), color: '#3a1a18', k: K.cloth }); }
  for (const k of [-1, 1]) { parts.push(Sk({ g: tube([V(k * 0.55, -1.62, -1.25), V(k * 1.15, -1.40, -1.0), V(k * 1.75, -1.55, -0.85), V(k * 2.35, -2.05, -0.55), V(k * 2.6, -2.7, -0.3)], [0.20, 0.42, 0.52, 0.50, 0.42], { seg: 22, sides: 16 }), ...cloth, color: SACKING, paint: sackPaint }, 1.1, 0.9, 1.7)); // sleeves
    const up = k > 0 ? 1 : 0.25; parts.push(Sk({ g: tube([V(k * 0.86, -1.42, -1.0), V(k * 1.12, -1.26, -0.98), V(k * 1.27, -1.17 - 0.04 * (1 - up), -0.96), V(k * 1.42, -1.08 + 0.12 * (up - 0.4), -0.95), V(k * (1.58 + 0.08 * (1 - up)), -1.24 + 0.46 * up, -0.98)], [0.26, 0.17, 0.075, 0.18, 0.03], { seg: 18, sides: 12, flat: 0.7 }), ...cloth, color: SACKING, paint: sackPaint }, 1.1, 1, 1));
    parts.push({ g: tube(Array.from({ length: 8 }, (_, i) => { const a = i / 7 * TAU; return V(k * (1.27 + 0.03 * Math.sin(a)), -1.17 - 0.04 * (1 - up) + 0.095 * Math.cos(a), -0.96 + 0.085 * Math.sin(a)); }), 0.024, { seg: 16, sides: 5 }), color: '#3a1a18', k: K.cloth }); } // the tied corners, like ears
  // the oven mouth, sewn in by hand by somebody who cooks
  parts.push({ g: ringOf(1.12, -0.01, t => 0.100 + 0.007 * Math.sin(t * 37) + 0.005 * Math.sin(t * 91), { flat: 0.7 }), ...iron, paint: grime(0.45, 7) }); parts.push({ g: ringOf(1.235, -0.05, 0.05), ...iron, color: '#27252a' });
  for (let i = 0; i < 13; i++) { const a = -0.5 + i / 12 * (PI + 1.0); parts.push({ g: blob(0.030, 0.030, 0.016, { w: 9, h: 6 }), ...iron, color: '#5b555c', p: [OV[0] + Math.cos(a) * 0.582, OV[1] + 0.06 + Math.sin(a) * 0.555, OV[2] + 0.075] }); }
  for (let i = 0; i < 27; i++) { const a = i / 27 * TAU + 0.1 * R(), r0 = 0.615, r1 = 0.73 + 0.11 * R(), j = (R() - 0.5) * 0.3, q = (r, b, z) => V(OV[0] + Math.cos(b) * r, OV[1] + 0.03 + Math.sin(b) * r, OV[2] + z); parts.push({ g: tube([q(r0, a, 0.065), q((r0 + r1) / 2, a + j * 0.5, 0.055), q(r1, a + j, -0.05)], [0.015, 0.019, 0.012], { seg: 6, sides: 5 }), color: '#8a7a5c', k: K.bark, rough: 0.8 }); }
  // the drawing pinned to the fallen corner: a big round man with a pot on his head, holding a small boy by the hand
  { const M = [0.86, -1.40, 0.02], rot = [-0.42, 0.30, -0.12], at = { p: M, r: rot }, ph = 0.215, pw = 0.28, cr = (pts, w, color) => parts.push({ g: tube(pts.map(([x, y]) => V(x, y, 0.012)), w, { seg: Math.max(3, pts.length * 2), sides: 4, flat: 0.4, normal: [0, 0, 1] }), color, k: K.cloth, rough: 1, emit: 0.05, ...at }), ci = (x, y, r) => Array.from({ length: 12 }, (_, i) => [x + Math.sin(i / 11 * 6.7) * r, y + Math.cos(i / 11 * 6.7) * r * (0.94 + 0.02 * (i % 3))]);
    parts.push(Le({ g: sheet(9, 7, (u, v) => [lerp(-0.37 + 0.10 * (1 - v), 0.42 - 0.16 * (1 - v), u) + 0.02 * Math.sin(v * 9), lerp(-0.34 - 0.10 * Math.sin(u * 3), 0.235 + 0.02 * Math.sin(u * 7), v), -0.035 + 0.12 * (1 - v) ** 3 * u - 0.05 * u * u]), color: '#7a5238', k: K.glove, paint: grime(0.35, 5), ...at }, 0.5, 0.4));
    parts.push({ g: sheet(10, 8, (u, v) => [(u - 0.5) * 2 * pw, (v - 0.5) * 2 * ph, 0.10 * smooth(0.75, 1, u) * smooth(0.4, 0, v)]), color: '#c9bd9f', k: K.smooth, rough: 1, emit: 0.03, paint: grime(0.15, 6), ...at });
    cr(ci(-0.10, -0.02, 0.092), 0.013, '#8c2c24'); cr([[-0.15, 0.07], [-0.15, 0.16], [-0.05, 0.16], [-0.05, 0.07]], 0.014, '#c06a2c'); cr([[-0.13, -0.11], [-0.13, -0.18]], 0.010, '#2a2522'); cr([[-0.07, -0.11], [-0.07, -0.18]], 0.010, '#2a2522'); cr(ci(0.13, 0.02, 0.032), 0.010, '#2f4a8a'); cr([[0.13, -0.015], [0.13, -0.11], [0.105, -0.18]], 0.011, '#2f4a8a'); cr([[0.13, -0.11], [0.155, -0.18]], 0.010, '#2f4a8a'); cr([[-0.01, -0.02], [0.06, -0.065], [0.13, -0.045]], 0.010, '#8c2c24'); cr(ci(0.215, 0.15, 0.03), 0.012, '#c99a2c');
    parts.push({ g: blob(0.026, 0.026, 0.024, { w: 8, h: 6 }).translate(0, ph - 0.03, 0.03), color: '#a8322a', k: K.smooth, rough: 0.2, ...at }); }
  // the table, laid for one, and an empty chair
  { const T = OV[1] - 0.125, z0 = OV[2] - 0.36, wood = { color: '#74543a', k: K.bark, rough: 0.7 };
    parts.push({ g: blob(0.335, 0.022, 0.25, { e1: 4, e2: 2.4, w: 32, h: 6 }), color: '#d3c7ac', k: K.cloth, p: [0, T, z0] }); parts.push({ g: surface(64, 5, (u, v) => { const a = u * TAU; return [Math.sin(a) * (0.335 + 0.03 * v * Math.sin(a * 9)), T - v * (0.10 + 0.03 * Math.sin(a * 4)), z0 + Math.cos(a) * (0.25 + 0.03 * v * Math.sin(a * 9))]; }), color: '#c4b797', k: K.cloth, paint: (x, y, z, c) => { if (Math.abs(y - T + 0.075) < 0.012) c.lerp(C('#8c2c24'), 0.8); } }); // ironed, with a red line along the hem
    for (const [x, z] of [[-0.24, 0.13], [0.24, 0.13], [-0.22, -0.15], [0.22, -0.15]]) parts.push({ g: tube([V(x, T, z0 + z), V(x * 1.12, OV[1] - 0.45, z0 + z * 1.1)], [0.028, 0.018], { seg: 3, sides: 7 }), ...wood });
    parts.push({ g: surface(36, 5, (u, v) => { const a = u * TAU, r = 0.165 * v; return [Math.sin(a) * r, 0.022 + 0.022 * smooth(0.6, 1, v), Math.cos(a) * r * 0.82]; }), color: '#efe6d2', k: K.china, rough: 0.15, p: [0, T + 0.012, z0 + 0.03] });
    parts.push({ g: surface(56, 9, (u, v) => { const a = u * TAU, r = 0.118 * (v < 0.7 ? v / 0.7 * 0.86 : lerp(0.86, 1, (v - 0.7) / 0.3)), y = v < 0.7 ? 0.034 * Math.cos(v / 0.7 * 1.25) : 0.010 + (0.020 + 0.008 * Math.sin(a * 17)) * Math.sin((v - 0.7) / 0.3 * PI); return [Math.sin(a) * r, y - (v > 0.99 ? 0.03 : 0), Math.cos(a) * r * 0.84]; }), color: '#d8a868', emit: 0.10, k: K.skin, rough: 0.7, p: [0, T + 0.046, z0 + 0.03], paint: (x, y, z, c) => { c.multiplyScalar(0.6 + 0.6 * noise(x * 40, z * 40, 1)); if (Math.hypot(x, z - z0 - 0.03) < 0.05 && Math.abs(Math.abs(x) - Math.abs(z - z0 - 0.03)) < 0.008) c.multiplyScalar(0.25); } }); // the pie. Nobody has touched it
    for (const [x, w] of [[-0.225, 0.016], [0.225, 0.013]]) parts.push({ g: tube([V(x, T + 0.03, z0 + 0.13), V(x, T + 0.032, z0 + 0.03), V(x, T + 0.034, z0 - 0.07)], [w, w * 0.7, w * 1.6], { seg: 6, sides: 6, flat: 0.5, normal: [0, 1, 0] }), color: PEWTER, k: K.metal, metal: 0.7, rough: 0.25 });
    for (const x of [-0.10, 0.10]) parts.push({ g: tube([V(x, OV[1] - 0.45, z0 - 0.33), V(x * 0.95, T + 0.33, z0 - 0.36)], 0.020, { seg: 3, sides: 6 }), ...wood }); for (const y of [0.29, 0.20]) parts.push({ g: tube([V(-0.105, T + y, z0 - 0.355), V(0.105, T + y + 0.008, z0 - 0.355)], 0.024, { seg: 3, sides: 6 }), ...wood }); }
  return parts;
}
function fireParts() { // everything that burns
  const parts = [], back = 1.0, hot = C('#ff8a26'), mid = C('#e04c0e'), low = C('#5a1206');
  parts.push({ g: sheet(NA, 10, (u, v) => { const p = ARCH[Math.round(u * NA)], k = 1.02 - 0.18 * v * v; return [OV[0] + p[0] * k, OV[1] + p[1] * k, OV[2] - v * back]; }), k: K.smooth, rough: 1, emit: 0.75, paint: (x, y, z, c) => { const q = clamp((OV[2] - z) / back, 0, 1); c.copy(low).multiplyScalar(0.45 + 0.7 * noise(x * 9, y * 9, z * 6)).lerp(mid, 0.85 * smooth(-0.05, -0.45, y - OV[1]) * (0.3 + 0.7 * q)); } });
  parts.push({ g: sheet(NA, 12, (u, v) => { const p = ARCH[Math.round(u * NA)]; return [OV[0] + p[0] * 0.86 * v, OV[1] + p[1] * 0.86 * v, OV[2] - back]; }), k: K.smooth, rough: 1, emit: 1.0, paint: (x, y, z, c) => { const d = y - OV[1] + 0.40 - 0.34 * noise(x * 7, 1, 1); c.copy(hot).lerp(mid, smooth(-0.12, 0.08, d)).lerp(low, 0.95 * smooth(0, 0.36, d)); } });
  for (let i = 0; i < 11; i++) { const x = (i - 5) * 0.078 + 0.05 * (hash(i, 7, 7) - 0.5), h = 0.16 + 0.52 * hash(i, 2, 3) ** 1.5, d = (hash(i, 5, 1) - 0.5) * 0.26; parts.push({ g: tube([V(OV[0] + x, OV[1] - 0.44, OV[2] - 0.86), V(OV[0] + x + d, OV[1] - 0.44 + h * 0.4, OV[2] - 0.84), V(OV[0] + x - d * 0.6, OV[1] - 0.44 + h * 0.75, OV[2] - 0.86), V(OV[0] + x + d * 0.8, OV[1] - 0.44 + h, OV[2] - 0.88)], [0.060, 0.050 + 0.02 * hash(i, 1, 1), 0.022, 0.002], { seg: 12, sides: 7 }), k: K.smooth, rough: 1, emit: 1.1, color: '#ffffff', paint: (_, y, z, c) => c.copy(hot).lerp(C('#ffd070'), 0.6 * smooth(0.2, -0.45, y - OV[1])).lerp(mid, smooth(0.35, 1, (y - OV[1] + 0.44) / h)) }); }
  parts.push({ g: ringOf(0.985, 0.045, t => 0.010 + 0.007 * Math.sin(t * 40) * Math.sin(t * 13)), color: '#c8561a', emit: 0.8 });
  return parts;
}
const HINGE = 0.555;
function doorParts() { // modelled round its hinge
  const parts = [], dome = (x, y) => 0.085 * (1 - clamp(Math.hypot(x / 0.53, (y - 0.06) / 0.53), 0, 1) ** 2), at = p => V(p.x - HINGE, p.y, p.z), fe = { ...iron, paint: (x, y, z, c) => { c.multiplyScalar(0.6 + 0.8 * noise(x * 7, y * 7, z * 7)); c.lerp(rust, 0.45 * smooth(0.55, 0.8, noise(x * 4 + 9, y * 4, 2))); } };
  for (const s of [0, 1]) parts.push({ g: sheet(NA, 8, (u, v) => { const p = ARCH[Math.round(u * NA)], x = p[0] * 0.965 * v, y = p[1] * 0.965 * v; return [x - HINGE, y, s ? -0.035 : dome(x, y)]; }), ...fe, color: s ? '#1f1c1f' : '#403d45' });
  parts.push({ g: tube(ARCH.map(p => at(V(p[0] * 0.945, p[1] * 0.945, 0.0))), 0.048, { seg: 80, sides: 7 }), ...fe, color: '#514d56' });
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.124, h = 0.075 + 0.016 * (2 - Math.abs(i - 2)), y = -0.235 - 0.02 * Math.abs(i - 2); parts.push({ g: sheet(2, 5, (u, v) => [x + (u - 0.5) * 0.062 * (1 + 0.15 * Math.sin(v * 9 + i)) - HINGE, y + (v - 0.5) * 2 * h, dome(x, y + (v - 0.5) * 2 * h) + 0.006]), color: '#ff7a22', emit: 1.2 }); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26; parts.push({ g: tube([at(V(Math.cos(a) * 0.05, 0.21 + Math.sin(a) * 0.05, 0.105)), at(V(Math.cos(a) * 0.17, 0.21 + Math.sin(a) * 0.17, 0.082))], [0.036, 0.012], { seg: 4, sides: 7 }), ...fe, color: '#68636d' }); } parts.push({ g: blob(0.055, 0.055, 0.04, { w: 14, h: 8 }), ...fe, color: '#68636d', p: at(V(0, 0.21, 0.11)).toArray() });
  for (const y of [-0.23, 0.23]) { parts.push({ g: blob(0.055, 0.085, 0.055, { w: 12, h: 8 }), ...fe, p: [0.005, y, 0.01] }); parts.push({ g: tube([V(-0.02, y, 0.04), V(-0.16, y + 0.01, 0.075), V(-0.30, y + 0.012, 0.09)], [0.045, 0.034, 0.012], { seg: 6, sides: 7 }), ...fe }); }
  parts.push({ g: tube([at(V(-0.37, 0.05, 0.055)), at(V(-0.40, 0.03, 0.17)), at(V(-0.395, -0.09, 0.205)), at(V(-0.375, -0.20, 0.175))], [0.030, 0.034, 0.038, 0.046], { seg: 14, sides: 9 }), color: BONE, k: K.bark, rough: 0.5 });
  return parts;
}
function cookHand(side) { // the kit's hand, boiled and burnt like his
  const wood = suetPics(), geo = once('hand:suet', () => { const q = merge(handParts('cook').map(p => ({ ...p, color: p.color === '#6a4a34' ? '#1b1412' : wood ? '#b98a68' : BONE, k: wood && p.k === K.skin ? K.bark : p.k, paint: (x, y, z, c) => { c.multiplyScalar(0.72 + 0.4 * noise(x * 7, y * 5, z * 7)); c.lerp(ox, (wood ? 0.2 : 0.6) * smooth(-0.1, 0.45, y)); c.lerp(soot, 0.85 * smooth(0.62, 1.0, y)); const e = Math.hypot(x - 0.03, y - 0.28) / 0.11; if (z < 0) c.lerp(ox, 0.7 * gs(e - 0.8, 0.3)); } }))); q.translate(0, -0.3 * 1.45, 0); return q; });
  const mat = heroMaterial(); mat.vertexShader = mat.vertexShader.replace(/}\s*$/, 'gl_Position.z = (gl_Position.z + gl_Position.w) * 0.8 - gl_Position.w; }'); // his hands are never behind his own stomach
  const m = new THREE.Mesh(geo, mat), g = new THREE.Group(); m.frustumCulled = false; m.renderOrder = 1001; m.scale.x = side; g.add(m); g.curl = v => { m.material.uniforms.uM.value = clamp(v, 0, 1); }; g.mat = m.material; g.mesh = m; g.scale.setScalar(1.5); return g;
}

const eyePaint = () => paintMap(512, g => { // yellowed, bloodshot, and the iris has nearly drowned in it
  const R = seeded(12); g.fillStyle = '#d8c498'; g.fillRect(-2, -2, 4, 4); soft(g, 0, 0, 1.15, 1.15, '120,40,26', 0.55, 0.42); soft(g, 0.5, -0.35, 0.4, 0.3, '150,40,30', 0.5);
  for (let i = 0; i < 78; i++) { const a = R() * TAU, r = 0.92 + 0.12 * R(); crackLine(g, R, Math.cos(a) * r, Math.sin(a) * r, a + PI + (R() - 0.5) * 0.5, 0.25 + R() * 0.38, 0.010 + 0.022 * R() * R(), `rgba(${140 + R() * 50 | 0},24,18,${0.35 + 0.45 * R()})`); }
  soft(g, 0, 0, 0.44, 0.43, '46,18,10', 1, 0.78); soft(g, 0, 0, 0.375, 0.37, '150,104,34', 1, 0.8);
  for (let i = 0; i < 230; i++) { const a = R() * TAU, r0 = 0.09 + 0.10 * R(), r1 = r0 + 0.05 + 0.17 * R(), b = a + (R() - 0.5) * 0.12, t = R(); g.strokeStyle = t < 0.35 ? `rgba(232,200,110,${0.2 + 0.4 * R()})` : t < 0.7 ? `rgba(80,42,12,${0.2 + 0.45 * R()})` : `rgba(176,96,28,${0.2 + 0.4 * R()})`; g.lineWidth = 0.004 + 0.009 * R(); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(b) * Math.min(0.37, r1), Math.sin(b) * Math.min(0.37, r1)); g.stroke(); }
  soft(g, 0, 0.12, 0.36, 0.22, '20,6,4', 0.55); g.fillStyle = '#050203'; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, r = 0.092 + 0.008 * Math.sin(a * 5) + 0.006 * Math.sin(a * 11); g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.1); } g.fill(); });

export function heroSuet() {
  const map = suetPics()?.close, pot = heroMesh(potParts(), { map, cut: -1 }), frown = heroMesh(frownParts(), {}); frown.position.set(...PIV);
  const er = 0.47, ez = -0.54, lid = (up, m) => sheet(48, 14, (u, v) => { // old skin, from the dark behind the copper down to a wet red edge
    const q = lerp(-1.42, 1.42, u), cq = Math.cos(q * 0.98), open = up ? 0.62 * cq - 0.10 * q - 0.04 + 0.03 * Math.sin(q * 6) : -0.60 * cq - 0.06 * q - 0.04, shut = -0.20 * cq - 0.05 * q, w = lerp(up ? 1.5 : -1.5, lerp(open, shut + (up ? -0.03 : 0.03), m), v), r = er * (1.06 + 0.05 * smooth(0.86, 1, v) + 0.020 * Math.sin(v * 17 + q * 1.5) * (1 - v) + 0.012 * Math.sin(q * 14 + v * 5) * (1 - v)), k = smooth(0, 0.6, v), d = up ? 1 : -1;
    return [lerp(Math.sin(q * 1.1) * 0.70, Math.sin(q) * Math.cos(w) * r * 1.16, k), EY + lerp(d * 0.52 * Math.sqrt(Math.max(0, 1 - (q / 1.45) ** 2)) + 0.012 * Math.sin(q * 11), Math.sin(w) * r, k), lerp(-0.42, ez + Math.cos(q) * Math.cos(w) * r, k)]; });
  const sock = heroMesh([{ g: blob(0.95, 0.75, 0.1, { w: 20, h: 12 }), color: '#120405', k: K.wet, p: [0, EY, -0.86] }, ...[1, 0].map(up => { let e = 0; const nu = 49; return { g: m => lid(up, m), color: up ? '#7c4636' : '#6a382e', k: K.skin, rough: 0.45, paint: (x, y, z, c) => { const v = Math.floor(e++ / nu) / 14; c.multiplyScalar((0.35 + 0.65 * v) * (0.6 + 0.6 * noise(x * 7, y * 16, 2))); c.lerp(ox, 0.5 * noise(x * 4, y * 4, 8)); c.lerp(C('#b03a2e'), 0.85 * smooth(0.86, 0.97, v)); } }; })], {});
  const eye = heroMesh([{ g: eyeball(er, 44, 30), map: 1, k: K.smooth, rough: 0.02, emit: 0.05 }], { map: once('meyeSuet', eyePaint), ink: 0.3 }); eye.position.set(0, EY, ez);
  const body = heroMesh(bodyParts(), { map, cut: -1 }), fire = heroMesh(fireParts(), { ink: 0 }), door = heroMesh(doorParts(), {}); door.position.set(OV[0] + HINGE, OV[1], OV[2] + 0.10); fire.material.uniforms.uWob.value = 0.006;
  const head = new THREE.Group(), belly = new THREE.Group(), group = new THREE.Group(), rear = new THREE.Group(), pin = new THREE.Group(); head.add(pot, frown, sock, eye); belly.add(body, fire, door); pin.position.y = -OV[1]; pin.add(head, belly); rear.add(pin); group.add(rear); // he rears back round the oven

  // the stove is a lamp of its own: it takes over the cold fill light on whatever it can reach
  const st = { heat: 0 }, uP = { value: new THREE.Vector3() }, uC = { value: new THREE.Color() }, warm = C('#ffffff'), lit = [pot, frown, sock, eye, body, door];
  const lamp = (r, s, cam) => { const k = Math.min(1, st.heat); uP.value.set(OV[0], OV[1] + 0.35, OV[2] + 0.62).applyMatrix4(belly.matrixWorld).applyMatrix4(cam.matrixWorldInverse).lerp(rig.uP1.value, 1 - k); uC.value.copy(rig.uC1.value).lerp(warm.setRGB(6.6 * st.heat, 3.9 * st.heat, 1.7 * st.heat), k); };
  for (const m of lit) { m.material.uniforms.uP1 = uP; m.material.uniforms.uC1 = uC; m.onBeforeRender = lamp; }

  const hl = cookHand(-1), hr = cookHand(1), cl = cleaver();
  return { group, extra: [hl, hr, cl], hl, hr, cl, hw: 0.62, hh: 0.62, set({ open = 0, lid = 0, look = [0, 0], mouth = false, wide = 1, calm = false }) {
    const back = mouth || calm, T = rig.uT.value, fl = 1 + 0.10 * Math.sin(T * 47) + 0.06 * Math.sin(T * 83);
    belly.visible = back; if (back) { head.scale.setScalar(0.62); head.position.set(-AX * 0.62, -0.52, -0.16); head.rotation.set(0.16 * open, 0, 0.05 * open); rear.scale.setScalar(0.80); rear.rotation.x = 0.30 * open; rear.position.set(0, OV[1], -0.15); } else { rear.scale.setScalar(1); rear.rotation.x = 0; rear.position.set(0, OV[1], 0); head.scale.setScalar(1); head.position.set(0, 0, 0); head.rotation.set(0, 0, 0); }
    sock.morph(calm ? 0.55 : lid); eye.rotation.set(-look[1], look[0], 0); eye.scale.setScalar(1 + (wide - 1) * 0.4);
    const tear = mouth ? open : 0; pot.morph(tear); frown.morph(tear); frown.rotation.set(0, -0.44 * tear, -(0.66 + 0.07 * Math.sin(T * 38)) * tear); door.rotation.y = 2.55 * tear;
    st.heat = back ? ((calm ? 0.35 : 0.10) + 0.95 * clamp(tear, 0, 1)) * fl : 0; fire.material.uniforms.uEmit.value = (0.55 + 0.6 * clamp(tear, 0, 1)) * fl; door.material.uniforms.uEmit.value = fl; } };
}
