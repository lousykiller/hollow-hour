// The Hush, Cook Suet, Nanny Nettle, Mr. Latch and the waltzers.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, sphere, Rig, Builder, Poser, skinned, cached,
  bodyMaterial, halo, jointY } from './core.js';
import { Face, facePatch } from './face.js';
import { Character } from './base.js';
import { attachHats } from './hats.js'; import { createHush as createHushPuppet } from './hush.js';
import { createNettle as createNettlePuppet } from './nettle.js'; import { createSuet as createSuetPuppet } from './suet.js'; import { createLatch as createLatchPuppet } from './latch.js';

const PI = Math.PI, TAU = PI * 2;
const col = (h) => new THREE.Color(h);

// ------------------------------------------------------------ shared helpers
function makeRig(extra, a) {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, a.hips, 0, 'YXZ'], ['spine', 'hips', 0, a.spine, 0], ['chest', 'spine', 0, a.chest, 0], ['neck', 'chest', 0, a.neck, 0], ['head', 'neck', 0, a.head, 0, 'YXZ']];
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    d.push(['sh' + S, 'chest', k * a.sh[0], a.sh[1], 0, 'ZXY'], ['el' + S, 'sh' + S, k * a.el[0], a.el[1], 0, 'ZXY'], ['ha' + S, 'el' + S, k * a.ha[0], a.ha[1], 0, 'ZXY'], ['fi' + S, 'ha' + S, k * a.fi[0], a.fi[1], 0, 'ZXY']);
    if (a.th) d.push(['th' + S, 'hips', k * a.th[0], a.th[1], 0, 'ZXY'], ['kn' + S, 'th' + S, k * a.kn[0], a.kn[1], 0], ['ft' + S, 'kn' + S, k * a.ft[0], a.ft[1], 0]);
  }
  return d.concat(extra);
}
function arms(P, S, rx, ry, rz, el, hand = 0, curl = 0) {
  const k = S === 'L' ? -1 : 1;
  P.rot('sh' + S, rx, ry * k, rz * k); P.rot('el' + S, el); P.rot('ha' + S, hand); P.rot('fi' + S, curl);
}
function legs(P, S, th, kn, ft = 0, out = 0) { const k = S === 'L' ? -1 : 1; P.rot('th' + S, th, 0, out * k); P.rot('kn' + S, kn); P.rot('ft' + S, ft); }
function fingers(b, k, at, { len, r, color, spread, n = 4, tile = 'skin', emit = 0, rough = 0.6, claw = 0.35 }) {
  const S = k < 0 ? 'L' : 'R', [x, y] = at, bone = 'fi' + S;
  for (let i = 0; i < n; i++) {
    const z = (i - (n - 1) / 2) * spread, l = len * (1 - 0.16 * Math.abs(i - (n - 1) / 2 + 0.3));
    b.add(tube([[x, y + 0.02, z], [x + k * l * 0.04, y - l * 0.36, z * 1.35], [x - k * l * 0.03, y - l * 0.72, z * 1.6], [x - k * l * claw * 0.6, y - l, z * 1.7]], [r, r * 0.8, r * 0.82, r * 0.55, 0.001], { seg: 7, sides: 5 }), { bone, color, tile, emit, rough });
  }
  b.add(tube([[x - k * r, y + len * 0.22, -spread * 1.2], [x - k * len * 0.22, y + len * 0.04, -spread * 2.6], [x - k * len * 0.3, y - len * 0.32, -spread * 2.8]], [r * 1.25, r, r * 0.6, 0.001], { seg: 6, sides: 5 }), { bone: 'ha' + S, color, tile, emit, rough });
}
const ellFront = (rx, ry, rz) => (x, y) => -rz * Math.sqrt(Math.max(0.03, 1 - (x / rx) ** 2 - (y / ry) ** 2));

// shared update shell
function actor(c, rig, P, fn, { modes, faceFor, omega }) {
  let px = null, pz = 0; c.speed = 0; c.phase = 0;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s);
    let mode = s.mode && modes.includes(s.mode) ? s.mode : s.anim && modes.includes(s.anim) ? s.anim : modes[0];
    c.tick(mode, dt);
    const moved = px === null || dt <= 0 ? 0 : Math.hypot((s.x || 0) - px, (s.z || 0) - pz) / dt;
    px = s.x || 0; pz = s.z || 0;
    c.speed = lerp(c.speed, Math.min(8, s.speed ?? moved), Math.min(1, dt * 6));
    P.begin();
    const key = fn(P, mode, c.time, c.animT, s, dt) ?? mode;
    P.apply(dt, key.key ?? key, key.snap);
    c.after?.(mode, dt, s);
    for (const f of c.faces) f.update(dt, faceFor(mode, s), s.talk || 0, 0, 0);
    c.light(s, dt);
  };
  c.rig = rig; c.poser = P;
}
function lookAt(c, P, s, eyeY, amt = 1) {
  const la = c.lookAngles(s, eyeY); if (!la) return;
  const y = clamp(la[0], -1.3, 1.3), p = clamp(la[1], -0.7, 0.5);
  P.rot('neck', p * 0.3 * amt, y * 0.35 * amt, 0); P.rot('head', p * 0.55 * amt, y * 0.55 * amt, 0);
}
const isScare = (m) => m === 'lunge' || m === 'grab';

// ============================================================ THE HUSH
const HH = 2.43;
function hushFace(g, { expr, blink, open }) {
  const eye = (x, y, rx, ry, a) => { g.fillStyle = a; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
  for (const d of [-1, 1]) { const gr = g.createRadialGradient(128 + d * 50, 112, 4, 128 + d * 50, 112, 44); gr.addColorStop(0, 'rgba(55,45,80,0.75)'); gr.addColorStop(1, 'rgba(55,45,80,0)'); g.fillStyle = gr; g.fillRect(128 + d * 50 - 46, 66, 92, 92); }
  if (expr === 'scare') {
    for (const d of [-1, 1]) {
      eye(128 + d * 49, 108, 30, 38, '#030208');
      g.strokeStyle = 'rgba(10,4,14,0.9)'; for (let i = 0; i < 3; i++) { g.lineWidth = 7 - i * 2; g.beginPath(); g.moveTo(128 + d * (38 + i * 12), 134); g.bezierCurveTo(128 + d * (42 + i * 13), 165, 128 + d * (34 + i * 12), 175, 128 + d * (44 + i * 10), 206 - i * 14); g.stroke(); }
      eye(128 + d * 47, 110, 4.5, 4.5, '#eef4ff');
    }
    // skin stretched across a mouth that is screaming underneath
    const gr = g.createRadialGradient(128, 196, 4, 128, 196, 56); gr.addColorStop(0, '#0a0410'); gr.addColorStop(0.55, 'rgba(30,14,34,0.92)'); gr.addColorStop(1, 'rgba(60,40,70,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(128, 198, 34, 56, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(215,200,215,0.75)'; for (let i = -3; i <= 3; i++) { g.lineWidth = 2.6 - Math.abs(i) * 0.4; g.beginPath(); g.moveTo(128 + i * 9, 158 + Math.abs(i) * 7); g.quadraticCurveTo(128 + i * 3, 198, 128 + i * 10, 240 - Math.abs(i) * 9); g.stroke(); }
    return;
  }
  if (expr === 'sing') {
    for (const d of [-1, 1]) { g.strokeStyle = '#5a3a4a'; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + d * 26, 112); g.quadraticCurveTo(128 + d * 50, 130, 128 + d * 74, 110); g.stroke(); g.lineWidth = 4; g.strokeStyle = 'rgba(90,58,74,0.7)'; g.beginPath(); g.moveTo(128 + d * 26, 82); g.quadraticCurveTo(128 + d * 50, 70, 128 + d * 72, 82); g.stroke(); }
    const r = 11 + open * 12;
    g.fillStyle = '#4a1828'; g.beginPath(); g.ellipse(128, 192, r * 0.85, r, 0, 0, TAU); g.fill(); g.strokeStyle = '#c4687a'; g.lineWidth = 6; g.stroke();
    return;
  }
  const open_ = expr === 'open';
  for (const d of [-1, 1]) {
    if (open_ && !blink) { eye(128 + d * 49, 112, 21, 14, '#0a0712'); eye(128 + d * 49, 112, 3.5, 3.5, '#cfe0ff'); }
    g.strokeStyle = '#2c2238'; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + d * 25, 110); g.quadraticCurveTo(128 + d * 49, open_ ? 90 : 128, 128 + d * 73, 108); g.stroke();
    if (!open_) for (let i = 0; i < 4; i++) { g.lineWidth = 2; g.beginPath(); g.moveTo(128 + d * (34 + i * 11), 120 - Math.abs(i - 1.5) * 2); g.lineTo(128 + d * (36 + i * 13), 131 - Math.abs(i - 1.5) * 3); g.stroke(); }
    g.strokeStyle = 'rgba(70,50,90,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128 + d * 30, 138); g.quadraticCurveTo(128 + d * 50, 150, 128 + d * 70, 136); g.stroke();
  }
  g.strokeStyle = 'rgba(90,70,100,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(108, 196); g.quadraticCurveTo(128, 201, 148, 196); g.stroke();
}
const HUSH_RIG = makeRig([], { hips: 1.38, spine: 1.6, chest: 1.86, neck: 2.16, head: 2.27, sh: [0.23, 2.04], el: [0.36, 1.56], ha: [0.42, 1.06], fi: [0.43, 0.92] });
const hushSkin = (x, y) => y > 1.9 ? ['chest', 'neck', smooth(2.1, 2.2, y)] : y > 1.62 ? ['spine', 'chest', smooth(1.66, 1.88, y)] : ['hips', 'spine', smooth(1.4, 1.62, y)];

