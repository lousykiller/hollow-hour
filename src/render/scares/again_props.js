// What the second catches need that the first ones do not: the cook's cleaver, and Mr. Latch from the inside.
import { THREE, V, clamp, lerp, smooth, seeded, surface, tube, blob, TAU, PI, K, heroMesh, paintMap, eyeball, eyeMap, crackLine, once } from './kit.js';

/** the cleaver: held at the origin, the blade along +Y with its edge toward -X, flat side to the lens */
export function cleaver() {
  const R = seeded(31), nick = Array.from({ length: 26 }, () => 0.02 * R() ** 3), steel = (x, y, z, c) => { const e = smooth(-0.44, -0.60, x); c.lerp(new THREE.Color('#e9eef4'), 0.8 * e); if (e < 0.4 && Math.sin(y * 31 + x * 9) * Math.sin(y * 7 - x * 13) > 0.62) c.lerp(new THREE.Color('#4a2314'), 0.65); if (Math.hypot(x + 0.02, y - 2.0) < 0.10) c.set('#050406'); };
  const face = d => surface(24, 25, (u, v) => { const x = lerp(0.20, -0.62 + nick[Math.round(v * 25)] * 3, u), y = lerp(0.62, 2.22, v) - 0.10 * smooth(0.6, 1, u) * smooth(0.8, 1, v); return [x, y, d * 0.035 * (1 - smooth(0.55, 1, u))]; }, { closed: false });
  const g = new THREE.Group(); g.add(heroMesh([{ g: face(1), color: '#8a93a0', k: K.metal, metal: 0.85, rough: 0.3, paint: steel }, { g: face(-1), color: '#8a93a0', k: K.metal, metal: 0.85, rough: 0.3, paint: steel },
    { g: tube([V(0.12, 0.66, 0), V(0.1, 0.3, 0), V(0.08, -0.1, 0), V(0.14, -0.42, 0)], [0.09, 0.10, 0.115, 0.13], { seg: 12, sides: 10 }), color: '#4a3020', k: K.bark, rough: 0.8 }, ...[0.25, -0.05, -0.28].map(y => ({ g: blob(0.03, 0.03, 0.125, { w: 8, h: 6 }), color: '#b98a4a', k: K.metal, metal: 0.8, p: [0.1, y, 0] }))], {}, 1002)); return g;
}

