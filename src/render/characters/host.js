// The host: the kind Voice, met just inside the front door. An old gentleman drawn in gold lamplight, see-through, gone below the knee, his face lost in
// the glare. He has the Keeper's shoulders, waistcoat and shirt, before the damage. An open watch, stopped at 3:07, hangs from his left hand.
// His right hand is behind his back, under the coat, from every side. It is the brass one. Nothing here may draw the eye to it.
//   update(dt, { stage: 'whole' | 'gutter' | 'outline' | 'gone', glow 0..1 (how bright his lamp is), mode: 'idle' | 'bow' | 'show' | 'listen', talk 0..1, look: {x,y,z} })
// c.light01 is how much light he gives off right now, for whoever owns the lamp beside him.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, Rig, Builder, Poser, loft, blob, tube, torus, sphere, surface, cached, makeCanvas, bodyMaterial } from './core.js';
import { Character } from './base.js';

const PI = Math.PI, TAU = PI * 2, HC = 1.695, H = 1.9;
const DEFS = [['hips', null, 0, 1.02, 0], ['spine', 'hips', 0, 1.14, 0], ['chest', 'spine', 0, 1.34, 0], ['neck', 'chest', 0, 1.535, 0.01], ['head', 'neck', 0, 1.59, 0], ['tails', 'hips', 0, 1.0, 0.06],
  ['shL', 'chest', -0.235, 1.47, 0, 'YXZ'], ['elL', 'shL', -0.262, 1.19, 0], ['haL', 'elL', -0.27, 0.93, 0], ['watch', 'haL', -0.27, 0.86, 0, 'YXZ'], ['shR', 'chest', 0.235, 1.47, 0]];
