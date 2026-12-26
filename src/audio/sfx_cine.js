// Sounds only the cutscenes use. Same recipe shape as sfx.js.
import { PAN, panAt, panHits } from '../shared/panspin.js';
import { S, slam, latchClick, BELL } from './sfx.js';

const crackle = (h, t, dur, g, n = 26) => { for (let i = 0; i < n; i++) h.noise(t + h.r() * dur, { f: h.rand(1500, 5200), q: 3, g: g * h.rand(0.3, 1), a: 0.001, d: h.rand(0.008, 0.03) }); };
export const CINE = {
  // a tired van turning over three times and giving up
  engine_die: S(3.6, 0.42, h => {
    for (const [t, d, k] of [[0.02, 0.75, 1], [1.05, 0.6, 0.9], [1.9, 0.9, 0.75]]) for (let x = 0; x < d; x += 0.085 / k) { h.thud(t + x, 62 * k * h.rand(0.94, 1.06), 0.6, 0.06); h.noise(t + x, { type: 'lowpass', f: 900 * k, g: 0.3, d: 0.05 }); }
    h.tone(1.9, { f: 96, f2: 34, type: 'sawtooth', g: 0.12, a: 0.02, d: 1.1, glide: 1 }); h.thud(3.0, 44, 0.9, 0.3); h.creak(3.05, 0.4, { rate: 40, g: 0.18 });
  }, { p: 6, w: 0.12 }),
  phone_rec: S(0.4, 0.22, h => { h.modal(0.01, 1568, [[1, 0.4, 0.06]]); h.modal(0.11, 2093, [[1, 0.4, 0.1]]); }, { w: 0.02, p: 7 }),
  phone_glitch: S(1.3, 0.6, h => { // the picture tears
    for (let i = 0; i < 9; i++) h.tone(0.01 + i * 0.06 + h.rand(0, 0.03), { f: h.rand(180, 2400), f2: h.rand(60, 900), type: 'square', g: 0.16, a: 0.001, d: h.rand(0.02, 0.07), glide: 0.05 });
    h.noise(0.01, { type: 'highpass', f: 1800, g: 0.5, a: 0.002, hold: 0.45, d: 0.12 }); h.thud(0.01, 38, 1, 0.8); crackle(h, 0.05, 0.6, 0.5); }, { w: 0.2, p: 9, soft: true }),
  radio_on: S(0.7, 0.26, h => { latchClick(h, 0.01, 0.7, 2600); h.noise(0.03, { f: 2300, q: 0.9, g: 0.4, a: 0.01, hold: 0.28, d: 0.2 }); crackle(h, 0.05, 0.45, 0.4, 16); }, { w: 0.02, p: 6 }),
  lights_buzz: S(1.7, 0.3, h => { for (const [t, d] of [[0.01, 0.05], [0.14, 0.09], [0.4, 1.0]]) { h.tone(t, { f: 120, type: 'sawtooth', g: 0.14, a: 0.004, hold: d * 0.6, d: d * 0.4 }); h.tone(t, { f: 2400, type: 'square', g: 0.03, a: 0.002, d: 0.05 }); } }, { p: 5 }),
  // the camera goes at her: air, and a chord that climbs with it, and then you are there
  her_rush: S(2.9, 0.6, h => {
    h.noise(0.01, { f: 260, f2: 3400, q: 0.9, g: 0.75, a: 1.55, d: 0.3, glide: 1.7 }); h.noise(0.4, { f: 900, f2: 5200, q: 2.2, g: 0.35, a: 1.2, d: 0.22, glide: 1.35 });
    for (const [f, d] of [[233, 0], [247, 0.05], [330, 0.02], [349, 0.08]]) h.tone(0.05 + d, { f, f2: f * 2.9, type: 'sawtooth', g: 0.07, a: 1.6 - d, d: 0.12, glide: 1.7 });
    h.thud(1.8, 46, 1, 0.5); h.thud(1.8, 118, 0.7, 0.16); h.noise(1.8, { type: 'lowpass', f: 1500, g: 0.6, a: 0.002, d: 0.16 });
    for (const f of [1245, 1319, 1865]) h.tone(1.8, { f, g: 0.03, a: 0.01, d: 0.95 });
  }, { w: 0.3, p: 9, soft: true }),
  // a pan on its rim, going round lower and faster, and then not
  pan_spin: S(PAN.dur + 0.5, 0.5, h => {
    h.thud(0.01, 150, 0.5, 0.05); h.modal(0.012, 690, [[1, 0.4, 0.3], [2.4, 0.25, 0.2], [3.9, 0.14, 0.12]]);
    panHits().forEach((t, i) => { const k = 0.25 + 0.75 * panAt(t).lean / PAN.up, f = i & 1 ? 742 : 690, d = 0.07 + 0.1 * k; h.modal(t + 0.01, f, [[1, 0.5 * k, d], [2.41, 0.32 * k, d * 0.7], [3.93, 0.16 * k, d * 0.5]]); h.click(t + 0.01, 2600, 0.5 * k); });
    h.thud(PAN.dur + 0.02, 210, 0.3, 0.03); h.modal(PAN.dur + 0.02, 690, [[1, 0.25, 0.05]]); // flat on the floor: a pan that lies on stone does not ring
  }, { w: 0.35, p: 8 }),
  // old iron: a long swing, then the latch
  gate_creak: S(1.5, 0.5, h => { h.creak(0.01, 0.75, { rate: 34, res: [520, 1240, 2600, 3900], g: 0.6, q: 26, jitter: 0.3 }); h.creak(0.5, 0.7, { rate: 90, res: [760, 1700, 3300], g: 0.4, q: 30, jitter: 0.2 }); }, { w: 0.35, p: 7 }),
  gate_slam: S(3.4, 0.9, h => { slam(h, 0.008, 1.2); for (const [f, g] of [[196, 0.55], [207, 0.45], [311, 0.35], [523, 0.2]]) h.modal(0.01, f, BELL, g); for (const t of [0.16, 0.27, 0.35]) { h.modal(t, 240, BELL, 0.2); h.click(t, 2400, 0.4); } latchClick(h, 0.55, 1, 900); }, { w: 0.6, p: 9, soft: true }),
};
