// Everything that is not a catch. CAM: what happens to your own eyes. WORLD: what stands in the room for a moment.
// A scare may have both. CAM frames are pure functions of t; WORLD moments are stepped.
import { THREE, clamp, lerp, smooth, PI, TAU, K, V, hand, rig, ownRig, heroMesh, surface, torus, tube, once, makeCanvas, seeded, paintMap, soft } from './kit.js';
import { key, pulse, U } from './stage.js';
import { ROOMS, DOORS } from '../../shared/mapdata.js';
import { ANCHORS } from '../../shared/anchors.js';
import { handprintTexture } from './fx.js';
import { bodyMaterial } from '../characters/core.js';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const nearAnchor = (o, r = 1.2) => { let b = null, bd = r; for (const a of Object.values(ANCHORS)) { const d = Math.hypot(a.x - o.x, a.z - o.z); if (a.ry !== undefined && Math.abs((a.y || 0) - (o.y || 0)) < 3 && d < bd) { b = a; bd = d; } } return b; };
const facing = ry => { const a = ry * PI / 180; return V(-Math.sin(a), 0, -Math.cos(a)); };

// a big white napkin with a red hem, seen from behind it
const bib = () => heroMesh([{ g: surface(26, 18, (u, v) => { const a = (u - 0.5) * 2, w = 0.62 + 0.3 * Math.sin(Math.min(1, v * 1.2) * PI * 0.6); return [a * w, 0.55 - v * 1.35, 0.05 * Math.sin(a * 7 + v * 3) + 0.05 * Math.sin(v * 9)]; }, { closed: false }), color: '#f6f0e4', k: K.cloth, rough: 0.9, paint: (x, y, z, c) => { if (y > 0.47 || Math.abs(x) > (0.62 + 0.3 * Math.sin(Math.min(1, (0.55 - y) / 1.35 * 1.2) * PI * 0.6)) * 0.9) c.set('#b8241e'); else if (Math.hypot(x - 0.3, y + 0.1) < 0.1 || Math.hypot(x + 0.2, y - 0.2) < 0.06) c.lerp(new THREE.Color('#6a2c10'), 0.75); } }], {});
const lock = i => heroMesh([{ g: tube([V(0, 0, 0), V(0.05, 0.1 + 0.02 * i, 0.01), V(0.02, 0.24, 0), V(-0.05, 0.34 + 0.03 * i, 0)], 0.022, { seg: 10, sides: 4 }), color: '#2a1408', k: K.hair, rough: 0.7 }], {});
/** a pair of painted glass eyes that open on their own and always face you */
function eyes(W, iris) {
  const g = new THREE.PlaneGeometry(0.4, 0.2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { uO: { value: 0 }, uL: { value: 0 }, uI: { value: new THREE.Color(...iris) } }, vertexShader: 'varying vec2 vU; void main(){ vU = vec2(uv.x * 2.0 - 1.0, uv.y - 0.5); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vU; uniform float uO, uL; uniform vec3 uI; void main(){ vec2 p = vec2(abs(vU.x) - 0.48, vU.y); float r = length(p) / 0.36, lid = smoothstep(uO * 0.4 + 0.02, uO * 0.4 - 0.03, abs(p.y)), b = smoothstep(1.0, 0.92, r); vec2 q = (vec2(vU.x - sign(vU.x) * 0.48 - uL * 0.1, vU.y)) / 0.36; float a = atan(q.y, q.x), i = smoothstep(0.72, 0.66, length(q)), pu = smoothstep(0.4, 0.34, length(q)), h = smoothstep(0.16, 0.12, length(q - vec2(0.24, 0.3))); vec3 c = mix(vec3(0.8, 0.74, 0.6), uI * (0.75 + 0.35 * step(0.2, sin(a * 18.0))), i); c = mix(c, vec3(0.004), max(pu, smoothstep(0.84, 0.92, r))) + h * 2.5; gl_FragColor = vec4(c, b * lid); }' });
  const mesh = new THREE.Mesh(g, m), M = new THREE.Matrix4(), Y = V(0, 1, 0); W.scene.add(mesh); m.uniforms.uO.value = 0;
  return { mesh, open(k) { m.uniforms.uO.value = k; mesh.visible = k > 0; mesh.quaternion.setFromRotationMatrix(M.lookAt(W.eye, mesh.position, Y)); }, look(x) { m.uniforms.uL.value = x; }, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); } };
}
/** which toy opens its eyes, n = 1.. */
export const TOYS = [[-20.9, 5.95, 2.78], [-22.2, 5.75, 4.0], [-17, 6.15, 9.72], [-12.7, 6.0, 2.85], [-19.6, 6.15, 13.0]];

