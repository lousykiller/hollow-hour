// Tasks for the hands. A hold prompt named here is not a button to keep down but a thing under your thumb: put the thumb on it and move.
// One gesture code for the whole game. The phone turns the thumb's path into one growing number (createThumb), sends it with the pose, and the
// host turns that into effort: 0 is nothing, 1 is a normal steady pace (grip). Whoever cannot or will not do the motion gets effort 1 for a plain
// hold: the keyboard, the bots, and the setting "Simple hands". And nobody is ever stuck: a hand that only rests on it works at half pace after STILL_S.
//   k      turn (circles), pull (down, again and again), swipe (across, again and again), hand (just hold on: the picture is a hand, not a machine)
//   pace   units a second that count as steady: turns, or strokes. Set low on purpose, so that everybody can do it.
//   coast  seconds it runs on by itself when the thumb rests.   max   the most that hurrying gives.   back   turning the other way undoes it.
//   still  what a resting hand gives after STILL_S, if not STILL: half a minute of cranking is a long time for one thumb.
//   per    units between two sounds, tick = the sound.   ask = what the screen says.
export const HANDS = {
  'film:crank': { k: 'turn', pace: 0.75, coast: 2.4, max: 1.15, back: 1, still: 1, ask: 'Turn the crank in circles' },
  'film:left': { k: 'pull', pace: 0.4, coast: 5, max: 1, ask: 'Pull the sheet tight' }, 'film:right': { k: 'pull', pace: 0.4, coast: 5, max: 1, ask: 'Pull the sheet tight' },
  'musicbox:wind': { k: 'turn', pace: 0.6, coast: 0.7, max: 1.2, per: 0.5, tick: 'hold_tick', ask: 'Twist the key round and round' },
  'kdoor:force': { k: 'turn', pace: 0.6, coast: 0.5, max: 1, ask: 'TWIST IT ROUND' },
  'piano:play': { k: 'turn', pace: 0.6, coast: 0.5, max: 1.2, per: 0.5, tick: 'hold_tick', ask: 'Turn the tuning key' },
  'fuses:valve': { k: 'turn', pace: 0.7, coast: 0.6, max: 1.2, open: 1, per: 0.5, tick: 'tiny_creak', ask: 'Turn the wheel', then: 'Now hold it there', free: 'It is open. Let go and run!' },
  'wind:': { k: 'turn', pace: 0.7, coast: 0.6, max: 1.3, per: 0.5, tick: 'hold_tick', ask: 'Wind it round' },
  'hatch:ring': { k: 'pull', pace: 0.6, coast: 2.6, max: 1, per: 1, tick: 'servant_bell', ask: 'Pull the bell rope, again and again' },
  'soup:eat': { k: 'pull', pace: 0.9, coast: 0.8, max: 1.2, per: 1, tick: 'spoon', ask: 'Dip the spoon, again and again' },
  'lamps:': { k: 'swipe', pace: 1, coast: 0.6, max: 1.2, per: 1, tick: 'click', ask: 'Strike the match, again and again' },
  'cases:hand': { k: 'hand', ask: 'Hold on, and walk with her' }, 'cases:hand2': { k: 'hand', ask: 'Hold on, and walk with her' },
  'pull:string': { k: 'pull', pace: 0.9, coast: 0.8, max: 1.2, ask: 'Pull, again and again' },   // the strings at the end of a boss: sim/foes/pull.js
  'letgo:hand': { k: 'hand' },
  'core:wake:': { k: 'beat', pace: 1.25, per: 1, tick: 'cloth', ask: 'Swipe up when the ring closes' },   // a friend is down: one heave to a beat. The prompt's `hold` is heaves times BEAT.every
};
/** The beat: a ring closes every `every` seconds, and a swipe up that ends within `ok` of it is a heave. A swipe at the wrong time costs `miss` seconds. */
export const BEAT = { every: 0.8, ok: 0.2, miss: 1, up: 34, lead: 0.7 };
const KEYS = Object.keys(HANDS);
/** The hand task behind a prompt id, or undefined. A name that ends early covers all that begin with it. */
export const handOf = id => HANDS[id] ?? (id?.startsWith('core:wake:') ? HANDS['core:wake:'] : undefined) ?? HANDS[KEYS.find(k => /[:a-z]$/.test(k) && id?.startsWith(k) && /^\d*$/.test(id.slice(k.length)))];
export const STILL_S = 5, STILL = 0.5;

