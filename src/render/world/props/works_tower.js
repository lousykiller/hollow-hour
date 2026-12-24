// Furniture of the clock tower: the four great bells, the lenses, the governor, the weights, the setting hand, and the lift cage (also in the servant stair).
import { towerFrame, castShadow } from '../tower.js';
import { cog, clockHand, bell, circle, rivets, wob } from './works_kit.js';
import { write } from '../paint.js';
import { yearsOf } from '../timerace.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';

const TAU = Math.PI * 2, TX = WORLD_TEXT.works, GOLD = [1.15, 0.86, 0.5], DARK = [0.42, 0.42, 0.5], TIM = [0.85, 0.62, 0.48];
/** The four signs of the lullaby, cut out of light: moon, star, bird, door. Also used on the tubes and the film. */
export const sign = (g, k, x, y, s, fg, bg) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = fg; g.beginPath();
  if (k === 'moon') { g.arc(0, 0, 1, 0, 7); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(0.44, -0.2, 0.84, 0, 7); g.fill(); }
  else if (k === 'star') { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? 0.44 : 1.08; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); }
  else if (k === 'bird') { g.ellipse(0.02, 0.12, 0.72, 0.42, -0.25, 0, 7); g.fill(); g.beginPath(); g.arc(-0.66, -0.3, 0.32, 0, 7); g.fill(); g.beginPath(); g.moveTo(-0.92, -0.4); g.lineTo(-1.3, -0.2); g.lineTo(-0.88, -0.12); g.fill(); g.beginPath(); g.moveTo(0.5, 0); g.lineTo(1.25, -0.42); g.lineTo(1.1, 0.12); g.lineTo(0.55, 0.3); g.fill(); g.beginPath(); g.moveTo(-0.15, 0); g.quadraticCurveTo(0.2, -1.15, 0.85, -0.95); g.quadraticCurveTo(0.65, -0.3, 0.45, 0.05); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(-0.74, -0.36, 0.07, 0, 7); g.fill(); }
  else { g.moveTo(-0.62, 1.05); g.lineTo(-0.62, -0.4); g.arc(0, -0.4, 0.62, Math.PI, 0); g.lineTo(0.62, 1.05); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(0.34, 0.32, 0.12, 0, 7); g.fill(); g.lineWidth = 0.07; g.strokeStyle = bg; g.beginPath(); g.moveTo(0, -0.95); g.lineTo(0, 1.05); g.stroke(); }
  g.restore();
};

