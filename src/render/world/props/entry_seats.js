// Chairs, sofas, benches, stools. The front (where your knees go) faces -Z.
import { TAU, WALNUT, MAHOG, EBONY, GOLD, mul, mix, clamp, arc, looks, twist, ribbon, book, crooked } from './entry_kit.js';

import { strings } from './strings.js';
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { seatOf } from './entry_dining.js';
const OX = [0.42, 0.045, 0.07], MOSS = [0.1, 0.24, 0.15], INK = [0.08, 0.12, 0.24], OCHRE = [0.5, 0.3, 0.08];
const nails = (B, pts, r = 0.008) => { for (const [x, y, z] of pts) B.lathe('brass', x, y, z, [[r, -r * 0.6], [r * 0.7, r * 0.5], [0, r * 0.7]], 5, { color: GOLD }); };

/** Carved back board: arched crest with a moon cut out of it. */
function crest(B, mat, w, y0, y1, z, th, color, o = {}) {
  const pts = [[-w / 2, y0], [w / 2, y0], [w / 2, y1 - 0.06], [w / 2 + 0.012, y1 - 0.02], [w * 0.36, y1 - 0.012], [w * 0.2, y1 + 0.022], [0.03, y1 + 0.05], [0, y1 + 0.07], [-0.03, y1 + 0.05], [-w * 0.2, y1 + 0.022], [-w * 0.36, y1 - 0.012], [-w / 2 - 0.012, y1 - 0.02], [-w / 2, y1 - 0.06]];
  const r = o.moon || 0, cy = o.my ?? (y0 + y1) / 2, moon = r ? [arc(10, t => { const a = -1.9 + t * 3.8 + Math.PI; return [Math.cos(a) * r, cy + Math.sin(a) * r]; }).concat(arc(8, t => { const a = 1.5 - t * 3 + Math.PI; return [r * 0.42 + Math.cos(a) * r * 0.84, cy + Math.sin(a) * r * 0.84]; }))] : [];
  B.cut(mat, pts, z, z + th, { color, holes: moon });
}