const TAU = Math.PI * 2, STEP = 7, STROKE = 64, LONG = 104;   // px: how often the path is looked at, one stroke, and where a stroke stops counting until the thumb comes back
/** Heaves on a beat. tick(dt) runs the ring; ring goes 1 to 0 and closes at 0. hit counts heaves, off is above 0 while a miss is being paid for. */
function createBeat() {
  let run = 0, spent = false, t = BEAT.every - BEAT.lead;
  const T = { n: 0, a: 0, s: 0, moved: 0, ring: 1, off: 0, hit: 0, miss: 0,
    tick(dt) { if (T.off > 0) { T.off = Math.max(0, T.off - dt); if (!T.off) t = 0; T.ring = 1; return; } t += dt; T.ring = Math.max(0, 1 - t / BEAT.every); if (t > BEAT.every + BEAT.ok) t -= BEAT.every; }, // a beat nobody took costs nothing but itself
    lift() { run = 0; spent = false; },
    move(dx, dy) { T.moved += Math.hypot(dx, dy); if (dy > 0) { run = 0; if (dy > 1.5) spent = false; return; } run -= dy; T.s = Math.min(1, run / BEAT.up); if (spent || run < BEAT.up || T.off > 0) return; spent = true;
      if (Math.abs(t - BEAT.every) <= BEAT.ok) { T.n += 1; T.hit++; t -= BEAT.every; } else { T.off = BEAT.miss; T.miss++; } } };
  return T;
}
/** Follows one thumb. move(dx, dy) in px. n grows with the work done; a turns with it for the picture; s is where in a stroke the thumb is, 0 to 1. */
export function createThumb(k) {
  if (k === 'beat') return createBeat();
  let x = 0, y = 0, dir = null, sum = 0, way = 0, run = 0;
  const T = { n: 0, a: 0, s: 0, moved: 0, move(dx, dy) {
    T.moved += Math.hypot(dx, dy); if (k === 'turn') {
      // Which way the thumb is heading, not where it is: a circle counts wherever it is drawn and however crooked. Doubling back is not a turn.
      x += dx; y += dy; if (Math.hypot(x, y) < STEP) return; const d = Math.atan2(y, x), was = dir; dir = d; x = y = 0; if (was === null) return;
      const q = Math.atan2(Math.sin(d - was), Math.cos(d - was)); if (Math.abs(q) > 2.2) return;
      if (!way) { sum += q; if (Math.abs(sum) < 0.9) return; way = Math.sign(sum); T.n += Math.abs(sum) / TAU; T.a += sum; return; }   // the first way you turn is the right way
      T.n += q * way / TAU; T.a += q; return;
    }
    const d = k === 'pull' ? dy : dx, across = k === 'swipe'; if (!d) return;
    if (across && Math.sign(d) !== Math.sign(run)) run = 0; if (!across && d < 0) { run = Math.max(0, run + d); T.s = run / LONG; return; }
    const was = Math.abs(run); run += d; const now = Math.abs(run); T.n += (Math.min(LONG, now) - Math.min(LONG, was)) / STROKE; T.s = Math.min(1, now / LONG) * Math.sign(run); if (!across && run > LONG) run = LONG;
  } };
  return T;
}

const r2 = v => Math.round(v * 100) / 100;
/** Host, once a step: what the hand of player p did, as h.w. h.n is the work since the hand took hold. Returns the effort. */
export function grip(p, dt) {
  const h = p.hold, g = handOf(h.id); if (!g) return 1; if (g.k === 'hand') return h.w = 1;
  h.n ??= 0; if (p.hand === undefined || p.hand === null) { h.n = r2(h.n + g.pace * dt); return h.w = 1; }
  h.last ??= p.hand; const d = Math.max(g.back ? -1 : 0, Math.min(1, p.hand - h.last)); h.last = p.hand; h.n = Math.round((h.n + d) * 1000) / 1000;
  h.still = Math.abs(d) > 0.001 ? 0 : r2((h.still || 0) + dt); h.m = Math.round(((h.m || 0) + (d / dt / g.pace - (h.m || 0)) * Math.min(1, dt / 0.25)) * 1000) / 1000;
  const was = h.w || 0, fell = Math.abs(was) - dt / g.coast, rest = Math.sign(was) * Math.max(0, fell);
  h.w = r2(Math.max(-1, Math.min(g.max, g.back && h.m < -0.15 ? h.m : was < 0 && h.m < 0.15 ? rest : Math.max(h.m, rest))));
  if (g.k === 'beat') { h.w = Math.max(0, d) / dt / g.pace; if (h.still > STILL_S) h.w = STILL; return h.w; } // every heave counts in full, at once
  if (h.still > STILL_S) { h.w = Math.max(h.w, g.still ?? STILL); if (!g.back) h.n = Math.round((h.n + g.pace * STILL * dt) * 1000) / 1000; } return h.w;
}
