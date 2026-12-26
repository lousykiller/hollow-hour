// The Hollow Hour audio engine: recorded voices, music and effects, and a bank of sounds made beforehand.
import { decode } from './decode.js';
import { render, release, cached, held, loadBank, noiseBuffer, rng, shaperCurve, stats as synthStats } from './synth.js';
import { SFX as BASE } from './sfx.js';
import { INTENSE } from './sfx_intense.js';
import { COMEDY } from './sfx_comedy.js';
import { CINE } from './sfx_cine.js';
import { INST, instBuffer } from './inst.js';
import { TRACKS } from './music.js';
import { ROOM_AMB, AMB_SFX } from './ambience.js';
import { createScore } from './score.js';
import { BANK } from './bank.js';

export const SFX = { ...COMEDY, ...CINE, ...BASE, ...INTENSE };
SFX.sting_big = { ...SFX.sting_big, scare: true };
export const SFX_KEYS = Object.keys(SFX), MUSIC_KEYS = Object.keys(TRACKS), ROOM_KEYS = Object.keys(ROOM_AMB);
const MAX_VOICES = 24;
// recorded scare sounds that sneak up instead of hitting: they never silence the house
const CREEP = new Set('nettle_lean china_creak china_tick coats gear_ticks hand_creep hand_gone hush_hold lamp_out pat pip_giggle shadow_go bib seat latch_sink brass_drag'.split(' ').map(k => 'scare_' + k));
const LEAD = 0.45; // seconds of near silence before a full-mode scare lands
const LAYER_AT = [-1, 0.12, 0.38, 0.64]; // closeness at which each chase layer starts to fade in
const layerGain = (c, i) => clamp((c - LAYER_AT[i]) / 0.22, 0, 1);
const NOTE_MIDI = [64, 67, 69, 67, 62];
const NOTE_OCT = { piano: 0, musicbox: 12, bell: 12, bigbell: -12, voice: 0 };
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
let lineId = 0;

