// Character "speech": not words, but syllables shaped by the text so each voice is recognisable.
import { noiseBuffer, hash, rng } from './synth.js';

const V = { a: [760, 1220, 2600], e: [500, 1800, 2550], i: [310, 2200, 2950], o: [520, 900, 2450], u: [340, 900, 2300], y: [320, 2100, 2900] };
// f0 pitch, syl seconds, range = intonation swing, fm = formant scale
export const VOICES = {
  milo:   { f0: 158, syl: 0.115, range: 0.28, fm: 1.0, type: 'sawtooth', breath: 0.12, q: 6, lp: 4200 },
  sage:   { f0: 222, syl: 0.135, range: 0.14, fm: 1.12, type: 'sawtooth', breath: 0.22, q: 7, lp: 4800 },
  dex:    { f0: 122, syl: 0.12, range: 0.2, fm: 0.94, type: 'sawtooth', breath: 0.08, q: 5, lp: 3600, punch: true },
  ivy:    { f0: 245, syl: 0.15, range: 0.1, fm: 1.18, type: 'triangle', breath: 0.55, q: 6, lp: 4000, gain: 0.8 },
  wren:   { f0: 305, syl: 0.11, range: 0.3, fm: 1.3, type: 'sawtooth', breath: 0.15, q: 6, lp: 6000, radio: true },
  pip:    { f0: 395, syl: 0.165, range: 0.18, fm: 1.45, type: 'triangle', breath: 0.6, q: 8, lp: 6500, echo: 0.19, vib: 7 },
  keeper: { f0: 108, syl: 0.165, range: 0.22, fm: 0.9, type: 'sawtooth', breath: 0.12, q: 7, lp: 2600, vib: 1.5, chest: true },
  keeperDark: { f0: 72, syl: 0.19, range: 0.34, fm: 0.74, type: 'sawtooth', breath: 0.5, q: 8, lp: 3200, dark: true, chest: true, echo: 0.09 },
  nettle: { f0: 335, syl: 0.13, range: 0.08, fm: 1.25, type: 'square', breath: 0.06, q: 14, lp: 5500, punch: true, tin: true },
  suet:   { f0: 84, syl: 0.18, range: 0.18, fm: 0.8, type: 'sawtooth', breath: 0.25, q: 5, lp: 1100, pot: true },
  latch:  { f0: 116, syl: 0.14, range: 0.07, fm: 0.98, type: 'sawtooth', breath: 0.3, q: 10, lp: 2900, punch: true, echo: 0.11 },
  odette: { f0: 262, syl: 0.24, range: 0.12, fm: 1.1, type: 'sawtooth', breath: 0.3, q: 7, lp: 4500, vib: 6, legato: true, echo: 0.23 },
};

