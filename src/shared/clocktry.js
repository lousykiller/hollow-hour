// THE CLOCK THAT TRIES (docs/STORY.md). The great clock's second hand strains toward the next second and is dragged back. The title scene and the game use the same try.
export const TRY = { pull: 0.9, hold: 0.6, back: 0.25, settle: 0.5, dur: 3, rest: 55, reach: 0.85, gap: [8, 12] }; // rest: the second it stopped on. reach: seconds it gets on the first night
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** One try, u seconds in. pull: 0 at rest, 1 as far as it gets, a little below 0 when it is dragged back too far. shake: how hard it trembles. shiver: how hard everything that hangs in the hall shivers with it. */
export function strain(u) {
  const { pull: A, hold: H, back: B, settle: C } = TRY; if (!(u > 0 && u < TRY.dur)) return { pull: 0, shake: 0, shiver: 0 };
  const top = A + H, low = top + B, shiver = ease((u - A * 0.8) / 0.5) * (u > low ? Math.exp(-(u - low) * 3.2) * ease((TRY.dur - u) / 0.4) : 1);
  if (u < A) return { pull: 0.94 * ease(u / A), shake: 0.35 * (u / A) ** 2, shiver };
  if (u < top) { const k = (u - A) / H; return { pull: 0.94 + 0.06 * k, shake: 0.35 + 0.65 * ease(k * 1.6), shiver }; }
  if (u < low) { const k = ease((u - top) / B); return { pull: 1 - 1.2 * k, shake: 1 - k, shiver }; }
  const k = (u - low) / C; return { pull: k < 1 ? -0.2 * (1 - ease(k)) : 0, shake: 0, shiver };
}
/** How many seconds it gets tonight: one more for each resident who has been released. It never quite makes sixty. */
export const reach = flags => TRY.reach + ['suet_rest', 'nettle_rest', 'thorne_rest', 'latch_rest'].filter(k => flags?.[k]).length;
