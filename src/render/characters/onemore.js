// ONE MORE. A clockwork child, still counting to a hundred for a game that ended in 1926. docs/STORY.md, "One More". It is playing, never hunting.
// A china face with a careful painted smile, the paint worn away round the eyes where its hands have been. It wears what other children left behind,
// a thing from each year, and light-up trainers: one heel still blinks. A key turns slowly in its back.
// createCharacter('onemore'): the same interface as the other people. anim: idle, walk, peek (walking with its hands over its eyes), count, ready, touch, slack, down, sit, sitcount.
// s.strings is read by whoever draws the threads (strings.js): 1 taut, 'slack', or 0.
import { clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, halo } from './core.js';
import { createPuppet } from './puppet.js';
import { TOOLS } from './humans.js';
import { PI, TAU, HC, rx, shade, skullPt, cap, clump, torsoSkin, leg, boot, hand, stitches, patchOn } from './carve.js';
import { createStrings } from './strings.js';
import { WARDROBE, LOOK, sleeve, trunk, knob } from './wardrobe.js';

const BLINK = 1.15; // seconds between two blinks of the heel
LOOK.onemore = { height: 1.62, lid: 0, mouth: 0.62, noseW: 0.72, noseH: 0.55, nose: 0.6, skin: '#e6ddcf', hair: '#3a2a20', eye: '#7f8f96', blush: '#c4564c', under: '#8f8274', wide: 1.02, tall: 0.95, jaw: 0.42, brow: 0.25, cheek: 0.5, chin: 0.6, line: '#3a2620', lip: '#a5352f', top: '#4a2436', pants: '#33202a', shoe: '#c9ccd2', china: 1, scarf: '#b98a2a' };

// what the hands have worn off: down to the biscuit, grey and dry, with a rim where the glaze stops
const worn = (ax, y) => { const d = Math.hypot((ax - 0.066) / 0.066, (y - 0.012) / 0.058); return smooth(1.12, 0.62, d + 0.09 * Math.sin(ax * 190 + y * 70) + 0.06 * Math.sin(y * 260)); };
LOOK.onemore.wear = (x, y, z, c, T) => { if (z > 0) return; const w = worn(Math.abs(x), y); c.lerp(T.set('#74685c'), 0.94 * w); c.multiplyScalar(1 - 0.42 * smooth(0, 0.35, w) * smooth(0.75, 0.35, w)); };

/** the painted face. It has one expression: whoever painted it was asked for a happy one */
export function drawChina(g, { open }, st) {
  const X = x => 128 - x / 0.27 * 256, Y = y => (0.115 - y) / 0.3 * 256, dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(y), r, 0, TAU); g.fill(); };
  for (const d of [-1, 1]) { const G = g.createRadialGradient(X(d * 0.088), Y(-0.06), 1, X(d * 0.088), Y(-0.06), 25); G.addColorStop(0, 'rgba(196,70,60,0.62)'); G.addColorStop(0.7, 'rgba(196,70,60,0.4)'); G.addColorStop(1, 'rgba(196,70,60,0)'); g.fillStyle = G; g.fillRect(0, 0, 256, 256); }
  // brows, two hair-thin strokes, broken off where the paint is gone
  g.strokeStyle = 'rgba(58,38,32,0.85)'; g.lineWidth = 2.4; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(X(d * 0.026), Y(0.074)); g.quadraticCurveTo(X(d * 0.05), Y(0.092), X(d * 0.074), Y(0.09)); g.stroke(); g.beginPath(); g.moveTo(X(d * 0.092), Y(0.084)); g.lineTo(X(d * 0.108), Y(0.074)); g.stroke(); }
  // lower lashes that survived, far out where the little fingers never reached
  g.lineWidth = 1.5; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(X(d * (0.104 + i * 0.006)), Y(-0.03 + i * 0.009)); g.lineTo(X(d * (0.112 + i * 0.008)), Y(-0.04 + i * 0.008)); g.stroke(); }
  // the smile: a small red cupid's bow, and a thin line that goes on a little too far at both ends
  const my = -0.112, o = open * 0.010; g.fillStyle = st.h.lip; g.beginPath(); g.moveTo(X(0.024), Y(my + 0.003)); g.quadraticCurveTo(X(0.012), Y(my + 0.017), X(0), Y(my + 0.008)); g.quadraticCurveTo(X(-0.012), Y(my + 0.017), X(-0.024), Y(my + 0.003)); g.quadraticCurveTo(X(0), Y(my - 0.022 - o * 1.5), X(0.024), Y(my + 0.003)); g.fill();
  if (open > 0.05) { g.fillStyle = '#160506'; g.beginPath(); g.ellipse(X(0), Y(my - 0.002), 13, 2 + o / 0.3 * 256, 0, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(74,18,18,0.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0.047), Y(my + 0.021)); g.quadraticCurveTo(X(0.03), Y(my + 0.001), X(0), Y(my)); g.quadraticCurveTo(X(-0.03), Y(my + 0.001), X(-0.047), Y(my + 0.021)); g.stroke(); dot(0.048, my + 0.022, 2, 'rgba(74,18,18,0.9)'); dot(-0.048, my + 0.022, 2, 'rgba(74,18,18,0.9)');
  // one crack, from the hairline to beside the nose, mended once with something dark; and the hinge of the jaw
  g.strokeStyle = 'rgba(28,18,16,0.85)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(X(-0.052), 0); g.lineTo(X(-0.044), Y(0.092)); g.lineTo(X(-0.05), Y(0.07)); g.lineTo(X(-0.033), Y(0.048)); g.moveTo(X(-0.027), Y(-0.03)); g.lineTo(X(-0.036), Y(-0.05)); g.lineTo(X(-0.03), Y(-0.064)); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(X(-0.044), Y(0.092)); g.lineTo(X(-0.03), Y(0.1)); g.moveTo(X(-0.05), Y(0.07)); g.lineTo(X(-0.068), Y(0.064)); g.stroke();
  g.strokeStyle = 'rgba(28,18,16,0.5)'; g.lineWidth = 1.5; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(X(d * 0.05), Y(-0.118)); g.lineTo(X(d * 0.046), Y(-0.185)); g.stroke(); }
}
LOOK.onemore.draw = drawChina;

