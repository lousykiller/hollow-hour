// The faces you see from ten centimetres. Each hero: {group, hw, hh, set(params)} with the face at the origin, +Z to the lens.
import { THREE, V, clamp, lerp, smooth, seeded, surface, blob, tube, torus, sphere, gear, TAU, PI, K, heroMaterial, heroMesh, headFront, paintMap, soft, crackLine, eyeMap, eyeball, teeth, hand, once } from './kit.js';

const grp = (...c) => { const g = new THREE.Group(); g.add(...c); return g; };
const C = h => new THREE.Color(h);

export function joinRaw(gs) { // concatenates positions/normals/uv of same-attribute geometries
  let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; }
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), u = new Float32Array(nv * 2), ix = new Uint32Array(ni); let v = 0, k = 0;
  for (const g of gs) { p.set(g.attributes.position.array, v * 3); n.set(g.attributes.normal.array, v * 3); u.set(g.attributes.uv.array, v * 2); for (let i = 0; i < g.index.count; i++) ix[k++] = g.index.array[i] + v; v += g.attributes.position.count; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(n, 3)); o.setAttribute('uv', new THREE.BufferAttribute(u, 2)); o.setIndex(new THREE.BufferAttribute(ix, 1)); return o;
}
const cone = (r, l, s = 5) => new THREE.ConeGeometry(r, l, s);

// ============================================================ THE HUSH: hollow eyes, and a scream under skin that has no mouth
function hushMap(calm) {
  return paintMap(768, g => {
    const R = seeded(41); g.fillStyle = '#cfd0de'; g.fillRect(-2, -2, 4, 4);
    for (let i = 0; i < 70; i++) soft(g, (R() - 0.5) * 2, (R() - 0.5) * 2.2, 0.08 + R() * 0.2, 0.08 + R() * 0.2, R() < 0.5 ? '120,110,160' : '235,235,245', 0.16);
    for (const d of [-1, 1]) {
      soft(g, d * 0.3, 0.16, 0.36, 0.36, '34,22,52', 0.95, 0.1); soft(g, d * 0.3, 0.17, 0.225, 0.215, '2,1,5', 1, 0.62); soft(g, d * 0.3, 0.17, 0.2, 0.19, '0,0,2', 1, 0.8);
      if (calm) { soft(g, d * 0.3, 0.16, 0.2, 0.17, '150,130,160', 1, 0.7); g.strokeStyle = '#120a1c'; g.lineCap = 'round'; for (let i = 0; i <= 8; i++) { const a = PI * (1.1 + i * 0.1), x = d * 0.3 + Math.cos(a) * 0.17, y = 0.2 + Math.sin(a) * 0.1; g.lineWidth = 0.02; g.beginPath(); g.moveTo(x, y); g.lineTo(d * 0.3 + Math.cos(a) * 0.2, 0.19 + Math.sin(a) * 0.17); g.stroke(); } g.lineWidth = 0.034; g.beginPath(); g.ellipse(d * 0.3, 0.2, 0.17, 0.1, 0, PI, TAU); g.stroke(); }
      soft(g, d * 0.46, -0.32, 0.16, 0.34, '50,38,78', 0.62);
      for (let i = 0; i < 7; i++) crackLine(g, R, d * (0.3 + 0.2 * Math.cos(i * 1.1)), 0.17 + 0.2 * Math.sin(i * 1.1), i * 1.1 + (d < 0 ? 0 : 0.4), 0.5, 0.012, 'rgba(58,36,96,0.75)');
      for (let i = 0; i < 4; i++) { const x = d * (0.2 + i * 0.07); g.strokeStyle = `rgba(12,6,22,${0.85 - i * 0.12})`; g.lineCap = 'round'; for (let s = 0; s < 14; s++) { g.lineWidth = 0.045 * (1 - s / 15) * (1 - i * 0.15); g.beginPath(); g.moveTo(x + Math.sin(s * 0.7 + i) * 0.012, 0.02 - s * 0.05); g.lineTo(x + Math.sin(s * 0.7 + 0.7 + i) * 0.012, -0.04 - s * 0.05); g.stroke(); } }
      soft(g, d * 0.055, -0.17, 0.035, 0.028, '20,8,26', 0.95);
    }
    if (calm) { soft(g, 0, -0.5, 0.2, 0.05, '110,80,110', 0.55); return; }
    soft(g, 0, -0.52, 0.30, 0.42, '46,24,50', 0.9, 0.25); soft(g, 0, -0.54, 0.20, 0.30, '6,2,10', 1, 0.45);
    g.lineCap = 'round'; for (let i = -7; i <= 7; i++) { const x = i * 0.03; g.strokeStyle = `rgba(214,200,214,${0.72 - Math.abs(i) * 0.05})`; g.lineWidth = 0.016 - Math.abs(i) * 0.0008; g.beginPath(); g.moveTo(x * 1.5, -0.27 - Math.abs(i) * 0.012); g.quadraticCurveTo(x * 0.55, -0.54, x * 1.6, -0.84 + Math.abs(i) * 0.014); g.stroke(); }
    for (let i = 0; i < 16; i++) crackLine(g, R, (R() - 0.5) * 1.1, 0.45 + R() * 0.5, R() * TAU, 0.4, 0.008, 'rgba(70,54,110,0.55)');
  });
}
export function heroHush() {
  const feats = [[0.3, 0.17, 0.16, 0.14, -0.17, 1], [0.3, 0.38, 0.22, 0.07, 0.07, 1], [0, 0.06, 0.055, 0.2, 0.12], [0, -0.13, 0.075, 0.07, 0.13], [0.5, -0.02, 0.15, 0.09, 0.09, 1], [0.44, -0.36, 0.13, 0.2, -0.13, 1], [0, -0.9, 0.16, 0.08, 0.08]];
  const warp = (p, m, f) => {
    const a = clamp(-(p[1] + 0.2) / 0.8, 0, 1); p[1] -= a * m * 0.34;
    const my = (p[1] + 0.53 + m * 0.16), e = Math.exp(-((p[0] / 0.19) ** 2) - ((my / (0.2 + m * 0.13)) ** 2)); p[2] -= e * (0.1 + 0.26 * m) * f;
    p[2] += Math.exp(-(((Math.hypot(p[0] / 0.24, my / (0.27 + m * 0.13)) - 1) / 0.22) ** 2)) * 0.035 * f;
  };
  const face = heroMesh([{ g: headFront({ rx: 0.7, rz: 0.76, feats, warp, narrow: 0.36, w: 84, h: 96 }), color: '#ffffff', k: K.skin, rough: 0.42, map: 1, paint: (x, y, z, c) => c.multiplyScalar(z < 0 ? 0.5 : 1) }], { map: once('mhush', () => hushMap(false)) }), calmMap = once('mhushc', () => hushMap(true)), wildMap = face.material.uniforms.uMap.value;
  const R = seeded(5), hair = [];
  for (let i = 0; i < 46; i++) {
    const a = lerp(-1.95, 1.95, i / 45) + (R() - 0.5) * 0.08, x = Math.sin(a), L = 1.6 + R() * 1.4, sw = (R() - 0.5) * 0.3;
    if (Math.abs(a) < 0.72 || (Math.abs(a) < 1.0 && R() < 0.5)) continue;
    hair.push({ g: tube([V(x * 0.14, 1.03, 0.1), V(x * 0.62, 0.82, 0.32 * Math.cos(a) + 0.18), V(x * 0.84 + sw * 0.2, 0.2, 0.46 * Math.cos(a) + 0.12), V(x * 0.94 + sw, -L * 0.45, 0.32 * Math.cos(a)), V(x * 1.1 + sw * 1.7, -L, 0.1)], [0.03, 0.055, 0.045, 0.03, 0.002], { seg: 16, sides: 5, flat: 2.2, normal: [Math.cos(a), 0, -Math.sin(a)] }), color: R() < 0.3 ? '#241c34' : '#0a0712', k: K.hair, rough: 0.35 });
  }
  hair.push({ g: blob(0.82, 1.0, 0.42, { w: 24, h: 16 }), color: '#030206', p: [0, 0.14, -0.2], rough: 0.9 });
  const h = heroMesh(hair, {});
  const eyes = heroMesh([-1, 1].map(d => ({ g: sphere(0.02, 10, 8), color: '#e8f0ff', emit: 3, p: [d * 0.3, 0.165, 0.555] })), {});
  const veil = heroMesh([{ g: surface(40, 26, (u, v) => { const a = (u - 0.5) * 4.3, t = v * v, r = 0.96 + v * 1.5, f = 1 + 0.09 * Math.sin(a * 11) * (0.2 + v) + 0.05 * Math.sin(a * 23 + v * 6); return [Math.sin(a) * r * f * 0.92, 1.12 - 0.35 * Math.abs(a) * v - t * 2.4 + (v > 0.95 ? Math.sin(a * 17) * 0.12 : 0), Math.cos(a) * (0.62 + v * 0.1) * f + 0.08 - v * 0.9]; }, { closed: false }), color: '#aab2d2', k: K.cloth, rough: 0.8, paint: (x, y, z, c) => c.multiplyScalar(0.55 + 0.45 * smooth(-2, 1, y)) }], { transparent: true, alpha: 0.34 }, 1003);
  veil.material.uniforms.uWob.value = 0.02;
  const hl = hand('bone', -1), hr = hand('bone', 1); hl.scale.setScalar(1.25); hr.scale.setScalar(1.25);
  return { group: grp(face, h, eyes, veil), extra: [hl, hr], hl, hr, hw: 0.68, hh: 1, set({ open = 0, eye = 1, calm = false }) { face.morph(calm ? 0 : open); face.material.uniforms.uMap.value = calm ? calmMap : wildMap; eyes.visible = !calm; eyes.material.uniforms.uEmit.value = eye; } };
}