// ============================================================ YOUR EYES
// keep: stay in the follow camera. pri: a higher one is never interrupted by a lower one. o.rel is where it happened, in radians off your view.
export const CAM = {
  // She sees you: the picture snaps in on her, then the shake.
  hush_spot: { dur: 0.95, keep: true, pri: 2, sfx: [[0, 'scare_sting']], frame(t, s, o) { // every hunt starts with it: only the first is a full blow
    s.view.fov = key(t, [0, 0], [0.05, -15, 'o'], [0.32, -12], [0.95, 0]); s.view.yaw = clamp(o.rel || 0, -0.4, 0.4) * key(t, [0, 0], [0.07, 1, 'o'], [0.3, 1], [0.8, 0]);
    s.shake([[0.02, 0.9, 0.9, 0.3, 0.1], [0.2, 0.4, 0.3, 1, 0.1]]); s.edge(key(t, [0, 0], [0.04, 0.55, 'o'], [0.95, 0]), [0.05, 0.02, 0.1]);
    if (o.again) { for (const k of ['yaw', 'fov', 'x', 'y', 'roll', 'pitch']) s.view[k] *= 0.5; s.veil.material.uniforms.uEdge.value *= 0.6; }
  } },
  // Lights up, and he is one metre away.
  cook_there: { dur: 1.3, keep: true, pri: 2, sfx: [[0, 'scare_sting_low']], frame(t, s, o) {
    s.view.fov = key(t, [0, 0], [0.04, 17, 'o'], [0.25, 10], [0.8, 0]); s.view.yaw = clamp(o.rel || 0, -0.6, 0.6) * key(t, [0, 0], [0.08, 1, 'o'], [0.5, 1], [1.1, 0]); s.view.z = key(t, [0, 0], [0.1, 0.5, 'o'], [0.7, 0.35], [1.3, 0]);
    s.white(pulse(t, 0, 0.034) * 0.8, [5, 4.4, 3.4]); s.shake([[0, 1.5, 0.3, 1, 0.05], [0.18, 0.8, 0.8, 0.6, 0.1]]); s.edge(key(t, [0, 0.8], [1.3, 0]), [0.08, 0.01, 0]);
  } },
  // Sat down hard. Two hands the size of dinner plates, from behind, and then a bib.
  suet_seat: { dur: 2.5, pri: 3, sfx: [[0, 'scare_seat'], [0.62, 'scare_bib'], [1.5, 'scare_pat']], frame(t, s) {
    s.view.y = key(t, [0, 0], [0.1, -0.62, 'i'], [0.2, -0.52], [2.1, -0.52], [2.5, -0.4]); s.view.pitch = key(t, [0, 0], [0.09, -0.34, 'o'], [0.4, -0.1], [2.5, -0.06]); s.view.fov = key(t, [0, 0], [0.06, 14, 'o'], [0.5, 2], [2.5, 0]); s.lens(s.camera); const p = s.aspect < 1;
    const down = key(t, [0, 1], [0.075, 0, 'i'], [1.45, 0], [1.53, 0.14], [1.6, 0, 'i'], [1.7, 0.12], [1.78, 0, 'i'], [2.05, 0], [2.4, 1.4, 'i']);
    for (const d of [-1, 1]) s.prop(s.extra('seat' + d, () => hand('cook', d)), { x: d * ((p ? 0.86 : 0.6) + down * 0.1), y: (p ? -0.6 : -0.42) + down * 0.9, z: 0.42, roll: d * 2.75, yaw: d * -0.25, pitch: -0.75, curl: key(t, [0, 0.05], [0.09, 0.42, 'o'], [2.0, 0.36], [2.2, 0.1]), s: p ? 0.6 : 0.95 });
    if (t > 0.6) { const b = s.extra('bib', bib); s.prop(b, { x: 0.03 * Math.sin(t * 7) * (t < 1 ? 1 : 0), y: key(t, [0.6, -2.6], [0.76, -0.62, 'o'], [0.9, -0.86], [2.1, -0.88], [2.45, -1.9]), z: 0.45, pitch: key(t, [0.6, -1.1], [0.8, 0.12, 'o'], [1, -0.18]), roll: 0.05 * Math.sin(t * 9) * (t < 1.1 ? 1 : 0), s: p ? 0.62 : 0.95 }); }
    s.light({ p0: [0, 0.45, -0.05], c0: [2.6, 1.9, 1.1], p1: [-0.5, -0.1, -0.2], c1: [1.2, 0.4, 0.15], amb: [0.07, 0.05, 0.04], rim: [0.8, 0.4, 0.2], gain: 1, far: 0.7 }); s.room(key(t, [0, 0.35], [0.4, 0.62], [2.2, 0.62], [2.5, 1])); s.white(pulse(t, 0, 0.034) * 0.6, [5, 4.2, 3]); s.edge(key(t, [0, 0.7], [0.5, 0.35], [2.5, 0]), [0.05, 0.01, 0]);
    s.shake([[0.07, 1.5, 0.1, 1, 0.05], [1.6, 0.4, 0.2, 1], [1.78, 0.4, -0.2, 1]]);
  } },
  // Something on a shelf has opened its eyes. A glance, and back: you must not look away from her.
  toy_eyes: { dur: 1.0, keep: true, pri: 1, soft: true, sfx: [[0.08, 'scare_toy_eyes']], frame(t, s, o) { const n = Math.min(3, o.n || 1); s.view.yaw = clamp(o.rel || 0, -0.5, 0.5) * key(t, [0, 0], [0.12, 0.8, 'o'], [0.5, 0.8], [0.9, 0]); s.view.fov = key(t, [0, 0], [0.12, -7 - n * 3, 'o'], [0.5, -8 - n * 3], [1, 0]); s.edge(key(t, [0, 0], [0.1, 0.3 + 0.12 * n], [1, 0]), [0.02, 0.01, 0.03]); s.shake([[0.09, 0.15 * n, 0.4, 0.6]]); } },
  // Inspection. A china face comes down into yours, very slowly, and reads you: teeth, hands, shoes. No sound but the porcelain.
  nettle_lean: { dur: 2.7, pri: 2, soft: true, sfx: [[0.15, 'scare_china_creak'], [1.05, 'scare_china_tick'], [1.55, 'scare_china_tick'], [2.05, 'scare_china_tick']], frame(t, s) {
    const h = s.hero('heroNettle'), g = s.gentle ? 0.6 : 1, stp = (a, b, q) => b + (a - b) * Math.exp(-Math.max(0, t - q) * 26); s.view.fov = key(t, [0, 0], [0.9, -5], [2.2, -5], [2.7, 0]); s.lens(s.camera);
    h.set({ split: 0, glow: 0.04, look: t < 1.05 ? [0, 0] : t < 1.55 ? [0.1, -0.5] : t < 2.05 ? [-0.75, -0.35] : [0, 0] });
    s.face(h, { x: key(t, [0, 0.75], [0.95, 0.1], [2.15, 0.08], [2.6, 0.9]), y: key(t, [0, 2.3], [0.95, 0.06], [2.15, 0.04], [2.6, 2.3, 'i']), s: key(t, [0, 0.62], [0.95, 0.8], [2.1, 0.86], [2.6, 0.7]) * g, roll: t < 1.05 ? key(t, [0, -0.9], [0.95, -0.16]) : t < 1.55 ? stp(-0.16, 0.2, 1.05) : t < 2.05 ? stp(0.2, -0.3, 1.55) : stp(-0.3, 0, 2.05), pitch: -0.12, yaw: key(t, [0, -0.3], [0.95, -0.05]) });
    s.light({ p0: [0.18, 0.1, -0.08], c0: [1.7, 1.55, 1.4], p1: [0.6, 0.5, -0.2], c1: [0.5, 0.7, 1.5], amb: [0.05, 0.05, 0.07], rim: [0.35, 0.45, 0.95], gain: key(t, [0, 0.35], [0.9, 1], [2.2, 1], [2.6, 0.4]), far: 0.6 }); s.room(key(t, [0, 1], [0.8, 0.5], [2.1, 0.5], [2.6, 1])); s.edge(key(t, [0, 0], [0.9, 0.55], [2.2, 0.55], [2.7, 0]), [0.01, 0.01, 0.03]);
  } },
  // The lamp gutters. Nine tenths of a second of black ink, and only their eyes in it.
  faces_dark: { dur: 1.15, keep: true, pri: 1, sfx: [[0.02, 'scare_lamp_out'], [0.9, 'scare_gear_ticks']], frame(t, s) { s.black(t < 0.08 ? 0.75 : t < 0.14 ? 0.1 : t < 0.9 ? 0.9 : t < 0.95 ? 0.2 : t < 1.0 ? 0.6 : 0); s.view.fov = key(t, [0, 0], [0.85, -7], [0.93, 5, 'o'], [1.15, 0]); s.shake([[0.92, 0.5, 0.6, 0.5]]); } },
  // Something at your heels gives way, like a stitch.
  shadow_taken: { dur: 1.7, keep: true, pri: 2, sfx: [[0, 'scare_shadow_rip'], [0.5, 'scare_shadow_go']], frame(t, s) { s.view.fov = key(t, [0, 0], [0.4, -6], [0.52, 9, 'o'], [1.6, 0]); s.view.pitch = key(t, [0, 0], [0.35, -0.2], [0.52, -0.05, 'o'], [1.5, 0]); s.view.roll = key(t, [0, 0], [0.42, 0.05], [0.52, -0.08, 'o'], [1.5, 0]); s.shake([[0.02, 0.35, 0.3, 1], [0.5, 1.1, 0.8, 0.5, 0.08]]); s.edge(key(t, [0, 0], [0.4, 0.6], [1.7, 0]), [0.05, 0.02, 0.12]); } },
  // Snip. Right by your ear. Something of yours falls past your eyes.
  snip: { dur: 1.3, pri: 2, keep: true, sfx: [[0, 'scare_snip']], frame(t, s, o) {
    s.lens(s.camera); const p = s.aspect < 1, sh = s.hero('heroThorne').sh, d = (o.n || 1) % 2 ? 1 : -1; sh.shear(key(t, [0, 0.42], [0.07, 0, 'i'], [0.5, 0.02], [0.8, 0.12])); s.prop(sh, { x: d * key(t, [0, 1.5], [0.05, 1.05, 'o'], [0.5, 1.1], [1.0, 2.6, 'i']), y: -0.12, z: 0.38, roll: d * 1.5, yaw: d * 0.45, s: p ? 0.2 : 0.3 });
    if (t > 0.07) for (let i = 0; i < 7; i++) { const u = t - 0.07, f = s.extra('lock' + i, () => lock(i)); s.prop(f, { x: d * (0.5 - i * 0.06) + 0.07 * Math.sin(u * 5 + i * 2), y: 0.42 - u * (0.9 + i * 0.17) - 0.06 * i, z: 0.4, roll: u * (2 + i) + i, yaw: u * 4 + i, s: 0.5 }); }
    s.view.roll = -d * key(t, [0, 0], [0.09, 0.09, 'o'], [0.7, 0]); s.view.yaw = -d * key(t, [0, 0], [0.1, 0.07, 'o'], [0.7, 0]); s.shake([[0.065, 0.7, 0.5, 0.6, 0.04]]);
    s.light({ p0: [0.1, 0.2, -0.1], c0: [1.7, 1.9, 2.5], p1: [0.5, 0.4, -0.2], c1: [0.8, 1, 1.8], amb: [0.08, 0.1, 0.14], gain: 1, far: 0.6 }); s.room(1);
  } },
  hush_balcony: { dur: 4.2, keep: true, pri: 0, soft: true, frame(t, s) { s.view.fov = key(t, [0, 0], [2.2, -5], [4.2, 0]); s.edge(key(t, [0, 0], [1, 0.35], [3.2, 0.35], [4.2, 0]), [0, 0, 0.01]); } },
  // Nothing. The picture only gets a little closer. No sound, on purpose.
  hush_behind: { dur: 9, keep: true, pri: 0, soft: true, frame(t, s) { s.view.fov = key(t, [0, 0], [7, -6], [9, 0]); s.edge(key(t, [0, 0], [3, 0.4], [7, 0.4], [9, 0]), [0, 0, 0.01]); } },
  brass_hand: { dur: 3.4, keep: true, pri: 0, soft: true, frame(t, s) { s.view.fov = key(t, [0, 0], [2.4, -5], [2.55, 5, 'o'], [3.4, 0]); s.shake([[2.42, 0.5, 0.4, 1]]); } },
  cold_door: { dur: 4, keep: true, pri: 0, soft: true, frame(t, s) { s.view.fov = key(t, [0, 0], [3, -5], [4, 0]); s.edge(key(t, [0, 0], [2, 0.35], [4, 0]), [0.02, 0.04, 0.07]); } },
  window_face: { dur: 0.9, keep: true, pri: 1, sfx: [[0.02, 'scare_window']], frame(t, s, o) {
    s.view.yaw = clamp(o.rel || 0, -0.5, 0.5) * key(t, [0, 0], [0.06, 1, 'o'], [0.35, 1], [0.8, 0]); s.view.fov = key(t, [0, 0], [0.05, -13, 'o'], [0.32, -10], [0.9, 0]); s.white(pulse(t, 0, 0.034) * 0.4 + pulse(t, 0.26, 0.017) * 0.25, [3.4, 4, 5.4]); s.shake([[0.03, 0.8, 0.6, 0.6, 0.06]]);
  } },
  waltz_stop: { dur: 2.4, keep: true, pri: 1, soft: true, frame(t, s) { s.view.fov = key(t, [0, 0], [0.12, -4, 'o'], [1.8, -8], [2.4, 0]); s.edge(key(t, [0, 0], [0.15, 0.4], [2, 0.45], [2.4, 0]), [0.01, 0.01, 0.05]); } },
  beast_turn: { dur: 0.6, keep: true, pri: 1, sfx: [[0, 'scare_snap']], frame(t, s, o) { s.view.yaw = clamp(o.rel || 0, -0.3, 0.3) * key(t, [0, 0], [0.05, 1, 'o'], [0.6, 0]); s.view.fov = key(t, [0, 0], [0.04, -9, 'o'], [0.6, 0]); s.shake([[0, 0.8, 0.8, 0.5, 0.04]]); } },
  // You blinked. She did not.
  nettle_blink: { dur: 0.42, keep: true, pri: 1, sfx: [[0, 'scare_blink']], frame(t, s) { s.lids(key(t, [0, 0], [0.07, 1, 'i'], [0.27, 1], [0.4, 0, 'o'])); } },
  hit: { dur: 0.7, keep: true, pri: 2, sfx: [[0, 'scare_hit']], frame(t, s, o) {
    const d = Math.sin(o.rel || 0) >= 0 ? 1 : -1; s.view.roll = d * key(t, [0, 0], [0.05, 0.2, 'o'], [0.6, 0]); s.view.fov = key(t, [0, 0], [0.04, 13, 'o'], [0.6, 0]); s.view.y = key(t, [0, 0], [0.07, -0.18, 'o'], [0.5, 0]);
    s.edge(key(t, [0, 1], [0.12, 0.9], [0.7, 0]), [0.55, 0.01, 0.02]); s.white(pulse(t, 0, 0.017) * 0.5, [4, 2.4, 2]); s.shake([[0, 1.9, d * 0.9, 0.8, 0.05]]);
  } },
  // On the servant stair, from behind, over your shoulder. One finger at a time.
  hand_shoulder: { dur: 2.7, keep: true, pri: 2, soft: true, sfx: [[0.1, 'scare_hand_creep'], [1.45, 'scare_hand_grip'], [2.05, 'scare_hand_gone']], frame(t, s) {
    s.lens(s.camera); const p = s.aspect < 1, h = s.extra('shoulder', () => hand('bone', 1)), gone = key(t, [2.0, 0], [2.2, 1, 'i']), tap = Math.max(0, Math.sin((t - 0.95) * 11)) * (t > 0.95 && t < 1.4 ? 1 : 0);
    s.view.fov = key(t, [0, 0], [1.3, -5], [1.46, -9, 'o'], [2.05, -9], [2.3, 0, 'o']); s.shake([[1.46, 0.35, 0.3, 1], [2.05, 0.7, 0.8, 0.4]]);
    if (t < 2.3) s.prop(h, { x: key(t, [0, p ? 1.75 : 1.45], [0.95, p ? 0.72 : 0.74]) + gone * 0.9, y: key(t, [0, -1.35], [0.95, -0.72], [1.4, -0.76], [1.5, -0.86, 'o']) - gone * 0.7, z: 0.34, roll: 0.95 - 0.12 * smooth(0, 1, t) - gone * 0.8, yaw: 2.75, pitch: 0.65, curl: key(t, [0, 0.02], [0.8, 0.1], [1.4, 0.16], [1.5, 0.42, 'o'], [2.0, 0.44], [2.15, 0.1]) + tap * 0.07, s: p ? 0.62 : 0.82 });
    s.light({ p0: [0.02, 0.22, -0.1], c0: [0.75, 0.85, 1.25], p1: [0.5, -0.1, -0.3], c1: [0.9, 0.55, 0.3], amb: [0.05, 0.06, 0.1], rim: [0.5, 0.6, 1.1], gain: 1, far: 0.6 }); s.room(key(t, [0, 1], [1.2, 0.55], [2.05, 0.5], [2.4, 1]));
    s.edge(key(t, [0, 0], [1.2, 0.5], [2.1, 0.5], [2.6, 0]), [0, 0, 0.01]);
  } },
  // The coats part from the inside. It is only Pip. She was here first.
  wardrobe_pip: { dur: 3.6, pri: 2, soft: true, sfx: [[0.1, 'scare_coats'], [1.0, 'scare_pip_giggle']], frame(t, s) {
    s.lens(s.camera); const p = s.aspect < 1, pip = s.actor('pip'), open = key(t, [0.25, 0], [1.25, 1], [2.7, 1], [3.3, 0]);
    pip.setFace?.('smile'); const pop = key(t, [0.3, -0.42], [1.05, 0, 'b'], [2.75, 0], [3.3, -0.4]);
    pip.pose({ x: 0.02 * Math.sin(t * 2), y: -1.05 + pop, z: p ? -0.92 : -0.72, yaw: PI + 0.18 * Math.sin(t * 1.3), anim: t > 1.25 && t < 2.6 ? 'wave' : 'idle', lit: 0.45, look: { x: 0, y: 0, z: 0 } }, t); s.cast.push(pip.root);
    for (const d of [-1, 1]) { const c = s.extra('coat' + d, () => coat(d)), w = s.tan * s.aspect * 0.5; c.position.set(d * (w * 0.5 + open * Math.min(w * (p ? 1.05 : 0.62), 0.36)) + 0.012 * Math.sin(t * 3 + d) * open, 0, -0.5); c.rotation.set(0, d * open * 0.5, d * 0.05 * open); c.scale.set(Math.max(1, w * 2.4) * (1 - 0.35 * open), 1, 1); if (c.parent !== s.root) s.root.add(c); s.cast.push(c); }
    s.light({ p0: [0, -0.1, lerp(-0.85, -0.62, open)], c0: [2.6, 1.6, 0.75], p1: [0, 0.6, 0.1], c1: [0.14, 0.18, 0.4], amb: [0.05, 0.045, 0.06], rim: [0.5, 0.32, 0.15], gain: key(t, [0, 0.35], [0.9, 1.1], [2.8, 1], [3.4, 0.3]), far: 0.2 });
    s.room(0.02, [0.012, 0.007, 0.004]); s.black(key(t, [0, 1], [0.22, 0], [3.2, 0], [3.55, 1])); s.edge(0.6, [0, 0, 0]);
  } },
  // Something crosses between you and the light.
  shadow_pass: { dur: 0.8, keep: true, pri: 0, soft: true, frame(t, s, o) {
    s.lens(s.camera); const m = s.extra('shade', shade), d = (o.x ?? 0) % 0.02 > 0.01 ? 1 : -1; m.position.set(d * lerp(-1.6, 1.6, t / 0.8) * s.tan * s.aspect * 0.8, -0.06, -0.8); m.rotation.set(0, 0, -d * 0.12); m.scale.setScalar(1); if (m.parent !== s.root) s.root.add(m); s.cast.push(m); s.room(1);
  } },
  // Someone breathes out, just behind your ear.
  breath_neck: { dur: 1.5, keep: true, pri: 0, soft: true, frame(t, s) {
    s.lens(s.camera); const m = s.extra('breath', breath); m.position.set(lerp(0.75, 0.1, smooth(0, 1.5, t)) * s.tan * s.aspect * 0.5, lerp(-0.5, -0.12, t / 1.5) * s.tan * 0.5, -0.5); m.scale.setScalar(0.25 + 0.4 * smooth(0, 1.3, t)); m.material.opacity = 0.17 * smooth(0, 0.25, t) * smooth(1.5, 0.6, t); if (m.parent !== s.root) s.root.add(m); s.cast.push(m); s.room(1); s.shake([[0.1, 0.18, 0.8, 0.2, 0.3]]);
  } },
  mirror_late: { dur: 5.5, keep: true, pri: 0, soft: true, frame(t, s) { s.view.fov = key(t, [0, 0], [3, -5], [5, -5], [5.5, 0]); } },
  portrait_shut: { dur: 3, keep: true, pri: 0, soft: true, frame(t, s) { s.view.fov = key(t, [0, 0], [1.2, -5], [3, 0]); } },
  fifth_doll: { dur: 2.6, keep: true, pri: 0, soft: true, frame(t, s, o) { s.view.fov = key(t, [0, 0], [1.4, -12], [2.2, -12], [2.6, 0]); s.view.yaw = clamp(o.rel || 0, -0.4, 0.4) * key(t, [0, 0], [0.8, 1], [2, 1], [2.6, 0]); s.edge(key(t, [0, 0], [1, 0.4], [2.6, 0]), [0, 0, 0]); } },
  // Taken by the ankle. source 'brass' shows whose hand it is; 'none' leaves you to wonder.
  drag: { dur: 1.7, pri: 3, sfx: [[0, 'scare_brass_grab'], [0.16, 'scare_fall'], [0.62, 'scare_brass_drag']], frame(t, s, o) {
    s.lens(s.camera); const brass = (o.source || 'brass') === 'brass', p = s.aspect < 1, back = t > 0.24 && t < 0.66, g = s.gentle;
    s.view.y = key(t, [0, 0], [0.15, -1.18, 'i'], [1.7, -1.24]); s.view.z = key(t, [0.62, 0], [1.6, 2.6, 'i']) - 0.2 * smooth(0, 0.15, t);
    s.view.pitch = back ? -0.62 : key(t, [0, 0], [0.13, -1.1, 'i'], [0.24, -0.5], [0.66, -0.25], [1.6, -0.1]); s.view.yaw = back ? PI - 0.12 : 0; s.view.roll = back ? 0.14 : key(t, [0, 0], [0.12, 0.35, 'o'], [0.66, -0.12], [1.6, 0.2]) + 0.05 * Math.sin(t * 23) * smooth(0.62, 0.7, t); s.view.fov = key(t, [0, 0], [0.14, 16, 'o'], [0.6, 8], [1.6, 32]);
    if (back && !g) { // look back: your own shoe, and what has it
      const leg = s.extra('leg', kidLeg), j = Math.sin(t * 90) * 0.012; s.prop(leg, { x: 0.05, y: -0.42 + j, z: 0.5, pitch: -0.55, roll: -0.06 + j, s: p ? 0.85 : 1 });
      if (brass) { const b = s.hero('heroGear').hr; s.prop(b, { x: key(t, [0.24, 0.9], [0.33, 0.13, 'o']), y: 0.0 + j, z: 0.46, pitch: 0, roll: 1.25 + j, yaw: PI, curl: key(t, [0.24, 0.05], [0.31, 0.1], [0.36, 0.72, 'b']), s: p ? 0.9 : 1.15 }); }
      s.light({ p0: [0.05, 0.25, -0.22], c0: brass ? [2.8, 1.6, 0.7] : [1.6, 1.5, 1.6], p1: [-0.4, 0.4, 0], c1: [0.5, 0.65, 1.3], rim: [0.4, 0.45, 0.9], gain: key(t, [0.24, 2], [0.34, 1.1]), far: 1.1 });
      s.room(0.08);
    } else if (!back && t > 0.6 && !g) { // forward again: your hands, and the floor going away under them
      for (const d of [-1, 1]) { const q = s.extra('kid' + d, () => hand('kid', d)), c = (t * 3.4 + (d > 0 ? 0.5 : 0)) % 1, reach = c < 0.35 ? c / 0.35 : 1 - (c - 0.35) / 0.65; s.prop(q, { x: d * (p ? 0.5 : 0.36), y: lerp(-1.0, -0.42, reach), z: 0.4, roll: -d * 0.12, pitch: 0.95, yaw: PI, curl: c < 0.3 ? 0.05 : 0.4, s: 0.95 }); }
      s.light({ p0: [0, 0.1, -0.15], c0: [1.7, 1.5, 1.3], c1: [0.5, 0.6, 1.2], gain: key(t, [0.66, 1.2], [1.5, 0.5]) }); s.room(key(t, [0.66, 0.8], [1.5, 0.2]));
    }
    s.edge(key(t, [0.1, 0], [0.2, 0.5, 'o'], [1.5, 1]), [0.02, 0.01, 0.01]); s.iris(t > 0.9 ? key(t, [0.9, 2.4], [1.58, 0.02, 'i']) : 9); s.white(pulse(t, 0, 0.02) * 0.5); s.black(Math.max(pulse(t, 0.235, 0.02), key(t, [1.5, 0], [1.6, 1])));
    s.shake([[0, 1.6, 0.4, 1, 0.05], [0.15, 2.0, 0.2, 1], [0.34, 0.9, 1, 0.3], [0.64, 1.1, 0.4, 1, 0.6]]);
  } },
};
// sound only: answered, so nobody thinks they are missing
export const QUIET = new Set(['steps_behind', 'whisper_name', 'knock_wall', 'chairs', 'fingers_door']);
/** Scares that should not get the general jolt (screen shake, fear flash, buzz). */
export const SOFT = new Set([...Object.entries(CAM).filter(([, d]) => d.soft).map(([k]) => k), ...QUIET, 'snag', 'snag_free']);