function hushGeo() {
  const b = new Builder(HUSH_RIG), R = seeded(9);
  const pale = '#c4c6d6', skin = '#d9d7e2';
  // gown: fitted bodice flowing into a torn skirt with a train
  const prof = [[2.13, 0.09, 0.085, 0], [2.08, 0.24, 0.13, 0], [1.94, 0.235, 0.16, 0], [1.75, 0.155, 0.125, 0], [1.56, 0.13, 0.11, 0], [1.34, 0.215, 0.17, 0.01], [1.0, 0.27, 0.23, 0.05], [0.6, 0.37, 0.34, 0.12], [0.25, 0.52, 0.5, 0.24], [0.03, 0.66, 0.66, 0.38]];
  const at = (t) => { const k = t * (prof.length - 1), i = Math.min(prof.length - 2, k | 0), f = k - i; return prof[i].map((v, j) => lerp(v, prof[i + 1][j], f)); };
  const gown = surface(54, 27, (u, v) => {
    const a = u * TAU, [y, rx, rz, z] = at(v), low = smooth(1.45, 0.2, y);
    const f = 1 + low * (0.14 * Math.sin(a * 11 + y * 3) + 0.08 * Math.sin(a * 23 - y * 5));
    const back = Math.max(0, -Math.cos(a));
    const tear = v > 0.97 ? (Math.sin(a * 27) * 0.5 + 0.5) * 0.16 + Math.abs(Math.sin(a * 7)) * 0.1 : 0;
    return [Math.sin(a) * rx * f, y + tear, -Math.cos(a) * rz * f + z + back * back * low * low * 0.55];
  }, { flip: true, uvScale: [20, 16] });
  b.add(gown, { tile: 'weave', color: pale, skin: hushSkin, flow: (x, y) => smooth(1.3, 0.05, y),
    paint: (x, y, z, c) => { c.lerp(col('#31304a'), smooth(1.25, 0.05, y)); if (y < 0.5) c.multiplyScalar(0.85 + 0.25 * Math.sin(x * 31 + z * 17)); if (y > 1.5 && Math.abs(x) < 0.02 && z < 0) c.multiplyScalar(0.55); } });
  // bodice lacing, high collar, sash tails
  for (let i = 0; i < 6; i++) { const y = 1.62 + i * 0.075, z = -(at((2.13 - y) / 2.1)[2]) - 0.028; for (const d of [-1, 1]) b.add(tube([[-d * 0.035, y, z], [d * 0.035, y + 0.06, z - 0.006]], 0.0065, { seg: 2, sides: 4 }), { color: '#4a4560', skin: hushSkin }); }
  b.add(loft([{ y: 2.11, rx: 0.1, rz: 0.095 }, { y: 2.2, rx: 0.072 }, { y: 2.25, rx: 0.082 }], { seg: 18, capA: false, capB: false, fold: (a) => 1 + 0.08 * Math.sin(a * 12) }), { bone: 'neck', color: '#9a98b0', tile: 'lace' });
  for (const d of [-1, 1]) b.add(tube([[d * 0.04, 1.6, -0.115], [d * 0.14, 1.2, -0.26], [d * 0.2, 0.75, -0.36], [d * 0.34, 0.35, -0.5]], [0.022, 0.035, 0.025, 0.002], { seg: 12, sides: 4, flat: 2.2, normal: [1, 0, 0] }), { color: '#8d8aa8', bone: 'hips', flow: (x, y) => smooth(1.4, 0.3, y) });
  // arms: thin, far too long, sleeves in tatters
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const P = [[2.05, 0.21, 0.078], [1.9, 0.29, 0.056], [1.56, 0.36, 0.043], [1.3, 0.39, 0.032], [1.06, 0.42, 0.027]];
    const sk = jointY('sh' + S, 'el' + S, 1.56, 0.07);
    b.add(loft(P.map(([y, x, r]) => ({ y, x: k * x, rx: r })), { seg: 9, sub: 2 }), { color: skin, tile: 'skin', skin: sk, paint: (x, y, z, c) => { if (y > 1.5) c.set(pale); else c.lerp(col('#5c5478'), smooth(1.35, 1.0, y) * 0.75); } });
    b.add(surface(22, 6, (u, v) => { const a = u * TAU, y = lerp(1.7, 1.2, v) - (v > 0.9 ? Math.abs(Math.sin(a * 4.5)) * 0.2 : 0), r = lerp(0.055, 0.13, v) * (1 + 0.15 * Math.sin(a * 7) * v); return [k * lerp(0.33, 0.4, v) + Math.sin(a) * r, y, Math.cos(a) * r]; }, { flip: false }), { color: '#8b89a6', tile: 'weave', skin: sk, flow: (x, y) => smooth(1.65, 1.1, y) * 0.7 });
    b.add(blob(0.033, 0.075, 0.05, { w: 10, h: 8 }), { bone: 'ha' + S, color: skin, tile: 'skin', p: [k * 0.425, 0.995, 0] });
    fingers(b, k, [k * 0.428, 0.94], { len: 0.34, r: 0.015, color: '#a9a3c0', spread: 0.024, claw: 0.4 });
  }
  // head: long smooth oval, hollow cheeks
  b.add(blob(0.155, 0.205, 0.165, { w: 24, h: 20, deform: (p) => { const t = clamp(-p[1] / 0.2, 0, 1), k = 1 - 0.3 * t * t; const hollow = Math.exp(-((Math.abs(p[0]) - 0.09) ** 2) / 0.0012 - ((p[1] + 0.07) ** 2) / 0.0016); return [p[0] * k * (1 - hollow * 0.09), p[1], p[2] * (1 - hollow * 0.08)]; } }), { bone: 'head', color: skin, tile: 'skin', rough: 0.55, p: [0, HH, 0] });
  // long black-violet hair under the veil
  for (let i = 0; i < 15; i++) {
    const a = 0.85 + i * ((TAU - 1.7) / 14), x = Math.sin(a), z = -Math.cos(a), len = 0.55 + R() * 0.55;
    b.add(tube([[x * 0.08, HH + 0.19, z * 0.09], [x * 0.175, HH + 0.04, z * 0.18], [x * 0.19, HH - len * 0.5, z * 0.19 + 0.02], [x * (0.2 + R() * 0.1), HH - len, z * 0.2 + 0.05]], [0.035, 0.045, 0.028, 0.002], { seg: 8, sides: 5, flat: 1.8, normal: [Math.cos(a), 0, Math.sin(a)] }), { bone: 'head', color: '#171226', tile: 'hair', rough: 0.4, flow: (px, y) => smooth(HH, HH - 1, y) });
  }
  return b.build();
}
function veilGeo() {
  const b = new Builder(HUSH_RIG), N = 44, M = 26;
  const veil = (u, v, k = 1) => {
    const a = u * TAU - PI, fr = (Math.cos(a) + 1) / 2; // 1 = front
    const bottom = lerp(0.6, 1.98, Math.pow(fr, 3));
    let x, y, z, r;
    if (v < 0.4) { const e = (1 - v / 0.4) * PI / 2; r = 0.205 * Math.cos(e) * k; y = HH + 0.015 + 0.232 * Math.sin(e) * k; x = Math.sin(a) * r; z = -Math.cos(a) * r; }
    else {
      const t = (v - 0.4) / 0.6, fold = 1 + 0.13 * Math.sin(a * 13) * t + 0.07 * Math.sin(a * 5 + 2) * t;
      r = (0.205 + t * lerp(0.36, 0.08, Math.pow(fr, 2))) * fold * k; y = lerp(HH + 0.015, bottom, t);
      if (v > 0.97) y += Math.abs(Math.sin(a * 17)) * 0.07;
      x = Math.sin(a) * r; z = -Math.cos(a) * r + (1 - fr) * t * 0.22;
    }
    return [x, y, z];
  };
  const onFace = (x, y) => { const dy = y - HH; let z = -0.165 * Math.sqrt(Math.max(0.05, 1 - (x / 0.155) ** 2 - (dy / 0.205) ** 2));
    z += 0.075 * Math.exp(-(x * x) / 0.0016 - ((dy + 0.095) ** 2) / 0.0036) + 0.045 * Math.exp(-((Math.abs(x) - 0.063) ** 2) / 0.0007 - ((dy - 0.02) ** 2) / 0.0009);
    return z - 0.012; };
  b.add(surface(N, M, (u, v) => veil(u, v), { flip: true, uvScale: [18, 14] }), {
    color: '#dfe2f2', tile: 'lace', skin: (x, y) => y > 2.16 ? ['head', 'head', 1] : ['chest', 'head', smooth(1.75, 2.16, y)],
    flow: (x, y) => smooth(HH - 0.05, 0.75, y),
    morph: (x, y, z) => {
      if (z > -0.03 || y < HH - 0.3 || y > HH + 0.16) return [0, 0, 0];
      const w = smooth(-0.03, -0.13, z) * smooth(HH - 0.3, HH - 0.17, y) * smooth(HH + 0.16, HH + 0.08, y);
      const tx = x * 0.86; return [(tx - x) * w, 0, (onFace(tx, y) - z) * w];
    } });
  // embroidered edge and a circlet of dead flowers
  const edge = []; for (let i = 0; i <= 44; i++) edge.push(veil(i / 44, 0.99, 1.01));
  b.add(tube(edge, 0.008, { seg: 80, sides: 3 }), { bone: 'chest', color: '#ffffff', emit: 0.25, flow: (x, y) => smooth(HH - 0.05, 0.75, y) });
  for (let i = 0; i < 12; i++) { const a = -2.2 + i * 0.4; b.add(blob(0.022, 0.018, 0.022, { w: 7, h: 5, deform: (p, u) => { const n = 1 + 0.35 * Math.sin(u * TAU * 5); return [p[0] * n, p[1], p[2] * n]; } }), { bone: 'head', color: i % 3 ? '#8a7c9a' : '#6a3a52', p: [Math.sin(a) * 0.168, HH + 0.155 + Math.sin(i * 2.3) * 0.012, -Math.cos(a) * 0.168] }); }
  return b.build();
}
function createHush(o) {
  const c = new Character(2.7); c.kind = 'hush';
  const rig = new Rig(HUSH_RIG), geo = cached('hush', hushGeo);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, flow: true, wave: 0.075, rim: 0x9fb8ff, rimAmt: 0.85 }));
  const mesh = skinned(geo, rig, mat); c.body.add(mesh);
  const vm = c.use(bodyMaterial({ ghost: true, side: THREE.DoubleSide, flow: true, suck: true, wave: 0.06, glow: 0x2c3a66, rim: 0xbcd0ff, rimAmt: 0.5 }));
  vm.userData.u.uFade.value = 0.5;
  const veil = new THREE.SkinnedMesh(cached('hushveil', veilGeo), vm); veil.bind(mesh.skeleton, mesh.bindMatrix); veil.boundingSphere = mesh.boundingSphere.clone(); veil.renderOrder = 4; c.body.add(veil);
  const hb = rig.by.head, dy = HH - rig.rest.head.y;
  const front = (x, y) => { const t = clamp(-y / 0.2, 0, 1); return ellFront(0.155 * (1 - 0.3 * t * t), 0.205, 0.165)(x, y); };
  const face = new Face({ drawFn: hushFace }, cached('face:hush', () => facePatch(front, 0.27, -0.19, 0.11, 0.005)), { glow: 0x000000 });
  face.mesh.position.y = dy; hb.add(face.mesh); c.faces.push(face); c.use(face.material);
  c.anchor('head', hb, 0, dy, 0); c.anchor('face', hb, 0, dy, -0.2); c.anchor('handL', rig.by.fiL, 0, -0.12, 0); c.anchor('handR', rig.by.fiR, 0, -0.12, 0); c.anchor('arms', rig.by.chest, 0, -0.2, -0.45);
  const warm = halo(0xffc27a, 3.2, 0); warm.position.y = 2.0; c.body.add(warm); c.own.push(warm.material);
  attachHats(c, hb, dy, 0.82);
  const P = new Poser(rig, 9);
  let suck = 0, sing = 0;
  const modes = ['patrol', 'idle', 'listen', 'chase', 'reach', 'flinch', 'carry', 'still', 'sing', 'lunge', 'grab'];
  actor(c, rig, P, (P, mode, t, at, s, dt) => {
    const br = Math.sin(t * 1.4), tw = Math.pow(Math.max(0, Math.sin(t * 0.83) * Math.sin(t * 2.17)), 6); // sudden twitches
    let hover = 0.06 + br * 0.03;
    const both = (f) => { f('L', -1); f('R', 1); };
    switch (mode) {
      case 'listen':
        P.rot('spine', -0.06); P.rot('neck', 0, 0.2, -0.25); P.rot('head', 0.05, 0.25, -0.55 + tw * 0.15);
        arms(P, 'R', 1.25, -0.3, 0.45, 1.95, 0.2, -0.3); arms(P, 'L', 0.1, 0, 0.18, 0.15, 0, 0.2); hover = 0.05; break;
      case 'chase': {
        const j = Math.sin(t * 27) * 0.02;
        P.rot('hips', -0.22); P.rot('spine', -0.3); P.rot('chest', -0.12); P.rot('neck', 0.3); P.rot('head', 0.3 + j, j, Math.sin(t * 3.1) * 0.14 + tw * 0.4);
        both((S) => { const w = Math.sin(t * 5 + (S === 'L' ? 0 : 2)); arms(P, S, 1.75 + w * 0.14, 0, 0.22 - w * 0.06, 0.3 + w * 0.12, -0.25, -0.35 + w * 0.2); });
        hover = 0.1 + Math.abs(Math.sin(t * 6)) * 0.04; break;
      }
      case 'reach':
        P.rot('hips', -0.1); P.rot('spine', -0.34); P.rot('chest', -0.2, 0.18, 0); P.rot('neck', 0.25); P.rot('head', 0.2, -0.15, 0.3);
        arms(P, 'R', 1.6, 0, 0.05, 0.12, -0.15, -0.2 + br * 0.15); arms(P, 'L', 0.2, 0, 0.3, 0.5, 0, 0.3); P.mov('hips', 0, -0.14, 0); break;
      case 'flinch': {
        const j = Math.sin(t * 45) * 0.03 * Math.exp(-at * 1.5);
        P.rot('hips', 0.1, 0.25, 0); P.rot('spine', 0.3 + j); P.rot('chest', 0.1, 0.3, j); P.rot('head', -0.3, 0.6 + j * 3, 0.2);
        arms(P, 'R', 1.6, -0.75, 0.1, 1.7, 0.3, -0.4); arms(P, 'L', 0.6, 0, 0.9, 1.0, -0.4, -0.5); P.mov('hips', 0, 0, 0.12); break;
      }
      case 'carry':
        P.rot('spine', -0.1); P.rot('neck', -0.15); P.rot('head', -0.38, br * 0.08, 0.18);
        arms(P, 'R', 0.55, -0.55, 0.05, 1.35, -0.1, 0.7); arms(P, 'L', 0.4, -0.55, 0.05, 1.55, -0.1, 0.7); break;
      case 'still':
        P.rot('neck', -0.2); P.rot('head', -0.35, 0, 0); arms(P, 'R', 0.02, 0, 0.1, 0.03, 0, 0.1); arms(P, 'L', 0.02, 0, 0.1, 0.03, 0, 0.1); hover = 0.04; break;
      case 'sing':
        P.rot('spine', 0.08); P.rot('neck', 0.12); P.rot('head', 0.22 + br * 0.05, Math.sin(t * 0.7) * 0.18, Math.sin(t * 0.9) * 0.14);
        both((S) => arms(P, S, 0.75 + br * 0.08, 0.3, 0.55, 0.65, -0.3, 0.1)); hover = 0.16 + br * 0.05; break;
      case 'lunge': {
        const k = smooth(0, 0.14, at), j = Math.sin(t * 49) * 0.05, j2 = Math.sin(t * 61) * 0.04;
        P.mov('hips', 0, -0.34 * k, -0.25 * k); P.rot('hips', -0.3 * k); P.rot('spine', -0.55 * k); P.rot('chest', -0.25 * k, j2, j);
        P.rot('neck', 0.55 * k); P.rot('head', 0.5 * k + j, j2 * 2, 0.2 * Math.sin(t * 17) + j);
        both((S) => arms(P, S, 1.9 + j, 0, 0.75 - smooth(0.1, 0.5, at) * 0.3, 0.75, -0.4, -0.6 + j * 2)); hover = 0; break;
      }
      case 'grab': {
        const k = smooth(0, 0.18, at), close = smooth(0.15, 0.35, at), j = Math.sin(t * 43) * 0.025;
        P.mov('hips', 0, -0.4 * k, -0.2 * k); P.rot('hips', -0.25); P.rot('spine', -0.42 * k); P.rot('chest', -0.2, 0, j); P.rot('neck', 0.4); P.rot('head', 0.38 + j, j, 0.12);
        both((S) => arms(P, S, 1.95, 0.1, 0.42 - close * 0.42, 0.25 + close * 0.35, -0.2, -0.3 + close * 0.9)); hover = 0; break;
      }
      default: // patrol / idle
        P.rot('spine', -0.08 + br * 0.015); P.rot('neck', 0, Math.sin(t * 0.43) * 0.25, 0); P.rot('head', -0.08, Math.sin(t * 0.31) * 0.45, Math.sin(t * 0.53) * 0.12 + tw * 0.5);
        both((S) => { const w = Math.sin(t * 1.1 + (S === 'L' ? 0 : 1.7)); arms(P, S, 0.06 + w * 0.05, 0, 0.14 + w * 0.02, 0.14 + tw * 0.3, 0, 0.15 + w * 0.12); });
    }
    P.mov('root', 0, hover, 0);
    if (s.look) lookAt(c, P, s, 2.3, isScare(mode) ? 0.5 : 1);
    suck += ((mode === 'lunge' ? 1 : mode === 'grab' ? 0.6 : c.forcedFace === 'scare' ? 0.85 : 0) - suck) * Math.min(1, dt * 14);
    sing += ((mode === 'sing' ? 1 : 0) - sing) * Math.min(1, dt * 2);
    vm.userData.u.uSuck.value = suck;
    vm.userData.u.uFade.value = 0.5 - 0.18 * sing;
    const drag = clamp(c.speed * 0.09 + (mode === 'chase' ? 0.14 : 0), 0, 0.5);
    for (const m of [mat, vm]) { m.userData.u.uDrag.value.set(Math.sin(t * 2.2) * 0.02, drag * 0.45, drag); m.userData.u.uRim.value.set(0x9fb8ff).lerp(col('#ffc890'), sing); }
    vm.userData.u.uGlow.value.set(0x2c3a66).lerp(col('#7a4a22'), sing);
    warm.material.opacity = sing * 0.5;
  }, { modes, faceFor: (m) => m === 'sing' ? 'sing' : isScare(m) ? 'scare' : m === 'chase' || m === 'listen' || m === 'reach' ? 'open' : 'neutral' });
  return c;
}