// ============================================================ NANNY NETTLE: a doll's face that opens like a door
const zigx = y => 0.05 + 0.10 * y + 0.055 * (Math.abs((((y * 6.5) % 2) + 2) % 2 - 1) - 0.5) * 2 + 0.03 * Math.sin(y * 31);
function nettleMap() {
  return paintMap(1024, g => {
    const R = seeded(19); g.fillStyle = '#f1e8e0'; g.fillRect(-2, -2, 4, 4);
    for (let i = 0; i < 40; i++) soft(g, (R() - 0.5) * 2, (R() - 0.5) * 2.2, 0.1 + R() * 0.2, 0.06 + R() * 0.2, '150,120,100', 0.13);
    for (const d of [-1, 1]) {
      soft(g, d * 0.45, -0.2, 0.22, 0.17, '205,40,60', 0.75); soft(g, d * 0.3, 0.17, 0.33, 0.31, '60,30,50', 0.8, 0.3);
      g.fillStyle = '#0a0406'; g.beginPath(); g.ellipse(d * 0.3, 0.17, 0.2, 0.225, 0, 0, TAU); g.fill();
      g.strokeStyle = '#120709'; g.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const a = PI * (0.1 + i * 0.1); g.lineWidth = 0.022; g.beginPath(); g.moveTo(d * 0.3 + Math.cos(a) * 0.2, 0.17 + Math.sin(a) * 0.22); g.lineTo(d * 0.3 + Math.cos(a) * 0.3, 0.17 + Math.sin(a) * 0.34); g.stroke(); }
      for (let i = 0; i < 6; i++) { const a = -PI * (0.2 + i * 0.12); g.lineWidth = 0.014; g.beginPath(); g.moveTo(d * 0.3 + Math.cos(a) * 0.2, 0.17 + Math.sin(a) * 0.22); g.lineTo(d * 0.3 + Math.cos(a) * 0.255, 0.17 + Math.sin(a) * 0.29); g.stroke(); }
      g.lineWidth = 0.03; g.strokeStyle = 'rgba(70,34,30,0.9)'; g.beginPath(); g.moveTo(d * 0.12, 0.5); g.quadraticCurveTo(d * 0.3, 0.66, d * 0.52, 0.5); g.stroke();
      g.strokeStyle = 'rgba(20,6,8,0.8)'; for (let i = 0; i < 3; i++) { g.lineWidth = 0.03 - i * 0.007; g.beginPath(); g.moveTo(d * (0.22 + i * 0.08), -0.05); g.lineTo(d * (0.22 + i * 0.085), -0.3 - R() * 0.4); g.stroke(); }
    }
    g.fillStyle = '#8e1022'; g.beginPath(); g.moveTo(-0.17, -0.5); g.quadraticCurveTo(-0.07, -0.42, 0, -0.47); g.quadraticCurveTo(0.07, -0.42, 0.17, -0.5); g.quadraticCurveTo(0, -0.66, -0.17, -0.5); g.fill();
    g.strokeStyle = 'rgba(120,12,30,0.75)'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(-0.42, -0.3); g.quadraticCurveTo(0, -0.75, 0.42, -0.3); g.stroke();
    for (let i = 0; i < 17; i++) { const y = -0.95 + i * 0.12; crackLine(g, R, zigx(y), y, (i % 2 ? 0.3 : PI - 0.3) + (R() - 0.5), 0.75, 0.02, 'rgba(26,12,16,0.92)'); }
    crackLine(g, R, -0.5, 0.75, -1.2, 0.8, 0.018, 'rgba(26,12,16,0.9)'); crackLine(g, R, 0.55, -0.5, 1.4, 0.8, 0.018, 'rgba(26,12,16,0.9)');
  });
}
export function heroNettle() {
  const feats = [[0.3, 0.17, 0.19, 0.2, -0.13, 1], [0, 0.0, 0.05, 0.18, 0.06], [0, -0.1, 0.07, 0.06, 0.1], [0.45, -0.2, 0.2, 0.17, 0.07, 1], [0, -0.5, 0.16, 0.08, 0.06], [0, -0.85, 0.17, 0.1, 0.07]];
  const map = once('mnettle', nettleMap);
  const half = side => {
    const g = headFront({ rx: 0.82, ry: 1, rz: 0.78, feats, narrow: 0.22, w: 96, h: 96 })(0), ix = [], P = g.attributes.position, I = g.index.array;
    for (let i = 0; i < I.length; i += 3) { let s = 0; for (let j = 0; j < 3; j++) { const v = I[i + j]; s += Math.sign(P.getX(v) - zigx(P.getY(v))) === side ? 1 : 0; } if (s >= 2) ix.push(I[i], I[i + 1], I[i + 2]); }
    g.setIndex(ix);
    const R = seeded(side + 9), parts = [{ g, color: '#ffffff', k: K.china, rough: 0.07, map: 1, paint: (x, y, z, c) => c.multiplyScalar(z < 0 ? 0.35 : 1) }];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 15 - row; i++) {
      const y = -0.86 + i * 0.118 + row * 0.05, L = (0.30 - row * 0.05) * (0.55 + R() * 0.6) * (1 - 0.4 * y * y), z = 0.78 * Math.sqrt(Math.max(0, 1 - y * y)) - 0.02 - row * 0.13;
      const tw = (R() - 0.5) * 0.35; parts.push({ g: m => cone(0.042 - row * 0.006, L).translate(0, L * 0.42, 0).scale(Math.max(0.02, m), Math.max(0.02, m), Math.max(0.02, m)).rotateZ(side * PI / 2 + tw), color: row ? '#c9b694' : '#efe3cf', k: K.smooth, rough: 0.14, p: [zigx(y) + side * 0.015, y, z] });
    }
    parts.push({ g: surface(20, 24, (u, v) => { const e = (v - 0.5) * PI, a = side * u * 1.6; return [Math.sin(a) * Math.cos(e) * 0.72 + side * 0.02, Math.sin(e) * 0.92, Math.cos(a) * Math.cos(e) * 0.66]; }, { closed: false }), color: '#5a0d14', k: K.wet, rough: 0.1 });
    parts.push({ g: surface(60, 6, (u, v) => { const a = side * lerp(0, 1.45, u), w = Math.sin(u * 66) * v * 0.025; return [Math.sin(a) * (0.84 + v * 0.2 + w), 0.30 + Math.cos(a) * (0.58 + v * 0.24 + w), 0.42 * Math.cos(a) + 0.1 + v * 0.1 + w]; }, { closed: false }), color: '#cfc7b8', k: K.cloth, rough: 0.9 });
    parts.push({ g: surface(20, 12, (u, v) => { const a = side * u * PI * 0.5, e = v * PI / 2; return [Math.sin(a) * 0.86 * Math.cos(e), 0.42 + Math.cos(a) * 0.62 * Math.cos(e) + Math.sin(e) * 0.3, 0.34 * Math.cos(a) * Math.cos(e) - Math.sin(e) * 0.7]; }, { closed: false }), color: '#8f887c', k: K.cloth, rough: 0.9 });
    for (let i = 0; i < 6; i++) parts.push({ g: tube([V(side * (0.3 + i * 0.09), 0.86 - i * 0.05, 0.34), V(side * (0.62 + i * 0.05), 0.5, 0.36 - i * 0.05), V(side * (0.88 + 0.02 * i), -0.1, 0.12), V(side * (0.78 + 0.05 * i), -0.75, 0.05)], [0.05, 0.07, 0.06, 0.004], { seg: 14, sides: 6, normal: [0, 0, 1] }), color: i % 2 ? '#2c1810' : '#45261a', k: K.hair, rough: 0.35 });
    const m = heroMesh(parts, { map });
    const eye = heroMesh([{ g: eyeball(0.165), k: K.smooth, rough: 0.03, map: 1 }], { map: once('meyeN', () => eyeMap({ iris: '#5f97a6', white: '#eee6da', veins: 9, pupil: 0.07 })) }); eye.position.set(side * 0.3, 0.17, 0.52);
    const hinge = new THREE.Group(); hinge.position.set(side * 0.55, 0, -0.35); m.position.copy(hinge.position).negate(); eye.position.sub(hinge.position); hinge.add(m, eye); return { hinge, eye, m };
  };
  const L = half(-1), Rr = half(1);
  const inner = heroMesh([{ g: blob(0.52, 0.86, 0.42, { w: 30, h: 26, deform: p => { p[2] -= 0.34 * Math.exp(-(p[0] ** 2) / 0.05 - ((p[1] + 0.3) ** 2) / 0.09) * (p[2] > 0 ? 1 : 0); return p; } }), color: '#2a0509', k: K.wet, p: [0, 0, -0.08] },
    ...[0, 1, 2].flatMap(r => Array.from({ length: 18 - r * 3 }, (_, i) => { const a = i / (18 - r * 3) * TAU; return { g: cone(0.024, 0.13).translate(0, 0.055, 0).rotateZ(a + PI / 2).translate(Math.cos(a) * (0.27 - r * 0.055), -0.3 + Math.sin(a) * (0.36 - r * 0.075), 0.31 - r * 0.1), color: r ? '#a98d62' : '#e6d6b4', k: K.smooth, rough: 0.2 }; }))], {});
  const core = heroMesh([{ g: eyeball(0.2), map: 1, k: K.smooth, rough: 0.02, color: '#ffffff', emit: 0.1 }], { map: once('meyeO', () => eyeMap({ iris: '#ff8a1c', white: '#caa27a', veins: 40, pupil: 0.06, ring: '#3a0a00' })) }); core.position.set(0.02, 0.36, 0.27);
  const hl = hand('china', -1), hr = hand('china', 1); hl.scale.setScalar(1.35); hr.scale.setScalar(1.35);
  return { group: grp(L.hinge, Rr.hinge, inner, core), extra: [hl, hr], hl, hr, hw: 0.82, hh: 1, set({ split = 0, look = [0, 0], glow = 1 }) {
    const o = split, dx = split * 0.46; L.hinge.rotation.set(0, -o * 0.3, o * 0.14); Rr.hinge.rotation.set(0, o * 0.3, -o * 0.14); L.hinge.position.x = -0.55 - dx; Rr.hinge.position.x = 0.55 + dx; L.m.morph(smooth(0.02, 0.3, split)); Rr.m.morph(smooth(0.02, 0.3, split));
    inner.visible = core.visible = split > 0.02; inner.scale.setScalar(1 + split * 0.25); core.material.uniforms.uEmit.value = glow; for (const e of [core, L.eye, Rr.eye]) e.rotation.set(-look[1], look[0], 0);
  } };
}

