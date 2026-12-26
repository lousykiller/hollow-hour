// The house material table. Every solid surface in the house is one shader reading one texture array; a vertex says which row of this table it is.
//          texture layer, roughness x, metalness, sheen, { snow, rim, vary, calm: 0..1 fewer ink lines, both: seen from both sides, gloss: slightly see-through floor }
export const DEF = {
  oak: ['oak', 0.9, 0, 0.35], oakGloss: ['oak', 0.55, 0, 0.6, { gloss: 1 }], panel: ['panel', 0.9, 0, 0.25],
  damaskOx: ['damaskOx', 1, 0, 0.1], damaskGreen: ['damaskGreen', 1, 0, 0.1], damaskBlue: ['damaskBlue', 1, 0, 0.1], stars: ['stars', 1, 0, 0.08],
  plaster: ['plaster', 1, 0, 0.05, { calm: 0.55 }], marble: ['marble', 0.8, 0, 0.55, { gloss: 1 }], stone: ['plaster', 1, 0, 0.1, { calm: 0.35 }], tile: ['tile', 1, 0, 0.45],
  flag: ['flag', 1, 0, 0.2], brick: ['brick', 1, 0, 0.05], carpet: ['carpet', 1, 0, 0.02], runner: ['runner', 1, 0, 0.02],
  brass: ['brass', 1, 0.55, 0.6], copper: ['copper', 1, 0.55, 0.5], velvet: ['velvet', 1, 0, 0, { rim: 0.12, both: 1 }], linen: ['linen', 1, 0, 0.05],
  parchment: ['parchment', 1, 0, 0.05], porcelain: ['porcelain', 0.7, 0, 0.5], snow: ['snow', 1, 0, 0.3, { vary: 0 }], soot: ['soot', 1, 0, 0.02],
  roof: ['flag', 1, 0, 0.1, { snow: 0.85 }], bark: ['panel', 1, 0, 0.05, { snow: 0.9, rim: 0.12 }], snowstone: ['brick', 1, 0, 0.05, { snow: 0.9 }],
  // furniture and props. Tint them with vertex colours; lacquer, leather, linen and velvet are pale, so the colour you give is the colour you get.
  wood: ['timber', 0.75, 0, 0.4], lacquer: ['porcelain', 1, 0, 0.6], leather: ['leather', 0.8, 0, 0.4], iron: ['iron', 0.9, 0.35, 0.35], leaf: ['leaf', 1, 0, 0.08, { rim: 0.08 }], snowleaf: ['leaf', 1, 0, 0.1, { snow: 0.8, rim: 0.12 }],
  wicker: ['wicker', 1, 0, 0.1], bone: ['porcelain', 1, 0, 0.2],
};
export const MATS = Object.keys(DEF), MAT_ID = Object.fromEntries(MATS.map((m, i) => [m, i]));
const GLOW = { glowB: 0, glowE: 1, glowA: 2, glowW: 3, glowN: 4 };
/** Which draw a material belongs to, and its number inside that draw. */
export const groupOf = m => m in DEF ? (DEF[m][4]?.gloss ? 'gloss' : 'solid') : m in GLOW ? 'glow' : m;
export const idOf = m => MAT_ID[m] ?? GLOW[m] ?? 0;
export const bothSides = m => !!DEF[m]?.[4]?.both;
export const UNLIT = new Set(['glow', 'window', 'shaft', 'mirror', 'glowPaint', 'fineGlow']);
