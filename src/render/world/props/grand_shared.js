// Shared pieces the grand wing owns and other rooms borrow: dust sheets, wall clocks, lecterns, reading tables, the coat check, balloons, cobwebs.
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { TAU, clamp, mix, smooth, write, specks, watched, whenAway, facing, draped, openBook, pile, paper, frame, BOOKS } from './grand_kit.js';
const T = WORLD_TEXT.grand, SHEET = [0.62, 0.63, 0.68];

/** Roman dial, used by every hanging clock. */
export const dial = P => P.paint('g_dial', 160, 160, (g, W) => {
  const c = W / 2, r = g.createRadialGradient(c, c, 8, c, c, c); r.addColorStop(0, '#efe3c4'); r.addColorStop(0.75, '#d9c496'); r.addColorStop(1, '#8f7345'); g.fillStyle = r; g.beginPath(); g.arc(c, c, c - 1, 0, 7); g.fill();
  specks(g, W, W, 30, 'rgba(90,50,20,.16)', 1, 7, 21); g.strokeStyle = '#2a1a10'; g.lineWidth = 2; for (const q of [0.95, 0.88]) { g.beginPath(); g.arc(c, c, c * q, 0, 7); g.stroke(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = i % 5 ? 1 : 3; g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.88, c + Math.sin(a) * c * 0.88); g.lineTo(c + Math.cos(a) * c * 0.95, c + Math.sin(a) * c * 0.95); g.stroke(); }
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { g.save(); g.translate(c, c); g.rotate(i * TAU / 12); write(g, n, 0, -c * 0.62, 17, { align: 'center', wobble: 0.1, width: 2.5, color: '#23150d' }); g.restore(); });
});
export const CLOCK_ID = /^ga_clock_(\d)$/;

