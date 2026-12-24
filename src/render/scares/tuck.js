// THE FIRST TIME (Rama's idea). The first time she takes you, you see what it was for: the quilt drawn up to your chin a tug at a time, a long hand
// that smooths it flat, and somebody humming, very close, whose face you cannot make out. Then the hand comes down over your eyes, gently, and it is dark.
// Once a night for each player, right after the catch. No brass anywhere and no face: it is a clue, not the answer. Pure function of t, like every catch.
import { THREE, clamp, lerp, smooth, surface, tube, K, heroMesh, PI } from './kit.js';
import { key, U } from './stage.js';
const PATCH = ['#7a2f3e', '#d9b46a', '#3f5a78', '#c9c0ae', '#4f6b4a', '#8a5a7a'], TUG = [0.95, 1.65, 2.35];
const hill = (x, z) => 0.42 * Math.exp(-((x * 0.6) ** 2)) * smooth(-0.2, 2.6, z) * (1 - 0.25 * smooth(4, 9, z)) + 0.28 * Math.exp(-(((x - 0.7) * 1.2) ** 2 + ((z - 7.6) * 1.1) ** 2)) + 0.28 * Math.exp(-(((x + 0.7) * 1.2) ** 2 + ((z - 7.6) * 1.1) ** 2)); // you, under it: a long low hill and two feet
function quilt() { // along -Z from your chin. Six squares across, hand sewn, with the sheet folded over the top
  const g = new THREE.Group(), W = 3.4, L = 10, C = new THREE.Color();
  g.add(heroMesh([
    { g: surface(60, 70, (u, v) => { const x = (u - 0.5) * 2 * W, z = v * L; return [x, hill(x, z) + 0.025 * Math.sin(x * 7 + z * 3) + 0.02 * Math.sin(z * 11) - 0.5 * smooth(2.2, 3.4, Math.abs(x)), -z]; }, { closed: false }), color: '#ffffff', k: K.cloth, rough: 0.95,
      paint: (x, y, z, c) => { const i = Math.floor((x + 40) / 0.95), j = Math.floor((-z + 40) / 0.95), fx = Math.abs(((x + 40) / 0.95) % 1 - 0.5), fz = Math.abs(((-z + 40) / 0.95) % 1 - 0.5), seam = Math.max(fx, fz) > 0.46; c.copy(C.set(PATCH[(i * 5 + j * 7 + (i * j) % 3) % 6])).multiplyScalar(seam ? 0.45 : 0.92 + 0.1 * Math.sin(x * 23) * Math.sin(z * 19)); } },
    { g: surface(50, 8, (u, v) => { const x = (u - 0.5) * 2 * W, a = v * PI * 1.1, r = 0.14 + 0.02 * Math.sin(x * 9); return [x, hill(x, 0.3) + 0.05 + Math.sin(a) * r - 0.5 * smooth(2.2, 3.4, Math.abs(x)), 0.05 - v * 0.75 + 0.03 * Math.sin(x * 5)]; }, { closed: false }), color: '#d8cfb8', k: K.cloth, rough: 0.95 },
    { g: tube(Array.from({ length: 30 }, (_, i) => { const x = lerp(-W, W, i / 29); return [x, hill(x, 0.3) + 0.12 - 0.5 * smooth(2.2, 3.4, Math.abs(x)), -0.72]; }), 0.03, { seg: 60, sides: 5 }), color: '#8d2f2a', k: K.cloth },
  ], {})); return g;
}
const sleeve = () => { // rags from the elbow up, so that an arm comes out of the dark and not out of nowhere
  const g = new THREE.Group(); g.add(heroMesh([{ g: surface(18, 14, (u, v) => { const a = u * PI * 2, r = lerp(0.2, 0.75, v ** 0.8) * (1 + 0.12 * Math.sin(a * 5 + v * 3)), torn = v < 0.01 ? 0.14 * Math.abs(Math.sin(a * 3.5)) : 0; return [Math.sin(a) * r, -0.95 - v * 8 - torn, Math.cos(a) * r]; }), color: '#2b3048', k: K.cloth, rough: 0.95 }], {})); return g; };
