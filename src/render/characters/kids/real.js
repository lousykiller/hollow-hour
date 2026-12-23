// The four as real people. Sculpted, dressed and baked in Blender (tools/kids), one small file each in public/models, fetched while the menu is up.
// Until a file is here, or if it never comes, index.js uses the kids that are built in code. Skeleton names and rest pose are the same for both,
// so everything they do (acting.js, catches, scenes) works on either. Real kids in a puppet house: they are the only ones who walked in from outside.
import * as THREE from 'three';
import { clamp, hookMaterial } from '../core.js';

export const SCULPTED = ['milo', 'sage', 'dex', 'ivy']; // who has a file in public/models
const GOT = {}, WAIT = {}, TEX = {}; let strands = null;
const base = () => globalThis.HH_MODELS || 'models/', v = () => (typeof __BUILD__ === 'undefined' ? '' : '?v=' + __BUILD__);
const image = (name, srgb) => (TEX[name] ||= fetch(base() + name + v()).then(r => { if (!r.ok) throw new Error(name); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }));
/** starts the download once; resolves true when this kid can be built from the file */
export const loadKid = kind => (WAIT[kind] ||= !SCULPTED.includes(kind) ? Promise.resolve(false) : Promise.all([fetch(base() + kind + '.kid' + v()).then(r => { if (!r.ok) throw new Error(kind); return r.arrayBuffer(); }), image(kind + '-skin.webp', 1), image(kind + '-cloth.webp', 1), image(kind + '-clothn.webp', 0), image('strands.webp', 1)])
  .then(([buf, skin, cloth, clothn, hair]) => { strands = hair; GOT[kind] = { ...parse(buf), tex: { skin, cloth, clothn } }; return true; }).catch(e => { console.warn('kid', kind, e?.message); return false; }));
export const realKid = kind => GOT[kind];

function parse(buf) {
  const n = new DataView(buf).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), o = 8 + n, geo = {};
  const take = (T, [at, len]) => new T(buf.slice(o + at, o + at + len * T.BYTES_PER_ELEMENT));
  for (const [name, m] of Object.entries(H.meshes)) {
    const g = new THREE.BufferGeometry(), q = take(Uint16Array, m.pos), P = new Float32Array(m.n * 3); for (let i = 0; i < q.length; i++) { const a = i % 3; P[i] = m.lo[a] + q[i] / 65535 * (m.hi[a] - m.lo[a]); }
    const at = (k, a, s, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm)), I = take(Uint16Array, m.idx);
    at('position', P, 3); at('normal', take(Int8Array, m.nor), 4, true); g.attributes.normal.itemSize = 4; at('uv', take(Uint16Array, m.uv), 2, true); at('skinIndex', take(Uint8Array, m.si), 4); at('skinWeight', take(Uint8Array, m.sw), 4, true); at('color', take(Uint8Array, m.col), 4, true); at('aSurf', take(Uint8Array, m.surf), 4, true); g.setIndex(new THREE.BufferAttribute(I, 1));
    if (m.morph) { // a smile has to change the shading as well as the shape
      const names = Object.keys(m.morph), N0 = shade(P, I), mp = [], mn = []; for (const k of names) { const [ix, d, mx] = m.morph[k], i = take(Uint16Array, ix), D = take(Int16Array, d), A = new Float32Array(m.n * 3), M = P.slice(); for (let j = 0; j < i.length; j++) for (let a = 0; a < 3; a++) { const x = D[j * 3 + a] / 32767 * mx; A[i[j] * 3 + a] = x; M[i[j] * 3 + a] += x; } mp.push(new THREE.BufferAttribute(A, 3)); if (name === 'skin') { const N = shade(M, I); for (let j = 0; j < N.length; j++) N[j] -= N0[j]; mn.push(new THREE.BufferAttribute(N, 3)); } }
      g.morphAttributes.position = mp; if (mn.length) g.morphAttributes.normal = mn; g.morphTargetsRelative = true; g.userData.names = names;
    }
    if (m.lod) { // lighter copies are other triangles over the same points, in the same buffer: no second copy of the faces' muscles. Which range is drawn is chosen per person, see actors.js level()
      const L = [I, ...m.lod.map(l => take(Uint16Array, l))], all = new Uint16Array(L.reduce((a, l) => a + l.length, 0)), R = []; let q = 0; for (const l of L) { all.set(l, q); R.push([q, l.length]); q += l.length; } g.setIndex(new THREE.BufferAttribute(all, 1)); g.userData.ranges = R; g.userData.tail = R[2]; g.setDrawRange(...R[0]);
    }
    g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6; geo[name] = g;
  }
  return { H, geo };
}
function shade(P, I) { // smooth normals, welded where the picture is cut
  const n = P.length / 3, key = new Map(), id = new Uint32Array(n), S = []; for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 2e4) + ',' + Math.round(P[i * 3 + 1] * 2e4) + ',' + Math.round(P[i * 3 + 2] * 2e4); let j = key.get(k); if (j === undefined) { key.set(k, j = S.length / 3); S.push(0, 0, 0); } id[i] = j; }
  for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [I[t], I[t + 1], I[t + 2]]) { const j = id[i] * 3; S[j] += x; S[j + 1] += y; S[j + 2] += z; } }
  const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const j = id[i] * 3, l = Math.hypot(S[j], S[j + 1], S[j + 2]) || 1; N[i * 3] = S[j] / l; N[i * 3 + 1] = S[j + 1] / l; N[i * 3 + 2] = S[j + 2] / l; } return N;
}

