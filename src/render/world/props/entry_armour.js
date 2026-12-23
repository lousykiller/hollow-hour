// The suit of armour. In the hall it stands on its plinth; after a scare it hides somewhere sillier (sim: puz.armour). Give a prop the id ar_2 .. ar_5 and it is that hiding place.
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { TAU, GOLD, WALNUT, mul, arc, clamp, turn, looks, bearing, ribbon } from './entry_kit.js';
import { fronds } from './entry_shared.js';

const IRON = [1.45, 1.5, 1.65], DARK = [0.8, 0.8, 0.92], AS = { ar_2: 'curtain', ar_3: 'plant', ar_4: 'coats', ar_5: 'dance' };
const ball = (b, x, y, z, w, h, d, c = IRON, e = 0.85, mat = 'iron') => b.pillow(mat, x, y, z, w, h, d, { e, nu: 10, nv: 6, color: c });
const limb = (b, pts, c = IRON, mat = 'iron') => b.tube(mat, pts, 8, { color: c });

/** Legs, body and arms standing at y 0, facing -Z. o.arms: 'guard' holds the axe, 'shy' covers its face, 'dance' waltzes with nobody. */
function suit(P, b, o = {}) {
  for (const s of [-1, 1]) { const x = s * 0.125, k = o.arms === 'shy' ? -s * 0.03 : s * 0.02, dz = o.arms === 'dance' ? s * 0.09 : 0;
    ball(b, x + k, 0.05, -0.05 + dz, 0.115, 0.1, 0.28); ball(b, x + k, 0.075, 0.02 + dz, 0.12, 0.13, 0.13, DARK); for (let i = 0; i < 3; i++) b.box('iron', x + k - 0.05, 0.075 - i * 0.012, -0.1 - i * 0.035 + dz, x + k + 0.05, 0.085 - i * 0.012, -0.075 - i * 0.035 + dz, { color: DARK });
    limb(b, [[x + k, 0.09, 0.02 + dz, 0.054], [x + k, 0.2, 0.025 + dz, 0.07], [x + k * 0.6, 0.34, 0.03 + dz, 0.074], [x, 0.44, 0.005 + dz * 0.6, 0.056]]); ball(b, x, 0.475, -0.015 + dz * 0.5, 0.15, 0.13, 0.15); b.lathe('brass', x, 0.475, -0.09 + dz * 0.5, [[0, -0.02], [0.024, 0], [0, 0.02]], 7, { color: GOLD });
    limb(b, [[x, 0.52, 0.0 + dz * 0.4, 0.062], [x + s * 0.01, 0.68, 0, 0.084], [x - s * 0.01, 0.86, 0, 0.09]]); }
  b.at({ s: [1, 1, 0.78] }, () => { for (let i = 0; i < 4; i++) b.lathe('iron', 0, 0.76 + i * 0.065, 0, [[0.235 - i * 0.017, 0], [0.24 - i * 0.017, 0.014], [0.2 - i * 0.014, 0.078]], 14, { color: i & 1 ? DARK : IRON }); b.lathe('leather', 0, 1.0, 0, [[0.172, 0], [0.178, 0.012], [0.178, 0.045], [0.17, 0.055]], 14, { color: [0.25, 0.12, 0.07] }); });
  b.box('brass', -0.028, 1.0, -0.15, 0.028, 1.055, -0.136, { color: GOLD });
  b.pillow('iron', 0, 1.245, 0, 0.44, 0.47, 0.33, { e: 0.72, nu: 18, nv: 10, color: IRON, f: p => { const t = clamp((1.12 - p[1]) / 0.12); return [p[0] * (1 - 0.18 * t), p[1], p[2] - (p[2] < -0.05 ? 0.05 * (1 - Math.min(1, Math.abs(p[0]) * 7)) : 0)]; } }); // ridged breastplate
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.tube('brass', arc(5, t => [s * (0.03 + 0.13 * t), 1.4 - i * 0.055 - 0.05 * t * t, -0.186 + 0.055 * t * t - i * 0.004, 0.004]), 3, { color: GOLD });
  b.lathe('iron', 0, 1.44, 0, [[0.15, 0], [0.115, 0.03], [0.095, 0.06], [0.108, 0.075]], 12, { color: DARK });
  for (const s of [-1, 1]) { ball(b, s * 0.255, 1.4, 0, 0.21, 0.19, 0.24, IRON, 0.8); for (let i = 1; i < 3; i++) ball(b, s * (0.27 + i * 0.012), 1.4 - i * 0.058, 0, 0.17, 0.075, 0.2, i & 1 ? DARK : IRON, 0.8); b.tube('brass', arc(6, t => [s * (0.255 + 0.09 * Math.cos(t * Math.PI)), 1.36, -0.115 * Math.sin(t * Math.PI) - 0.008, 0.007]), 4, { color: GOLD });
    const g = o.arms, S = [s * 0.29, 1.3, 0], E = g === 'shy' ? [s * 0.3, 1.13, -0.16] : g === 'dance' ? (s < 0 ? [-0.42, 1.28, -0.1] : [0.34, 1.12, -0.2]) : s < 0 ? [-0.36, 1.09, 0.02] : [0.37, 1.12, -0.03], H = g === 'shy' ? [s * 0.075, 1.52, -0.23] : g === 'dance' ? (s < 0 ? [-0.62, 1.42, -0.22] : [0.12, 1.12, -0.36]) : s < 0 ? [-0.31, 0.88, -0.09] : [0.3, 1.02, -0.2];
    limb(b, [[...S, 0.06], [...E, 0.05]]); ball(b, ...E, 0.115, 0.115, 0.12, DARK); limb(b, [[...E, 0.045], [E[0] * 0.25 + H[0] * 0.75, E[1] * 0.25 + H[1] * 0.75, E[2] * 0.25 + H[2] * 0.75, 0.06], [...H, 0.05]]); ball(b, ...H, 0.09, 0.1, 0.09); for (let i = 0; i < 4; i++) ball(b, H[0] + (g === 'shy' ? (i - 1.5) * 0.024 : 0), H[1] + (g === 'shy' ? 0.06 : -0.03 + i * 0.021), H[2] - (g === 'shy' ? 0.02 : 0.045), g === 'shy' ? 0.022 : 0.075, g === 'shy' ? 0.09 : 0.022, 0.03, DARK, 0.9); }
  if (o.arms === 'guard') { b.tube('wood', [[0.3, 0, -0.245, 0.015], [0.3, 1.86, -0.245, 0.013]], 6, { color: [0.5, 0.32, 0.22] }); b.cut('iron', [[0.31, 1.52], [0.42, 1.43], [0.485, 1.52], [0.5, 1.63], [0.47, 1.74], [0.4, 1.78], [0.31, 1.68]], -0.256, -0.236, { color: [1.8, 1.8, 1.95] }); b.cut('iron', [[0.29, 1.56], [0.17, 1.6], [0.29, 1.65]], -0.256, -0.236, { color: IRON }); b.lathe('iron', 0.3, 1.72, -0.245, [[0.02, 0], [0.024, 0.04], [0.012, 0.1], [0, 0.21]], 6, { color: [1.8, 1.8, 1.95] }); b.lathe('linen', 0.3, 1.44, -0.245, [[0.045, 0], [0.02, 0.07], [0.015, 0.08]], 7, { color: [0.5, 0.06, 0.06] }); }
}
/** Helmet with a pointed visor, a slit, and two small worried lights inside. Pivot at the neck. */
function helmet(P, b, o = {}) {
  b.lathe('iron', 0, 0, 0, [[0.1, -0.015], [0.115, 0.01], [0.1, 0.03]], 12, { color: DARK }); b.pillow('iron', 0, 0.155, 0.012, 0.245, 0.3, 0.285, { e: 0.88, nu: 14, nv: 9, color: IRON }); b.box('soot', -0.085, 0.165, -0.142, 0.085, 0.19, -0.1, { color: [0.03, 0.03, 0.04] });
  b.pillow('iron', 0, 0.105, -0.075, 0.2, 0.13, 0.2, { e: 0.75, nu: 12, nv: 7, color: IRON, f: p => p[2] < -0.1 ? [p[0] * (1 + (p[2] + 0.1) * 5.5), p[1] - (p[2] + 0.1) * 0.1, p[2] * 1.12] : p }); b.pillow('iron', 0, 0.225, -0.05, 0.225, 0.075, 0.2, { e: 0.7, nu: 12, nv: 6, color: DARK });
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) b.box('soot', s * 0.052 - 0.004 + i * s * 0.009, 0.06, -0.165 + i * 0.022, s * 0.052 + 0.004 + i * s * 0.009, 0.12, -0.15 + i * 0.022, { color: [0.05, 0.05, 0.06] }); b.at({ x: s * 0.12, y: 0.17, z: 0.01, rz: -s * 90 }, () => b.lathe('brass', 0, 0, 0, [[0.034, -0.005], [0.03, 0.012], [0, 0.018]], 9, { color: GOLD })); }
  b.tube('iron', arc(8, t => [0, 0.17 + Math.sin(t * Math.PI * 0.75 + 0.5) * 0.15, 0.015 - Math.cos(t * Math.PI * 0.75 + 0.5) * 0.15, 0.014]), 5, { color: DARK });
  if (!o.bare) for (let i = 0; i < 5; i++) ribbon(b, 'velvet', arc(7, t => [Math.sin(i * 1.7) * 0.03 * t, 0.31 + 0.16 * Math.sin(t * 2.4) * (1 - 0.1 * i), 0.05 + t * (0.2 + i * 0.025), 0.03 * Math.sin(Math.PI * (0.15 + t * 0.85)) + 0.004]), [1, 0, 0], { color: mul([0.55, 0.05, 0.06], 0.75 + i * 0.12), one: true });
  for (const s of [-1, 1]) P.part(null, [0, 0, 0], q => q.pillow('glowA', s * 0.04, 0.178, -0.135, 0.022, 0.016, 0.01, { e: 1, nu: 6, nv: 4, color: [0.75, 0.62, 0.3] }));
}
/** What it is pretending to be. */
const HIDE = {
  curtain(P, b) { const c = [0.36, 0.03, 0.06]; b.surf('velvet', (u, v) => { const a = (u - 0.5) * 1.5 * Math.PI, f = 0.03 * Math.sin(u * 44) * (1 - v * 0.6); return [-Math.sin(a) * (0.43 + f), 1.02 + 1.2 * v, 0.1 - Math.cos(a) * (0.36 + f)]; }, 40, 5, { color: c }); b.tube('brass', [[-0.5, 2.24, 0.0, 0.016], [0.5, 2.24, 0.0, 0.016]], 6, { color: GOLD }); },
  plant(P) { P.B.at({ x: 0.04, y: 1.02, z: -0.33, s: 0.9 }, () => fronds(P, 0, 0, 0, 0.1, 0.2, 8, { glaze: [0.5, 0.18, 0.1] })); },
  coats(P, b) { for (const [s, c] of [[-1, [0.2, 0.22, 0.34]], [1, [0.46, 0.3, 0.14]]]) { b.surf('velvet', (u, v) => { const a = u * TAU, r = 0.1 + 0.075 * (1 - v) + 0.012 * Math.sin(a * 5); return [s * (0.31 + 0.05 * (1 - v)) + Math.sin(a) * r, 0.62 + 0.8 * v, Math.cos(a) * r * 1.4]; }, 18, 5, { color: c }); } b.surf('velvet', (u, v) => { const a = u * TAU; return [0.02 + Math.sin(a) * (0.13 + 0.02 * v), 1.4 + 0.1 * v, Math.cos(a) * 0.13]; }, 14, 2, { color: [0.6, 0.12, 0.1] }); },
  dance() {},
};
/** o.stand false: no plinth. */
export function armour(P) {
  const { B } = P, T = WORLD_TEXT.entry, as = AS[P.id], home = P.id === 'fo_armour', base = as ? 0 : 0.12;
  if (!as) { B.bevel('stone', -P.w / 2, 0, -P.d / 2, P.w / 2, 0.07, P.d / 2, 0.012, { color: [0.4, 0.34, 0.36] }); B.bevel('wood', -P.w / 2 + 0.04, 0.07, -P.d / 2 + 0.04, P.w / 2 - 0.04, 0.12, P.d / 2 - 0.04, 0.012, { color: WALNUT }); }
  if (home) { const r = P.paint('backsoon', 64, 34, (g, w, h) => { g.fillStyle = '#dccfa9'; g.fillRect(0, 0, w, h); write(g, T.backSoon, w / 2, 15, 9.5, { align: 'center', width: 1.3, lead: 1.35, color: '#3b2a55' }); }); P.part('note', [0, 0.121, 0], b => b.at({ ry: 12 }, () => b.flatCard('paint', r, 0, 0.002, 0, -0.34, -0.19)), { hidden: true }); }
  const all = P.part('suit', [0, base, 0], () => {
    const pose = as === 'dance' ? 'dance' : as ? 'shy' : 'guard'; if (as === 'curtain') B.at({}, () => {}); suit(P, P.B, { arms: pose }); P.part('helm', [0, 1.505, 0], b => helmet(P, b, { bare: as === 'coats' })); if (as) HIDE[as](P, P.B);
    if (as === 'coats') P.B.at({ x: 0.1, y: 1.83, z: 0.02, rz: -14 }, b => { b.lathe('linen', 0, 0, 0, [[0.2, 0], [0.2, 0.01], [0.12, 0.018], [0.115, 0.12], [0.09, 0.14], [0, 0.13]], 16, { color: [0.16, 0.13, 0.13] }); });
  });
  all.scale.set(0.86, 1.13, 0.86); // too tall and too thin for anyone
  const helm = P.parts.helm, idx = as ? +P.id[3] - 1 : home ? 0 : -1; let y = 0, drop = 0;
  P.update(S => {
    const z = S.puz.armour, here = idx < 0 || (z ? z.i === idx : idx === 0); all.visible = here; if (home) P.parts.note.visible = !here; if (!here) { drop = 0; return; }
    const flee = z?.st === 'flee' && idx >= 0; drop = flee ? Math.min(1, drop + S.dt / 2.3) : 0; const j = flee ? 1 : 0, w = Math.sin(S.t * 24) * 0.05 * j;
    all.rotation.set(0, j * drop * 5 + (as === 'dance' ? Math.sin(S.t * 0.8) * 0.35 : 0), w); all.position.set(w * 0.4, base + j * Math.abs(Math.sin(S.t * 11)) * 0.13 + (as === 'dance' ? Math.abs(Math.sin(S.t * 1.6)) * 0.02 : 0), j * -drop * drop * 0.2);
    // looks at you until you look back, then faces front and tries not to shake
    const q = S.near(9), seen = q && looks(q, P.pos[0], P.pos[2], 0.72), want = q && !seen ? clamp(bearing(P, q.x, q.z), -1.35, 1.35) : 0; y = turn(y, want, S.dt * (seen ? 7 : 1.6)); helm.rotation.set(as ? 0.14 : 0, y, seen && S.dist < 3.5 ? 0.025 * Math.sin(S.t * 38) : 0);
  });
}
export default { armour };
