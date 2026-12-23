// How each resident keeps you while you sleep. Works on any player character: a pose laid over their own, a few props, and one spare material.
//   hush: tucked in.  suet: sat down to supper in a bib.  nettle: a china doll with a key in its back.  thorne: rooted, clipped and leafy.  latch: still dancing, with your own shadow.
// step() while asleep, release() on waking: it bursts off in under a second.
import { THREE, V, clamp, lerp, smooth, PI, TAU, seeded, once } from './kit.js';
import { Builder, bodyMaterial, surface, blob, tube, torus, sphere } from '../characters/core.js';
import { createCharacter } from '../characters/index.js';

const NULLRIG = [['c', null, 0, 0, 0]];
/** how high the middle of this one's head is, at rest, in its own space */
const headY = c => { if (c.restHead) return c.restHead; const a = c.anchors?.face || c.anchors?.head; let y = 1.335, o = c.rig?.by?.head; if (o?.userData.base) { y = a && a.parent === o ? a.position.y : 0; while (o?.userData.base) { y += o.userData.base.y; o = o.parent; } } return c.restHead = y; };
const build = f => { const b = new Builder(NULLRIG); f((g, o) => b.add(g, { bone: 'c', ...o })); const g = b.build(); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.boundingSphere.radius += 0.3; return g; };

// ---------------------------------------------------------------- the spare material: china glaze or a coat of moss, 0..1
export function takenMaterial(kind) {
  const m = bodyMaterial({ side: THREE.DoubleSide }), was = m.onBeforeCompile, key = m.customProgramCacheKey(), u = m.userData.u; u.uTake = { value: 0 }; u.uHY = { value: 1.335 }; u.uMoss = { value: kind === 'thorne' ? 1 : 0 };
  m.customProgramCacheKey = () => key + ':taken'; m.onBeforeCompile = sh => { was(sh); sh.fragmentShader = sh.fragmentShader.replace('uniform float uLit,', 'uniform float uTake, uMoss, uHY; uniform float uLit,').replace('vec3 V_ = normalize(vViewPosition);', `vec3 V_ = normalize(vViewPosition);
      if (uTake > 0.001) { vec3 a0 = max(diffuseColor.rgb, vec3(0.03)), q = vObj; float face = smoothstep(uHY - 0.23, uHY - 0.19, q.y) * smoothstep(-0.13, -0.17, q.z) * smoothstep(0.235, 0.2, length(vec2(q.x, (q.y - uHY) * 1.05)));
        if (uMoss < 0.5) {
          float n1 = hhNoise(q * 17.0 + 3.0), n2 = hhNoise(q * 41.0), li = min(abs(n1 - 0.5), 0.45 * abs(n2 - 0.5) + 0.012), ck = smoothstep(0.030, 0.008, li);
          vec3 a1 = mix(a0 * 1.25, vec3(0.94, 0.89, 0.86), 0.22); a1 = mix(a1, vec3(0.25, 0.17, 0.15), ck * 0.55);
          float ch = smoothstep(1.0, 0.25, length((vec2(abs(q.x), q.y) - vec2(0.11, uHY - 0.07)) / 0.055)) * step(q.z, -0.1); a1 = mix(a1, vec3(0.92, 0.26, 0.26), ch * 0.85);
          outgoingLight *= mix(vec3(1.0), a1 / a0, uTake); diffuseColor.rgb = mix(diffuseColor.rgb, a1, uTake);
          vec3 r_ = inverseTransformDirection(reflect(-V_, normal), viewMatrix); float w = smoothstep(0.72, 0.8, dot(r_, normalize(vec3(0.45, 0.62, -0.64)))) + 0.5 * smoothstep(0.9, 0.95, dot(r_, normalize(vec3(-0.7, 0.45, -0.5)))) + 0.35 * smoothstep(0.86, 0.95, dot(r_, normalize(vec3(-0.5, 0.5, 0.7))));
          outgoingLight += vec3(0.75, 0.8, 0.9) * w * uTake * (0.25 + 0.75 * uLit) * (1.0 - ck);
        } else {
          float n1 = hhNoise(q * 26.0), g_ = (1.0 - face) * smoothstep(0.0, 0.5, uTake * 1.6 - (1.0 - n1) * 0.6); vec3 a1 = mix(vec3(0.03, 0.075, 0.03), vec3(0.10, 0.17, 0.06), n1);
          outgoingLight *= mix(vec3(1.0), a1 / a0, g_); diffuseColor.rgb = mix(diffuseColor.rgb, a1, g_); } }`); Object.assign(sh.uniforms, { uTake: u.uTake, uHY: u.uHY, uMoss: u.uMoss }); };
  return m;
}

