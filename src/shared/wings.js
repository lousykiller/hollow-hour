// Rooms that belong to somebody. Once their resident is put to rest these rooms are warm and safe for the rest of the night: the lamps are kind (render/world/dark/sight.js), no hunt starts there
// and she stops at the edge of them (sim/foes/hush.js). Only a written chase that began somewhere else may still run through (c3, with Wren).
// The cellar stays cold because One More is down there; the west hall and the back stairs because two chases run along them. Pip's room is Pip's: it warms when Wren is home.
export const WINGS = { suet: ['kitchen', 'dining'], nettle: ['nursery', 'piproom'], thorne: ['glasshouse', 'maze'], latch: ['ballroom', 'gallery'] };
/** Who this room was won back from ('suet', 'nettle', 'thorne', 'latch'), or null while it is still frightening. */
export const freed = (state, room) => { for (const who in WINGS) if (WINGS[who].includes(room)) return state?.flags?.[who + '_rest'] && (room !== 'piproom' || state.flags.carry_done) ? who : null; return null; };