/** Dining chair: turned legs, tall splat, velvet seat. o.arms = head of the table, o.kid = Pip's: smaller, scuffed, books to sit on. */
function diningchair(P) {
  const { B, h, d } = P, kid = P.o.kid, w = kid ? P.w * 0.84 : P.w, c = mul(P.o.wood || [0.7, 0.46, 0.36], P.rnd(0.9, 1.1)), hi = mul(c, 1.35), sy = kid ? 0.55 : 0.45, vel = P.o.tint || OX, lean = P.rnd(-1.5, 1.5);
  const scuff = p => p[1] < 0.3 && kid ? mix(c, [1.5, 1.2, 0.95], clamp(0.35 + Math.sin(p[0] * 60) * 0.5)) : c;
  B.at({ ry: lean }, () => {
    for (const x of [-w / 2 + 0.035, w / 2 - 0.035]) { B.post('wood', x, 0, sy, -d / 2 + 0.045, 0.027, 'baluster', { color: scuff }); B.tube('wood', [[x, 0, d / 2 - 0.02, 0.018], [x, sy, d / 2 - 0.055, 0.024], [x * 0.97, h - 0.1, d / 2 - 0.025, 0.02]], 6, { color: scuff }); B.lathe('wood', x * 0.97, h - 0.1, d / 2 - 0.025, [[0.02, 0], [0.03, 0.02], [0.014, 0.045], [0.022, 0.065], [0, 0.085]], 7, { color: hi }); }
    for (const [y, z] of kid ? [[0.14, -d / 2 + 0.045], [0.26, -d / 2 + 0.045], [0.2, d / 2 - 0.035]] : [[0.17, d / 2 - 0.03]]) B.tube('wood', [[-w / 2 + 0.04, y, z, 0.012], [0, y - (kid ? 0.012 : 0), z, 0.011], [w / 2 - 0.04, y, z, 0.012]], 5, { color: scuff });
    for (const x of [-w / 2 + 0.035, w / 2 - 0.035]) B.tube('wood', [[x, 0.13, -d / 2 + 0.05, 0.011], [x, 0.13, d / 2 - 0.03, 0.011]], 5, { color: scuff });
    B.bevel('wood', -w / 2 + 0.01, sy - 0.06, -d / 2 + 0.015, w / 2 - 0.01, sy, d / 2 - 0.03, 0.012, { color: c });
    B.pillow('linen', 0, sy + 0.015, -0.015, w - 0.05, 0.085, d - 0.09, { e: 0.32, nu: 12, nv: 5, color: p => mul(vel, 0.75 + (p[1] - sy) * 7) });
    const by = sy + 0.12, zb = d / 2 - 0.055; crest(B, 'wood', w - 0.05, h - 0.2, h - 0.07, zb, 0.026, hi, { moon: 0.036, my: h - 0.105 });
    B.cut('wood', [[-0.05, by - 0.02], [0.05, by - 0.02], [0.035, by + 0.05], [0.085, h - 0.36], [0.05, h - 0.19], [-0.05, h - 0.19], [-0.085, h - 0.36], [-0.035, by + 0.05]], zb + 0.004, zb + 0.02, { color: c, holes: [[[0, by + 0.09], [0.018, h - 0.4], [0, h - 0.3], [-0.018, h - 0.4]]] });
    for (const s of [-1, 1]) B.tube('wood', [[s * (w / 2 - 0.13), by - 0.02, zb + 0.012, 0.008], [s * (w / 2 - 0.1), (by + h) / 2 - 0.1, zb + 0.012, 0.008], [s * (w / 2 - 0.13), h - 0.19, zb + 0.012, 0.008]], 4, { color: c });
    B.box('wood', -w / 2 + 0.05, by - 0.045, zb + 0.004, w / 2 - 0.05, by - 0.015, zb + 0.024, { color: hi });
    if (P.o.arms) for (const s of [-1, 1]) { const x = s * (w / 2 - 0.025); B.tube('wood', [[x, sy + 0.24, zb + 0.01, 0.018], [x + s * 0.015, sy + 0.25, 0, 0.02], [x + s * 0.02, sy + 0.23, -d / 2 + 0.09, 0.026], [x + s * 0.01, sy + 0.19, -d / 2 + 0.06, 0.018]], 6, { color: hi }); B.tube('wood', [[x, sy - 0.02, -d / 2 + 0.13, 0.016], [x + s * 0.02, sy + 0.23, -d / 2 + 0.1, 0.014]], 5, { color: c }); }
    if (kid) { book(B, 0.01, sy + 0.05, -0.02, 0.3, 0.05, 0.24, [0.1, 0.2, 0.3], 8); book(B, -0.01, sy + 0.1, -0.015, 0.26, 0.045, 0.21, [0.42, 0.1, 0.08], -6); B.pillow('linen', 0, sy + 0.17, -0.015, 0.3, 0.07, 0.27, { e: 0.45, nu: 10, nv: 5, color: [0.8, 0.5, 0.1] }); }
  });
}

