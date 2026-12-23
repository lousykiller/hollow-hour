// By the front door: the guest book nobody signs out of, and the telephone that says not to.
import { write, specks } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { TAU, GOLD, WALNUT, MAHOG, mul, mix, clamp, looks, patch, book, stick, crooked } from './entry_kit.js';

const T = WORLD_TEXT.entry, BW = 416, BH = 256;
/** Both open pages. names: tonight's guests. gone: lines in the DEPARTED column. */
function pages(g, names, gone) {
  g.fillStyle = '#dcc79c'; g.fillRect(-3, -3, BW + 6, BH + 6); specks(g, BW, BH, 60, 'rgba(120,80,40,.16)', 1, 7, 5); specks(g, BW, BH, 90, 'rgba(80,50,20,.2)', 0.3, 1, 9);
  const q = g.createLinearGradient(0, 0, BW, 0); for (const [t, a] of [[0, 0.3], [0.05, 0], [0.42, 0], [0.5, 0.62], [0.58, 0], [0.95, 0], [1, 0.3]]) q.addColorStop(t, `rgba(64,34,14,${a})`); g.fillStyle = q; g.fillRect(-3, -3, BW + 6, BH + 6);
  for (const x of [16, 224]) { g.strokeStyle = 'rgba(150,40,30,.55)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, 27); g.lineTo(x + 176, 27); g.moveTo(x, 29.5); g.lineTo(x + 176, 29.5); g.stroke(); g.strokeStyle = 'rgba(60,80,110,.22)'; for (let y = 43; y < 246; y += 13.2) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 176, y); g.stroke(); } }
  write(g, T.arrived, 104, 21, 13, { align: 'center', width: 1.9, wobble: 0.2 }); write(g, T.departed, 312, 21, 13, { align: 'center', width: 1.9, wobble: 0.2 });
  T.guests.forEach(([y, who], i) => { const at = 41 + i * 13.2, f = 0.55 + i * 0.035; write(g, y, 18, at, 7, { alpha: f, width: 0.95, seed: 5 + i }); write(g, who, 47, at, 7.4, { alpha: f, width: 1, seed: 11 + i * 3, wobble: 0.3 + (i % 3) * 0.3 }); });
  const wet = (t, x, y, i) => { write(g, t, x + 0.7, y + 0.9, 10.5, { color: 'rgba(120,140,190,.55)', width: 2.1, seed: 31 + i * 7, wobble: 0.45 }); write(g, t, x, y, 10.5, { color: '#0a0c1c', width: 1.7, seed: 31 + i * 7, wobble: 0.45 }); };
  const s = 41 + T.guests.length * 13.2; [T.wren, ...names].slice(0, 5).forEach((n, i) => { wet(String(n).slice(0, 15), 47, s + 2 + i * 13.4, i); if (i) { g.fillStyle = '#0a0c1c'; g.fillRect(60 + i * 17, s + 3 + i * 13.4, 1.2, 5 + i * 2); } }); // the last names still run
  gone.slice(0, 11).forEach((n, i) => wet(n, 230, 43 + i * 19.8, i + 9));
}
/** A thin carved hand that holds the book open. */
const claw = (B, x, y, z, s) => { B.pillow('wood', x + s * 0.02, y, z, 0.05, 0.035, 0.085, { e: 0.7, nu: 6, nv: 4, color: MAHOG }); for (let i = 0; i < 4; i++) B.tube('wood', [[x, y + 0.005, z - 0.03 + i * 0.021, 0.0085], [x - s * 0.026, y + 0.03, z - 0.036 + i * 0.024, 0.009], [x - s * 0.075, y + 0.012, z - 0.044 + i * 0.027, 0.0035]], 4, { color: mul(MAHOG, 1.25) }); };
/** The guest book. A quill goes on writing in it until somebody comes near. */
function fo_guestbook(P) {
  const { B } = P, w = P.w, wood = { color: p => mul(MAHOG, 0.5 + 0.4 * Math.min(1, p[1])) }, thin = { color: [0.85, 0.76, 0.58] };
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a); B.tube('wood', [[c * 0.24, 0.012, s * 0.2, 0.012], [c * 0.22, 0.05, s * 0.18, 0.026], [c * 0.13, 0.2, s * 0.11, 0.024], [c * 0.02, 0.32, s * 0.02, 0.05]], 5, wood); }
  B.surf('wood', (u, v) => { const a = u * TAU, r = (0.05 + 0.03 * Math.cos(v * 9) + 0.03 * v) * (1 + 0.2 * Math.cos(a * 3 + v * 9)), k = Math.sin(v * Math.PI) * 0.05; return [k + Math.sin(a) * r, 0.24 + 0.78 * v, Math.cos(a) * r]; }, 12, 12, wood);
  const page = P.paint('guestbook', BW, BH, g => pages(g, [], []));
  B.at({ y: 1.1, rx: -20 }, () => {
    B.bevel('wood', -w / 2, -0.055, -0.21, w / 2, -0.01, 0.23, 0.012, { color: MAHOG }); B.bevel('wood', -w / 2, -0.02, -0.235, w / 2, 0.028, -0.2, 0.01, { color: mul(MAHOG, 1.2) }); B.bevel('leather', -0.292, -0.01, -0.195, 0.292, 0.004, 0.185, 0.005, { color: [0.24, 0.05, 0.05] });
    for (const s of [-1, 1]) { patch(B, 'parchment', [s * 0.278, 0.004, -0.186], [s * 0.278, 0.036, -0.186], [s * 0.278, 0.036, 0.176], [s * 0.278, 0.004, 0.176], [s, 0, 0], thin); patch(B, 'parchment', [0, 0.004, -0.186], [0, 0.014, -0.186], [s * 0.278, 0.036, -0.186], [s * 0.278, 0.004, -0.186], [0, 0, -1], thin); claw(B, s * 0.292, 0.012, -0.05, s); }
    B.surf('paint', (u, v) => { const k = Math.abs(u - 0.5) * 2; return [(0.5 - u) * 0.56, 0.036 - 0.022 * Math.exp(-k * 9) + 0.008 * Math.sin(k * Math.PI), -0.186 + v * 0.362]; }, 12, 1, { color: [1.15, 1.12, 1.05], uv: (u, v) => [page[0] + (page[2] - page[0]) * u, page[1] + (page[3] - page[1]) * v] }); // humped toward the spine; the reader stands on the -Z side
    B.tube('velvet', [[0, 0.022, 0.18, 0.006], [0.005, 0.02, -0.16, 0.006], [0.02, 0.03, -0.24, 0.007], [0.024, -0.1, -0.245, 0.008]], 3, { color: [0.5, 0.03, 0.04] });
  });
  B.at({ x: -0.235, y: 1.19, z: 0.2 }, () => { B.lathe('glass', 0, 0, 0, [[0.03, 0], [0.034, 0.02], [0.02, 0.04], [0.022, 0.05]], 8, { color: [0.6, 0.7, 1] }); B.lathe('soot', 0, 0.002, 0, [[0.027, 0], [0.028, 0.02], [0, 0.021]], 6); B.bevel('wood', -0.05, -0.07, -0.03, 0.05, 0, 0.03, 0.006, { color: MAHOG }); });
  B.bevel('wood', 0.19, 1.13, 0.17, 0.29, 1.19, 0.23, 0.006, { color: MAHOG }); stick(P, 0.24, 1.19, 0.2, 0.05, { wax: 0.13, lamp: 0.95, halo: 0.6 });
  const q = P.part('quill', [-0.235, 1.2, 0.2], b => { b.tube('bone', [[0, 0, 0, 0.001], [0.004, 0.05, 0, 0.0035], [0.03, 0.2, 0.01, 0.002]], 4, { color: [1, 0.93, 0.75] }); b.surf('velvet', (u, v) => { const t = 0.25 + 0.75 * v, W = 0.034 * Math.sin(Math.min(1, v * 1.25 + 0.06) * Math.PI * 0.92) * (1 + 0.25 * Math.sin(v * 40)); return [0.004 + 0.045 * t * t + (u - 0.5) * 2 * W, t * 0.3, 0.012 * t + Math.abs(u - 0.5) * 0.012]; }, 2, 9, { color: (p) => mix([0.95, 0.93, 0.88], [0.12, 0.13, 0.2], clamp((p[1] - 0.18) * 9)) }); });
  let away = 0; P.update(S => { away += ((S.near(3.6) ? 0 : 1) - away) * Math.min(1, S.dt * 2.2); const t = S.t * 1.3, e = away * away * (3 - 2 * away), x = 0.2 - (t % 4) / 4 * 0.16, z = -0.08 - 0.01 * Math.floor((t % 16) / 4), lift = t % 4 > 3.6 ? 0.03 : 0;
    q.position.set(-0.235 + (x + 0.235) * e, 1.2 + Math.sin(e * Math.PI) * 0.12 + (lift - 0.075 + Math.abs(Math.sin(t * 9)) * 0.006) * e, 0.2 + (z - 0.2) * e); q.rotation.set(0.35 * e, 0, -0.18 - 0.35 * e + Math.sin(t * 11) * 0.1 * e); });
  let last = ''; P.update(S => { const ps = S.state.players || {}, nm = p => p && (p.name || p.char || ''), names = Object.values(ps).map(nm).filter(Boolean).slice(0, 4), out = Object.keys(S.puz.book?.out || {}).map(id => nm(ps[id])).filter(Boolean), gone = [...Object.entries(T.gone).filter(([f]) => S.flags[f]).map(e => e[1]), ...out], k = names + '/' + gone; if (k !== last) { last = k; P.repaint('guestbook', g => pages(g, names, gone)); } });
}

