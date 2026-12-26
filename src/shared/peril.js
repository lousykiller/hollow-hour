// THE RED EDGE. How close whatever is hunting this one player is, 0 (nothing is after you) to 1 (its hand is on you). Drawn by the HUD as a red border that grows inward.
// Only for something that is truly after you, never for a foe who merely happens to be near: it must not become a radar. While she is gone from sight in the
// middle of a chase it falls to nothing, and it is back at once when she is. Pure: state in, a number out. at: where this phone's player really stands.
import { CHASES, SUET } from './foes.js';
const FAR = 12, TOUCH = 1.3, clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const of = d => clamp(1 - (d - TOUCH) / (FAR - TOUCH)), dist = (f, p) => Math.hypot(f.x - p.x, f.z - p.z) + Math.max(0, Math.abs(f.y - p.y) - 1) * 2;
// the modes in which it is on its way to the player it has chosen
const AFTER = { hush: ['chase', 'reach'], suet: ['chase', 'bash', 'charge'], nettle: ['scuttle'], thorne: ['chase', 'lunge'], latch: ['lunge'], face: ['creep'] };
/** Is it time to run? It decides what the one button by the thumb does. Rama's rule: SPRINT for the whole of a chase, SNEAK the rest of the night, and SNEAK all through a
 *  boss fight too, or it would keep switching. Every blow in a fight must therefore be one you can step out of at a walk. */
export function hunted(s, pid) {
  const p = s?.players?.[pid], c = s?.chase; if (!p || s.lobby || s.scene && !s.scene.free) return false;
  if (s.boss?.id === 'thorne' && !s.boss.won || s.step === 'a4_sundial') return true; // he hunts people through a maze from beginning to end: that is a chase, whatever it is called
  if (c) return c.ph !== 'armed' && c.ph !== 'safe' && !c.out?.[pid]; if (s.boss) return false;
  return p.freeT > s.t - 4 || Object.values(s.foes || {}).some(f => f.vis !== 0 && f.tgt && f.mode !== 'charge' && AFTER[f.kind]?.includes(f.mode)); // she has seen somebody and comes
}
/** Nobody after anybody, no fight on, nothing about to run at you: then people walk, the way they would through a house at night, and only jog when it is a long way. */
export const calm = (s, pid) => !!s && !s.boss && !hunted(s, pid) && !(s.chase && s.chase.ph === 'run') && !Object.values(s.foes || {}).some(f => f.vis !== 0 && (f.tgt === pid || f.ear === pid || f.tell > 0 || f.mode === 'charge'));
export function peril(s, pid, at) {
  const p = s.players?.[pid]; if (!p || s.scene || p.st !== 'ok' && p.st !== 'hidden') return 0; const q = at || p, c = s.chase, C = c && CHASES[c.id]; let v = 0;
  if (C && c.ph === 'run' && !c.out?.[pid]) { if (C.foe === 'arms') v = of((c.pr?.[pid] ?? 99) - c.h); else { const f = s.foes[C.foe]; if (f && f.vis !== 0 && !(c.fool > 0) && !['listen', 'glide', 'count', 'peer', 'walk', 'reel'].includes(f.mode)) v = of(dist(f, q)); } }
  for (const f of Object.values(s.foes)) { if (f.vis === 0 || f.x === undefined) continue; const d = dist(f, q);
    if (f.ear === pid || f.tgt === pid && AFTER[f.kind]?.includes(f.mode)) v = Math.max(v, of(d));
    else if (f.kind === 'suet' && (f.tell > 0 || f.mode === 'charge') && p.st === 'ok') { const x = q.x - f.x, z = q.z - f.z, dx = -Math.sin(f.yaw), dz = -Math.cos(f.yaw), al = x * dx + z * dz; if (al > -0.5 && Math.abs(x * dz - z * dx) < SUET.lane + 0.7) v = Math.max(v, of(al)); } // you are standing where he is about to run
    else if (f.kind === 'face' && f.mode === 'creep' && d < 4) v = Math.max(v, of(d)); }
  const g = s.boss?.slam; if (g?.grab && g.pid === pid) v = Math.max(v, clamp(0.35 + 0.65 * g.t / g.dur)); return v;
}