/** Briar fingers over the bottom edge of your view. k 0..1 how tight; tear 0..1 once you rip loose; jolt is a kick from each pull. */
export function snagFrame(s, t, k, tear, jolt) {
  s.lens(s.camera); const p = s.aspect < 1, e = tear * tear * (3 - 2 * tear), A = [['s0', 1, 0.62, 0.35, 0], ['s1', -1, -0.55, -0.42, 1.3], ['s2', 1, 0.02, -0.02, 2.6]];
  for (const [id, side, x, roll, ph] of A) {
    const h = s.extra(id, () => hand('briar', side)), w = Math.sin(t * 2.1 + ph) * 0.02 + Math.sin(t * 31 + ph) * 0.012 * k, up = lerp(-1.75, id === 's2' ? -1.08 : -0.86, smooth(0, 0.25, t) * (0.35 + 0.65 * k));
    s.prop(h, { x: x * (p ? 1.25 : 1.05) + e * Math.sign(x || 0.3) * 1.1, y: up + w - jolt * 0.12 - e * 1.3, z: 0.29, roll: roll + w * 2 - e * side * 1.4, pitch: -0.5, yaw: PI, curl: clamp(0.12 + 0.42 * k + jolt * 0.12 - e * 0.5, 0, 1), s: p ? 0.72 : 0.9 });
  }
  s.light({ p0: [0, 0.18, -0.08], c0: [1.1, 1.25, 1.6], p1: [0.5, 0.4, -0.2], c1: [0.6, 0.8, 1.4], amb: [0.07, 0.08, 0.1], rim: [0.45, 0.6, 1.0], gain: 1 - 0.7 * e, far: 0.7 });
  s.room(1 - 0.35 * k * (1 - e), [0, 0, 0]); s.edge((0.35 + 0.45 * k) * (1 - e), [0.012, 0.02, 0.012]); s.view.y -= 0.06 * k * (1 - e); s.view.roll += 0.03 * Math.sin(t * 1.7) * k + jolt * 0.03 - e * (1 - e) * 0.2; s.view.fov += e * (1 - e) * 24;
}

