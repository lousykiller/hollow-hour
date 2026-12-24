// Whose rooms are whose. Once a resident is at rest their rooms are warm and safe for the rest of the night:
// the lights show it (render/world/dark/sight.js) and no hunt starts there (sim/foes). One list, so the warm look never lies.
export const WINGS = { suet: ['kitchen', 'dining'], nettle: ['nursery', 'piproom'], thorne: ['glasshouse', 'maze'], latch: ['ballroom', 'gallery'] };
/** The resident whose rest makes this room safe, or null. Pip's room warms only once Wren is home: the run with her starts in it. */
export const freed = (state, room) => { for (const who in WINGS) if (WINGS[who].includes(room)) return state?.flags?.[who + '_rest'] && (room !== 'piproom' || state.flags.carry_done) ? who : null; return null; };
