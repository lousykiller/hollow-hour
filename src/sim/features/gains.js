// After every solved puzzle: one line of story and what they have now, never what it is for. The words are GAINS in text/puzzles.js and the won_<id> lines in script.js.
// Also the first time a small thing turns up: one short line, once a night (first_<id> in script.js).
// state.puz.gains = { got: {id: 1}, q: [id, t]|null, next }. Never during danger: a card waits WAIT_S for a quiet moment, and then it is not worth saying any more.
import { NIGHTLIGHTS } from '../../shared/mapdata.js';
import { caseNow } from './cases.js';
import { hunted } from './lib.js';
export const WAIT_S = 20, GAP_S = 9;
const F = s => s.flags, some = (s, t) => Object.entries(s.players).some(([k, p]) => p.st !== 'away' && t(p, k));
export const WHEN = {
  plan: s => s.puz.plan?.got && s.step === 'a1_plan', cards: s => F(s).places_done, song: s => F(s).piano_done, kitchen: s => F(s).kitchen_open && s.step === 'a2_sneak', power: s => F(s).power_on, away: s => F(s).cook_done, cook: s => F(s).suet_calm, suet: s => F(s).suet_rest && F(s).soup_eaten, dolls: s => F(s).dollhouse_done, nanny: s => F(s).nettle_calm, nettle: s => F(s).nettle_rest, wren: s => F(s).carry_done,
  flower: s => F(s).flower_open, gardener: s => F(s).thorne_calm, thorne: s => F(s).thorne_rest, books: s => F(s).library_done, clocks: s => F(s).gallery_done, butler: s => F(s).latch_pinned, latch: s => F(s).latch_rest && F(s).goodnights, wind: s => F(s).house_wound, machine: s => F(s).cylinders_in, voice: s => F(s).hush_voice, gerald: s => F(s).gerald_found,
};
// Holding your breath is only worth knowing at the moment itself, and only to whoever is being listened to (f.ear, sim/foes/listen.js).
export const FIRST = {
  guestroom: s => !s.visit && some(s, p => p.st === 'ok' && p.room === 'guestroom' && !hunted(s, p)),
  nightlight: s => s.act === 1 && (s.step === 'a1_door' || s.deaths > 0 || NIGHTLIGHTS.some(n => n.id === s.cp && some(s, p => Math.abs(p.y - n.y) < 2 && Math.hypot(p.x - n.x, p.z - n.z) < 3))), note: s => s.found.some(i => i.startsWith('note_')), keepsake: s => s.found.some(i => i.startsWith('k_')),
  song: s => F(s).verses > 0, cylinder: s => s.satchel.includes('cyl_1'), case: (s, api) => !!caseNow(api),
};
export const gains = {
  id: 'gains',
  init(api) { api.state.puz.gains = { got: {}, q: null, next: 0 }; },
  step(api) {
    const s = api.state, z = (s.puz.gains ??= { got: {}, q: null, next: 0 }), fresh = Object.keys(WHEN).filter(k => !z.got[k] && WHEN[k](s)); for (const k of fresh) z.got[k] = 1;
    if (fresh.length === 1 && !s.flags.let_go) z.q = [fresh[0], s.t];   // several at once is a chapter being skipped, not a puzzle being solved
    for (const f of Object.values(s.foes)) if (f.ear && !z.got['f_breath_' + f.ear]) { z.got['f_breath_' + f.ear] = 1; api.emit({ t: 'first', k: 'breath', to: f.ear }); }
    if (s.scene || s.chase || s.boss || s.lesson) return;
    if (z.q) { const age = s.t - z.q[1]; if (age > WAIT_S) z.q = null; else if (age > 1.2) { api.emit({ t: 'gain', k: z.q[0] }); z.q = null; z.next = s.t + GAP_S; } return; }
    if (s.act < 1 || s.act > 6 || s.t < z.next) return; const k = Object.keys(FIRST).find(q => !z.got['f_' + q] && FIRST[q](s, api)); if (k) { z.got['f_' + k] = 1; api.emit({ t: 'first', k }); z.next = s.t + GAP_S; }
  },
};