// opts.context lets tests drive an OfflineAudioContext.
export function createAudio(opts = {}) {
  let ac = null, G = null, timer = 0, unlocked = false, gentle = false, disposed = false;
  const offline = !!opts.context;
  const L = { x: 0, y: 0, z: 0, yaw: 0 };
  const vol = { master: 0.9, music: 0.7 };
  const voices = [], loops = new Map(), pend = new Set(), rand = rng(1234);
  let music = null, wantMusic = null, amb = null, wantAmb = null, heart = 0, nextBeat = 0, tension = 0, close = 0, dropped = 0, plays = 0;

  function impulse(seconds) {
    const sr = ac.sampleRate, n = Math.floor(sr * seconds), b = ac.createBuffer(2, n, sr);
    if (!G.ir) { G.ir = [rng(11), rng(23)].map(r => { const d = new Float32Array(Math.floor(sr * 2.8)); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; lp += ((r() * 2 - 1) - lp) * Math.max(0.12, 0.85 - t * 0.35); d[i] = i < sr * 0.012 ? 0 : lp * Math.exp(-t * 2.3); } return d; }); }
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); d.set(G.ir[c].subarray(0, n)); const f = Math.floor(n * 0.2); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f; }
    return b;
  }
  function graph() {
    G = {};
    const out = ac.createGain(); out.gain.value = 0.82; out.connect(ac.destination); G.meter = null; if (ac.createAnalyser && !offline) { G.meter = ac.createAnalyser(); G.meter.fftSize = 1024; out.connect(G.meter); }
    const clip = ac.createWaveShaper(); // last-resort soft ceiling: output can never pass 0 dBFS
    const c = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.18 * Math.tanh((a - 0.8) / 0.18)); }
    clip.curve = c; clip.connect(out);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -8; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.25;
    G.clip = clip;
    const trim = ac.createGain(); trim.gain.value = 0.8; comp.connect(trim); trim.connect(clip);
    G.master = ac.createGain(); G.master.gain.value = vol.master; G.master.connect(comp);
    const bus = (v, to = G.master) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
    G.hush = bus(1); G.scare = bus(vol.master, G.clip); // scares skip the compressor, everything else can be silenced
    G.sfx = bus(1, G.hush); G.duck = bus(1, G.hush); G.music = bus(vol.music, G.duck); G.amb = bus(1, G.duck); G.voice = bus(1, G.hush);
    const verb = seconds => { const inp = ac.createGain(), cv = ac.createConvolver(); const fill = () => { cv.buffer = impulse(seconds); if (seconds > 1) G.ir = null; }; /* the long one is made last */ if (offline) fill(); else setTimeout(fill, seconds > 1 ? 30 : 0); inp.connect(cv); const ret = ac.createGain(); ret.gain.value = 0.55; cv.connect(ret); ret.connect(G.hush); return inp; };
    G.small = verb(0.8); G.large = verb(2.8);
    G.room = 'small';
    G.noise = noiseBuffer(ac);
  }

  // ---- voices -----------------------------------------------------------
  function claim(prio, start, end) {
    for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end <= ac.currentTime) voices.splice(i, 1);
    // the cap must hold at our start and wherever an already-queued voice comes in while we are sounding
    const points = [start]; for (const v of voices) if (v.start > start && v.start < end) points.push(v.start);
    for (const p of points.sort((a, b) => a - b)) {
      let n = 0, worst = null;
      for (const v of voices) if (v.start <= p && v.end > p) { n++; if (!worst || v.prio < worst.prio || (v.prio === worst.prio && v.start < worst.start)) worst = v; }
      if (n < MAX_VOICES) continue;
      if (worst.prio > prio) { dropped++; return null; }
      worst.kill(p);
    }
    const v = { prio, start, end, src: null, gain: null, kill(t) { this.end = Math.max(t, this.start); try { this.gain.gain.setTargetAtTime(0, t, 0.012); this.src.stop(t + 0.08); } catch { /* already stopped */ } } };
    voices.push(v); return v;
  }
  function spatial(o) {
    if (o.x === undefined || o.x === null) return { g: 1, pan: 0, lp: 0, d: 0 };
    const dx = o.x - L.x, dy = ((o.y ?? L.y) - L.y) * 1.6, dz = o.z - L.z, d = Math.hypot(dx, dy, dz), flat = Math.hypot(dx, dz) || 1;
    const right = (dx * Math.cos(L.yaw) - dz * Math.sin(L.yaw)) / flat, front = (-dx * Math.sin(L.yaw) - dz * Math.cos(L.yaw)) / flat;
    const near = clamp(flat / 1.5, 0, 1);
    let g = 2.5 / (2.5 + Math.max(0, d - 2.5) * 0.9); if (d > 30) g *= clamp(1 - (d - 30) / 20, 0, 1);
    let lp = d > 8 ? clamp(18000 - (d - 8) * 600, 2500, 18000) : 0;
    if (front < -0.3 && near > 0.5) lp = Math.min(lp || 9000, 9000);
    if (o.occluded) { lp = 750; g *= 0.55; }
    return { g, pan: clamp(right * 0.85 * near, -1, 1), lp, d };
  }
  // Play a buffer through gain -> lowpass -> panner -> bus (+ reverb send).
  function playBuf(buf, o) {
    const t = Math.max(o.t ?? ac.currentTime, ac.currentTime), rate = o.rate || 1;
    const sp = spatial(o), level = (o.vol ?? 1) * sp.g;
    if (!o.loop && (level < 0.004)) return null;
    const from = o.from || 0, dur = o.loop ? 1e9 : Math.min((buf.duration - from) / rate, o.dur ?? 1e9); // from: seconds into the recording
    const v = claim(o.prio ?? 4, t, t + dur); if (!v) return null;
    const src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; src.loop = !!o.loop;
    const g = ac.createGain(); g.gain.value = level; v.src = src; v.gain = g;
    if (o.dur && !o.loop && o.dur < (buf.duration - from) / rate) { g.gain.setValueAtTime(level, t + (o.fade ? o.dur - o.fade : o.dur * 0.75)); g.gain.linearRampToValueAtTime(0, t + o.dur); }
    let tail = src; const nodes = [src, g];
    const add = n => { tail.connect(n); tail = n; nodes.push(n); return n; };
    add(g);
    let lpNode = null, panNode = null;
    if (sp.lp || o.loop || o.lowpass) { lpNode = add(ac.createBiquadFilter()); lpNode.type = 'lowpass'; lpNode.frequency.value = Math.min(sp.lp || 18000, o.lowpass || 18000, ac.sampleRate * 0.45); lpNode.Q.value = 0.3; }
    if (ac.createStereoPanner && (o.x !== undefined || o.pan !== undefined)) { panNode = add(ac.createStereoPanner()); panNode.pan.value = o.pan ?? sp.pan; }
    tail.connect(o.bus || G.sfx);
    const wet = o.wet ?? 0.25;
    if (wet > 0 && G.room !== 'none') { const s = ac.createGain(); s.gain.value = wet * (1 + Math.min(1, sp.d / 14)); tail.connect(s); s.connect(G[G.room]); nodes.push(s); }
    src.onended = () => { for (const n of nodes) n.disconnect(); const i = voices.indexOf(v); if (i >= 0) voices.splice(i, 1); };
    src.start(t, from); if (!o.loop) src.stop(t + dur + 0.02);
    v.lp = lpNode; v.pan = panNode; plays++; return v;
  }
  // run `fn(buffer)` now if rendered, else when ready (dropped if it would be stale)
  function when(buf, promise, fn, maxLate = 0.4) {
    if (buf) return fn(buf);
    const asked = ac.currentTime;
    const p = promise.then(b => { pend.delete(p); if (b && !disposed && (offline || ac.currentTime - asked < maxLate)) fn(b); });
    pend.add(p);
  }

  // ---- sfx --------------------------------------------------------------
  function recipe(k) {
    if (SFX[k]) return SFX[k];
    const a = AMB_SFX[k]; return a ? { d: a[0], l: a[1], f: a[2], v: a[3], w: 0.5, p: 2, j: 0.05 } : null;
  }
  function getSfx(k, variant, loop, urgent) {
    const s = recipe(k), key = 's:' + k + ':' + variant + (loop ? '~loop' : '');
    return { s, buf: cached(key), ready: cached(key) ? null : render(key, s.d, s.l, h => s.f(h, variant), { loop, urgent }) };
  }
  function soften(k, s, o) { return gentle && s.soft ? { vol: (o.vol ?? 1) * (s.scare || k.startsWith('sting') ? 0.1 : 0.55), lowpass: 2200 } : null; }
  function sfx(k, o = {}) {
    if (!ac || !unlocked) return;
    const fx = vo.index?.fx, rec = fx?.[k] && fx[k + '~2'] ? fx[[k, k + '~2', k + '~3', k + '~4'][Math.floor(rand() * 4)]] || fx[k] : fx?.[k], s = recipe(k) || (rec && { p: k.startsWith('scare_') ? 9 : 6, w: 0.2, j: 0.03, v: 1, scare: k.startsWith('scare_') && !CREEP.has(k), soft: k.startsWith('scare_') }); if (!s) return;
    if (rec) return recorded(k, rec, s, o);
    const variant = Math.floor(rand() * s.v), r = getSfx(k, variant, false, true);
    const jolt = s.scare && !gentle, lead = jolt ? o.lead ?? LEAD : 0, wait = (o.delay || 0) + lead;
    const t = wait ? ac.currentTime + wait : undefined;
    if (jolt) silenceUntil(ac.currentTime + wait); else if (k === 'sting_mid') duck(0.5, 1.8);
    const near = jolt ? { bus: G.scare, x: undefined, z: undefined, occluded: false, vol: o.vol ?? 1 } : null;
    when(r.buf, r.ready, buf => playBuf(buf, { ...o, t, rate: (o.rate || 1) * (1 + (rand() * 2 - 1) * s.j), prio: s.p, wet: s.w, ...near, ...soften(k, s, o) }), 0.4 + lead);
    return lead; // seconds until the hit, so the picture can land with it
  }
  // A recorded effect (public/vo, "fx") beats the generated one of the same name. Scares are fetched and decoded up front so they are never late.
  function recorded(k, [file, , level], s, o) {
    const jolt = s.scare && !gentle, lead = jolt ? o.lead ?? LEAD : 0, wait = (o.delay || 0) + lead, asked = ac.currentTime, soft = soften(k, s, o) || {};
    if (jolt) silenceUntil(asked + wait);
    const near = jolt ? { bus: G.scare, x: undefined, z: undefined, occluded: false } : null;
    const pr = fxBuf(file).then(buf => { pend.delete(pr); if (!buf || disposed || ac.currentTime - asked > 0.6 + lead) return; playBuf(buf, { ...o, t: Math.max(ac.currentTime, asked + wait), rate: (o.rate || 1) * (1 + (rand() * 2 - 1) * s.j), prio: s.p, wet: s.w, ...near, ...soft, vol: (soft.vol ?? o.vol ?? 1) * level * 1.1 }); }); pend.add(pr);
    return lead;
  }
  const fxBufs = new Map(); let fxBytes = 0;
  function fxBuf(file) {
    let p = fxBufs.get(file); if (p) return p;
    p = fetch(vo.base + file + '?v=' + (vo.index.v || 0)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => decode(ac, b)).then(b => { fxBytes += b.length * b.numberOfChannels * 4; return b; }).catch(() => { fxBufs.delete(file); return null; });
    fxBufs.set(file, p); return p;
  }
  async function preloadFx() { const f = Object.entries(vo.index?.fx || {}).sort(([a], [b]) => b.startsWith('scare_') - a.startsWith('scare_')); let i = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i < f.length && !disposed) await fxBuf(f[i++][1][0]); })); } // four at a time: each waits for a picture to be drawn, and one by one that took minutes on a slow phone
  /** Near silence, now, for `secs`. Returns how long until the hit may land. */
  function silence(secs = LEAD) { if (!ac || !unlocked || gentle) return 0; silenceUntil(ac.currentTime + secs); return secs; }
  // pull everything else away, then let it creep back once the hit has rung out
  function silenceUntil(at) {
    score.hit();
    const p = G.hush.gain, t = ac.currentTime;
    p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0.02, t + Math.min(0.12, Math.max(0.01, at - t)));
    p.setValueAtTime(0.02, Math.max(at, t + 0.13)); p.linearRampToValueAtTime(0.35, at + 0.3); p.setTargetAtTime(1, at + 1.2, 0.7);
  }
  function loop(k, id = k, o = {}) {
    if (!recipe(k) && !vo.index?.fx?.[k]) return;
    let e = loops.get(id);
    if (e && e.k === k) { Object.assign(e.o, o); place(e); return; }
    if (e) stopLoop(id);
    e = { k, o: { ...o }, v: null }; loops.set(id, e);
    if (ac && unlocked) startLoop(e, id);
  }
  function startLoop(e, id) {
    const rec = vo.index?.fx?.[e.k]; if (rec) { fxBuf(rec[0]).then(buf => { if (!buf || disposed || loops.get(id) !== e || e.v) return; e.lvl = rec[2]; e.v = playBuf(buf, { ...e.o, loop: true, prio: 7, wet: 0.35 }); if (e.v) place(e); }); return; }
    const r = getSfx(e.k, 0, true, true), s = r.s;
    when(r.buf, r.ready, buf => { if (loops.get(id) !== e || e.v) return; e.v = playBuf(buf, { ...e.o, loop: true, prio: s.p + 2, wet: s.w }); if (e.v) place(e); }, 1e9);
  }
  function place(e) {
    const v = e.v; if (!v) return;
    const sp = spatial(e.o), t = ac.currentTime;
    v.gain.gain.setTargetAtTime((e.o.vol ?? 1) * (e.lvl ?? 1) * sp.g, t, 0.06);
    v.lp?.frequency.setTargetAtTime(Math.min(sp.lp || 18000, ac.sampleRate * 0.45), t, 0.08);
    v.pan?.pan.setTargetAtTime(sp.pan, t, 0.05);
    if (e.o.rate) v.src.playbackRate.setTargetAtTime(e.o.rate, t, 0.05);
  }
  function stopLoop(id) {
    const e = loops.get(id); if (!e) return; loops.delete(id);
    if (e.v) { const t = ac.currentTime; e.v.end = t + 0.3; e.v.gain.gain.setTargetAtTime(0, t, 0.06); try { e.v.src.stop(t + 0.35); } catch { /* stopped */ } }
  }

  // ---- notes and music --------------------------------------------------
  function playNote(inst, midi, t, level, o = {}) {
    const r = instBuffer(inst, midi, o.urgent), det = o.cents ? 2 ** (o.cents / 1200) : 1;
    when(r.buf, r.ready, buf => playBuf(buf, { ...o, t: Math.max(t, ac.currentTime), vol: level, rate: r.rate * det }), o.maxLate ?? 0.3);
  }
  function note(i, instrument = 'piano', o = {}) {
    if (!ac || !unlocked) return;
    const inst = INST[instrument] ? instrument : 'piano';
    playNote(inst, NOTE_MIDI[((i % 5) + 5) % 5] + (NOTE_OCT[inst] ?? 0), ac.currentTime, o.vol ?? 1, { ...o, urgent: true, maxLate: 0.6, prio: 9, wet: inst === 'bigbell' ? 0.6 : 0.4 });
  }
  function setMusic(k, o = {}) {
    if (o.tension !== undefined) tension = clamp(o.tension, 0, 1);
    if (o.closeness !== undefined) closeness(o.closeness);
    wantMusic = k && TRACKS[k] ? { k, fade: o.fade } : null;
    if (!ac || !unlocked) return;
    if (music && wantMusic && music.k === k) return;
    const t = ac.currentTime, fade = o.fade ?? (k?.startsWith('chase') ? 0.3 : 2.5);
    if (music) {
      const old = music, p = old.gain.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + fade);
      if (!offline) setTimeout(() => old.gain.disconnect(), (fade + 8) * 1000);
      music = null;
    }
    if (!wantMusic) return;
    const gain = ac.createGain(); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(1, t + Math.max(0.05, Math.min(fade, 1.5))); gain.connect(G.music);
    const layers = TRACKS[k].layers && Array.from({ length: TRACKS[k].layers }, (_, i) => { const g = ac.createGain(); g.gain.value = layerGain(close, i); g.connect(gain); return g; });
    music = { k, gain, layers, bar: 0, next: t + 0.08, rand: rng(k.length * 977 + 5) };
    prewarm(k);
  }
  // render this track's notes ahead of the first bars
  function prewarm(k) {
    const tr = TRACKS[k], r = rng(3);
    for (let b = 0; b < 8; b++) tr.bar((inst, midi) => { instBuffer(inst, midi); }, b, 1, r);
  }
  function scheduleMusic(until) {
    const m = music; if (!m) return;
    const tr = TRACKS[m.k];
    if (m.next < ac.currentTime - 0.1) m.next = ac.currentTime + 0.05; // after a suspend
    while (m.next < until) {
      const start = m.next, spb = 60 / (tr.bpm * (tr.layers ? 1 + close * 0.12 : 1)), len = spb * tr.beats; // chases speed up as it gains
      tr.bar((inst, midi, beat, v, o = {}) => {
        const t = start + beat * spb + (m.rand() - 0.5) * 0.012;
        if (m.layers && !layerGain(close + 0.15, o.layer || 0)) return; // don't spend voices on a silent layer
        playNote(inst, midi, t, v * 0.7, { bus: m.layers ? m.layers[o.layer || 0] : m.gain, prio: inst === 'tick' ? 1 : m.layers ? 3 - (o.layer ? 1 : 0) : 3, wet: inst === 'tick' || inst === 'low' || inst === 'timp' ? 0.1 : 0.4, cents: o.cents, pan: PAN[inst] ?? 0, dur: o.dur ? Math.max(0.3, o.dur * spb * 1.25) : undefined, maxLate: 0.5 });
      }, m.bar, tension, m.rand);
      m.bar++; m.next += len;
    }
  }
  const PAN = { piano: -0.15, musicbox: 0.25, bell: -0.3, strings: 0.1, pizz: -0.25, brass: 0.2, snare: 0.15, clank: -0.4, tick: 0.35 };

  // the recorded score (score.js) decides what plays; setMusic above is its stand-in
  const score = createScore({ ctx: () => unlocked ? ac : null, graph: () => G, play: playBuf, synth: setMusic, rand, ear: () => L, base: opts.musicBase, recorded: opts.score !== false, wait: p => { pend.add(p); p.finally(() => pend.delete(p)); } });
  if (!offline && opts.score !== false) score.load();
  function closeness(v) {
    close = clamp(v || 0, 0, 1); score.closeness(close); if (!ac) return;
    music?.layers?.forEach((g, i) => g.gain.setTargetAtTime(layerGain(close, i), ac.currentTime, offline ? 0.001 : 0.25));
  }

  /** Take a finished sound apart. What stays wired together waits for the browser to clear it away, and over an evening that was hundreds of parts. */
  const unplug = parts => { for (const n of parts) try { n.disconnect(); } catch { /* already apart */ } };

  // ---- ambience ---------------------------------------------------------
  function ambience(room, state) {
    const light = typeof state === 'string' ? state : state?.light;
    const dawn = light === 'dawn' || state?.dawn === true;
    wantAmb = ROOM_AMB[room] ? { room, state } : null;
    if (!ac || !unlocked) return;
    const key = wantAmb ? room + (dawn ? ':dawn' : light === 'red' ? ':red' : '') : null;
    if (amb?.key === key) return;
    const t = ac.currentTime;
    if (amb) { const old = amb; old.gain.gain.setTargetAtTime(0, t, 0.5); old.src.forEach(s => s.stop(t + 3)); if (!offline) setTimeout(() => unplug(old.parts), 3500); amb = null; }
    if (!key) return;
    const spec = ROOM_AMB[room]; G.room = spec.wet;
    const gain = ac.createGain(); gain.gain.setValueAtTime(0, t); gain.gain.setTargetAtTime(1, t, 0.6); gain.connect(G.amb);
    const src = [], parts = [gain]; // parts: all of it, to be taken apart when you have left the room
    const osc = (f, type = 'sine') => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.start(t); src.push(o); parts.push(o); return o; };
    spec.beds.forEach(([type, f, q, g, lfo, depth], i) => {
      const n = ac.createBufferSource(); n.buffer = G.noise; n.loop = true; n.start(t, i * 0.7); src.push(n);
      const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = dawn ? f * 0.7 : f; fl.Q.value = q;
      const a = ac.createGain(); a.gain.value = g * (dawn ? 0.3 : 1);
      const l = osc(lfo * (1 + i * 0.37)), lf = ac.createGain(), la = ac.createGain(); lf.gain.value = depth; la.gain.value = a.gain.value * 0.45; l.connect(lf); lf.connect(fl.frequency); l.connect(la); la.connect(a.gain);
      const pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (pan.pan) pan.pan.value = [-0.35, 0.4, 0][i % 3];
      n.connect(fl); fl.connect(a); a.connect(pan); pan.connect(gain); parts.push(n, fl, a, lf, la, pan);
    });
    if (!dawn) for (const [f, g] of spec.hum || []) { const a = ac.createGain(); a.gain.value = g; osc(f).connect(a); a.connect(gain); parts.push(a); }
    if (light === 'red') { const a = ac.createGain(); a.gain.value = 0.035; osc(43.6).connect(a); osc(46.2).connect(a); a.connect(gain); parts.push(a); }
    const list = dawn ? [['dawn_birds', 2, 6, 0.8], ...(room === 'yard' ? [] : [['groan', 30, 60, 0.2]])] : spec.ev;
    amb = { key, gain, src, parts, ev: list.map(([k, a, b, v]) => ({ k, a, b, v, at: t + (k === 'gear' || k === 'cog' ? 0.3 : a * (0.2 + rand() * 0.8)) })) };
    for (const e of amb.ev) { const s = recipe(e.k); for (let i = 0; i < s.v; i++) getSfx(e.k, i); }
  }
  function scheduleAmb(until) {
    if (!amb) return;
    for (const e of amb.ev) {
      if (e.at < ac.currentTime - 1) e.at = ac.currentTime + rand() * e.a;
      while (e.at < until) {
        const at = e.at, s = recipe(e.k), r = getSfx(e.k, Math.floor(rand() * s.v)), gain = amb.gain;
        const machine = e.k === 'gear' || e.k === 'cog';
        const pan = machine ? (e.k === 'gear' ? -0.3 : 0.4) : rand() * 1.6 - 0.8;
        when(r.buf, r.ready, buf => playBuf(buf, { t: at, vol: e.v * (machine ? 1 : 0.6 + rand() * 0.4), pan, bus: gain, prio: 1, wet: 0.6, rate: machine ? 1 : 0.92 + rand() * 0.16 }), 0.8);
        e.at += e.a + rand() * (e.b - e.a);
      }
    }
  }

  // ---- heartbeat, speech, ducking ----------------------------------------
  function heartbeat(x) { const v = clamp(x || 0, 0, 1); if (!heart && v && ac) nextBeat = ac.currentTime + 0.05; heart = v; }
  function scheduleHeart(until) {
    if (heart <= 0.02) return;
    if (nextBeat < ac.currentTime) nextBeat = ac.currentTime + 0.02;
    while (nextBeat < until) {
      const at = nextBeat, r = getSfx('heartbeat', 0, false, true), level = 0.2 + heart * 0.85;
      when(r.buf, r.ready, buf => playBuf(buf, { t: at, vol: level, rate: 0.95 + heart * 0.2, prio: 9, wet: 0 }));
      nextBeat += 60 / (52 + heart * 85);
    }
  }
  // Recorded lines: public/vo/index.json is { v, lines: { '<id>.<variant>' or '<id>.<variant>.<char>': [file, seconds] }, fx: { key: [file, seconds, volume] } }.
  let lvBuf = null;
  const vo = { index: null, base: opts.voBase ?? 'vo/', bufs: new Map(), now: new Map() };
  async function loadVoices(url = vo.base + 'index.json') { if (!offline) loadBank(BANK, 0, vo.base); try { const r = await fetch(url); if (r.ok) vo.index = await r.json(); } catch { /* no recordings: captions only */ } vo.none = !vo.index; if (vo.waiting && ac) { vo.waiting = 0; warmUp(); } }
  async function warmUp() { if (offline) return; await opts.after; if (disposed) return; await loadBank(BANK, 1, vo.base); preload(); if (vo.index) preloadFx(); } // opts.after: the house is being built, and two hundred sounds unpacked on top of that is what a phone has no room for. A sound that is wanted sooner is fetched when it is wanted
  const voKey = l => { const t = vo.index?.lines; if (!t || !l?.id) return null; const k = `${l.id}.${l.v || 0}`; return t[`${k}.${l.char}`] ? `${k}.${l.char}` : t[k] ? k : null; };
  function voBuf(file) {
    let p = vo.bufs.get(file); if (p) { vo.bufs.delete(file); vo.bufs.set(file, p); return p; }
    p = fetch(vo.base + file + '?v=' + (vo.index.v || 0)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => decode(ac, b)).catch(() => { vo.bufs.delete(file); return null; });
    vo.bufs.set(file, p); if (vo.bufs.size > 28) vo.bufs.delete(vo.bufs.keys().next().value); return p;
  }
  /** Say a recorded line. Returns its length at once, or 0 when there is no recording: then the caption stands alone, in silence. */
  function speak(l, o = {}) {
    const k = voKey(l); if (!k) return 0; const [file, secs] = vo.index.lines[k]; if (!ac || !unlocked) return secs;
    const who = l.char || l.who, id = ++lineId, asked = ac.currentTime; vo.now.set(who, id);
    const pr = voBuf(file).then(buf => {
      pend.delete(pr); if (!buf || disposed || vo.now.get(who) !== id || ac.currentTime - asked > 1.5) return;
      const prev = vo.now.get(who + ':v'); if (prev) prev.kill(ac.currentTime);
      const v = playBuf(buf, { ...o, prio: 9, bus: l.radio ? radio() : G.voice, wet: l.radio ? 0 : o.wet ?? 0.08 }); if (v) { vo.now.set(who + ':v', v); vo.now.set(who + ':m', { env: envelope(buf), t0: ac.currentTime - (o.from || 0) }); duck(0.4, o.dur || secs); }
    });
    pend.add(pr); return secs;
  }
  // how loud a recording is, fifty times a second, so mouths can follow the words and close in the pauses
  const envs = new WeakMap();
  function envelope(buf) {
    let e = envs.get(buf); if (e) return e; const d = buf.getChannelData(0), n = Math.floor(buf.sampleRate / 50), N = Math.ceil(d.length / n); e = new Float32Array(N); let top = 0.02;
    for (let i = 0; i < N; i++) { let s = 0, k = 0; for (let j = i * n; j < Math.min(d.length, (i + 1) * n); j += 4) { s += d[j] * d[j]; k++; } e[i] = Math.sqrt(s / (k || 1)); if (e[i] > top) top = e[i]; }
    for (let i = 0; i < N; i++) e[i] = Math.min(1, Math.max(0, e[i] / top - 0.06) * 1.7); envs.set(buf, e); return e;
  }
  /** 0..1, how open a speaker's mouth is right now; null when no recording of theirs has started. */
  function mouth(who) { const m = vo.now.get(who + ':m'); if (!m || !ac) return null; const i = (ac.currentTime - m.t0 - (ac.outputLatency || ac.baseLatency || 0)) * 50, a = Math.floor(i); return i < 0 ? 0 : i >= m.env.length ? 0 : m.env[a] + ((m.env[a + 1] ?? 0) - m.env[a]) * (i - a); }
  // the walkie-talkie: recordings are clean, so the same voice can be on the radio now and beside you later
  function radio() {
    if (G.radio) return G.radio; const hp = ac.createBiquadFilter(), sh = ac.createWaveShaper(), lp = ac.createBiquadFilter(), g = ac.createGain(), c = new Float32Array(1024);
    hp.type = 'highpass'; hp.frequency.value = 480; lp.type = 'lowpass'; lp.frequency.value = 3100; for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; c[i] = Math.tanh(3.2 * x) * 0.7; } sh.curve = c;
    hp.connect(sh); sh.connect(lp); g.gain.value = 0.62; lp.connect(g); g.connect(G.voice); return (G.radio = hp);
  }
  /** Fetch the lines we will need soon, quietly, a few at a time. prefix 'a2_' loads act 2. */
  function preloadVoices(prefix, max = 14) { if (!ac || !vo.index) return; const f = Object.entries(vo.index.lines).filter(([k]) => k.startsWith(prefix)).slice(0, max).map(e => e[1][0]); (async () => { for (const x of f) await voBuf(x); })(); }
  function warmFx(l) { if (ac && vo.index?.fx) for (const k of l) if (vo.index.fx[k]) fxBuf(vo.index.fx[k][0]); } // the same for sounds
  function warmLines(l) { if (ac && vo.index) for (const x of l) { const k = voKey(x); if (k) voBuf(vo.index.lines[k][0]); } } // fetched ahead, for lines that must land on time
  function duck(amount = 0.35, secs = 1.5) {
    if (!ac || !G) return;
    const p = G.duck.gain, t = ac.currentTime;
    p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(amount, t + 0.06); p.setTargetAtTime(1, t + secs, 0.6);
  }

  // ---- lifecycle --------------------------------------------------------
  function pumpTo(until) { if (!offline) score.tick(); scheduleMusic(until); scheduleAmb(until); scheduleHeart(until); }
  async function pump(until) { pumpTo(until); while (pend.size) await Promise.all([...pend]); }
  function tick() { if (ac && ac.state === 'running') pumpTo(ac.currentTime + (document.hidden ? 1.5 : 0.4)); }
  const revive = () => { if (ac && !disposed && ac.state !== 'running' && ac.state !== 'closed' && !document.hidden) ac.resume().catch(() => {}); };
  const onHide = () => { if (!ac || disposed) return; if (document.hidden) ac.suspend?.().catch(() => {}); else revive(); };

  function unlock() {
    if (disposed) return;
    if (!ac) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!opts.context && !AC) return;
      ac = opts.context || new AC({ latencyHint: 'interactive' });
      graph();
      if (!offline) {
        for (const e of ['touchend', 'pointerdown', 'keydown']) window.addEventListener(e, revive, { capture: true, passive: true });
        for (const e of ['pageshow', 'focus']) window.addEventListener(e, revive);
        document.addEventListener('visibilitychange', onHide);
        timer = setInterval(tick, 90);
      }
    }
    if (!offline) {
      if (ac.state !== 'running') ac.resume().catch(() => {});
      const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, ac.sampleRate); s.connect(ac.destination); s.start(0); // iOS needs a sound inside the gesture
    }
    if (unlocked) return;
    unlocked = true;
    if (wantAmb) ambience(wantAmb.room, wantAmb.state);
    if (wantMusic) setMusic(wantMusic.k, { fade: wantMusic.fade }); score.ready();
    for (const [id, e] of loops) startLoop(e, id);
    if (vo.index || vo.none) warmUp(); else vo.waiting = 1;
  }
  // The commonest and the scares are unpacked beforehand, the rest the first time they are heard. What has been recorded is fetched by preloadFx.
  function preload() {
    const first = ['ui_tap', 'ui_open', 'ui_back', 'step_wood', 'step_snow', 'step_stone', 'step_carpet', 'torch_on', 'torch_off', 'door_open', 'door_slam', 'heartbeat', 'jump', 'land'];
    first.push(...SFX_KEYS.filter(k => SFX[k].scare)); // a scare must never be late
    const all = (offline ? [...first, ...SFX_KEYS.filter(k => !first.includes(k))] : first).filter(k => offline || !vo.index?.fx?.[k]);
    return Promise.all(all.flatMap(k => Array.from({ length: SFX[k].v }, (_, i) => getSfx(k, i).ready)));
  }

  return {
    /** How loud the game itself is right now, in dB. */
    level() { const m = G?.meter; if (!m) return -100; const b = lvBuf ||= new Float32Array(1024); m.getFloatTimeDomainData(b); let q = 0; for (const x of b) q += x * x; return 10 * Math.log10(q / 1024 + 1e-10); },
    unlock, silence, mouth, hushVoices() { for (const [k, v] of vo.now) if (k.endsWith(':v')) v.kill?.(ac.currentTime); vo.now.clear(); }, sfx, loop, stopLoop, music: offline && !opts.musicBase ? setMusic : (k, o) => score.set(k, o), follow: score.follow.bind(score), signature: score.signature, cue: score.cue, score, ambience, heartbeat, speak, loadVoices, preloadVoices, warmLines, warmFx, hasVoice: l => !!voKey(l), voiceSecs: l => vo.index?.lines[voKey(l)]?.[1] || 0, note, duck, preload, pump, closeness,
    listener(x, y, z, yaw) { L.x = x; L.y = y; L.z = z; L.yaw = yaw || 0; if (ac) for (const e of loops.values()) if (e.o.x !== undefined) place(e); },
    tension(v) { tension = clamp(v, 0, 1); },
    setVolume(master, mus) {
      if (master !== undefined) vol.master = clamp(master, 0, 1); if (mus !== undefined) vol.music = clamp(mus, 0, 1);
      if (G) { G.master.gain.setTargetAtTime(vol.master, ac.currentTime, offline ? 0.001 : 0.05); G.scare.gain.setTargetAtTime(vol.master, ac.currentTime, offline ? 0.001 : 0.05); G.music.gain.setTargetAtTime(vol.music, ac.currentTime, offline ? 0.001 : 0.05); }
    },
    setGentle(b) { gentle = !!b; score.gentle(b); },
    /** bytes of unpacked sounds and effects */
    held: () => held() + fxBytes,
    stats() { return { state: ac ? ac.state : 'none', unlocked, voices: ac ? voices.filter(v => v.start <= ac.currentTime && v.end > ac.currentTime).length : 0, maxVoices: MAX_VOICES, dropped, plays, loops: loops.size, music: music?.k || null, ambience: amb?.key || null, ...synthStats }; },
    dispose() { disposed = true; clearInterval(timer); if (!offline) { for (const e of ['touchend', 'pointerdown', 'keydown']) window.removeEventListener(e, revive, { capture: true }); window.removeEventListener('pageshow', revive); window.removeEventListener('focus', revive); document.removeEventListener('visibilitychange', onHide); ac?.close?.(); } },
  };
}