const chair = crooked(diningchair, { from: 0.5, tall: 1.5, top: 0.14, foot: 0.12, lean: 0.07, back: 0.12 });
/** The four chairs that matter slide back, a little, when their card is right. On Nanny's, a cushion has been waiting since 1926. */
const KEYS = { di_seat_1: ['n', 'alistair'], di_seat_2: ['s', 'odette'], di_seat_3: ['w', 'nettle'], di_seat_4: ['e', 'pip'] };
function keychair(P) {
  const k = KEYS[P.id]; if (!k) return chair(P); const all = P.part('all', [0, 0, 0], () => chair(P)); let out = 0, neat = 0, knock = 0;
  const ends = k[0] === 'n' || k[0] === 's', side = k[0] === 'n' ? -1 : 1, hers = S => ends && ((S.state.settings?.again | 0) > 0) === (k[0] === 'n'); // Mother's chair: by the south end, or the north on a second night
  P.update(S => {
    const mine = hers(S), done = !!S.flags.places_done, ok = done || S.puz.places?.seats?.[k[0]] === seatOf(S, k[0]), e = S.snap || S.fresh ? 1 : Math.min(1, S.dt * 2.5);
    out += ((ok && !(mine && done) ? 1 : 0) - out) * e; neat += ((mine && done ? 1 : 0) - neat) * (e === 1 ? 1 : Math.min(1, S.dt * 1.1));
    // she is in the house, and she still minds: bump it and it is crooked, look away and it is straight
    if (mine && done && neat > 0.97 && S.near(0.62)) knock = Math.min(1, knock + S.dt * 6); else if (knock && !S.near(1.1) && !S.sees(P.pos[0], P.pos[1] + 0.6, P.pos[2], 0.7)) knock = 0;
    const loose = mine ? 1 - neat : 0; all.position.z = out * 0.13 + loose * 0.17 - neat * 0.1 + knock * 0.12; all.position.x = loose * 0.05 + knock * 0.05; all.rotation.y = out * (k[0] === 'e' ? -0.22 : 0.12) + loose * 0.3 * side + knock * 0.27 * side;
  });
  if (ends) { // the morning after: so that somebody small could reach the table
    const soft = P.part('soft', [0, 0.485, -0.12], b => { b.pillow('velvet', 0, 0.05, 0, 0.4, 0.13, 0.38, { e: 0.55, nu: 16, nv: 7, color: [0.75, 0.42, 0.1] }); for (const s of [-1, 1]) for (const q of [-1, 1]) b.pillow('linen', s * 0.185, 0.05, q * 0.17, 0.045, 0.045, 0.045, { e: 1, nu: 6, nv: 4, color: [0.9, 0.75, 0.4] }); }, { hidden: true });
    const say = P.paint('mama_said', 150, 74, (g, W) => write(g, WORLD_TEXT.entry.mama, W / 2, 30, 18, { align: 'center', style: 'chalk', wobble: 0.7 })), chalk = P.part('mama', [0, 0.007, 0.6], b => b.flatCard('decal', say, 0, 0, 0, 0.86, 0.42), { hidden: true });
    P.when(S => !!S.flags.morning && hers(S), v => { soft.visible = chalk.visible = v; });
  }
  if (k[0] !== 'w') return; const c = P.part('whoopee', [0, 0.5, -0.03], b => { b.pillow('leather', 0, 0.02, 0, 0.27, 0.07, 0.27, { e: 0.9, nu: 12, nv: 5, color: [0.42, 0.2, 0.2] }); b.tube('leather', [[0, 0.02, -0.12, 0.022], [0.01, 0.015, -0.18, 0.016], [0.015, 0.0, -0.22, 0.028]], 6, { color: [0.36, 0.16, 0.16] }); }); P.update(S => { const z = S.puz.cushion; c.visible = !z || z.at === 'di_seat_3'; c.scale.y = z?.sat ? 0.35 : 1 + 0.06 * Math.sin(S.t * 2); });
}

