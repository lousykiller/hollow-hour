// The stage every first-person scare plays on: a group glued to the lens, drawn over the mansion with its own light,
// plus one full-screen veil for flashes, blackouts and eyelids. Everything is a pure function of time.
import { THREE, clamp, lerp, rig, once } from './kit.js';
import * as H from './heroes.js';

export const U = 0.3; // metres per hero unit
const EASE = { l: x => x, o: x => 1 - 2 ** (-9 * x) * (1 - x), i: x => x * x * x, s: x => x * x * (3 - 2 * x), b: x => { const q = x - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; } };
/** key(t, [t0, v], [t1, v, ease], ...): ease names the way INTO that key. o out, i in, s smooth, b overshoot, l linear, h hold */
export function key(t, ...ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, v] = ks[i - 1], [b, w, e = 's'] = ks[i]; return e === 'h' ? v : lerp(v, w, EASE[e]((t - a) / (b - a))); }
  return ks[ks.length - 1][1];
}
export const pulse = (t, at, len) => t >= at && t < at + len ? 1 : 0;
// Shake written in kicks, sampled per 60 Hz frame so it is the same shake on every phone.
const rnd = n => { const s = Math.sin(n * 91.7 + 17.3) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
export function kicks(t, list) {
  let x = 0, y = 0, r = 0; const f = Math.floor(t * 60);
  for (const [at, amp, dx = 0.3, dy = 1, hold = 0] of list) { const q = t - at; if (q < 0) continue; const a = amp * (q < hold ? 1 : Math.exp(-(q - hold) * 9)); if (a < 0.002) continue; const w = Math.cos(q * 62); x += a * (dx * w + rnd(f) * 0.45); y += a * (dy * w + rnd(f + 40) * 0.45); r += a * (rnd(f + 80) * 0.5 + dx * w * 0.4); }
  return [x, y, r];
}

const BACK = { vs: `uniform float uZ; varying vec2 vU; void main(){ vU = position.xy; vec4 c = projectionMatrix * vec4(0.0, 0.0, -uZ, 1.0); gl_Position = vec4(position.xy, c.z / c.w, 1.0); }`,
  fs: `uniform float uKeep; uniform vec3 uTint; varying vec2 vU; void main(){ gl_FragColor = vec4(uTint * (1.0 - 0.45 * dot(vU, vU)), uKeep); }` };
const VEIL = { vs: `varying vec2 vU; void main(){ vU = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fs: `uniform float uWhite, uBlack, uLid, uAsp, uEdge, uIris, uCrack, uT; uniform vec3 uEdgeC, uIrisC, uWhiteC; uniform vec2 uCrackP; varying vec2 vU;
  float h(float n){ return fract(sin(n * 91.345) * 47453.545); }
  void main(){
    vec3 c = vec3(0.0); float a = uBlack; vec2 p = vU * vec2(uAsp, 1.0) / max(1.0, uAsp * 0.62);
    if (uLid > 0.0) { float y = 1.12 * (1.0 - uLid) * (1.0 - 0.32 * vU.x * vU.x) - 0.05; a = max(a, smoothstep(y - 0.10, y + 0.05, abs(vU.y))); }
    float r = length(p) + 0.05 * sin(atan(p.y, p.x) * 7.0 + uT * 6.0) + 0.03 * sin(atan(p.y, p.x) * 17.0 - uT * 9.0);
    if (uIris < 3.0) { a = max(a, smoothstep(uIris - 0.06, uIris + 0.02, r)); c += uIrisC * smoothstep(0.16, 0.0, abs(r - uIris)); }
    float e = smoothstep(0.55, 1.5, length(vU)) * uEdge; c = mix(c, uEdgeC, e * (1.0 - a)); a = max(a, e);
    if (uCrack > 0.0) { vec2 q = (vU - uCrackP) * vec2(uAsp, 1.0); float d = length(q), an = atan(q.y, q.x), m = 1e3; for (int i = 0; i < 13; i++) { float f = float(i), aa = f * 0.4833 + h(f) * 0.35 + sin(d * 9.0 + f * 5.0) * 0.07 + sin(d * 23.0 + f) * 0.03; float da = abs(atan(sin(an - aa), cos(an - aa))) * d; if (d < uCrack * (0.5 + h(f + 9.0) * 1.6)) m = min(m, da); }
      for (int i = 1; i < 4; i++) { float rr = float(i) * 0.19 * (1.0 + 0.12 * sin(an * 5.0 + float(i) * 2.0)); if (rr < uCrack * 0.8 && h(floor(an * 3.0) + float(i) * 7.0) > 0.4) m = min(m, abs(d - rr)); }
      float ln = smoothstep(0.007, 0.0015, m); c = mix(c, vec3(1.5, 1.7, 2.0), ln); a = max(a, ln * 0.85); }
    c = mix(c, uWhiteC, uWhite); a = max(a, uWhite); gl_FragColor = vec4(c, a);
  }` };

export function createStage(scene) {
  const root = new THREE.Group(); root.matrixAutoUpdate = false; root.visible = false; scene.add(root);
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const back = new THREE.Mesh(tri, new THREE.ShaderMaterial({ vertexShader: BACK.vs, fragmentShader: BACK.fs, uniforms: { uZ: { value: 4 }, uKeep: { value: 0.2 }, uTint: { value: new THREE.Color(0, 0, 0) } }, transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendEquation: THREE.AddEquation, depthFunc: THREE.AlwaysDepth, depthWrite: true }));
  back.frustumCulled = false; back.renderOrder = 1000;
  const veil = new THREE.Mesh(tri, new THREE.ShaderMaterial({ vertexShader: VEIL.vs, fragmentShader: VEIL.fs, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uWhite: { value: 0 }, uBlack: { value: 0 }, uLid: { value: 0 }, uAsp: { value: 2 }, uEdge: { value: 0 }, uIris: { value: 9 }, uCrack: { value: 0 }, uCrackP: { value: new THREE.Vector2() }, uT: { value: 0 }, uEdgeC: { value: new THREE.Color(0.5, 0, 0.02) }, uIrisC: { value: new THREE.Color(0, 0, 0) }, uWhiteC: { value: new THREE.Color(5, 5, 5.4) } } }));
  veil.frustumCulled = false; veil.renderOrder = 3000; scene.add(veil); veil.visible = false; root.add(back);
  const heroes = {}, v = veil.material.uniforms, bu = back.material.uniforms;
  function hero(name) {
    if (!heroes[name]) { const h = heroes[name] = H[name](); h.group.scale.setScalar(U); h.group.rotation.order = 'ZYX'; h.extra ||= []; for (const e of h.extra) { e.userData.s = e.scale.x; e.rotation.order = 'ZYX'; } }
    return heroes[name];
  }
  const st = {
    root, veil, heroes, hero, aspect: 2, tan: 0.6, amt: 1, gentle: false, view: null,
    begin(camera, o) { // wipe last frame's settings
      st.aspect = camera.aspect; v.uAsp.value = camera.aspect; st.t = o.t; st.amt = o.reduceMotion ? 0.15 : 1; st.gentle = !!o.gentle; st.noFlash = !!o.reduceFlash || !!o.gentle; st.cast = [];
      Object.assign(st, { view: { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: 0, fov: 0, abs: 0 } });
      v.uWhite.value = v.uBlack.value = v.uLid.value = v.uEdge.value = v.uCrack.value = 0; v.uIris.value = 9; v.uIrisC.value.set(0, 0, 0); v.uWhiteC.value.set(5, 5, 5.4); v.uEdgeC.value.set(0.5, 0, 0.02); v.uT.value = o.t; bu.uKeep.value = 0.2; bu.uTint.value.set(0, 0, 0);
      rig.uT.value = o.t; if (o.keepRig) return; rig.uGain.value = 1; rig.uFlat.value = 0; rig.uFar.value = 1.6; rig.uP0.value.set(0.12, -0.5, -0.12); rig.uC0.value.set(2.4, 2.0, 1.6); rig.uP1.value.set(0.6, 0.6, -0.1); rig.uC1.value.set(0.5, 0.7, 1.4); rig.uAmb.value.set(0.03, 0.03, 0.05); rig.uRimC.value.set(0.3, 0.4, 0.8);
    },
    lens(camera) { st.aspect = camera.aspect; st.tan = Math.tan((camera.fov + st.view.fov) * Math.PI / 360); v.uAsp.value = camera.aspect; },
    /** put a hero's face on screen: x,y in -1..1 of the frame, s = share of the frame it fills (1 = edge to edge on the tight side) */
    face(h, { x = 0, y = 0, s = 1, roll = 0, yaw = 0, pitch = 0, dx = 0, dy = 0 }) {
      const d = Math.max(h.hh * U / (s * st.tan), h.hw * U / (s * 1.02 * st.tan * st.aspect));
      h.group.position.set(x * d * st.tan * st.aspect - dx * U, y * d * st.tan - dy * U, -d); h.group.rotation.set(pitch, yaw, roll); if (h.group.parent !== root) root.add(h.group); h.group.visible = true; st.cast.push(h.group); return d;
    },
    /** a hand (or any prop) at frame position x,y and z metres from the lens */
    prop(o, { x = 0, y = 0, z = 0.4, roll = 0, yaw = 0, pitch = 0, curl, s = 1, tight = true, arm = false }) {
      if (arm && st.aspect < 1) roll *= -0.75; // upright phones: arms come in from the sides, not up through the face
      const asp = tight && st.aspect > 1 ? 1 + (st.aspect - 1) * 1 : st.aspect; o.position.set(x * z * st.tan * asp, y * z * st.tan, -z); o.rotation.set(pitch, yaw, roll); o.scale.setScalar(U * s * (o.userData.s || 1)); if (curl !== undefined) o.curl(curl); if (o.parent !== root) root.add(o); o.visible = true; st.cast.push(o);
    },
    light(o) { for (const [k, q] of [['p0', 'uP0'], ['c0', 'uC0'], ['p1', 'uP1'], ['c1', 'uC1'], ['amb', 'uAmb'], ['rim', 'uRimC']]) if (o[k]) rig[q].value.set(...o[k]); for (const [k, q] of [['gain', 'uGain'], ['far', 'uFar'], ['flat', 'uFlat']]) if (o[k] !== undefined) rig[q].value = o[k]; },
    white(a, c) { v.uWhite.value = st.noFlash ? 0 : clamp(a, 0, 1); if (c) v.uWhiteC.value.set(...c); },
    black(a) { v.uBlack.value = clamp(a, 0, 1); }, lids(a) { v.uLid.value = clamp(a, 0, 1); }, edge(a, c) { v.uEdge.value = a; if (c) v.uEdgeC.value.set(...c); },
    iris(r, c) { v.uIris.value = r; if (c) v.uIrisC.value.set(...c); }, crack(a, x = 0, y = 0) { v.uCrack.value = a; v.uCrackP.value.set(x, y); },
    room(keep, tint) { bu.uKeep.value = keep; if (tint) bu.uTint.value.set(...tint); },
    shake(list, face) { const [x, y, r] = kicks(st.t, list), k = st.amt * (st.gentle ? 0 : 1); st.view.x += x * 0.05 * k; st.view.y += y * 0.05 * k; st.view.roll += r * 0.09 * k; st.view.pitch += y * 0.05 * k; if (face) { face.group.position.x += x * 0.022 * k; face.group.position.y += y * 0.022 * k; face.group.rotation.z += r * 0.10 * k; } },
    end(camera) { // hide what this frame did not use, then glue the stage to the lens
      for (const c of root.children) if (c !== back) c.visible = st.cast.includes(c);
      back.visible = st.cast.length > 0; root.visible = back.visible;
      veil.visible = v.uWhite.value > 0 || v.uBlack.value > 0 || v.uLid.value > 0 || v.uEdge.value > 0 || v.uCrack.value > 0 || v.uIris.value < 3;
      root.matrix.copy(camera.matrixWorld); root.matrixWorldNeedsUpdate = true;
    },
    off() { root.visible = veil.visible = false; },
    dispose() { scene.remove(root, veil); tri.dispose(); for (const h of Object.values(heroes)) for (const g of [h.group, ...h.extra]) g.traverse(o => { if (o.isMesh) { o.material.dispose(); } }); back.material.dispose(); veil.material.dispose(); },
  };
  return st;
}
