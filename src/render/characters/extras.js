// Late creepy details: Thorne's shears coming out of a hedge, the party cut in box, briar round the Keeper's arm, and ghostly tints.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, blob, loft, Rig, Builder, Poser, skinned, cached, bodyMaterial } from './core.js';
import { Character } from './base.js';
import { kit } from './thorne.js';

const PI = Math.PI, TAU = PI * 2;

// ------------------------------------------------------------ the shears
// Long reach: two rusted blades held by two hands of root. Forward is -Z; the hedge face is at z = 0.
const SH_Y = 1.42, SH_RIG = [['root', null, 0, 0, 0], ['arm', 'root', 0, SH_Y, 0, 'YXZ'], ['bL', 'arm', 0, SH_Y, -0.42], ['bR', 'arm', 0, SH_Y, -0.42], ['shake', 'root', 0, SH_Y, 0.1]];
function shearsGeo() {
  const b = new Builder(SH_RIG), R = seeded(41);
  for (const [bone, k] of [['bL', -1], ['bR', 1]]) {
    b.add(kit.bladeGeo(k), { bone, color: '#8f959c', tile: 'brushed', metal: 0.85, rough: 0.4, r: [PI / 2, 0, 0], s: [1.25, 1.25, 1.25], p: [0, SH_Y + k * 0.012, -0.42], paint: kit.rust }); // laid flat: the blades open sideways
    const hx = -k * 0.24, skin = (x, y, z) => [bone, 'arm', smooth(0.12, 0.85, z)];
    kit.vine(b, R, [[0, SH_Y, -0.4], [hx * 0.55, SH_Y, -0.2], [hx, SH_Y - 0.01, 0.05]], [0.022, 0.026, 0.03], { bone, color: '#5a4028', seg: 6 });
    // a hand of root closed round the grip, with too many fingers, and a forearm that goes on into the dark
    b.add(blob(0.062, 0.055, 0.075, { w: 9, h: 7 }), { bone, color: '#33261b', tile: 'hair', rough: 0.9, p: [hx, SH_Y + 0.05, 0.06] });
    for (let i = 0; i < 6; i++) { const z = -0.03 + i * 0.03, s = 0.9 + R() * 0.4; kit.vine(b, R, [[hx + k * 0.02, SH_Y + 0.075, z + 0.02], [hx + k * 0.062 * s, SH_Y + 0.03, z], [hx + k * 0.045, SH_Y - 0.04, z - 0.01], [hx - k * 0.02, SH_Y - 0.05, z - 0.02 - R() * 0.03]], [0.016, 0.013, 0.01, 0.003], { bone, seg: 5, sides: 4, thorns: 1 }); }
    kit.vine(b, R, [[hx, SH_Y + 0.05, 0.08], [hx * 1.15, SH_Y + 0.1, 0.34], [hx * 0.9, SH_Y + 0.02, 0.62], [hx * 1.5, SH_Y - 0.06, 1.0]], [0.05, 0.06, 0.07, 0.08], { skin, seg: 9, sides: 6, thorns: 9 });
    kit.vine(b, R, [[hx * 1.2, SH_Y + 0.12, 0.14], [hx * 0.8, SH_Y + 0.02, 0.4], [hx * 1.4, SH_Y + 0.08, 0.8]], [0.012, 0.018, 0.02], { skin, seg: 8, sides: 3, thorns: 4 });
  }
  b.add(blob(0.03, 0.03, 0.03, { w: 8, h: 6 }), { bone: 'arm', color: '#2a2624', metal: 0.8, rough: 0.5, p: [0, SH_Y + 0.02, -0.42] });
  kit.tuft(b, R, [0, SH_Y, 0.1], 0.4, 46, { bone: 'shake', rx: 0.46, ry: 0.32, rz: 0.12, len: 0.1, snow: 0.3 });
  return b.build();
}
function createShears() {
  const c = new Character(1.8); c.kind = 'shears'; const rig = new Rig(SH_RIG), mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8e8, rimAmt: 0.3 }));
  const m = skinned(cached('shears', shearsGeo), rig, mat); m.frustumCulled = false; c.body.add(m); c.anchor('head', rig.by.arm, 0, 0, -0.9); c.anchor('hand', rig.by.arm, 0, 0, -1.2);
  const P = new Poser(rig, 30);
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s); const mode = s.mode === 'snip' || s.mode === 'retract' ? s.mode : 'emerge'; c.tick(mode, dt); const t = s.modeT ?? c.animT; P.begin();
    // it comes out in small, patient pushes; the blades open as it comes
    const n = t / 2.2 * 5, push = clamp((Math.floor(n) + smooth(0.2, 0.8, n % 1)) / 5, 0, 1); let out, open;
    if (mode === 'emerge') { out = lerp(0.95, 0, push); open = 0.1 + 0.42 * smooth(0.5, 1, push); if (t > 1.7) P.rot('arm', 0, Math.sin(c.time * 23) * 0.012, 0); }
    else if (mode === 'snip') { const k = smooth(0, 0.07, t); out = -0.22 * k; open = 0.52 * (1 - k) + 0.02; if (t > 0.35) open += 0.12 * Math.abs(Math.sin((t - 0.35) * 18)) * smooth(0.7, 0.4, t); } // snip, and two tidy little ones after
    else { out = lerp(-0.1, 1.25, smooth(0, 0.7, t)); open = 0.04; }
    P.mov('arm', Math.sin(c.time * 1.7) * 0.012, Math.sin(c.time * 2.3) * 0.01, out); P.rot('arm', Math.sin(c.time * 1.3) * 0.03, 0, Math.sin(c.time * 0.9) * 0.05); P.rot('bL', 0, open, 0); P.rot('bR', 0, -open, 0);
    const j = mode === 'emerge' ? 1 - smooth(0.6, 1, n % 1) : mode === 'retract' ? 1 : 0.2; P.rot('shake', 0, 0, Math.sin(c.time * 38) * 0.05 * j); P.mov('shake', 0, Math.sin(c.time * 31) * 0.012 * j, 0);
    P.apply(dt, mode, true); c.light(s, dt);
  };
  c.rig = rig; return c;
}