// ============================================================ COOK SUET: the pot, the slit, the eye in the dent, and under it all those teeth
const slitY = 0.12;
function slit(x, y) { const w = 0.54, h = 0.215 * (1 + 0.16 * Math.sin(x * 19) + 0.09 * Math.sin(x * 41 + (y > slitY ? 1 : 3))) * Math.max(0.02, 1 - (x / w) ** 2) ** 0.62; return Math.max(Math.abs(x) / w, Math.abs(y - slitY + x * 0.10) / Math.max(0.01, h)); }
export function heroSuet() {
  const wall = surface(90, 60, (u, v) => {
    const a = (u - 0.5) * 2.5, y = lerp(-0.86, 1.5, v), x = Math.sin(a) * 1.5, s = slit(x, y);
    let z = Math.cos(a) * 1.5 - 1.5 - Math.exp(-(x * x) / 0.32 - ((y - slitY) ** 2) / 0.2) * 0.22 - Math.exp(-((x - 0.85) ** 2) / 0.05 - ((y - 0.8) ** 2) / 0.06) * 0.1;
    if (s < 1.5) z += 0.07 * Math.exp(-((s - 1.02) ** 2) / 0.02) + 0.02 * Math.sin(x * 50) * Math.exp(-((s - 1.05) ** 2) / 0.02);
    return [x, y, z];
  }, { closed: false });
  { const P = wall.attributes.position, I = wall.index.array, ix = []; for (let i = 0; i < I.length; i += 3) { const x = (P.getX(I[i]) + P.getX(I[i + 1]) + P.getX(I[i + 2])) / 3, y = (P.getY(I[i]) + P.getY(I[i + 1]) + P.getY(I[i + 2])) / 3; if (slit(x, y) > 1) ix.push(I[i], I[i + 1], I[i + 2]); } wall.setIndex(ix); }
  const copper = { k: K.metal, rough: 0.26, metal: 0.9 };
  const scratch = (x, y, z, c) => { const s = slit(x, y); if (s < 1.35) c.lerp(C('#1a0a06'), smooth(1.35, 1.0, s) * 0.85); c.multiplyScalar(0.75 + 0.35 * smooth(-0.8, 1.2, y)); if (y < slitY && Math.abs(x + 0.55 + y * 0.2) < 0.03) c.lerp(C('#3a0705'), 0.8); };
  const parts = [{ g: wall, color: '#b4602f', ...copper, paint: scratch }], rimPts = [];
  for (let i = 0; i <= 30; i++) { const a = (i / 30 - 0.5) * 2.5; rimPts.push(V(Math.sin(a) * 1.53, -0.86, Math.cos(a) * 1.53 - 1.5)); }
  parts.push({ g: tube(rimPts, 0.085, { seg: 60, sides: 10 }), color: '#d8854a', ...copper, rough: 0.2 });
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.1; parts.push({ g: sphere(0.055, 12, 8), color: '#e8b45c', ...copper, p: [Math.sin(a) * 1.5, -0.62, Math.cos(a) * 1.5 - 1.5] }); }
  const pot = heroMesh(parts, {});
  const lid = (dir, op0, col) => ({ g: m => surface(30, 8, (u, v) => { const a = (u - 0.5) * 2.2, op = 1 - m * 0.92; return [Math.sin(a) * 0.5, slitY + dir * lerp(0.50, 0.02 + op * op0 * Math.cos(a * 1.1), v), -0.42 + Math.cos(a) * 0.24 + 0.05 * v]; }, { closed: false }), color: col, k: K.skin, rough: 0.35 });
  const sock = heroMesh([{ g: blob(0.75, 0.5, 0.1, { w: 20, h: 12 }), color: '#1a0605', k: K.wet, p: [0, slitY, -0.62] }, lid(1, 0.20, '#a4604c'), lid(-1, 0.17, '#8a4838')], {});
  const eye = heroMesh([{ g: eyeball(0.36, 40, 28), map: 1, k: K.smooth, rough: 0.02, emit: 0.02 }], { map: once('meyeS', () => eyeMap({ iris: '#c98a2c', white: '#e8d2ae', veins: 44, pupil: 0.085, ring: '#3a1c08', size: 512 })) }); eye.position.set(0, slitY, -0.44);
  const skin = { k: K.skin, rough: 0.4 };
  const jaw = heroMesh([{ g: m => surface(64, 40, (u, v) => {
    const a = (u - 0.5) * 2.6, y = lerp(-0.85, -2.7 - m * 0.45, v), cy = -1.75 - m * 0.28, hh = 0.13 + m * 0.52, x = Math.sin(a) * (1.18 - 0.25 * smooth(-1.9, -2.8, y)), e = Math.hypot(x / 0.66, (y - cy) / hh);
    return [x, y, Math.cos(a) * 1.05 - 1.12 - smooth(1.0, 0.82, e) * 0.75 + 0.07 * Math.exp(-((e - 1.12) ** 2) / 0.02)];
  }, { closed: false }), color: '#c8866c', ...skin, paint: (x, y, z, c) => { const e = Math.hypot(x / 0.66, (y * 1.243 + 2.03 + 0.207) / 0.65); if (e < 1.2) c.lerp(C(e < 0.9 ? '#1c0304' : '#6a1412'), smooth(1.2, 1.0, e)); if (y > -1.25) c.multiplyScalar(0.6); c.multiplyScalar(0.8 + 0.2 * Math.sin(x * 60) * Math.sin(y * 57)); } },
    ...teeth(11, u => [u * 0.56, -1.62 - u * u * 0.03, -0.2 - u * u * 0.18], { len: 0.30, r: 0.062, jag: 0.5, seed: 8, blunt: 1 }).map((g, i) => ({ g, color: i % 3 ? '#e8cf98' : '#a98a50', k: K.smooth, rough: 0.25, emit: 0.16 })),
    ...[-1, 1].flatMap(d => Array.from({ length: 9 }, (_, i) => ({ g: tube([V(d * 0.03 * i, -1.3 - i * 0.012, 0.02 - i * 0.02), V(d * (0.22 + i * 0.05), -1.38 - i * 0.03, 0.05 - i * 0.03), V(d * (0.5 + i * 0.05), -1.62 - i * 0.05, -0.16 - i * 0.02), V(d * (0.72 + i * 0.03), -2.0 + i * 0.03, -0.42)], [0.05, 0.075, 0.05, 0.004], { seg: 12, sides: 6 }), color: i % 2 ? '#5f5a54' : '#8d867c', k: K.cloth, rough: 0.7 }))),
    { g: blob(0.24, 0.2, 0.24, { w: 18, h: 14 }), color: '#b86450', ...skin, p: [0, -1.1, 0.02] }], {});
  const low = heroMesh(teeth(9, u => [u * 0.46, -2.35 + u * u * 0.06, -0.24 - u * u * 0.18], { len: 0.26, r: 0.06, dir: -1, jag: 0.5, seed: 4, blunt: 1 }).map((g, i) => ({ g, color: i % 2 ? '#c8aa6c' : '#e8d69c', k: K.smooth, rough: 0.25, emit: 0.16 })), {});
  const hl = hand('cook', -1), hr = hand('cook', 1); hl.scale.setScalar(1.5); hr.scale.setScalar(1.5);
  return { group: grp(pot, sock, eye, jaw, low), extra: [hl, hr], hl, hr, hw: 0.62, hh: 0.62, set({ open = 0, lid = 0, look = [0, 0], mouth = false, wide = 1 }) { sock.morph(lid); eye.rotation.set(-look[1], look[0], 0); eye.scale.setScalar(wide); jaw.visible = low.visible = mouth; jaw.morph(open); low.position.y = (1 - open) * 0.45; } };
}

