// MR. SUET, DRESSED FROM HIS PICTURES. Four painted views of him were laid back onto this very body, standing the way they stand (tools/paint/), and unrolled into one sheet:
// sackcloth, scorched leather, beaten copper, knitted stockings. The skeleton, the oven and everything that burns stay in suet.js, so nothing he does has to change.
// No pictures (old phone, no network): suet.js draws him in code instead.
import * as THREE from 'three';
import { hookMaterial } from './core.js';
import { image } from './kids/real.js';
import BOX from './suet_sheet.json';

const PIC = {}; let all = null;
/** all three pictures, or none at all: decided once, before anybody has met him */
export const loadSuet = ({ small = false, none = false, wait = 25000 } = {}) => (all ||= none ? Promise.resolve(false) : Promise.race([Promise.all([image('suet-sheet.webp', 1, small ? 512 : 1024), image('suet-folds.webp', 0, small ? 256 : 512), image('suet-close.webp', 1, small ? 512 : 1024)]), new Promise((_, no) => setTimeout(() => no(new Error('too slow')), wait))])
  .then(([map, nor, close]) => { Object.assign(PIC, { map, nor, close }); return true; }, e => { console.warn('suet: drawn in code tonight,', e?.message); return false; }));
export const suetPics = () => globalThis.BAKE || (PIC.map && !globalThis.OLDSUET) ? PIC : null; // OLDSUET: the viewers' side by side. BAKE: tools/paint wants the body before there is a picture
export const suetMaterial = o => hookMaterial(new THREE.MeshStandardMaterial({ map: PIC.map || null, normalMap: PIC.nor || null, normalScale: new THREE.Vector2(0.9, 0.9), vertexColors: true, metalness: 0, side: THREE.DoubleSide }), { real: 1, lined: 1, shine: 1, flow: true, wave: 0.02, ...o });

/** where a point lies on suet-close.webp, for his jump scares. u and v count lengths of stuff, there and back */
const CLOSE = { copper: [0, 0, 1024, 512], sack: [0, 512, 512, 512], leather: [512, 512, 512, 512] };
export const onClose = (n, u, v) => { const [x, y, w, h] = CLOSE[n]; return [(x + 3 + tri(u) * (w - 6)) / 1024, (y + 3 + tri(v) * (h - 6)) / 1024]; };
const tri = x => { x = Math.abs(x) % 2; return x > 1 ? 2 - x : x; }, put = (U, i, [x, y, w, h], u, v) => U.setXY(i, (x + 1.5 + u * (w - 3)) / 1024, (y + 1.5 + v * (h - 3)) / 1024);
const span = U => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < U.count; i++) { a = Math.min(a, U.getX(i)); b = Math.max(b, U.getX(i)); c = Math.min(c, U.getY(i)); d = Math.max(d, U.getY(i)); } return [a, b - a || 1, c, d - c || 1]; };
/** a part that has a place of its own on the sheet. mirror: the same place, seen from the other side of him */
export function chart(g, n, mirror = false) { const U = g.attributes.uv, [a, w, c, h] = span(U); for (let i = 0; i < U.count; i++) { const u = (U.getX(i) - a) / w; put(U, i, BOX[n], mirror ? 1 - u : u, (U.getY(i) - c) / h); } return g; }
/** a part cut from a length of stuff: ru, rv times there and back over the swatch */
export function stuff(g, n, ru = 1, rv = 1, v0 = 0) { const U = g.attributes.uv, [a, w, c, h] = span(U); for (let i = 0; i < U.count; i++) put(U, i, BOX[n], tri((U.getX(i) - a) / w * 2 * ru), tri(v0 + (U.getY(i) - c) / h * rv)); return g; }
/** a part that says for itself where every point sits: fn(x, y, z) gives u, v */
export function flat(g, n, fn) { const U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < U.count; i++) { const [u, v] = fn(P.getX(i), P.getY(i), P.getZ(i)); put(U, i, BOX[n], Math.max(0, Math.min(1, u)), Math.max(0, Math.min(1, v))); } return g; }