// ============================================================ COOK SUET
const SY = 2.12; // head centre
const SUET_RIG = makeRig([], { hips: 0.92, spine: 1.15, chest: 1.45, neck: 1.82, head: 1.92, sh: [0.66, 1.7], el: [0.9, 1.3], ha: [0.98, 0.9], fi: [0.99, 0.74], th: [0.3, 0.82], kn: [0.34, 0.47], ft: [0.36, 0.15] });
const suetSkin = (x, y) => y > 1.45 ? ['spine', 'chest', smooth(1.45, 1.66, y)] : ['hips', 'spine', smooth(0.98, 1.3, y)];
const STAINS = [[-0.22, 1.12, 0.1, 1], [0.3, 0.86, 0.13, 0.8], [0.05, 1.35, 0.055, 1], [-0.34, 0.72, 0.07, 0.9], [0.18, 1.02, 0.04, 1]];
function stain(x, y, c) {
  for (const [sx, sy, r, k] of STAINS) {
    const d = Math.hypot(x - sx, (y - sy) * 0.8) / (r * (1 + 0.35 * Math.sin(x * 61 + y * 23) * Math.sin(y * 53)));
    if (d < 1) c.lerp(col('#4a1612'), k * smooth(1, 0.55, d));
  }
  if (x > 0.06 && x < 0.1 && y < 1.3 && y > 0.95) c.lerp(col('#4a1612'), 0.7); // run
}
function cleaverParts(b, bone, p, r) {
  const m = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(1, 1, 1));
  const put = (g, o) => { g.applyMatrix4(m); b.add(g, { bone, ...o }); };
  put(loft([{ y: -0.13, rx: 0.038, rz: 0.028 }, { y: 0.12, rx: 0.032, rz: 0.024 }], { seg: 10 }), { color: '#4a2a18', tile: 'leather' });
  for (const y of [-0.07, 0.05]) put(sphere(0.012, 6, 4).translate(0, y, -0.028), { color: '#d8b460', metal: 0.9, rough: 0.3 });
  const sh = new THREE.Shape(); [[-0.045, 0.1], [0.045, 0.1], [0.05, 0.2], [0.3, 0.2], [0.33, 0.3], [0.3, 0.6], [-0.045, 0.57]].forEach((q, i) => i ? sh.lineTo(...q) : sh.moveTo(...q));
  const h = new THREE.Path(); h.absarc(0.02, 0.51, 0.025, 0, TAU, true); sh.holes.push(h);
  const blade = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.012, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, -0.007);
  put(blade, { color: '#aab2bc', tile: 'brushed', metal: 0.9, rough: 0.25, paint: (x, y, z, c) => {} });
  put(blob(0.02, 0.19, 0.012, { w: 8, h: 8 }).translate(0.315, 0.39, 0), { color: '#e8eef4', metal: 1, rough: 0.12 });
  for (const [x, y, s] of [[0.25, 0.32, 0.055], [0.28, 0.42, 0.028], [0.17, 0.26, 0.03]]) for (const z of [-0.017, 0.017]) put(blob(s, s * 0.8, 0.003, { w: 10, h: 6, deform: (v, u) => [v[0] * (1 + 0.4 * Math.sin(u * TAU * 5)), v[1], v[2]] }).translate(x, y, z), { color: '#3e100c', rough: 0.5 });
}
export function createCleaver() {
  const geo = cached('cleaver', () => { const b = new Builder([['c', null, 0, 0, 0]]); cleaverParts(b, 'c', [0, 0, 0], [0, 0, 0]); return b.build(); });
  return new THREE.Mesh(geo, bodyMaterial({ side: THREE.DoubleSide }));
}
function suetGeo() {
  const b = new Builder(SUET_RIG);
  const skin = '#c98a70', shirt = '#cfc4b0', apron = '#e2dac8', trouser = '#3c3a44';
  // enormous torso
  const prof = [{ y: 0.72, rx: 0.42, rz: 0.34 }, { y: 0.95, rx: 0.64, rz: 0.55, z: -0.03 }, { y: 1.18, rx: 0.68, rz: 0.6, z: -0.06 }, { y: 1.45, rx: 0.66, rz: 0.48 }, { y: 1.68, rx: 0.74, rz: 0.42 }, { y: 1.85, rx: 0.52, rz: 0.32 }, { y: 1.95, rx: 0.24, rz: 0.22 }];
  b.add(loft(prof, { seg: 30, sub: 3, fold: (a, y) => 1 + 0.018 * Math.sin(a * 9 + y * 17) }), { tile: 'weave', color: shirt, skin: suetSkin, paint: (x, y, z, c) => { c.multiplyScalar(0.75 + 0.25 * smooth(0.7, 1.7, y)); stain(x, y, c); if (Math.abs(x) > 0.5 && y < 1.65) c.multiplyScalar(0.85); } });
  // apron wrapped round the belly, straps and pocket
  const zr = (y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i].y) { const a = prof[i - 1], c = prof[i], t = (y - a.y) / (c.y - a.y); return [lerp(a.rx, c.rx, t), lerp(a.rz, c.rz, t), lerp(a.z || 0, c.z || 0, t)]; } return [0.24, 0.22, 0]; };
  b.add(surface(22, 20, (u, v) => {
    const y = lerp(1.68, 0.36, v), [rx, rz, z] = zr(Math.max(0.8, y)), wid = lerp(0.6, 1.35, smooth(0.05, 0.4, v));
    const a = (u - 0.5) * 2 * wid, f = 1.035 + 0.025 * Math.sin(a * 11) * v;
    return [Math.sin(a) * rx * f, y, -Math.cos(a) * rz * f + z - 0.015];
  }, { closed: false }), { tile: 'weave', color: apron, skin: suetSkin, paint: (x, y, z, c) => { c.multiplyScalar(0.82 + 0.18 * smooth(0.4, 1.0, y)); stain(x, y, c); } });
  for (const k of [-1, 1]) b.add(tube([[k * 0.34, 1.66, -0.45], [k * 0.34, 1.84, -0.28], [k * 0.22, 1.95, 0.02], [-k * 0.1, 1.55, 0.49], [-k * 0.5, 1.15, 0.42]], 0.034, { seg: 16, sides: 4, flat: 2, normal: [0, 0, 1] }), { color: '#8a6a50', tile: 'leather', skin: suetSkin });
  b.add(blob(0.2, 0.13, 0.03, { e1: 5, e2: 5, w: 14, h: 8 }), { color: '#c8bfaa', tile: 'weave', bone: 'hips', p: [-0.16, 0.8, -0.66], r: [0.05, 0.2, 0], paint: (x, y, z, c) => stain(x, y, c) });
  b.add(tube([[-0.22, 0.82, -0.68], [-0.25, 1.05, -0.73], [-0.29, 1.12, -0.7]], 0.02, { seg: 6, sides: 6 }), { color: '#b9c2cc', metal: 0.9, rough: 0.3, bone: 'hips' });
  b.add(blob(0.052, 0.06, 0.025, { w: 10, h: 8 }), { color: '#b9c2cc', metal: 0.9, rough: 0.3, bone: 'hips', p: [-0.3, 1.16, -0.7] });
  // limbs
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const sk = jointY('sh' + S, 'el' + S, 1.3, 0.11);
    b.add(loft([[1.86, 0.6, 0.13], [1.72, 0.7, 0.24], [1.5, 0.82, 0.2], [1.34, 0.89, 0.17]].map(([y, x, r]) => ({ y, x: k * x, rx: r })), { seg: 16, sub: 2 }), { color: shirt, tile: 'weave', skin: sk });
    b.add(torus(0.17, 0.05, 20, 6), { color: shirt, tile: 'rib', bone: 'sh' + S, p: [k * 0.89, 1.34, 0], r: [PI / 2, k * 0.35, 0] });
    b.add(loft([[1.4, 0.87, 0.15], [1.2, 0.93, 0.18], [1.02, 0.96, 0.14], [0.9, 0.98, 0.1]].map(([y, x, r]) => ({ y, x: k * x, rx: r })), { seg: 14, sub: 2 }), { color: skin, tile: 'skin', skin: sk });
    b.add(blob(0.11, 0.13, 0.13, { e1: 2.5, e2: 2.5, w: 14, h: 10 }), { bone: 'ha' + S, color: skin, tile: 'skin', p: [k * 0.99, 0.82, 0] });
    fingers(b, k, [k * 0.99, 0.74], { len: 0.2, r: 0.038, color: skin, spread: 0.062, claw: 0.55 });
    const kn = jointY('th' + S, 'kn' + S, 0.47, 0.08);
    b.add(loft([[0.95, 0.28, 0.27], [0.7, 0.32, 0.23], [0.45, 0.35, 0.17], [0.2, 0.36, 0.17]].map(([y, x, r]) => ({ y, x: k * x, rx: r })), { seg: 16, sub: 2 }), { color: trouser, tile: 'denim', skin: kn });
    b.add(blob(0.21, 0.13, 0.31, { e1: 2.6, e2: 2.5, w: 18, h: 10 }), { bone: 'ft' + S, color: '#2a1c16', tile: 'leather', rough: 0.55, p: [k * 0.36, 0.14, -0.08] });
    b.add(blob(0.22, 0.04, 0.32, { e1: 4, e2: 2.6, w: 18, h: 5 }), { bone: 'ft' + S, color: '#15100c', p: [k * 0.36, 0.035, -0.08] });
  }
  // neck rolls and the face below the pot
  b.add(loft([{ y: 1.86, rx: 0.33, rz: 0.3 }, { y: 1.93, rx: 0.3 }, { y: 2.02, rx: 0.28 }], { seg: 22, fold: (a, y) => 1 + 0.05 * Math.sin(y * 90) }), { bone: 'neck', color: skin, tile: 'skin' });
  b.add(blob(0.36, 0.33, 0.32, { e1: 2.3, e2: 2.3, w: 28, h: 20 }), { bone: 'head', color: skin, tile: 'skin', p: [0, SY, 0], paint: (x, y, z, c) => { if (y < SY - 0.07 && z < 0) c.lerp(col('#6a5550'), 0.45 * (0.6 + 0.4 * Math.sin(x * 190) * Math.sin(y * 170))); } });
  b.add(blob(0.075, 0.062, 0.07, { w: 12, h: 9 }), { bone: 'head', color: '#c47a68', tile: 'skin', p: [0, SY - 0.02, -0.33] });
  for (const k of [-1, 1]) {
    b.add(blob(0.05, 0.085, 0.07, { w: 10, h: 8 }), { bone: 'head', color: skin, p: [k * 0.365, SY - 0.02, 0.02] });
    b.add(tube([[k * 0.01, SY - 0.068, -0.36], [k * 0.13, SY - 0.062, -0.36], [k * 0.27, SY - 0.09, -0.29], [k * 0.34, SY - 0.2, -0.21]], [0.03, 0.04, 0.022, 0.002], { seg: 10, sides: 7 }), { bone: 'head', color: '#8a847c', tile: 'hair' });
    b.add(blob(0.11, 0.035, 0.05, { w: 10, h: 6 }), { bone: 'head', color: '#8a847c', tile: 'hair', p: [k * 0.13, SY + 0.14, -0.28], r: [0.2, k * 0.35, k * 0.18] });
  }
  return b.build();
}
function potGeo() {
  const b = new Builder([['pot', null, 0, 0, 0]]);
  const copper = { color: '#a85a34', tile: 'brushed', metal: 0.85, rough: 0.33, paint: (x, y, z, c) => { const g = Math.sin(x * 9 + y * 13) * Math.sin(z * 11 - y * 7); if (g > 0.35) c.lerp(col('#3a5a4a'), (g - 0.35) * 0.8); if (y < 0.1) c.multiplyScalar(0.8); } };
  const dent = (a, y) => 1 - 0.09 * Math.exp(-((Math.atan2(Math.sin(a - 4.1), Math.cos(a - 4.1))) ** 2) / 0.12 - ((y - 0.35) ** 2) / 0.02) - 0.07 * Math.exp(-((a - 1.2) ** 2) / 0.2 - ((y - 0.5) ** 2) / 0.015);
  b.add(loft([{ y: 0.06, rx: 0.425 }, { y: 0.1, rx: 0.4 }, { y: 0.56, rx: 0.41 }, { y: 0.63, rx: 0.37 }, { y: 0.66, rx: 0.2 }], { seg: 34, sub: 2, capA: false, fold: dent }), copper);
  b.add(torus(0.428, 0.028, 44, 6), { ...copper, color: '#c87a48', p: [0, 0.062, 0], r: [PI / 2, 0, 0] });
  for (const k of [-1, 1]) {
    b.add(torus(0.12, 0.03, 16, 6, PI), { ...copper, color: '#6a3820', p: [k * 0.4, 0.4, 0], r: [PI / 2, 0, -k * PI / 2] });
    for (const d of [-1, 1]) b.add(sphere(0.03, 8, 6), { ...copper, color: '#e8b060', p: [k * 0.405, 0.4, d * 0.12] });
  }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.add(sphere(0.018, 6, 4), { ...copper, color: '#e8b060', p: [Math.sin(a) * 0.405, 0.14, Math.cos(a) * 0.405] }); }
  // torn slit where something looks out
  b.add(blob(0.11, 0.06, 0.012, { w: 14, h: 8, deform: (p, u) => [p[0], p[1] * (1 + 0.45 * Math.sin(u * TAU * 7)) * (1 - Math.abs(p[0]) * 4), p[2]] }), { color: '#0a0302', rough: 1, p: [-0.12, 0.27, -0.406], r: [0, 0.29, 0.18] });
  return b.build();
}
function suetFace(g, { expr, blink, open, level }) {
  const ell = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
  const kind = expr === 'kind';
  if (kind) for (const d of [-1, 1]) { // only seen once the pot is off
    ell(128 + d * 44, 88, 17, 13, '#f4ece4'); ell(128 + d * 44, 90, 9, 9, '#4a5a70'); ell(128 + d * 44, 90, 4, 4, '#0a0808'); ell(128 + d * 41, 87, 2.5, 2.5, '#fff');
    g.fillStyle = '#b87a62'; g.fillRect(128 + d * 44 - 19, 70, 38, 14 + (blink ? 16 : 0));
    g.strokeStyle = '#3a2018'; g.lineWidth = 4; g.beginPath(); g.moveTo(128 + d * 44 - 18, 84 + (blink ? 16 : 0)); g.lineTo(128 + d * 44 + 18, 84 + (blink ? 16 : 0)); g.stroke();
    g.strokeStyle = 'rgba(90,40,40,0.6)'; g.lineWidth = 3; g.beginPath(); g.arc(128 + d * 44, 94, 18, 0.5, PI - 0.5); g.stroke();
  }
  if (expr === 'scare' || open > 0.1) {
    const w = expr === 'scare' ? 100 : 62, h = expr === 'scare' ? 76 : 20 + open * 30, y = expr === 'scare' ? 176 : 184;
    g.fillStyle = '#240406'; g.beginPath(); g.moveTo(128 - w, y - h * 0.35); g.quadraticCurveTo(128, y - h * 0.62, 128 + w, y - h * 0.35); g.quadraticCurveTo(128 + w * 0.8, y + h, 128, y + h); g.quadraticCurveTo(128 - w * 0.8, y + h, 128 - w, y - h * 0.35); g.fill();
    g.save(); g.clip(); ell(128, y + h * 0.75, w * 0.55, h * 0.42, '#8a2c30');
    const tooth = (x, ty, tw, th, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - tw, ty); g.lineTo(x + tw, ty); g.lineTo(x + tw * 0.4, ty + th); g.lineTo(x - tw * 0.55, ty + th * 0.8); g.fill(); };
    for (let i = 0; i < 9; i++) { const x = 128 - w + 16 + i * (w * 2 - 32) / 8, c = i % 3 === 1 ? '#c8b478' : '#e8dcb8'; if (i !== 6) tooth(x, y - h * 0.52, 9, 16 + (i % 2) * 9, c); tooth(x + 8, y + h * 0.98, 8, -(13 + (i % 3) * 6), c); }
    g.restore(); g.strokeStyle = '#6a241c'; g.lineWidth = 7; g.beginPath(); g.moveTo(128 - w, y - h * 0.35); g.quadraticCurveTo(128, y - h * 0.62, 128 + w, y - h * 0.35); g.quadraticCurveTo(128 + w * 0.8, y + h, 128, y + h); g.quadraticCurveTo(128 - w * 0.8, y + h, 128 - w, y - h * 0.35); g.stroke();
  } else {
    g.strokeStyle = '#5a2420'; g.lineWidth = 9; g.beginPath();
    if (kind) { g.moveTo(94, 180); g.quadraticCurveTo(128, 202, 162, 180); } else { g.moveTo(80, 192); g.quadraticCurveTo(108, 168, 132, 178); g.quadraticCurveTo(160, 188, 180, 174); }
    g.stroke();
    if (!kind) { g.fillStyle = '#e8dcb8'; g.fillRect(104, 172, 13, 13); g.fillRect(146, 182, 11, 10); }
  }
}
function createSuet() {
  const c = new Character(2.78); c.kind = 'suet';
  const rig = new Rig(SUET_RIG), mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x7f9ad0, rimAmt: 0.55 }));
  const mesh = skinned(cached('suet', suetGeo), rig, mat); c.body.add(mesh);
  const hb = rig.by.head, dy = SY - rig.rest.head.y;
  const face = new Face({ drawFn: suetFace }, cached('face:suet', () => facePatch((x, y) => -0.32 * Math.pow(Math.max(0.03, 1 - Math.abs(x / 0.36) ** 2.3 - Math.abs(y / 0.33) ** 2.3), 1 / 2.3), 0.56, -0.315, 0.1, 0.006)), {});
  face.mesh.position.y = dy; hb.add(face.mesh); c.faces.push(face); c.use(face.material);
  // the pot
  const potMat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0xffb070, rimAmt: 0.5 }));
  const pot = new THREE.Mesh(cached('pot', potGeo), potMat); pot.castShadow = true;
  const eyeM = c.use(bodyMaterial({}));
  const eye = new THREE.Mesh(cached('poteye', () => { const b = new Builder([['e', null, 0, 0, 0]]); b.add(blob(0.042, 0.032, 0.014, { w: 14, h: 10 }), { color: '#ffd8a0', emit: 1.1 }); b.add(blob(0.012, 0.022, 0.008, { w: 8, h: 6 }), { color: '#1a0200', p: [0, 0, -0.014] }); return b.build(); }), eyeM);
  eye.position.set(-0.12, 0.27, -0.418); eye.rotation.y = 0.29; eye.visible = false; pot.add(eye);
  const wornPos = V(0, dy + 0.02, 0);
  const wear = () => { pot.position.copy(wornPos); pot.rotation.set(0.04, 0, -0.07); hb.add(pot); };
  wear();
  const cleaver = createCleaver(); c.use(cleaver.material); cleaver.position.set(0, -0.1, -0.02); cleaver.rotation.set(-PI / 2 - 0.3, 0, 0); cleaver.rotation.order = 'XYZ'; rig.by.haR.add(cleaver);
  cleaver.rotateY(PI / 2);
  c.anchor('head', hb, 0, dy, 0); c.anchor('face', hb, 0, dy - 0.05, -0.36); c.anchor('cleaver', rig.by.haR, 0, -0.3, -0.2); c.anchor('pot', pot, 0, 0.3, 0);
  const stars = [0, 1, 2].map(() => { const h = halo(0xffe08a, 0.22, 1); h.visible = false; hb.add(h); c.own.push(h.material); return h; });
  const P = new Poser(rig, 10);
  const modes = ['idle', 'listen', 'walk', 'chase', 'charge', 'stunned', 'sit', 'unmasked', 'throw', 'shrug', 'lunge', 'grab'];
  c.releaseTime = 0.55; let off = false;
  actor(c, rig, P, (P, mode, t, at, s, dt) => {
    const br = Math.sin(t * 1.7), both = (f) => { f('L', 1); f('R', -1); };
    const rest = () => { P.rot('chest', br * 0.025); P.mov('chest', 0, br * 0.012, 0); both((S) => { arms(P, S, 0.05, 0, 0.06 + br * 0.02, 0.25, 0, 0.3); }); };
    const sit = () => { P.mov('hips', 0, -0.36, 0.05); both((S) => legs(P, S, 1.55, -1.5, 0, 0.18)); P.rot('spine', 0.05); };
    const stomp = (rate, A, lean) => {
      c.phase += dt * rate; const ph = c.phase;
      both((S, d) => { const w = Math.sin(ph) * d, lift = Math.max(0, Math.cos(ph) * d); legs(P, S, w * A + lift * 0.35, -lift * 1.0 - 0.1, lift * 0.3, 0.06); });
      P.mov('hips', Math.sin(ph) * 0.09, Math.abs(Math.cos(ph)) * 0.09 - 0.08, 0); P.rot('hips', 0, Math.sin(ph) * 0.12, -Math.sin(ph) * 0.09); P.rot('spine', -lean, 0, Math.sin(ph) * 0.05);
      return ph;
    };
    switch (mode) {
      case 'listen':
        rest(); P.rot('spine', -0.14); P.rot('neck', 0, 0.3, -0.18); P.rot('head', 0.05, 0.3, -0.42 + Math.sin(t * 0.8) * 0.04); arms(P, 'L', 0.9, 0, 0.35, 1.85, 0.2, -0.2); break;
      case 'walk': case 'chase': {
        const run = mode === 'chase', ph = stomp(run ? 7.5 : 4.2, run ? 0.65 : 0.45, run ? 0.28 : 0.1);
        arms(P, 'L', -Math.sin(ph) * 0.5 + (run ? 0.9 : 0), 0, 0.15, run ? 0.9 : 0.3, 0, 0.4);
        arms(P, 'R', run ? 2.3 + Math.sin(ph * 2) * 0.15 : Math.sin(ph) * 0.4 + 0.25, 0, run ? 0.35 : 0.14, run ? 0.9 : 0.55, 0, 0.6);
        P.rot('head', run ? 0.25 : 0.05, 0, Math.sin(ph) * 0.07); break;
      }
      case 'charge': {
        const ph = stomp(11.5, 0.8, 0.75); P.rot('chest', -0.2); P.rot('neck', -0.05); P.rot('head', -0.12, 0, Math.sin(ph * 2) * 0.05);
        both((S, d) => arms(P, S, -0.75 + Math.sin(ph) * 0.25 * d, 0, 0.5, 0.7, 0, 0.5)); break;
      }
      case 'stunned': {
        sit(); P.mov('hips', 0, -0.2, 0); P.rot('spine', 0.18, 0, Math.sin(t * 2.3) * 0.12); P.rot('head', Math.cos(t * 2.3) * 0.22, 0, Math.sin(t * 2.3) * 0.3);
        both((S) => arms(P, S, 0.25, 0, 0.45, 0.35, 0, -0.2)); break;
      }
      case 'sit': case 'unmasked': {
        sit(); const calm = mode === 'unmasked';
        P.rot('chest', br * 0.02 - (calm ? 0.12 : 0)); P.rot('head', calm ? -0.18 + Math.sin(t * 0.6) * 0.03 : 0.05, 0, calm ? 0.12 : 0);
        if (calm) both((S) => arms(P, S, 0.55, -0.35, 0.02, 0.85, 0, 0.5));
        else { const e = Math.max(0, Math.sin(t * 1.8)); arms(P, 'R', 0.6 + e * 0.7, -0.3, 0.05, 1.1 + e * 0.9, 0, 0.6); arms(P, 'L', 0.55, -0.2, 0.05, 0.9, 0, 0.3); }
        break;
      }
      case 'throw': {
        const wind = smooth(0, 0.4, at), fling = smooth(0.42, 0.62, at), back = smooth(0.95, 1.5, at), w = wind * (1 - fling), f = fling * (1 - back);
        P.rot('hips', 0, -0.35 * w + 0.35 * f, 0); P.rot('spine', 0.22 * w - 0.45 * f, -0.3 * w + 0.35 * f, 0); P.rot('head', -0.15 * w + 0.3 * f, 0.4 * w - 0.3 * f, 0);
        arms(P, 'R', 2.9 * w + 1.15 * f, 0, 0.3, 1.35 * w + 0.15 * f, -0.4 * w, 0.6); arms(P, 'L', 1.4 * w - 0.5 * f, 0, 0.35, 0.5, 0, 0.1);
        legs(P, 'L', 0.45 * f + 0.25 * w, -0.3, 0); legs(P, 'R', -0.35 * f, -0.2 - 0.2 * w, 0.2 * f); P.mov('hips', 0, -0.08 * (w + f), -0.15 * f); break;
      }
      case 'shrug': { const k = smooth(0, 0.3, at) * smooth(1.8, 1.4, at); rest(); both((S) => arms(P, S, 0.5 * k, 0, 0.45 * k, 1.35 * k, -0.6 * k, -0.4 * k)); P.mov('chest', 0, 0.08 * k, 0); P.rot('head', 0, 0, 0.3 * k); break; }
      case 'lunge': {
        const k = smooth(0, 0.14, at), j = Math.sin(t * 41) * 0.035;
        P.mov('hips', 0, -0.3 * k, -0.25 * k); P.rot('spine', -0.55 * k); P.rot('chest', -0.2 * k, 0, j); P.rot('neck', 0.35 * k); P.rot('head', 0.35 * k + j, j * 2, j * 3);
        arms(P, 'R', 2.6 - smooth(0.2, 0.45, at) * 1.2, 0, 0.45, 0.9, -0.2, 0.6); arms(P, 'L', 1.7 + j, 0, 0.55, 0.4, -0.4, -0.6); legs(P, 'L', 0.75, -0.9, 0.2, 0.1); legs(P, 'R', -0.15, -0.45, 0.4, 0.12); break;
      }
      case 'grab': {
        const k = smooth(0, 0.2, at), cl = smooth(0.18, 0.36, at), j = Math.sin(t * 37) * 0.025;
        P.mov('hips', 0, -0.36 * k, -0.2 * k); P.rot('spine', -0.45 * k); P.rot('chest', -0.15, 0, j); P.rot('neck', 0.3); P.rot('head', 0.28 + j, j, j * 2);
        both((S) => arms(P, S, 1.9, 0.05, 0.55 - cl * 0.6, 0.35 + cl * 0.45, -0.2, -0.4 + cl * 1.1)); both((S) => legs(P, S, 0.5, -0.8, 0.3, 0.12)); break;
      }
      default: rest(); P.rot('hips', 0, 0, Math.sin(t * 0.6) * 0.03); P.rot('head', 0, Math.sin(t * 0.45) * 0.2, Math.sin(t * 0.7) * 0.06);
    }
    if (s.look && !isScare(mode) && mode !== 'unmasked') lookAt(c, P, s, 2.1, 0.7);
    // pot off
    const nowOff = mode === 'unmasked';
    if (nowOff !== off) { off = nowOff; if (off) { c.body.add(pot); pot.position.set(1.15, 0.0, -0.45); pot.rotation.set(0.0, 0.5, 0); pot.position.y = -0.05; } else wear(); }
    eye.visible = !off && (isScare(mode) || c.forcedFace === 'scare');
    if (!off) { pot.position.y = wornPos.y + (eye.visible ? 0.045 : 0); pot.rotation.x = 0.04 + (eye.visible ? 0.09 : 0); }
    if (eye.visible) eye.scale.set(1, 0.75 + 0.25 * Math.abs(Math.sin(t * 9)), 1);
    cleaver.visible = s.cleaver !== false && !['unmasked', 'sit', 'stunned', 'grab', 'shrug'].includes(mode) && !(mode === 'throw' && at >= c.releaseTime && at < 1.4);
    stars.forEach((h, i) => { h.visible = mode === 'stunned'; const a = t * 3 + i * TAU / 3; h.position.set(Math.cos(a) * 0.55, dy + 0.78 + Math.sin(a * 2) * 0.05, Math.sin(a) * 0.55); });
  }, { modes, faceFor: (m) => isScare(m) ? 'scare' : m === 'unmasked' ? 'kind' : m === 'charge' || m === 'throw' ? 'talk' : 'neutral' });
  return c;
}