// ============================================================ MR. LATCH: two flames and a grin in a hole shaped like a head
export function heroLatch() {
  const feats = [[0.3, 0.1, 0.19, 0.13, -0.14, 1], [0.32, 0.3, 0.26, 0.08, 0.11, 1], [0, 0.0, 0.06, 0.2, 0.08], [0.5, -0.12, 0.16, 0.1, 0.09, 1], [0.42, -0.42, 0.14, 0.18, -0.08, 1], [0, -0.92, 0.12, 0.08, 0.08]];
  const warp = (p, m, f) => { const a = clamp(-(p[1] + 0.25) / 0.7, 0, 1); p[1] -= a * m * 0.42; const cy = -0.5 - m * 0.2, e = Math.hypot(p[0] / 0.46, (p[1] - cy - p[0] * p[0] * 0.55) / (0.05 + m * 0.3)); p[2] -= smooth(1.05, 0.7, e) * 0.42 * f; };
  const teethG = (dir, m) => teeth(23, u => { const x = u * 0.39; return [x, -0.5 - m * 0.2 + x * x * 0.9 + dir * (0.03 + m * 0.29 * (1 - u * u * 0.85)), 0.70 - x * x * 1.35 - m * 0.05]; }, { len: 0.21, r: 0.022, dir, jag: 0.45, seed: 6 + dir });
  const face = heroMesh([{ g: headFront({ rx: 0.68, rz: 0.78, feats, warp, narrow: 0.4, w: 72, h: 90 }), color: '#0c0716', k: K.smooth, rough: 0.16 },
    { g: blob(0.75, 0.62, 0.85, { w: 40, h: 16, deform: p => [p[0], Math.max(p[1], -0.05 - p[2] * 0.25), p[2]] }), color: '#1c1232', k: K.hair, rough: 0.2, p: [0, 0.52, -0.06] }], {});
  const mkT = dir => heroMesh([{ g: m => joinRaw(teethG(dir, m)), color: '#ffe2a0', k: K.smooth, rough: 0.2, emit: 1.0 }], {}), tu = mkT(1), tl = mkT(-1);
  const eyes = heroMesh([-1, 1].flatMap(d => [{ g: blob(0.15, 0.085, 0.05, { w: 20, h: 16, deform: p => [p[0], p[1] * (1 - 0.5 * smooth(0, 0.1, p[1]) * smooth(0.12, -0.1, d * p[0])), p[2]] }), color: '#ff9c2a', emit: 1.5, p: [d * 0.31, 0.1, 0.55], r: [0, d * 0.35, d * 0.32] }, { g: blob(0.07, 0.05, 0.03, { w: 12, h: 10 }), color: '#fff0b8', emit: 3, p: [d * 0.31, 0.1, 0.585], r: [0, d * 0.35, d * 0.32] }]), {});
  const fl = heroMesh([-1, 1].flatMap(d => [0, 1, 2, 3].map(i => ({ g: tube([V(d * (0.24 + i * 0.055), 0.12, 0.56), V(d * (0.34 + i * 0.06), 0.2 + i * 0.02, 0.57), V(d * (0.46 + i * 0.05), 0.32 + i * 0.05, 0.48), V(d * (0.52 + i * 0.07), 0.5 + (i % 2) * 0.14 + i * 0.03, 0.34)], [0.03, 0.045, 0.02, 0.001], { seg: 12, sides: 6 }), color: i % 2 ? '#d04a08' : '#ff8a20', emit: 0.55 }))), { additive: true, transparent: true, alpha: 1 }, 1003); fl.material.uniforms.uWob.value = 0.03;
  const collar = heroMesh([-1, 1].map(d => ({ g: blob(0.3, 0.05, 0.22, { w: 12, h: 8 }), color: '#cfc8e0', k: K.cloth, p: [d * 0.3, -1.3, 0.2], r: [-0.5, d * 0.5, -d * 0.6] })).concat([{ g: blob(1.6, 0.8, 0.5, { w: 26, h: 14, e1: 2.8 }), color: '#0a0614', k: K.cloth, rough: 0.6, p: [0, -2.1, -0.2] }, { g: tube([V(0, -0.8, -0.1), V(0, -1.6, -0.2)], 0.36, { seg: 4, sides: 14 }), color: '#07040d', rough: 0.6 }]), {});
  const hl = hand('glove', -1), hr = hand('glove', 1); hl.scale.setScalar(1.3); hr.scale.setScalar(1.3);
  return { group: grp(face, tu, tl, eyes, fl, collar), extra: [hl, hr], hl, hr, hw: 0.68, hh: 1, set({ open = 0, eye = 1, grin = 1, body = 1 }) { for (const q of [face, tu, tl]) q.morph(open); tu.material.uniforms.uEmit.value = tl.material.uniforms.uEmit.value = grin; tu.visible = tl.visible = grin > 0.02; eyes.material.uniforms.uEmit.value = eye; fl.material.uniforms.uEmit.value = eye * 0.9; fl.visible = body > 0; face.visible = collar.visible = body > 0; } };
}

