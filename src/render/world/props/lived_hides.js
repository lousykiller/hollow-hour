// Places to hide in the great hall. One rule for the whole house: slats or a parted curtain mean a child fits in there, and can see out.
// Lit from the outside while state.flags.hides_lit is set (P.parts.lit); never in the eyes of whoever is inside.
import { T, TAU, BONE, MOSS, DARK, MID, BLACK, mul, arc, tag } from './lived_kit.js';
import { MAHOG, OLD } from './entry_kit.js';
import { strokes } from '../paint.js'; import { RHYMES, rhymeAt } from '../../../shared/rhymes.js'; import { SCRIPT } from '../../../shared/script.js';
const AMBER = [2.0, 1.1, 0.42], EMBER = p => mul([1.25, 0.6, 0.2], 0.35 + 0.65 * Math.exp(-(((p[1] - 1.25) / 0.38) ** 2))), quad = (B, mat, a, b, d, color, n = 1) => B.surf(mat, (u, v) => a.map((q, i) => q + (b[i] - q) * u + (d[i] - q) * v), n, n, { color });

/** The parts that glow. fn draws them; halos go in there too. warm = [x, y, z] of the faint warmth in the gap that is always there: warm means safe. */
export function lit(P, warm, fn) {
  const n = P.part('lit', [0, 0, 0], fn, { hidden: true }), low = P.part('warm', [0, 0, 0], () => P.halo(...warm, 0.8, 'base', 0.32));
  P.update(S => { const out = !(S.me?.st === 'hidden' && S.me.hide === P.id), at = S.state.lesson?.at, on = !!S.flags.hides_lit && (!at || at[S.pid] === P.id); n.visible = out && on; low.visible = out && !on; }); // in the hiding lesson each player sees their own place lit, and the others only warm
}
/** Inner walls, seen only from inside: a box x0..x1, 0..y1, z0..z1 whose front (z0) has a hole [hx0, hy0, hx1, hy1]. */
export function inside(P, x0, x1, y1, z0, z1, [a, b, c, d], color = mul(MAHOG, 0.3)) {
  const { B } = P, m = 'wood', q = (p, u, v) => quad(B, m, p, u, v, color);
  q([x1, 0, z1], [x0, 0, z1], [x1, y1, z1]); q([x0, 0, z1], [x0, 0, z0], [x0, y1, z1]); q([x1, 0, z0], [x1, 0, z1], [x1, y1, z0]); q([x0, y1, z0], [x1, y1, z0], [x0, y1, z1]);
  const f = (u0, v0, u1, v1) => q([u0, v0, z0], [u1, v0, z0], [u0, v1, z0]); f(x0, 0, a, y1); f(c, 0, x1, y1); f(a, 0, c, b); f(a, d, c, y1);
}
/** Tilted slats between x0 and x1. Thin from inside, closed from above. */
export function slats(P, x0, x1, y0, y1, z, color, step = 0.105, gone = -1) {
  const { B } = P, n = Math.round((y1 - y0) / step);
  for (let i = 0; i < n; i++) if (![].concat(gone).includes(i)) B.at({ x: (x0 + x1) / 2, y: y0 + (i + 0.5) * (y1 - y0) / n, z, rx: -28, rz: P.rnd(-1.3, 1.3) }, () => B.box('wood', -(x1 - x0) / 2, -0.008, -0.034, (x1 - x0) / 2, 0.008, 0.034, { color: mul(color, P.rnd(0.8, 1.05)) }));
}