// ---------------------------------------------------------------- props
const quiltGeo = () => once('tk:quilt', () => build(put => { const C = ['#7a2f3e', '#d9b46a', '#3f5a78', '#c9c0ae', '#4f6b4a', '#8a5a7a'];
  put(surface(30, 24, (u, v) => { const x = lerp(-0.2, 0.86, u), z = lerp(-0.62, 0.34, v), e = Math.max(0, 1 - ((x - 0.34) / 0.56) ** 4) * Math.max(0, 1 - ((z + 0.12) / 0.5) ** 4); return [x + 0.012 * Math.sin(z * 30), 0.02 + 0.36 * Math.sqrt(e) * (0.82 + 0.18 * Math.sin(x * 9 + 1)) + 0.014 * Math.sin(x * 26 + z * 19), z]; }, { closed: false, uvScale: [6, 6] }), { tile: 'quilt', color: '#fff', rough: 0.95, paint: (x, y, z, c) => { const i = Math.floor((x + 0.2) / 0.178), j = Math.floor((z + 0.62) / 0.16); c.set(C[(i * 2 + j * 3 + 60) % 6]); if (x < -0.1) c.set('#efe6d4'); } }); }));
const tableGeo = () => once('tk:table', () => build(put => { // a low table over their knees, laid properly
  const T = 0.4, Z = -0.62; put(blob(0.42, 0.018, 0.27, { e1: 8, e2: 8, w: 24, h: 6 }).translate(0, T, Z), { color: '#f0e9dc', tile: 'weave' });
  put(surface(48, 5, (u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c) ** 6 + Math.abs(s) ** 6, 1e-6) ** (1 / 6), f = 1 + v * 0.09 * (1 + 0.8 * Math.sin(a * 14)); return [c * k * 0.42 * f, T - v * 0.17, Z + s * k * 0.27 * f]; }), { color: '#f0e9dc', tile: 'weave', paint: (x, y, z, c) => { if (y < T - 0.12) c.set('#a8302c'); } });
  for (const x of [-0.34, 0.34]) for (const z of [-0.2, 0.2]) put(tube([[x, 0, Z + z], [x, T, Z + z]], 0.022, { seg: 1, sides: 6 }), { color: '#4a2c1a' });
  put(torus(0.115, 0.012, 24, 6).rotateX(PI / 2).translate(0, T + 0.028, Z), { color: '#f8f6f2', rough: 0.2 }); put(blob(0.112, 0.012, 0.112, { w: 20, h: 5 }).translate(0, T + 0.022, Z), { color: '#f4f1ea', rough: 0.2 });
  put(blob(0.075, 0.03, 0.07, { w: 14, h: 8, deform: p => [p[0] * (1 + 0.12 * Math.sin(p[2] * 60)), p[1], p[2]] }).translate(0, T + 0.045, Z), { color: '#7a3a18', rough: 0.35, paint: (x, y, z, c) => { if (Math.sin(x * 90) * Math.sin(z * 80) > 0.5) c.set('#c86a24'); } }); for (const [x, z, h] of [[0.03, 0.02, 0.05], [-0.03, -0.015, 0.055]]) put(sphere(0.02, 8, 6).translate(x, T + h + 0.02, Z + z), { color: '#6a9a3a' });
  put(tube([[-0.19, T + 0.028, Z - 0.09], [-0.19, T + 0.028, Z + 0.1]], [0.009, 0.006], { seg: 1, sides: 5 }), { color: '#c8ccd4', metal: 0.9, rough: 0.25 }); for (const d of [-0.016, 0, 0.016]) put(tube([[-0.19 + d, T + 0.028, Z - 0.09], [-0.19 + d, T + 0.032, Z - 0.145]], 0.004, { seg: 1, sides: 4 }), { color: '#c8ccd4', metal: 0.9, rough: 0.25 });
  put(surface(16, 6, (u, v) => { const a = u * TAU, r = 0.035 + 0.008 * v; return [0.25 + Math.sin(a) * r, T + 0.02 + v * 0.12, Z - 0.1 + Math.cos(a) * r]; }), { color: '#8fb4c8', rough: 0.1 }); put(blob(0.036, 0.045, 0.036, { w: 12, h: 6 }).translate(0.25, T + 0.065, Z - 0.1), { color: '#e8e4d8' });
  put(tube([[-0.3, T + 0.02, Z - 0.12], [-0.3, T + 0.14, Z - 0.12]], 0.016, { seg: 1, sides: 8 }), { color: '#f4ecd8' }); put(blob(0.012, 0.028, 0.012, { w: 6, h: 6 }).translate(-0.3, T + 0.17, Z - 0.12), { color: '#ffb040', emit: 3 }); }));
