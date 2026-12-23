// Biscuit, ghost corgi. Good dog.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, surface, loft, blob, tube, torus, sphere, Rig, Builder, Poser, skinned, cached,
  bodyMaterial, halo } from './core.js';
import { Character, stepper } from './base.js';
import { attachHats } from './hats.js'; import { sew } from './pets.js';

const PI = Math.PI, TAU = PI * 2;
const RIG = [['root', null, 0, 0, 0], ['body', 'root', 0, 0.27, 0.02], ['chest', 'body', 0, 0.29, -0.12], ['rump', 'body', 0, 0.28, 0.14, 'YXZ'], ['tail', 'rump', 0, 0.34, 0.3, 'YXZ'],
  ['neck', 'chest', 0, 0.35, -0.2], ['head', 'neck', 0, 0.45, -0.26, 'YXZ'], ['jaw', 'head', 0, 0.425, -0.32], ['tongue', 'jaw', 0, 0.42, -0.38],
  ['earL', 'head', -0.095, 0.58, -0.25], ['earR', 'head', 0.095, 0.58, -0.25], ['eyeL', 'head', -0.072, 0.5, -0.405], ['eyeR', 'head', 0.072, 0.5, -0.405], ['key', 'jaw', 0, 0.42, -0.47],
  ['fl', 'chest', -0.095, 0.24, -0.15], ['flp', 'fl', -0.1, 0.11, -0.16], ['fr', 'chest', 0.095, 0.24, -0.15], ['frp', 'fr', 0.1, 0.11, -0.16],
  ['bl', 'rump', -0.1, 0.23, 0.18], ['blp', 'bl', -0.105, 0.11, 0.2], ['br', 'rump', 0.1, 0.23, 0.18], ['brp', 'br', 0.105, 0.11, 0.2]];
const FUR = '#a9622a', CREAM = '#d9c6a2', PINK = '#b8686a';

