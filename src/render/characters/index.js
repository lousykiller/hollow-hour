// Public API for every character in The Hollow Hour.
import { createHuman, LOOKS } from './humans.js';
import { ENEMIES } from './enemies.js';
import { PETS } from './pets.js';
import { KEEPER_KINDS } from './keeper.js';
import { THORNE_KINDS } from './thorne.js';
import { EXTRA_KINDS } from './extras.js';
import { HOST_KINDS } from './host.js';
import { GUEST_KINDS } from './guests.js';
import { LONGARM_KINDS } from './longarm.js'; import { SHEET_KINDS } from './sheet.js';

import { ONEMORE_KINDS } from './onemore.js';
const FOES = { ...ENEMIES, ...KEEPER_KINDS, ...THORNE_KINDS, ...EXTRA_KINDS, ...GUEST_KINDS, ...LONGARM_KINDS, ...SHEET_KINDS, ...HOST_KINDS, ...ONEMORE_KINDS };

export { hookMaterial, bodyMaterial, countTris, atlas } from './core.js';
export { EXPRESSIONS } from './face.js';

export const HUMANS = Object.keys(LOOKS);
const FOUR = new Set(['milo', 'sage', 'dex', 'ivy']);

export function createCharacter(kind, opts = {}) {
  if (LOOKS[kind]) {
    const c = createHuman(kind, opts);
    // Your own body melts away when the camera comes close (fadeMe in actors.js). A material that starts to fade is a new shader, five of them for one friend, and the
    // phone built those on the first frame of play. So the four can fade from the start, and there is only one set for the scenes and the game.
    if (FOUR.has(kind)) for (const m of c.materials) if (!m.transparent) { m.userData.solid = 1; m.transparent = true; m.forceSinglePass = true; }
    return c;
  }
  if (FOES[kind]) return FOES[kind](opts);
  if (PETS[kind]) return PETS[kind](opts);
  throw new Error('unknown character ' + kind);
}
export { createWillow, createRoadie } from './pets.js';
export { ghostly, createBriarWrap } from './extras.js';
export { HATS, hatGeometry } from './hats.js';
export { createCleaver, createWaltzers } from './enemies.js';
export { createActors } from './actors.js';