// ============================================================ NANNY NETTLE
const NY = 1.79;
const NET_RIG = makeRig([['headL', 'head', 0, NY - 0.2, 0], ['headR', 'head', 0, NY - 0.2, 0], ['skirt', 'hips', 0, 1.03, 0]], { hips: 1.0, spine: 1.12, chest: 1.3, neck: 1.5, head: 1.6, sh: [0.22, 1.42], el: [0.29, 1.12], ha: [0.33, 0.83], fi: [0.335, 0.73], th: [0.1, 0.95], kn: [0.11, 0.53], ft: [0.115, 0.11] });
const NRX = 0.2, NRY = 0.235, NRZ = 0.195;
const zig = (y) => NRX * (0.2 + 0.34 * (y / NRY) + 0.11 * (Math.abs(((y * 17) % 2 + 2) % 2 - 1) - 0.5) * 2);
function nettleGeo() {
  const b = new Builder(NET_RIG);
  const china = '#f0e9e4', dress = '#3c4a72', white = '#e8e4da';
  const porcelain = { color: china, tile: 'glaze', rough: 0.16 };
  // split head
  for (const side of [-1, 1]) {
    const g = surface(16, 30, (u, v) => {
      const a = v * TAU; let x = 0, y = 0, z = 0; let edge = 0;
      for (let i = 0; i < 4; i++) { x = lerp(side * NRX, edge, u); const r = Math.sqrt(Math.max(0, 1 - (x / NRX) ** 2)); y = NRY * r * Math.sin(a); z = NRZ * r * Math.cos(a); edge = clamp(zig(y), -NRX * 0.8, NRX * 0.8); }
      return [x, NY + y, z];
    }, { closed: false, flip: side < 0 });
    b.add(g, { ...porcelain, bone: side < 0 ? 'headL' : 'headR', paint: (x, y, z, c) => { if (Math.abs(x - zig(y - NY)) < 0.008) c.multiplyScalar(0.25); if (z > 0.05) c.lerp(col('#c9b8b4'), 0.3); } });
    // porcelain shards along the break
    for (let i = 0; i < 9; i++) { const y = -0.17 + i * 0.042, r = Math.sqrt(Math.max(0, 1 - (zig(y) / NRX) ** 2 - (y / NRY) ** 2)); b.add(new THREE.ConeGeometry(0.008, 0.045, 4), { ...porcelain, color: '#e8dcc8', bone: side < 0 ? 'headL' : 'headR', p: [zig(y) - side * 0.008, NY + y, -NRZ * r * 0.9], r: [0, 0, side * PI / 2] }); }
  }
  b.add(blob(0.165, 0.2, 0.15, { w: 16, h: 12 }), { bone: 'head', color: '#0b0508', rough: 1, p: [0, NY, 0.012] });
  for (const k of [-1, 1]) b.add(tube([[k * 0.07, NY + 0.16, 0.12], [k * 0.17, NY + 0.06, 0.1], [k * 0.19, NY - 0.09, 0.08], [k * 0.14, NY - 0.17, 0.1]], [0.03, 0.055, 0.045, 0.004], { seg: 9, sides: 6, flat: 1.4 }), { bone: k < 0 ? 'headL' : 'headR', color: '#4a2c20', tile: 'hair', rough: 0.35 });
  b.add(blob(0.11, 0.1, 0.09, { w: 14, h: 10 }), { bone: 'head', color: '#4a2c20', tile: 'hair', p: [0, NY + 0.05, 0.19] });
  // starched cap
  b.add(blob(0.175, 0.11, 0.15, { w: 20, h: 10, deform: (p, u) => { const n = 1 + 0.05 * Math.sin(u * TAU * 12); return [p[0] * n, p[1], p[2] * n]; } }), { bone: 'head', color: white, tile: 'lace', p: [0, NY + 0.2, 0.05], r: [0.3, 0, 0] });
  b.add(torus(0.17, 0.022, 34, 5), { bone: 'head', color: white, tile: 'lace', p: [0, NY + 0.18, 0.035], r: [PI / 2 + 0.3, 0, 0] });
  // neck: stacked china segments
  for (let i = 0; i < 3; i++) b.add(blob(0.05, 0.035, 0.05, { w: 12, h: 8 }), { ...porcelain, bone: 'neck', p: [0, 1.5 + i * 0.045, 0] });
  // bodice, pinafore and long skirt
  const tsk = (x, y) => y > 1.2 ? ['spine', 'chest', smooth(1.2, 1.34, y)] : ['hips', 'spine', smooth(1.02, 1.16, y)];
  b.add(loft([{ y: 1.0, rx: 0.14, rz: 0.11 }, { y: 1.14, rx: 0.12, rz: 0.095 }, { y: 1.34, rx: 0.2, rz: 0.125 }, { y: 1.45, rx: 0.19, rz: 0.11 }, { y: 1.5, rx: 0.07 }], { seg: 24, sub: 2 }), { color: dress, tile: 'stripe', skin: tsk });
  const skirt = (a, v, k = 1) => { const y = lerp(1.04, 0.17, v), r = lerp(0.14, 0.45, Math.pow(v, 0.65)) * (1 + 0.07 * Math.sin(a * 13) * v) * k; return [Math.sin(a) * r, y, -Math.cos(a) * r * 0.85]; };
  b.add(surface(44, 14, (u, v) => skirt(u * TAU, v), { flip: true, uvScale: [20, 9] }), { color: dress, tile: 'stripe', bone: 'skirt', paint: (x, y, z, c) => c.multiplyScalar(0.62 + 0.4 * smooth(0.2, 1.0, y)) });
  b.add(surface(20, 14, (u, v) => skirt((u - 0.5) * 1.9, v * 0.9, 1.045), { closed: false }), { color: white, tile: 'lace', bone: 'skirt', paint: (x, y, z, c) => { c.multiplyScalar(0.72 + 0.28 * smooth(0.3, 1.0, y)); if (Math.hypot(x - 0.14, y - 0.55) < 0.07 * (1 + 0.3 * Math.sin(x * 90) * Math.sin(y * 80))) c.lerp(col('#6a3a22'), 0.75); } });
  b.add(blob(0.11, 0.11, 0.02, { e1: 4, e2: 4, w: 14, h: 8 }), { color: white, tile: 'lace', bone: 'chest', p: [0, 1.3, -0.13], r: [0.1, 0, 0] });
  b.add(torus(0.135, 0.022, 26, 5), { color: white, bone: 'hips', p: [0, 1.04, 0], r: [PI / 2, 0, 0], s: [1, 0.82, 1] });
  b.add(torus(0.085, 0.022, 24, 5), { color: white, tile: 'lace', bone: 'chest', p: [0, 1.485, 0], r: [PI / 2, 0, 0] });
  b.add(blob(0.03, 0.038, 0.014, { w: 10, h: 8 }), { color: '#8a2c3a', rough: 0.2, bone: 'chest', p: [0, 1.445, -0.11] });
  // jointed doll limbs
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const ball = (x, y, r, bone) => { b.add(blob(r, r, r, { w: 12, h: 9 }), { ...porcelain, color: '#d8cfc8', bone, p: [k * x, y, 0] }); b.add(torus(r * 1.02, 0.004, 14, 3), { bone, color: '#4a3a3a', p: [k * x, y, 0], r: [0, PI / 2, 0] }); };
    const seg = (x0, y0, x1, y1, r0, r1, bone, o) => b.add(tube([[k * x0, y0, 0], [k * lerp(x0, x1, 0.5), lerp(y0, y1, 0.5), 0], [k * x1, y1, 0]], [r0, r0 * 1.02, r1], { seg: 6, sides: 9 }), { bone, ...o });
    b.add(blob(0.085, 0.09, 0.085, { w: 14, h: 10, deform: (p, u) => { const n = 1 + 0.06 * Math.sin(u * TAU * 8); return [p[0] * n, p[1], p[2] * n]; } }), { color: dress, tile: 'stripe', bone: 'sh' + S, p: [k * 0.225, 1.41, 0] });
    seg(0.235, 1.37, 0.285, 1.15, 0.045, 0.036, 'sh' + S, porcelain); ball(0.29, 1.12, 0.042, 'el' + S);
    seg(0.295, 1.09, 0.325, 0.87, 0.04, 0.026, 'el' + S, porcelain); ball(0.33, 0.83, 0.03, 'ha' + S);
    b.add(blob(0.022, 0.05, 0.038, { w: 10, h: 8 }), { ...porcelain, bone: 'ha' + S, p: [k * 0.333, 0.775, 0] });
    fingers(b, k, [k * 0.335, 0.745], { len: 0.17, r: 0.0115, color: china, spread: 0.019, tile: 'glaze', rough: 0.2, claw: 0.2 });
    seg(0.1, 0.93, 0.11, 0.56, 0.06, 0.045, 'th' + S, porcelain); ball(0.11, 0.53, 0.048, 'kn' + S); seg(0.11, 0.5, 0.115, 0.14, 0.045, 0.03, 'kn' + S, porcelain); ball(0.115, 0.11, 0.032, 'ft' + S);
    b.add(blob(0.062, 0.042, 0.11, { e2: 2.4, w: 12, h: 9 }), { color: '#14101a', rough: 0.18, bone: 'ft' + S, p: [k * 0.115, 0.055, -0.035] });
    b.add(torus(0.042, 0.01, 12, 4), { color: '#14101a', rough: 0.18, bone: 'ft' + S, p: [k * 0.115, 0.095, -0.02], r: [PI / 2 - 0.4, 0, 0] });
  }
  return b.build();
}
function nettleFace(g, { expr, blink, lx, level }) {
  const ell = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
  const scare = expr === 'scare', calm = expr === 'calm';
  for (const d of [-1, 1]) { const gr = g.createRadialGradient(128 + d * 72, 150, 2, 128 + d * 72, 150, 30); gr.addColorStop(0, 'rgba(214,70,90,0.8)'); gr.addColorStop(1, 'rgba(214,70,90,0)'); g.fillStyle = gr; g.fillRect(128 + d * 72 - 32, 118, 64, 64); }
  for (const d of [-1, 1]) {
    const x = 128 + d * 45, y = 104;
    const gr = g.createRadialGradient(x, y, 16, x, y, 46); gr.addColorStop(0, 'rgba(80,50,70,0.55)'); gr.addColorStop(1, 'rgba(80,50,70,0)'); g.fillStyle = gr; g.fillRect(x - 46, y - 46, 92, 92);
    if (calm) { g.strokeStyle = '#2a1a20'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 24, y); g.quadraticCurveTo(x, y + 18, x + 24, y); g.stroke(); continue; }
    ell(x, y, 26, scare ? 34 : 29, scare ? '#0a0306' : '#f8f4f0');
    if (scare) { ell(x + lx * 5, y + 2, 4, 4, '#ffb46a'); }
    else { ell(x + lx * 8, y + 2, 16, 17, '#2f6a78'); ell(x + lx * 8, y + 2, 7, 8, '#05070a'); ell(x + lx * 8 - 6, y - 5, 4.5, 4.5, '#fff'); }
    g.strokeStyle = '#1a0c10'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 27, scare ? 35 : 30, 0, PI * 1.02, PI * 1.98); g.stroke();
    for (let i = 0; i < 6; i++) { const a = PI * (1.12 + i * 0.152); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x + Math.cos(a) * 27, y + Math.sin(a) * 30); g.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 44); g.stroke(); }
    for (let i = 0; i < 4; i++) { const a = PI * (0.25 + i * 0.17); g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(a) * 27, y + Math.sin(a) * 30); g.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 39); g.stroke(); }
    g.strokeStyle = 'rgba(80,45,40,0.8)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - d * 24, y - 48 - (scare ? -6 : 0)); g.quadraticCurveTo(x, y - (scare ? 46 : 60), x + d * 24, y - 50); g.stroke();
  }
  if (scare) {
    g.fillStyle = '#12040a'; g.beginPath(); g.moveTo(58, 160); g.lineTo(100, 174); g.lineTo(128, 168); g.lineTo(158, 176); g.lineTo(200, 156); g.lineTo(178, 222); g.lineTo(146, 246); g.lineTo(108, 244); g.lineTo(76, 216); g.closePath(); g.fill();
    g.strokeStyle = '#1a0c10'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#e8dcc8';
    for (let i = 0; i < 9; i++) { const x = 76 + i * 13; g.beginPath(); g.moveTo(x, 169); g.lineTo(x + 8, 172); g.lineTo(x + 3, 188); g.fill(); g.beginPath(); g.moveTo(x + 2, 232); g.lineTo(x + 11, 233); g.lineTo(x + 6, 216); g.fill(); }
  } else {
    g.fillStyle = '#9a1c30'; g.beginPath(); g.moveTo(108, 186); g.quadraticCurveTo(118, 174, 128, 183); g.quadraticCurveTo(138, 174, 148, 186); g.quadraticCurveTo(128, 204, 108, 186); g.fill();
    g.strokeStyle = '#5a0c18'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(106, 185); g.quadraticCurveTo(128, 190 - (calm ? -4 : 0), 150, 185); g.stroke();
  }
  // cracks spread with every look back
  const crack = (pts, w) => { g.strokeStyle = 'rgba(30,18,22,0.85)'; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
  crack([[84, 8], [94, 34], [78, 56], [88, 70]], 2.6); crack([[186, 190], [196, 210], [188, 228], [200, 250]], 2.2);
  if (level > 0 || scare) { crack([[94, 34], [118, 46], [122, 62]], 2); crack([[46, 120], [22, 134], [30, 158], [10, 170]], 2.6); crack([[196, 80], [222, 74], [232, 92], [254, 88]], 2.2); }
  if (level > 1 || scare) { crack([[30, 158], [50, 182], [44, 206], [62, 232]], 2.4); crack([[88, 70], [70, 82], [52, 78]], 2); crack([[122, 214], [130, 232], [122, 254]], 2.6); }
  if (level > 2 || scare) { crack([[222, 74], [214, 44], [226, 22]], 2); crack([[62, 232], [94, 240], [106, 254]], 2); crack([[46, 120], [56, 94], [40, 70], [48, 40]], 2.6); }
}
function splitPatch(side) {
  const w = 0.36, y0 = -0.2, y1 = 0.14, front = ellFront(NRX, NRY, NRZ);
  const g = surface(9, 20, (u, v) => { const y = y0 + (y1 - y0) * v, edge = zig(y), x = lerp(side * w / 2, edge, u); return [x, NY + y, front(x, y) - 0.004]; }, { closed: false, flip: side > 0 });
  const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 1 - (p.getX(i) / w + 0.5), (p.getY(i) - NY - y0) / (y1 - y0));
  g.translate(0, -(NY - 0.2), 0); return g;
}
function createNettle() {
  const c = new Character(2.12); c.kind = 'nettle';
  const rig = new Rig(NET_RIG), mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x9ab8ff, rimAmt: 0.55 }));
  const mesh = skinned(cached('nettle', nettleGeo), rig, mat); c.body.add(mesh);
  const face = new Face({ drawFn: nettleFace }, cached('face:nettleL', () => splitPatch(-1)), {});
  const half2 = new THREE.Mesh(cached('face:nettleR', () => splitPatch(1)), face.material); half2.renderOrder = 3;
  rig.by.headL.add(face.mesh); rig.by.headR.add(half2); c.faces.push(face); c.use(face.material);
  // the thing behind the face
  const em = c.use(bodyMaterial({}));
  const inner = new THREE.Mesh(cached('nettleeye', () => { const b = new Builder([['e', null, 0, 0, 0]]); b.add(sphere(0.022, 12, 8), { color: '#ffb060', emit: 2 }); b.add(sphere(0.008, 8, 6), { color: '#100000', p: [0, 0, -0.019] }); for (let i = 0; i < 7; i++) b.add(new THREE.ConeGeometry(0.007, 0.028, 4), { color: '#e8dcc0', p: [-0.04 + i * 0.012, -0.11, 0], r: [PI, 0, 0] }); return b.build(); }), em);
  const dy = NY - rig.rest.head.y; inner.position.set(0.035, dy + 0.02, -NRZ * 0.86); rig.by.head.add(inner);
  c.anchor('head', rig.by.head, 0, dy, 0); c.anchor('face', rig.by.head, 0, dy, -0.22); c.anchor('handL', rig.by.haL, 0, -0.05, 0); c.anchor('handR', rig.by.haR, 0, -0.05, 0);
  attachHats(c, rig.by.head, dy, 0.9);
  const P = new Poser(rig, 12);
  const modes = ['idle', 'watched', 'frozen', 'inspect', 'lean', 'scuttle', 'curtsy', 'rest', 'lunge', 'grab'];
  let poseN = 0, last = '', crk = 0, openK = 0, sk = 1;
  c.after = (mode, dt) => { // the stiff skirt folds instead of sinking through the floor
    sk += ((mode === 'rest' ? 0.13 : mode === 'scuttle' ? 0.6 : 1) - sk) * Math.min(1, dt * 10);
    rig.by.skirt.scale.set(1 + (1 - sk) * 0.4, sk, 1 + (1 - sk) * 0.4);
  };
  const POSES = [
    (P) => { P.rot('head', 0.05, 0, 1.25); arms(P, 'R', 1.55, 0, 0.05, 0.05, -0.3, -0.3); arms(P, 'L', -0.2, 0, 0.3, 0.1); P.rot('spine', -0.15); },
    (P) => { P.rot('hips', 0, 0.2, 0.12); P.rot('spine', -0.5, 0, -0.2); P.rot('neck', 0.4); P.rot('head', 0.35, -0.3, -0.5); arms(P, 'R', 1.9, 0, 0.55, 0.5, -0.5, -0.6); arms(P, 'L', 1.5, 0, 0.4, 0.9, -0.3, -0.6); P.mov('hips', 0, -0.18, -0.1); legs(P, 'L', 0.7, -0.8, 0.1); legs(P, 'R', -0.3, -0.2, 0.4); },
    (P) => { P.rot('spine', 0.35); P.rot('neck', -0.3); P.rot('head', -0.2, 0.5, -0.9); arms(P, 'R', 0.3, 0, 2.7, 0.9, 0.7, 0.8); arms(P, 'L', -0.5, 0, 0.7, -0.9, 0.5); legs(P, 'R', 0.9, -1.6, 0.3); P.mov('hips', 0, -0.05, 0); },
    (P) => { P.rot('hips', 0, 0.55, 0); P.rot('spine', -0.2, 0.35, 0); P.rot('head', 0.1, -0.95, 0.55); arms(P, 'R', 1.2, -0.5, 0.1, 2.1, 0.3, 0.5); arms(P, 'L', 0.9, 0, 1.35, 0.3, -0.7, -0.8); },
    (P) => { P.mov('hips', 0, -0.5, 0); P.rot('spine', -0.55); P.rot('neck', 0.55); P.rot('head', 0.45, 0, 0.3); legs(P, 'L', 1.5, -2.2, 0.6, 0.5); legs(P, 'R', 1.5, -2.2, 0.6, 0.5); arms(P, 'L', 1.0, 0, 0.9, 1.0, 0.6, -0.6); arms(P, 'R', 1.0, 0, 0.9, 1.0, 0.6, -0.6); },
    (P) => { P.rot('head', -0.25, 0, -0.35); arms(P, 'R', 2.1, -0.4, 0.15, 1.9, -0.2, 0.9); arms(P, 'L', 2.1, -0.4, 0.15, 1.9, -0.2, 0.9); }, // hiding her eyes
    (P) => { P.rot('hips', 0, 0, 0.2); P.rot('spine', 0, 0, -0.35); P.rot('head', 0, 0, 0.5); arms(P, 'R', 0.2, 0, 2.3, 0.6, 0, -0.5); arms(P, 'L', 0.3, 0, 0.7, 1.7, 0, 0.4); legs(P, 'L', 0.1, -0.1, 0, 0.5); }, // caught mid-dance
  ];
  actor(c, rig, P, (P, mode, t, at, s, dt) => {
    const watched = mode === 'watched' || mode === 'frozen';
    if (watched && last !== 'watched') poseN++;
    last = watched ? 'watched' : mode;
    const br = Math.sin(t * 1.2), both = (f) => { f('L', 1); f('R', -1); };
    let key = mode, snap = false;
    crk = s.crack !== undefined ? clamp(s.crack, 0, 1) : crk;
    switch (mode) {
      case 'watched': case 'frozen': { const i = (s.pose ?? poseN) % POSES.length; POSES[i](P); key = 'w' + i + ':' + poseN; snap = true; break; }
      case 'scuttle': {
        c.phase += dt * 15; const ph = c.phase, tick = Math.floor(t * 3.3);
        P.mov('hips', Math.sin(ph) * 0.03, -0.5 + Math.abs(Math.sin(ph)) * 0.04, 0.05); P.rot('hips', -1.25, 0, Math.sin(ph) * 0.12); P.rot('spine', -0.12); P.rot('chest', 0.05, Math.sin(ph) * 0.18, 0);
        P.rot('neck', 0.8); P.rot('head', 0.75, 0, (tick % 3 - 1) * 1.1);
        both((S, d) => { const w = Math.sin(ph) * d, l = Math.max(0, Math.cos(ph) * d); arms(P, S, 1.25 + w * 0.55 + l * 0.2, 0, 0.75 + l * 0.2, 0.55 + l * 0.6, -0.5, -0.5); legs(P, S, 1.0 - w * 0.5, -1.1 - l * 0.7, 0.5, 0.75); });
        break;
      }
      case 'inspect': { // down the line of beds: hands folded behind, tiny steps, only the head goes from child to child
        c.phase += dt * (1.5 + c.speed * 5); const ph = c.phase, l = Math.floor(t * 0.8), peck = smooth(0, 0.08, t * 0.8 % 1);
        P.mov('hips', Math.sin(ph) * 0.012, Math.abs(Math.sin(ph)) * 0.012, 0); P.rot('spine', -0.16 + br * 0.01); P.rot('neck', 0.1); both((S, d) => { arms(P, S, -0.5, 0.75, 0.1, 0.55, 0, 0.3); legs(P, S, Math.sin(ph) * d * 0.16, -0.05 - Math.max(0, Math.cos(ph) * d) * 0.2, 0, 0.04); });
        P.rot('head', -0.24, lerp([0.5, -0.4, 0.15, -0.6][l % 4], [-0.4, 0.15, -0.6, 0.5][l % 4], peck), lerp([0.1, 0.35, -0.2, 0.5][l % 4], [0.35, -0.2, 0.5, 0.1][l % 4], peck)); break;
      }
      case 'lean': { // folds in half until her face is level with yours, slowly, then tilts
        const k = smooth(0, 1.1, at), w = smooth(1.3, 1.7, at);
        P.mov('hips', 0, -0.06 * k, 0.22 * k); P.rot('hips', -0.34 * k); P.rot('spine', -0.62 * k); P.rot('chest', -0.24 * k); P.rot('neck', 0.55 * k, 0, 0); P.rot('head', 0.4 * k, 0, 0.95 * w + br * 0.02);
        both((S) => arms(P, S, -0.45 - 0.15 * k, 0.75, 0.1, 0.55, 0, 0.3)); both((S) => legs(P, S, 0.36 * k, -0.04 * k)); break;
      }
      case 'curtsy': {
        const k = smooth(0, 0.6, at) * smooth(2.4, 1.7, at);
        P.mov('hips', 0, -0.25 * k, 0); P.rot('spine', -0.28 * k); P.rot('head', -0.3 * k, 0, 0.2 * k); both((S) => arms(P, S, 0.15 * k, 0, 0.15 + 0.75 * k, 0.25, 0.3 * k, 0.3)); legs(P, 'L', 0.55 * k, -0.9 * k, 0.35 * k); legs(P, 'R', -0.45 * k, -0.55 * k, 0.8 * k); break;
      }
      case 'rest': {
        P.mov('hips', 0, -0.82, 0.05); both((S) => legs(P, S, 1.55, -0.1, -0.15, 0.14)); P.rot('spine', -0.05); P.rot('head', -0.3 + br * 0.03, 0, 0.35); both((S) => arms(P, S, 0.42, -0.2, 0.08, 0.55, 0, 0.4)); break;
      }
      case 'lunge': {
        const k = smooth(0, 0.12, at), j = Math.sin(t * 53) * 0.04;
        P.mov('hips', 0, -0.2 * k, -0.3 * k); P.rot('hips', -0.25 * k); P.rot('spine', -0.45 * k); P.rot('neck', 0.45 * k); P.rot('head', 0.35 * k + j, j, 0.45 * Math.sin(t * 7) + j);
        both((S) => arms(P, S, 1.75 + j, 0, 0.8 - smooth(0.1, 0.4, at) * 0.35, 0.9, -0.5, -0.7 + j)); legs(P, 'L', 0.8, -0.9, 0.2); legs(P, 'R', -0.4, -0.3, 0.5); break;
      }
      case 'grab': {
        const k = smooth(0, 0.18, at), cl = smooth(0.15, 0.3, at), j = Math.sin(t * 47) * 0.02;
        P.mov('hips', 0, -0.24 * k, -0.2 * k); P.rot('spine', -0.35 * k); P.rot('neck', 0.3); P.rot('head', 0.22 + j, 0, 0.3 + j);
        both((S) => arms(P, S, 1.85, 0.05, 0.36 - cl * 0.36, 0.3 + cl * 0.3, -0.3, -0.5 + cl * 1.2)); break;
      }
      default:
        P.rot('head', -0.05, Math.sin(t * 0.5) * 0.2, 0.22 + br * 0.03); P.rot('spine', br * 0.015);
        both((S) => arms(P, S, 0.45, -0.55, 0.02, 0.85, 0, 0.6));
    }
    if (s.look && (mode === 'idle' || mode === 'scuttle')) lookAt(c, P, s, 1.79, 0.8);
    const scare = isScare(mode) || c.forcedFace === 'scare';
    const k = scare ? Math.max(0.75, crk) : mode === 'rest' ? 0 : crk;
    openK += (k - openK) * Math.min(1, dt * (scare ? 16 : watched ? 40 : 8));
    P.rot('headL', 0, 0, openK * 0.3); P.mov('headL', -openK * 0.045, 0, 0); P.rot('headR', 0, 0, -openK * 0.3); P.mov('headR', openK * 0.045, 0, 0);
    inner.visible = openK > 0.04; inner.position.z = -NRZ * (0.8 + openK * 0.15);
    face.level = Math.min(3, Math.floor(crk * 4));
    return { key, snap };
  }, { modes, faceFor: (m) => isScare(m) ? 'scare' : m === 'rest' ? 'calm' : 'neutral' });
  return c;
}