function coat(d) { // half a rail of hanging coats: heavy folds, a lapel and a few buttons
  const geo = m => surface(64, 26, (u, v) => { const x = (u - 0.5) * 0.62, y = 0.6 - v * 1.25, f = Math.sin(u * 40 + d) * 0.02 + Math.sin(u * 17 + v * 2 + d * 2) * 0.035 + Math.sin(u * 71) * 0.006; return [x, y, f * (0.6 + 0.6 * v)]; }, { closed: false });
  const cols = d < 0 ? ['#4a2028', '#28323e', '#5a4a34'] : ['#33402f', '#57302a', '#2c2a44'];
  const g = heroMesh([{ g: geo(0), k: K.cloth, rough: 0.95, color: '#ffffff', paint: (x, y, z, c) => { const i = Math.floor((x / 0.62 + 0.5) * 2.999 + 0.12 * Math.sin(y * 3)); c.set(cols[clamp(i, 0, 2)]); c.multiplyScalar(0.75 + 6 * z); } },
    ...[0, 1, 2].map(i => ({ g: torus(0.011, 0.006, 14, 6), color: '#c8a050', metal: 0.9, rough: 0.3, k: K.metal, p: [-d * 0.2, 0.12 - i * 0.16, 0.055] }))], {}, 1002);
  const o = new THREE.Group(); o.add(g); return o;
}
function shade() { // a soft upright smear, about the size of a person
  const t = once('tex:shade', () => { const c = makeCanvas(128, 256), g = c.getContext('2d'); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(0,0,0,0.94)'; g.beginPath(); g.ellipse(64, 52, 20, 26, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64, 160, 34, 88, 0, 0, 7); g.fill(); return new THREE.CanvasTexture(c); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 1003; m.frustumCulled = false; return m;
}
function breath() { const t = once('tex:breath', () => { const c = makeCanvas(128, 128), g = c.getContext('2d'), R = seeded(4); for (let i = 0; i < 18; i++) { const x = 34 + R() * 60, y = 34 + R() * 60, r = 14 + R() * 20, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,0.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(c); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.8), new THREE.MeshBasicMaterial({ map: t, color: 0xb8c8e8, transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 1003; m.frustumCulled = false; return m; }
function kidLeg() { // pyjama leg and shoe, seen from above by the person they belong to
  const cl = (x, y, z, c) => { c.multiplyScalar(0.7 + 0.3 * (Math.sin(x * 60) > 0 ? 1 : 0.7)); };
  const g = heroMesh([{ g: surface(28, 26, (u, v) => { const a = u * TAU, r = lerp(0.42, 0.24, v) + 0.02 * Math.sin(v * 26 + Math.sin(a) * 2); return [Math.sin(a) * r, lerp(-1.6, 0.42, v), Math.cos(a) * r]; }), k: K.cloth, rough: 0.9, color: '#5a6a9a', paint: cl }, { g: surface(24, 10, (u, v) => { const a = u * TAU, r = 0.17 + 0.02 * Math.sin(v * 3); return [Math.sin(a) * r, lerp(0.35, 0.72, v), Math.cos(a) * r]; }), k: K.cloth, color: '#e8e4da' },
    { g: surface(30, 20, (u, v) => { const a = u * TAU, e = (v - 0.5) * PI; return [Math.sin(a) * Math.cos(e) * 0.24, 0.86 + Math.sin(e) * 0.2, 0.14 + Math.cos(a) * Math.cos(e) * 0.46]; }), k: K.cloth, rough: 0.7, color: '#b83a3a' }, { g: torus(0.3, 0.07, 30, 8).rotateX(PI / 2).scale(0.82, 0.7, 1.5), p: [0, 1.02, 0.14], color: '#f0ece2', rough: 0.7 },
    ...[0, 1, 2].map(i => ({ g: surface(16, 6, (u, v) => [lerp(-0.12, 0.12, u), 0.76 + v * 0.03, 0], { closed: false }).translate(0, -0.06, 0.32 + i * 0.09), color: '#f4f0e6' }))], {}, 1001); const o = new THREE.Group(); o.add(g); return o;
}

// ============================================================ THE ROOM
// make(W, o) -> { update(t, dt, camera) -> still going?, dispose() }.  W: {scene, make(kind, opts), foe(id), puffs, renderer, me, look(id, point), freeze(id), flash()}
const lit = (R, cam, at, off, c0, c1, amb = [0.05, 0.06, 0.1]) => { // light a prop that stands in the room: one lamp near it, one moon above
  const p = at.clone().add(off).applyMatrix4(cam.matrixWorldInverse); R.uP0.value.copy(p); R.uC0.value.setRGB(...c0); R.uP1.value.copy(at.clone().add(V(0.3, 1.2, 0.4)).applyMatrix4(cam.matrixWorldInverse)); R.uC1.value.setRGB(...c1); R.uAmb.value.setRGB(...amb); };

// where the glass is (centres along each wall; the same list world/mansion.js cuts its openings from)
const PANES = { foyer: { S: [-4.2, 4.2] }, parlor: { S: [-15.8, -10.4], W: [7, 13] }, dining: { W: [-5.3, 1.3] }, kitchen: { N: [-16.6, -12.2] }, westhall: { S: [-9] }, nursery: { S: [-20, -14.5], W: [9] }, piproom: { W: [-6, -1], N: [-17] }, easthall: { S: [9], N: [9] }, odette: { S: [14, 20], E: [3.5, 12.5], N: [17] }, library: { S: [11, 17] }, gallery: { N: [9], W: [-17.2] } };
export const WORLD = {
  hush_balcony(W, o) { // the simulation walks her across; without it, she walks herself
    const own = !W.foe('hush'), h = own && W.make('hush'), a = V(-4.6, 5, 14.5), b = V(4.6, 5, 14.5);
    return { update(t, dt) { const head = t > 1.5 && t < 3.1; if (own) h.update(dt, { x: lerp(a.x, b.x, t / 4.1), y: a.y, z: a.z, yaw: -PI / 2, mode: 'patrol', speed: 2.2, lit: 0.55, look: head ? W.eye : null }); W.look('hush', head ? 1 : 0); return t < 4.1; }, dispose() { h?.dispose?.(); W.look('hush', null); } };
  },
  toy_eyes(W, o) { // they stay open until she has gone by
    const e = eyes(W, [1.5, 0.62, 0.08]), S = o.stay || 24; e.mesh.position.set(o.x, o.y, o.z);
    return { update(t) { e.look(t % 7 > 5 ? 0.8 : 0); e.open((t < 0.35 ? Math.floor(smooth(0.08, 0.3, t) * 4) / 4 : smooth(S, S - 0.3, t)) * ((t % 5.3) > 5.15 ? 0 : 1)); return t < S; }, dispose: e.dispose };
  },
  faces_dark(W) { // while the lamp is out, their eyes are the only light, and they are not where you left them
    const L = new Map(); return { update(t) { for (const f of W.foes('face')) { let e = L.get(f); if (!e) { e = eyes(W, [2.6, 0.5, 0.05]); e.mesh.scale.setScalar(1.25); L.set(f, e); } e.mesh.position.set(f.x - Math.sin(f.yaw || 0) * 0.3, (f.y || 0) + 1.32, f.z - Math.cos(f.yaw || 0) * 0.3); e.open(t > 0.1 && t < 0.92 ? 1 : 0); } return t < 1; }, dispose() { for (const e of L.values()) e.dispose(); } };
  },
  shadow_taken(W, o) { // your shadow, stood up without you, and on its way
    const k = W.meChar() || { kind: 'milo' }, c = W.make(k.kind, k), m = bodyMaterial({ ghost: true, glow: 0x1a0c38, rim: 0x7a50e0, rimAmt: 0.9, side: THREE.DoubleSide }); m.color.set(0x030208); const was = []; c.root.traverse(q => { if (q.isMesh || q.isSprite) { was.push([q, q.material, q.castShadow, q.visible, q.renderOrder]); if (q.isSkinnedMesh) { q.material = m; q.castShadow = false; q.renderOrder = 3; } else q.visible = false; } }); c.use(m);
    const to = W.foe('latch') || V(14, 0, -10), dir = Math.atan2(o.x - to.x, o.z - to.z), D = Math.hypot(o.x - to.x, o.z - to.z), qy = new THREE.Quaternion(), qx = new THREE.Quaternion(), Y = V(0, 1, 0), X = V(1, 0, 0);
    return { update(t, dt) { const up = smooth(0.12, 0.5, t), go = smooth(0.55, 2.1, t) ** 1.4, d = go * Math.max(0.5, D - 0.4); c.update(dt, { x: o.x - Math.sin(dir) * d, y: (o.y || 0) + 0.03 + 0.25 * Math.sin(go * PI), z: o.z - Math.cos(dir) * d, yaw: dir, anim: t < 0.55 ? 'scared' : 'dragged', lit: 1, look: null }); c.root.quaternion.copy(qy.setFromAxisAngle(Y, dir + (t < 0.55 ? 0 : PI))).multiply(qx.setFromAxisAngle(X, t < 0.55 ? lerp(-1.5, 0, up) : -0.5 * go)); c.root.scale.setScalar(1 - 0.55 * go); m.userData.u.uFade.value = 0.95 * smooth(0, 0.1, t) * (1 - smooth(1.7, 2.1, t));
      if (t > 0.45 && t - dt <= 0.45) W.bits.burst({ n: 22, x: o.x, y: (o.y || 0) + 0.06, z: o.z, r: 0.25, h: 0.05, colors: ['#0a0614', '#1c1038', '#3a2270'], size: 0.035, speed: 1.5, up: 1.8, floor: o.y || 0, life: 1 }); return t < 2.1; },
      dispose() { for (const [q, mt, cs, v, ro] of was) { q.material = mt; q.castShadow = cs; q.visible = v; q.renderOrder = ro; } const i = c.materials.indexOf(m); if (i >= 0) c.materials.splice(i, 1); m.dispose(); c.root.quaternion.identity(); c.root.scale.setScalar(1); c.dispose(); } };
  },
  hush_spot(W, o) { return { update(t) { W.face('hush', t < 0.7 ? 'scare' : null); return t < 0.75; }, dispose() { W.face('hush', null); } }; },
  cook_there(W, o) { if (W.foe('suet')) return null; const c = W.make('suet'), yaw = W.yawTo(o); return { update(t, dt) { c.update(dt, { x: o.x, y: o.y || 0, z: o.z, yaw, mode: t < 1.2 ? 'idle' : 'listen', lit: 1, look: W.eye }); return t < 3; }, dispose() { c.dispose(); } }; },
  hush_behind(W, o) { // no sound, no movement at all; if you look, and look away, she is not there
    const own = !W.foe('hush'), h = own && W.make('hush'); let seen = 0, yaw = W.yawTo(o), first = true;
    return { update(t, dt, cam) { if (own) { h.update(first ? 0.1 : 0, { x: o.x, y: o.y || 0, z: o.z, yaw, mode: 'still', lit: 0.4 }); first = false; } else W.freeze('hush', 1);
      const v = V(o.x, (o.y || 0) + 1.8, o.z).project(cam), on = v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 1.1; if (on) seen += dt; return t < 14 && !(seen > 0.35 && !on); }, dispose() { h?.dispose?.(); W.freeze('hush', 0); } };
  },
  // Four long fingers fold round the edge of the door. They hold. They let go.
  fingers_door(W, o) {
    let d = null, bd = 1e9; for (const q of DOORS) { const e = Math.hypot(q.x - o.x, q.z - o.z) + (Math.abs(q.y - (o.y || 0)) > 2 ? 50 : 0) - (q.kind === 'arch' ? -3 : 0); if (e < bd) { bd = e; d = q; } }
    const ax = d.axis === 'x', across = ax ? W.eye.z - d.z : W.eye.x - d.x, N = ax ? V(0, 0, Math.sign(across) || 1) : V(Math.sign(across) || 1, 0, 0);
    const e = o.edge || (ax ? Math.sign(W.eye.x - d.x) : Math.sign(W.eye.z - d.z)) || 1, E = (ax ? V(d.x, 0, d.z) : V(d.x, 0, d.z)).add((ax ? V(1, 0, 0) : V(0, 0, 1)).multiplyScalar(e * d.w / 2)), A = (ax ? V(1, 0, 0) : V(0, 0, 1)).multiplyScalar(-e);
    const g = [], X = A.clone().cross(N.clone().negate()), M = new THREE.Matrix4().makeBasis(X, A, N.clone().negate()); let R;
    [[1.95, 0.06, 1], [1.38, -0.1, 0.94]].forEach(([y, roll, s], i) => { const h = hand('bone', i ? -1 : 1, { arm: 0 }); if (i) h.mesh.scale.x = -1; const q = new THREE.Group(); q.add(h); q.quaternion.setFromRotationMatrix(M); q.position.copy(E).addScaledVector(N, 0.1); q.position.y = d.y + y; h.scale.setScalar(U * s * 1.3); h.rotation.z = roll + (i ? 0.05 : -0.12); W.scene.add(q); g.push([h, q]); });
    const all = new THREE.Group(); g.forEach(([, q]) => all.add(q)); W.scene.add(all); R = ownRig(all);
    return { update(t, dt, cam) { g.forEach(([h], i) => { const t0 = t - i * 0.22, out = key(t0, [0, -0.62], [0.3, 0, 'o'], [2.1 + i * 0.2, 0], [2.75 + i * 0.2, -0.66, 'i']); h.position.y = out; h.children[0].material.uniforms.uM.value = clamp(key(t0, [0, 0], [0.28, 0.0], [0.42, 0.15, 'b'], [1.0, 0.1], [1.15, 0.19, 'b'], [2.0, 0.16], [2.3, 0]) + 0.012 * Math.sin(t * 9 + i), 0, 1); });
      lit(R, cam, E.clone().setY(d.y + 1.7), N.clone().multiplyScalar(0.45).addScaledVector(A, 0.35), [1.15, 1.1, 1.35], [0.4, 0.55, 1.2]); return t < 3.3; }, dispose() { W.scene.remove(all); } };
  },
  // It comes out of the picture, slowly, feeling for you.
  brass_hand(W, o) {
    const s = o.x !== undefined && Math.hypot(o.x, o.z + 13.6) < 12 ? ANCHORS.ws_screen : nearAnchor(o, 0.6) || { ...o, ry: 0 }, wall = s === ANCHORS.ws_screen, n = facing(s.ry ?? 0), arm = W.make('arm'), pv = new THREE.Group(); W.scene.add(pv); pv.add(arm.root);
    pv.position.set(s.x, (s.y || 0) + (wall ? 1.55 : 0), s.z).addScaledVector(n, wall ? 0.09 : 0); pv.quaternion.setFromUnitVectors(V(0, 1, 0), wall ? n : V(0, 1, 0)); arm.rig.by.boards.visible = false; let mode = 'rise', T = 0; const glow = W.disc(0.75, 0xffb060); pv.add(glow); glow.rotation.x = -PI / 2; glow.position.y = 0.01;
    return { update(t, dt) { T += dt; const m = t < 2.4 ? 'rise' : t < 3.2 ? 'grab' : 'retract'; if (m !== mode) mode = m; arm.update(mode === 'rise' ? dt * 0.22 : dt, { x: 0, y: 0, z: 0, yaw: wall ? PI : W.yawTo(o), mode, lit: 0.8 }); if (wall) { const R = arm.rig.by, sw = Math.sin(t * 1.3) * 0.12, pull = smooth(2.75, 3.1, t); R.boards.scale.setScalar(0.001); if (t < 3.2) { R.sh.rotation.set(1.3 + 0.1 * Math.sin(t * 0.9) - pull * 0.1, sw, 0); R.el.rotation.x = 0.1 - 0.35 * smooth(1.6, 0, t) - pull * 0.5; R.ha.rotation.set(0.15 * Math.sin(t * 2.1), 0, sw * 1.5); } } glow.material.opacity = 0.75 * smooth(0, 0.6, t) * smooth(4, 3.5, t); return t < 4; }, dispose() { arm.dispose(); W.scene.remove(pv); } };
  },
  // Pressed to the glass for as long as the lightning lasts. The hand stays longer.
  window_face(W, o) {
    let P = null, n = null, bd = 1e9; for (const [room, sides] of Object.entries(PANES)) { const [x0, z0, x1, z1] = ROOMS[room].b, ry = ROOMS[room].y; if (Math.abs((o.y || 0) - ry) > 4.5) continue; for (const [sd, at] of Object.entries(sides)) for (const c of at) { const p = sd === 'S' ? V(c, 0, z1) : sd === 'N' ? V(c, 0, z0) : sd === 'W' ? V(x0, 0, c) : V(x1, 0, c), nn = sd === 'S' ? V(0, 0, -1) : sd === 'N' ? V(0, 0, 1) : sd === 'W' ? V(1, 0, 0) : V(-1, 0, 0), dd = p.distanceTo(V(o.x, 0, o.z)) + ((W.eye.x - p.x) * nn.x + (W.eye.z - p.z) * nn.z > 0 ? 0 : 50); if (dd < bd) { bd = dd; P = p; n = nn; } } }
    if (!P || bd > 9) return null; P.addScaledVector(n, 0.15);
    const h = W.hero('heroHush'), y = Math.floor((o.y || 0) / 5 + 0.2) * 5 + (P.z < -19 && P.x < -11 ? 2.3 : 1.85), yaw = Math.atan2(n.x, n.z), g = h.group; if (!W.busy()) { h.set({ open: 0.55, eye: 1.8, calm: false }); }
    const pr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: handprintTexture(), color: 0xc8dcff, transparent: true, depthWrite: false, opacity: 0 })); pr.position.copy(P).addScaledVector(n, 0.06).add(V(n.z * 0.42, y - 0.12, -n.x * 0.42)); pr.rotation.y = yaw; pr.renderOrder = 6; W.scene.add(pr); W.flash();
    const show = on => { if (W.busy()) return; if (on) { if (g.parent !== W.scene) W.scene.add(g); g.visible = true; g.position.copy(P).addScaledVector(n, -0.02).setY(y); g.rotation.set(0.05, yaw, 0.16); g.scale.setScalar(0.23); for (const [q, d] of [[h.hl, -1], [h.hr, 1]]) { if (q.parent !== W.scene) W.scene.add(q); q.visible = true; q.position.copy(P).addScaledVector(n, 0.06).add(V(n.z * d * 0.42, y - 0.1, -n.x * d * 0.42)); q.rotation.set(0.55, yaw, -d * 0.2); q.scale.setScalar(0.22 * (q.userData.s || 1)); q.curl(0.03); } } else { g.visible = h.hl.visible = h.hr.visible = false; } };
    let on = false;
    return { update(t, dt, cam) { const vis = t < 0.31; if (vis && !W.busy()) { show(on = true); W.rigged = true; rig.uFar.value = 0; rig.uFlat.value = 0; const at = P.clone().setY(y), f = t < 0.05 ? 1.8 : t < 0.12 ? 0.6 : t < 0.26 ? 1.5 : 0.3; rig.uGain.value = f; lit(rig, cam, at, n.clone().multiplyScalar(0.55).add(V(0.25, 0.25, 0)), [3.4, 4.0, 5.4], [2, 2.5, 4], [0.1, 0.12, 0.2]); rig.uRimC.value.setRGB(0.6, 0.8, 1.4); } else if (on) { show(false); on = false; W.rigged = false; h.group.scale.setScalar(U); }
      pr.material.opacity = t < 0.1 ? 0 : 0.5 * smooth(5, 1.2, t); return t < 5; }, dispose() { W.rigged = false; if (on) show(false); g.scale.setScalar(U); W.scene.remove(pr); pr.material.dispose(); pr.geometry.dispose(); } };
  },
  // Cold air on the floor. Behind it, something very big stands up.
  cold_door(W, o) {
    const a = nearAnchor(o, 2.5), n = facing(a?.ry ?? 180), own = !W.foe('suet'), c = own && W.make('suet'), B = V(o.x, o.y || 0, o.z), bits = Array.from({ length: 34 }, (_, i) => ({ u: (i * 0.618) % 1 * 2 - 1, d: (i * 0.377) % 1, v: 0.5 + (i * 0.731) % 1 * 0.8 }));
    return { update(t, dt) { if (own) c.update(dt, { x: B.x - n.x * 0.9, y: B.y - 0.9 * smooth(2.6, 0.6, t), z: B.z - n.z * 0.9, yaw: Math.atan2(-n.x, -n.z), mode: t < 1.4 ? 'sit' : 'idle', lit: 0.02, tint: 0x203050 });
      const f = smooth(0, 0.8, t) * smooth(6, 4, t); for (const b of bits) { const k = (b.d + t * 0.22 * b.v) % 1, x = k * 3.4; W.puffs.add(B.x + n.x * x + n.z * b.u * (0.5 + k), B.y + 0.12 + 0.5 * k * k * b.v, B.z + n.z * x - n.x * b.u * (0.5 + k), 0.7 + k * 1.3, 0.42, 0.52, 0.68, 0.2 * f * Math.min(1, k * 5) * (1 - k)); } return t < 6; }, dispose() { c?.dispose?.(); } };
  },
  // Your reflection is a little behind. Then it waves first.
  mirror_late(W, o) {
    const who = W.meChar(); if (!who || !W.renderer) return null; const a = nearAnchor(o, 1.5), n = facing(a?.ry ?? 0), r = V(n.z, 0, -n.x), w = o.w || 0.86, h = o.h || 0.98, C = V(o.x, (o.y ?? 6.4) - 0.02, o.z).addScaledVector(n, o.d ?? 0.02); // glass faces n; r is its right-hand edge as you stand in front
    const M = W.glass(w, h); M.mesh.position.copy(C); M.mesh.rotation.y = Math.atan2(n.x, n.z); const c = W.make(who.kind, { variant: who.variant, scene: M.scene }), hist = []; if (W.wear()) c.setHat?.(W.wear()); const e = new THREE.Vector3(), q = new THREE.Vector3();
    return { update(t, dt, cam) { const m = W.meNow(); if (!m) return false; hist.push([t, m.x, m.y, m.z, m.face ?? m.yaw, m.anim]); while (hist.length > 2 && hist[1][0] < t - 0.4) hist.shift(); const p = hist[0], wave = t > 2.6 && t < 4.7;
      c.update(dt, { x: p[1], y: p[2], z: p[3], yaw: wave ? Math.atan2(p[1] - C.x, p[3] - C.z) : p[4], anim: wave ? 'wave' : p[5], lit: 1.9, tint: 0xa8b8dc, look: wave ? C : null }); c.setFace?.(wave && t > 3.2 ? 'smile' : null);
      e.copy(cam.position).sub(C); const dn = e.dot(n); if (dn < 0.05) { M.mesh.visible = false; return t < 6; } M.mesh.visible = true; q.copy(cam.position).addScaledVector(n, -2 * dn); // the eye, behind the glass
      const L = e.dot(r), Y = e.y, k = M.cam; k.position.copy(q); k.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r.clone().negate(), V(0, 1, 0), n.clone().negate())); // looking out along n, its right is -r
      k.projectionMatrix.makePerspective(-(w / 2) + L, w / 2 + L, h / 2 - Y, -h / 2 - Y, dn, 12, k.coordinateSystem); k.projectionMatrixInverse.copy(k.projectionMatrix).invert(); k.updateMatrixWorld(true); M.render(W.renderer); M.mesh.material.uniforms.uA.value = smooth(0, 0.5, t) * smooth(6, 5.3, t); return t < 6; }, dispose() { c.dispose(); M.dispose(); } };
  },
  // Second time past: the paint has closed its eyes.
  portrait_shut(W, o) {
    const who = W.meChar(); if (!who || !W.renderer) return null; const a = nearAnchor(o, 1.5), n = facing(a?.ry ?? 90), w = o.w || 1.34, h = o.h || 1.74, M = W.glass(w, h, true); M.mesh.position.set(o.x, (o.y ?? 2.05) + (o.y === undefined ? 0 : 0.55), o.z).addScaledVector(n, o.d ?? 0.09); M.mesh.rotation.y = Math.atan2(n.x, n.z);
    const c = W.make(who.kind, { variant: who.variant, scene: M.scene }); c.setFace?.('asleep'); for (let i = 0; i < 12; i++) c.update(0.05, { x: 0, y: 0, z: 0, yaw: PI + 0.12, anim: 'idle', lit: 1.25, tint: 0xffd8a0, emoteHead: [-0.12, 0, 0.1] });
    const H = c.headWorld(); M.cam.position.set(H.x, H.y - 0.05, H.z + 1.35); M.cam.rotation.set(0, 0, 0); M.cam.fov = 48; M.cam.aspect = w / h; M.cam.near = 0.1; M.cam.far = 10; M.cam.updateProjectionMatrix(); M.cam.updateMatrixWorld(true); M.render(W.renderer); c.dispose();
    return { update(t) { M.mesh.material.uniforms.uA.value = smooth(20, 18, t); return t < 20; }, dispose() { M.dispose(); } };
  },
  waltz_stop(W) { return { update(t) { W.waltz(t < 2); return t < 2.05; }, dispose() { W.waltz(false); } }; },
};
