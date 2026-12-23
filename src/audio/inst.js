// Sampled-from-synthesis instruments. Notes are rendered on a coarse grid and repitched.
import { render, cached, midiHz } from './synth.js';

const I = (d, l, f, o = {}) => ({ d, l, f, grid: 3, ...o });
export const INST = {
  piano: I(3.2, 0.5, (h, f) => {
    const lp = h.filter('lowpass', Math.min(9000, 900 + f * 7)); const B = 0.0004;
    for (let n = 1; n <= 9 && f * n < 9000; n++) { const fn = f * n * Math.sqrt(1 + B * n * n), a = 0.5 / n ** 1.35, d = 2.8 / (1 + 0.45 * (n - 1)); h.tone(0.004, { f: fn, g: a, d, to: lp }); h.tone(0.004, { f: fn * 1.0018, g: a * 0.55, d: d * 1.2, to: lp }); }
    h.noise(0.002, { f: 1800, q: 0.7, g: 0.12, d: 0.025 }); h.thud(0.002, 90, 0.08, 0.05);
  }),
  musicbox: I(2.6, 0.45, (h, f) => { h.modal(0.004, f, [[1, 0.7, 1.9], [2.0, 0.1, 0.9], [3.92, 0.16, 0.45], [6.27, 0.12, 0.2], [9.1, 0.05, 0.08]]); h.tone(0.004, { f: f * 1.004, g: 0.2, d: 1.4 }); h.click(0.002, 6000, 0.12); h.thud(0.003, 240, 0.05, 0.03); }),
  bell: I(3.4, 0.45, (h, f) => { h.modal(0.004, f, [[0.5, 0.2, 3], [1, 0.6, 2.4], [1.19, 0.3, 1.8], [1.5, 0.15, 1.2], [2, 0.35, 1.3], [2.74, 0.2, 0.8], [3.76, 0.12, 0.45], [5.4, 0.06, 0.2]]); h.tone(0.004, { f: f * 1.003, g: 0.3, d: 2 }); h.click(0.003, 4000, 0.15); }),
  bigbell: I(6.5, 0.7, (h, f) => { [[0.5, 0.5, 6], [1, 0.6, 4.6], [1.183, 0.45, 3.6], [1.506, 0.25, 2.6], [2, 0.5, 2.6], [2.51, 0.22, 1.8], [2.66, 0.18, 1.5], [3.01, 0.16, 1.2], [4.1, 0.1, 0.7], [5.4, 0.06, 0.4]].forEach(([k, a, d]) => { h.tone(0.008, { f: f * k, g: a * 0.55, a: 0.004, d }); h.tone(0.008, { f: f * k * 1.0028, g: a * 0.35, a: 0.004, d: d * 0.9 }); }); h.click(0.003, 1400, 0.4); h.thud(0.004, 70, 0.35, 0.2); }, { grid: 2 }),
  voice: I(2.8, 0.42, (h, f) => { [-8, 7].forEach((c, i) => h.voice(0.01 + i * 0.02, 1.7, { f0: f * 2 ** (c / 1200), breath: 0.35, g: 0.35, a: 0.25, rel: 0.45, vib: f * 0.012, vibHz: 5.1 + i * 0.4, formants: [[450, 6], [850, 7], [2800, 11]], formants2: [[650, 6], [1050, 7], [2900, 11]], to: h.filter('lowpass', 4200) })); h.tone(0.01, { f, g: 0.14, a: 0.3, hold: 1.2, d: 0.9 }); }),
  strings: I(4.2, 0.34, (h, f) => { const lp = h.filter('lowpass', Math.min(5000, 700 + f * 5), 0.5); [-14, -6, 3, 12].forEach((c, i) => h.tone(0.01, { f, det: c, type: 'sawtooth', g: 0.2, a: 0.7 + i * 0.08, hold: 2.0, d: 1.2, vib: f * 0.006, vibHz: 4.6 + i * 0.35, to: lp })); }, { grid: 4 }),
  low: I(5.0, 0.4, (h, f) => { const lp = h.filter('lowpass', 420, 1.2); h.tone(0.01, { f, type: 'sawtooth', g: 0.35, a: 1.0, hold: 2.4, d: 1.4, to: lp }); h.tone(0.01, { f: f * 1.006, type: 'sawtooth', g: 0.25, a: 1.3, hold: 2.1, d: 1.4, to: lp }); h.tone(0.01, { f: f * 0.5, g: 0.4, a: 1.0, hold: 2.4, d: 1.4 }); h.noise(0.01, { f: f * 4, q: 8, g: 0.12, a: 1.5, hold: 2, d: 1.4 }); }, { grid: 4 }),
  pizz: I(0.9, 0.42, (h, f) => { const lp = h.filter('lowpass', Math.min(6000, f * 7)); lp.frequency.setTargetAtTime(f * 1.5, 0.01, 0.08); h.tone(0.004, { f, type: 'sawtooth', g: 0.4, d: 0.5, to: lp }); h.tone(0.004, { f: f * 1.003, type: 'triangle', g: 0.4, d: 0.6 }); h.click(0.002, 1500, 0.15); }, { grid: 3 }),
  brass: I(1.8, 0.45, (h, f) => { const lp = h.filter('lowpass', f * 1.5, 1.5); lp.frequency.setValueAtTime(f * 1.2, 0); lp.frequency.linearRampToValueAtTime(Math.min(8000, f * 7), 0.12); lp.frequency.setTargetAtTime(f * 2.5, 0.15, 0.4); const sh = h.shaper(1.8, lp); [-7, 6].forEach(c => h.tone(0.008, { f: f * 0.985, f2: f, glide: 0.07, det: c, type: 'sawtooth', g: 0.3, a: 0.05, hold: 0.7, d: 0.6, to: sh })); }, { grid: 3 }),
  timp: I(1.6, 0.75, (h, f) => { h.tone(0.004, { f: f * 1.25, f2: f, glide: 0.12, g: 0.8, d: 1.0 }); h.modal(0.004, f, [[1.5, 0.3, 0.5], [1.98, 0.2, 0.35], [2.44, 0.12, 0.25]]); h.noise(0.003, { type: 'lowpass', f: 700, g: 0.5, d: 0.09 }); }, { grid: 2 }),
  snare: I(0.5, 0.36, h => { h.noise(0.003, { f: 2200, q: 0.6, g: 0.7, d: 0.16 }); h.tone(0.003, { f: 220, f2: 160, g: 0.3, d: 0.08 }); }, { fixed: true }),
  clank: I(0.9, 0.34, h => { h.modal(0.004, 520, [[1, 0.5, 0.4], [1.47, 0.4, 0.3], [2.56, 0.25, 0.18], [3.9, 0.15, 0.1]]); h.click(0.002, 3000, 0.4); }, { fixed: true }),
  tick: I(0.15, 0.3, h => { h.click(0.002, 2800, 0.9); h.modal(0.003, 1400, [[1, 0.3, 0.04]]); }, { fixed: true }),
};

export function instKey(name, midi) {
  const s = INST[name], m = s.fixed ? 60 : Math.round(midi / s.grid) * s.grid;
  return { key: 'i:' + name + ':' + m, m, s, rate: s.fixed ? 1 : 2 ** ((midi - m) / 12) };
}
export function instBuffer(name, midi, urgent) {
  const { key, m, s, rate } = instKey(name, midi);
  return { rate, buf: cached(key), ready: cached(key) ? null : render(key, s.d, s.l, h => s.f(h, midiHz(m)), { urgent }) };
}