// ------------------------------------------------------------ the party, in box
// variant 0..3 = the four players by slot shape; `grow` 0..3 = how far he has got. Freshly cut, on a turned stem in a lead tub.
const TOP_RIG = [['root', null, 0, 0, 0], ['body', 'root', 0, 0.42, 0], ['head', 'body', 0, 1.02, 0, 'YXZ']];
const box = (b, R, c, r, n, o = {}) => kit.hedge(b, R, c, r, { bone: 'body', q: 1, len: 0.05, w: 12, h: 9, ...o, n: Math.round(n * 1.25) });
function topiaryGeo(v, g) {
  const b = new Builder(TOP_RIG), R = seeded(300 + v * 11 + g);
  b.add(loft([[0.02, 0.19], [0.05, 0.2], [0.26, 0.235], [0.29, 0.255], [0.31, 0.25], [0.3, 0.2]].map(([y, r]) => ({ y, rx: r, rz: r })), { seg: 14 }), { bone: 'root', color: '#59606a', tile: 'brushed', metal: 0.3, rough: 0.7 });
  kit.snow(b, [0, 0.3, 0], 0.2, 0.05, 0.2, { bone: 'root' });
  if (g === 0) { kit.vine(b, R, [[0, 0.28, 0], [0.02, 0.42, 0], [0, 0.55, 0]], [0.035, 0.03, 0.028], { bone: 'root', seg: 4 }); box(b, R, [0, 0.82, 0], [0.31, 0.33, 0.31], 230, { len: 0.075 }); return b.build(); } // only a ball. Nothing to see
  // legs, together, then a trunk and a head with nothing on it
  for (const k of [-1, 1]) box(b, R, [k * 0.085, 0.46, 0], [0.085, 0.24, 0.1], 60, { w: 8, h: 6 });
  box(b, R, [0, 0.82, 0], v === 1 ? [0.2, 0.24, 0.15] : [0.215, 0.23, 0.15], 170);
  box(b, R, [0, 1.19, 0], [0.15, 0.17, 0.155], 130, { bone: 'head', len: 0.042, hole: g > 1 ? (x, y, z) => z < -0.09 && Math.abs(Math.abs(x) - 0.058) < 0.03 && Math.abs(y - 1.21) < 0.032 : null });
  if (g === 1) return b.build();
  // arms: by your side the first time, reaching the next
  const up = g === 3; for (const k of [-1, 1]) { const a = [k * 0.22, 0.97, 0], e = up && k === (v % 2 ? 1 : -1) ? [k * 0.3, 0.98, -0.3] : [k * 0.29, 0.7, -0.03]; kit.hedgeLimb(b, R, a, e, 0.075, 0.06, { bone: 'body', q: 1, n: 60, len: 0.045 }); if (up && e[2] < -0.2) for (let i = 0; i < 4; i++) kit.vine(b, R, [[e[0], e[1], e[2]], [e[0] + (i - 1.5) * 0.028, e[1] + 0.01, e[2] - 0.08], [e[0] + (i - 1.5) * 0.045, e[1] - 0.03, e[2] - 0.15]], [0.011, 0.008, 0.002], { bone: 'body', seg: 4, sides: 3 }); }
  // what makes it you: headphones, a plait, a cap, a hood
  if (v === 0) { for (const k of [-1, 1]) box(b, R, [k * 0.165, 1.2, 0], [0.045, 0.07, 0.07], 26, { bone: 'head', w: 8, h: 6 }); kit.vine(b, R, [[-0.165, 1.25, 0], [-0.1, 1.38, 0], [0.1, 1.38, 0], [0.165, 1.25, 0]], [0.018, 0.02, 0.02, 0.018], { bone: 'head', seg: 8 }); }
  if (v === 1) for (let i = 0; i < 5; i++) box(b, R, [0, 1.22 - i * 0.095, 0.17 + Math.sin(i * 0.7) * 0.03], [0.055 - i * 0.004, 0.06, 0.05], 20, { bone: i < 3 ? 'head' : 'body', w: 7, h: 5 });
  if (v === 2) { box(b, R, [0, 1.3, 0], [0.165, 0.08, 0.17], 50, { bone: 'head', w: 9, h: 6 }); box(b, R, [0, 1.27, -0.19], [0.12, 0.022, 0.11], 34, { bone: 'head', w: 8, h: 5 }); }
  if (v === 3) box(b, R, [0, 1.2, 0.045], [0.19, 0.21, 0.16], 90, { bone: 'head', w: 9, h: 7 });
  if (up) { // he has cut the face. It is not a good likeness, which is worse
    kit.sockets(b, [0, 1.21, -0.135], 0.03, 0.058, { bone: 'head' }); kit.vine(b, R, [[-0.065, 1.115, -0.125], [-0.03, 1.09, -0.15], [0.03, 1.09, -0.15], [0.065, 1.115, -0.125]], [0.006, 0.011, 0.011, 0.006], { bone: 'head', color: '#15100c', seg: 6, sides: 3 });
  }
  return b.build();
}
function createTopiary({ variant = 0, grow = 0 } = {}) {
  const v = ((variant % 4) + 4) % 4, c = new Character(1.4); c.kind = 'topiary'; c.variant = v; let g = -1, mesh = null; const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8e8, rimAmt: 0.16 }));
  let rig, P, hy = 0; c.setGrow = n => { n = clamp(n | 0, 0, 3); if (n === g) return; g = n; if (mesh) mesh.removeFromParent(); rig = new Rig(TOP_RIG); P = new Poser(rig, 20); mesh = skinned(cached('topiary' + v + n, () => topiaryGeo(v, n)), rig, mat); c.body.add(mesh); c.rig = rig; c.anchor('head', rig.by.head, 0, 0.18, 0); };
  c.setGrow(grow);
  // it only moves its head, and only while nobody is looking: pass s.seen
  c.update = (dt, s = {}) => { dt = Math.min(dt, 0.1); c.place(dt, s); if (s.grow !== undefined) c.setGrow(s.grow); if (!s.seen && s.look && g > 1) { const a = c.lookAngles(s, 1.2); if (a) hy = clamp(a[0], -1.5, 1.5); } P.begin(); if (g > 1) P.rot('head', 0, hy, g === 3 ? 0.14 * (v % 2 ? -1 : 1) : 0); P.apply(dt, 'still', true); c.light(s, dt); };
  return c;
}