const SHIRT = '#ffffff', COAT = '#5a5a5a', VEST = '#9a9a9a', SKIN = '#e0e0e0', TRIM = '#ffffff'; // how much lamplight each cloth holds
const TORSO = [[0.98, 0.168, 0.122], [1.06, 0.155, 0.112], [1.16, 0.166, 0.12], [1.3, 0.212, 0.142], [1.42, 0.25, 0.146], [1.485, 0.232, 0.122], [1.53, 0.13, 0.09], [1.56, 0.075, 0.07]];
const at = y => { for (let i = 1; i < TORSO.length; i++) if (y <= TORSO[i][0]) { const a = TORSO[i - 1], b = TORSO[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; } return [0.075, 0.07]; };
const up = (x, y) => y > 1.24 ? ['spine', 'chest', smooth(1.24, 1.36, y)] : ['hips', 'spine', smooth(1.04, 1.16, y)];

function build(q) {
  const b = new Builder(DEFS), n = k => Math.max(6, Math.round(k * q));
  // shirt, then the waistcoat with its gold piping and chain
  b.add(loft(TORSO.map(([y, rx, rz]) => ({ y, rx, rz })), { seg: n(24), sub: 2 }), { color: SHIRT, skin: up });
  const front = (a, y, k) => { const [rx, rz] = at(y); return V(Math.sin(a) * rx * k, y, -Math.cos(a) * rz * k); };
  b.add(surface(n(20), 8, (u, v) => { const y = lerp(0.97, 1.44, v), g = 0.03 + 0.62 * smooth(0.45, 1, v), a = lerp(g, TAU - g, u), p = front(a, y, 1.05 + 0.06 * smooth(1.1, 1.3, y)); return [p.x, p.y, p.z]; }, { closed: false }), { color: VEST, skin: up });
  for (const k of [-1, 1]) b.add(tube([0, 0.3, 0.6, 0.8, 1].map(v => front(k * (0.03 + 0.62 * smooth(0.45, 1, v)), lerp(0.97, 1.44, v), 1.075 + 0.055 * smooth(1.1, 1.3, lerp(0.97, 1.44, v)))), 0.0045, { seg: n(12), sides: 4 }), { color: TRIM, emit: 1.1, skin: up });
  for (let i = 0; i < 4; i++) { const p = front(0.1, 1.02 + i * 0.062, 1.1); b.add(sphere(0.009, 7, 5), { color: TRIM, emit: 1.2, skin: up, p: [p.x, p.y, p.z] }); }
  b.add(tube([front(0.75, 1.12, 1.1), front(0.35, 1.06, 1.17), front(-0.3, 1.075, 1.17), front(-0.7, 1.13, 1.1)], 0.0045, { seg: n(16), sides: 4 }), { color: TRIM, emit: 1, skin: up });
  // the frock coat: open in front, nipped at the waist, wide skirts that go out like a lamp
  b.add(surface(n(34), n(18), (u, v) => {
    const y = lerp(0.36, 1.538, v), g = y > 1.05 ? 0.42 + 0.35 * smooth(1.05, 1.42, y) : 0.42 + 0.3 * smooth(1.05, 0.45, y), a = lerp(g, TAU - g, u), low = smooth(1.04, 0.36, y);
    const [rx, rz] = y > 0.98 ? at(y) : [0.168, 0.122], f = 1.13 + 0.06 * smooth(1.08, 1.3, y) * smooth(1.538, 1.46, y) + low * 0.62 + 0.05 * low * Math.sin(a * 9);
    return [Math.sin(a) * rx * f, y, -Math.cos(a) * rz * f * (1 + low * 0.25) + 0.02 * low];
  }, { closed: false }), { color: COAT, skin: (x, y) => y < 1.02 ? ['hips', 'tails', smooth(1.02, 0.7, y)] : up(x, y) });
  for (const k of [-1, 1]) { // lapels
    b.add(surface(5, 8, (u, v) => { const y = lerp(1.1, 1.5, v), w = Math.sin(PI * Math.min(1, v * 1.15)) * 0.3, p = front(k * (0.44 + 0.33 * smooth(1.05, 1.42, y) + u * w), y, 1.22 + 0.03 * Math.sin(PI * u)); return [p.x, p.y, p.z]; }, { closed: false }), { color: '#808080', skin: up });
    b.add(surface(4, 4, (u, v) => { const a = k * lerp(0.12, 1.5, u); return [Math.sin(a) * 0.085, 1.525 + v * 0.055 - 0.02 * u, -Math.cos(a) * 0.085 - 0.006 * (1 - v)]; }, { closed: false }), { bone: 'neck', color: SHIRT }); // high collar
    b.add(blob(0.034, 0.017, 0.012, { w: 8, h: 6 }), { bone: 'neck', color: VEST, p: [k * 0.03, 1.525, -0.098], r: [0, 0, k * 0.2] }); // bow tie
  }
  b.add(sphere(0.012, 7, 5), { bone: 'neck', color: SHIRT, p: [0, 1.525, -0.102] });
  // legs, which nobody will ever see the end of
  for (const k of [-1, 1]) b.add(loft([[0.2, 0.05], [0.5, 0.062], [0.75, 0.076], [1.0, 0.085]].map(([y, r]) => ({ y, x: k * 0.078, rx: r })), { seg: n(12), capA: false }), { bone: 'hips', color: COAT });
  // the head: long, bald on top, wild at the sides, a big moustache. The glare takes care of the rest
  b.add(loft([{ y: 1.5, rx: 0.045 }, { y: 1.62, rx: 0.045 }], { seg: 10 }), { bone: 'neck', color: SKIN });
  b.add(blob(0.088, 0.122, 0.1, { w: n(20), h: n(16), deform: p => { const t = clamp(-p[1] / 0.122, 0, 1); return [p[0] * (1 - 0.3 * t * t), p[1], p[2] * (1 - 0.12 * t)]; } }), { bone: 'head', color: SKIN, p: [0, HC, 0] });
  b.add(blob(0.015, 0.034, 0.024, { w: 8, h: 6 }), { bone: 'head', color: SKIN, p: [0, HC - 0.005, -0.103] });
  for (const k of [-1, 1]) {
    b.add(tube([[k * 0.004, HC - 0.042, -0.106], [k * 0.034, HC - 0.05, -0.1], [k * 0.068, HC - 0.044, -0.082], [k * 0.086, HC - 0.024, -0.07]], [0.012, 0.016, 0.009, 0.002], { seg: 10, sides: 6 }), { bone: 'head', color: SHIRT });
    for (let i = 0; i < 6; i++) { const t = i / 5, a = k * lerp(1.35, 2.7, t), y = HC + 0.028 - 0.05 * Math.sin(t * PI) - i * 0.004; b.add(tube([[Math.sin(a) * 0.075, y, -Math.cos(a) * 0.09], [Math.sin(a) * 0.1, y - 0.004, -Math.cos(a) * 0.112], [Math.sin(a + k * 0.3) * 0.122, y - 0.034 + 0.016 * Math.sin(i * 2.3), -Math.cos(a + k * 0.3) * 0.13]], [0.026, 0.022, 0.003], { seg: 6, sides: 6 }), { bone: 'head', color: SHIRT }); }
    b.add(blob(0.012, 0.026, 0.018, { w: 6, h: 6 }), { bone: 'head', color: SKIN, p: [k * 0.09, HC - 0.01, 0.0] });
  }
  // left arm, out in front of him with the watch
  const sleeve = (r, bone, x0, y0, x1, y1) => b.add(loft([{ y: y1, x: x1, rx: r * 0.8 }, { y: (y0 + y1) / 2, x: (x0 + x1) / 2, rx: r * 0.92 }, { y: y0, x: x0, rx: r }, ...(bone === 'shL' ? [{ y: y0 + 0.02, x: x0 + 0.014, rx: r * 0.93 }, { y: y0 + 0.036, x: x0 + 0.04, rx: r * 0.72 }, { y: y0 + 0.044, x: x0 + 0.075, rx: r * 0.35 }] : [])], { seg: n(12) }), { bone, color: COAT });
  sleeve(0.064, 'shL', -0.235, 1.475, -0.262, 1.17); sleeve(0.054, 'elL', -0.262, 1.21, -0.27, 0.965);
  b.add(loft([{ y: 0.94, x: -0.27, rx: 0.041 }, { y: 0.968, x: -0.27, rx: 0.044 }], { seg: 12 }), { bone: 'elL', color: SHIRT }); // cuff
  b.add(blob(0.022, 0.045, 0.036, { w: 10, h: 8 }), { bone: 'haL', color: SKIN, p: [-0.27, 0.902, 0] });
  for (let i = 0; i < 4; i++) b.add(tube([[-0.268, 0.872, -0.026 + i * 0.017], [-0.256, 0.838, -0.028 + i * 0.018], [-0.234, 0.835 + i * 0.002, -0.026 + i * 0.017]], [0.0095, 0.009, 0.006], { seg: 5, sides: 6 }), { bone: 'haL', color: SKIN });
  b.add(tube([[-0.265, 0.915, -0.032], [-0.246, 0.88, -0.042], [-0.232, 0.856, -0.03]], [0.011, 0.01, 0.007], { seg: 5, sides: 6 }), { bone: 'haL', color: SKIN });
  // the watch: 3:07, and it has been for a while
  const wx = -0.27, wy = 0.7, R = 0.066, G = { bone: 'watch', color: TRIM };
  for (let i = 0; i < 5; i++) b.add(torus(0.0085, 0.0022, 8, 4), { ...G, emit: 1, p: [wx, 0.845 - i * 0.0145, 0], r: [0, i % 2 ? PI / 2 : 0, 0] });
  b.add(torus(0.012, 0.003, 10, 5), { ...G, emit: 1, p: [wx, wy + R + 0.012, 0] }); b.add(torus(R, 0.0075, n(28), 6), { ...G, emit: 1.1, p: [wx, wy, 0] });
  b.add(new THREE.CircleGeometry(R, n(28)).rotateY(PI), { ...G, color: '#ffe9b0', emit: 0.95, p: [wx, wy, -0.004] }); b.add(new THREE.CircleGeometry(R, n(28)), { ...G, color: '#c98a2c', emit: 0.6, p: [wx, wy, 0.004] });
  const INK = { ...G, color: '#2a1406', emit: 1 }, hand = (turn, len, w) => { const a = turn * TAU, dx = Math.sin(a) * -1, dy = Math.cos(a); b.add(tube([[wx - dx * 0.01, wy - dy * 0.01, -0.0085], [wx + dx * len, wy + dy * len, -0.0085]], [w, w * 0.5], { seg: 2, sides: 4 }), INK); };
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add(new THREE.BoxGeometry(i % 3 ? 0.003 : 0.0055, i % 3 ? 0.008 : 0.014, 0.002), { ...INK, p: [wx + Math.sin(a) * R * 0.82, wy + Math.cos(a) * R * 0.82, -0.0065], r: [0, 0, -a] }); }
  hand((3 + 7 / 60) / 12, 0.031, 0.0042); hand(7 / 60, 0.05, 0.003);
  b.add(new THREE.CircleGeometry(R * 0.98, n(22)).rotateY(PI / 2 - 0.35), { ...G, color: '#d89a3c', emit: 0.6, p: [wx - R - 0.022, wy, -0.055] }); b.add(torus(R * 0.98, 0.005, n(22), 5), { ...G, emit: 1, p: [wx - R - 0.022, wy, -0.055], r: [0, PI / 2 - 0.35, 0] }); // the lid, open
  // right arm: a sleeve that goes round behind and in under the coat
  b.add(tube([[0.15, 1.5, 0], [0.205, 1.48, 0.002], [0.25, 1.425, 0.012], [0.285, 1.34, 0.035], [0.3, 1.2, 0.09], [0.21, 1.13, 0.165], [0.08, 1.11, 0.178], [0.0, 1.105, 0.15]], [0.025, 0.05, 0.06, 0.062, 0.058, 0.054, 0.05, 0.03], { seg: n(18), sides: n(12) }), { bone: 'chest', color: COAT });
  return b.build();
}
function brassGeo() { // seen for a tenth of a second, once in a while, when the light fails
  const b = new Builder([['chest', null, 0, 1.34, 0]]), M = { bone: 'chest', color: '#c08a34', tile: 'brushed', metal: 0.8, rough: 0.3, emit: 0.35 };
  b.add(tube([[0.3, 1.2, 0.09], [0.21, 1.13, 0.15], [0.09, 1.11, 0.16]], [0.02, 0.024, 0.02], { seg: 8, sides: 6 }), M); for (const [x, y, z] of [[0.3, 1.2, 0.09], [0.15, 1.12, 0.156], [0.09, 1.11, 0.16]]) b.add(torus(0.03, 0.008, 12, 5), { ...M, p: [x, y, z], r: [0, PI / 2, 0] });
  b.add(blob(0.045, 0.035, 0.014, { w: 8, h: 6 }), { ...M, p: [0.035, 1.105, 0.165] }); for (let i = 0; i < 4; i++) { const y = 1.13 - i * 0.017; b.add(tube([[0.0, y, 0.165], [-0.045, y - 0.005, 0.17], [-0.082, y - 0.03, 0.155]], [0.0085, 0.0075, 0.004], { seg: 6, sides: 5 }), M); b.add(sphere(0.0105, 6, 4), { ...M, p: [-0.045, y - 0.005, 0.17] }); }
  return b.build();
}

