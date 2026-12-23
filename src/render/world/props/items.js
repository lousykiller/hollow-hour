// Everything small: pickups, keepsakes, hats, ducks, disguises, stands, papers, pets' things. Models by type; items_run.js decides where the loose ones lie.
import pickups from './items_pickups.js';
import keepsakes from './items_keepsakes.js';
import silly from './items_silly.js';
import stands from './items_stands.js';
import papers from './items_papers.js';
import pets from './items_pets.js';
import truths from './items_truths.js';
export { doll, book, keyModel } from './items_pickups.js';
export { duck } from './items_kit.js';
export { runItems } from './items_run.js';
export default { ...pickups, ...keepsakes, ...silly, ...stands, ...papers, ...pets, ...truths };
