// The app icon, posed from the game's own models. Bundled and photographed by tools/icon/make.mjs; not part of the game.
//   icon('red' | 'dial' | 'torch' | 'house')
import { THREE, K, TAU, PI, rig, heroMesh, paintMap, soft, seeded, torus, crackLine, sphere } from '../../src/render/scares/kit.js';
import { heroHush } from '../../src/render/scares/sewn.js';
import { createPost } from '../../src/render/post.js';
import { INK_UNIFORMS } from '../../src/render/style.js';
import { createCharacter } from '../../src/render/characters/index.js';
import { paper } from './paper.js';
import { loadKid } from '../../src/render/characters/kids/real.js';

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setSize(innerWidth, innerHeight); document.body.appendChild(renderer.domElement); renderer.info.autoReset = false;
const post = createPost(renderer); post.setSize(innerWidth, innerHeight, 2);
const cam = new THREE.PerspectiveCamera(50, 1, 0.05, 12), T = Math.tan(25 * PI / 180), U = 0.3; INK_UNIFORMS.uInkPx.value = 17 * innerHeight / 1024; // bold lines: a phone shows this at 60 points
const put = (o, x, y, z, s = 1, r = [0, 0, 0]) => { o.position.set(x * z * T, y * z * T, -z); o.rotation.order = 'ZYX'; o.rotation.set(...r); o.scale.setScalar(U * s); o.visible = true; return o; };
const light = o => { rig.uFar.value = 0; rig.uFlat.value = o.flat || 0; rig.uGain.value = o.gain ?? 1; rig.uP0.value.set(...o.p0); rig.uC0.value.set(...o.c0); rig.uP1.value.set(...o.p1); rig.uC1.value.set(...o.c1); rig.uAmb.value.set(...(o.amb || [0.03, 0.03, 0.05])); rig.uRimC.value.set(...(o.rim || [0.3, 0.4, 0.8])); };
const backdrop = (inner, outer, at = [0, 0]) => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), q = g.createRadialGradient(512 + at[0] * 512, 512 - at[1] * 512, 0, 512 + at[0] * 512, 512 - at[1] * 512, 760); q.addColorStop(0, inner); q.addColorStop(1, outer); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); return [c, g]; };
const wall = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: t })), z = 6; m.position.z = -z; m.scale.setScalar(z * T * 1.05 / Math.min(1, cam.zoom)); return m; };

const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const dialMap = () => paintMap(2048, g => { const R = seeded(4); g.fillStyle = '#f0dba0'; g.fillRect(-2, -2, 4, 4); for (let i = 0; i < 26; i++) soft(g, (R() - 0.5) * 2, (R() - 0.5) * 2, 0.1 + R() * 0.25, 0.1 + R() * 0.25, '120,70,20', 0.16);
  g.strokeStyle = g.fillStyle = '#160c05'; g.lineWidth = 0.022; for (const r of [0.985, 0.875]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = i % 5 ? 0.014 : 0.05; g.beginPath(); g.moveTo(Math.sin(a) * 0.88, Math.cos(a) * 0.88); g.lineTo(Math.sin(a) * 0.98, Math.cos(a) * 0.98); g.stroke(); }
  g.font = '700 100px Georgia,"DejaVu Serif",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ROMAN.forEach((t, i) => { const a = i / 12 * TAU; g.save(); g.translate(Math.sin(a) * 0.67, Math.cos(a) * 0.67); g.rotate(-a); g.scale(0.0024, -0.0033); g.fillText(t, 0, 0); g.restore(); });
  for (let i = 0; i < 4; i++) crackLine(g, R, 0.55 - i * 0.02, 0.8, -2 + i * 0.5, 0.9, 0.016, 'rgba(30,14,4,0.9)'); });
function dial() {
  const g = new THREE.Group(), map = dialMap(), disc = new THREE.CircleGeometry(1, 96); { const P = disc.attributes.position, W = disc.attributes.uv; for (let i = 0; i < P.count; i++) W.setXY(i, 0.5 + P.getX(i) / 2.2, 0.5 + P.getY(i) / 2.2); }
  const brass = { k: K.metal, metal: 0.9, rough: 0.28, color: '#c8923a' };
  const face = heroMesh([{ g: disc, map: 1, k: K.smooth, rough: 0.6, emit: 0.22 }], { map }), rim = heroMesh([{ g: torus(1.05, 0.085, 96, 14), ...brass }, { g: torus(1.16, 0.04, 96, 10), ...brass, color: '#7a4a18' }], {});
  const needle = (L, w) => { const s = new THREE.Shape(); s.moveTo(-w * 0.5, -L * 0.2); s.lineTo(w * 0.5, -L * 0.2); s.lineTo(w * 0.6, L * 0.58); s.lineTo(w * 1.9, L * 0.66); s.lineTo(0, L); s.lineTo(-w * 1.9, L * 0.66); s.lineTo(-w * 0.6, L * 0.58); return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).translate(0, 0, 0.05); };
  const hands = [[0.5, 0.085, (3 + 7 / 60) / 12], [0.82, 0.06, 7 / 60]].map(([L, w, a]) => { const q = heroMesh([{ g: needle(L, w), color: '#0c0705', rough: 0.4 }], { ink: 0 }); q.rotation.z = -a * TAU; return q; });
  g.add(face, rim, ...hands, heroMesh([{ g: sphere(0.075, 20, 14), ...brass, p: [0, 0, 0.08] }], {})); return g;
}