function geo() {
  const b = new Builder(RIG), white = new THREE.Color(CREAM), dark = new THREE.Color('#6e3a16');
  const fur = (o) => ({ color: FUR, tile: 'fur', rough: 0.9, ...o });
  const belly = (x, y, z, c) => { c.lerp(white, smooth(0.27, 0.19, y)); if (y > 0.36) c.lerp(dark, smooth(0.36, 0.42, y) * 0.55); };
  const span = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1))), along = (x, y, z) => z < 0 ? ['body', 'chest', smooth(-0.02, -0.14, z)] : ['body', 'rump', smooth(0.04, 0.16, z)];
  const side = (z, a, l) => { const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z - 0.02) / 0.26, 2.3)), 1 / 2.3); return [Math.sin(a) * (0.158 * k + l), 0.29 + Math.cos(a) * (0.145 * k + l), z, Math.sin(a), Math.cos(a), 0]; };
  sew(b, span(9, f => side(lerp(-0.13, 0.12, f), 0, 0.002)), 8, 0.017, { skin: along });
  { const c = [[-0.06, 0.6], [0.03, 0.68], [0.04, 1.2], [-0.05, 1.15], [-0.06, 0.6]]; b.add(surface(6, 6, (u, v) => side(lerp(lerp(-0.06, 0.03, u), lerp(-0.05, 0.04, u), v), lerp(lerp(0.6, 0.68, u), lerp(1.15, 1.2, u), v), 0.01).slice(0, 3), { closed: false, flip: true, uvScale: [2, 2] }), { color: '#4c5a3a', tile: 'knit', rough: 0.95, skin: along });
    for (let i = 0; i < 4; i++) sew(b, span(4, f => side(lerp(c[i][0], c[i + 1][0], f), lerp(c[i][1], c[i + 1][1], f), 0.011)), 3, 0.012, { skin: along }); }
  sew(b, span(8, f => { const a = lerp(-0.35, 1.15, f), y = Math.cos(a), z = -Math.sin(a); return [0, 0.495 + y * 0.142, -0.285 + z * 0.137, 0, y, z]; }), 6, 0.015, { bone: 'head' });
  const tuft = (n, k) => (p, u, v) => { const m = 1 + k * Math.pow(Math.abs(Math.sin(u * TAU * n + v * 9)), 3) * Math.sin(v * PI); return [p[0] * m, p[1] * m, p[2] * m]; };
  // loaf body
  b.add(blob(0.158, 0.145, 0.26, { e1: 2.3, e2: 2.3, w: 24, h: 16 }), fur({ p: [0, 0.29, 0.02], skin: (x, y, z) => z < 0 ? ['body', 'chest', smooth(-0.02, -0.14, z)] : ['body', 'rump', smooth(0.04, 0.16, z)], paint: belly }));
  b.add(blob(0.135, 0.145, 0.11, { w: 22, h: 16, deform: tuft(8, 0.08) }), { bone: 'chest', color: CREAM, tile: 'fur', p: [0, 0.29, -0.17] });
  // the bottom: two round buns
  for (const k of [-1, 1]) b.add(blob(0.108, 0.118, 0.115, { w: 18, h: 14 }), fur({ bone: 'rump', p: [k * 0.062, 0.297, 0.2], paint: (x, y, z, c) => { c.lerp(white, smooth(0.25, 0.31, z) * smooth(0.36, 0.26, y)); c.lerp(white, smooth(0.23, 0.19, y)); } }));
  b.add(blob(0.052, 0.055, 0.075, { w: 14, h: 10, deform: tuft(6, 0.18) }), fur({ bone: 'tail', p: [0, 0.37, 0.32], r: [0.6, 0, 0], paint: (x, y, z, c) => { if (z > 0.34) c.set(CREAM); } }));
  // head
  const blaze = (x, y, z, c) => { if (z < -0.3) { const w = 0.016 + smooth(0.55, 0.46, y) * 0.07; c.lerp(white, smooth(w + 0.012, w - 0.004, Math.abs(x))); c.lerp(white, smooth(0.455, 0.43, y)); } };
  b.add(blob(0.152, 0.14, 0.135, { e1: 2.2, e2: 2.3, w: 34, h: 26 }), fur({ bone: 'head', p: [0, 0.495, -0.285], paint: blaze }));
  for (const k of [-1, 1]) {
    b.add(blob(0.075, 0.062, 0.062, { w: 16, h: 12, deform: tuft(5, 0.1) }), { bone: 'head', color: CREAM, tile: 'fur', p: [k * 0.095, 0.438, -0.33] });
    b.add(blob(0.021, 0.012, 0.01, { w: 8, h: 6 }), { bone: 'head', color: '#ffdca8', p: [k * 0.07, 0.548, -0.409], r: [0.35, -k * 0.4, k * 0.25] }); // eyebrow dots
    // eyes
    const E = k < 0 ? 'eyeL' : 'eyeR';
    b.add(blob(0.028, 0.033, 0.019, { w: 14, h: 12 }), { bone: E, color: '#17100d', rough: 0.12, p: [k * 0.068, 0.498, -0.413], r: [0, -k * 0.3, 0] });
    b.add(torus(0.027, 0.0045, 14, 5), { bone: E, color: '#5a3a20', tile: 'leather', p: [k * 0.069, 0.498, -0.418], r: [0, -k * 0.3, 0] }); // boot buttons, sewn on with care
    for (const [dx, dy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) b.add(sphere(0.0038, 6, 4), { bone: E, color: '#d9c6a2', p: [k * 0.068 + dx * 0.0065, 0.498 + dy * 0.0065, -0.4315] });
    b.add(sphere(0.005, 8, 6), { bone: E, color: '#ffffff', emit: 1, p: [k * 0.068 - 0.013, 0.514, -0.4275] });
    // big ears
    const ear = (g, o) => b.add(g, { bone: k < 0 ? 'earL' : 'earR', ...o });
    const shape = (w, h, d) => surface(14, 10, (u, v) => { const a = u * TAU, r = Math.sin(Math.min(1, v * 0.62 + 0.38) * PI) ** 0.75 * (v > 0.99 ? 0 : 1); return [Math.sin(a) * w * r + k * v * 0.02, v * h, Math.cos(a) * d * r]; }, { flip: false });
    ear(shape(0.072, 0.17, 0.028), fur({ p: [k * 0.093, 0.585, -0.26], r: [-0.05, 0, -k * 0.36] }));
    ear(shape(0.045, 0.125, 0.012), { color: PINK, p: [k * 0.098, 0.6, -0.285], r: [-0.05, 0, -k * 0.36] });
    b.add(tube([[k * 0.02, 0.425, -0.445], [k * 0.05, 0.415, -0.428], [k * 0.07, 0.43, -0.39]], [0.007, 0.006, 0.002], { seg: 6, sides: 4 }), { bone: 'head', color: '#5a2c20' });
  }
  b.add(blob(0.072, 0.055, 0.078, { w: 20, h: 14 }), { bone: 'head', color: CREAM, tile: 'fur', p: [0, 0.453, -0.4] });
  b.add(blob(0.033, 0.024, 0.022, { e2: 2.4, w: 12, h: 10 }), { bone: 'head', color: '#1c1210', rough: 0.12, p: [0, 0.478, -0.473] });
  b.add(sphere(0.006, 6, 4), { bone: 'head', color: '#ffffff', emit: 0.8, p: [-0.011, 0.49, -0.491] });
  b.add(tube([[0, 0.462, -0.478], [0, 0.432, -0.47]], 0.0045, { seg: 3, sides: 4 }), { bone: 'head', color: '#5a2c20' });
  b.add(blob(0.052, 0.022, 0.058, { w: 16, h: 10 }), { bone: 'jaw', color: CREAM, tile: 'fur', p: [0, 0.402, -0.385] });
  b.add(blob(0.042, 0.014, 0.044, { w: 12, h: 6 }), { bone: 'jaw', color: '#7a2830', p: [0, 0.418, -0.385] });
  b.add(blob(0.028, 0.009, 0.05, { w: 12, h: 8, deform: (p) => [p[0], p[1] - Math.max(0, -p[2] - 0.01) ** 2 * 8, p[2]] }), { bone: 'tongue', color: PINK, emit: 0.1, p: [0, 0.428, -0.41] });
  for (const k of [-1, 1]) b.add(new THREE.ConeGeometry(0.007, 0.022, 5), { bone: 'jaw', color: '#ffffff', p: [k * 0.032, 0.425, -0.418] });
  // collar and tag
  b.add(torus(0.112, 0.017, 28, 6), { bone: 'neck', color: '#c8303c', tile: 'leather', p: [0, 0.382, -0.232], r: [PI / 2 - 0.75, 0, 0] });
  b.add(blob(0.028, 0.028, 0.008, { w: 12, h: 8 }), { bone: 'neck', color: '#f0c850', metal: 0.8, rough: 0.2, emit: 0.3, p: [0, 0.292, -0.296] });
  // stubby legs with white socks
  for (const [n, k, z] of [['fl', -1, -0.15], ['fr', 1, -0.15], ['bl', -1, 0.19], ['br', 1, 0.19]]) {
    const x = k * 0.1, front = z < 0;
    b.add(loft([{ y: 0.29, x: k * 0.085, z, rx: front ? 0.055 : 0.072 }, { y: 0.2, x, z, rx: front ? 0.05 : 0.06 }, { y: 0.11, x, z, rx: 0.042 }, { y: 0.05, x, z: z - 0.006, rx: 0.042 }], { seg: 12, sub: 2 }), fur({ bone: n, skin: (px, y) => [n, n + 'p', smooth(0.15, 0.09, y)], paint: (px, y, pz, c) => c.lerp(white, smooth(0.16, 0.12, y)) }));
    b.add(blob(0.053, 0.038, 0.066, { w: 14, h: 10 }), { bone: n + 'p', color: CREAM, tile: 'fur', p: [x, 0.038, z - 0.022] });
    for (const d of [-1, 0, 1]) b.add(blob(0.017, 0.018, 0.022, { w: 8, h: 6 }), { bone: n + 'p', color: CREAM, p: [x + d * 0.028, 0.03, z - 0.07 + Math.abs(d) * 0.01] });
  }
  // the key he knows he has
  const gold = { bone: 'key', color: '#ffd060', metal: 0.8, rough: 0.2, emit: 0.35 };
  b.add(torus(0.04, 0.011, 16, 6), { ...gold, p: [-0.12, 0.425, -0.455], r: [PI / 2, 0, 0] });
  b.add(tube([[-0.08, 0.425, -0.455], [0.12, 0.425, -0.455]], 0.01, { seg: 4, sides: 6 }), gold);
  for (const x of [0.085, 0.115]) b.add(tube([[x, 0.425, -0.455], [x, 0.425, -0.42]], 0.008, { seg: 2, sides: 5 }), gold);
  return b.build();
}

