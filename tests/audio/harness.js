import { createAudio, SFX, SFX_KEYS, MUSIC_KEYS, VOICE_KEYS, ROOM_KEYS } from '../../src/audio/index.js';
import { stats } from '../../src/audio/synth.js';
const SR = 32000;
const LINE = 'Guys? The door was open. There is music, and somebody is singing to me!';

function analyse(buf) {
  let peak = 0, nan = 0, sum = 0, first = -1, last = 0; const L = buf.getChannelData(0), R = buf.getChannelData(1), win = SR / 20 | 0; let maxWin = 0, w = 0, lr = [0, 0];
  for (let i = 0; i < L.length; i++) {
    const a = L[i], b = R[i]; if (a !== a || b !== b) { nan++; continue; }
    const m = Math.max(Math.abs(a), Math.abs(b)); if (m > peak) peak = m; if (m > 0.001) { if (first < 0) first = i; last = i; }
    const e = (a * a + b * b) / 2; sum += e; w += e; lr[0] += a * a; lr[1] += b * b;
    if ((i + 1) % win === 0) { maxWin = Math.max(maxWin, w / win); w = 0; }
  }
  const db = x => +(10 * Math.log10(x + 1e-12)).toFixed(1);
  return { peak: +peak.toFixed(3), nan, rms: db(sum / L.length), loud: db(maxWin), start: first / SR, end: last / SR, lr: [db(lr[0] / L.length), db(lr[1] / L.length)] };
}

// radix-2 spectrogram, log frequency
function spectro(ctx, buf, x, y, w, h) {
  const N = 1024, L = buf.getChannelData(0), R = buf.getChannelData(1), img = ctx.createImageData(w, h);
  const re = new Float32Array(N), im = new Float32Array(N);
  for (let c = 0; c < w; c++) {
    const off = Math.floor(c / w * Math.max(1, buf.length - N));
    for (let i = 0; i < N; i++) { re[i] = ((L[off + i] || 0) + (R[off + i] || 0)) / 2 * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); im[i] = 0; }
    for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; } }
    for (let len = 2; len <= N; len <<= 1) { const ang = -2 * Math.PI / len; for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) { const cs = Math.cos(ang * k), sn = Math.sin(ang * k), a = i + k, b = a + len / 2, tr = re[b] * cs - im[b] * sn, ti = re[b] * sn + im[b] * cs; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
    for (let r = 0; r < h; r++) {
      const f = 40 * Math.pow(14000 / 40, 1 - r / (h - 1)), bin = Math.min(N / 2 - 1, Math.round(f / SR * N));
      const d = 20 * Math.log10(Math.hypot(re[bin], im[bin]) / (N / 4) + 1e-9), v = Math.max(0, Math.min(1, (d + 90) / 80)), p = (r * w + c) * 4;
      img.data[p] = 255 * Math.min(1, v * 1.8); img.data[p + 1] = 255 * Math.max(0, v * 1.8 - 0.7); img.data[p + 2] = 255 * (v < 0.5 ? v : Math.max(0, v * 3 - 2)); img.data[p + 3] = 255;
    }
  }
  ctx.putImageData(img, x, y);
}
let sheet, sctx, cell = 0, cols, cw, ch;
window.newSheet = (n, c = 6, w = 200, h = 110) => { cols = c; cw = w; ch = h; cell = 0; document.body.innerHTML = ''; sheet = document.createElement('canvas'); sheet.width = c * w; sheet.height = Math.ceil(n / c) * h; document.body.appendChild(sheet); sctx = sheet.getContext('2d'); sctx.fillStyle = '#222'; sctx.fillRect(0, 0, sheet.width, sheet.height); };
window.sheetPNG = () => sheet.toDataURL('image/png').split(',')[1];
function draw(label, buf) { const x = (cell % cols) * cw, y = Math.floor(cell / cols) * ch; cell++; spectro(sctx, buf, x + 1, y + 13, cw - 2, ch - 14); sctx.fillStyle = '#fff'; sctx.font = '11px monospace'; sctx.fillText(label, x + 3, y + 10); }

