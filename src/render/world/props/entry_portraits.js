// Storybook oil portraits. The sitters are painted without pupils; those are separate little pieces, so they can follow you.
import { write } from '../paint.js';
import { dealt } from '../../../shared/deal.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { GOLD, OLD, GILT, bend, mul, clamp, looks, bearing, ringFrame } from './entry_kit.js';
import { WHO, GUESTS, eyes, PW, PH, age, family, seated, FW, FH, closedLids, blob } from './entry_sitters.js';

const NAMES = Object.keys(WHO);
const sitter = (P, who) => P.paint('oil_' + who, PW, PH, (g, w, h) => { eyes[who] = (WHO[who] || GUESTS[who])(g, w, h) || []; age(g, w, h, 9 + who.length); });
const pupil = P => P.paint('pupil', 14, 14, g => { blob(g, '#1a0f0a', 7, 7, 6.4, 6.4); blob(g, '#4a2f1a', 7, 7.6, 4.6, 4.6); blob(g, '#050302', 7, 7, 3, 3); blob(g, '#fff6e0', 5, 4.8, 1.5, 1.5); });
/** Pupils at pixel spots [[x, y, r], ...] on a w by h picture painted pw by ph, sliding toward whoever is near. */
export function follow(P, pts, w, h, pw, ph, z, o = {}) {
  if (!pts.length) return; const r = pupil(P), n = P.part(o.name || 'eyes', [0, 0, z], b => { for (const [x, y, q] of pts) b.card('decal', r, -(x / pw - 0.5) * w, (0.5 - y / ph) * h, 0, q * 2 / pw * w, q * 2 / pw * w); }); let a = 0, up = 0; const span = o.span || pts[0][2] * 1.05 / pw * w;
  P.update(S => { const q = S.near(o.far || 9), t = q ? clamp(bearing(P, q.x, q.z) / 1.1, -1, 1) : 0, v = q ? clamp((q.y + 1.5 - P.pos[1] - P.h / 2) * 0.6, -1, 1) : -0.3, k = Math.min(1, S.dt * 3.5); a += (t - a) * k; up += (v - up) * k; n.position.x = -a * span; n.position.y = up * span * 0.45; if (o.at) { n.position.x += o.at[0]; n.position.y += o.at[1]; n.scale.setScalar(o.at[2]); n.visible = o.at[3]; } });
}
/** Heavy gilt frame with carved corners, for a picture w by h centred at 0,0. t = how fat. */
export function gilt(B, w, h, t, z = -0.03, o = {}) {
  ringFrame(B, 'brass', w, h, [[-0.004, z + 0.018], [0.006 * t, z + 0.008], [0.022 * t, z - 0.012], [0.05 * t, z + 0.002], [0.075 * t, z - 0.02], [0.095 * t, z - 0.012], [0.1 * t, 0]], { color: o.color || OLD });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w / 2 + 0.03 * t), y = sy * (h / 2 + 0.03 * t); for (let i = 0; i < 5; i++) { const a = Math.atan2(sy, sx) + (i - 2) * 0.55, L = (i === 2 ? 0.105 : 0.085) * t; B.cut('brass', [[0, 0], [L * 0.6, 0.02 * t], [L, 0], [L * 0.6, -0.02 * t]].map(([p, q]) => [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a)]), z - 0.034, z - 0.016, { color: o.leaf || GOLD, back: false }); } }
}
/** Portrait on a wall. o.who picks the sitter, else it is chance. The uncle pretends to be asleep whenever you look. */
function portrait(P) {
  const lean = P.rnd(-0.05, 0.05), wide = P.rnd(0.03, 0.1); bend(P, ([x, y, z]) => { const t = y / P.h - 0.5; return [x * (1 + wide * t * 2) + lean * t, y + x * lean, z - 0.06 * Math.max(0, t + 0.5)]; }, () => sit(P)); // hung by a nail that is giving up
}
function sit(P) {
  const who = P.o.who || P.pick(NAMES), t = Math.min(1.1, P.w / 0.9), w = P.w - 0.2 * t, h = P.h - 0.2 * t, r = sitter(P, who), e = eyes[who];
  P.B.at({ y: P.h / 2, z: P.d / 2, rz: P.rnd(-1.6, 1.6) }, B => { gilt(B, w, h, t, -0.03, { color: P.pick([[0.5, 0.43, 0.34], [0.3, 0.27, 0.27], [0.42, 0.3, 0.24]]) }); if (!P.o.then) B.card('paint', r, 0, 0, -0.012, w, h);
    const watch = q => follow(P, [q[0], q[1], q[3], q[4]].filter(Boolean).map(p => [...p, q[2]]), w, h, PW, PH, -0.0135); if (!P.o.then) watch(e);
    else { // o.then: who hangs here after each shift of the room. The canvas you did not watch is not the canvas you saw.
      const all = [who, ...P.o.then], made = {}; for (const k of all) made[k] ||= P.part('sits_' + k, [0, 0, 0], b => { b.card('paint', sitter(P, k), 0, 0, -0.012, w, h); watch(eyes[k] || []); }, { hidden: k !== who }); P.shift(n => { const now = all[Math.min(n, all.length - 1)]; for (const k in made) made[k].visible = k === now; });
    }
    if (P.o.plate) { const s = WORLD_TEXT.entry.plates[P.o.plate], tag = P.paint('plate_' + P.o.plate, 150, 26, (g, W, H) => { g.fillStyle = '#6b5a3c'; g.fillRect(-2, -2, W + 4, H + 4); g.strokeStyle = '#2f2414'; g.lineWidth = 1.2; g.strokeRect(2.5, 2.5, W - 5, H - 5); write(g, s, W / 2, 17, 8, { align: 'center', color: '#1c130a', width: 1.4, wobble: 0.15 }); }); B.bevel('brass', -0.2, -h / 2 - 0.14 * t - 0.055, -0.014, 0.2, -h / 2 - 0.14 * t + 0.033, 0.012, 0.004, { color: OLD }); B.card('paint', tag, 0, -h / 2 - 0.14 * t - 0.011, -0.016, 0.39, 0.068); }
    if (who === 'uncle') { const lid = P.paint('uncleshut', 52, 14, closedLids), n = P.part('lids', [0, 0, -0.015], b => b.card('paint', lid, 0, (0.5 - 62 / PH) * h, 0, 52 / PW * w, 14 / PH * h)); P.update(S => { n.visible = S.dist > 7 || looks(S.me, P.pos[0], P.pos[2], 0.86); }); }
  });
}
/** The family at supper, over the parlor fire: the clue for the dining table. Who sits where changes every game, and the picture with it. After the film, Mother's face comes back. */
function familyportrait(P) {
  const w = P.w - 0.24, h = P.h - 0.24, who = {}, at = {}; let D, heal = false;
  const sit = v => { const [n, s, w_, e, q] = v.split(','); D = { n, s, w: w_, e }; heal = q === '1'; settle(); };
  const settle = () => { for (const k in at) { const c = seated(who[k], Object.keys(D).find(q => D[q] === who[k])), o = at[k]; o[3] = !!c && (k !== 'hereye' || heal); if (c) { o[0] = -(c[0] / FW - 0.5) * w - c[2] * w / 2; o[1] = (0.5 - c[1] / FH) * h - c[2] * h / 2; o[2] = c[2]; } } };
  const T = WORLD_TEXT.entry, tint = { color: [1.5, 1.42, 1.32] }, r = P.dealt('family', FW, FH, s => { const D = dealt(s).places; return [D.n, D.s, D.w, D.e, s.flags?.film_done || s.flags?.morning ? 1 : 0].join(); }, v => { sit(v); return g => family(g, heal, D); });
  const plaque = P.paint('plaque', 132, 34, (g, W, H) => { g.fillStyle = '#c79e52'; g.fillRect(-3, -3, W + 6, H + 6); g.strokeStyle = '#5b3d18'; g.lineWidth = 1.2; g.strokeRect(3, 3, W - 6, H - 6); write(g, T.supper, W / 2, 16, 9, { align: 'center', color: '#2f1d0c', width: 1.3, wobble: 0.15 }); write(g, T.supper2, W / 2, 26, 5, { align: 'center', color: '#3b270f', width: 0.8, wobble: 0.15 }); });
  P.B.at({ y: P.h / 2, z: P.d / 2 - 0.06, rx: 6 }, B => {
    gilt(B, w, h, 1.2, -0.05, { color: GILT, leaf: GILT }); B.card('paint', r, 0, 0, -0.02, w, h, tint);
    for (const i of [-3, -2, -1, 1, 2, 3]) B.pillow('brass', i * 0.13, h / 2 + 0.1 + (3 - Math.abs(i)) * 0.016 - 0.025, -0.06, 0.1, 0.05, 0.03, { e: 0.9, nu: 8, nv: 4, color: GOLD }); B.pillow('brass', 0, h / 2 + 0.115, -0.065, 0.16, 0.13, 0.05, { e: 0.8, nu: 10, nv: 6, color: GOLD });
    B.at({ y: -h / 2 - 0.075, z: -0.085 }, () => { B.bevel('brass', -0.26, -0.065, -0.004, 0.26, 0.065, 0.01, 0.004, { color: GOLD }); B.card('paint', plaque, 0, 0, -0.006, 0.48, 0.12); });
    follow(P, [[338, 236, 2.4], [354, 236, 2.4]], w, h, FW, FH, -0.0225, { far: 12, span: 0.0072 }); // under the table
    // their eyes, each pair a piece of its own that goes to the chair they sit in. One of Mother's is behind the scratches until the film has been seen
    for (const [k, q, pts] of [['alistair', 'alistair', [[68, 102, 2.1], [84, 102, 2.1]]], ['pip', 'pip', [[238, 124, 2.5], [250, 124, 2.5]]], ['nettle', 'nettle', [[52.6, 102, 1.9], [67.4, 102, 1.9]]], ['odette', 'odette', [[329.4, 101, 1.9]]], ['hereye', 'odette', [[314.6, 101, 1.9]]]]) { at[k] = [0, 0, 1, false]; who[k] = q; follow(P, pts, w, h, FW, FH, -0.0225, { far: 12, span: 0.0072, name: 'eyes_' + k, at: at[k] }); }
    settle();
    P.lamp(0, 0.35, -1.1, [1, 0.76, 0.5], 2.6, 3.4, 0);
  });
}
export default { portrait, familyportrait };
