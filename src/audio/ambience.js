// Room beds (live filtered noise and hum) plus sparse events. No room ticks: the clocks are stopped.
// bed: [filterType, hz, q, gain, lfoHz, lfoDepthHz]; hum: [hz, gain, wave]; ev: [kind, minGap, maxGap, vol]
const wind = (g, f = 420) => ['bandpass', f, 1.6, g, 0.09, f * 0.5];
const air = (g, f = 300) => ['lowpass', f, 0.5, g, 0.05, f * 0.2];
export const ROOM_AMB = {
  yard: { wet: 'none', beds: [wind(0.16), ['bandpass', 1100, 7, 0.022, 0.13, 380], ['highpass', 5000, 0.5, 0.012, 0.3, 900]], ev: [['wind_gust', 4, 11, 0.8], ['thunder', 35, 80, 0.35]] },
  foyer: { wet: 'large', beds: [air(0.07, 240), wind(0.018, 600)], ev: [['groan', 9, 24, 0.6], ['window_tap', 30, 70, 0.3]] },
  parlor: { wet: 'small', beds: [air(0.05, 260)], ev: [['groan', 12, 30, 0.45], ['ember', 0.7, 3, 0.5]] },
  dining: { wet: 'small', beds: [air(0.05, 220), wind(0.012, 700)], ev: [['groan', 10, 26, 0.5], ['clink', 18, 45, 0.3]] },
  kitchen: { wet: 'small', beds: [air(0.06, 200)], hum: [[55, 0.012]], ev: [['drip', 1.2, 4, 0.6], ['clink', 14, 35, 0.35], ['groan', 20, 40, 0.35]] },
  servstair: { wet: 'small', beds: [wind(0.035, 520)], ev: [['groan', 6, 15, 0.7]] },
  cellarstair: { wet: 'large', beds: [air(0.09, 160), wind(0.02, 340)], ev: [['drip', 2, 6, 0.6], ['groan', 10, 22, 0.6]] },
  cellar: { wet: 'large', beds: [['lowpass', 90, 0.7, 0.3, 0.07, 30], wind(0.014, 250)], hum: [[36.7, 0.05], [37.3, 0.05]], ev: [['drip', 0.9, 3.5, 0.8], ['pipe', 8, 20, 0.6], ['rumble', 14, 30, 0.8]] },
  westhall: { wet: 'small', beds: [air(0.04, 280), wind(0.02, 650)], ev: [['groan', 7, 18, 0.6], ['window_tap', 25, 55, 0.35]] },
  nursery: { wet: 'small', beds: [air(0.04, 320)], ev: [['box', 7, 16, 0.5], ['groan', 18, 40, 0.3]] },
  piproom: { wet: 'small', beds: [air(0.03, 300), wind(0.01, 800)], ev: [['box', 10, 24, 0.35], ['breath', 12, 28, 0.25]] },
  easthall: { wet: 'small', beds: [air(0.04, 260), wind(0.022, 560)], ev: [['groan', 8, 20, 0.6], ['hum', 25, 50, 0.3]] },
  odette: { wet: 'small', beds: [air(0.035, 300), wind(0.015, 900)], ev: [['hum', 9, 22, 0.45], ['groan', 20, 45, 0.3]] },
  guestroom: { wet: 'small', beds: [air(0.03, 260), wind(0.012, 620)], ev: [['hum', 26, 60, 0.18], ['window_tap', 30, 70, 0.3], ['groan', 20, 45, 0.3]] },
  library: { wet: 'small', beds: [air(0.045, 200)], ev: [['whisper', 6, 17, 0.35], ['page', 7, 19, 0.6], ['groan', 18, 40, 0.3]] },
  gallery: { wet: 'large', beds: [air(0.05, 250)], ev: [['groan', 11, 26, 0.45], ['whisper', 25, 55, 0.2]] },
  ballroom: { wet: 'large', beds: [air(0.06, 260), wind(0.012, 500)], ev: [['strings', 6, 13, 0.5], ['chandelier', 10, 25, 0.35]] },
  workshop: { wet: 'small', beds: [air(0.04, 240)], hum: [[98, 0.006]], ev: [['gear', 0.45, 0.55, 0.45], ['pipe', 14, 30, 0.3], ['spring', 7, 18, 0.4]] },
  tower: { wet: 'large', beds: [wind(0.09, 380), air(0.12, 130)], hum: [[41.2, 0.06]], ev: [['gear', 0.9, 1.0, 0.9], ['cog', 3, 3.2, 0.5], ['wind_gust', 7, 16, 0.6], ['pipe', 8, 18, 0.5]] },
};
// small one-off event sounds, rendered like sfx: [dur, level, build]
export const AMB_SFX = {
  groan: [3.0, 0.2, h => { h.creak(0.05, h.rand(1.2, 2.6), { rate: h.rand(14, 30), res: [h.rand(140, 260), h.rand(380, 620), 1100], g: 0.6, q: 18, jitter: 0.3 }); h.thud(h.rand(0.1, 1.5), 45, 0.2, 0.3); }, 4],
  drip: [0.6, 0.17, h => { const f = h.rand(700, 1500); h.tone(0.01, { f, f2: f * 2.3, glide: 0.05, g: 0.5, a: 0.002, d: 0.09 }); h.tone(0.07, { f: f * 1.6, f2: f * 2.4, g: 0.14, d: 0.06 }); h.click(0.008, 3000, 0.1); }, 5],
  pipe: [2.4, 0.18, h => { let t = 0.02; const n = 1 + (h.r() * 3 | 0); for (let i = 0; i < n; i++) { h.modal(t, h.rand(150, 230), [[1, 0.5, 1.4], [2.76, 0.3, 0.8], [5.4, 0.15, 0.3]]); t += h.rand(0.15, 0.4); } }, 3],
  rumble: [4.0, 0.3, h => { h.noise(0.05, { type: 'lowpass', f: 110, g: 1, a: 1.4, d: 2.0 }); h.tone(0.05, { f: 31, f2: 27, g: 0.4, a: 1.2, d: 2.2 }); }, 2],
  clink: [1.0, 0.09, h => { h.modal(0.01, h.rand(1400, 2600), [[1, 0.4, 0.4], [2.31, 0.2, 0.2], [3.9, 0.1, 0.1]]); h.modal(h.rand(0.1, 0.25), h.rand(1400, 2600), [[1, 0.2, 0.25]]); }, 4],
  ember: [0.4, 0.09, h => { for (let i = 0; i < 6; i++) h.noise(h.rand(0.005, 0.3), { type: 'highpass', f: h.rand(1500, 5000), g: h.rand(0.1, 0.8), d: 0.008 }); }, 5],
  box: [4.0, 0.13, h => { const M = [76, 79, 81, 79, 74], a = h.r() * 3 | 0, n = 2 + (h.r() * 3 | 0); let t = 0.02; for (let i = a; i < Math.min(5, a + n); i++) { const f = 440 * 2 ** ((M[i] - 69) / 12) * h.rand(0.985, 1.008); h.modal(t, f, [[1, 0.5, 1.6], [3.92, 0.1, 0.4], [6.27, 0.07, 0.15]]); h.click(t, 6000, 0.08); t += h.rand(0.4, 0.75); } }, 4],
  hum: [4.0, 0.08, h => { let t = 0.05; [64, 67, 69].slice(0, 2 + (h.r() * 2 | 0)).forEach(m => { h.voice(t, 0.8, { f0: 440 * 2 ** ((m - 69) / 12), breath: 0.5, g: 0.5, a: 0.3, rel: 0.3, vib: 4, formants: [[320, 5], [800, 7], [2400, 9]] }); t += 0.95; }); }, 3],
  page: [0.9, 0.11, h => { h.noise(0.01, { f: 2500, f2: 5500, q: 0.8, g: 0.4, a: 0.15, d: 0.15 }); h.noise(0.35, { f: 4200, f2: 1800, q: 1, g: 0.5, a: 0.02, d: 0.14 }); h.thud(0.5, 160, 0.2, 0.04); }, 4],
  strings: [5.0, 0.09, h => { const lp = h.filter('lowpass', 1100); const c = [[52, 59, 64], [57, 60, 64], [59, 63, 66]][h.r() * 3 | 0]; c.forEach(m => [-11, 9].forEach(det => h.tone(0.05, { f: 440 * 2 ** ((m + 12 - 69) / 12) * 0.99, det, type: 'sawtooth', g: 0.15, a: 1.8, hold: 0.8, d: 2, vib: 4, vibHz: 4.5, to: lp }))); }, 3],
  chandelier: [2.0, 0.07, h => { for (let i = 0; i < 14; i++) h.modal(h.r() * 1.2, h.rand(2800, 6500), [[1, h.rand(0.05, 0.3), 0.4]]); }, 3],
  gear: [0.4, 0.13, h => { h.click(0.005, h.rand(1100, 1900), 0.8); h.modal(0.006, h.rand(280, 420), [[1, 0.3, 0.09], [2.7, 0.15, 0.05]]); h.thud(0.006, 110, 0.3, 0.05); h.click(h.rand(0.09, 0.14), 2600, 0.3); }, 4],
  cog: [1.2, 0.16, h => { h.thud(0.01, 55, 0.8, 0.25); h.modal(0.012, 190, [[1, 0.3, 0.7], [1.52, 0.2, 0.5], [3.4, 0.1, 0.2]]); h.creak(0.08, 0.5, { rate: 40, res: [400, 1200], g: 0.2 }); }, 2],
  spring: [1.5, 0.07, h => { h.tone(0.01, { f: h.rand(400, 700), f2: h.rand(800, 1100), g: 0.4, d: 0.9, vib: 60, vibHz: 16 }); h.click(0.008, 3000, 0.4); }, 3],
};