/** Inside Mr. Latch, with the door shut. Planks, a chalk tally of everybody who has been in here, coats against your face, and one keyhole. */
export function heroLocker() {
  const HX = 0, HY = 0, r = 0.105, w = 0.062, drop = 0.30, a0 = 0.62; // the keyhole
  const hole = new THREE.Path(); hole.moveTo(HX - w, HY - drop); hole.lineTo(HX - r * Math.sin(a0), HY - r * Math.cos(a0)); for (let i = 1; i < 28; i++) { const a = PI + a0 + i / 28 * (TAU - 2 * a0); hole.lineTo(HX + r * Math.sin(a), HY + r * Math.cos(a)); } hole.lineTo(HX + r * Math.sin(a0), HY - r * Math.cos(a0)); hole.lineTo(HX + w, HY - drop); hole.closePath();
  const plank = new THREE.Shape([new THREE.Vector2(-2.2, -2.6), new THREE.Vector2(2.2, -2.6), new THREE.Vector2(2.2, 2.6), new THREE.Vector2(-2.2, 2.6)]); plank.holes.push(hole); const g = new THREE.ShapeGeometry(plank, 1), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + P.getX(i) / 4.84, 0.5 + P.getY(i) / 4.84);
  const wood = () => paintMap(1024, q => { const R = seeded(9); q.scale(1 / 2.2, 1 / 2.2); q.fillStyle = '#4a3a52'; q.fillRect(-3, -3, 6, 6);
    for (let i = 0; i < 9; i++) { const x = -2.2 + i * 0.5; q.fillStyle = `rgba(${20 + R() * 40 | 0},${10 + R() * 24 | 0},${30 + R() * 40 | 0},0.5)`; q.fillRect(x, -3, 0.5, 6); q.fillStyle = '#0a0610'; q.fillRect(x - 0.012, -3, 0.024, 6); }
    q.strokeStyle = 'rgba(12,6,20,0.55)'; for (let i = 0; i < 150; i++) { const x = -2.2 + R() * 4.4, y = -2.4 + R() * 4.4, l = 0.3 + R(); q.lineWidth = 0.004 + 0.008 * R(); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 0.03 * (R() - 0.5), y + l / 2, x, y + l); q.stroke(); }
    q.strokeStyle = '#d9cfe6'; for (let k = 0; k < 40; k++) { const cx = -1.75 + (k % 8) * 0.46 + (k % 8 > 3 ? 0.28 : 0), cy = 1.35 - Math.floor(k / 8) * 0.52; if (Math.hypot(cx + 0.1, cy + 0.1) < 0.5) continue; q.lineWidth = 0.014; for (let j = 0; j < 4; j++) { q.beginPath(); q.moveTo(cx + j * 0.055 + 0.01 * R(), cy); q.lineTo(cx + j * 0.055 + 0.02 * R(), cy - 0.24 - 0.04 * R()); q.stroke(); } q.beginPath(); q.moveTo(cx - 0.03, cy - 0.20); q.lineTo(cx + 0.21, cy - 0.04); q.stroke(); }
    q.strokeStyle = 'rgba(214,196,170,0.5)'; for (let i = 0; i < 4; i++) for (const d of [-1, 1]) crackLine(q, R, d * (0.34 + i * 0.05), 0.5 - i * 0.03, -PI / 2 + d * 0.12, 0.8, 0.02, 'rgba(206,190,170,0.55)'); // fingernails
  });
  const door = heroMesh([{ g, map: 1, k: K.bark, rough: 0.9 }], { map: once('mlocker', wood), ink: 0.4 });
  const plate = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; plate.push(V(Math.sin(a) * (0.19 + 0.02 * Math.cos(a * 2)), -0.09 + Math.cos(a) * 0.36, 0.01)); }
  const brass = heroMesh([{ g: tube(plate, 0.022, { seg: 80, sides: 7 }), color: '#b07a36', k: K.metal, metal: 0.8, rough: 0.35 }, ...[0.27, -0.45].map(y => ({ g: blob(0.03, 0.03, 0.02, { w: 10, h: 6 }), color: '#c9a35a', k: K.metal, metal: 0.8, p: [0, y, 0.02] }))], {});
  const lit = heroMesh([{ g: new THREE.PlaneGeometry(9, 9), color: '#ffb54a', emit: 1.5, p: [0, -0.1, -2.6] }], { ink: 0 });
  const eye = heroMesh([{ g: eyeball(0.235, 36, 26), map: 1, rough: 0.03, emit: 0.55 }], { map: once('mlockeye', () => eyeMap({ iris: '#d9912e', white: '#e6d5ae', veins: 34, pupil: 0.15, size: 512 })), ink: 0.2 });
  const coats = new THREE.Group(); for (const d of [-1, 1]) { const m = heroMesh([0, 1, 2].map(i => ({ g: surface(16, 18, (u, v) => { const a = u * PI, f = 1 + 0.10 * Math.sin(a * 9 + i * 2 + v * 2); return [d * (1.25 + 0.42 * i) - d * Math.sin(a) * (0.30 + 0.14 * v) * f, lerp(1.9 - 0.25 * i, -2.4, v), 0.42 - 0.22 * i + Math.cos(a) * 0.2 * f]; }, { closed: false }), color: ['#241b33', '#33202c', '#1b2230'][i], k: K.cloth, rough: 0.95 })), {}, 1002); m.userData.d = d; coats.add(m); }
  const leaf = new THREE.Group(); leaf.add(door, brass); leaf.position.x = -2.2; door.position.x = brass.position.x = 2.2; const group = new THREE.Group(); group.add(leaf, lit, eye, coats);
  /** shut 0..1: the door swinging to. peek 0..1: the eye comes to the hole. look: where. lamp: the light outside. sway: coats */
  return { group, extra: [], hw: 0.62, hh: 0.72, set({ shut = 1, peek = 0, look = [0, 0], lamp = 1, sway = 0 }) { leaf.rotation.y = (1 - shut) * 1.75; lit.material.uniforms.uEmit.value = lamp; lit.visible = lamp > 0.01; eye.visible = peek > 0.01; eye.position.set(lerp(0.4, 0, peek), lerp(0.05, -0.06, peek), lerp(-0.75, -0.245, peek)); eye.rotation.set(-look[1], look[0], 0); for (const m of coats.children) m.rotation.z = m.userData.d * 0.05 * Math.sin(sway); } };
}
