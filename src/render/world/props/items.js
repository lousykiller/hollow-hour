// Everything small: pickups, keepsakes, hats, ducks, disguises, stands, papers, pets' things. Models by type; items_run.js decides where the loose ones lie.
import pickups from './items_pickups.js';
import keepsakes from './items_keepsakes.js';
import silly from './items_silly.js';
import stands from './items_stands.js';
import papers from './items_papers.js';
import pets from './items_pets.js';
import truths from './items_truths.js';
import { crooked } from './items_kit.js';
export { doll, book, keyModel } from './items_pickups.js';
export { duck } from './items_kit.js';
export { runItems } from './items_run.js';

const all = { ...pickups, ...keepsakes, ...silly, ...stands, ...papers, ...pets, ...truths };
// how crooked: everything 1 unless it says otherwise. Big or round things need little; what lies flat needs none.
const K = { it_eye: 0, it_candle: 0.5, giantduck: 0.35, disguise: 0.25, w_wig: 0.7, w_lampshade: 0.6, w_colander: 0.6, w_stockpot: 0.8, w_bucket: 0.9, it_chalk: 0.4 }, STILL = { giltchair: 1, ...stands, ...papers, ...pets };
export default Object.fromEntries(Object.entries(all).map(([k, m]) => [k, k in STILL || typeof m !== 'function' ? m : crooked(m, K[k] ?? 1)]));