// ============================================================ MR. LATCH
const LY = 2.18;
const LATCH_RIG = makeRig([['tailL', 'hips', -0.1, 1.2, 0.1], ['tailR', 'hips', 0.1, 1.2, 0.1]], { hips: 1.22, spine: 1.36, chest: 1.6, neck: 1.9, head: 2.0, sh: [0.26, 1.8], el: [0.36, 1.4], ha: [0.42, 1.02], fi: [0.425, 0.92], th: [0.11, 1.16], kn: [0.13, 0.66], ft: [0.14, 0.12] });
function latchGeo() {
  const b = new Builder(LATCH_RIG), ink = '#17122a', deep = '#0a0712';
  const tsk = (x, y) => y > 1.5 ? ['spine', 'chest', smooth(1.5, 1.68, y)] : ['hips', 'spine', smooth(1.25, 1.42, y)];
  b.add(loft([{ y: 1.18, rx: 0.15, rz: 0.11 }, { y: 1.36, rx: 0.125, rz: 0.1 }, { y: 1.64, rx: 0.245, rz: 0.14 }, { y: 1.82, rx: 0.3, rz: 0.13, e: 3 }, { y: 1.9, rx: 0.14, rz: 0.09 }], { seg: 24, sub: 3 }), { color: ink, tile: 'wool', skin: tsk });
  // shirt front, wing collar, bow tie, lapels, studs
  b.add(blob(0.075, 0.23, 0.03, { w: 14, h: 14, deform: (p) => [p[0] * (0.5 + 0.7 * smooth(-0.23, 0.23, p[1])), p[1], p[2]] }), { bone: 'chest', color: '#c9c4d8', tile: 'weave', p: [0, 1.66, -0.122], r: [0.14, 0, 0] });
  for (const y of [1.56, 1.65, 1.74]) b.add(sphere(0.012, 8, 6), { bone: 'chest', color: '#e8d080', metal: 0.9, rough: 0.2, p: [0, y, -0.155 - (y - 1.56) * 0.02] });
  for (const k of [-1, 1]) {
    b.add(tube([[k * 0.07, 1.88, -0.085], [k * 0.14, 1.76, -0.14], [k * 0.07, 1.6, -0.148], [k * 0.015, 1.45, -0.125]], [0.012, 0.042, 0.024, 0.004], { seg: 12, sides: 5, flat: 0.3, normal: [1, 0, 0] }), { bone: 'chest', color: '#2a2244', tile: 'glaze', rough: 0.3 });
    b.add(blob(0.05, 0.012, 0.035, { w: 10, h: 6 }), { bone: 'neck', color: '#e8e4f0', p: [k * 0.042, 1.935, -0.07], r: [-0.4, k * 0.4, -k * 0.5] });
    b.add(blob(0.058, 0.032, 0.02, { w: 10, h: 8, deform: (p) => [p[0], p[1] * (0.3 + Math.abs(p[0]) / 0.06), p[2]] }), { bone: 'neck', color: '#4a1638', p: [k * 0.05, 1.885, -0.105], r: [0, 0, k * 0.08] });
  }
  b.add(sphere(0.02, 8, 6), { bone: 'neck', color: '#4a1638', p: [0, 1.885, -0.108] });
  b.add(loft([{ y: 1.87, rx: 0.072 }, { y: 1.95, rx: 0.062 }, { y: 2.0, rx: 0.058 }], { seg: 14, capA: false, capB: false }), { bone: 'neck', color: deep, rough: 1 });
  // smooth blank head, slicked hair
  b.add(blob(0.15, 0.2, 0.155, { w: 26, h: 20, deform: (p) => { const t = clamp(-p[1] / 0.2, 0, 1); return [p[0] * (1 - 0.32 * t * t), p[1], p[2]]; } }), { bone: 'head', color: deep, rough: 0.34, p: [0, LY, 0] });
  b.add(blob(0.158, 0.11, 0.165, { w: 26, h: 10, deform: (p) => [p[0], Math.max(p[1], -0.01 + p[2] * -0.3), p[2]] }), { bone: 'head', color: '#1a1430', tile: 'hair', rough: 0.2, p: [0, LY + 0.1, 0.012] });
  // coat tails: two long panels that fray into smoke
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    b.add(surface(14, 22, (u, v) => {
      const a = k * lerp(0.95, PI - 0.02, u), y = lerp(1.3, 0.12, v) + (v > 0.95 ? Math.abs(Math.sin(u * 13)) * 0.2 : 0);
      const r = lerp(0.14, 0.34, Math.pow(v, 0.8)) * (1 + 0.09 * Math.sin(u * 17) * v);
      return [Math.sin(a) * r * 1.05 + k * v * v * 0.1 * u, y, -Math.cos(a) * r * 0.85 + v * v * 0.22];
    }, { closed: false, flip: k < 0 }), { color: ink, tile: 'wool', skin: (x, y) => ['hips', 'tail' + S, smooth(1.25, 0.9, y)], flow: (x, y) => smooth(1.2, 0.15, y) });
    const sk = jointY('sh' + S, 'el' + S, 1.4, 0.07);
    b.add(blob(0.11, 0.075, 0.095, { e1: 2.5, w: 14, h: 10 }), { bone: 'sh' + S, color: ink, tile: 'wool', p: [k * 0.27, 1.8, 0], r: [0, 0, -k * 0.35] });
    b.add(loft([[1.82, 0.27, 0.085], [1.62, 0.32, 0.062], [1.4, 0.36, 0.052], [1.2, 0.39, 0.046], [1.06, 0.41, 0.058]].map(([y, x, r]) => ({ y, x: k * x, rx: r })), { seg: 12, sub: 2 }), { color: ink, tile: 'wool', skin: sk });
    b.add(torus(0.05, 0.016, 16, 6), { bone: 'el' + S, color: '#e8e4f0', p: [k * 0.41, 1.065, 0], r: [PI / 2, 0, 0] });
    // white glove
    b.add(loft([{ y: 1.06, x: k * 0.41, rx: 0.038 }, { y: 1.01, x: k * 0.42, rx: 0.03 }, { y: 0.96, x: k * 0.423, rx: 0.038, rz: 0.055 }, { y: 0.9, x: k * 0.424, rx: 0.033, rz: 0.055 }], { seg: 14, sub: 2 }), { bone: 'ha' + S, color: '#eeeaf4', tile: 'weave', emit: 0.14 });
    fingers(b, k, [k * 0.425, 0.915], { len: 0.2, r: 0.018, color: '#eeeaf4', spread: 0.027, tile: 'weave', emit: 0.14, claw: 0.3 });
    for (const z of [-0.018, 0, 0.018]) b.add(tube([[k * 0.458, 0.98, z], [k * 0.462, 0.92, z * 1.2]], 0.0035, { seg: 3, sides: 4 }), { bone: 'ha' + S, color: '#8a8698' });
    const kn = jointY('th' + S, 'kn' + S, 0.66, 0.08);
    b.add(loft([[1.2, 0.1, 0.085], [0.95, 0.12, 0.062], [0.66, 0.13, 0.048], [0.4, 0.135, 0.038], [0.12, 0.14, 0.03]].map(([y, x, r]) => ({ y, x: k * x, rx: r })), { seg: 10, sub: 2 }), { color: deep, skin: kn });
    b.add(blob(0.055, 0.042, 0.16, { e2: 2.2, w: 12, h: 8 }), { bone: 'ft' + S, color: '#120c20', rough: 0.14, p: [k * 0.14, 0.055, -0.07] });
    // smoke wisps
    for (let i = 0; i < 4; i++) { const a = k * (0.4 + i * 0.75); b.add(tube([[Math.sin(a) * 0.2, 0.75, -Math.cos(a) * 0.17], [Math.sin(a) * 0.33, 0.45, -Math.cos(a) * 0.27], [Math.sin(a + 0.5) * 0.37, 0.2, -Math.cos(a + 0.5) * 0.3 + 0.08], [Math.sin(a + 1) * 0.5, 0.04, -Math.cos(a + 1) * 0.42]], [0.003, 0.038, 0.022, 0.002], { seg: 10, sides: 5 }), { bone: 'hips', color: '#241a42', flow: (x, y) => smooth(0.9, 0.05, y) }); }
  }
  return b.build();
}
function createLatch({ variant = 0 } = {}) {
  const c = new Character(2.4); c.kind = 'latch';
  const rig = new Rig(LATCH_RIG), mat = c.use(bodyMaterial({ side: THREE.DoubleSide, flow: true, wave: 0.07, rim: 0x8a5cff, rimAmt: 1.3 }));
  const mesh = skinned(cached('latch', latchGeo), rig, mat); c.body.add(mesh);
  const hb = rig.by.head, dy = LY - rig.rest.head.y;
  const em = c.use(bodyMaterial({}));
  const eyes = new THREE.Mesh(cached('latcheyes', () => { const b = new Builder([['e', null, 0, 0, 0]]); for (const k of [-1, 1]) { b.add(blob(0.017, 0.028, 0.012, { w: 10, h: 10, deform: (p) => [p[0] * (1 - Math.max(0, p[1]) * 28), p[1] * (p[1] > 0 ? 1.7 : 1), p[2]] }), { color: '#ffb850', emit: 2.6, p: [k * 0.055, 0.015, -0.152], r: [0, -k * 0.35, -k * 0.12] }); } return b.build(); }), em);
  eyes.position.y = dy; hb.add(eyes);
  // the grin only he shows when he has you
  const grin = new THREE.Mesh(cached('latchgrin', () => { const b = new Builder([['e', null, 0, 0, 0]]); for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1, x = u * 0.095, y = -0.075 + u * u * 0.055, z = -Math.sqrt(Math.max(0.1, 1 - (x / 0.13) ** 2)) * 0.152; for (const d of [-1, 1]) b.add(new THREE.ConeGeometry(0.0075, 0.04 * (1 - u * u * 0.6) * (i % 2 ? 1 : 0.7), 4), { color: '#ffd898', emit: 1.5, p: [x + (d > 0 ? 0.007 : 0), y + d * 0.024 * (1 - u * u * 0.7), z - 0.006], r: [d > 0 ? PI : 0, 0, 0] }); } return b.build(); }), em);
  grin.position.y = dy; grin.visible = false; hb.add(grin);
  const flames = [-1, 1].map(k => { const h = halo(0xff9a30, 0.2, 0.75); h.position.set(k * 0.055, dy + 0.025, -0.175); hb.add(h); c.own.push(h.material); return h; });
  const pool = new THREE.Mesh(cached('pool', () => new THREE.CircleGeometry(0.75, 28).rotateX(-PI / 2)), new THREE.MeshBasicMaterial({ color: 0x02010a, transparent: true, opacity: 0.75, depthWrite: false }));
  pool.position.y = 0.012; c.body.add(pool); c.own.push(pool.material);
  c.anchor('head', hb, 0, dy, 0); c.anchor('face', hb, 0, dy, -0.18); c.anchor('handL', rig.by.fiL, 0, -0.05, 0); c.anchor('handR', rig.by.fiR, 0, -0.05, 0); c.anchor('shadow', c.body, 0, 0.02, -0.6);
  attachHats(c, hb, dy, 0.72);
  const P = new Poser(rig, 9);
  const modes = ['waltz', 'idle', 'split', 'pinned', 'burning', 'bow', 'sit', 'lunge', 'grab'];
  let burn = 0;
  actor(c, rig, P, (P, mode, t, at, s, dt) => {
    const br = Math.sin(t * 1.3), both = (f) => { f('L', 1); f('R', -1); };
    let flare = 0, spread = 0, hov = 0.05 + br * 0.02;
    const tails = (x, z = 0) => both((S, d) => { P.rot('tail' + S, -x, 0, -d * z); });
    switch (mode) {
      case 'waltz': {
        c.phase += dt * 4.2; const ph = c.phase, bar = Math.sin(ph / 2);
        P.rot('hips', 0, Math.sin(ph / 4) * PI * 0.55, 0); P.mov('hips', bar * 0.18, Math.pow(Math.abs(Math.sin(ph * 0.75)), 1.5) * 0.07 - 0.03, 0); P.rot('spine', 0.04, 0, -bar * 0.1); P.rot('head', 0.04, -0.3, bar * 0.18);
        arms(P, 'R', 1.15, 0, 0.45, 0.7, -0.2, 0.5); arms(P, 'L', 0.55, 0, 1.15, 0.85, -0.5, 0.1);
        both((S, d) => { const w = Math.sin(ph) * d; legs(P, S, w * 0.3, -Math.max(0, w) * 0.5 - 0.06, -w * 0.15); }); tails(0.2 + Math.abs(bar) * 0.25, 0.2); flare = 0.02; break;
      }
      case 'split': {
        spread = smooth(0, 0.7, at); const j = Math.sin(t * 33) * 0.03 * (1 - smooth(0.7, 1.2, at));
        P.rot('spine', 0.12, 0, j); P.mov('head', 0, spread * 0.22, 0); P.rot('head', 0, spread * Math.sin(t * 3) * 0.6, j * 4);
        both((S, d) => { P.mov('sh' + S, -d * spread * 0.4, spread * (0.12 + Math.sin(t * 2.4 + d) * 0.08), 0); P.mov('ha' + S, -d * spread * 0.22, 0, 0); arms(P, S, 0.5, 0, 1.2, 0.6, 0, -0.4); P.mov('tail' + S, -d * spread * 0.3, 0, 0); P.mov('th' + S, -d * spread * 0.12, 0, 0); }); break;
      }
      case 'pinned': {
        const j = Math.sin(t * 39) * 0.045, w = Math.sin(t * 7);
        P.rot('hips', 0.05, j, w * 0.05); P.rot('spine', 0.22 + j); P.rot('chest', 0.12, w * 0.2, j); P.rot('neck', 0.15); P.rot('head', 0.25 + j, w * 0.5, j * 3);
        both((S, d) => arms(P, S, 0.1 + Math.sin(t * 9 + d) * 0.12, 0, 1.55 + j, 0.2 + Math.abs(j) * 4, -0.6, -0.8)); both((S) => legs(P, S, 0.1, -0.2, 0.3, 0.16)); hov = 0.22; tails(0.1 + j * 3, 0.45); flare = 0.05; break;
      }
      case 'burning': {
        const j = Math.sin(t * 47) * 0.06;
        P.rot('spine', -0.3 + j); P.rot('chest', -0.15, j, j); P.rot('head', 0.55, j * 3, j * 4);
        arms(P, 'R', 2.3 + j, -0.2, 0.55, 1.6, 0, -0.6); arms(P, 'L', 1.6 - j, -0.5, 0.3, 2.0, 0, -0.6); P.mov('hips', 0, -0.2 * smooth(0, 2, at), 0); both((S) => legs(P, S, 0.5, -0.9, 0.3, 0.05)); tails(0.3 + j * 2, 0.35); break;
      }
      case 'bow': {
        const k = smooth(0, 0.8, at);
        P.rot('hips', -0.15 * k); P.rot('spine', -0.62 * k); P.rot('chest', -0.22 * k); P.rot('head', -0.12 * k, 0, 0.08 * k); P.mov('hips', 0, -0.07 * k, 0.12 * k);
        arms(P, 'R', 0.75 * k, -1.15 * k, 0.1, 1.5 * k, 0, 0.2); arms(P, 'L', -0.95 * k, 0, 0.25 + 0.2 * k, 1.0 * k, 0, 0.2); legs(P, 'R', 0.3 * k, -0.15 * k, -0.1); legs(P, 'L', -0.25 * k, -0.1, 0.3 * k); tails(-0.5 * k, 0.12); break;
      }
      case 'sit': { P.mov('hips', 0, -0.66, 0); both((S) => legs(P, S, 1.55, -1.5, 0, 0.1)); arms(P, 'R', 0.6, -0.2, 0.1, 1.0, 0, 0.3); arms(P, 'L', 0.35, 0, 0.1, 0.6, 0, 0.3); P.rot('head', 0.05, 0, 0.2); tails(1.3, 0.2); hov = 0; break; }
      case 'lunge': {
        const k = smooth(0, 0.14, at), j = Math.sin(t * 45) * 0.035;
        P.mov('hips', 0, -0.36 * k, -0.3 * k); P.rot('hips', -0.3 * k); P.rot('spine', -0.55 * k); P.rot('chest', -0.2 * k, 0, j); P.rot('neck', 0.5 * k); P.rot('head', 0.45 * k + j, j, 0.3 * Math.sin(t * 5));
        both((S) => arms(P, S, 1.7 + j, 0, 1.05 - smooth(0.15, 0.55, at) * 0.5, 0.7, -0.5, -0.8)); legs(P, 'L', 0.9, -1.1, 0.2); legs(P, 'R', -0.4, -0.4, 0.5); tails(-1.3 * k, 0.9 * k); flare = 0.12; hov = 0; break;
      }
      case 'grab': { // reaching down into your shadow and pulling
        const k = smooth(0, 0.2, at), pull = smooth(0.35, 0.8, at), j = Math.sin(t * 38) * 0.025;
        P.mov('hips', 0, -0.62 * k + pull * 0.1, -0.1 * k); P.rot('spine', -0.7 * k + pull * 0.2); P.rot('chest', -0.3 * k); P.rot('neck', 0.6 * k); P.rot('head', 0.6 * k + j, j, j * 3);
        both((S) => arms(P, S, 1.35 - pull * 0.3, 0, 0.3 - pull * 0.22, 0.2 + pull * 0.7, 0, -0.5 + pull * 1.3)); both((S) => legs(P, S, 1.3, -1.9, 0.6, 0.35)); tails(0.3, 0.7); flare = 0.06; hov = 0; break;
      }
      default:
        P.rot('head', 0, Math.sin(t * 0.4) * 0.3, Math.sin(t * 0.55) * 0.1); P.rot('spine', 0.03 + br * 0.01);
        arms(P, 'R', 0.7, -0.9, 0.05, 1.45, 0, 0.3); arms(P, 'L', -0.45, 0, 0.12, 0.7, 0, 0.3); // the perfect servant
        tails(0.05);
    }
    P.mov('root', 0, hov, 0);
    if (s.look && !isScare(mode) && mode !== 'bow') lookAt(c, P, s, 2.15, 0.9);
    const scare = isScare(mode) || c.forcedFace === 'scare';
    grin.visible = scare; eyes.scale.setScalar(scare ? 1.55 : 1);
    flames.forEach((h, i) => { h.scale.setScalar((scare ? 0.36 : 0.18) * (1 + 0.15 * Math.sin(t * 17 + i * 3))); });
    burn = s.burn !== undefined ? s.burn : mode === 'burning' ? smooth(0.2, 3.2, at) * 0.85 : Math.max(0, burn - dt * 2);
    mat.userData.u.uBurn.value = burn;
    mat.userData.u.uWave.value = 0.07 + flare;
    pool.scale.setScalar(1 + flare * 7 + Math.sin(t * 2) * 0.04);
  }, { modes, faceFor: () => 'neutral' });
  if (variant) c.body.scale.setScalar(0.98);
  return c;
}

