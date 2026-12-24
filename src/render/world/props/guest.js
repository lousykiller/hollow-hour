// The guest room. Made up for a doctor who never came; now it is where she puts whoever she has caught.
// Everything in here is too neat. She does the corners properly.
import { TAU, clamp, mix, smooth, watched, whenAway, write } from './grand_kit.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
const T = WORLD_TEXT.guest, mul = (c, k) => c.map(v => v * k);
const PAINT = [1.28, 1.22, 1.1], SHEET = [1.75, 1.7, 1.62], WOOL = [0.92, 0.47, 0.08], TICK = [0.98, 0.92, 0.8], WALNUT = [0.44, 0.25, 0.17], GAUZE = [1.12, 1.08, 0.98], GREEN = [0.09, 0.2, 0.15];

export default {
  /** A small iron bed from the nursery, blanket folded like an envelope. Bed i is made up while somebody plays in slot i; the smallest (4) always is. */
  guestcot(P) {
    const { B, w, d, h } = P, i = P.o.i, x = w / 2 - 0.03, z = d / 2 - 0.03, top = h - 0.02, small = i === 4;
    const hoop = (zz, H) => { const l = P.rnd(-0.05, 0.05), at = (px, t) => [px * (1 - 0.06 * t * t) + l * t * t, H * t, zz + Math.sign(zz) * 0.03 * t * t], arch = u => 0.72 + 0.28 * Math.sqrt(Math.max(0, 1 - u * u));
      for (const s of [-1, 1]) { B.tube('iron', [[...at(s * x, 0), 0.026], [...at(s * x, 0.35), 0.02], [...at(s * x, 0.74), 0.02]], 6, { color: PAINT }); B.pillow('iron', s * x, 0.02, zz, 0.07, 0.05, 0.07, { e: 1, nu: 6, nv: 4, color: PAINT }); }
      B.tube('iron', Array.from({ length: 11 }, (_, k) => { const u = k / 5 - 1; return [...at(u * x, arch(u)), 0.022]; }), 6, { color: PAINT });
      for (let k = -2; k <= 2; k++) B.tube('iron', [[...at(k * x / 2.6, 0.2 / H), 0.009], [...at(k * x / 2.6, arch(k / 2.6)), 0.009]], 4, { color: mul(PAINT, 0.9) }); };
    hoop(z, small ? 0.86 : 1.12); hoop(-z, small ? 0.44 : 0.56); for (const s of [-1, 1]) B.bevel('iron', s * x - 0.014, 0.14, -z, s * x + 0.014, 0.18, z, 0.005, { color: PAINT });
    B.bevel('linen', -x + 0.012, 0.16, -z + 0.03, x - 0.012, top, z - 0.03, 0.035, { color: p => mul(TICK, Math.sin(p[0] * 95) > 0.55 ? 0.6 : 1) }); // ticking: what shows on a bed nobody needs tonight
    // the blanket, squared off as if it had been cut from card: [from, to] along the bed, how sharp the edge falls, how deep
    const flap = 0.17, over = (b, m, z0, z1, y, color, o = {}) => b.surf(m, (u, v) => { const a = (u - 0.5) * 2, e = Math.max(0, Math.abs(a) - 0.72) / 0.28, zz = mix(z0, z1, v), wob = o.wob ? o.wob * Math.sin(a * 5 + v * 8) : 0; return [Math.sign(a) * (Math.min(1, Math.abs(a) / 0.72) * (x - 0.004) + 0.022 * smooth(e * 4)), y + wob - flap * e - (o.sag ? o.sag * Math.exp(-a * a * 5) * Math.exp(-(((v - 0.5) / 0.4) ** 2)) : 0), zz + wob * 2]; }, 14, o.nv || 4, { color });
    const stripe = p => Math.abs(p[2] + z * 0.52) < 0.035 || Math.abs(p[2] + z * 0.4) < 0.012 ? [1.5, 1.4, 1.2] : WOOL, pil = (b, c, dent) => b.pillow('linen', 0, top + 0.055, z - 0.2, w * 0.68, 0.12, 0.3, { e: 0.42, nu: 14, nv: 8, color: c, f: p => { const k = Math.exp(-((p[0] / 0.13) ** 2) - (((p[2] - z + 0.2) / 0.11) ** 2)); return [p[0], p[1] - (dent && p[1] > top + 0.05 ? k * 0.05 : 0), p[2]]; } });
    const corner = b => { for (const s of [-1, 1]) { b.surf('velvet', (u, v) => [s * (x + 0.026), top + 0.012 - (flap + 0.01) * v, -z + 0.03 + (s > 0 ? 1 - u : u) * 0.24 * (1 - v * 0.98)], 3, 3, { color: mul(WOOL, 1.25) }); } b.bevel('velvet', -x + 0.01, top - flap * 0.8, -z + 0.018, x - 0.01, top + 0.012, -z + 0.04, 0.008, { color: mul(WOOL, 0.9) }); }; // folded like the corner of an envelope
    const made = P.part('made', [0, 0, 0], b => { over(b, 'velvet', -z + 0.03, z - 0.56, top + 0.014, stripe); corner(b); over(b, 'linen', z - 0.6, z - 0.4, top + 0.024, SHEET, { nv: 2 }); pil(b, SHEET, false); });
    const used = P.part('used', [0, 0, 0], b => { over(b, 'linen', -0.1, z - 0.36, top + 0.005, mul(SHEET, 0.9), { wob: 0.004, sag: 0.03 }); over(b, 'velvet', -z + 0.03, -0.12, top + 0.016, stripe, { wob: 0.006 }); corner(b); b.surf('velvet', (u, v) => { const a = (u - 0.5) * 2, q = v * Math.PI; return [a * (x + 0.02), top + 0.02 + Math.sin(q) * (0.06 + 0.02 * Math.sin(a * 6)), -0.08 - 0.1 * Math.cos(q) + 0.09 * a]; }, 14, 7, { color: mul(WOOL, 1.2) }); pil(b, SHEET, true); }, { hidden: true });
    const bare = P.part('bare', [0, 0, 0], b => { for (let k = 0; k < 3; k++) b.bevel(k === 1 ? 'linen' : 'velvet', -0.2, top + k * 0.05, -z + 0.12, 0.2, top + 0.048 + k * 0.05, -z + 0.42, 0.018, { color: k === 1 ? SHEET : mul(WOOL, 0.9) }); }, { hidden: true });
    // small old boots, side by side, facing the way out
    const boots = P.part('boots', [small ? 0.1 : 0.2, 0, -z - (small ? 0.16 : 0.15)], b => { for (const s of [-1, 1]) { b.pillow('leather', s * 0.05, 0.034, -0.02, 0.075, 0.06, 0.18, { e: 0.7, nu: 9, nv: 5, color: [0.13, 0.055, 0.04] }); b.lathe('leather', s * 0.05, 0.04, 0.03, [[0.036, 0], [0.032, 0.06], [0.037, 0.1], [0.031, 0.1]], 9, { color: [0.16, 0.07, 0.05] }); b.lathe('soot', s * 0.05, 0.13, 0.03, [[0.031, 0], [0, 0.001]], 8); } });
    let warm = 0, last = ''; const taken = S => small || Object.values(S.players).some(p => p.st !== 'away' && (p.slot || 0) % 4 === i);
    P.update(S => { if (Object.values(S.players).some(p => p.st === 'waking' && (p.slot || 0) % 4 === i) && !small) warm = 1; const now = !taken(S) ? 'bare' : warm ? 'used' : 'made'; if (now === last) return; last = now; made.visible = now === 'made'; used.visible = now === 'used'; bare.visible = now === 'bare'; boots.visible = now !== 'bare'; });
    whenAway(P, 2.5, (n, S) => { if (!Object.values(S.players).some(p => p.st === 'waking')) warm = 0; }); // turn your back, and the bed has been made again
  },

  /** The good bed, dressed for a grown man, and never slept in. The owls on its posts have their eyes shut while you look. */
  doctorbed(P) {
    const { B, w, d } = P, x = w / 2 - 0.05, z = d / 2 - 0.06, top = 0.62, m = 'wood', c = WALNUT, H = 1.72;
    for (const s of [-1, 1]) {
      B.post(m, s * x, 0, H, z, 0.062, 'baluster', { color: c, seg: 10 }); B.post(m, s * x, 0, 0.92, -z, 0.056, 'baluster', { color: c, seg: 10 }); B.pillow('brass', s * x, 0.97, -z, 0.1, 0.1, 0.1, { e: 1, nu: 9, nv: 6, color: [0.75, 0.55, 0.3] });
      B.bevel(m, s * x - 0.025, 0.3, -z, s * x + 0.025, 0.46, z, 0.012, { color: mul(c, 0.9) });
    }
    // headboard: a tall crooked arch with a carved poppy, for sleep
    const arch = (y0, y1, k, lean = 0) => [[-x, y0], [x, y0], ...Array.from({ length: 15 }, (_, i) => { const t = 1 - i / 7; return [t * x + lean * (1 - t * t), y1 + k * (1 - Math.abs(t) ** 2.1)]; })];
    B.cut(m, arch(0.42, 1.18, 0.5, 0.05), z - 0.03, z + 0.02, { color: mul(c, 0.85) }); B.cut(m, arch(0.52, 1.1, 0.42, 0.05).map(([a, b]) => [a * 0.86 + 0.004, b]), z - 0.045, z - 0.03, { color: mul(c, 1.35) }); B.cut(m, arch(0.34, 0.62, 0.17), -z - 0.02, -z + 0.02, { color: mul(c, 0.9) });
    B.tube('brass', [[0.03, 0.86, z - 0.05, 0.012], [0.0, 1.05, z - 0.055, 0.012], [0.05, 1.22, z - 0.05, 0.01]], 5, { color: [0.7, 0.5, 0.28] }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; B.pillow('brass', 0.05 + Math.sin(a) * 0.075, 1.27 + Math.cos(a) * 0.075, z - 0.055, 0.085, 0.085, 0.025, { e: 1, nu: 7, nv: 4, color: [0.75, 0.5, 0.26] }); } B.pillow('soot', 0.05, 1.27, z - 0.065, 0.07, 0.07, 0.03, { e: 1, nu: 8, nv: 4 }); for (const s of [-1, 1]) B.pillow('brass', 0.01 + s * 0.09, 0.98, z - 0.052, 0.15, 0.045, 0.02, { e: 1, nu: 8, nv: 4, color: [0.62, 0.45, 0.25] });
    for (const s of [-1, 1]) P.part('owl' + s, [s * x, H, z], b => { b.pillow('wood', 0, 0.09, 0, 0.13, 0.2, 0.12, { e: 0.9, nu: 10, nv: 7, color: mul(c, 1.3) }); b.pillow('wood', 0, 0.21, -0.008, 0.125, 0.11, 0.12, { e: 0.9, nu: 10, nv: 6, color: mul(c, 1.5) }); for (const e of [-1, 1]) { b.tube('wood', [[e * 0.04, 0.24, 0, 0.018], [e * 0.062, 0.3, 0.006, 0.002]], 5, { color: mul(c, 1.3) }); b.pillow('brass', e * 0.03, 0.215, -0.062, 0.05, 0.05, 0.02, { e: 1, nu: 8, nv: 5, color: [0.6, 0.45, 0.26] }); b.tube('soot', [[e * 0.052, 0.214, -0.073, 0.003], [e * 0.03, 0.205, -0.076, 0.004], [e * 0.01, 0.214, -0.073, 0.003]], 4); } b.pillow('brass', 0, 0.19, -0.07, 0.016, 0.03, 0.02, { e: 0.8, nu: 5, nv: 4, color: [0.7, 0.5, 0.25] }); });
    const wide = [-1, 1].map(s => P.part('wake' + s, [s * x, H + 0.215, z - 0.071], b => { for (const e of [-1, 1]) { b.pillow('glowA', e * 0.03, 0, 0, 0.042, 0.042, 0.014, { e: 1, nu: 8, nv: 5, color: [0.85, 0.55, 0.16] }); b.pillow('soot', e * 0.03, 0, -0.007, 0.014, 0.028, 0.01, { e: 1, nu: 6, nv: 4 }); } }, { hidden: true }));
    // mattress, a blanket you could cut yourself on, a sheet turned down exactly one hand, two pillows without a dent
    B.bevel('linen', -x + 0.04, 0.36, -z + 0.04, x - 0.04, top, z - 0.04, 0.05, { color: TICK });
    B.surf('velvet', (u, v) => { const a = (u - 0.5) * 2, e = Math.max(0, Math.abs(a) - 0.72) / 0.28, zz = mix(-z + 0.035, z - 0.74, v); return [Math.sign(a) * (Math.min(1, Math.abs(a) / 0.72) * (x - 0.03) + 0.03 * smooth(e * 4)), top + 0.018 + 0.012 * Math.sin(a * 2 + 1) - 0.27 * e, zz]; }, 14, 6, { color: p => Math.abs(Math.abs(p[0]) - 0.36) < 0.02 ? [0.55, 0.42, 0.2] : GREEN });
    for (const s of [-1, 1]) B.surf('velvet', (u, v) => [s * (x + 0.005), top + 0.018 - 0.28 * v, -z + 0.035 + (s > 0 ? 1 - u : u) * 0.36 * (1 - v * 0.98)], 3, 3, { color: mul(GREEN, 1.5) });
    B.surf('linen', (u, v) => { const a = (u - 0.5) * 2, e = Math.max(0, Math.abs(a) - 0.72) / 0.28; return [Math.sign(a) * (Math.min(1, Math.abs(a) / 0.72) * (x - 0.03) + 0.036 * smooth(e * 4)), top + 0.034 + 0.012 * Math.sin(a * 2 + 1) - 0.27 * e, mix(z - 0.82, z - 0.56, v)]; }, 14, 2, { color: SHEET });
    for (const s of [-1, 1]) B.at({ x: s * 0.31, y: top + 0.1, z: z - 0.28, rx: -14 }, () => B.pillow('linen', 0, 0, 0, 0.58, 0.18, 0.38, { e: 0.42, nu: 13, nv: 7, color: SHEET }));
    B.quad('soot', [-x, 0.34, -z], [2 * x, 0, 0], [0, 0, 2 * z], { color: [0.5, 0.5, 0.5] });
    // a nightshirt nobody has worn, folded at the foot
    for (let k = 0; k < 3; k++) B.bevel('linen', -0.21 + k * 0.004, top + 0.03 + k * 0.022, -z + 0.16, 0.21 - k * 0.004, top + 0.05 + k * 0.022, -z + 0.5, 0.009, { color: mul(SHEET, 0.94 - k * 0.03) }); for (let k = 0; k < 3; k++) B.pillow('bone', 0, top + 0.098, -z + 0.24 + k * 0.08, 0.018, 0.008, 0.018, { e: 1, nu: 6, nv: 3, color: [0.6, 0.5, 0.4] });
    // the card on the pillow. In the morning it has gone
    const card = P.paint('gu_card', 176, 96, (g, W, Q) => { g.fillStyle = '#efe3c4'; g.fillRect(0, 0, W, Q); g.strokeStyle = '#2a3b33'; g.lineWidth = 3; g.strokeRect(6, 6, W - 12, Q - 12); write(g, T.doctor, W / 2, 41, 21, { align: 'center', width: 3.2, color: '#1d1512', lead: 1.45 }); });
    const tag = P.part('card', [0.31, top + 0.24, z - 0.36], b => b.at({ rx: 38, rz: -3 }, () => { b.bevel('parchment', -0.165, -0.09, 0, 0.165, 0.09, 0.006, 0.002, { color: [1.2, 1.1, 0.85] }); b.card('paint', card, 0, 0, -0.002, 0.32, 0.174); }));
    P.when(S => !!S.flags.morning, v => { tag.visible = !v; });
    whenAway(P, 3, (n, S) => { for (const [k, o] of wide.entries()) o.visible = !S.flags.morning && (n + k) % 3 !== 0; }); P.update(S => { if (wide[0].visible || wide[1].visible) if (S.dist < 2.4 && watched(S, P, 4, 0.75)) for (const o of wide) o.visible = false; }); // eyes open behind your back; come close and they were only carved
  },

  /** What hangs over the small beds: one length of gauze from one hook, gathered like a hood, with a sleeve let down to every pillow. */
  bedveil(P) {
    const { B, w, h, d } = P, back = d / 2, ends = [-1.68, -0.56, 0.56, 1.68];
    B.tube('iron', [[0, h - 0.28, back, 0.02], [0, h - 0.1, back - 0.24, 0.022], [0, h - 0.2, back - 0.52, 0.016]], 7, { color: [0.35, 0.33, 0.32] }); B.pillow('iron', 0, h - 0.28, back - 0.01, 0.12, 0.16, 0.05, { e: 0.8, nu: 8, nv: 5, color: [0.35, 0.33, 0.32] });
    const line = a => { const q = Math.abs(a); return q < 0.09 ? h - 0.62 - 0.1 * (q / 0.09) ** 2 : q < 0.2 ? mix(h - 0.72, h - 0.98, smooth((q - 0.09) / 0.11)) : h - 0.98 - 1.15 * ((q - 0.2) / 0.8) ** 0.8; }; // shoulders, then a long slope to the last bed
    const hem = X => { let y = 1.86; for (const e of ends) y = Math.min(y, mix(0.72, 1.86, smooth(Math.abs(X - e) / 0.34))); return Math.min(y, 1.86); };
    B.surf('velvet', (u, v) => { const a = (u - 0.5) * 2, X = -a * w / 2, t = line(a), e = Math.min(t - 0.05, hem(X)), k = smooth(v), y = mix(e, t, v), out = 0.1 + 0.3 * Math.exp(-((a / 0.34) ** 2)) * smooth((v - 0.15) / 0.85) + 0.1 * (1 - k), near = Math.min(...ends.map(q => Math.abs(X - q))), f = Math.sin(a * 58 + 2 * Math.sin(a * 7)) * mix(0.045, 0.02, k); return [X * mix(1, 0.985, k), y, back - out - f - (near < 0.3 ? 0.16 * (1 - near / 0.3) * (1 - k) : 0)]; }, 92, 12, { color: p => mul(GAUZE, (0.74 + 0.26 * Math.sin(p[0] * 27 + p[1] * 2)) * mix(0.72, 1, clamp((p[1] - 0.6) / 2))) });
    // the hood: bowed over the beds, with nothing in it. It sinks a little lower whenever nobody is looking
    const hood = P.part('hood', [0, h - 1.0, back - 0.3], b => { b.surf('velvet', (u, v) => { const a = (u - 0.5) * TAU * 0.8, t = v, r = 0.27 * Math.sqrt(Math.max(0, 1 - (Math.max(0, t - 0.42) / 0.58) ** 2)) * (1 + 0.05 * Math.sin(a * 7)); return [-Math.sin(a) * r * 1.02, -0.12 + t * 0.62, Math.cos(a) * r * 0.9 - 0.12 * t]; }, 26, 9, { color: p => mul(GAUZE, 0.8 + 0.2 * Math.sin(p[1] * 9 + p[0] * 20)) }); b.pillow('soot', 0, 0.13, -0.02, 0.38, 0.46, 0.3, { e: 1, nu: 12, nv: 8, color: [0.16, 0.16, 0.2] }); });
    // cuffs: each sleeve ends in long pleats, and you will count five
    for (const e of ends) for (let k = 0; k < 5; k++) { const s = (k - 2) / 2, L = [0.2, 0.31, 0.35, 0.31, 0.16][k]; B.tube('velvet', [[e + s * 0.1, 0.86, back - 0.33, 0.024], [e + s * 0.125, 0.82 - L * 0.5, back - 0.38, 0.019], [e + s * 0.115, 0.82 - L, back - 0.41 + 0.02 * Math.abs(s), 0.004]], 5, { color: mul(GAUZE, 0.92) }); }
    const pose = n => { hood.rotation.x = -(0.1 + 0.13 * (n % 4)); hood.rotation.z = 0.12 * Math.sin(n * 2.1); }; pose(0); whenAway(P, 3, n => pose(n));
  },

  /** Low on the wall by the smallest bed, once somebody has woken here. Pip has been tucked in by her too. */
  guestchalk(P) {
    const { w, h, d } = P, r = P.paint('gu_chalk', 256, 134, (g, W, Q) => { write(g, T.chalk, 8, 34, 24, { style: 'crayon', color: '#7a1f1c', width: 3.4, wobble: 1, lead: 1.5, seed: 11 }); g.strokeStyle = '#7a1f1c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(196, 96); g.lineTo(240, 96); g.lineTo(240, 124); g.lineTo(196, 124); g.closePath(); g.moveTo(196, 110); g.lineTo(222, 124); g.moveTo(196, 104); g.lineTo(232, 124); g.stroke(); });
    const mark = P.part('mark', [0, 0, 0], b => b.at({ y: h / 2, rz: 2 }, () => b.card('decal', r, 0, 0, d / 2 - 0.036, w, h)), { hidden: true });
    P.unseen(S => S.state.deaths > 0, v => { mark.visible = v; });
  },

  /** A washstand laid for the doctor: water for his hands, a towel, soap still in its paper. */
  washstand(P) {
    const { B, w, h, d } = P, y = h - 0.05, c = WALNUT; B.bevel('wood', -w / 2, y, -d / 2, w / 2, h, d / 2, 0.014, { color: mul(c, 1.3) }); B.legs('wood', w, d, 0, y, 0.026, 'baluster', { color: c }); B.bevel('wood', -w / 2 + 0.03, y - 0.13, -d / 2 + 0.03, w / 2 - 0.03, y, d / 2 - 0.03, 0.008, { color: c }); B.bevel('wood', -w / 2 + 0.03, 0.16, -d / 2 + 0.04, w / 2 - 0.03, 0.185, d / 2 - 0.04, 0.008, { color: c }); B.cut('wood', [[-w / 2, h], [w / 2, h], [w / 2, h + 0.12], [0.12, h + 0.2], [-0.12, h + 0.2], [-w / 2, h + 0.12]], d / 2 - 0.022, d / 2, { color: mul(c, 1.15) });
    B.lathe('porcelain', -0.12, h, -0.02, [[0.09, 0], [0.1, 0.012], [0.15, 0.06], [0.185, 0.1], [0.19, 0.105], [0.175, 0.1], [0.13, 0.05], [0, 0.035]], 20, { color: SHEET }); B.lathe('glass', -0.12, h + 0.075, -0.02, [[0.15, 0], [0, 0.0005]], 18, { color: [0.4, 0.5, 0.55] });
    B.lathe('porcelain', 0.2, h, 0.05, [[0.055, 0], [0.06, 0.01], [0.085, 0.07], [0.08, 0.14], [0.045, 0.2], [0.05, 0.245], [0.058, 0.26], [0.044, 0.255], [0.036, 0.2]], 16, { color: SHEET }); B.tube('porcelain', [[0.28, h + 0.1, 0.05, 0.012], [0.325, h + 0.16, 0.05, 0.012], [0.3, h + 0.23, 0.05, 0.012], [0.245, h + 0.235, 0.05, 0.01]], 6, { color: SHEET });
    B.bevel('parchment', 0.13, h, -0.17, 0.22, h + 0.035, -0.11, 0.006, { color: [0.85, 0.7, 0.45] }); B.tube('linen', [[0.175, h + 0.037, -0.172, 0.004], [0.175, h + 0.037, -0.108, 0.004]], 4, { color: [0.6, 0.12, 0.1] });
    B.bevel('linen', -0.2, y - 0.36, -d / 2 - 0.012, 0.2, y - 0.02, -d / 2 + 0.012, 0.008, { color: p => Math.abs(p[1] - y + 0.3) < 0.02 ? [0.55, 0.16, 0.13] : SHEET }); B.tube('brass', [[-w / 2 + 0.04, y - 0.02, -d / 2, 0.01], [w / 2 - 0.04, y - 0.02, -d / 2, 0.01]], 6);
  },
};
