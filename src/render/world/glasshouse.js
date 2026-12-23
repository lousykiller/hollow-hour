// The Glasshouse shell: iron ribs, old glass under snow, moonlight, and the beams that travel from pane to pane.
import * as THREE from 'three';
import { Wall } from './geo.js';
import { T, architrave } from './mansion.js';
import { MOON } from './fixtures.js';
import { TAU, mix, rng, lump, drift, live, icicles, crookPine } from './props/grounds_kit.js';

/** Barrel roof: height of the glass at x. */
const SPRING = 3.3, RISE = 4.3;
export const roofAt = (x, r) => { const cx = (r.b[0] + r.b[2]) / 2, hw = (r.b[2] - r.b[0]) / 2 - T, t = Math.min(1, Math.abs(x - cx) / hw); return SPRING + RISE * Math.sqrt(Math.max(0, 1 - t ** 2.1)); };
const IRON = [0.62, 0.86, 0.86];

/** Soft light travelling from a to b, always turned to the camera. Set a, b, width, colour, strength each frame. */
function beam(C, order = 6) {
  const g = new THREE.PlaneGeometry(1, 1, 1, 10); g.translate(0, 0.5, 0);
  const u = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3(0, 1, 0) }, uW: { value: new THREE.Vector2(0.4, 0.4) }, uC: { value: new THREE.Color() }, uE: { value: 0.35 }, uT: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform vec3 uA; uniform vec3 uB; uniform vec2 uW; varying vec2 vP; varying vec3 vW; void main(){ vec3 d = normalize(uB - uA), p = mix(uA, uB, position.y); vec3 s = normalize(cross(d, cameraPosition - p)); p += s * position.x * mix(uW.x, uW.y, position.y); vP = position.xy; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 uC; uniform float uE; uniform float uT; varying vec2 vP; varying vec3 vW; void main(){ float x = abs(vP.x) * 2.0; float a = exp(-x * x * 3.2) - 0.04; float dust = 0.72 + 0.28 * sin(vW.x * 7.0 + uT * 0.6) * sin(vW.y * 9.0 - uT * 0.5) * sin(vW.z * 6.0 + uT * 0.4);
      a *= dust * mix(1.0, uE, smoothstep(0.55, 1.0, vP.y)) * smoothstep(0.0, 0.03, vP.y) * smoothstep(0.35, 1.8, distance(vW, cameraPosition)); gl_FragColor = vec4(uC * max(0.0, a), 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = order; m.visible = false; C.animate(m, t => { u.uT.value = t; });
  return { mesh: m, on(v) { m.visible = v; }, set(a, b, w0, w1, c, end = 1) { u.uA.value.set(...a); u.uB.value.set(...b); u.uW.value.set(w0, w1); u.uC.value.setRGB(...c); u.uE.value = end; } };
}
/** Filled in when the room is built; the pane props move these. */
export const BEAMS = { list: [] };

/** Pollen: slow gold motes, thicker over the flower, blue where the moon falls. */
function pollen(C) {
  const n = 300, q = new Float32Array(n * 3), R = rng(41); for (let i = 0; i < n * 3; i++) q[i] = R();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(q, 3)); const U = { uT: { value: 0 }, uO: { value: 0 }, uS: { value: 420 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uT; uniform float uO; uniform float uS; varying float vA; varying vec3 vC; void main(){ vec3 s = position, p; float near = step(s.z, 0.35 + 0.2 * uO);
      if (near > 0.5) { float t = fract(uT * (0.03 + s.x * 0.03) + s.y), a = s.x * 6.283 + uT * 0.22 * (0.5 + s.y) + t * 3.0, r = 0.25 + t * (1.3 + s.x * 1.8); p = vec3(-16.2 + cos(a) * r, 0.9 + t * 3.4, -27.0 + sin(a) * r); vA = sin(t * 3.1416) * (0.45 + 0.55 * uO); vC = mix(vec3(1.0, 0.78, 0.35), vec3(0.75, 0.85, 1.2), s.y); }
      else { p = vec3(-23.0 + mod(s.x * 13.5 + uT * 0.05, 13.5), 0.3 + mod(s.y * 5.2 + uT * 0.04, 5.2), -34.0 + s.z * 14.0) + 0.35 * sin(vec3(uT * 0.21 + s.y * 40.0, uT * 0.17 + s.x * 50.0, uT * 0.19 + s.x * 30.0)); vA = 0.5 + 0.4 * sin(uT * 0.7 + s.x * 60.0); vC = mix(vec3(1.0, 0.72, 0.34), vec3(0.5, 0.65, 1.1), step(0.5, fract(s.x * 17.0))); }
      vec4 mv = modelViewMatrix * vec4(p, 1.0); vA *= smoothstep(0.3, 1.2, -mv.z); gl_PointSize = min(11.0, uS * (0.018 + 0.022 * fract(s.x * 91.0)) / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0, a = (exp(-d * d * 5.0) - 0.007) * vA; gl_FragColor = vec4(vC * a, 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = 9; C.animate(m, (t, ctx) => { U.uT.value = t; U.uO.value += ((live.S?.flags.flower_open ? 1 : 0) - U.uO.value) * Math.min(1, ctx.dt); });
}

export function buildGlasshouse(C, r) {
  const B = C.B, [X0, Z0, X1, Z1] = r.b, x0 = X0 + T, x1 = X1 - T, z0 = Z0 + T, z1 = Z1 - T, cx = (X0 + X1) / 2, top = x => roofAt(x, r), iron = { color: IRON }, fine = { color: IRON.map(c => c * 0.8) }, R = rng(19), frost = p => { const k = 0.1 + 0.85 * lump(p[0] * 1.4, p[1] * 1.4, p[2] * 1.4) ** 3; return [0.42 * k, 0.6 * k, 0.95 * k]; };
  // floor: worn flags with moss in the damp corners, a ring of tiles round the bed, an iron grating down the middle
  B.surf('flag', (u, v) => [mix(x0, x1, u), 0, mix(z1, z0, v)], 26, 26, { color: p => { const e = Math.min(p[0] - x0, x1 - p[0], p[2] - z0, z1 - p[2]), m = Math.min(1, Math.max(0, lump(p[0] * 1.3, 2, p[2] * 1.3) * 1.5 - 0.35 - e * 0.16)), k = 1.05 + 0.4 * lump(p[0] * 2, 0, p[2] * 2); return [mix(1.05, 0.42, m) * k, mix(1.12, 0.95, m) * k, mix(1.15, 0.45, m) * k]; } });
  for (const [a, b, c] of [[1.25, 1.42, [0.9, 0.7, 0.5]], [1.42, 1.95, [0.75, 1.0, 0.98]], [1.95, 2.08, [0.9, 0.7, 0.5]]]) B.surf(a === 1.42 ? 'tile' : 'brass', (u, v) => { const g = -u * TAU, q = mix(a, b, v); return [-16.2 + Math.sin(g) * q, 0.008 + (a === 1.42 ? 0 : 0.004), -27 + Math.cos(g) * q]; }, 40, 1, { color: c });
  // the house wall at the south end, door cut out
  const S = new Wall([x1, 0, z1], [-1, 0, 0], x1 - x0), sx = s => x1 - s, ds = x1 + 17, brick = p => { const k = 0.75 + 0.5 * lump(p[0], p[1], 0); return [0.42 * k, 0.4 * k, 0.48 * k]; };
  S.patch(B, 'brick', 0, ds - 0.8, 0, s => top(sx(s)), 0, { color: brick, nu: 14, nv: 12 }); S.patch(B, 'brick', ds + 0.8, S.L, 0, s => top(sx(s)), 0, { color: brick, nu: 10, nv: 12 }); S.patch(B, 'brick', ds - 0.8, ds + 0.8, 2.6, s => top(sx(s)), 0, { color: brick, nu: 3, nv: 8 });
  for (const e of [-1, 1]) S.box(B, 'stone', ds + e * 0.8 - (e < 0 ? 0.24 : 0), ds + e * 0.8 + (e < 0 ? 0 : 0.24), 0, 2.6, 0, 0.12, { color: [0.7, 0.75, 0.85] }); S.box(B, 'stone', ds - 1.15, ds + 1.15, 2.6, 2.92, 0, 0.2, { color: [0.75, 0.8, 0.9] }); for (const e of [-0.8, 0.8]) B.quad('stone', [-17 + e, 0, e < 0 ? z1 : Z1], [0, 0, e < 0 ? T : -T], [0, 2.6, 0], { color: [0.4, 0.42, 0.5] });
  // plinths and the low sills
  const W = new Wall([x0, 0, z1], [0, 0, -1], z1 - z0), E = new Wall([x1, 0, z0], [0, 0, 1], z1 - z0), N = new Wall([x0, 0, z0], [1, 0, 0], x1 - x0), dn = -14.5 - x0, ph = 0.72;
  for (const F of [W, E]) { F.patch(B, 'brick', 0, F.L, 0, ph, 0.08, { color: brick, nu: 18, nv: 2 }); F.box(B, 'stone', 0, F.L, ph, ph + 0.09, 0, 0.2, { color: [0.8, 0.88, 0.98] }); }
  for (const [a, b] of [[0, dn - 1.25], [dn + 1.25, N.L]]) { N.patch(B, 'brick', a, b, 0, ph, 0.08, { color: brick, nv: 2 }); N.box(B, 'stone', a, b, ph, ph + 0.09, 0, 0.2, { color: [0.8, 0.88, 0.98] }); }
  // panes: some whole, some frosted, some gone
  const bays = 8, bz = i => mix(z1, z0, i / bays), nA = 14, ang = k => -Math.PI / 2 + Math.PI * k / nA, hw = (x1 - x0) / 2, arch = a => { const s = Math.sin(a); const x = cx + s * hw; return [x, top(x)]; };
  const curve = []; for (let k = 0; k <= nA; k++) curve.push(arch(ang(k)));
  for (let i = 0; i < bays; i++) for (const [F, sg] of [[W, 1], [E, -1]]) for (let j = 0; j < 2; j++) { const s = F === W ? [i, i + 1] : [bays - 1 - i, bays - i]; if ((i * 7 + j * 3 + (sg > 0 ? 1 : 5)) % 11 === 0) continue; F.patch(B, 'glass', s[0] * F.L / bays, s[1] * F.L / bays, j ? 2.3 : ph + 0.09, j ? SPRING + 0.1 : 2.3, -0.02, { color: frost, nu: 3, nv: 3 }); }
  const gone = new Set(['1|4', '4|9', '6|5', '2|11']);
  for (let i = 0; i < bays; i++) for (let k = 0; k < nA; k++) {
    if (gone.has(i + '|' + k)) { const x = (curve[k][0] + curve[k + 1][0]) / 2, z = (bz(i) + bz(i + 1)) / 2; if (Math.hypot(x + 16.2, z + 27) > 2.4) drift(B, x, 0, z, 1.5, 1.3, 0.12, { nu: 22, color: [0.5, 0.58, 0.72] }); continue; }
    const [ax, ay] = curve[k], [qx, qy] = curve[k + 1], a = bz(i), b = bz(i + 1), sn = R(); B.surf('glass', (u, v) => [mix(ax, qx, u), mix(ay, qy, u) + 0.02, mix(b, a, 1 - v)], 2, 2, { color: frost });
    if (sn < 0.62) { const dep = R(0.35, 1), up = k < nA / 2 ? 0 : 1; B.surf('snow', (u, v) => { const t = u * dep * (0.75 + 0.4 * lump(v * 5 + i, k, 1)), w = up ? 1 - t : t, z = mix(a, b, mix(0.03, 0.97, v)); return [mix(ax, qx, w), mix(ay, qy, w) + 0.035, z]; }, 3, 5, { color: p => { const m = 0.55 + 0.3 * lump(p[0] * 3, 0, p[2] * 3); return [0.42 * m, 0.52 * m, 0.72 * m]; } }); const st = B.bucket('snow'); if (!up) { const n = st.idx.length; for (let q = n - 90; q < n; q += 3) { const w = st.idx.a[q + 1]; st.idx.a[q + 1] = st.idx.a[q + 2]; st.idx.a[q + 2] = w; } } }
  }
  // ribs, columns with leafy capitals, purlins, glazing bars
  for (let i = 0; i <= bays; i++) { const z = Math.min(z1 - 0.06, Math.max(z0 + 0.06, bz(i))), big = i % 2 === 0, rr = big ? 0.055 : 0.028;
    B.tube('iron', curve.map(([x, y], q) => [x + (cx - x) * 0.012, y - 0.03, Math.min(z1 - 0.04, Math.max(z0 + 0.04, z + 0.05 * Math.sin(q * 1.3 + i * 2))), rr * (0.8 + 0.35 * Math.sin(q * 2.1 + i))]), big ? 6 : 4, big ? iron : fine);
    for (const sg of [-1, 1]) { const x = sg < 0 ? x0 + 0.07 : x1 - 0.07; B.tube('iron', [[x, big ? 0 : ph, z, rr], [x, SPRING + 0.1, z, rr]], 6, big ? iron : fine); if (!big) continue;
      B.lathe('iron', x, 0, z, [[0.12, 0], [0.12, 0.1], [0.07, 0.18]], 8, iron); B.lathe('iron', x, SPRING - 0.42, z, [[0.06, 0], [0.09, 0.05], [0.06, 0.09], [0.13, 0.36], [0.15, 0.38], [0.15, 0.42]], 8, { color: IRON.map(c => c * 1.2) });
      if (i > 0 && i < bays) { B.tube('iron', Array.from({ length: 15 }, (_, q) => { const a = q * 0.52, k = 0.34 - q * 0.021; return [x - sg * (0.52 - Math.cos(a) * k), SPRING + 0.42 + Math.sin(a) * k * 0.9, z, 0.017]; }), 4, iron); B.tube('iron', [[x, SPRING - 0.1, z, 0.022], [x - sg * 0.5, SPRING + 0.1, z, 0.022], [x - sg * 1.1, SPRING + 1.55, z, 0.022]], 4, iron); } }
    if (big && i > 0 && i < bays) B.tube('iron', [[curve[3][0], curve[3][1] - 0.05, z, 0.016], [curve[nA - 3][0], curve[nA - 3][1] - 0.05, z, 0.016]], 4, fine); }
  for (let i = 0; i <= bays; i += 2) for (let k = 2; k < nA - 1; k += 2) { const [x, y] = curve[k], z = Math.min(z1 - 0.1, Math.max(z0 + 0.1, bz(i))), q = (cx - x) / hw; B.tube('iron', [[x, y - 0.05, z, 0.026], [x + q * 0.1, y - 0.2, z, 0.018], [x + q * 0.24, y - 0.27, z, 0.002]], 4, iron); }
  for (let k = 1; k < nA; k++) { const [x, y] = curve[k], m = k === nA / 2; B.tube('iron', [[x, y - 0.02, z0, m ? 0.075 : 0.018], [x, y - 0.02, z1, m ? 0.075 : 0.018]], m ? 6 : 3, m ? iron : fine); }
  for (const x of [x0 + 0.05, x1 - 0.05]) for (const [y, q] of [[2.3, 0.02], [SPRING + 0.08, 0.05]]) B.tube('iron', [[x, y, z0, q], [x, y, z1, q]], 5, y > 3 ? iron : fine);
  for (let i = 0; i < 4; i++) B.lathe('iron', cx, top(cx) - 0.03, mix(z1, z0, (i + 0.5) / 4), [[0, -0.34], [0.05, -0.26], [0.02, -0.18], [0.13, -0.08], [0.16, 0]], 8, iron); // pendants along the ridge
  icicles(B, [cx - 3, top(cx - 3) - 0.05, z0 + 1.7], [cx + 3, top(cx + 3) - 0.05, z0 + 1.7], 9, 0.5, 6);
  // north gable: a great iron fan over the garden door
  const fan = 11, fy = SPRING, nx = x => Math.max(ph + 0.09, 0);
  for (let i = 0; i < 16; i++) { const a = mix(0, N.L, i / 16), b = mix(0, N.L, (i + 1) / 16), m = x0 + (a + b) / 2, door = Math.abs(m + 14.5) < 1.2; if (i === 5 || i === 13) continue; N.patch(B, 'glass', a, b, door ? 3.1 : nx(), s => top(x0 + s) - 0.02, -0.03, { color: frost, nu: 2, nv: 5 }); }
  for (let i = 1; i < 8; i++) { const x = mix(x0, x1, i / 8); if (Math.abs(x + 14.5) > 1.3) B.tube('iron', [[x, ph, z0 + 0.03, 0.02], [x, fy, z0 + 0.03, 0.02]], 4, fine); else B.tube('iron', [[x, 3.1, z0 + 0.03, 0.02], [x, fy, z0 + 0.03, 0.02]], 4, fine); }
  B.tube('iron', [[x0, fy, z0 + 0.05, 0.05], [x1, fy, z0 + 0.05, 0.05]], 6, iron); for (let i = 1; i < fan; i++) { const a = -Math.PI / 2 + Math.PI * i / fan, x = cx + Math.sin(a) * hw; B.tube('iron', [[cx + Math.sin(a) * 0.9, fy + Math.cos(a) * 0.62, z0 + 0.04, 0.024], [x, top(x) - 0.03, z0 + 0.04, 0.02]], 4, fine); }
  for (const q of [0.14, 0.55]) B.tube('iron', Array.from({ length: 21 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / 20; return [cx + Math.sin(a) * hw * q, fy + Math.cos(a) * RISE * q, z0 + 0.05, q < 0.2 ? 0.035 : 0.022]; }), 5, iron);
  for (const e of [-1.18, 1.18]) { B.tube('iron', [[-14.5 + e, 0, z0 + 0.04, 0.07], [-14.5 + e, 3.05, z0 + 0.04, 0.06]], 7, iron); B.lathe('iron', -14.5 + e, 3.05, z0 + 0.04, [[0.06, 0], [0.12, 0.06], [0.1, 0.16], [0, 0.26]], 8, iron); } B.tube('iron', [[-15.68, 3.05, z0 + 0.04, 0.06], [-13.32, 3.05, z0 + 0.04, 0.06]], 6, iron); for (const e of [-1.1, 1.1]) B.quad('iron', [-14.5 + e, 0, e < 0 ? z0 : Z0], [0, 0, e < 0 ? -T : T], [0, 3, 0], { color: [0.5, 0.6, 0.65] });
  // what is outside: snow, black pines, and the top of the first hedge
  for (const [a, b] of [[-48, X0 - 0.05], [X1 + 0.05, 14]]) B.surf('snow', (u, v) => { const x = mix(a, b, u), z = mix(-19, -33.6, v); return [x, -0.05 + 0.4 * lump(x * 0.4, 0, z * 0.4) * Math.min(1, Math.abs(x - (a < -30 ? b : a)) / 3), z]; }, 8, 6);
  [[-27, -31, 6.5], [-29.5, -24, 9], [-33, -29, 10], [-26, -21, 5.4], [-36, -22, 11], [-6.5, -32, 6], [-3.5, -26.5, 9.5], [-1, -31, 11], [-7.4, -25, 5.2], [-40, -30, 12], [3, -24, 12]].forEach(([x, z, h], i) => crookPine(B, x, -0.1, z, h, i + 3, 0.5));
  for (const [a, b] of [[X0 - 6, -16], [-13, X1 + 6]]) { // clipped long ago, grown out since: a row of round shoulders, dark green, snow only on the crowns
    const hump = x => Math.abs(Math.sin(x * 1.35 + 0.6)), H = x => 2.05 + 0.75 * Math.sqrt(hump(x)) + 0.18 * lump(x * 3, 0, 0), n = Math.ceil((b - a) * 4);
    B.surf('leaf', (u, v) => { const x = mix(a, b, u), q = Math.min(1, v * 1.15), belly = 0.34 * Math.sin(q * 2.6) * (0.4 + 0.6 * hump(x)); return [x, q * H(x), Z0 - 0.45 + belly + 0.05 * Math.sin(x * 9 + v * 7) - (v > 0.87 ? (v - 0.87) * 3 : 0)]; }, n, 7, { color: p => { const k = (0.22 + 0.42 * lump(p[0] * 3, p[1] * 3, 0)) * (0.45 + 0.25 * p[1]) * (0.55 + 0.45 * hump(p[0])); return [0.6 * k, 1.5 * k, 0.9 * k]; } });
    B.surf('snow', (u, v) => { const x = mix(a, b, u), k = hump(x); return [x, H(x) - (1 - k) * 0.12 - 0.1 * v + 0.07 * Math.sin(v * 3), Z0 - 0.42 + 0.26 * v * k]; }, n, 2);
  }
  // moonlight: the sun of this room, soft shafts through the roof, and the one that matters
  C.lamp(0, 0, 0, MOON, 0.75, 0, 0, { sun: [-0.36, 0.72, -0.59] }); for (const [x, z] of [[-19.5, -30], [-13, -28], [-16.5, -23]]) C.lamp(x, 4.6, z, [0.34, 0.5, 1.0], 1.5, 9, 0);
  for (const [x, z, w, d] of [[-20.6, -31.8, 1.1, 0.4], [-17.6, -32.6, 1.5, 0], [-13.2, -31.8, 1.2, 0.3], [-19, -28.2, 0.9, 0.2], [-14.6, -28.4, 1.3, 0.5], [-12, -25.4, 0.9, 0.1]]) { const y = top(x) - 0.15, k = y / 0.72; B.surf('shaft', (u, v) => [x + (u - 0.5) * w * (1 + v * 0.5) + 0.36 * k * v, y * (1 - v) + 0.03, z + d * u + 0.59 * k * v], 4, 5, { uv: (u, v) => [u, v] }); }
  BEAMS.list = Array.from({ length: 6 }, () => beam(C)); pollen(C);
  C.fixture('glasshouse', [cx, 0, (Z0 + Z1) / 2], 1, 1);
}