// ------------------------------------------------------------ briar round the Keeper's arm
// One long winding from a bone's origin along `dir`, grown and withered with setGrow(0..1). Parent it to that bone.
export function createBriarWrap(len, radius, dir = [0, -1, 0]) {
  const BONES = [['root', null, 0, 0, 0]], mat = bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8e8, rimAmt: 0.35 }), geo = cached('briarwrap' + len + radius, () => {
    const b = new Builder(BONES), R = seeded(9);
    for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * TAU * 3.2 + j * 2.1, r = radius * (1.02 + 0.16 * Math.sin(i * 1.7 + j)); pts.push([Math.cos(a) * r, t * len, Math.sin(a) * r]); } kit.vine(b, R, pts, [0.11, 0.1, 0.08, 0.05].map(x => x * radius * 1.5), { bone: 'root', seg: 52, sides: 5, thorns: 30 });
      for (let i = 3; i < 26; i += 4) kit.tuft(b, R, pts[i], radius * 0.32, 9, { bone: 'root', len: radius * 0.42, snow: 0.2 }); }
    const g = b.build(); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); return g;
  });
  const m = new THREE.Mesh(geo, mat), full = geo.index.count; m.frustumCulled = false; m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...dir).normalize()); let k = 0;
  return { mesh: m, material: mat, setGrow(v, dt = 1) { k += clamp(v - k, -dt * 1.6, dt * 1.1); m.visible = k > 0.01; m.scale.set(0.9 + 0.1 * k, Math.max(0.02, k), 0.9 + 0.1 * k); geo.setDrawRange(0, full); mat.userData.u.uLit.value = 0.9; }, dispose() { m.removeFromParent(); mat.dispose(); } };
}

// ------------------------------------------------------------ ghosts of people who are not here
/** Turn any character into a warm, see-through memory of itself. amount 0..1 fades it in and out. */
export function ghostly(c, color = 0xffc070, amount = 1) {
  const C = new THREE.Color(color);
  for (const m of c.materials) { const u = m.userData.u; if (!u) continue; if (!m.userData.gh) { m.userData.gh = { t: m.transparent }; m.transparent = true; m.needsUpdate = true; u.uRim.value.copy(C); u.uRimAmt.value = 2.2; u.uTint.value.copy(C).lerp(new THREE.Color(1, 1, 1), 0.25).multiplyScalar(1.25); } u.uFade.value = 0.62 * amount; }
  c.root.traverse(o => { if (o.isMesh) o.castShadow = false; }); return c;
}

export const EXTRA_KINDS = { shears: createShears, topiary: createTopiary };