async function scene(seconds, setup, label) {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * SR), SR), a = createAudio({ context: ctx });
  a.unlock(); await setup(a); await a.pump(seconds);
  const buf = await ctx.startRendering();
  if (label) draw(label, buf);
  return { ...analyse(buf), stats: a.stats() };
}
window.keys = { SFX_KEYS, MUSIC_KEYS, VOICE_KEYS, ROOM_KEYS, dur: Object.fromEntries(SFX_KEYS.map(k => [k, SFX[k].d])) };
window.tSfx = (k, o) => scene(SFX[k].d + 0.8, a => { if (o?.gentle) a.setGentle(true); a.sfx(k, o || {}); }, o ? null : k);
window.tMusic = (k, tension = 0, closeness) => scene(8, a => a.music(k, { fade: 0.2, tension, closeness }), tension || closeness !== undefined ? null : k);
// music and room running, a scare fired at 3 s: measure the dread gap and the hit
window.tScare = async (k, gentle) => {
  const ctx = new OfflineAudioContext(2, 7 * SR, SR), a = createAudio({ context: ctx }); a.unlock(); a.setGentle(gentle); a.music('tension'); a.ambience('foyer'); await a.pump(7);
  let lead; ctx.suspend(3).then(async () => { lead = a.sfx(k); await a.pump(3); ctx.resume(); });
  const buf = await ctx.startRendering();
  const part = (s, e) => { const c = new OfflineAudioContext(2, Math.floor((e - s) * SR), SR).createBuffer(2, Math.floor((e - s) * SR), SR); for (let i = 0; i < 2; i++) c.getChannelData(i).set(buf.getChannelData(i).subarray(s * SR | 0, (s * SR | 0) + c.length)); return analyse(c); };
  draw(k + (gentle ? ' gentle' : ''), buf);
  return { lead, before: part(2, 3).loud, gap: part(3.2, 3.42).loud, hit: part(3 + (lead || 0), 4 + (lead || 0)), all: analyse(buf), stats: a.stats() };
};
window.tBabble = w => { let dur; return scene(9.5, a => { dur = a.babble(w, LINE); }, w).then(r => ({ ...r, dur, short: createAudio({ score: false }).babble(w, 'No.') })); };
window.tRoom = (room, state) => scene(20, a => a.ambience(room, state), room + (state ? ':' + state : ''));
window.tNote = async inst => { const out = []; for (let i = 0; i < 5; i++) out.push(await scene(2, a => a.note(i, inst), i === 0 ? 'note ' + inst : null)); return out; };
window.tHeart = x => scene(5, a => a.heartbeat(x));
window.tLoop = k => scene(k === 'hold_music' ? 10 : 7, a => a.loop(k, 'l1', {}), 'loop ' + k);
// worst case: everything at once, full volume
window.tStress = () => scene(8, a => { a.setVolume(1, 1); a.music('keeper3', { tension: 1 }); a.ambience('tower'); a.heartbeat(1); for (let i = 0; i < 60; i++) a.sfx(['sting_big', 'hammer_slam', 'door_slam', 'thunder', 'piano_slam', 'crash'][i % 6], { delay: (i % 12) * 0.1 }); a.babble('keeperDark', 'You will stay awake with me forever.'); }, 'stress');
window.tPan = async (x, z, yaw, occ) => scene(2, a => { a.listener(0, 0, 0, yaw); a.sfx('bell_small', { x, y: 0, z, occluded: occ }); });
// realtime: iOS-style unlock path, API surface, long tasks, suspend/resume
window.tLive = async () => {
  let longest = 0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) longest = Math.max(longest, e.duration); }).observe({ entryTypes: ['longtask'] }); } catch {}
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const a = createAudio({ score: false }); a.music('title'); a.ambience('foyer', 'off'); a.loop('projector', 'p', { x: 2, y: 0, z: 0 }); a.sfx('ui_tap');
  await sleep(100); longest = 0; const u0 = performance.now(); a.unlock(); a.unlock(); const unlockMs = Math.round(performance.now() - u0); await sleep(2500); const atUnlock = Math.round(longest); longest = 0;
  const s1 = a.stats(); const p0 = performance.now(); await a.preload(); const preloadMs = performance.now() - p0;
  a.listener(1, 0, 1, 1); for (let i = 0; i < SFX_KEYS.length; i++) { a.sfx(SFX_KEYS[i], { x: 3, y: 0, z: 3 }); if (i % 6 === 5) await sleep(30); } a.music('chase', { tension: 1 }); a.heartbeat(0.8); for (const w of VOICE_KEYS) a.babble(w, 'Stay close to me, okay?'); a.sfx('nope'); a.loop('nope', 'n'); a.note(2, 'bigbell'); a.duck(); a.setVolume(0.5, 0.2); a.stopLoop('p'); a.stopLoop('zzz');
  await sleep(1500); const s2 = a.stats();
  Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); await sleep(300); const hid = a.stats().state;
  Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); await sleep(600); const back = a.stats().state;
  a.ambience('nope'); a.music(null); a.heartbeat(0); a.dispose();
  return { unlockMs, atUnlock, s1, s2, hid, back, preloadMs: Math.round(preloadMs), longest: Math.round(longest), build: +stats.maxBuildMs.toFixed(1), errors: stats.errors, lastError: stats.lastError };
};
window.READY = true;