/** Wing chair. o.worn: a hundred years of the same person. Otherwise kept new for somebody who never sits down. */
function wingchair(P) {
  const { B, w, d } = P, worn = P.o.worn ?? P.rnd() < 0.4, base = P.o.tint || P.pick([MOSS, OX, INK]), wood = WALNUT;
  const bare = [0.62, 0.5, 0.36], wear = (p, k) => worn ? mix(base, bare, clamp(k)) : mul(base, 1.15);
  const vel = p => wear(p, 0.35 * Math.sin(p[0] * 13 + p[1] * 7) * Math.sin(p[1] * 11 - p[2] * 9) + 0.08), arm = p => wear(p, (p[1] - 0.52) * 7 + 0.2 * Math.sin(p[2] * 25));
  for (const s of [-1, 1]) { B.tube('wood', [[s * (w / 2 - 0.09), 0.2, -d / 2 + 0.09, 0.034], [s * (w / 2 - 0.055), 0.12, -d / 2 + 0.055, 0.03], [s * (w / 2 - 0.075), 0.04, -d / 2 + 0.07, 0.016], [s * (w / 2 - 0.06), 0, -d / 2 + 0.04, 0.028]], 6, { color: wood }); B.tube('wood', [[s * (w / 2 - 0.12), 0.2, d / 2 - 0.12, 0.026], [s * (w / 2 - 0.1), 0, d / 2 - 0.05, 0.018]], 5, { color: wood }); }
  B.bevel('linen', -w / 2 + 0.05, 0.17, -d / 2 + 0.06, w / 2 - 0.05, 0.37, d / 2 - 0.08, 0.03, { color: vel });
  // back, leaning, buttoned
  B.at({ y: 0.3, z: d / 2 - 0.15, rx: -9 }, () => {
    B.pillow('linen', 0, 0.44, 0, w - 0.19, 0.92, 0.17, { e: 0.34, nu: 16, nv: 9, color: p => wear(p, worn ? 0.9 - Math.hypot(p[0] * 3.2, (p[1] - 0.62) * 3.4) : 0), f: p => { const t = clamp((p[1] - 0.5) / 0.4); return [p[0] * (1 - 0.1 * t), p[1] + 0.045 * Math.cos(p[0] * 5) * t, p[2] + 0.05 * p[0] * p[0] * 4 * -1]; } });
    for (const [x, y] of [[-0.16, 0.78], [0.16, 0.78], [0, 0.66], [-0.16, 0.54], [0.16, 0.54], [0, 0.42]]) if (!(worn && P.rnd() < 0.35)) B.pillow('linen', x, y, -0.082 + 0.16 * x * x * -1, 0.034, 0.034, 0.02, { e: 1, nu: 6, nv: 4, color: mul(base, 0.6) });
    if (!worn) { const lace = P.paint('anti', 72, 72, (g, W) => { g.fillStyle = '#e8dfc8'; g.beginPath(); g.moveTo(3, 0); g.lineTo(W - 3, 0); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(W - 3 - (i - 0.5) * (W - 6) / 8, W * (0.95 - 0.12 * Math.abs(i - 4.5) / 4), W - 3 - i * (W - 6) / 8, W * (0.82 - 0.12 * Math.abs(i - 4) / 4)); g.fill(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(10 + i * 8.6 + (j & 1) * 4, 14 + j * 10, 2.3, 0, 7); g.fill(); } }); B.at({ z: -0.094, y: 0.79, rx: -3 }, () => B.card('decal', lace, 0, 0, 0, 0.36, 0.3)); }
  });
  for (const s of [-1, 1]) {
    B.at({ x: s * (w / 2 - 0.075), ry: 90 }, () => { // wing: drawn in the side plane (x here = forward is -Z)
      const o = [[-0.27, 0.4], [-0.31, 0.64], [-0.36, 1.0], [-0.33, 1.14], [-0.22, 1.18], [-0.09, 1.12], [-0.05, 0.98], [-0.09, 0.82], [0.02, 0.7], [0.05, 0.6], [0.0, 0.42]].map(([x, y]) => [x, y]);
      B.cut('linen', o, -0.035, 0.035, { color: vel, round: true });
    });
    B.pillow('linen', s * (w / 2 - 0.075), 0.6, -0.09, 0.15, 0.14, d - 0.24, { e: 0.6, nu: 12, nv: 6, color: arm });
    B.bevel('linen', s * (w / 2 - 0.075) - 0.045, 0.3, -d / 2 + 0.07, s * (w / 2 - 0.075) + 0.045, 0.6, d / 2 - 0.15, 0.02, { color: vel });
    nails(B, arc(6, t => [s * (w / 2 - 0.075) - 0.03 + 0.06 * (t > 0.5), 0.32 + 0.4 * Math.abs(t - 0.5), -d / 2 + 0.066]), 0.007);
  }
  const sit = b => { b.pillow('linen', 0, 0, 0, w - 0.25, 0.17, d - 0.22, { e: 0.34, nu: 16, nv: 8, color: p => wear(p, worn ? 1.05 - Math.hypot(p[0] * 3.4, p[2] * 3.2) : 0), f: p => worn && p[1] > 0 ? [p[0], p[1] - 0.075 * Math.exp(-(p[0] * p[0] + (p[2] - 0.05) ** 2) * 22), p[2]] : p }); };
  if (worn) {
    const cush = P.part('cush', [0, 0.44, -0.03], sit);
    // a spring through the front rail and the stuffing it lets out
    B.tube('iron', arc(18, t => [0.2 + Math.sin(t * 22) * 0.02, 0.24 + Math.cos(t * 22) * 0.02 - t * 0.07, -d / 2 + 0.06 - t * 0.09, 0.0035]), 3, { color: [1.4, 1.4, 1.4] });
    B.pillow('linen', 0.2, 0.25, -d / 2 + 0.055, 0.12, 0.08, 0.04, { e: 0.9, nu: 8, nv: 5, color: [1, 0.95, 0.8] }); B.pillow('linen', -0.28, 0.66, -0.3, 0.05, 0.03, 0.07, { e: 1, nu: 6, nv: 4, color: [1, 0.95, 0.8] });
    let up = 0; P.update(S => { const near = !!S.near(2.3); up += ((near ? 1 : 0) - up) * Math.min(1, S.dt * (near ? 5 : 0.6)); const s = 1 + up * 0.22 + (1 - up) * 0.05 * Math.sin(S.t * 1.15); cush.scale.y = s; cush.position.y = 0.44 + up * 0.012; }); // it breathes like somebody asleep, and gets up when you come close
  } else B.at({ y: 0.44, z: -0.03 }, () => { sit(B); nails(B, arc(9, t => [-w / 2 + 0.13 + t * (w - 0.26), -0.12, -d / 2 + 0.085]), 0.009); });
}

