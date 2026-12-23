// East Hall and Odette's Room: portraits turned to the wall, one set of clean footprints, and a singer's bedroom that has kept its voice down for a hundred years.
import { picback } from './picback.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { TAU, clamp, mix, smooth, write, specks, watched, whenAway, facing, frame, person, ground, varnish, paper } from './grand_kit.js';
import { squiggle } from './grand_shared.js';
const T = WORLD_TEXT.grand;
export const SILVER = [0.5, 0.53, 0.64], FRENCH = [0.62, 0.56, 0.62], LILAC = [0.5, 0.4, 0.6], PEARL = [0.86, 0.8, 0.8], ICE = [0.75, 0.95, 1.25];
export const petal = (b, x, y, z, s, c, n = 7) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = s * (0.25 + 0.09 * i), k = 1 - i * 0.05; b.surf('velvet', (u, v) => [x + Math.sin(a + (u - 0.5) * 1.5) * r * v, y + s * (0.55 * v * v * k - 0.1 * i * v), z + Math.cos(a + (u - 0.5) * 1.5) * r * v], 2, 2, { color: c.map(q => q * (0.6 + i * 0.09)) }); } };
/** A rose on a stem that has given up: droop 0..1. */
export const rose = (b, x, y, z, a, len, droop, s, c) => { const p = Array.from({ length: 5 }, (_, i) => { const t = i / 4, r = len * (t * 0.35 + droop * t * t * 0.5); return [x + Math.sin(a) * r, y + len * (t - droop * t * t * t * 1.05), z + Math.cos(a) * r, 0.0045]; }); b.tube('leaf', p, 4, { color: [0.3, 0.34, 0.16] }); const e = p[4]; b.at({ x: e[0], y: e[1], z: e[2], ry: a * 180 / Math.PI, rx: droop * 130 }, () => petal(b, 0, 0, 0, s, c, 5)); const l = p[2]; b.surf('leaf', (u, v) => [l[0] + Math.sin(a + 1) * v * 0.07, l[1] - v * v * 0.05, l[2] + Math.cos(a + 1) * v * 0.07 + (u - 0.5) * 0.045 * Math.sin(v * 3.1)], 2, 3, { color: [0.35, 0.36, 0.16] }); };

