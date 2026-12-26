// Synthesis toolkit. Every sound the game makes itself was made beforehand (tools/sfx/bake.mjs) and lies in one small file, the bank: making them on the
// phone took an audio engine of its own for each, two hundred in one night, and the phone closed the page. Making one on the spot is only for a missing bank.
export const SR = 32000;
const cache = new Map(), pending = new Map();
let chain = Promise.resolve();

export function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);

let hiss = null;
/** Three seconds of noise, one copy for everybody. (A copy for each of the 240 sounds made while loading came to 90 MB.) */
export function noiseBuffer(ac) {
  if (hiss) return hiss;
  hiss = ac.createBuffer(1, SR * 3, SR); const r = rng(7), d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return hiss;
}
export function shaperCurve(k) { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; c[i] = Math.tanh(k * x) / Math.tanh(k); } return c; }

const OAC = () => globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;

// Helpers bound to one offline context. Times in seconds.
function toolkit(ac, seed) {
  const r = rng(seed); let nb = null;
  const h = { ac, r, out: ac.destination, rand: (a, b) => a + r() * (b - a) };
  h.gain = (v = 1, to = h.out) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  h.filter = (type, f, q = 0.7, to = h.out, g = 0) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = g; n.connect(to); return n; };
  h.shaper = (k, to = h.out) => { const s = ac.createWaveShaper(); s.curve = shaperCurve(k); s.connect(to); return s; };
  // attack / hold / exponential decay envelope into `to`
  h.env = (t, g, a, d, to = h.out, hold = 0) => {
    const n = ac.createGain(), p = n.gain; t = Math.max(0, t);
    p.value = 0; p.setValueAtTime(0, t); p.linearRampToValueAtTime(g, t + Math.max(0.001, a));
    if (hold) p.setValueAtTime(g, t + a + hold);
    p.setTargetAtTime(0, t + a + hold + 0.001, Math.max(0.002, d / 4));
    n.connect(to); return n;
  };
  h.tone = (t, o) => {
    const { f, f2, type = 'sine', g = 0.5, a = 0.004, d = 0.3, hold = 0, to = h.out, glide, vib = 0, vibHz = 5, det = 0 } = o;
    const s = ac.createOscillator(); s.type = type; s.detune.value = det; t = Math.max(0, t);
    s.frequency.setValueAtTime(f, t); if (f2) s.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + (glide || a + hold + d));
    if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vibHz; lg.gain.value = vib; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + a + hold + d * 2); }
    s.connect(h.env(t, g, a, d, to, hold)); s.start(t); s.stop(t + a + hold + d * 2 + 0.05); return s;
  };
  h.noise = (t, o) => {
    const { type = 'bandpass', f = 1000, f2, q = 1, g = 0.5, a = 0.003, d = 0.2, hold = 0, to = h.out, glide } = o;
    nb ||= noiseBuffer(ac); t = Math.max(0, t);
    const s = ac.createBufferSource(); s.buffer = nb; s.loop = true;
    const fl = h.filter(type, f, q, h.env(t, g, a, d, to, hold));
    if (f2) { fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(f2, t + (glide || a + hold + d)); }
    s.connect(fl); s.start(t, r() * 2); s.stop(t + a + hold + d * 2 + 0.05); return fl;
  };
  // struck resonator: a list of [ratio, amp, decaySeconds]
  h.modal = (t, base, list, g = 1, to = h.out, a = 0.002) => { for (const [k, amp, d] of list) if (base * k < 14000) h.tone(t, { f: base * k * (1 + (r() - 0.5) * 0.004), g: g * amp, a, d, to }); };
  h.thud = (t, f, g, d, to = h.out) => { h.tone(t, { f: f * 2.2, f2: f * 0.7, g, d, glide: d * 0.5, to }); h.noise(t, { type: 'lowpass', f: f * 5, g: g * 0.8, d: d * 0.5, to }); };
  h.click = (t, f, g, to = h.out) => h.noise(t, { f, q: 3, g, a: 0.001, d: 0.012, to });
  // stick-slip friction: a buzzy oscillator whose rate wanders, through wooden / metal resonances
  h.creak = (t, dur, o = {}) => {
    const { rate = 40, res = [520, 1150, 2300], g = 0.5, q = 14, jitter = 0.5, to = h.out } = o;
    const s = ac.createOscillator(); s.type = 'sawtooth'; const n = Math.ceil(dur / 0.03);
    let cur = rate; s.frequency.setValueAtTime(cur, t);
    for (let i = 1; i <= n; i++) { cur = Math.max(rate * 0.35, Math.min(rate * 2.6, cur * (1 + (r() - 0.5) * jitter))); s.frequency.linearRampToValueAtTime(cur, t + i * 0.03); }
    const am = ac.createGain(), p = am.gain; p.value = 0; p.setValueAtTime(0, t);
    for (let x = 0.04; x < dur; x += 0.04 + r() * 0.06) p.linearRampToValueAtTime(r() < 0.18 ? 0.05 : 0.35 + r() * 0.65, t + x);
    p.linearRampToValueAtTime(0, t + dur);
    s.connect(am); res.forEach((f, i) => { const b = h.filter('bandpass', f * h.rand(0.95, 1.05), q, h.gain(g / (1 + i * 0.6), to)); am.connect(b); });
    s.start(t); s.stop(t + dur + 0.02);
  };
  // source-filter voice: glottal buzz + breath through moving formants
  h.voice = (t, dur, o) => {
    const { f0, f1 = f0, formants = [[700, 8], [1200, 9], [2600, 10]], g = 0.6, breath = 0.1, vib = 0, vibHz = 5.5, a = 0.02, rel = 0.1, to = h.out, type = 'sawtooth', formants2 } = o;
    const s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vibHz; lg.gain.value = vib; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + dur + rel); }
    const e = h.env(t, g, a, rel * 2, to, Math.max(0, dur - a));
    const mix = ac.createGain(); s.connect(mix);
    if (breath) { nb ||= noiseBuffer(ac); const n = ac.createBufferSource(), ng = ac.createGain(); n.buffer = nb; n.loop = true; ng.gain.value = breath; n.connect(ng); ng.connect(mix); n.start(t, r() * 2); n.stop(t + dur + rel * 2); }
    formants.forEach(([f, q], i) => { const b = h.filter('bandpass', f, q, e); if (formants2) { b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(formants2[i][0], t + dur); } const bg = ac.createGain(); bg.gain.value = 2.2 / (1 + i * 0.8); mix.connect(bg); bg.connect(b); });
    s.start(t); s.stop(t + dur + rel * 2 + 0.05);
  };
  return h;
}