/** Three children, years apart: one who could not write straight yet, one with a nail and all night, one who had been taught. And Pip, in chalk. w: stroke in metres. */
const HANDS = { small: { wobble: 1.5, slant: 0.02, seed: 23, w: 0.0046, c: [0.44, 0.34, 0.22] }, nail: { wobble: 0.75, slant: -0.14, seed: 91, w: 0.003, c: [0.4, 0.35, 0.28], twice: 1 }, neat: { wobble: 0.22, slant: 0.2, seed: 5, w: 0.003, c: [0.44, 0.36, 0.26] }, chalk: { wobble: 0.6, slant: 0.05, seed: 41, w: 0.0065, c: [0.95, 0.93, 0.85] } };
/** The children's rhyme on the wood in front of whoever hides here (shared/rhymes.js). spot: where, facing +Z, its top left corner. wide: metres it may take. rows: how the words break. spot.pip: where she writes her answer, bigger than all of them. */
export function rhyme(P, hide, spot, wide, rows) {
  const R = RHYMES[hide]; if (!R) return; const put = (id, by, spot, wide, rows) => { const L = rows(SCRIPT[id]?.text || ''), H = HANDS[by], one = strokes(L, 8, H).flat(), size = 8 * wide / Math.max(...one.map(q => q[0]));
    return P.part('rhyme_' + id, [spot.x, spot.y, spot.z], b => { for (let k = 0; k <= (H.twice || 0); k++) for (const l of strokes(L, size, H)) b.tube('glowA', l.map(([x, y], i) => [x + k * 0.0035 * (i % 2 ? 1 : -1), y - size + k * 0.004, 0.002, H.w * (i && i < l.length - 1 ? 1 : 0.6)]), 3, { color: H.c });
      }, { ry: spot.ry || 0, rz: spot.rz || 0, hidden: true }); };
  const old = put(R.id, R.by, spot, wide, rows), pip = R.after && put(R.after, 'chalk', spot.pip, spot.pip.w, t => t.replace(', ', ',\n').replace('. ', '.\n').replace('QUIET, ', 'QUIET,\n')); let inn = false; // it is there when you climb in, or it is not: nothing appears in front of anybody
  P.update(S => { const now = S.me?.st === 'hidden' && S.me.hide === hide; if (now === inn && !S.snap) return; inn = now; const id = now ? rhymeAt(S.state, hide) : null; old.visible = !!id; if (pip) pip.visible = id === R.after; });
}
const oneRow = t => t, stack = t => t.replace(/ /g, '\n').replace('HUSH\nIS', 'HUSH IS').replace('RUN\nAND', 'RUN AND');

