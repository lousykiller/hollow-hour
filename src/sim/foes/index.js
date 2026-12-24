// Everything that hunts, in the order it thinks. See docs/FOES.md for the fields these publish.
import chase from './chase.js'; import hush from './hush.js'; import suet from './suet.js'; import nettle from './nettle.js';
import latch from './latch.js'; import thorne from './thorne.js'; import keeper from './keeper.js'; import scares from './scares.js'; import habits from './habits.js'; import understudy from './understudy.js'; import director from './director.js'; import visit from './visit.js';
import guests from './guests.js'; import longhand from './longhand.js'; import omens from './omens.js'; import sheet from './sheet.js'; import entrances from './entrances.js'; import hit from './hit.js'; import { stepLines, size } from './util.js';
// n0: the fewest who have been in this chase or fight. A friend who drops in halfway does not take away the help you had.
const clock = { id: 'foeclock', step(api, dt) { for (const C of [api.state.chase, api.state.boss]) if (C) C.n0 = Math.min(C.n0 ?? 4, size(api.state)); for (const f of Object.values(api.state.foes)) { f.modeT = Math.round((f.modeT + dt) * 1000) / 1000; if (f.ear && f._e && f._e.on < api.t - 0.3) { f.ear = null; f._e = null; } } stepLines(api); } };
// settings.nofoes: an empty house, for testing puzzles on their own.
export const FOES = [clock, chase, hush, suet, nettle, latch, thorne, keeper, scares, habits, understudy, director, visit, entrances, guests, longhand, omens, sheet, hit].map(m => ({ ...m, step(api, dt) { if (!api.state.settings.nofoes) return m.step.call(this, api, dt); } }));