const bibGeo = () => once('tk:bib', () => build(put => { // in chest space
  put(surface(26, 20, (u, v) => { const a = (u - 0.5) * 2, w = 0.10 + 0.075 * Math.sin(Math.min(1, v * 1.25) * PI * 0.62), sc = v > 0.93 ? 0.008 * Math.cos(u * TAU * 7) : 0; return [a * w, 0.155 - v * 0.33 - sc - 0.05 * a * a * v, -0.186 - 0.05 * Math.sin(v * PI * 0.8) + 0.07 * a * a]; }, { closed: false }), { color: '#fbf7ee', tile: 'weave', rough: 0.9, paint: (x, y, z, c) => { const ex = Math.hypot(x / 0.16, (y + 0.02) / 0.18); if (ex > 0.93) c.set('#c8322e'); const f = Math.hypot(x, (y + 0.03)); if (Math.abs(f - 0.062) < 0.01 && y < -0.035) c.set('#c8322e'); if (Math.hypot(Math.abs(x) - 0.028, y + 0.005) < 0.012) c.set('#c8322e'); if (Math.hypot(x - 0.06, y + 0.12) < 0.028) c.lerp(new THREE.Color('#7a3a18'), 0.8); } });
  for (const k of [-1, 1]) put(tube([[k * 0.09, 0.15, -0.17], [k * 0.15, 0.18, -0.03], [k * 0.09, 0.175, 0.12], [0, 0.17, 0.155]], 0.012, { seg: 10, sides: 5, flat: 2 }), { color: '#fbf7ee' }); for (const k of [-1, 1]) put(blob(0.045, 0.028, 0.016, { w: 10, h: 6 }), { color: '#fbf7ee', p: [k * 0.045, 0.17, 0.168], r: [0, 0, k * 0.4] }); }));