// ============================================================ THORNE: a storm lantern with a face burning in it
function flameMap() {
  return paintMap(512, g => {
    const R = seeded(8); g.fillStyle = '#5a1200'; g.fillRect(-2, -2, 4, 4); soft(g, 0, -0.1, 0.9, 1.15, '255,120,20', 1, 0.2); soft(g, 0, -0.1, 0.62, 0.95, '255,214,120', 1, 0.3); soft(g, 0, 0.0, 0.5, 0.7, '255,250,225', 0.9, 0.3);
    for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 1.2; g.strokeStyle = i % 2 ? 'rgba(255,245,200,0.5)' : 'rgba(190,60,5,0.4)'; g.lineWidth = 0.02 + R() * 0.03; g.beginPath(); g.moveTo(x, -0.9); g.bezierCurveTo(x + (R() - 0.5) * 0.4, -0.3, x + (R() - 0.5) * 0.5, 0.3, x * 0.5, 1); g.stroke(); }
    // a face that has been screaming in there for a century: holes burnt soft at the edges
    for (const [x, y, rx, ry, rot] of [[-0.27, 0.27, 0.2, 0.25, 0.35], [0.27, 0.27, 0.2, 0.25, -0.35], [0, -0.48, 0.23, 0.44, 0], [-0.05, -0.03, 0.035, 0.09, 0.2], [0.05, -0.03, 0.035, 0.09, -0.2]]) { g.save(); g.translate(x, y); g.rotate(rot); soft(g, 0, 0, rx * 1.45, ry * 1.35, '120,24,0', 0.95, 0.45); soft(g, 0, 0, rx, ry, '10,1,0', 1, 0.72); soft(g, 0, 0, rx * 0.86, ry * 0.86, '6,0,0', 1, 0.8); g.restore(); }
    for (const d of [-1, 1]) { soft(g, d * 0.27, 0.24, 0.035, 0.035, '255,236,180', 1, 0.4); for (let i = 0; i < 5; i++) crackLine(g, R, d * (0.3 + 0.04 * i), 0.02, -1.6 + d * 0.1 * i, 0.6, 0.02, 'rgba(110,20,0,0.75)'); }
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.055; g.strokeStyle = 'rgba(255,170,70,0.75)'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(x * 1.2, -0.08 - Math.abs(i - 3) * 0.03); g.quadraticCurveTo(x * 0.6, -0.45, x * 1.3, -0.92 + Math.abs(i - 3) * 0.04); g.stroke(); }
  });
}
export function heroThorne() {
  const R = seeded(3), cu = { k: K.metal, metal: 0.8, rough: 0.35, color: '#a24a22' }, bk = { k: K.bark, color: '#4a3826', rough: 0.9 };
  const prof = (pts, w = 40) => surface(w, pts.length - 1, (u, v) => { const [y, r] = pts[Math.round(v * (pts.length - 1))], a = u * TAU; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
  const glass = dir => { // the globe breaks in a ring of fangs
    const out = []; for (let i = 0; i < 13; i++) { const a = -1.55 + i / 12 * 3.1, L = (0.34 + R() * 0.38) * (dir > 0 ? 1.1 : 0.9); out.push({ g: cone(0.12, L, 4).scale(1, 1, 0.3).rotateX(dir > 0 ? PI : 0).translate(0, -dir * L * 0.45, 0).rotateY(a), p: [Math.sin(a) * 0.70, dir > 0 ? 0.62 : -0.72, Math.cos(a) * 0.70], color: '#ffe0a8', k: K.smooth, rough: 0.05, emit: 0.55 }); } return out; };
  const top = heroMesh([{ g: prof([[0.55, 0.78], [0.62, 0.86], [0.7, 0.86], [0.76, 0.6], [1.0, 0.42], [1.04, 0.46], [1.16, 0.3], [1.2, 0.02]]), ...cu }, ...glass(1),
    // hat, rimed with snow, pulled low
    { g: surface(48, 6, (u, v) => { const a = u * TAU, r = lerp(0.62, 1.75, v); return [Math.sin(a) * r, 1.12 - v * v * 0.34 + 0.07 * Math.sin(a * 3 + 1) * v + 0.03 * Math.sin(a * 17) * v, Math.cos(a) * r]; }), color: '#1c1511', k: K.cloth, rough: 0.9, paint: (x, y, z, c) => { if (Math.hypot(x, z) > 1.55) c.lerp(C('#aab6cc'), 0.8); } }, { g: blob(0.66, 0.6, 0.66, { w: 24, h: 12, e1: 3 }), p: [0, 1.5, 0], color: '#17110e', k: K.cloth }], {});
  const bot = heroMesh([{ g: prof([[-0.62, 0.72], [-0.68, 0.88], [-0.78, 0.88], [-0.84, 0.66], [-1.05, 0.74], [-1.2, 0.74], [-1.25, 0.02]]), ...cu }, ...glass(-1)], {});
  const wires = []; for (const d of [-1, 1]) { wires.push({ g: tube([V(d * 0.5, 1.02, 0), V(d * 1.02, 0.6, 0.12), V(d * 1.05, -0.4, 0.12), V(d * 0.6, -1.05, 0)], 0.055, { seg: 24, sides: 8 }), ...cu }); }
  for (let i = 0; i < 9; i++) { const a = 1.9 + R() * 2.4, h = R(); wires.push({ g: tube([V(Math.sin(a) * 1.1, 0.9 - h, Math.cos(a) * 0.7), V(Math.sin(a) * 1.35, -0.2, Math.cos(a) * 0.8), V(Math.sin(a) * 1.15, -1.1, 0.2), V(Math.sin(a) * 2, -2.2, -0.5)], [0.05, 0.06, 0.07, 0.09], { seg: 26, sides: 6 }), ...bk }); }
  const cage = heroMesh(wires, {});
  const flame = heroMesh([{ g: surface(26, 26, (u, v) => { const a = (u - 0.5) * 2.6, e = (v - 0.5) * 2.5; return [Math.sin(a) * Math.cos(e * 0.8) * 0.62, Math.sin(e) * 0.86, Math.cos(a) * 0.34 * Math.cos(e) + 0.12]; }, { closed: false }), map: 1, emit: 1, k: K.smooth, rough: 1 }], { map: once('mflame', flameMap) });
  { const P = flame.geometry.attributes.position, U = flame.geometry.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + P.getX(i) / 1.45, 0.5 + P.getY(i) / 1.95); }
  flame.material.uniforms.uWob.value = 0.018;
  const hl = hand('briar', -1), hr = hand('briar', 1); hl.scale.setScalar(1.6); hr.scale.setScalar(1.6);
  // shears: two long blades that meet across the lens
  const blade = d => heroMesh([{ g: surface(4, 20, (u, v) => { const w = lerp(0.42, 0.04, v ** 1.6), y = v * 3.2; return [d * lerp(0, w, u), y, 0.03 * Math.sin(u * PI)]; }, { closed: false }), color: '#9aa3ae', k: K.metal, metal: 0.9, rough: 0.2, paint: (x, y, z, c) => { if (Math.abs(x) < 0.05) c.set('#e8eef6'); else if (Math.sin(y * 9 + x * 20) > 0.55) c.lerp(C('#5a2210'), 0.7); } }, { g: tube([V(d * 0.1, 0.05, 0), V(d * 0.3, -0.7, 0), V(d * 0.2, -1.5, 0)], 0.1, { seg: 10, sides: 8 }), color: '#3a2416', k: K.bark }], {}, 1002);
  const b1 = new THREE.Group(), b2 = new THREE.Group(); b1.add(blade(1)); b2.add(blade(-1)); const sh = grp(b1, b2); sh.shear = o => { b1.rotation.z = o; b2.rotation.z = -o; };
  return { group: grp(top, bot, cage, flame), extra: [hl, hr, sh], hl, hr, sh, hw: 0.9, hh: 1.0, set({ open = 0, burn = 1 }) { top.position.y = open * 0.42; top.rotation.x = -open * 0.22; bot.position.y = -open * 0.34; bot.rotation.x = open * 0.2; flame.scale.set(1 + open * 0.12, 1 + open * 0.42, 1 + open * 0.4); flame.material.uniforms.uEmit.value = burn; } };
}

// ============================================================ clock faces
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function dialPaint(g, R, r0, dirt = 1) {
  g.fillStyle = '#e2cf9c'; g.fillRect(-2, -2, 4, 4); soft(g, 0, 0, r0 * 1.15, r0 * 1.15, '120,70,20', 0.0); for (let i = 0; i < 30 * dirt; i++) soft(g, (R() - 0.5) * 2, (R() - 0.5) * 2, 0.1 + R() * 0.25, 0.1 + R() * 0.25, '90,50,16', 0.2);
  g.strokeStyle = '#1a0f06'; g.lineWidth = r0 * 0.02; for (const q of [0.97, 0.88]) { g.beginPath(); g.arc(0, 0, r0 * q, 0, TAU); g.stroke(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = r0 * (i % 5 ? 0.012 : 0.03); g.beginPath(); g.moveTo(Math.sin(a) * r0 * 0.88, Math.cos(a) * r0 * 0.88); g.lineTo(Math.sin(a) * r0 * 0.97, Math.cos(a) * r0 * 0.97); g.stroke(); }
  g.fillStyle = '#160c05'; g.font = '700 100px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ROMAN.forEach((t, i) => { const a = i / 12 * TAU; g.save(); g.translate(Math.sin(a) * r0 * 0.72, Math.cos(a) * r0 * 0.72); g.rotate(-a); g.scale(r0 * 0.0021, -r0 * 0.0026); g.fillText(t, 0, 0); g.restore(); });
}
const needle = (L, w, z) => { const s = new THREE.Shape(); s.moveTo(-w * 0.4, -L * 0.18); s.lineTo(w * 0.4, -L * 0.18); s.lineTo(w * 0.5, L * 0.55); s.lineTo(w * 1.5, L * 0.66); s.lineTo(0, L); s.lineTo(-w * 1.5, L * 0.66); s.lineTo(-w * 0.5, L * 0.55); return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 }).translate(0, 0, z); };