const VERT = `#include <common>
#include <skinning_pars_vertex>
attribute vec4 aSurf; varying vec3 vO, vN, vP, vC; varying float vE;
void main(){ vO = position; vC = color; vE = aSurf.x;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 mv = modelViewMatrix * vec4(transformed, 1.0); vP = mv.xyz; vN = normalize(transformedNormal); gl_Position = projectionMatrix * mv; }`;
const FRAG = `varying vec3 vO, vN, vP, vC; varying float vE; uniform float uTime, uGlow, uBody, uLine, uTalk, uPre;
float h1(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
float no(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(h1(i), h1(i+vec3(1,0,0)), f.x), mix(h1(i+vec3(0,1,0)), h1(i+vec3(1,1,0)), f.x), f.y), mix(mix(h1(i+vec3(0,0,1)), h1(i+vec3(1,0,1)), f.x), mix(h1(i+vec3(0,1,1)), h1(i+vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  float n = no(vO * 9.0 + vec3(0.0, -uTime * 0.7, 0.0)), legs = smoothstep(0.4, 0.86, vO.y + (n - 0.5) * 0.22); // out below the knee, like smoke off a wick
  float come = smoothstep(0.0, 0.35, uGlow * 1.45 - n * 0.4 - abs(vO.y - 1.1) * 0.25), a = legs * come; if (a < 0.02) discard;
  if (uPre > 0.5) { if (a < 0.45) discard; gl_FragColor = vec4(0.0); return; }
  vec3 N = normalize(vN), W = normalize(-vP); if (!gl_FrontFacing) N = -N; float f = pow(1.0 - clamp(abs(dot(N, W)), 0.0, 1.0), 1.7), lum = vC.g;
  float side = 0.5 + 0.5 * dot(N, normalize(vec3(-0.45, 0.6, 0.65))), tone = clamp((0.25 + 0.75 * side) * (0.35 + 0.65 * lum) + 0.18 * (n - 0.5), 0.0, 1.0);
  float c = (vO.y + vO.x * 0.45 + vO.z * 0.3) * 62.0 + 0.5 * sin(vO.x * 21.0), w = fwidth(c), hatch = abs(fract(c) - 0.5) * 2.0, ink = mix(smoothstep(1.0 - tone - w * 2.0, 1.0 - tone + w * 2.0, hatch), tone, smoothstep(0.35, 0.8, w)); // drawn in light, the way everything else is drawn in ink
  vec3 gold = mix(vec3(0.95, 0.42, 0.08), vec3(1.0, 0.8, 0.42), clamp(tone * 0.8 + f * 0.5, 0.0, 1.0));
  float body = uBody * (0.16 + 0.62 * ink * (0.3 + 0.7 * lum)), rim = uLine * f * (1.0 + 0.25 * uTalk); vec3 col = gold * (body + rim * 1.15); float al = clamp(uBody * (0.46 + 0.28 * ink) + rim * 0.7, 0.0, 0.86);
  if (vE > 0.01) { col = vC * vec3(1.0, 0.78, 0.4) * vE * (0.35 + 0.65 * max(uBody, uLine * 0.5)); al = 0.9 * max(uBody, uLine * 0.4); }
  col *= mix(0.42, 0.7, step(0.01, vE)); // the house's own film lifts what glows in the dark; this keeps the drawing in him
  gl_FragColor = vec4(col * a * uGlow, al * a * uGlow); }`;