/** What only the one inside sees, in every hiding place that has no real gap: slats, or the fold of a screen, with the dark round it. a = the hide anchor. */
export function peephole(P, a) {
  const r = P.ry * Math.PI / 180, dx = a.x - P.pos[0], dz = a.z - P.pos[2], ex = dx * Math.cos(r) - dz * Math.sin(r), ez = dx * Math.sin(r) + dz * Math.cos(r) - a.peep, z = ez - 0.36, c = mul(P.type === 'potcupboard' ? [0.5, 0.56, 0.44] : MAHOG, 0.5);
  const n = P.part('peep', [ex, 0, z], b => { const wall = (x0, y0, x1, y1) => quad(b, 'wood', [x0, y0, 0], [x1, y0, 0], [x0, y1, 0], mul(c, 0.4)), board = (x0, x1, y0, y1, k = 1) => b.box('wood', x0, y0, -0.03, x1, y1, 0.02, { color: mul(c, k) });
    if (a.gap === 'grate') { // low down, on your stomach: a rough hole, two bars, and Pip's letter in chalk beside it
      const e = a.eye, k = a.hedge ? [0.1, 0.16, 0.1] : mul(c, 0.55), rim = [[-0.26, e - 0.22], [0.42, e - 0.21], [0.46, e + 0.02], [0.37, e + 0.17], [0.1, e + 0.21], [-0.2, e + 0.18], [-0.28, e + 0.05]];
      rim.forEach((q, i) => { const r = rim[(i + 1) % rim.length], o = v => [v[0] * 7, e + (v[1] - e) * 9, 0]; b.surf(a.hedge ? 'soot' : 'wood', (u, v) => { const A = [q[0] + (r[0] - q[0]) * u, q[1] + (r[1] - q[1]) * u, 0], O0 = o(q), O1 = o(r); return A.map((t, j) => t + (O0[j] + (O1[j] - O0[j]) * u - t) * v); }, 1, 1, { color: k }); b.surf(a.hedge ? 'soot' : 'wood', (u, v) => { const A = [r[0] + (q[0] - r[0]) * u, r[1] + (q[1] - r[1]) * u, 0], O0 = o(r), O1 = o(q); return A.map((t, j) => t + (O0[j] + (O1[j] - O0[j]) * u - t) * v); }, 1, 1, { color: k }); });
      for (const [x, l] of [[-0.08, 0.05], [0.22, -0.04]]) b.tube('iron', [[x, e - 0.32, -0.03, 0.013], [x + l, e, -0.045, 0.013], [x + l * 0.4, e + 0.33, -0.03, 0.013]], 5, { color: [0.5, 0.52, 0.6] });
      if (a.chalk) b.at({ x: -0.37, y: e - 0.02, z: 0.02, rz: 8 }, () => { const c = { color: [0.2, 0.19, 0.17] }; b.tube('glowA', [[-0.03, -0.075, 0, 0.0055], [-0.034, 0, 0.002, 0.007], [-0.03, 0.08, 0, 0.0055]], 4, c); b.tube('glowA', arc(8, t => [-0.032 + 0.066 * Math.sin(t * 3.1), 0.078 - 0.078 * t, 0, 0.0065 - 0.0015 * t]), 4, c); });
    } else if (a.gap === 'slats') { wall(-3, 0, -0.62, 3.4); wall(0.62, 0, 3, 3.4); wall(-0.62, 0, 0.62, 1.0); wall(-0.62, 2.12, 0.62, 3.4); for (const x of [-0.62, 0, 0.62]) board(x - 0.035, x + 0.035, 0.95, 2.16); board(-0.62, 0.62, 0.93, 1.0, 1.2); board(-0.62, 0.62, 2.1, 2.17, 1.2); slats(P, -0.6, 0.6, 1.0, 2.1, 0, mul(c, 1.2), 0.125, RHYMES[a.id] ? [4, 5] : 5); if (RHYMES[a.id]) { /* a plank over the gap instead of a slat, below the line of the goal on the screen. The kitchen's hider stands to one side */ const [x, y] = a.id === 'ki_hide_1' ? [-0.55, 1.59] : [-0.51, 1.632]; board(-0.6, 0.6, y, y + 0.1, 0.8); rhyme(P, a.id, { x, y: y + 0.078, z: 0.024 }, 1.0, oneRow); } }
    else for (const s of [-1, 1]) b.at({ x: s * 0.2, ry: s * 24 }, () => { b.box('lacquer', s < 0 ? -1.5 : 0, 0, -0.012, s < 0 ? 0 : 1.5, 3.4, 0.012, { color: [0.16, 0.13, 0.15] }); b.box('lacquer', -0.02, 0, -0.02, 0.02, 3.4, 0.02, { color: [0.36, 0.3, 0.32] }); if (s < 0) rhyme(P, a.id, { x: -0.2 - 0.47 * 0.914 - 0.006, y: 1.72, z: -0.47 * 0.407 + 0.013, ry: -24 }, 0.36, stack); });
  }, { hidden: true });
  P.update(S => { n.visible = S.me?.st === 'hidden' && S.me.hide === a.id; });
}