// ============================================================ THE KEEPER: an old man, up to the seam
function keeperMap() {
  return paintMap(1024, g => {
    const R = seeded(26); g.fillStyle = '#c99a80'; g.fillRect(-2, -2, 4, 4);
    for (let i = 0; i < 80; i++) soft(g, (R() - 0.5) * 2, (R() - 0.5) * 2.2, 0.05 + R() * 0.2, 0.05 + R() * 0.15, R() < 0.5 ? '140,60,50' : '235,200,180', 0.18);
    for (let i = 0; i < 18; i++) soft(g, (R() - 0.7) * 1.2, 0.2 + R() * 0.8, 0.03 + R() * 0.04, 0.03 + R() * 0.03, '90,50,30', 0.55);
    g.lineCap = 'round';
    const wr = (x0, y0, cx, cy, x1, y1, w, a) => { g.strokeStyle = `rgba(66,26,22,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); g.strokeStyle = `rgba(255,220,200,${a * 0.35})`; g.lineWidth = w * 0.6; g.beginPath(); g.moveTo(x0, y0 - w); g.quadraticCurveTo(cx, cy - w, x1, y1 - w); g.stroke(); };
    for (let i = 0; i < 6; i++) wr(-0.6, 0.5 + i * 0.075, -0.25, 0.56 + i * 0.09 + (i % 2) * 0.03, 0.3, 0.46 + i * 0.08, 0.022, 0.75);
    for (let i = 0; i < 6; i++) wr(-0.44, 0.14 - i * 0.012, -0.58, 0.12 + (i - 3) * 0.09, -0.72, 0.16 + (i - 2.5) * 0.12, 0.014, 0.7);
    wr(-0.06, 0.32, -0.02, 0.45, -0.05, 0.56, 0.03, 0.8); wr(0.02, 0.32, 0.02, 0.45, 0.03, 0.55, 0.024, 0.7); wr(-0.16, -0.1, -0.4, -0.24, -0.5, -0.62, 0.03, 0.8); wr(-0.12, 0.0, -0.3, -0.12, -0.46, -0.04, 0.026, 0.7); wr(-0.1, 0.03, -0.3, -0.06, -0.5, 0.02, 0.02, 0.6);
    soft(g, -0.29, 0.16, 0.25, 0.2, '60,14,18', 0.9, 0.2); for (let i = 0; i < 9; i++) crackLine(g, R, -0.5 - R() * 0.2, 0.0 - R() * 0.4, R() * TAU, 0.35, 0.009, 'rgba(130,20,30,0.6)');
    soft(g, -0.02, -0.5, 0.34, 0.22, '40,6,8', 1, 0.5);
  });
}
export function heroKeeper() {
  const R = seeded(14), brass = { k: K.metal, metal: 0.9, rough: 0.28, color: '#b9852e' };
  const feats = [[-0.29, 0.16, 0.16, 0.12, -0.15], [-0.29, 0.36, 0.24, 0.07, 0.12], [0, 0.05, 0.075, 0.22, 0.14], [0, -0.13, 0.12, 0.09, 0.2], [-0.5, -0.04, 0.16, 0.1, 0.1], [-0.45, -0.38, 0.12, 0.2, -0.1], [0, -0.9, 0.22, 0.1, 0.12]];
  const warp = (p, m, f) => { const a = clamp(-(p[1] + 0.3) / 0.7, 0, 1); p[1] -= a * m * 0.36; const e = Math.hypot(p[0] / 0.3, (p[1] + 0.52 + m * 0.18) / (0.05 + m * 0.24)); p[2] -= smooth(1.05, 0.75, e) * 0.5 * f; };
  const face = heroMesh([{ g: headFront({ rx: 0.74, rz: 0.74, feats, warp, narrow: 0.2, w: 80, h: 90 }), map: 1, k: K.skin, rough: 0.4 },
    ...teeth(8, u => [u * 0.22, -0.43, 0.6 - u * u * 0.06], { len: 0.13, r: 0.034, jag: 0.3, blunt: 1 }).map((g, i) => ({ g, color: i % 3 ? '#c7b27c' : '#8a6a30', k: K.smooth, rough: 0.2 })),
    // plate and rivets along the seam
    { g: surface(16, 30, (u, v) => { const a = lerp(0.02, 1.5, u), e = lerp(-0.75, 1.25, v), rr = 1.0; return [Math.sin(a) * Math.cos(e) * 0.78 * rr, Math.sin(e) * rr, Math.cos(a) * Math.cos(e) * 0.77 * rr]; }, { closed: false }), ...brass, color: '#8a5a22' },
    ...Array.from({ length: 11 }, (_, i) => { const e = lerp(-0.7, 1.2, i / 10); return { g: sphere(0.03, 8, 6), ...brass, color: '#e0ae50', p: [0.05, Math.sin(e) * 1.04, Math.cos(e) * 0.84] }; })], { map: once('mkeep', keeperMap) });
  const hair = [];
  for (let i = 0; i < 96; i++) { const a = lerp(-2.5, 0.7, i / 95), L = 0.35 + R() * R() * 1.3, x = Math.sin(a), y = Math.cos(a), o = (R() - 0.5) * 0.7; hair.push({ g: tube([V(x * 0.6, 0.2 + y * 0.62, -0.05), V(x * 0.95, 0.2 + y * 0.95, 0.05), V(x * (0.95 + L * 0.5) + o * 0.3, 0.2 + y * (0.9 + L * 0.4) + o * 0.4, 0), V(x * (0.95 + L) + o, 0.1 + y * (0.9 + L * 0.6) + o, -0.1)], [0.035, 0.05, 0.028, 0.002], { seg: 12, sides: 4 }), color: i % 3 ? '#c9ccd6' : '#83869a', k: K.smooth, rough: 0.5 }); }
  for (const d of [-1, 1]) for (let i = 0; i < 9; i++) hair.push({ g: tube([V(d * 0.02 * i, -0.27, 0.80 - i * 0.012), V(d * (0.18 + i * 0.035), -0.29 - i * 0.018, 0.80 - i * 0.03), V(d * (0.42 + i * 0.04), -0.44 - i * 0.02, 0.56 - i * 0.02), V(d * (0.72 + i * 0.03), -0.36 + i * 0.03, 0.36)], [0.04, 0.055, 0.035, 0.002], { seg: 12, sides: 6 }), color: i % 2 ? '#e2e2e8' : '#a9abb6', k: K.smooth, rough: 0.6 });
  for (let i = 0; i < 10; i++) hair.push({ g: tube([V(-0.06 - i * 0.05, 0.36, 0.78 - i * 0.03), V(-0.1 - i * 0.06, 0.43 + R() * 0.05, 0.86 - i * 0.04), V(-0.2 - i * 0.06, 0.55 + R() * 0.12, 0.76 - i * 0.05)], [0.03, 0.032, 0.002], { seg: 6, sides: 5 }), color: '#d6d6de', k: K.hair });
  const hm = heroMesh(hair, {});
  const eye = heroMesh([{ g: eyeball(0.17), map: 1, k: K.smooth, rough: 0.02, emit: 0.03 }], { map: once('meyeK', () => eyeMap({ iris: '#7fa3b8', white: '#e6d5c2', veins: 40, pupil: 0.06 })) }); eye.position.set(-0.29, 0.15, 0.48);
  const lids = heroMesh([1, -1].map(d => ({ g: surface(20, 6, (u, v) => { const a = (u - 0.5) * 2.4; return [-0.29 + Math.sin(a) * 0.2, 0.15 + d * lerp(0.22, 0.02 + 0.10 * Math.cos(a * 1.2), v), 0.48 + Math.cos(a) * 0.2 - (1 - v) * 0.02]; }, { closed: false }), color: '#b07a66', k: K.skin, rough: 0.35 })), {});
  const dial = heroMesh([{ g: surface(48, 10, (u, v) => { const a = u * TAU, r = 0.46 * v; return [Math.sin(a) * r, Math.cos(a) * r, 0.07 * (1 - v * v)]; }), map: 1, k: K.smooth, rough: 0.2, emit: 0.55 }, { g: torus(0.48, 0.06, 48, 10), ...brass, rough: 0.2 }, { g: torus(0.56, 0.03, 48, 8), ...brass, color: '#7a4a18' }, ...Array.from({ length: 10 }, (_, i) => ({ g: sphere(0.03, 8, 6), ...brass, p: [Math.sin(i / 10 * TAU) * 0.52, Math.cos(i / 10 * TAU) * 0.52, 0.05] })),
    { g: gear(0.3, 14, 0.06, { hole: 0.4 }), ...brass, p: [0.42, -0.5, -0.05] }, { g: gear(0.2, 11, 0.06, { hole: 0.4 }), ...brass, color: '#8a5a22', p: [0.05, -0.62, -0.1] }], { map: once('mdialK', () => paintMap(512, g => dialPaint(g, seeded(4), 1, 0.7))) });
  { const U = dial.geometry.attributes.uv, P = dial.geometry.attributes.position; for (let i = 0; i < 49 * 11; i++) U.setXY(i, 0.5 + P.getX(i) / 0.46 / 2.2, 0.5 + P.getY(i) / 0.46 / 2.2); }
  const hands = [[0.24, 0.035, -1.62], [0.36, 0.026, -0.75]].map(([L, w, a]) => { const q = heroMesh([{ g: needle(L, w, 0.1), color: '#0e0805', rough: 0.3 }], {}); q.rotation.z = a; return q; });
  const clock = grp(dial, ...hands); clock.position.set(0.44, 0.2, 0.70); clock.rotation.y = 0.32; clock.scale.setScalar(0.84);
  const hl = hand('brass', -1), hr = hand('brass', 1); hl.scale.setScalar(1.9); hr.scale.setScalar(1.9);
  return { group: grp(face, hm, eye, lids, clock), extra: [hl, hr], hl, hr, hw: 0.8, hh: 1, set({ open = 0, look = [0, 0], glow = 1, tick = 0 }) { face.morph(open); eye.rotation.set(-look[1], look[0], 0); dial.material.uniforms.uEmit.value = glow; hands[1].rotation.z = -0.75 - tick; hands[0].rotation.z = -1.62 - tick / 12; } };
}

// ============================================================ GEAR FACE: a nursery clock with a hinge where its smile is
function dollDialMap() {
  return paintMap(1024, g => {
    const R = seeded(31); dialPaint(g, R, 1, 1.4);
    for (const d of [-1, 1]) { soft(g, d * 0.36, 0.24, 0.3, 0.3, '40,14,4', 0.85, 0.3); g.fillStyle = '#0a0402'; g.beginPath(); g.arc(d * 0.36, 0.24, 0.19, 0, TAU); g.fill(); soft(g, d * 0.55, -0.12, 0.17, 0.12, '200,50,40', 0.65); }
    for (let i = 0; i < 9; i++) crackLine(g, R, (R() - 0.5) * 1.4, (R() - 0.5) * 1.4, R() * TAU, 0.8, 0.014, 'rgba(30,14,4,0.9)');
    crackLine(g, R, 0.36, 0.42, 1.2, 0.6, 0.02, 'rgba(20,8,2,0.95)'); crackLine(g, R, -0.36, 0.05, -1.4, 0.7, 0.02, 'rgba(20,8,2,0.95)');
  });
}
export function heroGear() {
  const brass = { k: K.metal, metal: 0.9, rough: 0.28, color: '#c48c30' }, cut = -0.12, map = once('mdoll', dollDialMap);
  const jaw = d => {
    const g = surface(72, 40, (u, v) => { const x = (u - 0.5) * 2, lim = Math.sqrt(Math.max(0, 1 - x * x)), y0 = d > 0 ? Math.max(cut, -lim) : -lim, y1 = d > 0 ? lim : Math.min(cut, lim), y = lerp(y0, Math.max(y0, y1), v); return [x, y, 0.22 * Math.sqrt(Math.max(0, 1 - x * x - y * y))]; }, { closed: false }), U = g.attributes.uv, P = g.attributes.position;
    for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + P.getX(i) / 2.2, 0.5 + P.getY(i) / 2.2);
    const a0 = Math.asin(cut), arc = d > 0 ? [a0, PI - a0] : [PI - a0, TAU + a0];
    const parts = [{ g, map: 1, k: K.smooth, rough: 0.16 }, { g: torus(1.03, 0.085, 60, 10, arc[1] - arc[0]).rotateZ(arc[0]), ...brass }, { g: blob(1, 0.05, 0.16, { w: 20, h: 8, e1: 4, e2: 4 }), ...brass, color: '#6a4014', p: [0, cut + d * 0.03, 0.02] }];
    for (let i = 0; i < 15; i++) { const x = -0.88 + i * 0.1257, L = 0.17 + 0.12 * Math.abs(Math.sin(i * 2.3)) * (i % 2 ? 1 : 0.6); parts.push({ g: cone(0.062, L, 4).rotateX(d > 0 ? PI : 0), color: '#d9b25a', k: K.metal, metal: 0.9, rough: 0.2, p: [x + (d < 0 ? 0.06 : 0), cut - d * L * 0.4, 0.13 * Math.sqrt(1 - x * x * 0.9)] }); parts.push({ g: cone(0.045, L * 0.8, 4).rotateX(d > 0 ? PI : 0), color: '#8a6a2a', k: K.metal, metal: 0.9, p: [x, cut - d * L * 0.25, -0.12] }); }
    if (d > 0) for (const s of [-1, 1]) { parts.push({ g: blob(0.34, 0.26, 0.34, { w: 22, h: 14, deform: p => [p[0], Math.max(p[1], -0.03), p[2]] }), ...brass, rough: 0.15, p: [s * 0.62, 1.02, -0.05], r: [0, 0, -s * 0.55] }, { g: sphere(0.06, 10, 8), ...brass, p: [s * 0.77, 1.26, -0.05] }); }
    return heroMesh(parts, { map });
  };
  const up = jaw(1), lo = jaw(-1), lb = new THREE.Group(), ub = new THREE.Group(); lb.position.set(0, cut, -0.45); ub.position.set(0, cut, -0.45); lo.position.set(0, -cut, 0.45); up.position.set(0, -cut, 0.45); lb.add(lo); ub.add(up);
  const eyes = [-1, 1].map(s => { const e = heroMesh([{ g: eyeball(0.17), map: 1, k: K.smooth, rough: 0.02, emit: 0.35 }], { map: once('meyeG', () => eyeMap({ iris: '#ff5a10', white: '#d8c49a', veins: 16, pupil: 0.08, ring: '#3a0a00' })) }); e.position.set(s * 0.36, 0.24 - cut, 0.17 + 0.45); ub.add(e); return e; });
  const inn = heroMesh([{ g: gear(0.52, 18, 0.1, { hole: 0.35, spokes: 5 }), ...brass, p: [-0.2, cut, -0.35] }, { g: gear(0.4, 14, 0.1, { hole: 0.4 }), ...brass, color: '#8a5a20', p: [0.42, cut + 0.1, -0.3] }, { g: sphere(0.9, 16, 10), color: '#2a0a02', k: K.wet, p: [0, cut, -1.1] }, { g: sphere(0.16, 12, 8), color: '#ff4a08', emit: 1.4, p: [0, cut, -0.32] }], {});
  const nd = [[0.5, 0.05], [0.72, 0.035]].map(([L, w]) => { const q = heroMesh([{ g: needle(L, w, 0.05), color: '#0c0704', rough: 0.25 }], {}); q.position.set(0, 0.02 - cut, 0.24 + 0.45); ub.add(q); return q; });
  const hl = hand('brass', -1), hr = hand('brass', 1); hl.scale.setScalar(1.05); hr.scale.setScalar(1.05);
  return { group: grp(ub, lb, inn), extra: [hl, hr], hl, hr, hw: 1.08, hh: 1.1, set({ open = 0, look = [0, 0], glow = 1, tick = 0 }) { ub.rotation.x = -open * 0.42; lb.rotation.x = open * 0.55; ub.position.y = cut + open * 0.16; lb.position.y = cut - open * 0.16; inn.visible = open > 0.03; for (const e of eyes) { e.rotation.set(-look[1], look[0], 0); e.material.uniforms.uEmit.value = glow * 0.35; } nd[0].rotation.z = -1.62 - tick / 12; nd[1].rotation.z = -0.73 - tick; } };
}