export default {
  /** A portrait hung face to the wall: stretcher bars, brown paper, wire, and the child's label. Peeks if nobody looks. */
  turnedpic(P) {
    const { w, h, d } = P, yr = P.o.year || 0;
    const tag = P.paint('g_back', 84, 34, (g, W, H) => { g.fillStyle = '#e6d9b4'; g.fillRect(-3, -3, W + 6, H + 6); specks(g, W, H, 12, 'rgba(80,50,20,.2)', 1, 5, 2); g.strokeStyle = '#8c4a46'; g.lineWidth = 2; g.strokeRect(3, 3, W - 6, H - 6); write(g, T.back_name, W / 2, 24, 15, { align: 'center', width: 2 }); });
    P.part('pic', [0, h, d / 2 - 0.01], b => b.at({ y: -h, z: -(d / 2 - 0.01), rx: P.o.lean ? 11 : 0 }, () => { const c = [[1.1, 0.85, 0.5], [0.8, 0.55, 0.4], [0.5, 0.4, 0.4]][yr % 3], m = yr % 3 ? 'wood' : 'brass', z = d / 2 - 0.045, f = 0.05;
      b.bevel(m, -w / 2, 0, z, w / 2, f, d / 2, 0.008, { color: c }); b.bevel(m, -w / 2, h - f, z, w / 2, h, d / 2, 0.008, { color: c }); for (const s of [-1, 1]) b.bevel(m, s > 0 ? w / 2 - f : -w / 2, f, z, s > 0 ? w / 2 : -w / 2 + f, h - f, d / 2, 0.008, { color: c });
      b.at({ y: h / 2, z: z + 0.014 }, () => picback(b, w - f * 2, h - f * 2, { seed: yr, nail: P.o.lean ? null : h / 2 + 0.12, tag, tw: Math.min(0.2, w * 0.42), th: Math.min(0.081, w * 0.17) })); }));
    if (P.o.lean) return; const n = P.parts.pic; n.rotation.z = P.rnd(-0.035, 0.035); // hung in a hurry
    if (P.o.peek) whenAway(P, 2, k => { n.rotation.y = k % 2 ? 0.34 : 0; }); // it was flat a moment ago
  },

  /** One walk's worth of clean bare feet through the dust: from the hall door to hers, where they stop side by side. */
  footprints(P) {
    const pic = P.paint('g_foot', 72, 120, (g, W, H) => { g.save(); g.translate(W / 2, H / 2); g.scale(0.6, 1); const r = g.createRadialGradient(0, 0, 8, 0, 0, 59); r.addColorStop(0, 'rgba(176,172,178,.62)'); r.addColorStop(0.6, 'rgba(170,166,172,.4)'); r.addColorStop(1, 'rgba(170,166,172,0)'); g.fillStyle = r; g.fillRect(-60, -60, 120, 120); g.restore(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const E = (x, y, a, b, q = 0) => { g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); g.fill(); }; E(35, 84, 9, 12); E(38, 62, 7, 18, 0.08); E(36, 45, 12.5, 11, 0.2); [[25, 28, 5], [34, 25, 3.6], [41, 27, 3.3], [47, 31, 3], [51, 37, 2.7]].forEach(q => E(...q, q[2] * 1.2)); });
    const [a, b, c, e] = pic, path = [[7.6, 14.5], [8.3, 14.2], [9.0, 13.5], [9.25, 12.2], [9.2, 10.8], [9.35, 9.4], [9.8, 8.4], [10.5, 8.0]], L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const at = s => { let i = 1; while (i < path.length - 1 && L[i] < s) i++; const t = clamp((s - L[i - 1]) / (L[i] - L[i - 1])), p = path[i - 1], q = path[i]; return [mix(p[0], q[0], t), mix(p[1], q[1], t), Math.atan2(q[0] - p[0], q[1] - p[1])]; };
    const put = (x, z, yaw, side, k) => P.B.at({ x: x - P.pos[0] + Math.cos(yaw) * side * 0.075, y: 0.016, z: z - P.pos[2] - Math.sin(yaw) * side * 0.075, ry: yaw * 180 / Math.PI + 180 - side * 5 }, () => P.B.surf('decal', (u, v) => [(u - 0.5) * 0.3 * side, 0, (0.5 - v) * 0.46], 1, 1, { color: [1.1, 1.1, 1.15], uv: (u, v) => [side > 0 ? mix(a, c, u) : mix(c, a, 1 - u), mix(b, e, v)] }));
    const total = L[L.length - 1]; let i = 0; for (let s = 0.1; s < total - 0.3; s += 0.37) { const [x, z, y] = at(s); put(x, z, y, i++ % 2 ? 1 : -1); } const [x, z, y] = at(total); put(x, z, y, 1); put(x, z, y, -1);
  },

  /** The one picture still facing the room: a mother and her girl. Somebody has painted out the mother's mouth. */
  eh_portrait(P) {
    const { B, w, h, d } = P, z = d / 2, draw = voice => (g, W, H) => { ground(g, W, H, '#4c5a78', '#120f1c', 0.35); const M = { skin: '#d6b8a2', hair: '#241612', top: '#51466a', trim: '#b9ae9c', style: 'long' }; g.fillStyle = '#5a4a78'; g.beginPath(); g.moveTo(W * 0.2, H); g.quadraticCurveTo(W * 0.3, H * 0.5, W * 0.43, H * 0.46); g.quadraticCurveTo(W * 0.62, H * 0.5, W * 0.76, H); g.fill();
      const q = person(g, M, W * 0.42, H * 1.16, H * 1.12, { hands: 'front', mouth: voice ? 0.6 : null }); if (!voice) { const [fx, fy, r] = q.face; g.save(); g.lineCap = 'round'; for (let i = 0; i < 10; i++) { g.strokeStyle = ['#cdb09c', '#a98474', '#bc9a88'][i % 3]; g.lineWidth = r * 0.2; g.beginPath(); g.moveTo(fx - r * (0.62 - i * 0.03), fy + r * (0.86 + (i % 4) * 0.13)); g.lineTo(fx + r * (0.4 + i * 0.03), fy + r * (0.94 + (i % 3) * 0.13)); g.stroke(); } g.strokeStyle = 'rgba(201,154,132,.95)'; g.lineWidth = r * 0.09; for (const k of [-0.3, 0.05, 0.34]) { g.beginPath(); g.moveTo(fx + k * r, fy + r * 1.2); g.lineTo(fx + k * r + 1, fy + r * (1.7 + k)); g.stroke(); } g.restore(); }
      person(g, 'pip', W * 0.74, H * 1.06, H * 0.68, { mouth: -0.2, head: 1.25 }); varnish(g, W, H, 0.8, 12); };
    const pic = P.paint('g_mother', 160, 208, draw(false)); B.card('paint', pic, 0, h / 2, z - 0.012, w - 0.1, h - 0.1); frame(B, 'brass', 0, h / 2, z, w - 0.14, h - 0.14, 0.1, 0.055, { color: [0.72, 0.66, 0.6] });
    B.tube('brass', [[-0.25, h + 0.1, z - 0.02, 0.003], [0, h + 0.28, z, 0.003], [0.25, h + 0.1, z - 0.02, 0.003]], 3); P.lamp(0, h * 0.75, -0.6, [0.55, 0.65, 1], 0.6, 3, 0); P.when(S => !!S.flags.hush_voice, v => { if (v) P.repaint('g_mother', draw(true)); });
  },

  /** Hero of the room: a tall three-part mirror. GO HOME shows only where a torch falls on it. Seen from far off, somebody stands behind you in the left wing. */
  trimirror(P) {
    const { B, w, h, d } = P, zb = d / 2, c = SILVER, cw = w * 0.44, sw = w * 0.31, ang = 32; const arch = (W, H, r = 0.5) => { const o = [[-W / 2, 0], [W / 2, 0]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; o.push([Math.cos(a) * W / 2, H - W * r + Math.sin(a) * W * r]); } return o; };
    const leaf = (W, H) => { const out = arch(W, H), inn = arch(W - 0.12, H - 0.09).map(([x, y]) => [x, y + 0.035 + (y < 0.01 ? 0.02 : 0)]); B.cut('lacquer', out, -0.05, 0, { holes: [inn], color: c, round: true }); B.cut('lacquer', inn, -0.012, -0.006, { color: [0.035, 0.05, 0.09], sides: false, back: true }); B.cut('mirror', inn, -0.022, -0.02, { sides: false });
      B.tube('lacquer', out.slice(1).map(([x, y]) => [x * 1.0, y, -0.05, 0.02]), 6, { color: [0.72, 0.75, 0.9] }); for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI; B.pillow('lacquer', Math.cos(a) * W * 0.5, H - W * 0.5 + Math.sin(a) * W * 0.5 + 0.02, -0.055, 0.075, 0.075, 0.03, { e: 1, nu: 6, nv: 4, color: c }); } };
    const base = 0.24, main = h - base - 0.14; B.at({ y: base, z: zb - 0.03 }, () => leaf(cw, main)); for (const s of [-1, 1]) { B.at({ x: s * cw / 2, y: base, z: zb - 0.05, ry: s * ang }, () => B.at({ x: s * sw / 2 }, () => leaf(sw, main * 0.84))); }
    B.at({ y: h - 0.17, z: zb - 0.08 }, () => { B.pillow('lacquer', 0, 0, 0, 0.17, 0.2, 0.05, { e: 1, color: PEARL }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B.at({ x: s * (0.1 + i * 0.075), y: 0.02 - i * 0.035, rz: -s * (35 + i * 18) }, () => B.pillow('lacquer', 0, 0.03, 0, 0.05, 0.14 - i * 0.02, 0.02, { e: 1, nu: 6, nv: 4, color: c })); });
    B.bevel('lacquer', -cw / 2 - 0.08, 0.1, zb - 0.26, cw / 2 + 0.08, base, zb, 0.02, { color: c }); for (const s of [-1, 1]) { B.lathe('lacquer', s * cw * 0.45, 0, zb - 0.2, [[0.05, 0], [0.06, 0.04], [0.03, 0.1]], 8, { color: c }); B.lathe('lacquer', s * cw * 0.45, 0, zb - 0.05, [[0.05, 0], [0.03, 0.1]], 6, { color: c }); }
    // the words: breath on cold glass, one card per letter so the torch can find them one by one
    const txt = T.mirror, pic = P.paint('g_gohome', 224, 44, (g, W, H) => { g.filter = 'none'; [...txt.replace(' ', '')].forEach((ch, i) => { const x = i * 36 + 18; for (const [lw, al] of [[9, 0.16], [6, 0.3], [3.6, 0.95]]) write(g, ch, x, 34, 25, { align: 'center', wobble: 0.35, width: lw, alpha: al, color: '#e6f2ff', seed: 31 + i }); if (i % 2) { g.fillStyle = 'rgba(230,242,255,.5)'; g.fillRect(x + 4, 33, 1.3, 5 + i * 1.4); } }); });
    const L = [...txt.replace(' ', '')].map((_, i) => { const row = i < 2 ? 0 : 1, x = row ? 0.3 - (i - 2) * 0.2 : 0.11 - i * 0.22, y = base + main * (row ? 0.555 : 0.7), z = zb - 0.056, u = k => pic[0] + (pic[2] - pic[0]) * k * 36 / 224; const n = P.part('w' + i, [x, y, z], b => b.card('decal', [u(i), pic[1], u(i + 1), pic[3]], 0, 0, 0, 0.21, 0.26), { hidden: true }); return { n, x, y, z, k: 0 }; });
    const wing = P.part('behind', [cw / 2 + 0.2, base + 0.1, zb - 0.18], b => { b.surf('velvet', (u, v) => { const t = v, q = t > 0.86 ? 0.055 * Math.sqrt(1 - ((t - 0.93) / 0.07) ** 2 * 0.98) : t > 0.8 ? 0.03 : mix(0.13, 0.085, smooth(t / 0.8)); return [(0.5 - u) * 2 * q, t * main * 0.7, 0]; }, 6, 22, { color: p => [0.045, 0.07, 0.13].map(k => k * (0.5 + p[1])) }); }, { ry: ang, hidden: true });
    P.update(S => {
      const a = P.ry * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      for (const q of L) { const X = P.pos[0] + q.x * ca + q.z * sa, Y = P.pos[1] + q.y, Z = P.pos[2] - q.x * sa + q.z * ca; let k = 0;
        for (const p of Object.values(S.players)) { if (!p.torch || p.st === 'hidden') continue; const yw = p.yaw || 0, pt = p.pitch || 0, dx = X - p.x, dy = Y - p.y - 1.25, dz = Z - p.z, D = Math.hypot(dx, dy, dz) || 1; if (D > 9) continue; const dot = (-Math.sin(yw) * Math.cos(pt) * dx + Math.sin(pt) * dy - Math.cos(yw) * Math.cos(pt) * dz) / D; k = Math.max(k, smooth((dot - 0.88) / 0.07) * clamp((9 - D) / 4)); }
        q.k += (k - q.k) * Math.min(1, S.snap ? 1 : S.dt * (k > q.k ? 4 : 1.6)); q.n.visible = q.k > 0.04; q.n.tint(q.k * 0.8, q.k * 0.92, q.k * 1.1); if (q.k > 0.3) S.glow(X - sa * 0.05, Y, Z - ca * 0.05, 0.5, 0.05 * q.k, 0.08 * q.k, 0.13 * q.k); }
      const lit = L.some(q => q.k > 0.1); wing.visible = !lit && !S.flags.hush_voice && S.dist > 3.2 && S.dist < 9 && Math.sin(S.t * 0.13 + 1) > -0.2; });
  },

  /** The curtain blew in the night the clock stopped, and never came down. Frozen stiff, with snow on the sill. */
  frozencurtain(P) {
    const { B, w, d } = P, H = 3.05, zb = d / 2;
    // cloth: t 0 at the rod, 1 at the hem. Nine deep folds, pinched where they are gathered and opening as the wind had them, and a hem the frost has torn into tails
    const fold = u => Math.sin(u * TAU * 9 + 1.1 * Math.sin(u * 7)), tear = u => { const c = (m, r, k) => Math.max(0, 1 - Math.abs(u - m) / r) * k; return c(0.17, 0.05, 0.16) + c(0.36, 0.075, 0.34) + c(0.61, 0.045, 0.2) + c(0.82, 0.065, 0.29) + 0.022 * (1 + Math.sin(u * 83)); };
    const f = (u, t, out = 0) => { const x = (u - 0.5) * 2, puff = Math.sin(clamp(t * 1.05) * Math.PI * 0.62) ** 1.5 * (0.7 - 0.25 * x * x), deep = 0.05 + 0.055 * t; return [x * 0.5 * (1.7 - 0.25 * t) + 0.32 * t * t + 0.02 * t * Math.cos(u * TAU * 9), H - t * 2.35 + 0.62 * t * t * t * (1 - 0.4 * x), zb - 0.16 - puff * 1.1 - fold(u) * deep - out]; };
    const N = 54, M = 13, lit = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const u = i / N, t = (1 - j / M) * (1 - tear(u)), k = 0.5 + 0.5 * fold(u), ice = smooth((t - 0.45) / 0.5), hem = Math.abs(t - 0.8) < 0.045 || Math.abs(t - 0.06) < 0.05 ? 0.55 : 1, c = [0, 1, 2].map(q => mix([0.86, 0.62, 0.92][q], [1.25, 1.42, 1.85][q], ice) * mix(0.34, 1.12, k) * hem); lit.push(c); }
    let n = 0; B.surf('velvet', (u, v) => f(u, (1 - v) * (1 - tear(u))), N, M, { color: () => lit[n++] });
    for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const u = (i + 0.25) / 9 - 0.018 * Math.sin(i * 0.8), t = 0.14 + r * 0.115 + (i % 2) * 0.057, q = 0.02, l = 0.036; if (u < 0.03 || u > 0.97 || t > 0.72) continue; B.surf('velvet', (a, b) => { const A = a * 2 - 1, D = b * 2 - 1; return f(u + (A - D) * q * 0.5, t - (A + D) * l * 0.5, 0.012); }, 1, 1, { color: t > 0.6 ? [0.55, 0.62, 1.0] : [0.36, 0.2, 0.46] }); } // a sprig on the crest of every fold
    for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, p = f(u, 1 - tear(u)), L = P.rnd(0.06, 0.26) * (tear(u) > 0.1 ? 0.5 : 1); B.tube('glass', [[p[0], p[1] + 0.03, p[2], 0.016], [p[0], p[1] - L * 0.5, p[2], 0.009], [p[0], p[1] - L, p[2], 0.001]], 5, { color: ICE }); }
    B.surf('snow', (u, v) => [(0.5 - u) * 2.1 * (1 - 0.12 * v), 0.72 + 0.15 * Math.sin(v * Math.PI) * (0.6 + 0.4 * Math.sin(u * 9)) * (1 - 0.5 * v), zb - 0.02 - (1 - v) * 0.17], 14, 5, { color: [0.9, 0.95, 1.1] }); B.surf('snow', (u, v) => { const a = -u * TAU, r = v; return [Math.sin(a) * 1.05 * r + 0.1, 0.006 + 0.09 * Math.cos(r * Math.PI / 2) * (1 + 0.3 * Math.sin(a * 3)), Math.min(zb - 0.01, zb - 0.25 + Math.cos(a) * 0.42 * r)]; }, 20, 5, { color: [0.85, 0.92, 1.1] });
    for (let i = 0; i < 9; i++) { const x = -1 + i * 0.25 + P.rnd(-0.05, 0.05), L = P.rnd(0.08, 0.3); B.tube('glass', [[x, 0.72, zb - 0.17, 0.018], [x, 0.72 - L, zb - 0.17, 0.001]], 5, { color: ICE }); }
    P.update(S => { if (S.t - (P.last || 0) > 0.5) { P.last = S.t; const p = P.pos; S.emit(p[0] + Math.sin(S.t * 7) * 0.8, p[1] + 2.6, p[2] + 0.1, { vy: -0.35, vz: 0.25, vx: Math.sin(S.t * 3) * 0.1, life: 4, size: 0.03, grow: 0, alpha: 0.5, color: [0.8, 0.9, 1.1] }); } });
  },
};