WARDROBE.onemore = (b, h, q) => {
  const R = seeded(9), S1 = k => (k < 0 ? 'L' : 'R');
  // hair painted on, then real hair glued over it, most of it gone: a fringe, and tufts under the cap
  cap(b, h, { front: 0.66, side: 0.1, back: -0.5, lift: 0.006, q }); for (let i = 0; i < 9; i++) { const a = -0.72 + i * 0.18; clump(b, h, [[a, 0.86, 0.006], [a, 0.74, 0.014], [a + 0.03, 0.5 + 0.05 * (i % 2), 0.014]], 0.024, { flat: 2, seg: 5, taper: [0.8, 1.05, 1, 0.5] }); }
  for (let i = 0; i < 12; i++) { const a = 1.25 + i * ((TAU - 2.5) / 11); clump(b, h, [[a, 0.4, 0.02], [a, -0.1, 0.032], [a + 0.05 * (R() - 0.5), -0.55 - 0.15 * R(), 0.02 + 0.02 * R()]], 0.031, { flat: 1.9, seg: 5, taper: [0.9, 1.05, 1, 0.3] }); }
  // a bobble cap, 1974, too small
  const wool = { bone: 'head', tile: 'knit', rough: 0.95 }, C = (az, el, l) => skullPt(az, el, h, l); b.add(surface(Math.round(26 * q), 8, (u, v) => { const az = u * TAU - PI, e = lerp(0.6, 1.55, v); const p = C(az, e, 0.044 + 0.026 * Math.sin(v * PI * 0.8)); return [p[0] * 1.02, p[1] + 0.012, p[2] + 0.016 * v + 0.004]; }, { closed: true, flip: true, uvScale: [9, 4] }), { ...wool, color: '#2f5a62', paint: (x, y, z, c) => { if (Math.sin((y - HC) * 170) > 0.55) c.set('#b9ad92'); c.multiplyScalar(0.75 + 0.3 * smooth(HC + 0.1, HC + 0.24, y)); } });
  b.add(tube(Array.from({ length: 13 }, (_, i) => { const p = C(i / 12 * TAU, 0.6, 0.046); return [p[0] * 1.02, p[1] + 0.01, p[2] + 0.006]; }), 0.0175, { seg: 30, sides: 6 }), { ...wool, tile: 'rib', color: '#264a52' }); b.add(blob(0.036, 0.034, 0.036, { w: 10, h: 8, deform: p => p.map(v => v * (0.9 + 0.16 * Math.sin(p[0] * 190 + p[1] * 230 + p[2] * 170))) }), { ...wool, tile: 'wool', color: '#b9ad92', p: [0.016, HC + 0.252, 0.03] });
  { const p = C(-0.86, 0.36, 0.034); b.add(blob(0.034, 0.009, 0.009, { e1: 3, e2: 3, w: 10, h: 6 }), { bone: 'head', color: '#e4c21c', rough: 0.25, p, r: [0, 0.75, 0.35] }); for (const d of [-1, 1]) b.add(blob(0.011, 0.011, 0.007, { w: 8, h: 6 }), { bone: 'head', color: '#e86a9a', rough: 0.25, p: [p[0] + d * 0.02, p[1] + d * 0.008, p[2] - 0.006] }); } // a plastic hair clip, 1994
  // party clothes, 1926: a velvet jacket, short trousers, a lace collar gone yellow
  trunk(b, [[0.7, 0.122, 0.104], [0.78, 0.117, 0.098], [0.87, 0.107, 0.09], [0.97, 0.112, 0.09], [1.07, 0.116, 0.082], [1.13, 0.088, 0.066], [1.168, 0.054, 0.052]], { color: h.top, tile: 'velvet', q, fold: 0.02, paint: (x, y, z, c) => { c.multiplyScalar(0.72 + 0.45 * smooth(0.7, 1.1, y)); if (Math.sin(x * 61 + 2) * Math.sin(y * 47 + z * 53) > 0.8) c.lerp(shade('#8d7a72', 1), 0.35); } }); // the nap is rubbed off in places
  b.add(loft([{ y: 1.178, rx: 0.056, rz: 0.054 }, { y: 1.168, rx: 0.1, rz: 0.086 }, { y: 1.135, rx: 0.134, rz: 0.104 }], { seg: 30, sub: 2, capA: false, capB: false, fold: (a, y) => 1 + (0.05 + 0.6 * (1.178 - y)) * 0.55 * Math.sin(a * 11) }), { bone: 'chest', color: '#c9b98e', tile: 'lace', rough: 0.9, paint: (x, y, z, c) => c.multiplyScalar(0.8 + 0.25 * smooth(1.13, 1.17, y)) });
  for (const [i, y] of [0.76, 0.83, 0.9, 0.97, 1.04].entries()) if (i !== 2) for (const k of [-1, 1]) knob(b, '#cfc4a4', k * 0.034, y, -0.108 + 0.012 * smooth(0.9, 1.05, y) + 0.014 * smooth(0.95, 0.85, y), 0.0095, y < 0.8 ? 'hips' : y < 0.95 ? 'spine' : 'chest'); // one is missing, and the thread is still there
  // a striped scarf, 1981, wound once and too long
  const sc = { color: h.scarf, tile: 'knit', rough: 0.95, paint: (x, y, z, c) => { if (Math.sin(y * 105 + 1) > 0.35) c.set('#7a2f22'); } }; b.add(torus(0.073, 0.027, Math.round(22 * q), 8), { ...sc, bone: 'chest', p: [0, 1.19, -0.004], r: [PI / 2 - 0.16, 0, 0.12], s: [1.06, 1.06, 1.15], paint: (x, y, z, c) => { if (Math.sin(Math.atan2(x, z) * 9) > 0.35) c.set('#7a2f22'); } });
  b.add(tube([[0.045, 1.185, -0.088], [0.066, 1.09, -0.122], [0.074, 0.94, -0.13], [0.07, 0.74, -0.142]], [0.025, 0.033, 0.035, 0.035], { seg: 12, sides: 6, flat: 0.3, normal: [0, 0, 1] }), { ...sc, skin: torsoSkin }); for (let i = -2; i <= 2; i++) b.add(tube([[0.07 + i * 0.013, 0.742, -0.142], [0.071 + i * 0.015, 0.7, -0.143]], 0.004, { seg: 2, sides: 4 }), { bone: 'hips', color: i % 2 ? h.scarf : '#7a2f22' });
  for (const k of [-1, 1]) { const S = S1(k), x = y => k * lerp(0.074, 0.09, clamp((0.72 - y) / 0.62, 0, 1));
    sleeve(b, k, h, q, { color: h.top, tile: 'velvet', f: 0.96, cuff: '#c9b98e', cuffTile: 'lace', heap: 0.4 });
    // knee breeches, then stockings with a hole that shows what is under them
    b.add(loft([[0.79, 0.07], [0.7, 0.078], [0.58, 0.07], [0.48, 0.066], [0.43, 0.06], [0.415, 0.05]].map(([y, w]) => ({ y, x: x(y), rx: w * 0.92, rz: w })), { seg: Math.round(14 * q), sub: 2, fold: (a, y) => 1 + 0.03 * Math.sin(a * 6 + y * 20) }), { color: h.pants, tile: 'velvet', bone: 'th' + S }); knob(b, '#cfc4a4', x(0.44) + k * 0.05, 0.445, -0.03, 0.009, 'th' + S);
    b.add(blob(0.036, 0.036, 0.036, { w: 10, h: 8 }), { bone: 'kn' + S, color: shade(h.skin, 0.6), tile: 'glaze', p: [x(0.405), 0.405, 0] }); b.add(loft([[0.42, 0.04], [0.36, 0.039], [0.28, 0.041], [0.18, 0.031], [0.12, 0.029]].map(([y, r]) => ({ y, x: x(y), rx: r })), { seg: 11, sub: 2 }), { bone: 'kn' + S, color: '#867c74', tile: 'rib', paint: (px, y, z, c) => { if (k > 0 && Math.hypot(y - 0.335, px - 0.086) < 0.017 && z < 0) c.set('#e6ddcf'); else if (Math.sin(y * 150) > 0.2) c.set('#4b4046'); if (y < 0.2 && k < 0) c.multiplyScalar(0.8); } });
    boot(b, k, h.shoe, q, { sole: '#e6e6ea', lace: '#5a7fc4', toe: '#5a7fc4' }); // light-up trainers, 2009
    b.add(blob(0.05, 0.013, 0.012, { e1: 4, e2: 4, w: 10, h: 5 }), { bone: 'ft' + S, color: '#7a1210', rough: 0.2, p: [k * 0.092, 0.034, 0.098] });
    // a peg shows at the wrist: the hands are china too, and they were made to come off
    b.add(torus(0.0205, 0.0045, 12, 5), { bone: 'el' + S, color: '#2a2622', metal: 0.6, rough: 0.5, p: [k * 0.213, 0.642, 0], r: [PI / 2, 0, 0] }); }
  b.add(blob(0.12, 0.085, 0.1, { e1: 2.5, e2: 2.5, w: 14, h: 9 }), { bone: 'hips', color: h.pants, tile: 'velvet', p: [0, 0.735, 0] }); patchOn(b, [-0.085, 0.86, -0.075], 0.028, 0.03, [-0.05, 0.75, 0.2], '#5a6a4a', { bone: 'spine', tile: 'weave' }); stitches(b, [[-0.108, 0.885, -0.066], [-0.07, 0.892, -0.094]], 4, { bone: 'spine', color: '#cfc4a4' });
  // one red mitten on a string, 1958
  b.add(tube([[-0.05, 1.15, -0.09], [-0.12, 1.02, -0.115], [-0.15, 0.86, -0.1], [-0.15, 0.7, -0.105]], 0.0042, { seg: 14, sides: 4 }), { color: '#c9bfae', skin: torsoSkin }); b.add(blob(0.034, 0.05, 0.02, { e1: 2.6, e2: 2.6, w: 12, h: 9 }), { bone: 'hips', color: '#a62822', tile: 'knit', p: [-0.15, 0.645, -0.108], r: [0, 0.6, 0.08] }); b.add(blob(0.012, 0.024, 0.013, { w: 8, h: 7 }), { bone: 'hips', color: '#a62822', tile: 'knit', p: [-0.118, 0.655, -0.125], r: [0, 0.6, -0.5] }); b.add(torus(0.026, 0.009, 12, 6), { bone: 'hips', color: '#c9bfae', tile: 'rib', p: [-0.15, 0.692, -0.106], r: [PI / 2, 0, 0], s: [1, 0.7, 1] });
  // the key in its back: iron, not brass. It turns while there is any spring left
  const iron = { bone: 'key', color: '#23262b', metal: 0.75, rough: 0.45 }; b.add(loft([{ y: 0, rx: 0.02 }, { y: 0.012, rx: 0.024 }, { y: 0.016, rx: 0.014 }], { seg: 14 }), { bone: 'chest', color: '#3a3d42', metal: 0.7, rough: 0.5, p: [0, 1.03, 0.09], r: [PI / 2, 0, 0] }); b.add(tube([[0, 1.03, 0.095], [0, 1.03, 0.17]], 0.0095, { seg: 3, sides: 8 }), iron); for (const k of [-1, 1]) { b.add(torus(0.036, 0.0105, 18, 7), { ...iron, p: [k * 0.045, 1.03, 0.178], s: [1.15, 0.92, 0.8] }); } b.add(blob(0.018, 0.018, 0.012, { w: 10, h: 7 }), { ...iron, p: [0, 1.03, 0.178] });
  b.add(blob(0.022, 0.0075, 0.005, { e1: 3, e2: 3, w: 8, h: 5 }), { bone: 'heel', color: '#ff2a1c', emit: 3.2, p: [0.092, 0.034, 0.108] });
};
void hand; void leg; void rx;