// ============================================================ THE WALTZERS
// Guests of 1926, cut out of paper: slot-together figures with a front and a side, and a blank oval where the face was going to be drawn.
// Every instance wears the same geometry; the shader leaves out the pieces that this one does not have. Piece = skinIndex.x, in this order:
const GUEST = ['lady', 'ladyHead', 'gent', 'gentHead', 'hat', 'robe', 'plume', 'holdL', 'holdG', 'aloneL', 'aloneG'];
function waltzerGeo() {
  const b = new Builder(GUEST.map(n => [n, null, 0, 0, 0])), LZ = -0.25, GZ = 0.25, PAPER = '#e9e4da', NIGHT = '#2b2e4a', DUSK = '#4d5272', HAIR = '#17182a', ROSE = '#8d7f94';
  const edge = (w) => (x, y, z, c) => { if (Math.abs(x) > w(y) * 0.98) c.multiplyScalar(0.62); };
  // a strip of card through rows of [y, from, to]; across x at depth z, or across z at a given x
  const cut = (bone, rows, at, color, o = {}) => { const n = rows.length - 1, m = o.m || 2; b.add(surface(m, n, (u, v) => { const r = rows[Math.round(v * n)], q = lerp(r[1], r[2], u); return o.side ? [at, r[0], q] : [q, r[0], at + (o.bulge || 0) * (1 - (u * 2 - 1) ** 2)]; }, { closed: false, uvScale: [2, 5] }), { bone, color, tile: 'weave', ...o }); };
  const both = (rows) => rows.map(([y, w]) => [y, -w, w]), ribbon = (bone, pts, r, color) => b.add(tube(pts, r, { seg: 5, sides: 3, flat: 0.4, normal: [0, 1, 0] }), { bone, color, tile: 'weave' });
  const pleats = (bone, z, y0, r0, y1, r1, n, color, dark, ragged) => { const D = col(dark); b.add(surface(n * 2, 3, (u, v) => { const i = Math.round(u * n * 2), a = u * TAU, k = i % 2 ? 1 : 0.80, r = lerp(r0, r1, Math.pow(v, 0.8)) * lerp(1, k, v); return [Math.sin(a) * r, lerp(y0, y1, v) - (v > 0.99 ? ragged * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.9))) * (i % 2) : 0), z + Math.cos(a) * r]; }), { bone, color, tile: 'weave', paint: (x, y, zz, c) => { if (Math.hypot(x, zz - z) < lerp(r0, r1, Math.pow(clamp((y0 - y) / (y0 - y1), 0, 1), 0.8)) * 0.92) c.lerp(D, 0.75); } }); };
  const face = (bone, z, d, w, h) => { // the oval, a little hollow, with a line of ink round it
    b.add(surface(14, 3, (u, v) => { const a = u * TAU, r = [0, 0.6, 0.9, 1][Math.round(v * 3)]; return [Math.sin(a) * w * r * (1 - 0.12 * Math.max(0, -Math.cos(a))), 1.555 + Math.cos(a) * h * r, z + d * (0.075 - 0.02 * r * r)]; }), { bone, color: '#f6f1e6', tile: 'plain', emit: 0.16, paint: (x, y, zz, c) => { if (Math.hypot(x / w, (y - 1.555) / h) > 0.93) c.set(HAIR); } });
    cut(bone, both([[1.44, 0.028], [1.38, 0.034]]), z, PAPER); cut(bone, [[1.44, z - 0.026, z + 0.026], [1.38, z - 0.03, z + 0.03]], 0, PAPER, { side: 1 }); };
  // hair goes on before the face, so that from behind it covers the face
  const hair = (bone, z, d, w, h, low, color) => b.add(surface(10, 5, (u, v) => { const a = lerp(-1.75, 1.75, u), e = lerp(low - 0.4 * Math.max(0, Math.cos(a)), PI / 2, v), c = Math.cos(e); return [Math.sin(a) * w * c, 1.565 + Math.sin(e) * h, z + d * (0.045 - Math.cos(a) * 0.125 * c)]; }, { closed: false, flip: d < 0 }), { bone, color, tile: 'hair' });

  // she: a dropped waist, a bob, a band with a feather
  const LB = [[1.40, 0.030], [1.365, 0.105], [1.30, 0.112], [1.18, 0.100], [1.04, 0.104], [0.90, 0.120]];
  cut('lady', both(LB), LZ, PAPER, { m: 4, bulge: 0.03, paint: edge(y => 0.1) }); cut('lady', [[1.39, LZ - 0.03, LZ + 0.03], [1.27, LZ - 0.055, LZ + 0.085], [1.1, LZ - 0.05, LZ + 0.06], [0.9, LZ - 0.10, LZ + 0.09]], 0, ROSE, { side: 1 });
  cut('lady', both([[0.965, 0.119], [0.915, 0.126]]), LZ + 0.055, HAIR, { bulge: 0.02 }); pleats('lady', LZ, 0.93, 0.115, 0.52, 0.235, 11, PAPER, DUSK, 0.13);
  for (const k of [-1, 1]) { cut('lady', [[0.62, k * 0.055 - 0.028, k * 0.055 + 0.028], [0.36, k * 0.055 - 0.024, k * 0.055 + 0.024], [0.1, k * 0.06 - 0.014, k * 0.06 + 0.014]], LZ, PAPER); cut('lady', [[0.60, LZ - 0.03, LZ + 0.03], [0.34, LZ - 0.034, LZ + 0.02], [0.09, LZ - 0.02, LZ + 0.015], [0.0, LZ - 0.03, LZ + 0.12]], k * 0.06, ROSE, { side: 1 }); }
  b.add(tube([[-0.05, 1.37, LZ + 0.05], [-0.055, 1.14, LZ + 0.10], [0, 0.98, LZ + 0.115], [0.055, 1.14, LZ + 0.10], [0.05, 1.37, LZ + 0.05]], 0.008, { seg: 9, sides: 3 }), { bone: 'lady', color: HAIR }); // a rope of beads
  hair('ladyHead', LZ, 1, 0.128, 0.150, -0.62, HAIR); face('ladyHead', LZ, 1, 0.093, 0.135); b.add(torus(0.121, 0.011, 14, 3).scale(1.01, 0.70, 1), { bone: 'ladyHead', color: ROSE, p: [0, 1.625, LZ - 0.012], r: [PI / 2, 0, 0] });
  b.add(tube([[0.10, 1.62, LZ + 0.02], [0.14, 1.75, LZ - 0.01], [0.115, 1.86, LZ - 0.07]], [0.012, 0.040, 0.003], { seg: 4, sides: 4, flat: 0.25, normal: [1, 0, 0] }), { bone: 'ladyHead', color: PAPER });
  // or a robe de style, hooped out at the hips, and a spray of ostrich
  pleats('robe', LZ, 1.0, 0.11, 0.06, 0.44, 15, PAPER, ROSE, 0.09); for (const [x, y, w] of [[-0.05, 1.96, 0.05], [0.03, 2.0, 0.055], [0.10, 1.92, 0.045]]) b.add(tube([[0.02, 1.66, LZ - 0.02], [x * 1.1, 1.82, LZ - 0.03], [x * 1.5, y, LZ - 0.08]], [0.01, w, 0.004], { seg: 4, sides: 4, flat: 0.25, normal: [0, 0, 1] }), { bone: 'plume', color: ROSE });
  // he: tails, a stiff shirt, trousers you could cut bread with
  cut('gent', both([[1.44, 0.040], [1.405, 0.178], [1.36, 0.190], [1.22, 0.150], [1.05, 0.108], [0.95, 0.122]]), GZ, NIGHT, { m: 4, bulge: -0.02 }); cut('gent', [[1.43, GZ - 0.03, GZ + 0.04], [1.3, GZ - 0.07, GZ + 0.07], [1.05, GZ - 0.05, GZ + 0.05], [0.95, GZ - 0.055, GZ + 0.08]], 0, DUSK, { side: 1 });
  cut('gent', both([[1.43, 0.045], [1.37, 0.07], [1.2, 0.048], [1.05, 0.012]]), GZ - 0.045, PAPER, { bulge: -0.012 }); for (const k of [-1, 1]) b.add(blob(0.030, 0.020, 0.008, { w: 6, h: 4, deform: (p) => [p[0], p[1] * (0.3 + Math.abs(p[0]) / 0.03), p[2]] }), { bone: 'gent', color: HAIR, p: [k * 0.026, 1.41, GZ - 0.068] });
  for (const k of [-1, 1]) { cut('gent', [[1.0, k * 0.02, k * 0.125], [0.7, k * 0.025, k * 0.135], [0.46, k * 0.045, k * 0.11], [0.36, k * 0.075, k * 0.082]], GZ + 0.075, NIGHT); cut('gent', [[0.98, k * 0.062 - 0.056, k * 0.062 + 0.056], [0.5, k * 0.075 - 0.042, k * 0.075 + 0.042], [0.05, k * 0.085 - 0.036, k * 0.085 + 0.036]], GZ, DUSK); cut('gent', [[0.96, GZ - 0.05, GZ + 0.05], [0.5, GZ - 0.045, GZ + 0.035], [0.07, GZ - 0.035, GZ + 0.035], [0.0, GZ - 0.15, GZ + 0.04]], k * 0.08, NIGHT, { side: 1 }); }
  hair('gentHead', GZ, -1, 0.112, 0.148, -0.25, HAIR); face('gentHead', GZ, -1, 0.090, 0.142);
  b.add(loft([{ y: 1.672, rx: 0.172, rz: 0.158 }, { y: 1.678, rx: 0.112 }, { y: 1.80, rx: 0.104 }, { y: 1.90, rx: 0.122 }, { y: 1.905, rx: 0.01 }], { seg: 10, capA: false, capB: false }), { bone: 'hat', color: HAIR, p: [0, 0, GZ + 0.02], paint: (x, y, z, c) => { if (y > 1.79 && y < 1.81) c.set(ROSE); } });
  // arms: round each other, or round nobody
  ribbon('holdL', [[-0.10, 1.34, LZ], [-0.32, 1.23, -0.14], [-0.47, 1.40, -0.02]], [0.036, 0.030, 0.022], PAPER); ribbon('holdL', [[0.10, 1.34, LZ], [0.25, 1.36, -0.02], [0.17, 1.39, 0.21]], [0.036, 0.030, 0.022], PAPER);
  ribbon('holdG', [[-0.17, 1.37, GZ], [-0.37, 1.24, 0.14], [-0.47, 1.40, 0.02]], [0.050, 0.040, 0.026], NIGHT); ribbon('holdG', [[0.17, 1.37, GZ], [0.31, 1.18, 0.04], [0.08, 1.16, -0.17]], [0.050, 0.040, 0.026], NIGHT);
  ribbon('aloneL', [[-0.10, 1.34, LZ], [-0.32, 1.26, -0.12], [-0.42, 1.47, 0.03]], [0.036, 0.030, 0.016], PAPER); ribbon('aloneL', [[0.10, 1.34, LZ], [0.29, 1.24, -0.08], [0.12, 1.26, 0.13]], [0.036, 0.030, 0.016], PAPER);
  ribbon('aloneG', [[-0.17, 1.37, GZ], [-0.38, 1.22, 0.10], [-0.46, 1.42, -0.05]], [0.050, 0.040, 0.022], NIGHT); ribbon('aloneG', [[0.17, 1.37, GZ], [0.33, 1.17, 0.02], [0.10, 1.17, -0.14]], [0.050, 0.040, 0.022], NIGHT);
  const g = b.build(); g.boundingSphere.radius += 0.8; return g; // skinIndex stays: it says which piece a point belongs to, here and when far copies are made
}
export function waltzerMaterial() {
  const m = bodyMaterial({ ghost: true, waltz: true, side: THREE.DoubleSide, glow: 0x2b3c78, rim: 0xb8ccff, rimAmt: 0.5 }), base = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.depthWrite = true; m.customProgramCacheKey = () => key() + 'guests'; // paper hides what is behind it, even this paper
  m.onBeforeCompile = (sh) => { base(sh);
    sh.vertexShader = sh.vertexShader.replace('varying vec3 vObj;', 'attribute vec4 skinIndex; varying vec4 vCard; varying vec3 vObj;').replace('vSurf = aSurf; vDet = uv;', `vSurf = aSurf; vDet = uv; { float ph; hhTurn(ph);
        float id = floor(skinIndex.x + 0.5), r1 = ph/6.283, r2 = fract(r1*17.31), kind = r1 < 0.42 ? 0.0 : r1 < 0.60 ? 1.0 : r1 < 0.76 ? 2.0 : 3.0; // a couple, a lady, a gentleman, a grander couple
        bool lady = kind != 2.0, gent = kind != 1.0, on = id < 1.5 ? lady : id < 3.5 ? gent : id < 4.5 ? kind > 1.5 : id < 6.5 ? kind > 2.5 : id < 8.5 ? (lady && gent) : id < 9.5 ? kind == 1.0 : kind == 2.0;
        bool her = id < 1.5 || id == 5.0 || id == 6.0 || id == 7.0 || id == 9.0; vCard = vec4(position, r2 * 40.0 - (id == 1.0 || id == 3.0 ? 99.0 : 0.0));
        if (id == 1.0 || id == 3.0 || id == 4.0 || id == 6.0) { // heads tip as they dance. When the music stops, every one of them turns to you
          float s = her ? -0.25 : 0.25, tip = sin(uClock*1.65 + ph)*0.14*(1.0-uStop) + (her ? 0.16 : -0.08); vec3 q = transformed - vec3(0.0, 1.40, s); q.xy = mat2(cos(tip), sin(tip), -sin(tip), cos(tip))*q.xy; q = hhRot(q, her ? uStop*3.14159 : 0.0); transformed = q + vec3(0.0, 1.40, s); }
        if (!(lady && gent)) transformed.z += her ? 0.22 : -0.22;
        transformed *= vec3(0.94 + 0.14*r2, 0.93 + 0.15*fract(r1*5.7), 0.94 + 0.14*r2); if (!on) transformed = vec3(0.0); }`);
    sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vObj;', 'varying vec3 vObj; varying vec4 vCard;').replace('if (uBurn > 0.001) {', `{ // printed, folded, eaten by moths
          vec3 q = vCard.xyz + vCard.w; float moth = hhNoise(q*21.0)*0.62 + hhNoise(q*47.0)*0.38, bite = 0.76 - 0.10*smoothstep(1.1, 0.1, vCard.y);
          if (vCard.w < 0.0) moth = 0.0; if (moth > bite) discard; // the faces stay blank
          float d = dot(vCard.xyz, vec3(0.60, 0.80, 0.45))*46.0, dark = 1.0 - smoothstep(0.02, 0.45, dot(diffuseColor.rgb, vec3(0.299,0.587,0.114))), w = fwidth(d), ln = smoothstep(0.62 - w, 0.62 + w, abs(fract(d) - 0.5)*2.0)*(1.0 - smoothstep(0.35, 0.9, w));
          outgoingLight *= 1.0 - ln*(0.22 + 0.4*dark); outgoingLight *= 1.0 - 0.7*smoothstep(bite - 0.07, bite, moth);
          diffuseColor.a *= smoothstep(-0.05, 0.42, vCard.y)*0.85 + 0.15; }
        if (uBurn > 0.001) {`); };
  return m;
}
// positions: [[x,z],...]. Returns an InstancedMesh with update(dt), setStopped(bool), setLookAt(point), setLit(v)
export function createWaltzers(positions, { y = 0 } = {}) {
  const geo = cached('waltzer', waltzerGeo), mat = waltzerMaterial(); mat.userData.u.uFade.value = 0.86;
  const m = new THREE.InstancedMesh(geo, mat, positions.length), mx = new THREE.Matrix4();
  positions.forEach(([x, z], i) => m.setMatrixAt(i, mx.makeTranslation(x, y, z)));
  m.computeBoundingSphere(); m.boundingSphere.radius += 1.5; m.renderOrder = 2;
  let stopped = 0;
  const u = mat.userData.u;
  m.update = (dt) => { u.uTime.value += dt; if (!stopped) u.uClock.value += dt; u.uStop.value += (stopped - u.uStop.value) * Math.min(1, dt * 9); };
  m.setStopped = (v) => { stopped = v ? 1 : 0; };
  m.setLookAt = (p) => u.uLook.value.set(p.x, p.y || 0, p.z);
  m.setLit = (v) => { u.uLit.value = v; };
  m.dispose2 = () => { m.removeFromParent(); mat.dispose(); };
  return m;
}
function createWaltzer() {
  const c = new Character(1.75); c.kind = 'waltzer';
  const mesh = createWaltzers([[0, 0]]); c.use(mesh.material); c.body.add(mesh);
  c.anchor('head', c.body, 0, 1.52, 0);
  c.update = (dt, s = {}) => { c.place(dt, s); c.time += 0; mesh.setStopped(s.mode === 'still' || s.mode === 'stop'); if (s.look) mesh.setLookAt(s.look); mesh.update(dt); mesh.setLit(s.lit ?? 1); };
  return c;
}

export const ENEMIES = { hush: createHushPuppet, suet: createSuetPuppet, nettle: createNettlePuppet, latch: createLatchPuppet, waltzer: createWaltzer };
