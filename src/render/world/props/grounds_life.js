// Loose things and small lives in the grounds: tracks, keepsakes, the person at the window, the car in the morning.
import { TAU, clamp, mix, ease, rng, lump, inWorld, gaze, closest, drift, live } from './grounds_kit.js';
import { write, specks } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { ANCHORS } from '../../../shared/anchors.js';
const W = WORLD_TEXT.grounds;
export const print = (P, tall) => P.paint(tall ? 'gr_print_tall' : 'gr_print', 32, tall ? 80 : 52, (g, X, Y) => { g.fillStyle = 'rgba(26,42,88,.8)'; g.beginPath(); if (tall) { g.ellipse(X / 2, 24, 7, 22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X / 2, 68, 4, 6, 0, 0, 7); } else { g.ellipse(X / 2, 18, 11, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X / 2, 42, 8, 8, 0, 0, 7); } g.fill(); if (!tall) { g.strokeStyle = 'rgba(180,200,245,.6)'; g.lineWidth = 2; for (let y = 8; y < 46; y += 6) { g.beginPath(); g.moveTo(7, y); g.lineTo(X - 7, y); g.stroke(); } } });

export default {
  /** Tracks in the drive. Four small sets go in. One tall narrow set comes out, and stops at the gate, every time. */
  yd_prints(P) {
    const kid = print(P), tall = print(P, 1), R = rng(77);
    inWorld(P, B => {
      const step = (r, x, z, a, w, d) => B.at({ x, y: 0.004, z, ry: a }, () => B.flatCard('decal', r, 0, 0, 0, w, d));
      for (let k = 0; k < 4; k++) { const x0 = [-1.25, -0.42, 0.5, 1.3][k], len = 0.5 + k * 0.03, sc = [1, 0.94, 1.02, 0.9][k]; for (let i = 0, z = 39.4 - k * 0.2; z > 19.7; i++, z -= len * R(0.9, 1.1)) { if (Math.abs(z - 31) < 0.55) continue; const x = x0 + 0.22 * Math.sin(z * 0.5 + k * 2) * (1 - k * 0.1); step(kid, x + (i & 1 ? 0.1 : -0.1), z, R(-9, 9) + (i & 1 ? -7 : 7), 0.135 * sc, 0.25 * sc); } }
      for (let k = 0; k < 3; k++) { const x0 = [2.35, -2.3, 3.1][k]; let i = 0, z = 19.9 + k * 0.4; for (; z < 35.2; i++, z += 1.12) { if (Math.abs(z - 31) > 0.7) step(tall, x0 + 0.12 * Math.sin(z * 0.3 + k) + (i & 1 ? 0.08 : -0.08), z, 180 + (i & 1 ? 3 : -3), 0.13, 0.36); } for (const s of [-1, 1]) step(tall, x0 + 0.12 * Math.sin(35 * 0.3 + k) + s * 0.075, 35.55, 180 + s * 2, 0.13, 0.36); }
    });
    P.update(S => { live.S = S; });
  },

  /** The front gates: two too-tall leaves that burst open long ago. flags.gate_shut slams them. Donna's note hangs on the bars. */
  yd_gate(P) {
    const n = P.paint('gr_gate_note', 112, 96, (g, X, Y) => { g.fillStyle = '#e9e2cf'; g.fillRect(4, 6, X - 8, Y - 12); g.fillStyle = 'rgba(190,170,110,.75)'; g.fillRect(0, 0, 30, 14); g.fillRect(X - 30, 0, 30, 14); g.fillStyle = 'rgba(214,205,170,.8)'; g.fillRect(8, 4, 26, 11); g.fillRect(X - 34, 5, 26, 11); write(g, W.gate_note, X / 2, 36, 13, { color: '#22386e', align: 'center', width: 2 }); });
    const iron = { color: [0.75, 0.78, 0.98] }, L = 5.62, A = 1.4, at = ANCHORS.ge_gate_note || { x: -1.4, y: 0, z: 36, h: 1.45 }, leaves = [];
    inWorld(P, () => { for (const sg of [-1, 1]) {
      const bow = (q, y) => (sg > 0 ? 0.8 : 0.4) * Math.exp(-((q - 3.7) ** 2) * 0.5 - (y - 1.5) ** 2 * 0.7), gp = (q, y) => [-sg * (q + 0.05 * Math.sin(y * 2.1 + q * 3)), y - (sg > 0 ? 0.02 : 0.008) * q, bow(q, y)], top = q => 2.7 + 1.5 * (q / L) ** 1.6;
      leaves.push([sg, P.part('leaf' + sg, [sg * 5.7, 0, 36], b => {
        for (let q = 0.08, i = 0; q <= L; q += 0.277, i++) { const h = top(q) + 0.14 * Math.sin(i * 2.4 + sg), snap = sg > 0 && (i === 12 || i === 13), end = snap ? 1.05 + (i - 12) * 0.12 : h; b.tube('iron', [0.12, 0.8, 1.5, 2.2, 2.9, h].filter((y, k, l) => y < end - 0.1 || y === end || (k === l.length - 1 && !snap)).concat(snap ? [end] : []).map(y => [...gp(q, y), 0.025]), 4, iron); if (!snap) { const [x, y, z] = gp(q, h), l = i % 3 === 1 ? 0.55 : 0.3; b.tube('iron', [[x, y, z, 0.024], [x, y + 0.07, z, 0.055], [x + 0.03 * Math.sin(i * 3), y + l, z, 0.001]], 4, iron); } }
        for (const f of [() => 0.3, () => 1.25, q => top(q) - 0.45]) b.tube('iron', Array.from({ length: 12 }, (_, i) => { const q = i * L / 11; return [...gp(q, f(q)), 0.036]; }), 5, iron); for (const q of [0.03, L - 0.03]) b.tube('iron', [0.05, 1.2, 2.3, top(q) + 0.1].map(y => [...gp(q, y), 0.05]), 6, iron);
        for (const [q0, y0, r0] of [[1.3, 0.78, 0.36], [2.9, 0.78, 0.36], [4.5, 0.78, 0.36], [1.5, 1.95, 0.45], [4.3, 2.5, 0.6]]) for (const m of [-1, 1]) b.tube('iron', Array.from({ length: 12 }, (_, i) => { const t = i * 0.6, r = r0 * (1 - i * 0.075); return [...gp(q0 + m * (r0 * 0.95 - Math.cos(t) * r), y0 + Math.sin(t) * r), 0.016]; }), 4, iron);
        if (sg < 0) { const q = at.x + 5.7, y = at.y + (at.h || 1.45); b.at({ x: q, y, z: 0.05, rz: -5 }, () => { for (const f of [true, false]) b.card('paint', n, 0, 0, f ? 0.03 : -0.045, 0.42, 0.36, { flip: f, color: [1.5, 1.45, 1.35] }); for (let i = 1; i < 4; i++) b.card('paint', n, i * 0.02 - 0.03, -0.012 * i, 0.004 - i * 0.001, 0.36, 0.3, { flip: true, color: [0.5, 0.42, 0.3] }); }); }
      })]); } });
    let k = null, v = 0, hit = 9; // k: 0 open, 1 shut
    P.update(S => {
      const to = S.flags.gate_shut ? 1 : 0; if (k === null || S.snap) { k = to; v = 0; hit = 9; } hit += S.dt;
      if (k !== to) { v += S.dt * (to ? 9 : 1.6); k += (to ? v : -v) * S.dt; if (to ? k >= 1 : k <= 0) { if (to) { hit = 0; for (let i = 0; i < 26; i++) S.emit(-5.5 + i * 0.44, 0.4 + 2.6 * Math.random(), 36, { vy: -0.5, vx: Math.random() - 0.5, vz: 0.6 * (Math.random() - 0.5), life: 1.6, size: 0.1, grow: 0.1, alpha: 0.4 }); } k = to; v = 0; } }
      const shake = hit < 0.9 ? 0.03 * Math.sin(hit * 46) * (1 - hit / 0.9) ** 2 : 0, wind = 0.012 * Math.sin(S.t * 0.8) * (0.4 + (S.shared?.uGust?.value || 0)) * (1 - k); for (const [sg, m] of leaves) m.rotation.y = -sg * (A * (1 - k) + wind * (sg > 0 ? 1 : 0.6)) + shake * sg;
    });
    let puff = 0; P.update(S => { if (S.flags.morning || (puff -= S.dt) > 0) return; puff = 0.35; S.emit(1.7 + 0.2 * Math.sin(S.t * 3), 1.42, 41.5 + 0.4 * Math.sin(S.t * 5), { vy: 0.5, vx: 0.15, life: 2.2, size: 0.12, grow: 0.3, alpha: 0.16 }); }); // the van's engine still ticks
  },

  /** Upstairs: somebody holds the curtain back to watch you come. Look straight at them and it drops. And the light in the attic. */
  yd_watcher(P) {
    const X = 4.2, Y = 6, Z = 16.18, w = 1.35, h = 2.7, F = 0.052; let seen = 0, shut = 0, away = 0;
    inWorld(P, () => {
      P.part('figure', [X, Y, Z + F], b => { const dark = [0.05, 0.02, 0.012]; b.cut('glowA', [[-0.25, 0], [0.24, 0], [0.2, 0.75], [0.16, 1.05], [0.06, 1.16], [0.05, 1.24], [0.1, 1.32], [0.105, 1.48], [0.05, 1.6], [-0.05, 1.6], [-0.1, 1.48], [-0.1, 1.32], [-0.05, 1.24], [-0.06, 1.16], [-0.17, 1.05], [-0.2, 0.75]], 0, 0.004, { color: dark, sides: false, back: false }); for (const x of [-0.035, 0.035]) b.box('glowA', x - 0.012, 1.44, 0.006, x + 0.012, 1.455, 0.007, { color: [1.1, 0.7, 0.35] }); });
      P.part('hand', [X - 0.36, Y + 0.95, Z + F + 0.017], b => { b.pillow('glowA', 0, 0, 0, 0.09, 0.1, 0.01, { e: 0.9, nu: 8, nv: 5, color: [0.55, 0.42, 0.34] }); for (let i = 0; i < 4; i++) b.tube('glowA', [[-0.01, 0.04 - i * 0.024, 0, 0.011], [-0.1, 0.05 - i * 0.03, 0.003, 0.009]], 4, { color: [0.6, 0.46, 0.36] }); });
      const drape = (name, s) => P.part(name, [X + s * w / 2, Y, Z + F + 0.006], b => b.surf('glowA', (u, v) => { const x = -s * (s < 0 ? u : 1 - u) * w * 0.5, top = Math.min(h, h - w / 2 + Math.sqrt(Math.max(0, (w / 2) ** 2 - (w / 2 - Math.abs(x)) ** 2))); return [x, 0.05 + (top - 0.05) * v, 0.006 * Math.sin(u * 28)]; }, 18, 6, { color: p => { const k = 0.55 + 0.45 * Math.sin(p[0] * 40) + 0.2 * p[1]; return [0.42 * k, 0.09 * k, 0.05 * k]; } }));
      drape('left', -1); drape('right', 1);
      P.part('attic', [0, 12.4, Z + 0.06], b => { b.surf('glowA', (u, v) => [Math.cos(u * TAU) * 0.6 * v, Math.sin(u * TAU) * 0.6 * v, 0.004], 20, 2, { color: p => { const k = 1.3 - Math.hypot(p[0], p[1]) * 0.9; return [1.7 * k, 0.95 * k, 0.38 * k]; } }); });
    });
    const { figure, hand, left, right, attic } = P.parts; let end = 0;
    P.when(S => !!S.flags.morning, m => { for (const n of [left, right]) m ? n.tint(0.35, 0.8, 1.7) : n.tint(1, 1, 1); });
    P.update(S => {
      const g = gaze(S, X, Y + 1.3, Z), d = Math.hypot(S.me.x - X, S.me.z - Z); seen = g > 0.93 && d < 27 ? seen + S.dt : 0; away = g < 0.8 ? away + S.dt : 0;
      if (seen > 0.7) shut = 1; else if (away > 16) shut = 0; if (S.flags.morning) shut = 1; if (S.cine) shut = seen = 0; // a cutscene stands its own figure here
     
      const k = S.snap ? shut : clamp((left.k ?? 0) + (shut ? S.dt * 2.6 : -S.dt * 0.5)); left.k = k; const e = ease(k); left.scale.x = mix(0.34, 1.03, e); right.scale.x = mix(0.5, 1.03, e); figure.visible = hand.visible = k < 0.75 && !S.cine; hand.position.x = X - 0.36 + e * 0.2; figure.rotation.y = 0; left.rotation.z = 0.03 * Math.sin(S.t * 5) * e * (1 - Math.min(1, away));
      end = S.flags.ending ? end + S.dt : 0; const on = S.flags.power_on && !(S.flags.ending === 'morning' && end > 9) && !(S.flags.gerald_found && S.flags.morning); attic.visible = on; if (on) S.glow(0, 12.4, Z + 0.3, 2, 0.24, 0.13, 0.05);
    });
  },

  /** Morning, and Gerald is coming home: Donna's car waits outside the gate with its lights on and a flask on the bonnet. */
  yd_donna(P) {
    inWorld(P, () => P.part('car', [-2.3, 0, 46.6], b => b.at({ ry: -8 }, () => {
      const L = 4.0, paint = [0.55, 0.13, 0.16], roofY = z => { const t = (z + L / 2) / L; return t < 0.16 ? 0.66 + t * 1.4 : t < 0.38 ? 0.884 + (t - 0.16) * 2.7 : t < 0.74 ? 1.478 + 0.05 * Math.sin((t - 0.38) / 0.36 * Math.PI) : 1.478 - (t - 0.74) * 1.7; };
      b.surf('lacquer', (u, v) => { const z = v * L - L / 2, end = Math.min(1, (L / 2 - Math.abs(z)) * 5 + 0.45), y1 = roofY(z), a = u * Math.PI, hw = 0.88 * Math.sqrt(end) * (0.72 + 0.28 * Math.min(1, Math.sin(a) < 0.62 ? 1 : 1 - (Math.sin(a) - 0.62) * 1.7)); const c = Math.cos(a), yy = 0.26 + (y1 - 0.26) * Math.min(1, Math.sin(a) * 1.08) ** 0.8; return [Math.sign(c) * Math.abs(c) ** 0.42 * hw, yy, z]; }, 22, 26, { color: p => { const t = (p[2] + L / 2) / L, y1 = roofY(p[2]), glass = t > 0.2 && t < 0.9 && p[1] > 0.93 && p[1] < y1 - 0.06; return glass ? [0.05, 0.09, 0.14] : paint; } });
      for (const s of [-1, 1]) for (const z of [-1.24, 1.26]) { b.tube('soot', [[s * 0.7, 0.33, z, 0.33], [s * 0.9, 0.33, z, 0.33]], 16, { color: [0.5, 0.5, 0.55] }); b.at({ x: s * 0.905, y: 0.33, z, rz: -s * 90 }, () => { b.lathe('soot', 0, 0, 0, [[0.33, -0.004], [0, 0]], 16, { color: [0.4, 0.4, 0.45] }); b.lathe('brass', 0, 0.002, 0, [[0.22, 0], [0.05, 0.02], [0, 0.02]], 5, { color: [1, 1.05, 1.15] }); }); }
      b.surf('glowA', (u, v) => { const x = (u - 0.5) * 1.36; return [x, 0.74 + 0.03 * v - 0.05 * (x * x), -L / 2 - 0.005 + 0.2 * Math.abs(x) ** 3]; }, 14, 1, { color: p => Math.abs(p[0]) > 0.42 ? [4, 4.2, 4.6] : [1.2, 1.3, 1.5] });
      for (const x of [-0.56, 0.56]) b.pillow('glowA', x, 0.66, -L / 2 + 0.05, 0.24, 0.11, 0.1, { e: 0.8, color: [4.5, 4.4, 4.2] });
      const plate = P.paint('gr_plate', 88, 26, (g, X, Y) => { g.fillStyle = '#f3f2ea'; g.fillRect(0, 0, X, Y); write(g, W.donna_plate, X / 2, 20, 14, { color: '#1c2b52', align: 'center', wobble: 0, width: 2.6 }); }); b.card('paint', plate, 0, 0.44, -L / 2 - 0.02, 0.46, 0.13);
      b.lathe('copper', 0.3, 0.98, -1.3, [[0.045, 0], [0.047, 0.2], [0.03, 0.24]], 10, { color: [0.4, 0.75, 0.55] }); b.lathe('porcelain', 0.3, 1.21, -1.3, [[0.036, 0], [0.036, 0.05], [0, 0.055]], 10, { color: [0.9, 0.85, 0.75] }); b.lathe('porcelain', 0.5, 0.98, -1.26, [[0.03, 0], [0.04, 0.06], [0.034, 0.05], [0, 0.045]], 10, { color: [0.9, 0.35, 0.3] });
    }), { hidden: true }));
    const m = P.parts.car; let puff = 0;
    P.when(S => !!(S.flags.morning && S.flags.gerald_found), v => { m.visible = v; });
    P.update(S => { if (!m.visible) return; for (const x of [-2.95, -1.75]) { S.glow(x, 0.7, 44.45, 1.2, 0.4, 0.39, 0.34); } S.hint(-2.4, 0.9, 43.4, 0xfff0d8, 3, 8); if ((puff -= S.dt) < 0) { puff = 0.5; S.emit(-1.75, 1.05, 45.4, { vy: 0.22, life: 1.6, size: 0.05, grow: 0.12, alpha: 0.2 }); } });
  },
};