const wing = crooked(wingchair, { from: 0.55, tall: 1.38, top: 0.16, foot: 0.14, lean: 0.08 });
/** o.turns: how far round (degrees) the chair has turned after each shift of the room, on the spot, so its box stays right. o.sat: after the third, somebody small is sitting in it under a sheet. */
function turnchair(P) {
  if (!P.o.turns) return wing(P); const all = P.part('all', [0, 0, 0], () => wing(P));
  const who = P.o.sat && P.part('sitter', [0, 0, 0], b => {
    const c = p => mul([0.42, 0.41, 0.4], 0.72 + 0.32 * Math.abs(Math.sin(p[0] * 13 + p[1] * 5)) + 0.15 * (p[1] - 0.5)), prof = [[0.27, 0.42, 0], [0.25, 0.56, -0.02], [0.2, 0.74, 0.06], [0.17, 0.88, 0.1], [0.115, 0.98, 0.1], [0.125, 1.1, 0.08], [0.1, 1.21, 0.08], [0.04, 1.25, 0.09], [0, 1.252, 0.09]];
    b.surf('linen', (u, v) => { const a = u * TAU, f = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(f)), t = f - i, [r0, y0, z0] = prof[i], [r1, y1, z1] = prof[i + 1], y = y0 + (y1 - y0) * t, r = (r0 + (r1 - r0) * t) * (1 + clamp(0.95 - y, 0, 0.4) * 0.3 * Math.sin(a * 6 + y * 4)); return [Math.sin(a) * r, y, z0 + (z1 - z0) * t + Math.cos(a) * r * (y < 0.75 ? 1.05 : 0.9)]; }, 22, 16, { color: c });
    b.surf('linen', (u, v) => { const x = (0.5 - u) * 0.5, q = Math.abs(Math.abs(x) - 0.1); return [x * (1 + 0.12 * v), v < 0.35 ? 0.6 - q * 0.5 - v * 0.05 : 0.58 - q * 0.4 - (v - 0.35) * 0.62, v < 0.35 ? -0.1 - v * 0.95 : -0.44 - 0.02 * Math.sin(u * 30)]; }, 16, 7, { color: c }); // the knees, and the sheet hanging off them
    for (const s of [-1, 1]) { b.pillow('soot', s * 0.042, 1.105, -0.022, 0.032, 0.045, 0.012, { e: 1, nu: 7, nv: 4, color: [0.35, 0.35, 0.42] }); b.pillow('leather', s * 0.1, 0.07, -0.47, 0.07, 0.07, 0.15, { nu: 8, nv: 5, color: [0.09, 0.05, 0.05] }); b.tube('linen', [[s * 0.1, 0.1, -0.44, 0.03], [s * 0.1, 0.3, -0.42, 0.034]], 6, { color: [0.3, 0.28, 0.27] }); }
    strings(P, [[0, 1.25, 0.09], [-0.17, 0.9, 0.08], [0.17, 0.9, 0.08], [-0.1, 0.6, -0.4], [0.1, 0.6, -0.4]], 4.3, { name: 'chairstrings' });
  }, { hidden: true });
  P.shift(n => { const a = n ? P.o.turns[Math.min(n, P.o.turns.length) - 1] : 0; all.rotation.y = a * Math.PI / 180; if (who) { who.rotation.y = all.rotation.y; who.visible = n > 2; } }, { r: 1.1 });
}