export function createBiscuit() {
  const c = new Character(0.74); c.kind = 'biscuit';
  const rig = new Rig(RIG), g = cached('biscuit', geo);
  const mat = c.use(bodyMaterial({ softSkin: 0.55, softAll: 1, rim: 0xa8d8ff, rimAmt: 0.8 })), step = stepper(12); let first = true;
  c.body.add(skinned(g, rig, mat));
  const glow = halo(0x8fc4ff, 1.5, 0.22); glow.position.y = 0.33; c.body.add(glow); c.own.push(glow.material);
  c.anchor('head', rig.by.head, 0, 0.05, -0.02); c.anchor('pet', rig.by.head, 0, 0.16, 0); c.anchor('mouth', rig.by.jaw, 0, 0, -0.14);
  attachHats(c, rig.by.head, 0.05, 0.56);
  const P = new Poser(rig, 11);
  const modes = ['idle', 'walk', 'trot', 'sit', 'bark', 'growl', 'lead', 'pet', 'playbow', 'sleep'];
  let phase = 0, px = null, pz = 0, speed = 0, blink = 1 + Math.random() * 3, closed = 0, wagPh = 0;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s);
    let mode = modes.includes(s.mode) ? s.mode : modes.includes(s.anim) ? s.anim : s.anim === 'run' ? 'trot' : 'idle';
    const moved = px === null || dt <= 0 ? 0 : Math.hypot((s.x || 0) - px, (s.z || 0) - pz) / dt;
    px = s.x || 0; pz = s.z || 0; speed = lerp(speed, Math.min(8, s.speed ?? moved), Math.min(1, dt * 6));
    if (mode === 'idle' && speed > 0.25) mode = speed > 1.6 ? 'trot' : 'walk';
    if (s.petted) mode = 'pet';
    c.tick(mode, dt);
    dt = first ? 1e-4 : step(dt, mode); first = false; if (dt) {
    const t = c.time, at = c.animT, br = Math.sin(t * 2.6);
    P.begin();
    let wag = 0.45, wagRate = 7, pant = 0, eyes = 1;
    const leg = (n, a, k = 0) => { P.rot(n, a); P.rot(n + 'p', k); };
    const sit = () => {
      P.mov('body', 0, -0.035, 0.02); P.rot('body', 0.5); P.mov('rump', 0, -0.035, 0); P.rot('rump', -0.1);
      leg('fl', -0.5, 0.0); leg('fr', -0.5, 0.0); leg('bl', 0.95, 0.15); leg('br', 0.95, 0.15);
      P.rot('neck', -0.2); P.rot('head', -0.3); P.rot('tail', -0.75);
    };
    const gait = (rate, A, bounce, trot) => {
      phase += dt * rate; const sw = Math.sin(phase), co = Math.cos(phase);
      const set = (n, off) => { const w = Math.sin(phase + off), lift = Math.max(0, Math.cos(phase + off)); leg(n, w * A, -lift * A * 1.3); P.mov(n, 0, lift * 0.025, 0); };
      set('fl', 0); set('br', trot ? 0 : PI * 0.5); set('fr', PI); set('bl', trot ? PI : PI * 1.5);
      P.mov('body', 0, Math.abs(trot ? co : Math.sin(phase * 2)) * bounce - bounce * 0.4, 0); P.rot('body', trot ? Math.sin(phase * 2) * 0.05 : 0); P.rot('rump', 0, sw * 0.16, sw * 0.09); P.rot('chest', 0, -sw * 0.06, 0);
      P.rot('head', Math.sin(phase * 2) * 0.06, 0, 0); P.rot('earL', Math.sin(phase * 2) * 0.1); P.rot('earR', Math.sin(phase * 2 + 0.4) * 0.1); P.rot('tail', 0.1);
    };
    switch (mode) {
      case 'walk': gait(Math.max(7, speed * 9), 0.45, 0.014, false); pant = 0.6; break;
      case 'trot': gait(Math.max(12, speed * 6), 0.75, 0.05, true); pant = 1; wagRate = 13; break;
      case 'lead':
        if (speed > 0.4) { gait(Math.max(11, speed * 6), 0.65, 0.04, true); pant = 1; }
        else { const look = smooth(0, 0.35, at); P.rot('neck', 0, 0.9 * look, 0); P.rot('head', 0.1, 1.2 * look, -0.25 * Math.sin(t * 2.2)); const hop = Math.max(0, Math.sin(t * 5)) * (at % 2.4 > 1.5 ? 1 : 0); P.mov('body', 0, hop * 0.045, 0); leg('fl', hop * 0.5, -hop * 0.8); pant = 1; wag = 0.8; }
        wagRate = 12; break;
      case 'sit': sit(); P.rot('head', br * 0.02, Math.sin(t * 0.6) * 0.25, Math.sin(t * 0.43) > 0.6 ? 0.35 : 0); pant = 0.8; wag = 0.6; break;
      case 'bark': {
        const cyc = (at * 2.6) % 1, k = cyc < 0.45 ? Math.sin(cyc / 0.45 * PI) : 0;
        P.mov('body', 0, k * 0.055, k * 0.03); P.rot('body', k * 0.22); P.rot('neck', k * 0.25); P.rot('head', k * 0.35); P.rot('jaw', -k * 0.65); P.rot('earL', k * 0.35); P.rot('earR', k * 0.35);
        leg('fl', -k * 0.2 + k * 0.45, -k * 0.7); leg('fr', k * 0.15, -k * 0.5); leg('bl', -k * 0.2); leg('br', -k * 0.2); wag = 0.5; wagRate = 16; break;
      }
      case 'growl': {
        const j = Math.sin(t * 55) * 0.012;
        P.mov('body', j * 0.3, -0.055, 0.04); P.rot('body', -0.12, 0, j); P.rot('neck', -0.25); P.rot('head', -0.05 + j, j, 0); P.rot('jaw', -0.14 - Math.abs(j) * 4); P.rot('earL', 0.95, 0, 0.35); P.rot('earR', 0.95, 0, -0.35);
        leg('fl', 0.45, -0.3); leg('fr', 0.45, -0.3); leg('bl', 0.5, -0.8); leg('br', 0.5, -0.8); P.rot('tail', -0.2); wag = 0.04; wagRate = 30; eyes = 0.62; break;
      }
      case 'pet': case 'playbow': {
        const bow = mode === 'playbow';
        P.mov('body', 0, -0.045, 0); P.rot('body', -0.34); leg('fl', 1.35, -0.1); leg('fr', 1.35, -0.1); P.mov('fl', 0, -0.03, 0); P.mov('fr', 0, -0.03, 0); leg('bl', 0.34); leg('br', 0.34);
        const w = Math.sin(t * 13); P.rot('rump', 0, w * 0.34, w * 0.2); P.mov('rump', w * 0.022, 0.015, 0); P.rot('neck', 0.4); P.rot('head', 0.28 + Math.sin(t * 6.5) * 0.08, 0, Math.sin(t * 3.2) * (bow ? 0.3 : 0.18));
        if (!bow) { P.rot('earL', 0.6, 0, 0.3 + w * 0.05); P.rot('earR', 0.6, 0, -0.3 - w * 0.05); eyes = 0.12; }
        P.rot('tail', 0.3); wag = 1.0; wagRate = 20; pant = 1; break;
      }
      case 'sleep':
        P.mov('body', 0, -0.13, 0); leg('fl', 1.5, -0.1); leg('fr', 1.5, -0.1); leg('bl', 1.4, 0); leg('br', 1.4, 0); P.rot('body', 0, 0, br * 0.01); P.mov('chest', 0, br * 0.006, 0);
        P.rot('neck', -0.5); P.rot('head', 0.1, 0.35, 0.22); P.rot('earL', 0.5, 0, 0.3); P.rot('earR', 0.5, 0, -0.3); eyes = 0.1; wag = 0; break;
      default: {
        P.mov('chest', 0, br * 0.004, 0); P.rot('head', br * 0.02, Math.sin(t * 0.55) * 0.3, Math.sin(t * 0.37) > 0.55 ? 0.38 : 0);
        const tw = Math.pow(Math.max(0, Math.sin(t * 1.9) * Math.sin(t * 3.3)), 8); P.rot('earL', tw * 0.6); pant = 0.75;
      }
    }
    if (s.look && !['growl', 'bark', 'sleep', 'lead', 'pet'].includes(mode)) {
      const la = c.lookAngles(s, 0.5); if (la) { P.rot('neck', clamp(la[1], -0.4, 0.8) * 0.4, clamp(la[0], -1.2, 1.2) * 0.4, 0); P.rot('head', clamp(la[1], -0.4, 0.8) * 0.5, clamp(la[0], -1.2, 1.2) * 0.45, 0); }
    }
    if (pant > 0) { const p = (0.6 + 0.4 * Math.sin(t * 11)) * pant; P.rot('jaw', -0.3 * p); P.mov('tongue', 0, 0, -0.016 * p); P.rot('tongue', -0.35 * p); }
    else { P.scale('tongue', 0.3); }
    P.scale('key', s.holding || s.key ? 1 : 0.001);
    P.apply(dt, mode);
    wagPh += dt * wagRate;
    rig.by.tail.rotation.y += Math.sin(wagPh) * wag; rig.by.rump.rotation.y += Math.sin(wagPh) * wag * 0.09;
    blink -= dt; if (blink < 0) { blink = 1.5 + Math.random() * 3; closed = 0.13; } closed = Math.max(0, closed - dt);
    const e = closed > 0 ? 0.1 : eyes;
    rig.by.eyeL.scale.set(1, e, 1); rig.by.eyeR.scale.set(1, e, 1);
    }
    mat.userData.u.uRim.value.set(mode === 'growl' ? 0xff9a70 : 0xa8d8ff);
    glow.material.color.set(mode === 'growl' ? 0xff7048 : 0x8fc4ff);
    c.light(s, dt);
  };
  c.rig = rig; c.update(0, {});
  return c;
}
