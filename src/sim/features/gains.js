// After every solved puzzle: one line of story, what they gained, and what it opens. The words are GAINS in text/puzzles.js and won_<id> lines.
// state.puz.gains = { got: {id: 1}, q: [id, t] }. Never during danger: it waits WAIT_S for a quiet moment, and then it is not worth saying any more.
export const WAIT_S = 20;
const F = s => s.flags;
export const WHEN = {
  cards: s => F(s).places_done, song: s => F(s).piano_done, kitchen: s => F(s).kitchen_open && s.step === 'a2_sneak', suet: s => F(s).suet_rest && F(s).soup_eaten, dolls: s => F(s).dollhouse_done, nettle: s => F(s).nettle_rest, wren: s => F(s).carry_done,
  flower: s => F(s).flower_open, thorne: s => F(s).thorne_rest, books: s => F(s).library_done, clocks: s => F(s).gallery_done, latch: s => F(s).latch_rest && F(s).goodnights, machine: s => F(s).cylinders_in,
};
export const gains = {
  id: 'gains',
  init(api) { api.state.puz.gains = { got: {}, q: null }; },
  step(api) {
    const s = api.state, z = (s.puz.gains ??= { got: {}, q: null }), fresh = Object.keys(WHEN).filter(k => !z.got[k] && WHEN[k](s)); for (const k of fresh) z.got[k] = 1;
    if (fresh.length === 1) z.q = [fresh[0], s.t];   // several at once is a chapter being skipped, not a puzzle being solved
    if (!z.q) return; const age = s.t - z.q[1]; if (age > WAIT_S) { z.q = null; return; } if (age < 1.2 || s.scene || s.chase || s.boss) return;
    api.broadcast({ t: 'gain', k: z.q[0] }); z.q = null;
  },
};