/** Camelback sofa with rolled arms, a crocheted throw and a cushion somebody has been hugging. */
function sofa(P) {
  const { B, w, h, d } = P, c = P.o.tint || OX, vel = p => mul(c, 0.8 + 0.35 * clamp((p[1] - 0.25) * 1.6) + 0.07 * Math.sin(p[0] * 9) * Math.sin(p[2] * 13));
  for (const x of [-w / 2 + 0.12, 0, w / 2 - 0.12]) for (const z of [-d / 2 + 0.12, d / 2 - 0.12]) B.lathe('wood', x, 0, z, [[0.025, 0], [0.045, 0.04], [0.02, 0.075], [0.045, 0.13]], 7, { color: WALNUT });
  B.bevel('wood', -w / 2 + 0.06, 0.12, -d / 2 + 0.06, w / 2 - 0.06, 0.18, d / 2 - 0.05, 0.015, { color: WALNUT });
  B.bevel('linen', -w / 2 + 0.07, 0.17, -d / 2 + 0.07, w / 2 - 0.07, 0.35, d / 2 - 0.06, 0.03, { color: vel });
  const cw = (w - 0.42) / 3; for (let i = 0; i < 3; i++) B.pillow('linen', -w / 2 + 0.21 + cw * (i + 0.5), 0.41, -0.07, cw + 0.01, 0.16, d - 0.28, { e: 0.3, nu: 12, nv: 6, color: p => mul(vel(p), 1.08), f: p => p[1] > 0.4 && i === 2 ? [p[0], p[1] - 0.05 * Math.exp(-((p[0] - (w / 2 - 0.21 - cw / 2)) ** 2 + p[2] ** 2) * 40), p[2]] : p });
  const top = x => h - 0.1 + 0.09 * Math.cos(clamp(x / (w / 2), -1, 1) * Math.PI) * 0.8;
  B.surf('velvet', (u, v) => { // buttoned back, front skin over the top and down behind
    const x = -(u - 0.5) * (w - 0.16), y1 = top(x), a = v * 3; let y, z; if (a < 1) { y = 0.4 + (y1 - 0.47) * a; z = d / 2 - 0.27 + 0.07 * a; } else if (a < 2) { const q = (a - 1) * Math.PI; y = y1 - 0.07 + Math.sin(q) * 0.07; z = d / 2 - 0.12 - Math.cos(q) * 0.08; } else { y = y1 - 0.07 - (y1 - 0.25) * (a - 2); z = d / 2 - 0.04; }
    const tuft = a < 1 ? 0.022 * Math.cos(x * 13) * Math.cos(y * 17) : 0; return [x, y, z - tuft]; }, 30, 12, { color: vel });
  for (const s of [-1, 1]) { const x = s * (w / 2 - 0.1); // rolled arms with rosettes
    B.surf('velvet', (u, v) => { const a = u * TAU, r = 0.1 + (Math.sin(a) * -s < -0.2 ? 0.01 : 0); return [x + Math.sin(a) * r, 0.58 + Math.cos(a) * -r, -d / 2 + 0.06 + (d - 0.16) * v]; }, 12, 3, { color: vel });
    B.bevel('linen', x - 0.075, 0.2, -d / 2 + 0.075, x + 0.075, 0.56, d / 2 - 0.1, 0.02, { color: vel });
    B.at({ x, y: 0.58, z: -d / 2 + 0.06, rx: -90 }, () => B.lathe('wood', 0, 0, 0, [[0.1, -0.005], [0.102, 0.012], [0.07, 0.02], [0.05, 0.012], [0.026, 0.026], [0, 0.03]], 14, { color: mul(WALNUT, 1.25) })); }
  B.at({ x: w / 2 - 0.42, y: 0.63, z: 0.08, rx: -22, rz: 12, ry: -14 }, () => { B.pillow('linen', 0, 0, 0, 0.4, 0.38, 0.16, { e: 0.55, nu: 12, nv: 7, color: OCHRE }); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.lathe('linen', x * 0.17, y * 0.16 - 0.03, 0, [[0.018, 0], [0.008, 0.03], [0.012, 0.05]], 5, { color: GOLD }); });
  // crocheted throw over one arm: striped, holes and all
  const S = [[0.75, 0.66, 0.5], [0.5, 0.12, 0.1], [0.75, 0.66, 0.5], [0.12, 0.3, 0.28]]; for (let i = 0; i < 8; i++) B.surf('velvet', (u, v) => { const z = -0.24 + (i + v) * 0.05 + Math.sin(u * 5 + i) * 0.006, a = u * 3.6 - 0.55; if (a < 0) return [-w / 2 + 0.1 + 0.115 + 0.13 * -a, 0.58 - 0.02 + a * 0.1, z]; if (a < 1) { const q = a * Math.PI; return [-w / 2 + 0.1 + Math.cos(q) * 0.114, 0.58 + Math.sin(q) * 0.114, z]; } return [-w / 2 - 0.014, 0.58 - (a - 1) * (0.13 + 0.02 * (i & 1)), z]; }, 9, 1, { color: S[i & 3] });
}

