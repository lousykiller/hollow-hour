// Real voice: how loud you are in the room, and nothing else. The microphone feeds a level meter on this phone; no sound is kept,
// recorded or sent anywhere. The only thing that leaves is a noise radius, the same number your footsteps make.
const TALK = 14, SHOUT = 30, SETTLE = 3; // decibels over your own quiet room; seconds to learn it
export const micRadius = over => over < TALK ? 0 : over >= SHOUT ? 14 : 5 + (over - TALK) / (SHOUT - TALK) * 9;
/** Pure: feed it decibels, it learns the room and answers with a radius. game: how loud our own speaker is right now, in dB. */
export function createMeter() {
  let t = 0, floor = null, hold = 0, r = 0; const first = [];
  return {
    get ready() { return t >= SETTLE; }, get floor() { return floor; },
    step(db, dt, game = -100) {
      if (!Number.isFinite(db)) return 0; t += dt;
      if (t < SETTLE) { first.push(db); return 0; }
      if (floor === null) { first.sort((a, b) => a - b); floor = first[Math.floor(first.length * 0.6)] ?? db; }
      floor += (db - floor) * Math.min(1, dt * (db < floor ? 0.8 : db - floor < TALK ? 0.12 : 0.02)); // a fan switched on is soon just the room
      const own = Math.max(0, Math.min(22, (game + 42) * 0.8)); // the phone hears its own scares: ask for more while it is loud
      const now = micRadius(db - floor - own); if (now >= r) { r = now; hold = 0.35; } else if ((hold -= dt) <= 0) r = now; return r;
    },
  };
}
export function createMic({ gameLevel = () => -100, onState } = {}) {
  let stream = null, ac = null, an = null, meter = null, buf = null, noise = 0, want = false; const tell = s => onState?.(s);
  async function start() {
    if (want) return true; want = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('none'); try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch { /* older phones */ }
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false }, video: false }); if (!want) { for (const x of s.getTracks()) x.stop(); return false; }
      stream = s; ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.().catch(() => {}); an = ac.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(1024); ac.createMediaStreamSource(s).connect(an); // not connected to any output
      s.getTracks()[0].onended = () => { stop(); tell('off'); }; meter = createMeter(); tell('listening'); return true;
    } catch { stop(); tell('refused'); return false; }
  }
  function stop() { want = false; noise = 0; for (const x of stream?.getTracks() || []) { x.onended = null; x.stop(); } stream = null; ac?.close?.().catch(() => {}); ac = an = meter = null; try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch { /* older phones */ } }
  return {
    start, stop, get on() { return !!an; }, get ready() { return !!meter?.ready; }, get noise() { return noise; },
    update(dt) { if (!an) return 0; an.getFloatTimeDomainData(buf); let q = 0; for (let i = 0; i < buf.length; i++) q += buf[i] * buf[i]; return (noise = meter.step(10 * Math.log10(q / buf.length + 1e-10), dt, gameLevel())); },
  };
}
