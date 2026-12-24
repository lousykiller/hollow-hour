// AT A HIDING PLACE (the kids' rule). Whoever hunts you cannot see into a wardrobe, but it can hear you breathe. While you breathe it comes closer, a step
// at a time, stopping after each one to listen, until it is at the door, and then it opens it. Hold your breath and it stops where it is.
// Two seconds of nothing at all and it turns away and looks somewhere else. A gasp or a real voice, and it comes straight for the door.
// Used by the Hush on her rounds, in her hunts and in chases, and by Suet. f.ear is the pid it is listening to: the phone in there shows it.
import { LISTEN as L } from '../../shared/foes.js';
import { awake, dist, clear, go, turn, yawTo, setMode, heardIn, heardYou, canCatch, inLamp } from './util.js'; import { knownHide } from './habits.js'; import { inGap } from '../../shared/powers.js';

export const deaf = (api, f, p) => (f._deaf?.[p.pid] || 0) > api.t; // she has just been fooled here. She will not stand at the same door twice running
export const stopEar = f => { f.ear = null; f._e = null; };
/** Somebody breathing close by: who she would stop for on her rounds. */
export const breathing = (api, f, r = L.hear) => awake(api.state).find(p => p.st === 'hidden' && !inGap(p) && canCatch(api, p) && !inLamp(api.state, p) && !deaf(api, f, p) && Math.abs(p.y - f.y) < 1.5 && dist(p, f) < r && (f.ear === p.pid || !p.quiet));
/** One tick at the hiding place p is in. 'come' while it goes on, 'taken' when the door opens, 'fooled' when it gives up. more: how many times it has already been fooled here. */
export function listenAt(api, f, p, dt, more = 0) {
  const suet = f.kind === 'suet', cue = () => api.sfx(suet ? 'suet_sniff' : 'hush_hear', f.x, f.y + 1.8, f.z); if (f.ear !== p.pid || !f._e) { f.ear = p.pid; f._e = { q: 0, c: L.step, at: 0, rush: 0 }; f._path = null; cue(); }
  const e = f._e; e.on = api.t; f.tgt = p.pid; if (heardIn(api, p)) { if (!(e.rush > 0)) heardYou(api, f.kind, p.pid); e.rush = L.rush; e.q = 0; }
  if (p.quiet && !(e.rush > 0)) { e.q += dt; e.at = 0; e.c = Math.max(e.c, L.step); turn(f, yawTo(f, p), 3, dt); setMode(f, 'listen'); if (e.q < L.hold + Math.min(L.knownMax, L.known * Math.max(0, knownHide(api.state, p) - 1)) + L.again * more) return 'come'; (f._deaf ||= {})[p.pid] = api.t + L.deaf; stopEar(f); api.sfx(suet ? 'suet_grunt' : 'hush_leave', f.x, f.y + 1, f.z); return 'fooled'; }
  e.q = 0; e.rush = Math.max(0, e.rush - dt); const d = dist(f, p), far = d > L.door && !(e.stuck > 0.5);
  if (far) { const was = e.c; e.c = (e.c + dt) % (L.step + L.stop); if (e.rush > 0 || e.c < L.step) { if (go(api, f, p, e.rush > 0 ? L.fast : L.creep, dt) === 'stuck') e.stuck = (e.stuck || 0) + dt; else e.stuck = 0; setMode(f, suet ? 'walk' : e.rush > 0 ? 'chase' : 'listen'); } else { turn(f, yawTo(f, p), 3, dt); setMode(f, 'listen'); if (was < L.step) cue(); } return 'come'; }
  turn(f, yawTo(f, p), 5, dt); setMode(f, suet ? 'listen' : 'reach'); if ((e.at += dt) < (e.rush > 0 ? L.open / 3 : L.open)) return 'come'; stopEar(f); return 'taken';
}
/** Close enough to stop and listen, with nothing solid but the furniture in between. */
export const atHide = (f, p, r = L.from) => p.st === 'hidden' && !inGap(p) && Math.abs(p.y - f.y) < 1.5 && dist(p, f) < r;