function finish(buf, level, loop) {
  const chans = []; for (let c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c));
  let peak = 0; for (const d of chans) for (let i = 0; i < d.length; i++) { const v = d[i]; if (v !== v) d[i] = 0; else if (Math.abs(v) > peak) peak = Math.abs(v); }
  const k = peak > 1e-6 ? level / peak : 0, fade = Math.min(400, buf.length >> 3);
  for (const d of chans) { for (let i = 0; i < d.length; i++) d[i] *= k; if (!loop) for (let i = 0; i < fade; i++) d[d.length - 1 - i] *= i / fade; }
  return buf;
}
// fold the tail into the head so the buffer repeats without a seam
function seamless(ac, buf) {
  const n = Math.min(Math.floor(buf.length * 0.2), Math.floor(SR * 0.25)), len = buf.length - n;
  const out = ac.createBuffer(buf.numberOfChannels, len, buf.sampleRate);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const s = buf.getChannelData(c), d = out.getChannelData(c); d.set(s.subarray(0, len));
    for (let i = 0; i < n; i++) { const x = i / n; d[i] = s[i] * Math.sin(x * Math.PI / 2) + s[len + i] * Math.cos(x * Math.PI / 2); }
  }
  return out;
}

export const stats = { rendered: 0, maxBuildMs: 0, errors: 0, lastError: '', last: '' };
// The bank: 4 bits for each sample (IMA ADPCM), unpacked here in about a millisecond, so a sound is there the moment it is asked for and keeps its exact length.
const STEP = Int16Array.from({ length: 89 }, (_, i) => Math.min(32767, Math.round(7 * 1.1 ** i))), MOVE = [-1, -1, -1, -1, 2, 4, 6, 8];
const got = [], coming = []; let bank = null, home = '';
export function unpack(bytes, at, n, out = new Float32Array(n)) {
  let v = 0, i = 0;
  for (let k = 0; k < n; k++) {
    const b = bytes[at + (k >> 1)], c = k & 1 ? b >> 4 : b & 15, s = STEP[i]; let d = s >> 3; if (c & 4) d += s; if (c & 2) d += s >> 1; if (c & 1) d += s >> 2;
    v = c & 8 ? v - d : v + d; v = v > 32767 ? 32767 : v < -32768 ? -32768 : v; i += MOVE[c & 7]; i = i < 0 ? 0 : i > 88 ? 88 : i; out[k] = v / 32768;
  }
  return out;
}
export function pack(f) {
  const out = new Uint8Array(f.length + 1 >> 1); let v = 0, i = 0;
  for (let k = 0; k < f.length; k++) {
    const x = Math.max(-32768, Math.min(32767, Math.round(f[k] * 32768))), s = STEP[i]; let d = x - v, c = 0; if (d < 0) { c = 8; d = -d; }
    if (d >= s) { c |= 4; d -= s; } if (d >= s >> 1) { c |= 2; d -= s >> 1; } if (d >= s >> 2) c |= 1;
    let e = s >> 3; if (c & 4) e += s; if (c & 2) e += s >> 1; if (c & 1) e += s >> 2; v = c & 8 ? v - e : v + e; v = v > 32767 ? 32767 : v < -32768 ? -32768 : v;
    i += MOVE[c & 7]; i = i < 0 ? 0 : i > 88 ? 88 : i; out[k >> 1] |= k & 1 ? c << 4 : c;
  }
  return out;
}
/** Fetch file i of the bank, { files, keys: { key: [file, first byte, samples, 2 for half rate] } }. */
export function loadBank(all, i, base) {
  bank = all; home = base;
  return coming[i] ||= fetch(base + all.files[i]).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => { got[i] = new Uint8Array(b); }).catch(() => { coming[i] = null; });
}
function take(key) {
  const e = bank?.keys[key], b = e && got[e[0]]; if (!b) return;
  try { const a = new AudioBuffer({ length: e[2], sampleRate: SR / (e[3] || 1), numberOfChannels: 1 }); unpack(b, e[1], e[2], a.getChannelData(0)); cache.set(key, a); return a; } catch { return undefined; }
}
export const cached = key => cache.get(key) || take(key);
/** bytes of unpacked sounds kept */
export const held = () => { let n = 0; for (const b of cache.values()) n += b.length * b.numberOfChannels * 4; return n; };
export const release = key => cache.delete(key); // one-off renders (speech) are not kept
// Render `build(toolkit)` into a buffer. Jobs run one at a time, each yielding to the page first.
export function render(key, dur, level, build, { loop = false, urgent = false } = {}) {
  const had = cached(key); if (had) return Promise.resolve(had);
  if (pending.has(key)) return pending.get(key);
  const job = async () => {
    await new Promise(res => setTimeout(res, 0));
    const e = bank?.keys[key]; if (e) await loadBank(bank, e[0], home);
    try {
      const had = cached(key); if (had) return had;
      const t0 = performance.now();
      const ac = new (OAC())(1, Math.ceil(dur * SR), SR);
      build(toolkit(ac, hash(key.replace(/~loop$/, ''))));
      stats.maxBuildMs = Math.max(stats.maxBuildMs, performance.now() - t0);
      let buf = await ac.startRendering();
      if (loop) buf = seamless(ac, buf);
      finish(buf, level, loop); cache.set(key, buf); stats.rendered++; stats.last = key; return buf;
    } catch (e) { stats.errors++; stats.lastError = key + ': ' + e.message; return null; }
    finally { pending.delete(key); }
  };
  const p = urgent ? job() : (chain = chain.then(job, job));
  pending.set(key, p); return p;
}