const spoonGeo = () => once('tk:spoon', () => build(put => { const o = { color: '#d4d8e0', metal: 1, rough: 0.18 }; put(tube([[0, 0, 0.06], [0, 0.006, -0.1], [0, 0, -0.17]], [0.008, 0.006, 0.006], { seg: 6, sides: 6 }), o); put(blob(0.03, 0.01, 0.042, { w: 12, h: 8 }).translate(0, 0, -0.2), o); }));
const keyGeo = () => once('tk:key', () => build(put => { const o = { color: '#d8a03c', metal: 0.95, rough: 0.25 }; put(tube([[0, 0, -0.06], [0, 0, 0.17]], 0.02, { seg: 1, sides: 10 }), o); put(torus(0.034, 0.012, 14, 6).translate(0, 0, 0.04), { ...o, color: '#a87424' }); put(torus(0.05, 0.018, 14, 6).translate(0, 0, 0.0), { ...o, color: '#7a5418' });
  for (const k of [-1, 1]) { put(torus(0.062, 0.017, 22, 8).translate(k * 0.075, 0, 0.19), o); } put(blob(0.03, 0.03, 0.022, { w: 10, h: 8 }).translate(0, 0, 0.18), o); }));

/** Leaves (and roots) that ride the character's own skeleton. Placed on its surface, leaving the face clear. */
function leafGeo(src, key, HY) {
  return once('tk:leaf:' + key, () => {
    const P = src.attributes.position, N = src.attributes.normal, SI = src.attributes.skinIndex, SW = src.attributes.skinWeight, I = src.index.array.subarray(0, Math.min(src.index.count, src.drawRange.count)), R = seeded(41), pos = [], nor = [], col = [], sf = [], si = [], sw = [], uv = [], idx = [];
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3(), w = new THREE.Vector3(), cc = new THREE.Color(); const cum = []; let A = 0;
    for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(P, I[i]); b.fromBufferAttribute(P, I[i + 1]); c.fromBufferAttribute(P, I[i + 2]); A += b.sub(a).cross(c.sub(a)).length(); cum.push(A); }
    const leaf = (p, n, s, i0, c0) => { t.set(R() - 0.5, R() * 0.9 - 0.15, R() - 0.5).addScaledVector(n, 0.25).normalize(); w.copy(t).cross(n).normalize(); const v0 = pos.length / 3, L = s * (0.75 + R() * 0.6), tip = p.clone().addScaledVector(t, L).addScaledVector(n, L * 0.45), mid = p.clone().addScaledVector(t, L * 0.45).addScaledVector(n, L * 0.42);
      for (const [q, k] of [[p, 0.55], [mid.clone().addScaledVector(w, L * 0.34), 1], [tip, 1.25], [mid.clone().addScaledVector(w, -L * 0.34), 0.9]]) { pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); cc.set(c0).multiplyScalar(k); col.push(cc.r, cc.g, cc.b); sf.push(0, 0.55, 0, 0); uv.push(0, 0); for (let j = 0; j < 4; j++) { si.push(SI.array[i0 * 4 + j]); sw.push(SW.array[i0 * 4 + j]); } } idx.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); };
    const G = ['#2c5a24', '#3a6e2a', '#234a20', '#4c7e30', '#5a8a3a']; let tries = 0, count = 0;
    while (count < 620 && tries++ < 4000) { const r = R() * A; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; } const i = lo * 3, p = new THREE.Vector3().fromBufferAttribute(P, I[i]).add(b.fromBufferAttribute(P, I[i + 1])).add(c.fromBufferAttribute(P, I[i + 2])).divideScalar(3); n.fromBufferAttribute(N, I[i]).normalize();
      if (p.y > HY - 0.21 && p.y < HY + 0.17 && p.z < -0.08 && Math.abs(p.x) < 0.2) continue; leaf(p, n, p.y > HY ? 0.085 : 0.075, I[i], G[(R() * 5) | 0]); count++; }
    const flowers = ['#e8e0f0', '#d86a8a']; for (let k = 0; k < 9; k++) { const i = I[(R() * I.length) | 0]; const p = new THREE.Vector3().fromBufferAttribute(P, i); if (p.z < -0.08 && p.y > HY - 0.25) continue; n.fromBufferAttribute(N, i).normalize(); for (let j = 0; j < 5; j++) leaf(p.clone().addScaledVector(n, 0.03), n, 0.04, i, flowers[k % 2]); }
    const g = new THREE.BufferGeometry(), F = (nm, q, s) => g.setAttribute(nm, new THREE.Float32BufferAttribute(q, s)); F('position', pos, 3); F('normal', nor, 3); F('uv', uv, 2); F('color', col, 3); F('aSurf', sf, 4); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); F('skinWeight', sw, 4); g.setIndex(idx); g.boundingSphere = src.boundingSphere.clone(); return g;
  });
}
const rootGeo = () => once('tk:roots', () => build(put => { const R = seeded(12); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + R() * 0.4, l = 0.24 + R() * 0.24, s = Math.sin(a), c = Math.cos(a), f = (d, y, k = 0) => [s * d + c * k, y, c * d - s * k]; put(tube([f(0.07, 0.24 + R() * 0.12), f(0.13, 0.1), f(0.2, 0.035, 0.03), f(0.2 + l * 0.6, 0.02, -0.03), f(0.2 + l, -0.02, 0.02)], [0.03, 0.034, 0.028, 0.016, 0.003], { seg: 12, sides: 6 }), { color: '#3a2a1c', rough: 0.95, tile: 'leather' }); }
  put(blob(0.36, 0.06, 0.34, { w: 20, h: 8, deform: (p, u) => [p[0] * (1 + 0.12 * Math.sin(u * 40)), p[1], p[2] * (1 + 0.1 * Math.cos(u * 31))] }), { color: '#1c130c', rough: 1 }); }));