export default {
  /** Something under a dust sheet that stands too much like a person. o.like: tall child reach bow chair. Moves only while nobody looks. */
  sheeted(P) {
    const like = P.o.like || P.pick(['tall', 'bow', 'tall']), H = P.h, ph = P.rnd(0, 6), c = p => { const k = mix(0.72, 1.04, clamp(p[1] / 0.5)) * (1 - 0.12 * Math.max(0, Math.sin(p[0] * 22 + p[1] * 3))); return SHEET.map((q, i) => q * k * (i === 2 && p[1] > 0.4 ? 1.02 : 1)); };
    P.B.surf('decal', (u, v) => [(u - 0.5) * 1.3, 0.013, (0.5 - v) * 1.3], 1, 1, { uv: dustUv(P), color: [0.8, 0.8, 0.8] });
    const body = P.part('body', [0, 0, 0], b => {
      if (like === 'chair') { // this one really is a chair. Probably.
        const e = (v, a, b, w) => smooth((v - a) / w) * smooth((b - v) / w); b.cloth('linen', -0.37, -0.36, 0.37, 0.39, (x, z) => { const f = Math.sin(x * 26 + ph) * Math.sin(z * 24 + ph), s = e(x, -0.34, 0.34, 0.07), seat = e(z, -0.34, 0.34, 0.07) * s * (0.44 + 0.02 * Math.cos(x * 9)), arm = e(Math.abs(x), 0.2, 0.34, 0.05) * e(z, -0.27, 0.3, 0.06) * 0.62, back = e(z, 0.08, 0.36, 0.09) * s * (H - 0.09 * (x / 0.3) ** 2 - 0.015 * f); return Math.max(0.006 + 0.012 * Math.max(0, f), seat, arm, back); }, { nu: 24, nv: 24, color: c });
      } else draped(b, 'linen', H, { phase: ph, color: c, tilt: { bow: 0.1, reach: -0.03, child: 0.05 }[like] ?? 0.03, bow: { bow: 0.17, reach: 0.02, child: 0.03 }[like] ?? 0.05, head: like === 'child' ? 0.165 : 0.125, shoulder: like === 'child' ? 0.27 : 0.28 });
      if (like === 'reach') b.surf('linen', (u, v) => { const q = (u - 0.5) * 2, s = Math.sign(q), k = Math.abs(q), al = v * 1.15, over = Math.max(0, al - 1), R = 0.062 - 0.012 * v, th = Math.min(k / 0.4, 1) * Math.PI / 2, down = Math.max(0, k - 0.4) * (0.62 + 0.1 * Math.sin(v * 9 + s)) * (1 - 0.25 * v); return [0.15 - 0.06 * v + s * Math.sin(th) * (R + 0.02 * k * Math.sin(v * 14)), H * 0.735 - 0.03 * v + Math.cos(th) * R - R - down - over * 0.7, -0.02 - Math.min(al, 1) * 0.42 - (over ? 0.012 : 0)]; }, 14, 12, { color: SHEET.map(q => q * 0.95) }); // one arm, held out under the cloth
      if (like === 'tall') for (const s of [-1, 1]) b.pillow('leather', s * 0.085, 0.035, -0.34, 0.09, 0.07, 0.2, { color: [0.05, 0.035, 0.035], nu: 8, nv: 5 }); // shoe tips
    });
    let ry = 0, x = 0, z = 0; if (P.o.still) return;
    if (like !== 'chair') P.update(S => { const b = 1 + 0.006 * Math.sin(S.t * 1.7 + ph); body.scale.z = S.dist < 1.6 ? 1 : b; }); // they hold their breath when you are close
    whenAway(P, 1.4, (n, S) => { const m = S.near(11); if (!m) return; const want = facing(P, m); if (like === 'chair') { if (n % 4 === 0) ry = clamp(ry + 0.12, -0.3, 0.3); } else { ry += clamp(Math.atan2(Math.sin(want - ry), Math.cos(want - ry)), -0.5, 0.5); z = clamp(z - Math.cos(ry) * 0.035, -0.12, 0.04); x = clamp(x - Math.sin(ry) * 0.035, -0.08, 0.08); } body.rotation.y = ry; body.position.set(x, 0, z); });
  },

  /** Drop-case wall clock. The gallery's four follow the puzzle; every other one is stopped at 3:07. */
  wallclock(P) {
    const { B, w, h, d } = P, zb = d / 2, R = w * 0.4, cy = h - w / 2, wood = [0.75, 0.55, 0.42], m = CLOCK_ID.exec(P.id), oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * TAU / 8; return [Math.sin(a) * r, cy + Math.cos(a) * r]; });
    B.cut('wood', oct(w * 0.54), zb - 0.05, zb, { color: wood, back: false }); B.cut('wood', oct(w * 0.47), zb - 0.075, zb - 0.05, { color: [1, 0.76, 0.56], back: false });
    B.bevel('wood', -w * 0.24, 0.06, zb - 0.07, w * 0.24, cy - w * 0.4, zb, 0.01, { color: wood }); B.cut('wood', [[-w * 0.24, 0.07], [w * 0.24, 0.07], [w * 0.13, -0.02], [0, -0.05], [-w * 0.13, -0.02]], zb - 0.06, zb, { color: wood, back: false });
    B.quad('soot', [w * 0.17, 0.11, zb - 0.0715], [-w * 0.34, 0, 0], [0, cy - w * 0.4 - 0.15, 0], { color: [0.25, 0.2, 0.2] }); frame(B, 'brass', 0, (0.11 + cy - w * 0.4 - 0.04) / 2, zb - 0.07, w * 0.34, cy - w * 0.4 - 0.15, 0.015, 0.012, { prof: 'thin' });
    B.card('paint', dial(P), 0, cy, zb - 0.078, R * 2, R * 2); B.tube('brass', Array.from({ length: 21 }, (_, i) => { const a = i / 20 * TAU; return [Math.sin(a) * R, cy + Math.cos(a) * R, zb - 0.08, 0.016]; }), 5);
    for (const k of [-1, 1]) B.cut('wood', [[k * w * 0.2, cy + w * 0.5], [k * w * 0.45, cy + w * 0.28], [k * w * 0.6, cy + w * 0.36], [k * w * 0.7, cy + w * 0.62], [k * w * 0.5, cy + w * 0.5]], zb - 0.045, zb - 0.01, { color: wood }); // ears, so that it is always listening
    const hand = (len, wd) => b => { b.cut('iron', [[-wd * 0.4, -0.05], [wd * 0.4, -0.05], [wd * 0.35, len * 0.5], [wd, len * 0.68], [0, len], [-wd, len * 0.68], [-wd * 0.35, len * 0.5]], -0.004, 0, { color: [0.35, 0.28, 0.3], sides: false }); };
    const hr = P.part('hour', [0, cy, zb - 0.092], hand(R * 0.58, 0.022)), mn = P.part('min', [0, cy, zb - 0.1], hand(R * 0.84, 0.014)); B.lathe('brass', 0, cy, zb - 0.1, [[0.018, 0], [0, 0.001]], 6);
    const bob = P.part('bob', [0, cy - w * 0.3, zb - 0.076], b => { b.tube('brass', [[0, 0, 0, 0.004], [0, -0.2, 0, 0.004]], 4); b.pillow('brass', 0, -0.22, 0, 0.09, 0.09, 0.014, { e: 1, nu: 10, nv: 6 }); });
    const a = (H, M) => [(H % 12 + M / 60) / 12 * TAU, M / 60 * TAU]; let ha, ma, spin = 0; // seen from the front, clockwise is +z rotation
    [ha, ma] = a(3, 7); hr.rotation.z = ha; mn.rotation.z = ma; if (!m) { P.update(S => { bob.rotation.z = 0.05 * Math.sin(S.t * 0.7) * (S.dist < 2 ? 0 : 1); }); return; }
    const i = +m[1] - 1;
    P.when(S => (S.puz.gallery?.h[i] ?? 3) + (S.flags.gallery_done ? 100 : 0), (v, now) => { const done = v > 99, hv = v % 100; [ha, ma] = done || hv === 3 ? a(3, 7) : a(hv, 0); if (done && !now) spin = 5; if (now) { hr.rotation.z = ha; mn.rotation.z = ma; } });
    P.update(S => { const go = (n, to, k) => { let e = Math.atan2(Math.sin(to - n.rotation.z), Math.cos(to - n.rotation.z)); n.rotation.z += e * Math.min(1, S.dt * k); };
      if (spin > 0) { spin -= S.dt; mn.rotation.z += S.dt * 14; hr.rotation.z += S.dt * 1.17 * 4; } else { go(hr, ha, 7); go(mn, ma, 7); } bob.rotation.z = (spin > 0 ? 0.35 : S.flags.library_done && !S.flags.gallery_done ? 0.16 : 0.01) * Math.sin(S.t * (spin > 0 ? 9 : 3.1) + i); });
  },

  /** Carved reading stand with an open book, reader's side to the front. li_riddle holds the riddle; a guest book has an OUT column nobody has used. */
  lectern(P) {
    const { B, w, h, d } = P, c = [0.95, 0.7, 0.52], riddle = P.id === 'li_riddle', guest = /guest/.test(P.id);
    B.lathe('wood', 0, 0, 0, [[0.23, 0], [0.24, 0.04], [0.15, 0.09], [0.07, 0.14], [0.085, 0.22], [0.05, 0.3], [0.045, 0.62], [0.085, 0.7], [0.06, 0.78], [0.1, h * 0.76]], 12, { color: c });
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; B.tube('wood', [[Math.sin(a) * 0.05, 0.2, Math.cos(a) * 0.05, 0.03], [Math.sin(a) * 0.2, 0.1, Math.cos(a) * 0.2, 0.035], [Math.sin(a) * 0.27, 0.02, Math.cos(a) * 0.27, 0.04]], 6, { color: c }); }
    const page = riddle ? P.paint('g_riddle', 176, 128, (g, W, H) => { g.strokeStyle = '#3a2214'; write(g, T.riddle_head, W * 0.26, 18, 9, { align: 'center' }); write(g, T.riddle_a, 12, 38, 8, { maxWidth: W * 0.4, seed: 3 }); write(g, T.riddle_b, W * 0.56, 20, 8, { maxWidth: W * 0.4, seed: 5 }); g.fillStyle = 'rgba(40,20,60,.5)'; g.beginPath(); g.ellipse(W * 0.75, H - 14, 9, 5, 0.3, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(W * 0.68 + i * 6, H - 26 - (i % 2) * 2, 2.5, 3.5, 0, 0, 7); g.fill(); } })
      : guest ? P.paint('g_guests', 176, 128, (g, W, H) => { write(g, T.guest_in, W * 0.25, 16, 11, { align: 'center' }); write(g, T.guest_out, W * 0.76, 16, 11, { align: 'center' }); g.strokeStyle = 'rgba(60,40,30,.5)'; g.lineWidth = 0.7; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(8, 32 + i * 9.6); g.lineTo(W - 8, 32 + i * 9.6); g.stroke(); squiggle(g, 12, 30 + i * 9.6, 50 + (i * 37) % 24, 4.5, i + 3); } })
        : P.paint('g_page', 128, 96, (g, W, H) => { for (const x of [8, W / 2 + 7]) for (let i = 0; i < 10; i++) squiggle(g, x, 13 + i * 8, W / 2 - 22 - (i % 4) * 5, 3, i + x); });
    B.at({ y: h * 0.885, rx: 24 }, () => { // slope falls toward the reader
      B.bevel('wood', -w / 2, -0.04, -d / 2, w / 2, 0, d / 2, 0.012, { color: [1.1, 0.82, 0.6] }); B.bevel('wood', -w / 2 + 0.02, 0, -d / 2 + 0.005, w / 2 - 0.02, 0.03, -d / 2 + 0.035, 0.006, { color: c }); B.tube('brass', [[-w / 2 + 0.03, 0.036, -d / 2 + 0.02, 0.006], [w / 2 - 0.03, 0.036, -d / 2 + 0.02, 0.006]], 5);
      openBook(B, 0.002, w * 0.84, d * 0.7, riddle ? [0.1, 0.2, 0.12] : [0.32, 0.05, 0.04], page); B.surf('velvet', (u, v) => [0.004 + 0.03 * u, 0.046 - v * 0.02 - (v > 0.8 ? (v - 0.8) * 0.4 : 0), 0.12 - v * 0.42], 1, 6, { color: [0.6, 0.05, 0.05] }); });
    for (const s of [-1, 1]) { B.tube('brass', [[s * w * 0.46, h * 0.9, d * 0.36, 0.01], [s * w * 0.54, h * 0.93, d * 0.4, 0.01], [s * w * 0.54, h * 0.98, d * 0.4, 0.014]], 5); B.lathe('brass', s * w * 0.54, h * 0.98, d * 0.4, [[0.012, 0], [0.04, 0.014], [0.042, 0.022]], 8); P.candle(s * w * 0.54, h * 0.99, d * 0.4, { h: s > 0 ? 0.1 : 0.15, lamp: s > 0 ? 0.8 : 0, reach: 4.5, halo: 0.6 }); }
  },

  /** Long reading table: two green-shaded lamps, open books, spectacles that look up. */
  readtable(P) {
    const { B, w, h, d } = P, c = [0.95, 0.7, 0.52];
    B.bevel('wood', -w / 2, h - 0.05, -d / 2, w / 2, h, d / 2, 0.016, { color: [1.05, 0.8, 0.6] }); B.bevel('leather', -w / 2 + 0.09, h - 0.01, -d / 2 + 0.09, w / 2 - 0.09, h + 0.003, d / 2 - 0.09, 0.002, { color: [0.05, 0.2, 0.12] });
    B.bevel('wood', -w / 2 + 0.1, h - 0.17, -d / 2 + 0.1, w / 2 - 0.1, h - 0.05, d / 2 - 0.1, 0.008, { color: c }); for (const x of [-0.55, 0, 0.55]) B.lathe('brass', x, h - 0.12, -d / 2 + 0.085, [[0, 0], [0.018, 0.008], [0, 0.02]], 7);
    for (const s of [-1, 1]) { B.lathe('wood', s * (w / 2 - 0.3), 0.06, 0, [[0.1, 0], [0.13, 0.06], [0.06, 0.16], [0.12, 0.34], [0.07, 0.5], [0.11, h - 0.23]], 10, { color: c }); B.bevel('wood', s * (w / 2 - 0.3) - 0.06, 0, -d / 2 + 0.1, s * (w / 2 - 0.3) + 0.06, 0.08, d / 2 - 0.1, 0.02, { color: c }); } B.bevel('wood', -w / 2 + 0.3, 0.16, -0.035, w / 2 - 0.3, 0.23, 0.035, 0.01, { color: c });
    for (const s of [-1, 1]) { const x = s * w * 0.27, z = 0.05; // the lamps
      B.lathe('brass', x, h, z, [[0.1, 0], [0.1, 0.015], [0.03, 0.035], [0.014, 0.07], [0.014, 0.3]], 12); B.tube('brass', [[x, h + 0.3, z, 0.012], [x, h + 0.37, z, 0.012]], 5);
      const sh = (r, y, k) => B.surf('glowB', (u, v) => [x + (u - 0.5) * 0.36, y + Math.sin(v * Math.PI) * r, z + (0.5 - v) * 0.17], 6, 6, { color: p => { const e = 1 - Math.abs(p[0] - x) * 2.2; return [0.05 * k * e, 0.5 * k * e, 0.2 * k * e]; } }); sh(0.085, h + 0.33, 1);
      B.surf('glowB', (u, v) => [x + (0.5 - u) * 0.34, h + 0.333, z + (0.5 - v) * 0.15], 1, 1, { color: [1.9, 1.5, 0.7] });
      for (const e of [-1, 1]) B.at({ x: x + e * 0.18, y: h + 0.33, z, ry: 90 }, () => B.cut('brass', Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * Math.PI) * 0.09, Math.sin(i / 8 * Math.PI) * 0.09]), -0.004, 0.004, {}));
      P.halo(x, h + 0.33, z, 0.9, 'base', 0.25); P.lamp(x, h + 0.55, z - 0.1, [0.75, 0.95, 0.5], 0.85, 4.5, 0); }
    const page = P.paint('g_page', 128, 96, (g, W) => { for (const x of [8, W / 2 + 7]) for (let i = 0; i < 10; i++) squiggle(g, x, 13 + i * 8, W / 2 - 22 - (i % 4) * 5, 3, i + x); });
    B.at({ x: -w * 0.24, z: -0.2, ry: P.rnd(-14, 14) }, () => openBook(B, h + 0.003, 0.4, 0.27, [0.3, 0.05, 0.04], page)); B.at({ x: w * 0.1, z: -0.24, ry: P.rnd(-30, 20) }, () => openBook(B, h + 0.003, 0.34, 0.24, [0.45, 0.25, 0.07], page));
    pile(B, P, w * 0.42, h, 0.2, 4); pile(B, P, -w * 0.03, h, 0.26, 3); const spec = P.part('specs', [-w * 0.24, h + 0.05, -0.17], b => { for (const s of [-1, 1]) { b.tube('brass', Array.from({ length: 11 }, (_, i) => { const a = i / 10 * TAU; return [s * 0.034 + Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0, 0.0035]; }), 4); b.surf('glass', (u, v) => [s * 0.034 - Math.cos(u * TAU) * 0.025 * v, Math.sin(u * TAU) * 0.025 * v, 0], 10, 1, { color: [0.8, 0.95, 1] }); b.tube('brass', [[s * 0.06, 0, 0, 0.003], [s * 0.062, -0.01, 0.1, 0.003]], 3); } b.tube('brass', [[-0.01, 0.004, 0, 0.003], [0.01, 0.004, 0, 0.003]], 3); });
    spec.rotation.x = -1.25; whenAway(P, 1.2, (n, S) => { const m = S.near(6); if (m) { spec.rotation.x = -0.15; spec.rotation.y = facing(P, m); spec.position.y = h + 0.075; } else { spec.rotation.x = -1.25; } }); // they were lying down
    B.lathe('porcelain', w * 0.27 - 0.2, h, -0.14, [[0.03, 0], [0.032, 0.05], [0.026, 0.05], [0.024, 0.01], [0, 0.01]], 8, { color: [0.1, 0.12, 0.25] }); B.tube('bone', [[w * 0.27 - 0.2, h + 0.03, -0.14, 0.003], [w * 0.27 - 0.13, h + 0.22, -0.1, 0.012], [w * 0.27 - 0.1, h + 0.27, -0.08, 0.002]], 4, { color: [0.9, 0.9, 1] });
  },

  /** Coat check: a curtained booth, numbered brass pegs, and what he really hangs up. Players hide behind the counter flap. */
  coatcheck(P) {
    const { B, w, h, d } = P, c = [0.8, 0.58, 0.44], zb = d / 2, W = w / 2;
    for (const s of [-1, 1]) B.bevel('wood', s > 0 ? W - 0.06 : -W, 0, -d / 2 + 0.03, s > 0 ? W : -W + 0.06, h - 0.2, zb, 0.012, { color: c }); B.bevel('wood', -W, 0, zb - 0.04, W, h - 0.2, zb, 0.008, { color: [0.36, 0.26, 0.24] });
    B.bevel('wood', -W - 0.05, h - 0.22, -d / 2 - 0.02, W + 0.05, h - 0.14, zb, 0.016, { color: [1.05, 0.8, 0.58] }); B.cut('wood', [[-W, h - 0.14], [W, h - 0.14], [W, h - 0.05], [W * 0.5, h - 0.02], [0, h], [-W * 0.5, h - 0.02], [-W, h - 0.05]], -d / 2 + 0.02, -d / 2 + 0.06, { color: c });
    const sign = P.paint('g_coats', 160, 40, (g, a, b) => { g.fillStyle = '#1b1210'; g.fillRect(-3, -3, a + 6, b + 6); g.strokeStyle = '#b98a3f'; g.lineWidth = 2; g.strokeRect(4, 4, a - 8, b - 8); write(g, T.coat_sign, a / 2, 29, 19, { align: 'center', color: '#e8bf6a', wobble: 0.15, width: 2.6 }); }); B.card('paint', sign, 0, h - 0.185, -d / 2 - 0.025, 0.5, 0.125);
    B.tube('brass', [[-W + 0.05, h - 0.34, 0.12, 0.016], [W - 0.05, h - 0.34, 0.12, 0.016]], 6);
    // the guest list, pinned inside where only the curious look
    const list = P.paint('g_list', 176, 264, (g, a, b) => { paper(g, a, b); write(g, T.list_head, a / 2, 18, 12, { align: 'center' }); for (let col = 0; col < 5; col++) for (let r = 0; r < 40; r++) { const x = 8 + col * 33, y = 30 + r * 5.0; if (col === 4 && r > 38) continue; g.strokeStyle = '#7d1f1b'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1.6, y + 1.7); g.lineTo(x + 5, y - 3); g.stroke(); squiggle(g, x + 7, y + 1, 13 + (r * 7 + col * 5) % 10, 1.8, r * 5 + col + 1, 0.7); }
      g.strokeStyle = 'rgba(125,31,27,.8)'; g.strokeRect(9, b - 28, 11, 11); write(g, T.list_last, 28, b - 17, 13, { width: 1.6 }); }); B.at({ x: W * 0.44, y: 1.36, z: zb - 0.05, rz: 2 }, () => { B.card('paint', list, 0, 0, 0, 0.4, 0.6, { curl: 0.012 }); B.lathe('brass', 0, 0.27, -0.012, [[0.012, 0], [0.012, 0.004]], 6); });
    const tick = P.paint('g_ticket', 96, 48, (g, a, b) => { for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 48, 0); g.fillStyle = i ? '#c9a24e' : '#a63a2c'; g.beginPath(); g.roundRect(2, 2, 44, 44, 8); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(24, 9, 4, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; write(g, i ? '307' : '201', 24, 36, 17, { align: 'center', wobble: 0.2, width: 2.6 }); g.restore(); } });
    // shadows, hung up by the shoulders. The last one copies you
    const kinds = [[1.25, 0.2, 0], [1.05, 0.19, 1], [1.5, 0.23, 2], [0.95, 0.18, 3]]; kinds.forEach(([H, sh, k], i) => { const x = -W + 0.24 + i * (w - 0.5) / 3.15, top = h - 0.38;
      const n = P.part('shadow' + i, [x, top + 0.04, 0.12], b => { b.tube('brass', [[0, 0.04, 0, 0.005], [0.018, 0.02, 0, 0.005], [0, -0.02, 0, 0.005], [-sh * 0.8, -0.09, 0, 0.007]], 4); b.tube('brass', [[0, -0.02, 0, 0.005], [sh * 0.8, -0.09, 0, 0.007]], 4);
        shade(b, H, sh, k); const t = [tick[0] + (i & 1 ? (tick[2] - tick[0]) / 2 : 0), tick[1], i & 1 ? tick[2] : (tick[0] + tick[2]) / 2, tick[3]]; b.card('paint', t, sh * 0.5, -0.2, -0.03, 0.075, 0.075); });
      const arm = P.part('arm' + i, [x - sh * 0.8, top - 0.12, 0.09], b => { b.surf('velvet', (u, v) => [(u - 0.5) * (0.09 - v * 0.03) - 0.02 * v, -v * H * 0.4, 0.012 * Math.sin(v * 5)], 3, 5, { color: INK }); b.surf('velvet', (u, v) => { const a = u * TAU; return [-0.03 + Math.sin(a) * 0.038 * v, -H * 0.42 + Math.cos(a) * 0.05 * v, 0.01]; }, 8, 1, { color: INK }); });
      P.update(S => { const wave = S.me.emote === 'wave' && i === 3 || i === 1 && Math.sin(S.t * 0.21) > 0.93, q = P['w' + i] = mix(P['w' + i] || 0, wave ? 1 : 0, Math.min(1, S.dt * 5)), near = S.dist < 1.7 ? 0.25 : 1; n.rotation.z = Math.sin(S.t * (0.8 + i * 0.17) + i * 2) * 0.045 * near; n.rotation.y = Math.sin(S.t * 0.4 + i) * 0.2; arm.rotation.z = n.rotation.z - 0.1 - q * (2.35 + Math.sin(S.t * 8) * 0.28); }); });
    // half-door the guest talks over, with a bell and an open cash of tickets
    B.bevel('wood', -W + 0.06, 0, -d / 2 + 0.04, -W + 0.62, 0.86, -d / 2 + 0.08, 0.01, { color: [0.95, 0.7, 0.52] }); B.bevel('wood', -W + 0.02, 0.86, -d / 2 - 0.02, -W + 0.66, 0.9, -d / 2 + 0.2, 0.01, { color: [1.1, 0.85, 0.62] }); B.lathe('brass', -W + 0.2, 0.9, -d / 2 + 0.08, [[0.05, 0], [0.052, 0.008], [0.045, 0.02], [0.02, 0.042], [0, 0.046]], 10); B.lathe('brass', -W + 0.2, 0.945, -d / 2 + 0.08, [[0.006, 0], [0.012, 0.012], [0, 0.018]], 6);
    for (let i = 0; i < 4; i++) B.flatCard('paint', [tick[0], tick[1], (tick[0] + tick[2]) / 2, tick[3]], -W + 0.4 + i * 0.05, 0.902 + i * 0.002, -d / 2 + 0.07 + (i % 2) * 0.03, 0.075, 0.075);
    B.surf('velvet', (u, v) => { const g = 0.5 - 0.5 * Math.cos(clamp((v - 0.25) / 0.4) * Math.PI); return [W - 0.07 - u * (0.34 - 0.18 * Math.exp(-((v - 0.42) ** 2) * 30)), 0.03 + v * (h - 0.28), -d / 2 + 0.06 + Math.sin(u * 16) * 0.028 * (0.6 + 0.4 * g)]; }, 14, 8, { color: [0.24, 0.025, 0.04] }); // curtain tied to one side
    P.lamp(-W * 0.4, h - 0.45, -d / 2 - 0.35, [1, 0.62, 0.3], 0.8, 3.6, 0);
  },

  /** A bunch of old party balloons. The strings are pulled tight, as if small hands still hold them. */
  balloons(P) {
    const cols = [[0.55, 0.05, 0.05], [0.62, 0.36, 0.08], [0.08, 0.14, 0.42], [0.5, 0.42, 0.34], [0.12, 0.3, 0.2]], n = 5 + Math.floor(P.rnd(0, 2)), base = P.o.y - 5 * Math.floor((P.o.y + 0.5) / 5); let calm = 0;
    for (let i = 0; i < n; i++) { const a = i * 2.4 + P.rnd(0, 0.6), r = 0.16 + 0.12 * Math.sqrt(i), x = Math.sin(a) * r, z = Math.cos(a) * r, y = P.h * 0.45 + P.rnd(0, 0.75), s = P.rnd(0.24, 0.32), c = cols[(i + Math.floor(P.rnd(0, 5))) % 5], L = Math.min(y + base - 0.75, 1.9) + P.rnd(0, 0.18), ph = P.rnd(0, 6), flat = i === n - 1;
      const b = P.part('b' + i, [x, y, z], b => { b.pillow('lacquer', 0, 0, 0, s, s * (flat ? 0.95 : 1.22), s, { e: 1, nu: 12, nv: 9, color: p => c.map(q => q * (0.75 + p[1] * 1.6)), f: p => [p[0] * (1 + p[1] * 0.9), p[1], p[2] * (1 + p[1] * 0.9)] }); b.lathe('lacquer', 0, -s * 0.64, 0, [[0.018, 0], [0.004, 0.03]], 5, { color: c }); b.tube('linen', [[0, -s * 0.62, 0, 0.0025], [-x * 0.4, -s * 0.6 - L * 0.5, -z * 0.4, 0.0025], [-x * 0.75, -s * 0.6 - L, -z * 0.75, 0.0025]], 3, { color: [0.8, 0.75, 0.65] }); });
      P.update(S => { if (!i) calm = mix(calm, S.dist < 2.4 ? 1 : 0, Math.min(1, S.dt * 2)); const k = 1 - calm * 0.85; b.position.y = y + Math.sin(S.t * 0.6 + ph) * 0.05 * k - calm * 0.12; b.rotation.z = Math.sin(S.t * 0.43 + ph) * 0.09 * k; b.rotation.x = Math.sin(S.t * 0.37 + ph * 2) * 0.07 * k; }); }
  },

  /** Cobweb. Fills the corner at +X +Z under the top of its box; o.sheet hangs flat across the width instead. */
  cobweb(P) {
    const { B, w, h, d } = P, pic = P.paint('g_web', 176, 176, (g, W) => { let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; g.lineCap = 'round'; const n = 9, A = i => (0.03 + i / (n - 1) * 0.94) * Math.PI / 2, ln = Array.from({ length: n }, () => W * (0.72 + R() * 0.26));
      const at = (i, q) => [Math.cos(A(i)) * ln[i] * q, Math.sin(A(i)) * ln[i] * q]; g.strokeStyle = 'rgba(214,220,232,.7)'; for (let i = 0; i < n; i++) { g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(...at(i, 1)); g.stroke(); }
      for (let r = 1; r < 13; r++) for (let i = 0; i < n - 1; i++) { if (R() < 0.12) continue; const q = (r / 13) ** 1.15, a = at(i, q), b = at(i + 1, q), k = 0.86; g.strokeStyle = `rgba(214,220,232,${0.28 + R() * 0.4})`; g.lineWidth = 0.7 + R(); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 * k, (a[1] + b[1]) / 2 * k, ...b); g.stroke(); }
      const f = g.createRadialGradient(0, 0, 2, 0, 0, W * 0.5); f.addColorStop(0, 'rgba(200,206,220,.5)'); f.addColorStop(1, 'rgba(200,206,220,0)'); g.fillStyle = f; g.fillRect(0, 0, W, W); }), [a, b, c, e] = pic;
    const web = (f, o) => B.surf('decal', f, 5, 5, { ...o, uv: (u, v) => [a + (c - a) * u, e - (e - b) * v] }), col = [0.72, 0.75, 0.82], thread = (p, q, s) => B.tube('linen', Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [mix(p[0], q[0], t), mix(p[1], q[1], t) - Math.sin(t * Math.PI) * s, mix(p[2], q[2], t), 0.0028]; }), 3, { color: [0.75, 0.76, 0.8] });
    if (P.o.sheet) { for (const s of [1, -1]) web((u, v) => [s * (u - 0.5) * -w, h - v * h - Math.sin(u * Math.PI) * 0.07 * h, 0.02 + Math.sin(u * 3) * 0.05], { color: col }); thread([-w / 2, h, 0], [w / 2, h * 0.9, 0], 0.12); return; }
    const X = w / 2, Z = d / 2; // sails strung across the corner from wall to wall, one behind the other
    for (const [k, y0, y1, side] of [[0.98, 0, 0.62, 0], [0.62, 0.12, 0.95, 1], [0.34, 0.3, 1, 0]]) web((u, v) => { const t = side ? 1 - u : u, q = side ? -1 : 1, s = Math.sin(u * Math.PI), x = X - 0.01 - w * k * (1 - t), z = Z - 0.01 - d * k * t; return [x + s * 0.1 * k * w * (0.3 + v) * 0.6, h * (1 - mix(y0, y1, v)) - s * h * 0.12, z + s * 0.1 * k * d * (0.3 + v) * 0.6 + q * 0]; }, { color: k > 0.9 ? col : col.map(q => q * 0.8) });
    thread([X - w * 0.95, h - 0.02, Z], [X, h * 0.45, Z - d * 0.6], 0.1); thread([X, h - 0.05, Z - d * 0.9], [X - w * 0.5, h * 0.5, Z], 0.14); thread([X - 0.2, h * 0.7, Z - 0.2], [X - 0.2, h * 0.1, Z - 0.22], 0.0);
  },
};
export const INK = [0.012, 0.012, 0.028];
/** The outline of a person with nobody in it: k picks the shape (jacket, puffs, tall hat, small girl). */
function shade(b, H, sh, k) {
  b.surf('velvet', (u, v) => { const t = v, x = (u - 0.5) * 2, wd = t < 0.42 ? mix(sh * 0.95, sh * 0.72, smooth(t / 0.42)) : mix(sh * 0.72, sh * (k === 3 ? 1.25 : 0.62), smooth((t - 0.42) / 0.3)); const split = t > 0.62 && k !== 3 ? 0.05 * (Math.sign(x) || 1) : 0; return [x * wd + split * (t - 0.62) * 2, -0.09 - t * H * 0.78 - 0.02 * Math.sin(u * 9 + k), 0.03 * Math.sin(u * 7 + t * 5 + k) * t]; }, 10, 12, { color: p => { const f = clamp((-p[1] - H * 0.6) / (H * 0.3)); return [INK[0] + f * 0.02, INK[1] + f * 0.03, INK[2] + f * 0.07]; } });
  const hy = 0.02; b.surf('velvet', (u, v) => { const a = u * TAU, q = 1 + (k === 1 ? 0.35 * Math.max(0, Math.cos(a * 2 - 0.4 - Math.PI)) * (Math.cos(a) > 0 ? 1 : 0) : 0); return [Math.sin(a) * 0.1 * v * q, -0.07 + hy + Math.cos(a) * 0.12 * v * q - 0.02, -0.02 + 0.01 * v]; }, 18, 1, { color: INK });
}
/** A line of small unreadable handwriting. */
export function squiggle(g, x, y, w, h, seed = 1, lw = 0.9) { let s = seed * 97 + 13; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; g.strokeStyle = 'rgba(42,26,20,.85)'; g.lineWidth = lw; g.beginPath(); let q = x; g.moveTo(q, y); while (q < x + w) { const st = h * (0.4 + R() * 0.5); if (R() < 0.16) { q += h * 0.8; g.moveTo(q, y); continue; } g.quadraticCurveTo(q + st * 0.3, y - h * (0.5 + R() * 0.8), q + st, y - R() * h * 0.2); q += st; } g.stroke(); }
/** Pale ring of dust on the floor round something that has stood a long time. */
export function dustUv(P) { const [a, b, c, e] = P.paint('g_dust', 96, 96, (g, W) => { const r = g.createRadialGradient(W / 2, W / 2, W * 0.18, W / 2, W / 2, W * 0.5); r.addColorStop(0, 'rgba(150,146,150,.1)'); r.addColorStop(0.55, 'rgba(160,156,160,.42)'); r.addColorStop(1, 'rgba(160,156,160,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); specks(g, W, W, 60, 'rgba(190,186,190,.12)', 0.5, 2.5, 5); }); return (u, v) => [a + (c - a) * u, b + (e - b) * v]; }
