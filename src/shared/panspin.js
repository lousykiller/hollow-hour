// A pan somebody has trodden on: it stands up on its rim, rolls round and round, lower and faster, and stops all at once. The picture (render/cine/stage/kitchen.js) and the sound (audio/sfx_cine.js) both read this, so every clack is the rim you see coming down.
export const PAN = { dur: 5.2, r: 0.17, up: 0.5 }; // seconds, metres, how far it stands up at first (radians)
const SLOW = 8.5, P = 0.45, left = t => Math.max(0, 1 - t / PAN.dur);
/** How far it leans t seconds after the foot, and which way: both 0 again once it lies still. */
export const panAt = t => t <= 0 || t >= PAN.dur ? { lean: 0, dir: 0 } : { lean: PAN.up * left(t) ** 0.6 * Math.min(1, t / 0.16) ** 2, dir: SLOW * PAN.dur / P * (1 - left(t) ** P) };
/** When the rim comes down: twice a turn. */
export const panHits = () => { const all = SLOW * PAN.dur / P, out = []; for (let a = Math.PI; a < all; a += Math.PI) out.push(PAN.dur * (1 - (1 - a / all) ** (1 / P))); return out; };
/** Who is hungry: Dex if Dex is playing, or else Milo. Alone, whoever you are. Who treads on the pan: the last one in who is not hungry, if there is anybody else. */
export function parts(chars) { const n = chars.length, hungry = Math.max(0, ['dex', 'milo'].map(k => chars.indexOf(k)).find(i => i >= 0) ?? 0); return { hungry, clumsy: n < 2 ? 0 : hungry === n - 1 ? n - 2 : n - 1 }; }