const mainMesh = c => c.taken?.mesh || c.body.children.find(o => o.isSkinnedMesh), arm = (B, S, k, rx, ry, rz, el, f, ha = 0) => { const q = S === 'L' ? -1 : 1, m = (o, x, y, z) => { o.rotation.x = lerp(o.rotation.x, x, f); o.rotation.y = lerp(o.rotation.y, y, f); o.rotation.z = lerp(o.rotation.z, z, f); }; m(B['sh' + S], rx, ry * q, rz * q); m(B['el' + S], el, 0, 0); m(B['ha' + S], ha, 0, 0); };
const leg = (B, S, th, kn, out, f) => { const q = S === 'L' ? -1 : 1, a = B['th' + S].rotation; a.x = lerp(a.x, th, f); a.z = lerp(a.z, out * q, f); B['kn' + S].rotation.x = lerp(B['kn' + S].rotation.x, kn, f); };

const LOOK = {
  hush: { anim: 'asleep', open(c, T) { T.quilt = prop(T, quiltGeo(), c.body); T.quilt.position.x = 0.08; T.quilt.scale.set(1.1, 1, 1.05); T.quilt.scale.y = 0.01; }, step(c, T, f, dt, s) { T.quilt.scale.y = smooth(0, 0.7, T.t) * (1 + 0.035 * Math.sin(T.t * 1.5)); const o = s.own, up = Math.floor(smooth(0.5, 2.6, T.t) * 9) / 9; // seen from inside, somebody draws it up to your chin, a tug at a time
    T.quilt.rotation.y = o ? PI / 2 : 0; T.quilt.position.set(o ? 0.16 : 0.08, o ? lerp(-0.12, 0.05, up) : 0, o ? lerp(-0.75, -0.2, up) : 0); }, off(c, T, k) { T.quilt.position.y = k * 0.9; T.quilt.rotation.x = -k * 2.2; T.quilt.position.z = k * 0.8; T.quilt.scale.setScalar(Math.max(0.01, 1 - k * k)); } },
  suet: { anim: 'sit', open(c, T) { const B = c.rig.by; T.table = prop(T, tableGeo(), c.body); T.bib = prop(T, bibGeo(), B.chest); T.bib.position.set(0, 0, 0); T.spoon = prop(T, spoonGeo(), c.anchors.hand); c.setFace('asleep'); },
    step(c, T, f) { const B = c.rig.by, n = (T.t * 0.23) % 1, nod = n < 0.8 ? smooth(0.1, 0.8, n) : 1 - smooth(0.8, 0.86, n), g = smooth(0, 0.4, T.t); T.table.scale.setScalar(Math.max(0.01, g)); T.bib.scale.setScalar(Math.max(0.01, g));
      arm(B, 'R', 0, 0.72 - nod * 0.16, -0.12, 0.18, 0.95 - nod * 0.3, f, 0.0); arm(B, 'L', 0, 0.72, -0.12, 0.3, 0.72, f); B.spine.rotation.x = lerp(B.spine.rotation.x, 0.06 - nod * 0.12, f); B.neck.rotation.x = lerp(B.neck.rotation.x, -0.1 - nod * 0.25, f); B.head.rotation.set(-0.05 - nod * 0.45, 0, 0.1 * Math.sin(T.t * 0.7)); },
    burst(c, T, W) { W.bits.burst({ n: 14, ...T.at(0.5), r: 0.2, h: 0.2, colors: ['#f0e9dc', '#a8302c', '#7a3a18'], size: 0.03, speed: 1.6, up: 2.4, floor: T.floor }); }, off(c, T, k) { T.table.scale.setScalar(Math.max(0.01, 1 - k * 3)); T.spoon.visible = false; T.bib.position.set(0.5 * k, 0.9 * k - 1.0 * k * k, -0.8 * k); T.bib.rotation.set(-6 * k, 0, 4 * k); T.bib.scale.setScalar(Math.max(0.01, 1 - k ** 4)); } },
  nettle: { anim: 'idle', mat: 'nettle', calm: true, open(c, T) { T.key = prop(T, keyGeo(), c.rig.by.chest); T.key.position.set(0, -0.03, 0.17); c.setFace('neutral'); },
    step(c, T, f) { const B = c.rig.by, w = (T.t % 5) / 5, turn = Math.floor(T.t * 9) / 9 * 1.1, tick = Math.floor(T.t / 1.6), R = Math.sin(tick * 12.9) * 0.5; T.key.rotation.z = turn; T.key.scale.setScalar(Math.max(0.01, smooth(0.1, 0.4, T.t)) * 1.15); T.mat.userData.u.uTake.value = smooth(0, 0.6, T.t);
      const j = Math.exp(-((T.t % 1.6) * 9)) * Math.sin(T.t * 70) * 0.03; arm(B, 'R', 0, 0.75, 0, 0.34, 0.62, f); arm(B, 'L', 0, 0.35, 0, 0.4, 0.55, f); leg(B, 'L', 0, 0, 0.05, f); leg(B, 'R', 0, 0, 0.05, f); for (const n of ['hips', 'spine', 'chest']) { B[n].rotation.x *= 1 - f; B[n].rotation.z *= 1 - f; } B.neck.rotation.set(0, 0, 0); B.head.rotation.set(j - 0.04, R * 0.55, 0.12 + 0.1 * Math.sin(tick * 7.1)); void w; },
    burst(c, T, W) { W.bits.burst({ n: 64, ...T.at(0.85), r: 0.2, h: 1.2, colors: ['#f4ece6', '#efe2da', '#ffffff', '#e8a8a0', '#d9cfc8'], size: 0.042, speed: 2.6, up: 2.6, floor: T.floor, lit: 1.2 }); }, off(c, T, k) { T.mat.userData.u.uTake.value = Math.max(0, 1 - k * 7); T.key.position.set(0, -0.03 + k * 1.2 - k * k * 2.4, 0.17 + k * 1.6); T.key.rotation.x = k * 14; } },
  thorne: { anim: 'idle', mat: 'thorne', calm: true, open(c, T) { const m = mainMesh(c); T.lm = bodyMaterial({ side: THREE.DoubleSide, rimAmt: 0.25 }); c.use(T.lm); T.leaves = new THREE.SkinnedMesh(leafGeo(m.geometry, c.kind + ':' + (m.geometry.index.count), headY(c)), T.lm); T.leaves.bind(m.skeleton, m.bindMatrix); T.leaves.boundingSphere = m.boundingSphere.clone(); T.leaves.castShadow = false; c.body.add(T.leaves); T.props.push(T.leaves); T.roots = prop(T, rootGeo(), c.body); c.setFace('asleep'); },
    step(c, T, f) { const B = c.rig.by, s = Math.sin(T.t * 0.8) * 0.02, g = smooth(0, 0.6, T.t); T.mat.userData.u.uTake.value = g; T.leaves.geometry.setDrawRange(0, Math.floor(T.leaves.geometry.index.count / 6 * g) * 6); T.roots.scale.setScalar(Math.max(0.01, g)); // clipped into a teapot
      arm(B, 'R', 0, 0.12, 0, 1.9 + s, 1.15, f, -0.9); arm(B, 'L', 0, -0.35, 0, 0.75, 1.75, f, 0.5); leg(B, 'L', 0, 0, -0.03, f); leg(B, 'R', 0, 0, -0.03, f); B.hips.rotation.z = -0.05; B.spine.rotation.set(0, 0, 0.06 + s); B.head.rotation.set(-0.12, 0, -0.18 + s); },
    burst(c, T, W) { W.bits.burst({ n: 90, ...T.at(0.8), r: 0.25, h: 1.4, colors: ['#2c5a24', '#4c7e30', '#3a6e2a', '#6a9a44', '#e8e0f0'], size: 0.04, speed: 2.4, up: 2.2, drag: 2.4, g: 3.2, floor: T.floor, life: 2.2 }); }, off(c, T, k) { T.mat.userData.u.uTake.value = Math.max(0, 1 - k * 6); T.leaves.visible = k < 0.08; T.roots.scale.set(1, Math.max(0.01, 1 - k * 1.6), 1); } },
  latch: { anim: 'idle', calm: true, open(c, T, W) { const g = T.partner = W.make(c.kind, { variant: c.variant || 0 }); T.pm = bodyMaterial({ ghost: true, glow: 0x3a1f78, rim: 0xa078ff, rimAmt: 1.2, side: THREE.DoubleSide }); T.pm.color.set(0x140a26); g.body.traverse(o => { if (o.isSkinnedMesh) { o.material = T.pm; o.castShadow = false; o.renderOrder = 3; } else if (o.isMesh) o.visible = false; }); g.use(T.pm); c.setFace('asleep'); },
    place(T, s) { const a = T.t * 0.75, r = 0.21; T.a = a; return { ...s, x: s.x + Math.sin(a) * r, z: s.z + Math.cos(a) * r, y: s.y + 0.015 * Math.abs(Math.sin(T.t * 2.4)), yaw: a }; },
    step(c, T, f, dt, s) { const B = c.rig.by, G = T.partner.rig.by, st = Math.sin(T.t * 2.4), r = 0.21, k = smooth(0, 0.6, T.t); T.pm.userData.u.uFade.value = 0.85 * k;
      const pr = s.own ? 0.52 : r * 1.05; T.partner.update(dt, { ...s, x: s.x - Math.sin(T.a) * pr, z: s.z - Math.cos(T.a) * pr, yaw: T.a + PI, anim: 'idle', torch: 0 });
      for (const [b, S, d] of [[B, 'L', 1], [G, 'R', -1]]) arm(b, S, 0, 0.5, 0.1, 1.35 + st * 0.05, 0.35, S === 'L' ? f : 1); arm(B, 'R', 0, 0.95, -0.15, 0.25, 0.75, f); arm(G, 'L', 0, 0.75, -0.35, 0.3, 1.0, 1); for (const b of [B, G]) { leg(b, 'L', 0.16 * st, -0.2 * Math.max(0, st), 0.06, 1); leg(b, 'R', -0.16 * st, -0.2 * Math.max(0, -st), 0.06, 1); b.hips.rotation.z = 0.06 * st; }
      B.spine.rotation.x = -0.12 * f; B.neck.rotation.x = -0.12 * f; B.head.rotation.set(-0.35 * f, 0.1, 0.38 * f + 0.05 * st); G.head.rotation.set(-0.16, 0, 0.2); },
    off(c, T, k, dt, s) { T.pm.userData.u.uFade.value = 0.85 * (1 - k); T.partner.update(dt, { ...s, x: s.x - Math.sin(T.a) * (0.25 + k * 0.7), z: s.z - Math.cos(T.a) * (0.25 + k * 0.7), y: s.y + k * 0.4, yaw: T.a + PI, anim: 'wave' }); } },
};
function prop(T, geo, parent) { const m = new THREE.Mesh(geo, T.pmat); m.castShadow = false; parent.add(m); T.props.push(m); return m; }
export const TAKERS = Object.keys(LOOK);
/** seen from inside, for the first seconds: how high your eyes are, where they are drawn to, and whether you are being danced round */
export const EYES = { dur: 4.2, hush: { y: 0.6, pitch: -0.3 }, suet: { y: 0.92, pitch: -0.5 }, nettle: { y: 1.5, pitch: -0.12 }, thorne: { y: 1.5, pitch: -0.12 }, latch: { y: 1.5, pitch: -0.05, spin: 1 } };

