// MEETING PIP (Rama: the first area is where the stage is set). The host has just told them about a little girl called Pip. Upstairs Wren finds one, and over the walkie, while they look for the
// place cards and the song, they work out together who she is. The words are the a1_wren_*, a1_pip_* lines in script.js; why it is told this way is in docs/STORY.md, "Meeting Pip".
// One talk at a time, only when nobody is hunted, nobody is speaking and nobody is about to. Nothing waits for any of it, and what the party was too quick for is never said.
//   state.puz.pip = { said: {talk: 1}, next } next: no new talk before this moment
import { is, sayLater, hunted } from './lib.js'; import { LINE_S } from '../../shared/line_s.js';
const F = s => s.flags;
/** when: may it begin. lines: in order; [id, char] is said by one of the party, by that friend if they are here. gap: seconds of peace after it. */
export const TALKS = {
  song: { when: s => s.step === 'a1_door' && s.puz.pip.said.name, lines: ['a1_pip_song'], gap: 10, only: 'a1_door' },
  girl: { when: s => s.step !== 'a1_cards' || F(s).lesson_ears && s.stepT > 20, lines: ['a1_wren_girl', ['a1_window', 'ivy']], gap: 14 },
  name: { when: s => s.puz.pip.said.girl && (s.step !== 'a1_cards' || F(s).cards_told && (F(s).card_seen || s.stepT > 100)), lines: ['a1_wren_name', 'a1_pip_yes', ['a1_hundred', 'sage'], 'a1_pip_night'], gap: 25 },
  promise: { when: s => s.puz.pip.said.name && s.step === 'a1_piano' && s.stepT > 12, lines: ['a1_wren_what', 'a1_pip_promise', 'a1_wren_too', 'a1_pip_home'], gap: 25 },
  draws: { when: s => s.puz.pip.said.promise && s.step === 'a1_piano', lines: ['a1_wren_hush'], gap: 10 },
};
const MINE = new Set(Object.values(TALKS).flatMap(t => t.lines.map(l => (Array.isArray(l) ? l[0] : l))));
export const pip = {
  id: 'pip',
  init(api) { api.state.puz.pip = { said: {}, next: 0 }; },
  step(api) {
    const s = api.state; if (s.act !== 1) return; const z = (s.puz.pip ??= { said: {}, next: 0 });
    if (is(api, 'a1_hunt')) { if (s.puz.later.some(l => MINE.has(l.id))) s.puz.later = s.puz.later.filter(l => !MINE.has(l.id)); return; }
    if (!is(api, 'a1_cards', 'a1_piano', 'a1_door') || s.t < z.next || s.scene || s.ears || s.puz.later.length || !api.quiet()) return;
    const up = Object.entries(s.players).filter(([, p]) => p.st === 'ok'); if (!up.length || up.some(([, p]) => hunted(s, p))) return;
    const k = Object.keys(TALKS).find(q => !z.said[q] && TALKS[q].when(s)); if (!k) return; const T = TALKS[k]; z.said[k] = 1; api.sfx('radio_on'); let at = 0.4, secs = at;
    for (const l of T.lines) { const [id, char] = Array.isArray(l) ? l : [l]; sayLater(api, [at, id, char && { who: (up.find(([, p]) => p.char === char) ?? up[0])[0] }, T.only]); at += 0.05; secs += (LINE_S[id] ?? 3) + 0.5; } // almost at once: each waits for the one before it, and nobody else gets in between
    z.next = s.t + secs + T.gap;
  },
};
