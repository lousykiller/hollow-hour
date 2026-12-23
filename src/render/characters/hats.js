// Silly headgear. attachHats(character, headBone, headCentreY, scale) adds character.setHat(name|null).
import * as THREE from 'three';
import { TILE, Builder, loft, blob, torus, tube, surface, bodyMaterial, cached, seeded } from './core.js';

const BONE = [['hat', null, 0, 0, 0]];
const TAU = Math.PI * 2;
// geometry is centred on the head centre (head radius about 0.26)
const MAKE = {
  stockpot(b) {
    const copper = { color: '#c06a3c', tile: 'brushed', metal: 0.85, rough: 0.3 };
    b.add(loft([{ y: 0.075, rx: 0.318 }, { y: 0.1, rx: 0.3 }, { y: 0.34, rx: 0.302 }, { y: 0.4, rx: 0.27 }, { y: 0.415, rx: 0.12 }], { seg: 30, capA: false }), { ...copper, p: [0, 0, 0.02] });
    b.add(torus(0.316, 0.017, 34, 6), { ...copper, color: '#d88a52', p: [0, 0.078, 0.02], r: [Math.PI / 2, 0, 0] });
    for (const k of [-1, 1]) { b.add(torus(0.075, 0.018, 14, 6, Math.PI), { ...copper, color: '#8a5030', p: [k * 0.3, 0.25, 0.02], r: [Math.PI / 2, 0, -k * Math.PI / 2] }); for (const d of [-1, 1]) b.add(blob(0.018, 0.018, 0.018, { w: 8, h: 6 }), { ...copper, color: '#e8c070', p: [k * 0.302, 0.25, 0.02 + d * 0.075] }); }
  },
  colander(b) {
    const steel = { color: '#b9c2cc', tile: 'brushed', metal: 0.9, rough: 0.28 };
    b.add(surface(30, 8, (u, v) => { const a = u * TAU, e = v * Math.PI / 2; return [Math.sin(a) * 0.315 * Math.cos(e), 0.08 + 0.3 * Math.sin(e), Math.cos(a) * 0.315 * Math.cos(e)]; }), { ...steel });
    b.add(torus(0.32, 0.018, 34, 6), { ...steel, p: [0, 0.08, 0], r: [Math.PI / 2, 0, 0] });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 12 - j * 3; i++) { const a = i / (12 - j * 3) * TAU + j * 0.3, e = 0.3 + j * 0.34; b.add(blob(0.02, 0.02, 0.008, { w: 8, h: 4 }), { color: '#14161c', p: [Math.sin(a) * 0.314 * Math.cos(e), 0.08 + 0.3 * Math.sin(e), Math.cos(a) * 0.314 * Math.cos(e)], r: [-e, a, 0] }); }
    for (const k of [-1, 1]) b.add(torus(0.065, 0.014, 14, 5, Math.PI), { ...steel, p: [k * 0.318, 0.1, 0], r: [0, 0, -k * Math.PI / 2] });
  },
  lampshade(b) {
    b.add(loft([{ y: -0.02, rx: 0.4 }, { y: 0.2, rx: 0.31 }, { y: 0.44, rx: 0.21 }], { seg: 28, capA: false, capB: false, fold: (a) => 1 + 0.03 * Math.abs(Math.sin(a * 10)) }), { color: '#e8b866', tile: 'weave', emit: 0.18 });
    for (const [y, r] of [[-0.015, 0.405], [0.44, 0.212]]) b.add(torus(r, 0.018, 34, 6), { color: '#8a2f3c', tile: 'rib', p: [0, y, 0], r: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; b.add(tube([[Math.sin(a) * 0.405, -0.025, Math.cos(a) * 0.405], [Math.sin(a) * 0.412, -0.1, Math.cos(a) * 0.412]], [0.012, 0.015, 0.002], { seg: 2, sides: 4 }), { color: '#f0d080' }); }
    b.add(blob(0.03, 0.045, 0.03, { w: 10, h: 8 }), { color: '#c99a3c', metal: 0.9, rough: 0.25, p: [0, 0.47, 0] });
  },
  wig(b) {
    const R = seeded(5), white = { color: '#e9e6f0', tile: 'wool', rough: 0.9 };
    const curl = (x, y, z, r) => b.add(blob(r, r, r, { w: 10, h: 7, deform: (p, u, v) => { const n = 1 + 0.14 * Math.sin(u * TAU * 4 + v * 16); return [p[0] * n, p[1] * n, p[2] * n]; } }), { ...white, p: [x, y, z] });
    for (let i = 0; i < 26; i++) { const t = i / 26, a = i * 2.399, e = 0.25 + Math.sqrt(t) * 1.25; const x = Math.sin(a) * Math.cos(e) * 0.27, z = Math.cos(a) * Math.cos(e) * 0.27; if (z < -0.2 && e < 0.75) continue; curl(x, 0.02 + Math.sin(e) * 0.29 + R() * 0.02, z + 0.015, 0.08 + R() * 0.02); }
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) curl(k * (0.29 + (i % 2) * 0.02), 0.05 - i * 0.085, 0.04, 0.072 - i * 0.004);
    for (let i = 0; i < 6; i++) curl((i % 2 - 0.5) * 0.08, 0.3 + i * 0.035, 0.03 - i * 0.012, 0.11 - i * 0.008);
    for (const k of [-1, 1]) b.add(blob(0.07, 0.04, 0.025, { w: 10, h: 8, deform: (p) => [p[0], p[1] * (0.3 + Math.abs(p[0]) / 0.07), p[2]] }), { color: '#c8404a', p: [0.12 + k * 0.055, 0.38, -0.14], r: [0, 0, k * 0.3] });
  },
};
export const HATS = Object.keys(MAKE);

export function hatGeometry(name) { return cached('hat:' + name, () => { const b = new Builder(BONE); MAKE[name](b); return b.build(); }); }

export function attachHats(c, headBone, cy, scale = 1, wig = 1) {
  let mesh = null, mat = null;
  c.hat = null;
  c.setHat = (name) => {
    name = MAKE[name] ? name : null;
    if (name === c.hat) return;
    c.hat = name;
    if (mesh) { mesh.removeFromParent(); mesh = null; }
    if (!name) return;
    if (!mat) { mat = c.use(bodyMaterial({ side: THREE.DoubleSide })); }
    mesh = new THREE.Mesh(hatGeometry(name), mat); mesh.castShadow = true;
    mesh.position.y = cy + (name === 'lampshade' ? 0.04 : name === 'wig' ? 0 : 0.035); mesh.scale.setScalar(scale * (name === 'wig' ? wig : 1));
    mesh.rotation.set(0.1, 0, name === 'stockpot' ? 0.1 : -0.06);
    headBone.add(mesh);
  };
}