export const TUCK = { dur: 6.4, hero: ['heroHush'], soft: true, pri: 3, sfx: [[0.15, 'hush_hum'], [TUG[0], 'cloth'], [TUG[1], 'cloth'], [TUG[2], 'cloth'], [3.1, 'hush_hum'], [5.7, 'hush_glide']], frame(t, s) {
  const h = s.hero('heroHush'), p = s.aspect < 1, w = clamp(s.aspect / 1.6, 0.42, 1.2), breath = 0.012 * Math.sin(t * 1.5);
  s.view.pitch = 0; s.view.fov = key(t, [0, 4], [6, -2]); s.lens(s.camera);
  // three tugs and a little settle after each
  let up = 0; for (const a of TUG) up += (smooth(a, a + 0.42, t) - 0.12 * Math.sin(clamp((t - a - 0.42) / 0.4, 0, 1) * PI)) / 3;
  const q = s.extra('quilt', quilt), hem = lerp(-1.9, p ? -0.62 : -0.66, up), z0 = lerp(0.6, 0.42, up); q.position.set(0, hem * z0 * s.tan + breath * 0.3, -z0); q.rotation.set(0.2, 0, 0.012 * Math.sin(t * 0.9)); q.scale.setScalar(U * (p ? 0.62 : 0.85)); if (q.parent !== s.root) s.root.add(q); s.cast.push(q);
  // she is leaning over you. What there is of her is a shape against the dark, rocking a little in time with the tune
  const come = smooth(0.1, 1.2, t), away = smooth(5.5, 6.2, t), sway = Math.sin(t * 1.55);
  h.set({ open: 0.04, snap: 0, calm: true, lids: 1, eye: 0, look: [0, -0.3] });
  s.face(h, { x: lerp(0.9, p ? 0.1 : 0.16, come) + 0.03 * sway, y: lerp(2.1, p ? 1.32 : 1.36, come) + 0.4 * away, s: p ? 0.7 : 0.8, roll: -0.3 + 0.05 * sway, yaw: -0.35, pitch: 0.5 });
  // two long hands come down from above onto the hem and draw it up; then one of them smooths it flat, and comes to you, and closes your eyes for you
  const over = smooth(4.0, 5.15, t), grip = smooth(0.45, 0.85, t) * (1 - smooth(2.75, 3.1, t)), str = Math.sin(clamp((t - 3.0) / 1.0, 0, 1) * PI), down = smooth(0.2, 0.8, t), side = p ? 0.62 : 0.5, tilt = p ? 0.05 : 0.32, hz = z0 + 0.03;
  const [A, B] = [h.hr, h.hl]; s.prop(A, { x: -side - 0.1 * (1 - grip), y: lerp(1.1, hem + 0.3, down) - 0.06 * smooth(2.9, 3.5, t), z: hz, roll: PI - tilt, yaw: 0.2, pitch: -0.25, curl: lerp(0.08, 0.55, grip), s: p ? 0.34 : 0.42 });
  s.prop(B, { x: lerp(side + 0.1 * (1 - grip) - (side + 0.25) * str, 0.04, over), y: lerp(lerp(1.1, hem + 0.3, down) + 0.06 * str, 0.3, over), z: lerp(hz, 0.2, over), roll: PI + lerp(tilt, 0.1, over), yaw: -0.2 * (1 - over), pitch: lerp(-0.25, 0, over), curl: lerp(0.08 + 0.47 * grip, 0.1, over), s: lerp(p ? 0.34 : 0.42, p ? 0.5 : 0.72, over) });
  for (const [k, H] of [['tsA', A], ['tsB', B]]) { const g = s.extra(k, sleeve); g.position.copy(H.position); g.rotation.copy(H.rotation); g.scale.copy(H.scale); if (p) { g.scale.x *= 0.55; g.scale.z *= 0.55; } if (g.parent !== s.root) s.root.add(g); s.cast.push(g); }
  // a night-light, low on the left, and nothing else
  const fl = 1 + 0.05 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3); s.light({ p0: [-0.34, -0.12, -0.3], c0: [1.5 * fl, 0.95 * fl, 0.45 * fl], p1: [0.4, 0.5, -0.9], c1: [0.1, 0.13, 0.28], amb: [0.02, 0.018, 0.03], rim: [0.42, 0.27, 0.13], far: 0.9, gain: smooth(0, 0.8, t) * (1 - 0.4 * over) });
  s.room(0, [0.004, 0.004, 0.008]); s.lids(key(t, [0, 1], [0.7, 0.3, 'o'], [1.5, 0.08], [3.8, 0.16], [5.5, 1, 's'])); s.black(key(t, [0, 1], [0.35, 0], [5.6, 0], [6.1, 1]));
} };
