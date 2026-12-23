// Public API for every character in The Hollow Hour.
import { createHuman, LOOKS } from './humans.js';
import { ENEMIES } from './enemies.js';
import { createBiscuit } from './biscuit.js';
import { PETS } from './pets.js';
import { KEEPER_KINDS } from './keeper.js';
import { THORNE_KINDS } from './thorne.js';
import { EXTRA_KINDS } from './extras.js';
import { HOST_KINDS } from './host.js';

const FOES = { ...ENEMIES, ...KEEPER_KINDS, ...THORNE_KINDS, ...EXTRA_KINDS, ...HOST_KINDS };

export { hookMaterial, bodyMaterial, countTris, atlas } from './core.js';
export { EXPRESSIONS } from './face.js';

export const HUMANS = Object.keys(LOOKS);

export function createCharacter(kind, opts = {}) {
  if (LOOKS[kind]) return createHuman(kind, opts);
  if (FOES[kind]) return FOES[kind](opts);
  if (kind === 'biscuit') return createBiscuit(opts);
  if (PETS[kind]) return PETS[kind](opts);
  throw new Error('unknown character ' + kind);
}
export { createWillow, createRoadie } from './pets.js';
export { ghostly, createBriarWrap } from './extras.js';
export { HATS, hatGeometry } from './hats.js';
export { createCleaver, createWaltzers } from './enemies.js';
export { createActors } from './actors.js';
