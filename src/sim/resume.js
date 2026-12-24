// Resume game: a kept night, made ready to begin again from its last night-light. Solved is solved; whoever was hunting them has lost them.
import { createSim } from './index.js';
import { stateAt, CHAPTERS } from './chapters.js';
import { STEPS } from './quest.js';

const clone = o => JSON.parse(JSON.stringify(o));
/** Is this a night that can be gone on with? */
export const canResume = s => !!s?.state?.cp && s.state.act < 8 && !s.state.settings?.chapter && STEPS.some(x => x.id === s.state.step);

/** save {state, build} -> the state a resumed game begins from: in the lobby, with nobody in it yet. */
export async function resumeState(save, build) {
  const old = save.state, was = Object.fromEntries(Object.entries(old.players).map(([pid, p]) => [pid, { ...p.stats }])), night = old.night ?? old.seed;
  let s = null; if (save.build === build) try { s = settle(clone(old)); } catch (e) { console.warn('resume', e); }
  s ??= await rebuild(old); // saved by another version of the game: its puzzles may have changed, so begin at the same step in a house of today
  return Object.assign(s, { players: {}, lobby: 1, night, past: { ...old.past, ...was }, gates: {} });
}
// The same house, a moment after everybody was put back to bed.
function settle(state) {
  const sim = createSim({ state }), { api } = sim; sim.strict = true; state.resumed = 1;
  for (let i = 0; state.scene && i < 6; i++) api.endScene();
  const n = [state.deaths, state.wipes]; api.wipe('resume'); [state.deaths, state.wipes] = n; for (const pid of Object.keys(state.players)) api.removePlayer(pid); sim.drain(); if (state.flags.morning) state.cp = 'n_foyer'; return state; // by morning they have come down from the tower
}
async function rebuild(old) {
  const chapter = CHAPTERS[old.act]?.step, at = STEPS.find(x => x.id === old.step && !x.side)?.id; let s = null;
  for (const step of new Set([at, chapter])) if (step && !s) try { s = await stateAt(step, old.settings, old.seed); } catch (e) { console.warn('resume', e); }
  if (!s) throw new Error('this night cannot be resumed');
  Object.assign(s, { resumed: 2, deaths: old.deaths, wipes: old.wipes, catches: clone(old.catches || []), found: [...new Set([...s.found, ...(old.found || []).filter(f => /^(k|note)_/.test(f))])] }); if (old.flags.badges) s.flags.badges = clone(old.flags.badges); return s;
}