/** Tall, hard, churchy hall chair. Nobody is meant to enjoy it. */
function hallchair(P) {
  const { B, w, h, d } = P, c = mul(P.o.wood || WALNUT, P.rnd(0.95, 1.2)), hi = mul(c, 1.5);
  B.at({ rz: P.rnd(-0.8, 0.8) }, () => {
    for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) { twist(B, 'wood', x, 0.05, 0.42, -d / 2 + 0.06, 0.03, 1.5, { color: c, nu: 8, nv: 12 }); B.lathe('wood', x, 0, -d / 2 + 0.06, [[0.022, 0], [0.036, 0.025], [0.026, 0.05]], 7, { color: c }); B.bevel('wood', x - 0.022, 0, d / 2 - 0.065, x + 0.022, h - 0.12, d / 2 - 0.02, 0.008, { color: c }); B.lathe('wood', x, h - 0.12, d / 2 - 0.042, [[0.028, 0], [0.03, 0.02], [0.012, 0.045], [0.026, 0.075], [0, 0.12]], 8, { color: hi }); }
    B.bevel('wood', -w / 2, 0.4, -d / 2 + 0.01, w / 2, 0.45, d / 2 - 0.02, 0.012, { color: hi }); B.bevel('wood', -w / 2 + 0.04, 0.33, -d / 2 + 0.04, w / 2 - 0.04, 0.4, d / 2 - 0.04, 0.008, { color: c });
    B.box('wood', -w / 2 + 0.05, 0.12, -0.02, w / 2 - 0.05, 0.155, 0.01, { color: c }); for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) B.box('wood', x - 0.012, 0.12, -d / 2 + 0.06, x + 0.012, 0.155, d / 2 - 0.04, { color: c });
    const z = d / 2 - 0.05, a = w / 2 - 0.07, y0 = 0.56, y1 = h - 0.2;
    B.cut('wood', [[-a, y0], [a, y0], [a, y1]].concat(arc(8, t => [a * Math.cos(t * Math.PI), y1 + 0.13 * Math.sin(t * Math.PI) ** 0.7])).concat([[-a, y1]]), z, z + 0.022, { color: c, holes: [arc(9, t => [Math.cos(t * TAU * 0.9) * 0.05, y1 + 0.02 + Math.sin(t * TAU * 0.9) * 0.05])] });
    for (const x of [-0.095, 0, 0.095]) B.at({ x, z: z - 0.004 }, () => { B.cut('wood', [[-0.032, y0 + 0.05], [0.032, y0 + 0.05], [0.032, y1 - 0.12], [0, y1 - 0.06], [-0.032, y1 - 0.12]], -0.008, 0.004, { color: hi, back: false }); B.cut('wood', [[-0.018, y0 + 0.07], [0.018, y0 + 0.07], [0.018, y1 - 0.13], [0, y1 - 0.095], [-0.018, y1 - 0.13]], -0.012, 0, { color: mul(c, 0.5), back: false }); });
    B.box('wood', -a, y0 - 0.03, z - 0.004, a, y0 + 0.01, z + 0.024, { color: hi });
  });
}