/** Table with the candlestick telephone. The earpiece lifts and listens when it thinks it is alone; it shivers while a call is on. */
function phonetable(P) {
  const { B } = P, { w, h, d } = P, c = mul(WALNUT, 0.95), x = -0.05, z = 0.02, K = [0.09, 0.08, 0.09];
  B.bevel('wood', -w / 2, h - 0.035, -d / 2, w / 2, h, d / 2, 0.012, { color: mul(c, 1.15) }); B.bevel('wood', -w / 2 + 0.04, h - 0.15, -d / 2 + 0.03, w / 2 - 0.04, h - 0.035, d / 2 - 0.02, 0.008, { color: c }); B.pillow('brass', 0, h - 0.092, -d / 2 + 0.022, 0.025, 0.025, 0.025, { e: 1, nu: 5, nv: 3, color: GOLD });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.tube('wood', [[sx * (w / 2 - 0.05), h - 0.14, sz * (d / 2 - 0.05), 0.026], [sx * (w / 2 - 0.02), h * 0.62, sz * (d / 2 - 0.03), 0.02], [sx * (w / 2 - 0.09), h * 0.25, sz * (d / 2 - 0.08), 0.011], [sx * (w / 2 - 0.03), 0.012, sz * (d / 2 - 0.03), 0.02]], 5, { color: c });
  B.lathe('lacquer', x, h, z, [[0.075, 0], [0.078, 0.012], [0.06, 0.024], [0.02, 0.036], [0.012, 0.06], [0.011, 0.19], [0.022, 0.205], [0.02, 0.22]], 12, { color: K }); B.lathe('brass', x, h + 0.02, z, [[0.0615, 0], [0.056, 0.008]], 12, { color: GOLD });
  B.at({ x, y: h + 0.235, z, rx: 14, rz: 7 }, () => { B.pillow('lacquer', 0, 0, 0, 0.055, 0.055, 0.05, { e: 0.9, nu: 8, nv: 5, color: K }); B.at({ z: -0.02, rx: -90 }, () => { B.lathe('lacquer', 0, 0, 0, [[0.018, 0], [0.02, 0.02], [0.05, 0.072], [0.052, 0.078]], 12, { color: K }); B.lathe('brass', 0, 0.074, 0, [[0.052, 0], [0.048, 0.006], [0.03, -0.012], [0, -0.014]], 12, { color: mul(GOLD, 0.8) }); }); });
  B.tube('brass', [[x + 0.012, h + 0.18, z, 0.004], [x + 0.05, h + 0.185, z, 0.004], [x + 0.062, h + 0.198, z, 0.004]], 4, { color: GOLD });
  const ear = P.part('ear', [x + 0.062, h + 0.19, z], b => { b.lathe('lacquer', 0, -0.075, 0, [[0.036, 0], [0.034, 0.012], [0.015, 0.035], [0.012, 0.1], [0.018, 0.112], [0, 0.115]], 9, { color: K }); b.lathe('brass', 0, -0.08, 0, [[0, 0.002], [0.026, 0], [0.036, 0.006]], 9, { color: mul(GOLD, 0.7) }); });
  const cord = [0, 1, 2, 3].map(i => P.part('cord' + i, [0, 0, 0], b => b.tube('linen', [[0, 0, 0, 0.0035], [0, 1, 0, 0.0035]], 3, { color: [0.2, 0.12, 0.08] }))); // unit lengths, stretched into a hanging cord
  const pad = P.paint('phonepad', 64, 76, (g, W, H) => { g.fillStyle = '#e6d9b4'; g.fillRect(-3, -3, W + 6, H + 6); write(g, T.phone, W / 2, 18, 11, { align: 'center', color: '#5a1614', width: 1.6 }); });
  B.at({ x: 0.17, y: h + 0.012, z: -0.06, ry: 190 }, () => { B.bevel('parchment', -0.05, -0.012, -0.06, 0.05, 0, 0.06, 0.003); B.flatCard('paint', pad, 0, 0.0015, 0, 0.1, 0.12); B.tube('wood', [[0.035, 0.007, -0.04, 0.004], [0.05, 0.007, 0.05, 0.004]], 5, { color: [0.3, 0.06, 0.05] }); });
  book(B, 0.13, h, 0.12, 0.17, 0.035, 0.12, [0.1, 0.16, 0.14], 12);
  let up = 0; const A = [x, h + 0.01, z + 0.07]; P.update(S => { const busy = S.puz.phone?.busy, p = S.near(6), alone = !p || (S.dist > 2.2 && !looks(p, P.pos[0], P.pos[2], 0.75)); up += ((alone || busy ? 1 : 0) - up) * Math.min(1, S.dt * (alone ? 0.9 : 9)); const e = up * up * (3 - 2 * up), ring = busy && !S.reduceFlash && S.t % 2 < 1 ? Math.sin(S.t * 34) * 0.05 : 0;
    ear.position.set(x + 0.062 + 0.09 * e, h + 0.19 + 0.17 * e + Math.sin(S.t * 1.1) * 0.012 * e, z - 0.03 * e); ear.rotation.set(-0.5 * e, 0, 1.15 * e + Math.sin(S.t * 0.8) * 0.12 * e + ring);
    const E = [ear.position.x - 0.03 * e, ear.position.y + 0.035 - 0.015 * e, ear.position.z], f = t => [A[0] + (E[0] - A[0]) * t + 0.05 * Math.sin(t * Math.PI) * (1 - e), A[1] + (E[1] - A[1]) * t - Math.sin(t * Math.PI) * 0.05 * t * (1 + e), A[2] + (E[2] - A[2]) * t + 0.03 * Math.sin(t * Math.PI)];
    cord.forEach((n, i) => { const a = f(i / 4), b = f((i + 1) / 4), D = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...D) || 0.001; n.position.set(...a); n.scale.set(1, L, 1); n.rotation.order = 'ZXY'; n.rotation.x = Math.asin(clamp(D[2] / L, -1, 1)); n.rotation.z = Math.atan2(-D[0], D[1]); }); });
}
export default { fo_guestbook, phonetable: crooked(phonetable, { top: 0, foot: 0, lean: 0, wob: 0.008 }) };
