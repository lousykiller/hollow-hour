// Childhood: the West Hall, the Nursery, Pip's Room and the Den, plus the furniture types they share with the rest of the house.
import shared from './childhood_shared.js';
import hall from './childhood_hall.js';
import nursery from './childhood_nursery.js';
import dollhouse from './childhood_dollhouse.js';
import pip from './childhood_pip.js';
import den from './childhood_den.js';
import { crook } from './childhood_crook.js';
/** How far each kind of thing is bent. Not listed: the usual amount. null: flat or exact, leave it alone. */
const BENT = { kidportrait: null, chalkwall: null, bowl: null, groove: null, crack: null, chart: null, floorblocks: null, littlebed: null, paleframe: null, calendar: null, starsong: null, boats: null, chalkbox: null, poster: null, tallywall: null, drawnmap: null, keepout: null, stringlights: null, bowlstack: null, comics: null, nest: null,
  dollhouse: { taper: 0.07, lean: 0.045, twist: 2.5, wob: 0.006, fixed: true }, rockinghorse: { fixed: true, taper: 0.1 }, windtoy: { fixed: true, taper: 0.06, lean: 0.03 }, musicbox: { fixed: true, taper: 0.16 }, rocker: { taper: 0.3, lean: 0.04 }, crib: { taper: 0.26, lean: 0.07, twist: 6 }, wardrobe: { taper: 0.2, lean: 0.045, twist: 3 }, toyshelf: { taper: 0.2, lean: 0.07 }, chest: { taper: 0.22, lean: 0.03 }, eyejar: { taper: 0.22 }, wigform: { fixed: true, lean: 0.04 }, milkcrate: { taper: 0.08, lean: 0.03 }, backpack: { taper: 0.05 }, bike: { taper: 0, lean: 0.03 } };
const all = { ...shared, ...hall, ...nursery, ...dollhouse, ...pip, ...den };
export default Object.fromEntries(Object.entries(all).map(([k, f]) => [k, BENT[k] === null ? f : P => crook(P, BENT[P.type] || {}, f)]));
