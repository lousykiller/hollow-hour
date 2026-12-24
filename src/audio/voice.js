// What the house is allowed to do with how loud you really are. Pure rules, no microphone in here: mic.js measures, this decides.
// The plan and the reasons are in docs/VOICE.md. A player with real voice off never gets here, and never misses anything.
export const VOICE = { cap: 8, scream: 13, forgive: 3, spike: 0.45, near: 1.9, far: 2.6, breathMin: 0.12, screamGap: 2.5 };
const LISTENERS = ['hush', 'suet'];
export function createVoice(send) {
  let sorry = 0, loud = 0, auto = false, button = false, again = 0, shout = 0;
  const stop = () => { if (auto) { auto = false; if (!button) send({ t: 'breath', on: false }); } };
  return {
    /** A fright just happened on this phone. Screaming at it is the point of the game, so it costs nothing. */
    scare() { sorry = VOICE.forgive; },
    /** The BREATH button. A thumb always wins over the microphone. */
    button(on) { button = !!on; if (on) auto = false; },
    get holding() { return auto; },
    /** level: the meter's radius, 0 to 14. ready: it has learned the room. me: this player in state. at: where we stand. Returns the noise to send, in metres. */
    step(dt, level, ready, state, me, at, jars) {
      sorry = Math.max(0, sorry - dt); again -= dt; shout -= dt; loud = level > 0 ? loud + dt : 0;
      if (!ready || state.lobby || state.scene || me.st !== 'ok' && me.st !== 'hidden') { stop(); return 0; }
      if (me.st === 'ok') {
        stop(); if (level >= VOICE.scream && shout <= 0 && jars && Math.hypot(at.x - jars.x, at.z - jars.z) < 4 && Math.abs(at.y - jars.y) < 2 && state.act === 6) { shout = VOICE.screamGap; send({ t: 'emote', k: 'scream' }); }
        return sorry > 0 || state.chase ? 0 : Math.min(VOICE.cap, level);   // everybody shouts directions in a chase
      }
      // Hidden, and something has stopped to listen. Being silent is holding your breath. Never sooner: a breath lasts seven seconds and ends in a gasp.
      let d = 99; for (const k of LISTENERS) { const f = state.foes[k]; if (f?.ear && f.ear === me.pid) d = 0; if (f && f.vis !== 0 && f.mode === 'listen' && Math.abs(f.y - at.y) < 2.2) d = Math.min(d, Math.hypot(f.x - at.x, f.z - at.z)); }
      const heard = sorry <= 0 && loud >= VOICE.spike;   // the meter holds a peak for a third of a second, so a bump on the phone is not a word
      if (heard || d > VOICE.far || (me.breath ?? 1) < VOICE.breathMin) stop();
      else if (!button && d < VOICE.near && !me.quiet && again <= 0 && (me.breath ?? 1) > 0.3) { auto = true; again = 0.35; send({ t: 'breath', on: true }); }
      return heard ? Math.min(VOICE.cap, level) : 0;
    },
  };
}
