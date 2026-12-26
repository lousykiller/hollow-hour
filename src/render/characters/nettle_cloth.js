// NANNY NETTLE, DRESSED FROM HER PICTURES. Four painted views of her were laid back onto this very body (tools/paint/nettle.py): ink-blue wool, starched linen, old china, painted hair.
// Her face, her glass eyes and the linen of her cap are one more picture, with every mark where nettle.js had already put it, so the two halves still part along the same crack.
// No pictures (old phone, no network): nettle.js draws her in code instead.
import * as THREE from 'three';
import { hookMaterial } from './core.js';
import { image } from './kids/real.js';
import BOX from './nettle_sheet.json';

const PIC = {}; let all = null;
/** all three pictures, or none at all: decided once, before anybody has met her */
export const loadNettle = ({ small = false, none = false, wait = 25000 } = {}) => (all ||= none ? Promise.resolve(false) : Promise.race([Promise.all([image('nettle-sheet.webp', 1, small ? 512 : 1024), image('nettle-folds.webp', 0, small ? 256 : 512), image('nettle-face.webp', 1, small ? 1024 : 1568)]), new Promise((_, no) => setTimeout(() => no(new Error('too slow')), wait))])
  .then(([map, nor, face]) => { Object.assign(PIC, { map, nor, face }); return true; }, e => { console.warn('nettle: drawn in code tonight,', e?.message); return false; }));
export const nettlePics = () => globalThis.BAKE || (PIC.map && !globalThis.OLDNETTLE) ? PIC : null; // OLDNETTLE: the viewers' side by side. BAKE: tools/paint wants the body before there is a picture
export const nettleMaterial = o => hookMaterial(new THREE.MeshStandardMaterial({ map: PIC.map || null, normalMap: PIC.nor || null, normalScale: new THREE.Vector2(0.8, 0.8), vertexColors: true, metalness: 0, side: THREE.DoubleSide }), { real: 1, suck: true, ...o });

const tri = x => { x = Math.abs(x) % 2; return x > 1 ? 2 - x : x; }, span = U => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < U.count; i++) { a = Math.min(a, U.getX(i)); b = Math.max(b, U.getX(i)); c = Math.min(c, U.getY(i)); d = Math.max(d, U.getY(i)); } return [a, b - a || 1, c, d - c || 1]; };
/** the scissors for a sheet with named places (1024 x 1024) */
export const cutter = BOX => {
  const put = (U, i, [x, y, w, h], u, v) => U.setXY(i, (x + 1.5 + u * (w - 3)) / 1024, (y + 1.5 + v * (h - 3)) / 1024);
  return {
    /** a part that has a place of its own on the sheet. mirror: the same place, seen from the other side of her */
    chart(g, n, mirror = false) { const U = g.attributes.uv, [a, w, c, h] = span(U); for (let i = 0; i < U.count; i++) { const u = (U.getX(i) - a) / w; put(U, i, BOX[n], mirror ? 1 - u : u, (U.getY(i) - c) / h); } return g; },
    /** a part cut from a length of stuff: ru, rv times there and back over the swatch */
    stuff(g, n, ru = 1, rv = 1, v0 = 0) { const U = g.attributes.uv, [a, w, c, h] = span(U); for (let i = 0; i < U.count; i++) put(U, i, BOX[n], tri((U.getX(i) - a) / w * 2 * ru), tri(v0 + (U.getY(i) - c) / h * rv)); return g; },
    /** a part that lies where fn(x, y, z, u, v) says, 0..1 across its place */
    lay(g, n, fn) { const U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < U.count; i++) { const [u, v] = fn(P.getX(i), P.getY(i), P.getZ(i), U.getX(i), U.getY(i)); put(U, i, BOX[n], Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v))); } return g; },
  };
};
export const { chart, stuff } = cutter(BOX);
