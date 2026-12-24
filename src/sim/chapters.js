// Start the game at any act, for testing. A made-up player plays everything before it, by the quest's own answers, in under a second.
// So a chapter start is always a place the real game can reach, and nothing here needs changing when a puzzle does.
export const CHAPTERS = [['a0', 'a0_van'], ['a1', 'a1_hide'], ['a2', 'a2_sneak'], ['a3', 'a3_up'], ['a4', 'a4_ice'], ['a5', 'a5_open'], ['a6', 'a6_clock'], ['a7', 'a7_p1']].map(([k, step], act) => ({ k, act, step }));

// What the house has already shown you by then. The made-up player walks through an empty house, so nobody was there to show it.
const MET = [[2, ['lesson_hide', 'coats_out']], [3, ['benny_met', 'lesson_suet']], [4, ['roadie_met', 'lesson_nettle', 'meet_nettle']], [5, ['willow_met', 'willow_shelf', 'lesson_thorne', 'meet_thorne']], [6, ['lesson_latch', 'meet_latch']]];

/** The state a game at this chapter begins from: in the lobby, with nobody in it yet. null for the first one, which is just a new game. */
export async function chapterState(k, settings = {}, seed = (Math.random() * 1e9) >>> 0) {
  const c = CHAPTERS.find(c => c.k === k); if (!c?.act) return null; const s = await stateAt(c.step, settings, seed); s.settings.chapter = k; return s;
}
/** The same for any step of the story. */
export async function stateAt(step, settings = {}, seed = 1) {
  const { party } = await import('./party.js');
  for (let i = 0; ; i++) try {
    const b = party(1, seed + i, { settings }).play(step); while (b.s.state.scene) b.tick(); return clean(b.s.state);
  } catch (e) { if (i > 3) throw e; } // another house, another try
}
// Take the made-up player out again, and everything that was only about them.
function clean(state) {
  const s = JSON.parse(JSON.stringify(state)); s.players = {}; s.lobby = 1; delete s.settings.nofoes; s.gates = {}; s.catches = []; s.puz.later = []; s.deaths = s.wipes = 0;
  const forget = o => { for (const x in o) if (x === 'p0') delete o[x]; else if (o[x] === 'p0') o[x] = null; else if (o[x] && typeof o[x] === 'object') { if (Array.isArray(o[x])) o[x] = o[x].filter(v => v !== 'p0'); forget(o[x]); } };
  for (const [act, ids] of MET) if (s.act >= act) for (const id of ids) s.flags[id] = 1;
  forget(s); if (s.act > 1 && s.puz.cushion) s.puz.cushion.sup = 4; /* supper's joke is long over */ delete s.flags.gag; delete s.voice; delete s.npcs.host; return s;
}