/** Hall bench: long velvet pad on turned legs. One corner is worn where somebody small waits. */
function bench(P) {
  const { B, w, h, d } = P, c = WALNUT, v = P.o.tint || P.pick([OX, MOSS, INK]), sx = P.rnd(-0.3, 0.3) * w;
  const n = w > 1.4 ? 3 : 2; for (let i = 0; i < n; i++) for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) B.post('wood', -w / 2 + 0.07 + i * (w - 0.14) / (n - 1), 0, h - 0.14, z, 0.034, 'baluster', { color: c });
  for (let i = 0; i < n; i++) B.box('wood', -w / 2 + 0.055 + i * (w - 0.14) / (n - 1), 0.09, -d / 2 + 0.05, -w / 2 + 0.085 + i * (w - 0.14) / (n - 1), 0.12, d / 2 - 0.05, { color: c });
  B.at({ y: 0.105, rz: 90 }, () => twist(B, 'wood', 0, -w / 2 + 0.08, w / 2 - 0.08, 0, 0.02, 6, { color: c, nu: 7, nv: 24 }));
  B.bevel('wood', -w / 2, h - 0.15, -d / 2, w / 2, h - 0.07, d / 2, 0.016, { color: mul(c, 1.35) });
  B.pillow('linen', 0, h - 0.04, 0, w - 0.04, 0.1, d - 0.04, { e: 0.22, nu: 20, nv: 6, color: p => mix(mul(v, 0.8 + (p[1] - h + 0.09) * 5), [0.5, 0.4, 0.3], clamp(0.7 - Math.hypot(p[0] - sx, p[2]) * 4)), f: p => p[1] > h - 0.03 ? [p[0], p[1] - 0.03 * Math.exp(-((p[0] - sx) ** 2 + p[2] ** 2) * 26), p[2]] : p });
  nails(B, arc(Math.round(w * 9), t => [-w / 2 + 0.03 + t * (w - 0.06), h - 0.082, -d / 2 - 0.001]), 0.008);
}

/** Round stool on three splayed legs. o.spin (the piano stool): the seat turns by itself until somebody is near. */
function stool(P) {
  const { B, w, h } = P, r = w / 2, c = P.pick([WALNUT, MAHOG, [1, 0.78, 0.6]]), v = P.o.tint || P.pick([OX, MOSS, OCHRE, INK]);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, X = Math.sin(a), Z = Math.cos(a); B.tube('wood', [[X * r * 0.98, 0, Z * r * 0.98, 0.026], [X * r * 0.86, 0.05, Z * r * 0.86, 0.018], [X * r * 0.55, h * 0.4, Z * r * 0.55, 0.024], [X * r * 0.24, h * 0.52, Z * r * 0.24, 0.022]], 6, { color: c }); }
  B.lathe('wood', 0, h * 0.3, 0, [[0, 0], [0.03, 0.015], [0.055, h * 0.16], [0.05, h * 0.3], [0.03, h * 0.34]], 10, { color: mul(c, 1.2) }); twist(B, 'iron', 0, h * 0.6, h - 0.1, 0, 0.018, 3, { color: [1.3, 1.3, 1.3], nu: 6, nv: 14 });
  const seat = b => { b.lathe('wood', 0, 0, 0, [[0.04, 0], [r * 0.9, 0.012], [r, 0.03], [r * 0.97, 0.05]], 16, { color: mul(c, 1.3) }); b.lathe('linen', 0, 0.048, 0, [[r * 0.96, 0], [r * 0.98, 0.02], [r * 0.8, 0.045], [r * 0.3, 0.05], [0, 0.043]], 16, { color: v }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; nails(b, [[Math.sin(a) * r * 0.99, 0.052, Math.cos(a) * r * 0.99]], 0.007); } b.pillow('linen', 0, 0.093, 0, 0.04, 0.014, 0.04, { e: 1, nu: 6, nv: 3, color: mul(v, 0.6) }); };
  if (!P.o.spin) { B.at({ y: h - 0.1 }, () => seat(B)); return; }
  const top = P.part('top', [0, h - 0.1, 0], seat); let sp = 0.7; P.update(S => { sp += ((S.near(3.2) ? 0 : 0.7) - sp) * Math.min(1, S.dt * 1.5); top.rotation.y += sp * S.dt; });
}
export default {
  diningchair: keychair, wingchair: turnchair, sofa: crooked(sofa, { from: 0.5, tall: 1.4, top: 0.03, foot: 0.06, lean: 0.05 }),
  hallchair: crooked(hallchair, { from: 0.48, tall: 1.55, top: 0.22, foot: 0.14, lean: 0.08, back: 0.1 }), bench: crooked(bench, { top: 0.04, foot: 0.1, lean: 0.04, wob: 0.016 }), stool: crooked(stool, { top: 0.1, foot: 0.12, lean: 0.03, wob: 0.014 }),
};