/** Two long curtains on a bent pole that nobody has opened or shut since. The boots under the hem have been hiding for a hundred years. */
function lv_curtain(P) {
  const { B, w, h } = P, X = w / 2, Z = -0.17, c = MOSS;
  B.tube('brass', arc(6, t => [(t - 0.5) * (w + 0.34), h - 0.02 - 0.035 * Math.sin(t * 3.14), Z, 0.02]), 5, { color: OLD }); for (const s of [-1, 1]) B.lathe('brass', s * (X + 0.19), h - 0.06, Z, [[0, 0], [0.045, 0.045], [0.02, 0.08], [0, 0.13]], 6, { color: OLD });
  // gap: narrow at the pole, wide at a child's eyes, nearly shut at the floor
  const gap = t => 0.03 + 0.23 * Math.exp(-(((t - 0.5) / 0.27) ** 2)), mid = 0.1;
  for (const s of [-1, 1]) B.surf('velvet', (u, v) => { const t = 1 - v, a = s < 0 ? -X - 0.05 * t : mid + gap(t) * (1 + 0.1 * s), b = s < 0 ? mid - gap(t) : X + 0.05 * t, x = a + (b - a) * u, k = s < 0 ? u : 1 - u; return [x, 0.015 + (h - 0.05) * v - 0.03 * Math.sin(u * 3.14) * (v > 0.9 ? 1 : 0), Z + 0.045 * Math.sin(u * 27 + s) * (0.5 + 0.5 * t) - (t > 0.93 ? 0.07 : 0) - 0.05 * k * Math.sin(t * 3.14)]; }, 16, 7, { color: p => mul(c, 0.42 + 0.3 * Math.min(1, p[1] / h) + 0.14 * Math.sin(p[0] * 40)) });
  B.surf('velvet', (u, v) => [(u - 0.5) * (w + 0.2), h + 0.05 - (0.24 + 0.08 * Math.abs(Math.sin(u * 9.4))) * (1 - v), Z - 0.075 - 0.02 * Math.sin(u * 30)], 18, 1, { color: mul(c, 0.7) });
  for (const x of [-0.42, -0.24]) B.at({ x, y: 0, z: Z - 0.1, ry: x < -0.3 ? 12 : -7 }, () => { B.pillow('leather', 0, 0.045, -0.02, 0.07, 0.08, 0.2, { color: BLACK, nu: 7, nv: 4 }); B.lathe('leather', 0, 0.04, 0.06, [[0.042, 0], [0.046, 0.15], [0.034, 0.16]], 7, { color: BLACK }); });
  // a lantern on a hook at the edge
  const L = [X + 0.02, 1.62, Z - 0.12]; B.tube('iron', [[L[0], 1.95, Z + 0.1, 0.012], [L[0], 1.98, L[2], 0.01], [L[0], 1.87, L[2], 0.008]], 5, { color: BLACK }); B.lathe('iron', L[0], L[1] + 0.17, L[2], [[0.085, 0], [0.03, 0.07], [0, 0.09]], 6, { color: BLACK }); B.lathe('iron', L[0], L[1] - 0.05, L[2], [[0, 0], [0.075, 0], [0.075, 0.03], [0, 0.03]], 6, { color: BLACK });
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.78; B.tube('iron', [[L[0] + Math.cos(a) * 0.068, L[1] - 0.03, L[2] + Math.sin(a) * 0.068, 0.007], [L[0] + Math.cos(a) * 0.072, L[1] + 0.18, L[2] + Math.sin(a) * 0.072, 0.007]], 3, { color: BLACK }); }
  B.lathe('porcelain', L[0], L[1] - 0.02, L[2], [[0.022, 0], [0.018, 0.09], [0, 0.09]], 6, { color: BONE });
  lit(P, [0.1, 1.4, Z - 0.05], b => { b.lathe('glowA', L[0], L[1] - 0.015, L[2], [[0.045, 0], [0.056, 0.09], [0.046, 0.18]], 6, { color: AMBER }); P.halo(L[0], L[1] + 0.1, L[2] - 0.06, 1.5, 'base', 1.1); P.halo(0.1, 1.45, Z - 0.1, 1.2, 'base', 0.8); });
}

