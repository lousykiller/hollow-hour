// Deals the night: who sits where, which fuse goes where, the order of the books, which hour hangs over which clock, and where every loose thing lies.
// Runs before every other feature. Two games are alike only if they have the same seed. What is dealt, and the words that go with it: shared/deal.js
import { deal as dealAll } from '../../shared/deal.js';
import { shuffle } from './lib.js';

export const deal = { id: 'deal', init(api) { api.state.puz.deal = dealAll(l => shuffle(api, l)); } };

// Where things may lie: { things, at: rooms of spots }. Each room gives up one thing before any room gives a second, so nobody has to turn one room inside out
// and nobody can skip one. A spot is an anchor (shared/anchors.js, anchors.puzzles.js); how a thing sits there is SPOT in render/world/props/items_run.js.
const run = (n, a, b) => Array.from({ length: b - a + 1 }, (_, i) => n + (a + i));
export const HIDDEN = [
  { things: ['card_alistair', 'card_odette', 'card_pip', 'card_nettle'], at: [['pc_1', 'pc_2', 'pc_7', 'pc_8', 'pc_9'], ['pc_3', 'pc_4', 'pc_10', 'pc_11', 'pc_12'], ['pc_5', 'pc_6', 'pc_13', 'pc_14']] },
  { things: ['fuse_copper', 'fuse_glass', 'fuse_iron'], at: [run('ce_fuse_', 1, 9)] },
  { things: ['doll_pip', 'doll_nettle', 'doll_odette', 'doll_alistair'], at: [['nu_doll_1', 'nu_doll_2', 'nu_doll_3', 'nu_doll_7'], ['pr_doll_4', 'pr_doll_5', 'pr_doll_8', 'pr_doll_9'], ['wh_doll_6', 'wh_doll_10']] },
  { things: ['book_escapements', 'book_nurse', 'book_mornings'], at: [run('li_book_', 1, 9)] },
  { things: ['sheet_a'], at: [['pa_sheet_a', 'pa_sheet_a2', 'pa_sheet_a3']] },
  { things: ['sheet_b'], at: [['di_sheet_b', 'di_sheet_b2']] },
];
export function hide(api, it) {
  for (const { things, at } of HIDDEN) {
    const rooms = shuffle(api, at.map(r => shuffle(api, r))), rest = shuffle(api, rooms.flatMap(r => r.slice(1))), spots = [...rooms.map(r => r[0]), ...rest], ids = shuffle(api, things);
    ids.forEach((id, i) => { it[id] = spots[i]; });
  }
}