const race = S => yearsOf(S.state);
export default {
  /** No model of its own, except the great hand he sweeps round the floor. Runs the light, sky, snow, ivy and The Years while the tower is in view. */
  towerlife(P) {
    P.part('sweep', [0, 0.6, 0], b => { b.at({ rx: -90 }, () => { clockHand(b, 'brass', 5.55, 0.3, -0.07, 0.07, { tail: 1.5, color: [1.1, 0.8, 0.45] }); for (const q of [-1, 1]) b.cut('glowA', [[q * 0.17, 0.6], [q * 0.25, 0.62], [q * 0.15, 3.4], [q * 0.12, 3.4]], -0.074, 0.074, { color: [2.2, 0.62, 0.12] }); b.cut('glowA', [[-0.05, 4.6], [0.05, 4.6], [0, 5.5]], 0.072, 0.078, { back: false, sides: false, color: [2.2, 0.62, 0.12] }); }); b.lathe('iron', 0, -0.58, 0, [[0.34, 0], [0.16, 0.12], [0.13, 0.5], [0.24, 0.55], [0.2, 0.68], [0, 0.7]], 12, { color: DARK }); }, { hidden: true });
    const sw = P.parts.sweep;
    P.update(S => { towerFrame(S); const b = S.state.boss, on = b?.id === 'keeper' && typeof b.hand === 'number'; sw.visible = on; if (on) { const d = Math.atan2(Math.sin(b.hand - sw.rotation.y), Math.cos(b.hand - sw.rotation.y)); sw.rotation.y += Math.abs(d) > 1 || S.snap ? d : d * Math.min(1, S.dt * 12); const a = sw.rotation.y; for (let i = 1; i < 8; i++) S.glow(P.pos[0] - Math.sin(a) * i * 0.78, P.pos[1] + 0.62, P.pos[2] - Math.cos(a) * i * 0.78, 0.75, 0.42, 0.13, 0.03); S.hint(P.pos[0] - Math.sin(a) * 3.6, P.pos[1] + 1.0, P.pos[2] - Math.cos(a) * 3.6, 0xff8030, 3.5, 5); } });
  },

  /** A bell big enough to climb into, hung in a timber frame, with its sign burning over it so it can be found from across the floor. */
  belltower(P) {
    const { B, w } = P, k = P.o.sign || 'moon', X = w / 2 - 0.1; castShadow(P.pos[0], P.pos[2], 0.5, P.pos[1] + 3.0);
    for (const s of [-1, 1]) { B.bevel('oak', s * X - 0.13, 0, -0.3, s * X + 0.13, 0.12, 0.3, 0.02, { color: TIM }); B.tube('oak', [[s * X, 0.1, -0.24, 0.075], [s * X, 3.05, -0.05, 0.07]], 5, { color: TIM }); B.tube('oak', [[s * X, 0.1, 0.24, 0.075], [s * X, 3.05, 0.05, 0.07]], 5, { color: TIM }); B.tube('oak', [[s * X, 1.0, -0.2, 0.05], [s * X, 1.0, 0.2, 0.05]], 4, { color: TIM }); B.bevel('iron', s * X - 0.1, 2.92, -0.14, s * X + 0.1, 3.2, 0.14, 0.02, { color: DARK }); rivets(B, 'brass', [s * X, 2.98, -0.14], [s * X, 3.14, -0.14], 2, 0.02); }
    B.tube('oak', [[-X, 0.22, 0.22, 0.05], [X, 0.22, 0.22, 0.05]], 4, { color: TIM });
    B.bevel('oak', -X - 0.06, 3.2, -0.08, X + 0.06, 3.32, 0.08, 0.02, { color: TIM });
    const art = P.paint('ws_sign_' + k, 112, 112, (g, W) => { const r = g.createRadialGradient(56, 52, 4, 56, 56, 56); r.addColorStop(0, '#3a2412'); r.addColorStop(1, '#160d08'); g.fillStyle = r; g.beginPath(); g.arc(56, 56, 55, 0, 7); g.fill(); g.strokeStyle = '#c98b3c'; g.lineWidth = 3; g.beginPath(); g.arc(56, 56, 50, 0, 7); g.stroke(); sign(g, k, 56, 56, 30, '#ffd98a', '#26170c'); });
    P.part('sign', [0, 3.42, -0.02], b => { b.cut('brass', circle(0.37, 24), -0.03, 0.04, { color: GOLD, round: true }); b.card('glowPaint', art, 0, 0, -0.035, 0.66, 0.66); b.card('glowPaint', art, 0, 0, 0.045, 0.66, 0.66, { flip: true }); });
    P.halo(0, 3.42, -0.1, 1.3, 'always', 0.34);
    P.part('bell', [0, 3.06, 0], b => { // swings on its headstock
      b.tube('iron', [[-X, 0, 0, 0.045], [X, 0, 0, 0.045]], 6, { color: DARK }); b.bevel('oak', -0.42, -0.1, -0.1, 0.42, 0.12, 0.1, 0.03, { color: [0.7, 0.5, 0.4] }); for (const s of [-0.3, 0.3]) b.bevel('iron', s - 0.03, -0.14, -0.11, s + 0.03, 0.14, 0.11, 0.008, { color: DARK });
      bell(b, 'brass', 0, -1.12, 0, 0.72, [1.0, 0.76, 0.44]);
      b.lathe('iron', 0, -1.3, 0, [[0, 0], [0.09, 0.05], [0.11, 0.13], [0.04, 0.26], [0.015, 0.9]], 8, { color: [0.75, 0.2, 0.2] }); // the clapper hangs out like a tongue
    });
    P.part('rope', [0.36, 3.06, -0.16], b => { b.tube('linen', [[0, 0, 0, 0.014], [0.01, -1.2, 0, 0.014], [0, -1.35, 0, 0.014]], 5, { color: [0.75, 0.6, 0.42] }); b.tube('velvet', [[0, -1.35, 0, 0.018], [0, -1.42, 0, 0.042], [0, -1.92, 0, 0.042], [0, -2.0, 0, 0.018]], 7, { color: p => (Math.floor(-p[1] * 9) % 2 ? [0.55, 0.06, 0.07] : [0.8, 0.74, 0.62]) }); b.pillow('linen', 0, -2.08, 0, 0.09, 0.1, 0.09, { nu: 7, nv: 5, e: 0.9, color: [0.75, 0.6, 0.42] }); });
    const { bell: be, rope, sign: si } = P.parts; let n0 = null, amp = 0, ph = 0, k0 = 0;
    P.update(S => { const z = S.puz.greatbells, hit = z?.last === k ? z.n : null; if (hit !== null && hit !== n0 && !S.snap) { amp = 0.62; ph = 0; } n0 = hit ?? n0; amp *= Math.exp(-S.dt * 0.55); ph += S.dt * 3.1; be.rotation.x = Math.sin(ph) * amp + (amp < 0.02 ? Math.sin(S.t * 0.6 + P.pos[0]) * 0.012 : 0); rope.position.y = 3.06 + Math.sin(ph + 0.6) * amp * 0.42;
      const g = 0.75 + Math.min(1.1, amp * 2.2); if (Math.abs(g - k0) > 0.01) si.tint(g, g, g); k0 = g; if (amp > 0.05) S.glow(P.pos[0], P.pos[1] + 3.42, P.pos[2], 1.6, amp * 1.4, amp * 0.8, amp * 0.3); });
  },

  /** A burning glass on a brass stand, taller than a person: gathers the light and throws it at whatever stands in the middle. */
  lens(P) {
    const { B } = P, H = 1.42; castShadow(P.pos[0], P.pos[2], 0.12, P.pos[1] + 1.0);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + Math.PI; B.tube('brass', [[Math.sin(a) * 0.28, 0.03, Math.cos(a) * 0.28, 0.03], [Math.sin(a) * 0.17, 0.12, Math.cos(a) * 0.17, 0.024], [0, 0.34, 0, 0.032]], 6, { color: GOLD }); B.pillow('brass', Math.sin(a) * 0.28, 0.035, Math.cos(a) * 0.28, 0.1, 0.07, 0.1, { nu: 7, nv: 4, e: 0.9, color: GOLD }); }
    B.lathe('brass', 0, 0.3, 0, [[0.045, 0], [0.03, 0.08], [0.06, 0.13], [0.028, 0.2], [0.026, 0.42], [0.055, 0.46], [0.03, 0.52], [0.05, 0.58]], 9, { color: GOLD });
    P.part('head', [0, H, 0], b => {
      b.tube('brass', Array.from({ length: 13 }, (_, i) => { const a = Math.PI + i / 12 * Math.PI; return [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0, 0.028]; }), 6, { color: GOLD }); for (const s of [-1, 1]) { b.pillow('brass', s * 0.5, 0.01, 0, 0.11, 0.11, 0.11, { nu: 8, nv: 5, e: 1, color: GOLD }); }
      b.tube('brass', Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0, 0.038]; }), 5, { color: [1.3, 1, 0.6] }); rivets(b, 'brass', [-0.15, 0.4, -0.04], [0.15, 0.4, -0.04], 3, 0.016);
      b.pillow('glass', 0, 0, 0, 0.82, 0.82, 0.16, { e: 1, nu: 18, nv: 7, color: [0.7, 0.95, 1.2] }); for (let i = 0; i < 11; i++) { const a = 0.32 + i * 0.25 + wob(i, 3) * 0.04, l = 0.15 + 0.07 * Math.sin(i / 10 * Math.PI) + wob(i, 7) * 0.02; b.tube('brass', [[Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0, 0.02], [Math.cos(a + 0.05) * (0.44 + l * 0.6), Math.sin(a + 0.05) * (0.44 + l * 0.6), -0.05, 0.012], [Math.cos(a + 0.14) * (0.44 + l), Math.sin(a + 0.14) * (0.44 + l), -0.13, 0.002]], 5, { color: GOLD }); } // lashes: it is an eye
      b.tube('brass', [[0.43, 0, 0, 0.02], [0.56, 0.0, 0.12, 0.016], [0.56, -0.12, 0.2, 0.022]], 6, { color: GOLD });
    });
    P.part('glow', [0, H, 0], b => b.pillow('glowA', 0, 0, 0, 0.74, 0.74, 0.1, { e: 1, nu: 14, nv: 5, color: [1, 0.72, 0.34] }), { hidden: true });
    P.part('shut', [0, H, -0.1], b => { for (let i = 0; i < 8; i++) b.at({ rz: i * 45 }, () => b.cut('iron', [[0, 0], [0.42, -0.02], [0.4, 0.16], [0.3, 0.31]], -0.006 - i * 0.002, 0.006 - i * 0.002, { color: [0.3 + i * 0.02, 0.3, 0.36] })); }, { hidden: true }); // iris blades
    const { head, glow, shut } = P.parts, i = P.o.n || 0; let sh = 0;
    P.update(S => { const b = S.state.boss, on = b?.id === 'keeper', q = on ? b.lens?.[i] || 0 : 0; sh += ((on && b.shut ? 1 : 0) - sh) * Math.min(1, S.dt * 7); shut.visible = sh > 0.03; shut.scale.set(0.3 + sh * 0.7, 0.3 + sh * 0.7, 1); shut.rotation.z = (1 - sh) * 1.2;
      head.rotation.x = glow.rotation.x = 0.06 + Math.sin(S.t * 0.5 + i) * 0.02; glow.visible = q > 0.02 && sh < 0.5; if (glow.visible) { glow.tint(0.4 + q * 2.4, 0.4 + q * 2.2, 0.4 + q * 1.8); const [x, y, z] = [P.pos[0], P.pos[1] + H, P.pos[2]], c = Math.cos(P.ry * Math.PI / 180), s = Math.sin(P.ry * Math.PI / 180); for (let j = 0; j < 7; j++) { const t = j * 0.85; S.glow(x - s * t, y + t * 0.12, z - c * t, 0.8 + j * 0.08, 0.5 * q, 0.36 * q, 0.16 * q); } S.hint(x, y, z, 0xffc070, 4 * q, 7); }
      else if ((!on || !b.shut) && !S.flags.dawn && !race(S)) S.glow(P.pos[0], P.pos[1] + H, P.pos[2], 0.7, 0.1, 0.15, 0.3); });
  },

  /** The governor that keeps the tower to its pace: two brass balls that fly out as they spin, and the wheel you turn to slow them. */
  regulator(P) {
    const { B } = P;
    B.bevel('iron', -0.42, 0, -0.36, 0.42, 0.1, 0.36, 0.03, { color: DARK }); B.bevel('iron', -0.32, 0.1, -0.26, 0.32, 0.78, 0.26, 0.04, { color: [0.5, 0.52, 0.6] }); B.bevel('brass', -0.36, 0.78, -0.3, 0.36, 0.84, 0.3, 0.015, { color: GOLD }); for (const s of [-1, 1]) rivets(B, 'brass', [s * 0.27, 0.18, -0.262], [s * 0.27, 0.7, -0.262], 4, 0.016);
    const dial = P.paint('ws_gauge', 96, 96, (g, W) => { g.fillStyle = '#e9ddbd'; g.beginPath(); g.arc(48, 48, 47, 0, 7); g.fill(); g.lineWidth = 9; for (const [c, a, b] of [['#4f7a5a', 2.4, 4.2], ['#c79a3a', 4.2, 5.6], ['#9c2c22', 5.6, 7]]) { g.strokeStyle = c; g.beginPath(); g.arc(48, 48, 36, a, b); g.stroke(); } write(g, TX.gauge[0], 48, 74, 9, { align: 'center' }); });
    B.cut('brass', circle(0.17, 20, 0, 0.46), -0.31, -0.26, { color: GOLD, round: true }); B.card('paint', dial, 0, 0.46, -0.312, 0.3, 0.3);
    P.part('needle', [0, 0.46, -0.316], b => b.cut('iron', [[-0.01, -0.03], [0.01, -0.03], [0.003, 0.115], [-0.003, 0.115]], -0.004, 0, { color: [0.3, 0.05, 0.05] }));
    for (const s of [-1, 1]) B.tube('brass', [[s * 0.22, 0.84, 0, 0.022], [s * 0.2, 1.7, 0, 0.018], [0, 2.02, 0, 0.022]], 6, { color: GOLD }); B.lathe('brass', 0, 2.0, 0, [[0.05, 0], [0.06, 0.04], [0, 0.1]], 8, { color: GOLD });
    P.part('fly', [0, 0.84, 0], b => { b.tube('iron', [[0, 0, 0, 0.022], [0, 1.18, 0, 0.022]], 6, { color: DARK }); b.lathe('brass', 0, 0.92, 0, [[0.05, 0], [0.06, 0.05], [0.03, 0.1]], 8, { color: GOLD });
      for (const s of [-1, 1]) P.part(s < 0 ? 'ballA' : 'ballB', [0, 0.95, 0], q => { q.tube('brass', [[0, 0, 0, 0.012], [0, -0.46, 0, 0.012]], 5, { color: GOLD }); q.pillow('brass', 0, -0.52, 0, 0.19, 0.19, 0.19, { e: 1, nu: 14, nv: 9, color: [1.4, 1.05, 0.62] }); }); });
    P.part('wheel', [0, 0.98, -0.34], b => { b.at({ rx: -28 }, () => { b.tube('brass', Array.from({ length: 21 }, (_, i) => { const a = i / 20 * TAU; return [Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0, 0.022]; }), 6, { color: GOLD }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.tube('brass', [[0, 0, 0, 0.014], [Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0, 0.014]], 5, { color: GOLD }); b.pillow('oak', Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0, 0.06, 0.06, 0.06, { nu: 7, nv: 5, e: 1, color: TIM }); } b.cut('brass', circle(0.07, 12), -0.03, 0.06, { color: GOLD, round: true }); }); });
    B.tube('iron', [[0, 0.84, -0.2, 0.03], [0, 0.98, -0.3, 0.03]], 6, { color: DARK });
    const { fly, ballA, ballB, wheel, needle } = P.parts; let sp = 1, wh = 0;
    P.update(S => { const b = S.state.boss, reg = b?.id === 'keeper' ? b.reg ?? 0 : 0, y = race(S), yr = y && y.p > 0 && y.p < 0.9, done = y && !yr, want = done ? 0 : yr ? 2.2 : 1 - reg * 0.8; sp += (want - sp) * Math.min(1, S.dt * 1.5); fly.rotation.y += S.dt * (0.6 + sp * 3.4) * (done ? sp : 1); const o = 0.18 + sp * 0.42 + Math.sin(S.t * 1.3) * 0.02; ballA.rotation.z = -o; ballB.rotation.z = o; wh += ((reg > 0 ? reg * 5 : 0) - wh) * Math.min(1, S.dt * 5); wheel.rotation.z = wh; needle.rotation.z = 1.5 - sp * 1.35 + Math.sin(S.t * 7) * 0.02; });
  },

  /** The driving weights: iron drums as big as a sofa on a chain that goes up out of sight. Somebody has chalked on one. */
  weights(P) {
    const { B, w, h } = P, r = 0.36, up = P.o.up > 0;
    for (const x of [-1, 1]) for (const z of [-1, 1]) { B.tube('iron', [[x * (w / 2 - 0.03), 0, z * (w / 2 - 0.03), 0.028], [x * (w / 2 - 0.03), h, z * (w / 2 - 0.03), 0.028]], 4, { color: DARK }); }
    for (const y of [0.05, h * 0.5, h - 0.05]) for (const s of [-1, 1]) { B.box('iron', -w / 2, y - 0.03, s * (w / 2 - 0.03) - 0.015, w / 2, y + 0.03, s * (w / 2 - 0.03) + 0.015, { color: DARK }); B.box('iron', s * (w / 2 - 0.03) - 0.015, y - 0.03, -w / 2, s * (w / 2 - 0.03) + 0.015, y + 0.03, w / 2, { color: DARK }); }
    B.pillow('leather', 0, 0.09, 0, 0.74, 0.18, 0.74, { nu: 10, nv: 5, color: [0.2, 0.12, 0.08] });
    const chalk = P.paint('ws_weight', 128, 72, (g, W) => { write(g, TX.weight, 64, 26, 17, { style: 'chalk', align: 'center', maxWidth: 124 }); });
    P.part('load', [0, up ? 2.5 : 1.0, 0], b => {
      for (let i = 0; i < 3; i++) b.lathe('iron', 0, i * 0.52, 0, [[0, 0], [r * 0.94, 0], [r, 0.03], [r, 0.45], [r * 0.94, 0.48], [0, 0.48]], 18, { color: [0.5 + i * 0.06, 0.5 + i * 0.06, 0.6 + i * 0.06] });
      b.lathe('brass', 0, 1.52, 0, [[r * 0.5, 0], [r * 0.36, 0.1], [0.05, 0.18]], 12, { color: GOLD }); b.tube('iron', Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU; return [Math.cos(a) * 0.08, 1.8 + Math.sin(a) * 0.1, 0, 0.02]; }), 5, { color: DARK });
      for (let i = 0; i < 40; i++) { const y = 1.95 + i * 0.2; b.at({ y, ry: i % 2 ? 90 : 0 }, () => b.tube('iron', [[-0.05, 0, 0, 0.02], [-0.05, 0.2, 0, 0.02], [0.05, 0.2, 0, 0.02], [0.05, 0, 0, 0.02]], 3, { color: DARK })); }
      b.surf('decal', (u, v) => { const a = Math.PI - 0.55 + u * 1.1; return [Math.sin(a) * (r + 0.004), 0.57 + v * 0.36, Math.cos(a) * (r + 0.004)]; }, 8, 1, { uv: (u, v) => [chalk[0] + (chalk[2] - chalk[0]) * u, chalk[1] + (chalk[3] - chalk[1]) * v] });
    });
    const load = P.parts.load, y0 = load.position.y; P.update(S => { const p = race(S)?.p ?? 0; load.position.y = y0 + (up ? -1.9 : 1.9) * p + Math.sin(S.t * 0.8 + P.pos[0]) * 0.006; load.rotation.y = Math.sin(S.t * 0.23 + P.pos[0]) * 0.05; }); // one hand unwinds, the other winds
  },

  /** The minute hand itself, brought down to where people can hold it: grips worn bright, and a gauge with two marks on it, 3:07 and 3:08. */
  settinghand(P) {
    const { B } = P, y = 1.14;
    B.lathe('iron', 0, 0, 0.35, [[0.3, 0], [0.28, 0.06], [0.14, 0.14], [0.1, 0.7], [0.15, 0.78], [0.15, 0.86]], 12, { color: DARK }); B.tube('brass', [[0, y, -0.12, 0.09], [0, y, 0.6, 0.09], [0, y + 0.5, 1.02, 0.07]], 10, { color: GOLD }); B.tube('iron', [[0, y + 0.5, 1.02, 0.06], [0, 6.5, 1.02, 0.06]], 6, { color: DARK });
    B.cut('brass', circle(0.36, 28, 0, y), 0.06, 0.12, { color: GOLD, round: true }); B.at({ y, z: 0.16 }, () => cog(B, 'brass', 0.5, 26, { th: 0.05, color: [1, 0.76, 0.46], bolt: 'brass' }));
    // the gauge at the tip: a brass bow with two notches
    const q = P.paint('ws_gauge2', 96, 176, (g, W, H) => { g.fillStyle = '#e6d7b0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7a4a22'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = '#a3271f'; g.fillRect(0, 84, 24, 6); g.fillStyle = '#c98b22'; g.fillRect(0, 131, 24, 6); write(g, TX.now, 58, 97, 24, { align: 'center', width: 4 }); write(g, TX.next, 58, 145, 24, { align: 'center', width: 4, color: '#9a6a1c' }); for (let i = 0; i < 16; i++) { g.fillStyle = '#4a2c16'; g.fillRect(0, i * 11 + 2, 10, 2); } });
    B.tube('iron', [[2.28, 0, 0.1, 0.045], [2.28, 0.6, 0.1, 0.03]], 6, { color: DARK }); B.lathe('iron', 2.28, 0, 0.1, [[0.2, 0], [0.18, 0.03], [0.05, 0.08]], 10, { color: DARK }); B.bevel('brass', 2.1, 0.58, 0.06, 2.48, 1.5, 0.12, 0.015, { color: GOLD }); B.card('paint', q, 2.29, 1.04, 0.055, 0.34, 0.84, { flip: false });
    P.part('hand', [0, y, -0.14], b => { b.at({ rz: -90 }, () => { clockHand(b, 'iron', 2.1, 0.1, -0.035, 0.035, { tail: 2.1, color: [0.42, 0.4, 0.46] }); for (const t of [0.5, 0.95, -0.55, -1.0]) { b.pillow('leather', 0, t, 0, 0.17, 0.32, 0.13, { nu: 10, nv: 6, e: 0.7, color: [0.5, 0.26, 0.14] }); for (const s of [-1, 1]) b.bevel('brass', -0.08, t + s * 0.15 - 0.02, -0.062, 0.08, t + s * 0.15 + 0.02, 0.062, 0.008, { color: [1.7, 1.35, 0.85] }); } }); });
    P.lamp(0, 2.2, -1.2, [1, 0.62, 0.3], 0.7, 4.5, 0);
    const hand = P.parts.hand, NOW = -0.0, NEXT = -0.135; let a = NOW, v = 0; // springs to its new mark and shivers there
    P.update(S => { const z = S.puz.letgo, free = !!(S.flags.let_go || race(S)); if (S.snap) { a = free ? NEXT : NOW; v = 0; } v += ((free ? NEXT : NOW) - a) * 260 * S.dt; v *= Math.exp(-S.dt * 6); a += v * S.dt; const strain = !free && S.state.step === 'a7_letgo' ? (z?.phase === 'go' ? 1 : Math.min(1, (z?.t || 0) / 4)) : 0; hand.rotation.z = a + strain * (0.012 * Math.sin(S.t * 13) * (S.reduceFlash ? 0.4 : 1) - 0.03); if (S.state.step === 'a7_letgo') S.hint(P.pos[0], P.pos[1] + 1.6, P.pos[2] + 1.2, 0xffb060, 1.6 + strain * 2.5, 6); });
  },

  /** A brass birdcage of a lift: folding gate, domed top, a pointer over the door, and one velvet stool nobody ever sits on. */
  liftcage(P) {
    const { B, w, h, d } = P, X = w / 2 - 0.05, Z = d / 2 - 0.05, Hc = 2.45, bar = (a, b, r = 0.012, c = GOLD) => B.tube('brass', [[...a, r], [...b, r]], 4, { color: c });
    B.bevel('iron', -w / 2, 0, -d / 2, w / 2, 0.05, d / 2, 0.01, { color: DARK }); B.box('oak', -X + 0.05, 0.05, -Z + 0.08, X - 0.05, 0.062, Z - 0.05, { color: [0.75, 0.55, 0.45] }); B.box('brass', -X, 0.05, -Z, X, 0.066, -Z + 0.08, { color: [1.6, 1.25, 0.8] });
    for (const x of [-X, X]) for (const z of [-Z, Z]) { B.post('brass', x, 0.05, Hc, z, 0.045, 'plain', { color: GOLD, seg: 7 }); B.lathe('brass', x, Hc, z, [[0.06, 0], [0.03, 0.05], [0.055, 0.11], [0, 0.18]], 7, { color: GOLD }); }
    for (const y of [0.12, 0.95, Hc - 0.06]) { for (const x of [-X, X]) bar([x, y, -Z], [x, y, Z], 0.022); bar([-X, y, Z], [X, y, Z], 0.022); } bar([-X, Hc - 0.06, -Z], [X, Hc - 0.06, -Z], 0.024);
    for (let i = 1; i < 11; i++) { const t = i / 11; for (const x of [-X, X]) { const z = -Z + t * 2 * Z; bar([x, 0.95, z], [x, Hc - 0.06, z]); if (i % 2) bar([x, 0.12, z], [x, 0.95, z + (i % 4 === 1 ? 0.1 : -0.1)]); } bar([-X + t * 2 * X, 0.95, Z], [-X + t * 2 * X, Hc - 0.06, Z]); if (i % 2) bar([-X + t * 2 * X, 0.12, Z], [-X + t * 2 * X + (i % 4 === 1 ? 0.1 : -0.1), 0.95, Z]); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, e = [Math.sin(a), Math.cos(a)], m = Math.max(Math.abs(e[0]) / X, Math.abs(e[1]) / Z); B.tube('brass', [[e[0] / m, Hc, e[1] / m, 0.014], [e[0] / m * 0.72, Hc + 0.3, e[1] / m * 0.72, 0.014], [e[0] * 0.12, Hc + 0.46, e[1] * 0.12, 0.014]], 4, { color: GOLD }); }
    B.lathe('brass', 0, Hc + 0.42, 0, [[0.16, 0], [0.12, 0.05], [0.05, 0.1]], 10, { color: GOLD }); B.tube('iron', [[0, Hc + 0.5, 0, 0.025], [0, (P.room === 'tower' ? 13 : 8.9), 0, 0.025]], 5, { color: DARK });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (X - 0.05 - i * 0.045); bar([x, 0.1, -Z], [x, Hc - 0.1, -Z], 0.011, [0.8, 0.62, 0.4]); for (let j = 0; j < 5; j++) bar([x, 0.25 + j * 0.45, -Z - 0.012], [x - s * 0.045, 0.45 + j * 0.45, -Z + 0.012], 0.007, [0.8, 0.62, 0.4]); } // the gate, folded back
    // the pointer over the door: cellar, house, tower
    const dial = P.paint('ws_lift', 176, 96, (g, W, H) => { g.fillStyle = '#e7dab6'; g.beginPath(); g.arc(88, 92, 86, Math.PI, 0); g.fill(); g.strokeStyle = '#5b3517'; g.lineWidth = 4; g.beginPath(); g.arc(88, 92, 82, Math.PI, 0); g.stroke(); TX.lift.forEach((t, i) => { const a = Math.PI * (0.14 + 0.36 * i); write(g, t, 88 - Math.cos(a) * 58, 94 - Math.sin(a) * 58, 12, { align: 'center', width: 2 }); }); });
    B.bevel('brass', -0.36, Hc - 0.02, -Z - 0.03, 0.36, Hc + 0.04, -Z + 0.03, 0.01, { color: GOLD }); B.card('paint', dial, 0, Hc + 0.2, -Z - 0.012, 0.62, 0.34); B.card('paint', dial, 0, Hc + 0.2, -Z + 0.002, 0.62, 0.34, { flip: true });
    P.part('arrow', [0, Hc + 0.045, -Z - 0.022], b => b.cut('iron', [[-0.012, -0.02], [0.012, -0.02], [0.004, 0.24], [0, 0.27], [-0.004, 0.24]], -0.004, 0.002, { color: [0.35, 0.08, 0.06] }));
    B.lathe('iron', X - 0.16, 0.95, 0.1, [[0.09, 0], [0.09, 0.05], [0.03, 0.08]], 8, { color: DARK }); P.part('lever', [X - 0.16, 1.02, 0.1], b => { b.tube('brass', [[0, 0, 0, 0.012], [0, 0.22, 0, 0.01]], 5, { color: GOLD }); b.pillow('lacquer', 0, 0.25, 0, 0.07, 0.07, 0.07, { e: 1, nu: 8, nv: 6, color: [0.5, 0.05, 0.05] }); }, { rz: 25 });
    B.lathe('brass', 0.55, 0.06, 0.5, [[0.14, 0], [0.12, 0.03], [0.025, 0.06], [0.025, 0.4], [0.13, 0.43]], 10, { color: GOLD }); B.pillow('velvet', 0.55, 0.53, 0.5, 0.36, 0.12, 0.36, { nu: 14, nv: 6, color: [0.5, 0.05, 0.08] });
    B.lathe('glowB', 0, Hc + 0.12, 0, [[0, 0], [0.07, 0.05], [0.07, 0.12], [0, 0.18]], 8, { color: [2.4, 1.4, 0.6] }); B.tube('brass', [[0, Hc + 0.28, 0, 0.01], [0, Hc + 0.46, 0, 0.01]], 4, { color: GOLD }); P.halo(0, Hc + 0.18, 0, 1.4, 'base', 0.45); P.lamp(0, Hc - 0.15, 0, [1, 0.62, 0.3], 1.3, 5, 0);
    const { arrow, lever } = P.parts; const rest = P.room === 'tower' ? -1.12 : 0; P.update(S => { const s = S.state.scene, go = s?.k === 'lift' ? Math.min(1, (S.state.t - s.t0) / s.dur) : null, want = go !== null ? (P.room === 'tower' ? -1.12 * go : -1.12 * go) : rest; arrow.rotation.z = want + (go !== null ? Math.sin(S.t * 9) * 0.04 : Math.sin(S.t * 0.7) * 0.01); lever.rotation.x = go !== null ? 0.5 : 0; });
  },
};
