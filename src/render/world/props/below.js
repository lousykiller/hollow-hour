// Kitchen, servant stair, cellar stair, cellar, and the things other rooms borrow. Models live in below_*.js; ids beat types.
import kitchen from './below_kitchen.js';
import supper from './below_supper.js';
import shared from './below_shared.js';
import cellar from './below_cellar.js';
import tun from './below_tun.js';
import stairs from './below_stairs.js';
import flight from './below_flight.js';
import { countwall } from './one_more.js';
import { carve } from './below_carve.js';
// how each piece is carved: narrow feet, heavy heads, nothing square
const CARVE = {
  ki_stove: { base: 0.98, top: 1.03, tilt: 0.03, h: 1 }, island: { base: 0.84, top: 1.0, tilt: 0.02 }, dresser: { base: 0.86, top: 1.07, lean: 0.07, tilt: 0.05, nod: 0.05 }, coldroom: { base: 0.95, top: 1.05, lean: 0.05, tilt: 0.05 }, hangpots: { tilt: 0.05 },
  pantry: { base: 0.8, top: 1.12, lean: 0.1, tilt: 0.09, nod: 0.06 }, sink: { base: 0.84, top: 1.02, tilt: 0.02 }, butcher: { base: 0.86, top: 1.02, tilt: 0.02 }, jarshelf: { tilt: 0.05, top: 1.05, base: 0.95 }, hamrail: { tilt: 0.04 },
  dumbwaiter: { base: 0.84, top: 1.1, lean: 0.07, tilt: 0.08, nod: 0.03 }, bellboard: { base: 0.96, top: 1.05, tilt: 0.04 }, chalkboard: { base: 0.93, top: 1.04, tilt: 0.05 }, barrel: { base: 0.86, top: 1.04, lean: 0.05, tilt: 0.06 }, crate: { base: 0.88, top: 1.06, lean: 0.04, tilt: 0.05 }, servantbell: {},
  furnace: { base: 0.84, top: 1.08, lean: 0.12, h: 2.2 }, winerack: { base: 0.97, top: 1.015, lean: 0.08, tilt: 0.006 }, fusebox: { lean: 0.05, tilt: 0.06 }, preserves: { base: 0.84, top: 1.08, lean: 0.08, tilt: 0.06, nod: 0.05 }, heightpost: { lean: 0.09, base: 1.2, top: 0.85 }, hidebarrel: { base: 0.84, top: 1.03, lean: 0.05, tilt: 0.05 },
  bootrack: { base: 0.86, top: 1.05, lean: 0.04, tilt: 0.06 }, souptable: { base: 0.95 }, tinytable: { base: 0.9 },
};
const all = { ...kitchen, ...supper, ...shared, ...cellar, ...tun, ...stairs, ...flight, countwall };
export default Object.fromEntries(Object.entries(all).map(([k, m]) => [k, typeof m === 'function' ? Object.assign(carve(m, CARVE[k]), m) : m]));