export function plan(who, text) {
  const v = VOICES[who] || VOICES.milo, r = rng(hash(who + text)), syls = []; let t = 0.06;
  for (const word of String(text).toLowerCase().split(/\s+/).filter(Boolean)) {
    const groups = word.replace(/[^a-z0-9']/g, '').match(/[aeiouy]+|\d/g) || (/[a-z]/.test(word) ? ['u'] : []);
    groups.slice(0, 4).forEach((g, i) => { const d = v.syl * (0.8 + r() * 0.45) * (i === groups.length - 1 ? 1.15 : 1); syls.push({ t, d, vow: V[g[0]] || V.a, bend: r() * 2 - 1, stress: i === 0 }); t += d; });
    t += /[.!?…]["')]*$/.test(word) ? v.syl * 2.4 : /[,;:\-]$/.test(word) ? v.syl * 1.3 : v.syl * 0.25;
    if (t > 7.5) break;
  }
  if (!syls.length) syls.push({ t, d: v.syl, vow: V.u, bend: 0, stress: true }), t += v.syl;
  const q = /\?["')]*\s*$/.test(text), x = /!["')]*\s*$/.test(text);
  return { v, syls, q, x, dur: t + 0.15 + (v.echo ? 0.6 : 0.05) };
}

export function build(h, p) {
  const ac = h.ac, { v, syls, q, x } = p; let out = h.out;
  if (v.radio) { // walkie-talkie: narrow band, crunch, hiss and squelch
    const hp = h.filter('highpass', 520, 0.9, h.filter('lowpass', 2700, 1.2, h.shaper(4, h.gain(0.7))));
    const end = syls[syls.length - 1]; const e = end.t + end.d;
    h.noise(0.02, { f: 1900, q: 0.6, g: 0.07, a: 0.01, hold: e, d: 0.05 });
    h.click(0.005, 1500, 0.8); h.noise(e + 0.02, { f: 2200, q: 0.8, g: 0.45, d: 0.07 }); h.click(e + 0.09, 1200, 0.6);
    out = hp;
  }
  if (v.echo) { const d = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(), inp = ac.createGain(); d.delayTime.value = v.echo; fb.gain.value = 0.34; wet.gain.value = 0.4; inp.connect(out); inp.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(out); out = inp; }
  if (v.pot) { // a voice bouncing round inside a copper pot
    const inp = ac.createGain(); [232, 341, 485].forEach(f => { const b = h.filter('bandpass', f, 9, h.gain(1.6, out)); inp.connect(b); }); const dry = h.gain(0.5, out); inp.connect(dry); out = inp;
  }
  if (v.tin) out = h.filter('peaking', 2900, 3, out, 9);
  let dest = h.filter('lowpass', v.lp, 0.7, out);
  if (v.dark) dest = h.shaper(3.5, dest);
  const amp = ac.createGain(); amp.gain.value = 0; amp.connect(dest);
  const mix = ac.createGain();
  const F = [0, 1, 2].map(i => { const b = h.filter('bandpass', 500 * (i + 1), v.q * (1 + i * 0.3), amp); const g = ac.createGain(); g.gain.value = [3, 2, 1][i]; mix.connect(g); g.connect(b); return b; });
  const oscs = (v.dark ? [1, 0.5, 1.414 / 2] : v.chest ? [1, 0.5] : [1]).map((k, i) => { const o = ac.createOscillator(); o.type = v.type; const g = ac.createGain(); g.gain.value = i ? 0.45 : 0.8; o.connect(g); g.connect(mix); return { o, k }; });
  if (v.breath) { const n = ac.createBufferSource(), ng = ac.createGain(); n.buffer = noiseBuffer(ac); n.loop = true; ng.gain.value = v.breath; n.connect(ng); ng.connect(mix); n.start(0); }
  const low = h.filter('lowpass', 420, 0.5, h.gain(0.22, amp)); mix.connect(low);
  let vib = null; if (v.vib) { vib = ac.createOscillator(); const vg = ac.createGain(); vib.frequency.value = 5.3; vg.gain.value = v.vib; vib.connect(vg); oscs.forEach(o => vg.connect(o.o.frequency)); vib.start(0); }
  syls.forEach((s, i) => {
    const tail = i / Math.max(1, syls.length - 1), last = i >= syls.length - 2;
    const f = v.f0 * (1 + s.bend * v.range * 0.6 + (s.stress ? v.range * 0.25 : 0) - tail * 0.1 + (q && last ? 0.28 : 0) + (x ? 0.1 : 0));
    for (const { o, k } of oscs) { if (!i) o.frequency.setValueAtTime(f * k, 0); o.frequency.setTargetAtTime(f * k, s.t, v.legato ? 0.07 : 0.018); o.frequency.setTargetAtTime(f * k * (q && last ? 1.12 : 0.93), s.t + s.d * 0.55, 0.05); }
    F.forEach((b, j) => b.frequency.setTargetAtTime(s.vow[j] * v.fm, s.t, v.legato ? 0.05 : 0.02));
    const g = (s.stress ? 1 : 0.72) * (x ? 1.15 : 1);
    amp.gain.setTargetAtTime(g, s.t, v.punch ? 0.006 : v.legato ? 0.05 : 0.018);
    amp.gain.setTargetAtTime(v.legato ? g * 0.55 : 0.04, s.t + s.d * (v.punch ? 0.6 : 0.75), v.legato ? 0.08 : 0.022);
  });
  const l = syls[syls.length - 1], end = l.t + l.d; amp.gain.setTargetAtTime(0, end, v.legato ? 0.12 : 0.03);
  for (const { o } of oscs) { o.start(0); o.stop(Math.min(p.dur, end + 0.6)); }
}