// not a soft ball: a hot heart, a wide skirt and faint rays, like a lamp looked at with tired eyes
let map_ = null; function glareMap() { if (map_) return map_; const S = 128, c = makeCanvas(S, S), g = c.getContext('2d'), d = g.createImageData(S, S); for (let i = 0; i < S * S; i++) { const x = (i % S + 0.5) / S * 2 - 1, y = ((i / S | 0) + 0.5) / S * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(y, x), ray = 0.5 + 0.5 * Math.sin(a * 14 + Math.sin(a * 3) * 2), v = Math.min(1, Math.exp(-r * r * 26) * 1.25 + Math.exp(-r * r * (5.5 + ray * 3)) * 0.4) * smooth(1, 0.7, r); d.data.set([255 * v, 255 * v * (0.72 + 0.28 * smooth(0.5, 0.05, r)), 255 * v * (0.34 + 0.6 * smooth(0.36, 0, r)), 255], i * 4); } g.putImageData(d, 0, 0); map_ = new THREE.CanvasTexture(c); map_.colorSpace = THREE.SRGBColorSpace; return map_; }
let spot_ = null; function spot() { if (spot_) return spot_; const S = 32, d = new Uint8Array(S * S * 4); for (let i = 0; i < S * S; i++) d[i * 4 + 3] = 255 * smooth(1, 0.72, Math.hypot((i % S + 0.5) / S * 2 - 1, ((i / S | 0) + 0.5) / S * 2 - 1)); spot_ = new THREE.DataTexture(d, S, S); spot_.magFilter = spot_.minFilter = THREE.LinearFilter; spot_.needsUpdate = true; return spot_; }
const STAGE = { whole: [1, 1, 1], gutter: [0.62, 0.85, 0.75], outline: [0, 0.85, 0.35], gone: [0, 0, 0] }; // body, line, glare