const ORDER = { hips: 'YXZ', head: 'YXZ', eyeL: 'YXZ', eyeR: 'YXZ' }, UP = { hips: 'root', spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', hairA: 'head', hairB: 'hairA', sh: 'chest', el: 'sh', ha: 'el', fi: 'ha', fj: 'fi', tm: 'ha', th: 'hips', kn: 'th', ft: 'kn', eye: 'head' };
/** the skeleton as rows for Rig and Builder: [name, parent, x, y, z, order]; joints are where they hang when he stands still */
export function realDefs(R, kind, g = 1) {
  const D = R.H.bones.map(([n, p]) => { const s = /[LR]$/.test(n) ? n.slice(-1) : '', b = s ? n.slice(0, -1) : n; return [n, n === 'root' ? null : UP[b] + (s && !['hips', 'chest', 'head'].includes(UP[b]) ? s : ''), ...p, ORDER[n] || (['sh', 'el', 'ha', 'th'].includes(b) ? 'ZXY' : undefined)]; });
  const h = R.H.bones.find(b => b[0] === 'haR')[1]; D.push(['torch', 'haR', h[0] - 0.036 * g, h[1] - 0.078 * g, h[2] - 0.004]);
  if (kind === 'milo') D.push(['phonesNeck', 'chest', 0, R.H.marks.neckY, 0], ['phonesEars', 'head', 0, R.H.marks.ear[1], 0]); if (kind === 'sage') D.push(['specs', 'head', 0, R.H.marks.eye[1], R.H.marks.eye[2] - 0.026]); return D;
}
/** measurements the acting code asks for */
export function realM(R) { const p = {}; for (const [n, q] of R.H.bones) p[n] = q; return { hip: p.hips[1], hipX: p.thR[0], knee: p.knR[1], ank: p.ftR[1], spine: p.spine[1], chest: p.chest[1], neck: p.neck[1], head: p.head[1], hc: R.H.marks.eye[1], shX: p.shR[0], shY: p.shR[1], elX: p.elR[0], elY: p.elR[1], haX: p.haR[0], haY: p.haR[1], haZ: p.haR[2], hand: 1, foot: 1, height: R.H.marks.height }; }

/** skin, clothes and hair on a rig made from realDefs */
export function realBody(R, rig, { rim }) {
  const inv = R.H.bones.map(([, , p, r]) => new THREE.Matrix4().set(r[0], r[1], r[2], p[0], r[3], r[4], r[5], p[1], r[6], r[7], r[8], p[2], 0, 0, 0, 1).invert()), bones = rig.bones.slice(0, inv.length), sk = new THREE.Skeleton(bones, inv);
  const o = { real: 1, rim, rimAmt: 0.5 }, std = (p, h) => hookMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...p }), { ...o, ...h });
  const mats = { skin: std({ map: R.tex.skin }, { softSkin: 1 }), cloth: std({ map: R.tex.cloth, normalMap: R.tex.clothn, side: THREE.DoubleSide }, { lined: 1 }), hair: std({ map: strands, alphaTest: 0.32, side: THREE.DoubleSide, color: new THREE.Color(2.1, 2.1, 2.1) }, { hair: 1 }) };
  const meshes = {}; for (const [k, g] of Object.entries(R.geo)) { const m = new THREE.SkinnedMesh(g, mats[k]); m.bind(sk, new THREE.Matrix4()); m.boundingSphere = g.boundingSphere.clone(); m.castShadow = true; if (g.morphAttributes.position) { m.morphTargetInfluences = g.userData.names.map(() => 0); m.userData.at = Object.fromEntries(g.userData.names.map((n, i) => [n, i])); } if (g.userData.ranges) m.onBeforeRender = () => g.setDrawRange(...g.userData.ranges[m.userData.lvl || 0]); meshes[k] = m; }
  return { mats, meshes };
}