/** The cupboard under the other stairs: two slatted doors, one slat long gone, brooms and nobody. */
function lv_slats(P) {
  const { B, w, h, d } = P, X = w / 2, D = d / 2, c = mul(MAHOG, 0.62), y0 = 0.86, y1 = h - 0.16, zs = -D + 0.035;
  for (const s of [-1, 0, 1]) B.cut('wood', [[s * X - 0.04, 0], [s * X + 0.04, 0], [s * X + 0.036, h - 0.02 + s * 0.03], [s * X - 0.036, h + s * 0.03]], -D, -D + 0.075, { color: mul(c, s ? 1 : 0.85), back: true });
  B.cut('wood', [[-X - 0.07, h - 0.09], [X + 0.07, h - 0.05], [X + 0.05, h + 0.07], [0, h + 0.05], [-X - 0.05, h + 0.02]], -D - 0.015, -D + 0.075, { color: c, back: true }); B.box('wood', -X, 0, -D + 0.01, X, 0.1, D, { color: mul(c, 0.7) }); B.box('wood', -X, y0 - 0.08, -D + 0.005, X, y0, D, { color: c });
  for (const s of [-1, 1]) { const a = s < 0 ? -X + 0.04 : 0.04, b = s < 0 ? -0.04 : X - 0.04; for (let i = 0; i < 4; i++) { const l = a + (b - a) * i / 4 + 0.004, r = a + (b - a) * (i + 1) / 4 - 0.004; B.box('wood', l, 0.1, -D + 0.02 + 0.006 * (i & 1), r, y0 - 0.08, -D + 0.05, { color: mul(c, 0.8 + 0.12 * ((i * 3 + (s > 0)) % 3)) }); } slats(P, a - 0.01, b + 0.01, y0 + 0.01, y1 + 0.06, zs, mul(c, 1.15), 0.112, s > 0 ? 4 : -1);
    B.pillow('brass', s * 0.045, 0.98, -D - 0.02, 0.035, 0.035, 0.04, { e: 1, nu: 6, nv: 4, color: OLD }); for (const y of [0.35, 1.6]) B.box('iron', s * (X - 0.06) - 0.05, y, -D + 0.005, s * (X - 0.06) + 0.05, y + 0.035, -D + 0.02, { color: [0.5, 0.48, 0.5] }); }
  quad(B, 'soot', [X, y0, D - 0.004], [-X, y0, D - 0.004], [X, y1 + 0.08, D - 0.004], [0.16, 0.15, 0.2]); // the dark between the slats, from outside only
  B.tube('oak', [[X - 0.16, 0, -D - 0.09, 0.016], [X + 0.03, 1.5, -D - 0.03, 0.014]], 5, { color: MID }); B.lathe('wicker', X - 0.165, 0.0, -D - 0.09, [[0.1, 0], [0.075, 0.16], [0.02, 0.27]], 8, { color: [0.75, 0.62, 0.38] }); // a broom left against it
  inside(P, -1.15, 1.15, 2.6, D + 0.02, 1.35, [-X + 0.03, 0, X - 0.03, h - 0.06], mul(MAHOG, 0.34)); rhyme(P, P.id, { x: X + 0.02, y: 1.95, z: D + 0.024, pip: { x: 1.142, y: 1.86, z: D + 0.12, ry: -90, w: 0.8 } }, 0.42, stack);
  // boarded off under the stairs: what you see from the coat closet end
  B.surf('panel', (u, v) => [-1.15 - 0.02, 4.55 * v, 0.03 + (1 - u) * 2.38], 5, 4, { color: mul(MAHOG, 0.4) });
  lit(P, [0.1, 1.35, -D - 0.06], b => { quad(b, 'glowA', [X - 0.03, y0, D - 0.012], [-X + 0.03, y0, D - 0.012], [X - 0.03, y1 + 0.07, D - 0.012], EMBER, 5); P.halo(-0.34, 1.4, -D - 0.1, 1.2, 'base', 0.7); P.halo(0.34, 1.4, -D - 0.1, 1.2, 'base', 0.7); });
}