// hands over its eyes; k opens them a little to the side, so that it can cheat
const EYES = [1.403, 0.211, 0.288, 1.788, 0.014, -1.264, -0.007];
function cover(P, k = 1, peek = 0, w = 0) { for (const [S, d] of [['L', -1], ['R', 1]]) { const p = d > 0 ? peek : peek * 0.2, [a, b, c, e, f, g, h] = EYES; P.rot('sh' + S, a * k + w, (b - 0.1 * p) * d * k, (c + 0.16 * p) * d * k); P.rot('el' + S, e * k - 0.1 * p, 0, 0); P.rot('ha' + S, f * k, g * d * k, (h - 0.22 * p) * d * k); } }
export function poseMore(c, P, anim, t, at, s) {
  const { armPose } = TOOLS, tick = Math.sin(t * PI * 1.0), step = smooth(0.3, 1, Math.abs(tick)) * Math.sign(tick), legs = (S, th, kn, ft) => { P.rot('th' + S, th); P.rot('kn' + S, kn); P.rot('ft' + S, ft ?? 0); };
  P.rot('chest', 0.012 * Math.sin(t * 1.3)); // it does not breathe. The spring does
  switch (anim) {
    case 'count': { // to the wall, a small nod for every number
      const n = Math.pow(0.5 + 0.5 * Math.cos(t * TAU / 1.02), 6); cover(P, 1, s.cheat || 0); P.rot('neck', -0.1); P.rot('head', -0.13 - 0.07 * n, 0.02 * step, 0.03); P.rot('spine', -0.05 - 0.02 * n); P.mov('hips', 0.012 * step, -0.004 - 0.006 * n, 0); P.rot('hips', 0, 0, 0.02 * step); legs('L', 0.02, -0.03); legs('R', 0.02, -0.03); break; }
    case 'walk': case 'peek': case 'run': { // wound up: a stiff little step, a stop, a step
      const ph = c.phase, sw = Math.sin(ph) + 0.18 * Math.sin(ph * 3), co = Math.cos(ph); for (const [S, d] of [['L', 1], ['R', -1]]) { const w = sw * d, l = Math.max(0, co * d); legs(S, w * 0.36 + l * 0.12, -l * 0.42 - 0.03, -(w * 0.36) * 0.8 + l * 0.2); } P.mov('hips', 0, co * co * 0.022 - 0.014, 0); P.rot('hips', 0, sw * 0.07, -co * 0.045); P.rot('chest', 0, -sw * 0.05, co * 0.03); P.rot('head', 0, 0.05 * sw, co * 0.05);
      if (anim === 'peek' || s.peek) { cover(P, 1, 1, 0.02 * sw); P.rot('head', 0.02, -0.16, 0.05); } else { armPose(P, 'L', -sw * 0.24, 0, 0.12, 0.34); armPose(P, 'R', sw * 0.24, 0, 0.12, 0.34); } break; }
    case 'ready': { // the hands come down. at: how long ago
      const k = smooth(1.3, 0.1, at); cover(P, k); const o = 1 - k; for (const S of ['L', 'R']) armPose(P, S, 0.16 * o, 0.2 * o, 0.2 * o, 0.36 * o, 0.12 * o); P.rot('head', 0.05 * o, 0, 0.07 * o * Math.sin(t * 0.6)); P.rot('chest', 0.05 * o); legs('L', 0.02, -0.03); legs('R', 0.02, -0.03); break; }
    case 'touch': { const k = smooth(0, 1.1, at); armPose(P, 'R', 1.12 * k, 0.12, 0.06, 0.5 * (1 - k) + 0.24, -0.25 * k); P.rot('haR', 0, -0.5 * k, 0); armPose(P, 'L', 0.05, 0, 0.12, 0.28); P.rot('spine', -0.13 * k); P.rot('head', -0.06 * k, 0, 0.12 * k); legs('L', 0.16 * k, -0.18 * k, 0.03); legs('R', -0.1 * k, -0.04, 0.12 * k); break; }
    case 'slack': { // the spring has run down
      const k = smooth(0, 1.6, at), r = 0.03 * Math.exp(-at * 0.9) * Math.sin(at * 6); P.rot('neck', -0.42 * k); P.rot('head', -0.5 * k + r, 0.1 * k, 0.2 * k); P.rot('spine', -0.2 * k); P.rot('chest', -0.16 * k, 0, 0.06 * k); armPose(P, 'L', 0.34 * k + r, 0, 0.03, 0.12 * k); armPose(P, 'R', 0.36 * k - r, 0, 0.03, 0.08 * k); P.mov('hips', 0, -0.02 * k, 0); P.rot('hips', 0, 0, 0.07 * k); legs('L', 0.16 * k, -0.26 * k, 0.1 * k); legs('R', 0.08 * k, -0.18 * k, 0.1 * k); break; }
    case 'sit': case 'sitcount': { P.mov('hips', 0, -0.262, 0.02); legs('L', 1.46, -1.36 + 0.05 * Math.sin(t * 1.1), 0.02); legs('R', 1.5, -1.4 - 0.05 * Math.sin(t * 1.1), 0.02); P.rot('spine', 0.02); if (s.cover || anim === 'sitcount') { cover(P); P.rot('head', -0.12); } else { armPose(P, 'L', 0.62, 0.42, 0.02, 0.95, 0.1); armPose(P, 'R', 0.62, 0.42, 0.02, 0.95, 0.1); P.rot('head', 0, 0.06 * step, 0.05); } break; }
    case 'down': { P.mov('hips', 0, -0.535, 0); P.rot('hips', 0.1, 0, -0.05); legs('L', 1.52, -0.1, -0.2); legs('R', 1.44, -0.16, -0.12); P.rot('thL', 0, 0, -0.14); P.rot('thR', 0, 0, 0.16); P.rot('spine', -0.16); P.rot('chest', -0.14, 0, -0.1); P.rot('neck', -0.2, 0, -0.24); P.rot('head', -0.2, 0.08, -0.42); armPose(P, 'L', 0.3, 0, 0.12, 0.2); armPose(P, 'R', 0.34, 0, 0.1, 0.16); break; } // run down, on the floor, its head on somebody's shoulder
    case 'tucked': { TOOLS.pose(c, P, 'asleep', t, at, s); break; }
    default: { if (anim !== 'idle' && anim !== 'stand') { TOOLS.pose(c, P, anim, t, at, s); break; } armPose(P, 'L', 0.04, 0.1, 0.12, 0.3); armPose(P, 'R', 0.04, 0.1, 0.12, 0.3); P.rot('head', 0.02, 0.05 * step, 0.13); P.rot('hips', 0, 0, 0.015 * step); }
  }
}
export function createOneMore(o = {}) {
  const c = createPuppet('onemore', o, { ...TOOLS, pose: poseMore, autoFace: {} }), P = c.poser, up = c.update, g = halo(0xff2a1c, 0.34, 0); c.rig.by.ftR.add(g); g.position.set(0.002, -0.055, 0.125); c.own.push(g.material); let turn = 0, spin = 1, h = 0;
  const ap = P.apply.bind(P); P.apply = (d, k) => { // the key turns while the spring lasts, and the heel blinks
    const a = c.anim ?? k; spin += ((/^(slack|down)/.test(k) ? 0 : /^(walk|peek)/.test(k) ? 1.6 : 1) - spin) * Math.min(1, d * 0.9); turn += d * spin * 0.9; h = (h + d) % BLINK; const on = h < 0.13 || h > 0.26 && h < 0.36 ? 1 : 0; P.rot('key', 0, 0, turn); P.scale('heel', on ? 1 : 0.001); g.material.opacity = on * 0.85; c.blink = on; void a; return ap(d, k); };
  let own = null; const kill = c.dispose; if (kill) c.dispose = (...a) => { own?.dispose(); own = null; return kill.apply(c, a); };
  c.update = (dt, s = {}) => { up(dt, { ...s, torch: 0, anim: s.anim || s.mode || 'idle', scared: false });
    if (s.strings && !own) { own = createStrings(c.root); } if (own) { own.begin(dt, [], s.w, s.h); if (s.strings) own.add(c, 'onemore', 'onemore', { loose: s.strings === 'slack', floor: c.root.position.y, up: 6.5, k: 2 + (s.glow ?? 0.55) }); own.end(); } }; // its own threads, for a scene that asks for them. In the house they are drawn with everybody else's
  c.update(0, {}); return c;
}
export const ONEMORE_KINDS = { onemore: createOneMore };