// What a face does, in muscles. 0 to 1. l and r are his own left and right.
const FACE = {
  neutral: { smileL: 0.1, smileR: 0.1 }, smile: { smileL: 0.75, smileR: 0.75, squint: 0.35, upper: 0.25, browIn: 0.1, browUpL: 0.15, browUpR: 0.15 },
  scared: { wide: 1.1, browIn: 1.5, browUpL: 0.7, browUpR: 0.7, stretch: 0.55, jaw: 0.16, lower: 0.35 }, scream: { wide: 1.2, browIn: 1.3, browUpL: 0.9, browUpR: 0.9, stretch: 0.5, upper: 0.5, lower: 0.6, sneer: 0.3 },
  talk: { smileL: 0.1, smileR: 0.1, browUpL: 0.1, browUpR: 0.1 }, asleep: { jaw: 0.07 }, grit: { browDown: 0.85, squint: 0.55, sneer: 0.6, upper: 0.6, lower: 0.75, stretch: 0.45, jaw: 0.03 },
  sad: { browIn: 0.9, frown: 0.65, press: 0.2, squint: 0.15 }, tired: { browIn: 0.25, frown: 0.2 }, sing: { browIn: 0.35, funnel: 0.5, jaw: 0.2 }, smug: { smileR: 0.7, smileL: 0.12, browUpL: 0.7, browDown: 0.15, squint: 0.25 },
};
const OWN = {
  dex: { neutral: { smileR: 0.3, smileL: 0.08, browUpL: 0.18, browDown: 0.12 }, smile: { smileL: 0.7, smileR: 1, browUpL: 0.5 }, scared: { ...FACE.scared, sneer: 0.25, lower: 0.6 } },
  milo: { neutral: { smileL: 0.22, smileR: 0.12, browIn: 0.35 }, scared: { ...FACE.scared, smileL: 0.55, smileR: 0.45, stretch: 0.7, upper: 0.35 } }, // the laugh he can't stop
  sage: { neutral: { press: 0.12, browUpR: 0.12 }, scared: { ...FACE.scared, press: 0.35, jaw: 0.05, stretch: 0.3 } },
  ivy: { neutral: { browIn: 0.75, frown: 0.06 }, talk: { browIn: 0.7 }, tired: { browIn: 0.8, frown: 0.2 }, smile: { smileL: 0.5, smileR: 0.6, browIn: 0.7, squint: 0.2 }, scared: { ...FACE.scared, jaw: 0.08, lower: 0.15, stretch: 0.2, browIn: 1.7 } },
};
export class RealFace {
  constructor(kind, meshes) { this.set = Object.fromEntries(Object.keys(FACE).map(k => [k, OWN[kind]?.[k] || FACE[k]])); this.m = [meshes.skin, meshes.hair]; this.w = {}; for (const k in meshes.skin.userData.at) this.w[k] = 0; }
  /** e = expression, lid = 0 open to 1 shut, open = how far the voice opens the mouth, ey = looking up or down */
  update(d, e, lid, open, ey, t) {
    const E = this.set[e] || this.set.neutral, W = this.w, fear = e === 'scared' || e === 'scream', q = 1 - Math.exp(-d * (fear ? 20 : 11));
    for (const k in W) { let x = E[k] || 0; if (k === 'jaw') x = Math.max(x, e === 'scream' ? 0.55 + 0.4 * open : open * 0.42); else if (k === 'funnel') x += open * 0.28 * (0.5 + 0.5 * Math.sin(t * 9.7)); else if (k === 'upper' || k === 'lower') x += open * 0.16; if (k === 'blinkL' || k === 'blinkR') { W[k] = clamp(lid + Math.max(0, -ey) * 0.18, 0, 1); continue; } if (k === 'wide') x *= 1 - clamp(lid * 2, 0, 1); W[k] += (x - W[k]) * (k === 'jaw' ? 1 - Math.exp(-d * 26) : q); }
    for (const m of this.m) for (const k in m.userData.at) m.morphTargetInfluences[m.userData.at[k]] = W[k];
  }
}