/** Every glove ever left behind at a party, one of each. Something inside is still holding the door. */
function lv_gloves(P) {
  const { B, w, h, d } = P, X = w / 2, D = d / 2, c = p => mul([0.3, 0.36, 0.4], 0.75 + 0.35 * Math.min(1, p[1] / 1.6)), dk = [0.17, 0.18, 0.22], top = h - 0.2, bot = 0.2, xm = -0.02;
  for (const s of [-1, 1]) B.box('wood', s > 0 ? X - 0.035 : -X, 0.06, -D, s > 0 ? X : -X + 0.035, top, D, { color: c }); B.box('wood', -X, 0, -D - 0.02, X, bot, D, { color: c }); B.box('wood', -X + 0.03, bot, D - 0.02, X - 0.03, top, D, { color: dk }); B.box('wood', -X, top - 0.02, -D, X, top + 0.02, D, { color: c });
  B.cut('wood', [[-X - 0.06, top], [X + 0.06, top + 0.02], [X + 0.09, top + 0.12], [X * 0.5, top + 0.16], [0, top + 0.27], [-X * 0.5, top + 0.15], [-X - 0.08, top + 0.1]], -D - 0.05, -D + 0.02, { color: [0.36, 0.43, 0.47], back: true });
  // shut door with slats (-x), open door on the +x side
  const y0 = 1.02, y1 = top - 0.1; B.box('wood', -X + 0.03, bot, -D, xm, y0, -D + 0.03, { color: c }); B.box('wood', -X + 0.03, y1, -D, xm, top, -D + 0.03, { color: c }); for (const [a, b] of [[-X + 0.03, -X + 0.075], [xm - 0.045, xm]]) B.box('wood', a, y0, -D, b, y1, -D + 0.03, { color: c }); slats(P, -X + 0.07, xm - 0.04, y0, y1, -D + 0.02, [0.36, 0.43, 0.47], 0.115);
  const W = X - xm - 0.04; B.at({ x: X - 0.02, y: 0, z: -D + 0.01, ry: 0 }, () => B.at({ ry: -80 }, () => { B.box('wood', -W, bot + 0.01, -0.03, 0, top - 0.02, 0, { color: c }); B.box('wood', -W + 0.06, bot + 0.1, -0.04, -0.06, 0.95, -0.03, { color: mul([0.3, 0.36, 0.4], 1.2) });
    for (let i = 0; i < 6; i++) glove(P, -W + 0.09 + (i % 3) * 0.12, 1.72 - (i > 2 ? 0.42 : 0) - 0.03 * (i % 2), 0.02, P.rnd(-14, 14), [[0.5, 0.42, 0.3], [0.36, 0.08, 0.08], [0.75, 0.7, 0.6], [0.1, 0.12, 0.2], [0.24, 0.27, 0.13], [0.6, 0.42, 0.12]][i], i === 1 || i === 5); B.pillow('brass', -W + 0.05, 1.05, -0.05, 0.035, 0.035, 0.035, { e: 1, nu: 6, nv: 4, color: OLD }); }));
  const s = tag(P, 'gloves', T.gloves, 104, 30, { bg: '#cdbb8e' }); B.at({ x: -X + 0.25, y: 0.82, z: -D - 0.004, rz: 2 }, () => B.card('paint', s, 0, 0, 0, 0.36, 0.105));
  // four fingers round the edge of the shut door
  for (let i = 0; i < 4; i++) B.tube('leather', [[xm - 0.07 + 0.008 * (i % 2), 1.36 - i * 0.03, -D - 0.013, 0.012], [xm - 0.01, 1.365 - i * 0.03, -D - 0.018, 0.0145], [xm + 0.012, 1.365 - i * 0.03, -D + 0.02, 0.0145], [xm - 0.01, 1.36 - i * 0.03, -D + 0.05, 0.012]], 5, { color: [0.8, 0.75, 0.66] });
  // an oil lamp on top
  const ly = top + 0.02, lx = -0.2; B.lathe('brass', lx, ly, 0.02, [[0.08, 0], [0.03, 0.03], [0.075, 0.09], [0.03, 0.14], [0, 0.14]], 8, { color: OLD }); B.lathe('glass', lx, ly + 0.14, 0.02, [[0.03, 0], [0.058, 0.07], [0.028, 0.22]], 8, {});
  lit(P, [0.16, 1.4, -D], b => { b.lathe('glowA', lx, ly + 0.15, 0.02, [[0.012, 0], [0.034, 0.05], [0, 0.14]], 6, { color: AMBER }); quad(b, 'glowA', [xm - 0.04, y0, D - 0.03], [-X + 0.07, y0, D - 0.03], [xm - 0.04, y1, D - 0.03], EMBER, 5); P.halo(lx, ly + 0.2, -0.05, 1.5, 'base', 1.1); P.halo(-0.2, 1.5, -D - 0.1, 1.1, 'base', 0.6); });
}
function glove(P, x, y, z, rz, c, child) { const { B } = P, k = child ? 0.7 : 1; B.at({ x, y, z, rz, s: k }, () => { B.pillow('leather', 0, -0.09, 0, 0.08, 0.12, 0.03, { color: c, nu: 6, nv: 3 }); for (let i = 0; i < 4; i++) B.tube('leather', [[-0.03 + i * 0.02, -0.14, 0, 0.011], [-0.036 + i * 0.024, -0.2 - (i === 1 || i === 2 ? 0.02 : 0), 0.008, 0.008]], 4, { color: c }); B.tube('leather', [[0.036, -0.08, 0, 0.012], [0.066, -0.14, 0.008, 0.009]], 4, { color: c }); B.box('leather', -0.042, -0.035, -0.012, 0.042, 0.01, 0.012, { color: mul(c, 0.6) }); }); }

export default { lv_curtain, lv_slats, lv_gloves };