const dull = h => { h.group.children.forEach(e => { if (e.eye) { const m = e.eye.geometry.attributes.aM; for (let i = 0; i < m.count; i++) if (m.getY(i) < 0.1) m.setY(i, 0.92); m.needsUpdate = true; } }); return h; }; // only the moon in her eyes, no second glint
const SETS = {
  // 1. her face, filling the square, on ox-blood
  red(sc, o) { const h = heroHush(), [c] = backdrop('#e0362c', '#5a0a10', [0, 0.1]); sc.add(wall(c)); h.set({ lids: 0.1, eye: 0.95, ribbon: null, ...o.set });
    sc.add(put(h.group, 0.0, -0.02, 0.62, 0.95, [0, 0, 0.1]));
    light({ p0: [0.3, 0.3, -0.1], c0: [3.3, 3.05, 2.7], p1: [-0.5, -0.35, -0.3], c1: [2.6, 0.5, 0.35], amb: [0.13, 0.11, 0.14], rim: [1.0, 0.25, 0.2], ...o.light }); },
  // 2. she looks over the top of a clock that has stopped at 3:07
  dial(sc, o) { const h = dull(heroHush()), [c] = backdrop('#3560b8', '#080d24', [0, 0.45]); sc.add(wall(c)); h.set({ lids: 0.02, eye: 1, ribbon: null, look: [0, -0.1], ...o.set });
    sc.add(put(h.group, 0, 0.36, 0.8, 0.84)); sc.add(put(dial(), 0, -0.84, 0.56, 0.86, [-0.05, 0, 0]));
    for (const [m, d] of [[h.hl, -1], [h.hr, 1]]) { sc.add(put(m, d * (o.hx ?? 0.66), o.hy ?? -0.22, o.hz ?? 0.6, 0.95, [o.hp ?? -0.1, 0, -d * 0.5])); m.curl(o.curl ?? 0.72); }
    light({ p0: [0.14, 0.34, -0.14], c0: [2.7, 2.55, 2.4], p1: [-0.4, -0.1, -0.1], c1: [1.3, 0.95, 0.5], amb: [0.12, 0.12, 0.16], rim: [0.4, 0.6, 1.3], ...o.light }); },
  // 3. one of the four, lit by their own flashlight, and somebody behind
  torch(sc, o) { const h = dull(heroHush()), [c] = backdrop('#3a2a86', '#07061a', [0, 0.3]); sc.add(wall(c)); h.set({ lids: 0.02, eye: 1.1, ribbon: null, look: [0, -0.3], ...o.set });
    sc.add(put(h.group, o.fx ?? 0.0, o.fy ?? 0.4, o.fz ?? 1.3, 1.3, [0.1, 0, 0.06]));
    const k = createCharacter(o.kid || 'milo', { quality: 2 }); k.time = o.time ?? 1; // a fixed moment, or he looks somewhere else every time
     const q = { x: 0, y: 0, z: 0, yaw: 0, anim: 'scared', mode: 'scared', speed: 0, lit: 1, fear: 1, ...o.pose }; for (let i = 0; i < 45; i++) k.update(1 / 30, { ...q, modeT: i / 30 }); k.setFace?.(o.face || 'scream'); for (let i = 0; i < 20; i++) k.update(1 / 30, { ...q, modeT: 1.5 + i / 30 });
    const g = new THREE.Group(); g.add(k.root); g.rotation.y = PI + (o.turn ?? 0); g.position.set(0, -(o.ky ?? 1.6), -(o.kz ?? 0.85)); sc.add(g);
    sc.add(new THREE.HemisphereLight(0x5060a0, 0x201020, 1.2)); const s = new THREE.PointLight(0xffd08a, o.lamp ?? 2.2, 6, 1.5); s.position.set(0.15, -0.35, -0.35); sc.add(s); const r = new THREE.DirectionalLight(0x86a0ff, 2.2); r.position.set(-1.5, 1.5, -3); sc.add(r);
    for (const [m, d] of [[h.hl, -1], [h.hr, 1]]) { sc.add(put(m, d * (o.hx ?? 0.62), o.hy ?? -0.16, o.hz ?? 0.95, 1.2, [0, 0, d * (o.hr ?? 0.9)])); m.curl(o.curl ?? 0.4); }
    light({ p0: [0.05, -0.2, -0.4], c0: [2.2, 1.9, 1.5], p1: [-0.4, 0.5, -0.5], c1: [0.8, 0.9, 1.8], amb: [0.08, 0.08, 0.14], rim: [0.4, 0.5, 1.4], ...o.light }); },
};
/** icon(name, opts) draws one; the sets take small overrides (see o. above) */
window.icon = async (name, o = {}) => {
  document.getElementById('paper')?.remove();
  if (name === 'house') { const d = paper(); d.id = 'paper'; d.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh'; document.body.appendChild(d); return name; } // 4. the house itself, in cut paper
  if (name === 'torch') await loadKid(o.kid || 'milo');
  o = { ...FRAME[name], ...o }; cam.zoom = o.zoom || 1; cam.setViewOffset(1000, 1000, 0, (o.up || 0) * -500, 1000, 1000); cam.updateProjectionMatrix();
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x02030a); SETS[name](sc, o); sc.updateMatrixWorld(true); post.uniforms.uFear.value = 0; post.render(sc, cam); return name;
};
const FRAME = { dial: { zoom: 1.06 }, torch: { zoom: 1.2, up: -0.02 } };
window.READY = true;
