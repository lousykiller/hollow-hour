// She takes the cylinder, the thread comes out, and for the first time in a century somebody asks a question in her own voice.
import * as THREE from 'three';
import { cueAt, SCENES } from '../../../shared/scenes.js';
import { EASE, mix, smooth } from '../kit.js';

export default function odette(c) {
  const K = c.k, at = id => cueAt(K, id), END = SCENES[K].dur, ger = K === 'odette_ger', { group } = c, n = c.party.length;
  const NAME = at('odette') - 0.05, LOOSE = at('string_fall'), PIP = at('a6_hush_pip'), S1 = at('a6_hush_sorry_1'), S2 = at('a6_hush_sorry_2'), G = ger ? at('ge_odette') : 0, DOOR = at('a6_hush_door'), GROAN = at('house_groan'), KIDS = S1 - 0.85, CLOSE = 2.5; // NAME: her own name comes up under her face. KIDS: and we look at them
  const S = [...c.party].sort((a, b) => (b.pid === c.data.pid) - (a.pid === c.data.pid)), HER = [0, -2.6], cast = {};
  // whoever held it out stands in front of her; the others keep back, the way you would
  const SPOT = [[0.12, -4.15], [-1.15, -4.5], [1.25, -4.6], [-0.35, -5.3]];
  S.forEach((p, i) => { const [x, z] = SPOT[i], yaw = Math.atan2(x - HER[0], z - HER[1]) * 180 / Math.PI + 0;
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, path: [[0, x, z, yaw], [2.0, x, z, yaw], ...(i ? [] : [[2.7, x + 0.1, z - 0.4, yaw], ...(ger ? [[G - 1.3, x + 0.1, z - 0.4, yaw], [G - 0.6, x + 0.1, z - 1.1, yaw]] : [])]), [GROAN + 0.2, ...(i ? [x, z] : [x + 0.1, z - 0.4 - (ger ? 0.7 : 0)]), yaw], [GROAN + 0.7, ...(i ? [x, z] : [x + 0.1, z - 0.4 - (ger ? 0.7 : 0)]), yaw + 150]],
      acts: [[0, { look: 'her', face: 'scared', anim: i ? 'idle' : 'interact', torch: 0 }], [1.5, { look: 'her', face: 'scared', anim: 'idle' }], [S1 - 0.3, { look: 'her', face: 'neutral' }], [S2 + 0.6, { look: 'her', face: i % 2 ? 'neutral' : 'sad' }], [DOOR + 0.4, { look: 'her', face: 'neutral' }], [GROAN + 0.15, { look: 'floor', face: 'scared', anim: 'scared' }]] }; });
  if (ger) cast.gerald = { path: [[0, 2.4, -5.4, 135], [G - 0.9, 2.4, -5.4, 135], [G + 0.9, 0.95, -3.4, 145], [END, 0.95, -3.4, 145]], acts: [[0, { look: 'her', face: 'scared' }], [G - 0.9, { look: 'her', face: 'sad' }], [G + 2.6, { look: 'her', face: 'neutral' }]] };
  cast.her = { kind: 'hush', path: [[0, 0, -1.8, 0], [1.5, 0, -1.8, 0], [2.5, ...HER, 0], [DOOR + 0.5, ...HER, 0], [DOOR + 1.8, ...HER, -50], [GROAN, ...HER, -50], [GROAN + 0.4, ...HER, 0]],
    acts: [[0, { mode: 'reach', lit: 0.8, look: 'p0' }], [1.65, { mode: 'still', lit: 0.8, look: 'cyl' }], [LOOSE, { mode: 'sing', raise: 1.1, lit: 1, look: 'up' }], [PIP - 0.2, { mode: 'sing', lit: 1, look: 'all' }], [S1 - 0.2, { mode: 'still', face: 'sing', lit: 1, look: 'p0' }], ...(ger ? [[G - 0.3, { mode: 'still', face: 'sing', lit: 1, look: 'gerald' }]] : []), [DOOR - 0.1, { mode: 'still', face: 'sing', lit: 1, look: 'p0' }], [DOOR + 1.4, { mode: 'still', face: 'sing', lit: 1, look: 'far' }], [GROAN, { mode: 'still', face: 'sing', lit: 0.9, look: 'floor' }]] };

  // the cylinder: gold wax, still warm from somebody's hand
  const wax = c.keep(new THREE.MeshStandardMaterial({ color: 0xd9a441, emissive: 0xc07a20, emissiveIntensity: 0.55, roughness: 0.45, metalness: 0.3 })), cyl = new THREE.Group(), tube = new THREE.Mesh(c.keep(new THREE.CylinderGeometry(0.045, 0.045, 0.17, 18)), wax); cyl.add(tube);
  for (const y of [-0.085, 0.085]) { const r = new THREE.Mesh(c.keep(new THREE.TorusGeometry(0.047, 0.007, 6, 18)), wax); r.rotation.x = Math.PI / 2; r.position.y = y; cyl.add(r); } group.add(cyl);
  // seven stitches, drawn out one after another and let fall
  const black = c.keep(new THREE.MeshStandardMaterial({ color: 0x07060a, roughness: 0.9 })), bits = Array.from({ length: 7 }, (_, i) => { const l = 0.05 + (i % 3) * 0.035, m = new THREE.Mesh(c.keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 1, 2, 3].map(k => new THREE.Vector3(Math.sin(k * 2 + i) * 0.012, -k * l / 3, Math.cos(k * 3 + i) * 0.01))), 8, 0.0019, 5)), black); m.visible = false; group.add(m); return m; });

  const let_go = new THREE.Vector3(-0.1, 1.5, -3.2); // where it leaves her open hand, and goes up by itself
  const H = () => c.head('her'), P = i => c.head('p' + Math.min(i, n - 1));
  const low = () => c.render.camera.aspect > 1.2, back = () => EASE.io(smooth(PIP + 0.6, NAME + 0.75, c.T));
  const shots = [
    { t: 0, pos: [[1.45, 1.2, -3.55], [1.3, 1.45, -3.75]], look: () => { const q = c.marks.cyl || [0.1, 1.05, -3.5], k = smooth(0.9, 1.6, c.T); return [mix(0.1, q[0], k), mix(1.08, q[1], k), mix(-3.5, q[2], k)]; }, fov: [42, 52], hand: 0.8, key: () => [[1.7, 2.4, -4.6], [0, 1.4, -3]] }, // two hands and a small gold thing
    { t: CLOSE, pos: () => { const h = H(), k = smooth(CLOSE, PIP, c.T), q = back(); return [h[0] + mix(mix(0.42, 0.24, k), -0.38, q), h[1] - mix(mix(0.12, 0.07, k), 0.16, q), h[2] - mix(mix(1.0, 0.68, k), low() ? 1.95 : 1.5, q)]; }, look: () => { const h = H(); return [h[0], h[1] - mix(0.05, 0.36, back()), h[2]]; }, fov: 34, hand: 0.5, key: () => [[1.2, 2.7, -4.2], H()] }, // the stitches. She says it, and the picture backs away from her: a woman, standing there
    { t: KIDS, pos: [[-0.9, 1.7, -3.0], [-0.75, 1.72, -3.0]], look: () => { const h = P(0); return [h[0] + 0.25, h[1] - 0.12, h[2] - 0.1]; }, fov: [42, 38], hand: 0.6, key: () => [[-1.2, 2.6, -2.9], P(0)] }, // everybody finding out they were wrong
    { t: S1 + 0.75, pos: () => { const h = H(), k = smooth(S1, S2 + 2, c.T); return [h[0] - mix(0.75, 0.6, k), h[1] - 0.12, h[2] - mix(1.35, 1.1, k)]; }, look: () => { const h = H(); return [h[0], h[1] - 0.08, h[2]]; }, fov: 36, hand: 0.5, key: () => [[-1.5, 2.8, -4.2], H()] },
    ...(ger ? [{ t: G - 0.45, pos: [[-0.35, 1.5, -4.45], [-0.25, 1.5, -4.2]], look: [[0.4, 1.68, -3.0], [0.37, 1.72, -3.0]], fov: [68, 64], hand: 0.6, key: () => [[-1.3, 2.6, -4.8], [0.6, 1.4, -3.1]] }] : []),
    { t: DOOR - 0.15, pos: [[1.2, 1.85, -4.1], [1.0, 1.88, -3.9]], look: () => { const h = H(); return [h[0], h[1] - 0.17, h[2]]; }, fov: [38, 32], hand: 0.8, ease: 'line', key: () => [[1.9, 2.7, -4.4], H()] },
    { t: GROAN + 0.05, pos: [[1.75, 0.6, -7.2], [1.65, 0.5, -7.0]], look: [[0.1, 1.25, -4.2], [0.1, 1.2, -4.2]], fov: 52, hand: 5, key: () => [[2.2, 2.6, -7.2], [0, 1.2, -4.5]] }, // and the house hears her
  ];
  return {
    cast, shots, room: 'workshop', handover: 0.8, glow: 0.3,
    state(T, V) { V.lights.workshop = T > GROAN ? 'red' : 'dim'; V.flags = { ...V.flags, film_done: 1 }; V.puz = { ...V.puz, film: { p: 1, run: 0 } }; },
    tick(T) {
      c.T = T; const h = H(), m = (id, x, y, z) => { const q = c.marks[id] ||= [0, 0, 0]; q[0] = x; q[1] = y; q[2] = z; };
      m('up', 0.1, 3.2, -4.6); m('all', 0.4, 1.0, -5); m('far', 5, 2.0, -5.5); m('floor', 0, 0, -6);
      // from their hand to hers, up to where her mouth was, and it opens like a held breath
      const a = c.anchor('p0', 'hand'), b = c.anchor('her', 'handR'), k1 = EASE.io(smooth(0.6, 1.25, T)), k2 = EASE.io(smooth(1.3, 2.5, T)); if (a && b) { a.getWorldPosition(_a); _a.y += 0.075; _a.z += 0.05; b.getWorldPosition(_b); _b.y -= 0.03; _a.lerp(_b, k1); if (T < 1.3) let_go.copy(_a); else _a.copy(let_go); _c.set(h[0] + 0.1, h[1] - 0.22, h[2] - 0.24); _a.lerp(_c, k2); cyl.position.copy(_a); m('cyl', _a.x, _a.y, _a.z); }
      cyl.rotation.set(0.9 * k2 + 0.1, T * 0.6 * k2, 0.35 * k1); cyl.visible = T < LOOSE + 1.6; const go = smooth(LOOSE - 0.2, LOOSE + 1.5, T); cyl.scale.setScalar(1 - go); wax.emissiveIntensity = 0.55 + 2.2 * smooth(2.2, LOOSE, T); c.light(cyl.position.x, cyl.position.y, cyl.position.z, 0xffb050, 2.2 * smooth(0.2, 1, T) * (1 - go) + 1.2 * go * (1 - smooth(DOOR, GROAN, T)), 2.6);
      bits.forEach((q, i) => { const t = T - (LOOSE - 0.65 + i * 0.13); q.visible = t > 0 && t < 2.2; if (!q.visible) return; const x = h[0] + (i - 3) * 0.014, y0 = h[1] - 0.1, f = Math.max(0, t - 0.25); q.position.set(x + Math.sin(f * 5 + i) * 0.03 * f, Math.max(0.02, y0 - 0.9 * f * f), h[2] - 0.17 - 0.07 * Math.min(1, t * 3)); q.rotation.set(f * 2 + i, 0, Math.sin(f * 6 + i) * 0.6); });
      c.light(1.4, 2.7, -4.6, 0xffe2b8, 3.2, 6); c.light(-1.6, 2.4, -4.4, 0xaec2ff, 2.2, 6);
    },
    screen: T => ({ title: T > NAME && T < KIDS ? { text: c.text('name_odette'), t: T - NAME, out: T - KIDS + 0.75, name: 1 } : null }), // the card that said THE HUSH
    fear: T => T > GROAN ? 0.6 : 0.1, grade: () => '',
  };
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