/** W: {make(kind, opts), bits}. One instance serves everybody. */
export function createTaken(W) {
  function open(c, by, s) {
    if (c.taken) close(c); const L = LOOK[by]; if (!L) return null; const T = c.taken = { by, L, t: 0, off: -1, props: [], floor: s.y, had: c.forcedFace }; T.pmat = bodyMaterial({ side: THREE.DoubleSide, rimAmt: 0.4 }); c.use(T.pmat); T.mesh = mainMesh(c);
    T.at = y => { const p = c.root.position; return { x: p.x, y: p.y + y, z: p.z }; };
    if (L.mat) { T.orig = T.mesh.material; const was = T.orig.userData.u, m = T.mat = c.spareMat?.[L.mat] || takenMaterial(L.mat); (c.spareMat ||= {})[L.mat] = m; if (!c.materials.includes(m)) c.use(m); m.userData.u.uRim.value.copy(was.uRim.value); m.userData.u.uHY.value = headY(c); T.mesh.material = m; }
    L.open(c, T, W); return T;
  }
  function close(c) { const T = c.taken; if (!T) return; c.taken = null; for (const p of T.props) p.removeFromParent(); if (T.orig) T.mesh.material = T.orig; for (const m of [T.pmat, T.lm]) if (m) { c.materials.splice(c.materials.indexOf(m), 1); m.dispose(); } if (T.partner) T.partner.dispose(); c.setFace(T.had || null); }
  return {
    /** the whole update for somebody who is asleep; use it in place of c.update */
    step(c, by, dt, s) {
      let T = c.taken; if (!LOOK[by]) { if (T) close(c); c.update(dt, { ...s, anim: 'asleep', mode: 'asleep', emote: null, torch: 0, look: null }); return; }
      if (!T || T.by !== by || T.off >= 0) T = open(c, by, s); T.t += dt; const L = T.L, f = smooth(0, 0.45, T.t), q = L.place ? L.place(T, s) : s; T.s = q;
      c.update(dt, { ...q, anim: L.anim, mode: L.anim, emote: null, torch: 0, look: null, scared: false }); L.step(c, T, f, dt, s);
    },
    /** awake: call after c.update for anybody who has c.taken; it bursts, then cleans up */
    after(c, dt, s) { const T = c.taken; if (!T) return; if (T.off < 0) { T.off = 0; T.L.burst?.(c, T, W); c.setFace('scared'); } T.off += dt; const k = T.off / 0.85; if (k >= 1) { close(c); return; } T.L.off(c, T, k, dt, s); },
    close,
  };
}
