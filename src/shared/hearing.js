// WHO CAN HEAR YOU, and how long until it matters. One rule, read by the hunters (sim/foes) and by the little ear on the screen (ui/ear.js), so the ear can never say anything untrue.
// A sound carries `r` metres: creeping 0, walking 5, landing 10, running 14. Height counts 1.5 times, walls count for nothing: the house carries sound.
// While a hunter can hear you it grows suspicious, and it calms down again when it is quiet. At NOTICE it stops and turns its head (the Hush stops humming). At 1 it has heard you.
// Pure: no state of its own. The suspicion lives on the foe, f.sus = { pid: 0..1 }, and p.heard = { k, t } is the moment one of them has had enough.
import { BARRED } from './foes.js'; import { freed } from './wings.js';

export const NOTICE = 0.4, CLIMB = 1.5, WALK_R = 5;
/** gain: how much farther than the sound carries by itself. T: seconds of walking, halfway to the edge of what it can hear. calm: seconds from certain back to nothing.
 *  creep: how near a creeping foot is heard, and how long that takes. from: nearer than this it goes by something else. */
export const EARS = {
  hush: { gain: 1, T: 2, calm: 3 },
  suet: { gain: 1.4, T: 0.8, calm: 4, creep: { r: 1.8, T: 2.5 } }, // blind, so his ears are all he has
  thorne: { gain: 0.7, T: 1.5, calm: 3, from: 3 },
};
export const HATCH = 0.29; // with somebody knocking on the hatch the cook hears this much of the rest: walking from 2 m, running from under 6
export const ONCE = 0.5;   // a single sudden sound (a pan, a duck, a slammed door) counts for this many seconds
const NEAR = 1.5, FAR = 0.6; // how much quicker right beside it, and how much slower at the very edge

/** Metres to spare: how far inside its hearing the sound at n is. 0 or less: it hears nothing. */
export const spare = (f, n, r, gain = 1) => r * gain - Math.hypot(n.x - f.x, n.z - f.z) - Math.abs((n.y || 0) - (f.y || 0)) * CLIMB;
/** Suspicion a second from a sound of r metres at n. */
export function rate(kind, f, n, r, dull = 1) {
  const E = EARS[kind]; if (!E || !(r > 0)) return 0; const v = spare(f, n, r, E.gain * dull); if (v <= 0) return 0;
  const q = v / (r * E.gain * dull); return (r / WALK_R) ** 2 * (FAR + (NEAR - FAR) * q) / ((FAR + NEAR) / 2) / E.T;
}
/** The same for a creeping foot. Only the cook, and only close by. */
export function creepRate(kind, f, p) { const C = EARS[kind]?.creep; return C && spare(f, p, C.r) > 0 ? 1 / C.T : 0; }

const DEAF = { hush: ['chase', 'reach', 'grab', 'hold', 'reel', 'peer', 'count', 'carry', 'sing', 'flinch', 'fly'], suet: ['charge', 'sit', 'unmasked', 'grab', 'hold', 'reel', 'stunned', 'shrug', 'throw', 'chase', 'bash'], thorne: ['chase', 'lunge', 'grab', 'rest', 'puzzled'] };
const inCellar = o => o.y < -0.4 && o.x > -22.2 && o.x < -7.8 && o.z > -20 && o.z < 8.2; // and its stairs, while the cook is down there (sim/foes/cellar.js)
const inKitchen = o => o.x > -19.5 && o.x < -9 && o.z > -20.5 && o.z < -7 && o.y > -1.5 && o.y < 3;
/** Is this foe listening for this player at all right now? How dull its ears are (1 = as sharp as they get), or 0. */
export function listens(s, f, p) {
  const kind = f?.kind; if (!EARS[kind] || !p || f.vis === 0 || s.scene || f.ghost || DEAF[kind].includes(f.mode)) return 0;
  if (f.wall) return 1; // the lesson: she is only a sound behind a wall (sim/features/ears.js)
  if (kind === 'hush') return f._roam && !f._bye && !s.chase && p.room && !BARRED.includes(p.room) && !freed(s, p.room) ? 1 : 0;
  if (kind === 'suet') return f._k && !s.flags.suet_calm && (f.low ? inCellar : inKitchen)(p) && !f.seat ? ((s.puz?.hatch?.until ?? 0) > s.t && !s.boss ? HATCH : 1) : 0;
  return s.boss?.id === 'thorne' && s.chase?.id !== 'c5' ? 1 : 0;
}
/** For the screen: how suspicious the most suspicious listener is of this player (sus), and whether one is near enough to hear what they are doing now (near). */
export function earshot(s, pid, r = 0, at = null) {
  const p = s.players?.[pid], out = { sus: 0, near: false, kind: null }; if (!p) return out; const q = at || p;
  for (const f of [...Object.values(s.foes || {}), ...(s.ears && s.ears.ph !== 'hum' ? [s.ears.she] : [])]) {
    if (f.ear === pid) return { sus: p.quiet ? 0.5 : 1, near: true, kind: f.kind }; // it has stopped at your hiding place
    const dull = listens(s, f, p); if (!dull) continue; const v = Math.min(1, f.sus?.[pid] || 0); if (v > out.sus) { out.sus = v; out.kind = f.kind; }
    if (rate(f.kind, f, q, r, dull) > 0 || !r && p.sneak && p.anim === 'sneak' && creepRate(f.kind, f, q) > 0) { out.near = true; out.kind ||= f.kind; }
  }
  return out;
}