export function createHost({ quality = 2 } = {}) {
  const q = [0.55, 0.75, 1][quality] ?? 1, rig = new Rig(DEFS), c = new Character(H), B = rig.by; c.kind = 'host'; c.light01 = 0;
  const U = { uTime: { value: 0 }, uGlow: { value: 0 }, uBody: { value: 1 }, uLine: { value: 1 }, uTalk: { value: 0 }, uPre: { value: 0 }, uLit: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) } };
  const geo = cached('host' + quality, () => build(q)), mk = (pre, o) => { const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...U, uPre: { value: pre } }, vertexColors: true, transparent: true, side: THREE.DoubleSide, ...o }); m.userData.u = U; return c.use(m); };
  const lead = new THREE.SkinnedMesh(geo, mk(1, { colorWrite: false })); lead.add(rig.bones[0]); lead.updateMatrixWorld(true); lead.bind(new THREE.Skeleton(rig.bones)); lead.renderOrder = 5; // first the shape, so that he is one figure and not a pile of glass
  const skin = new THREE.SkinnedMesh(geo, mk(0, { depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); skin.bind(lead.skeleton, lead.bindMatrix); skin.renderOrder = 6;
  for (const m of [lead, skin]) { m.frustumCulled = false; c.body.add(m); }
  const brass = new THREE.Mesh(cached('hostbrass', brassGeo), c.use(bodyMaterial({}))); brass.position.set(0, -1.34, 0); B.chest.add(brass); brass.visible = false; { const g = brass.geometry; if (g.attributes.skinIndex) { g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); } }
  const add = o => c.use(Object.assign(new THREE.SpriteMaterial({ map: glareMap(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, ...o }), { userData: { u: U } }));
  const glare = new THREE.Sprite(add({ color: 0xffffff })); glare.renderOrder = 8; /* always between you and his face */ { const p = new THREE.Vector3(), e = new THREE.Vector3(); glare.onBeforeRender = (r, sc, cam) => { p.setFromMatrixPosition(glare.matrixWorld); e.setFromMatrixPosition(cam.matrixWorld).sub(p); p.addScaledVector(e.normalize(), 0.2); glare.matrixWorld.setPosition(p); }; }  B.head.add(glare); const aura = new THREE.Sprite(add({ color: 0xc8701c })); aura.position.y = 1.2; aura.renderOrder = 4; c.body.add(aura);
  // everything else in the house has a black pen line round it. He is drawn in light, so near him the pen stops: this leaves a mark in the picture's spare channel that post.js looks for
  const noPen = new THREE.Sprite(c.use(Object.assign(new THREE.SpriteMaterial({ map: spot(), color: 0, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), { userData: { u: U } }))); noPen.position.y = 1.05; noPen.scale.set(1.5, 2.3, 1); noPen.renderOrder = 4; c.body.add(noPen);
  c.anchor('head', B.head, 0, HC - 1.59, 0); c.anchor('face', B.head, 0, HC - 1.59, -0.1); c.anchor('hand', B.haL, 0, -0.05, 0); c.anchor('chest', B.chest); c.anchor('watch', B.watch, 0, -0.16, 0);
  const P = new Poser(rig, 5); let body = 1, line = 1, gl = 1, glow = 0, first = true, sw = 0, sv = 0, talk = 0, last = 0, turn = 0, hy = 0, hp = 0;

  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); const mode = s.mode || s.anim || 'idle'; if (first) c.yaw = s.yaw || 0; c.time += dt; c.tick(mode, dt); const t = c.time, at_ = c.animT;
    c.root.position.set(s.x || 0, s.y || 0, s.z || 0); const ease = r => 1 - Math.exp(-r * dt), S = STAGE[s.stage] || STAGE.whole;
    // he turns to whoever is nearest, as you would to a guest: head first, then the rest of him
    let want = s.yaw || 0, look = null; if (s.look) { const dx = s.look.x - (s.x || 0), dz = s.look.z - (s.z || 0); want = Math.atan2(-dx, -dz); look = [want, Math.atan2((s.look.y ?? 1.5) - (s.y || 0) - HC, Math.hypot(dx, dz))]; }
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); if (first) { c.yaw = want; } const gap = wrap(want - c.yaw), rate = clamp(gap * 1.6, -0.9, 0.9) * smooth(0.03, 0.3, Math.abs(gap)); turn += (rate - turn) * ease(4); c.yaw += turn * dt; c.root.rotation.y = c.yaw;
    const ly = look ? clamp(wrap(look[0] - c.yaw), -0.75, 0.75) : 0, lp = look ? clamp(look[1], -0.35, 0.3) : 0; hy += (ly - hy) * ease(3.2); hp += (lp - hp) * ease(3.2); talk += ((s.talk || 0) - talk) * ease(14);

    P.begin(); const br = Math.sin(t * 1.15); P.rot('spine', 0.02, 0, 0.012 * Math.sin(t * 0.5)); P.rot('chest', br * 0.012, hy * 0.18, 0); P.mov('chest', 0, br * 0.003, 0); P.rot('neck', -0.05 + hp * 0.4, hy * 0.35, 0); P.rot('head', hp * 0.5 + 0.03 * Math.sin(t * 0.7) - 0.05 * talk * Math.sin(t * 6.1), hy * 0.45, 0.03 * Math.sin(t * 0.43)); P.rot('tails', 0.03 * Math.sin(t * 0.9), 0, 0.025 * Math.sin(t * 0.6));
    let sh = [0.3, -0.12, -0.1], el = 1.25, ha = 0; // the watch held out a little, as if he were about to check it and has decided not to be rude
    if (mode === 'bow') { const k = smooth(0, 0.7, at_) * smooth(2.4, 1.5, at_); P.rot('spine', -0.3 * k); P.rot('chest', -0.22 * k); P.rot('head', -0.25 * k); sh = [0.3 + 0.35 * k, -0.12, -0.1 - 0.25 * k]; el = 1.25 + 0.4 * k; }
    else if (mode === 'show') { const k = smooth(0, 0.6, at_); sh = [lerp(0.3, 1.0, k), lerp(-0.12, 0.55, k), lerp(-0.1, -0.22, k)]; el = lerp(1.25, 0.5, k); P.rot('chest', 0, 0.16 * k, 0); }
    else if (mode === 'listen') { const k = smooth(0, 0.8, at_); P.rot('head', 0.1 * k, 0.4 * k, 0.12 * k); P.rot('chest', 0, 0.12 * k, 0); sh = [0.42, -0.2, -0.05]; el = 1.55; }
    sh[0] += 0.035 * talk * Math.sin(t * 2.3) + 0.012 * br; P.rot('shL', ...sh); P.rot('elL', el); P.rot('haL', ha, 0, 0);
    sv += (-sw * 26 - sv * 1.6) * dt + turn * dt * 6 + 0.35 * Math.sin(t * 1.9) * dt; sw = clamp(sw + sv * dt, -0.5, 0.5); P.rot('watch', -(sh[0] + el + ha) - 0.02, 0, sw); // it hangs, whatever the arm does
    P.apply(dt, mode, first);

    // ---- the light he is made of
    const G = clamp(s.glow ?? 1, 0, 1); glow += (G - glow) * (first ? 1 : ease(G > glow ? 3 : 4.5)); const e = first ? 1 : ease(1.6); body += (S[0] - body) * e; line += (S[1] - line) * e; gl += (S[2] - gl) * e;
    let fl = 1 - 0.05 * (0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 3.1)), flash = false; if (s.stage === 'gutter') { const w = Math.sin(t * 1.7) + Math.sin(t * 2.9 + 1) + Math.sin(t * 0.71 + 2); fl *= 1 - 0.55 * smooth(0.9, 1.9, w); if (w > 1.9 && t - last > 9) last = t; flash = !s.calm && t - last < 0.11; }
    U.uTime.value = t; U.uGlow.value = glow * fl; U.uBody.value = flash ? 0.2 : body; U.uLine.value = line; U.uTalk.value = talk; brass.visible = flash && glow > 0.4; for (const m of [brass.material]) { m.userData.u.uLit.value = 1; }
    glare.scale.setScalar(1.0 + 0.05 * talk + 0.02 * Math.sin(t * 2.7)); glare.position.set(0, HC - 1.59 - 0.005, 0); glare.material.opacity = (0.92 + 0.08 * talk) * gl * glow * fl; aura.scale.set(1.7, 2.3, 1); noPen.material.opacity = 40 * glow; aura.material.opacity = 0.2 * (0.4 * line + 0.6 * body) * glow * fl;
    c.light01 = glow * fl * (0.25 * line + 0.75 * body); c.root.visible = glow > 0.01 && line > 0.01; first = false;
  };
  c.light = () => {}; c.setFace = () => {}; c.update(0, {}); return c;
}
export const HOST_KINDS = { host: createHost };
