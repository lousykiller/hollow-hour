// Small shared effects for scares and actors: soft puffs (fog, steam, snow, breath), flying bits (china, leaves), floor decals.
import { THREE, TAU, once, makeCanvas, seeded } from './kit.js';

const _c = new THREE.Vector4();
/** Soft round puffs in one draw. begin(); add(x,y,z,size,r,g,b,a); end(). */
export function createPuffs(scene, max = 220) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(max * 3), C = new Float32Array(max * 4), S = new Float32Array(max);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1).setUsage(THREE.DynamicDrawUsage));
  // each puff is a scrap of cut paper: a broken edge in ink, one engraved shadow
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 400 } },
    vertexShader: 'attribute vec4 aC; attribute float aS; uniform float uH; varying vec4 vC; void main(){ vC = aC; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = min(uH * 0.9, aS * projectionMatrix[1][1] * uH * 0.5 / max(0.05, -v.z)); vC.a *= smoothstep(0.1, 0.5, -v.z); }',
    fragmentShader: 'varying vec4 vC; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q); if (d > 1.0) discard; float a = atan(q.y, q.x), r = sqrt(d) + 0.05 * sin(a * 5.0 + vC.a * 9.0) + 0.03 * sin(a * 11.0), sh = step(0.12, q.x * 0.45 + q.y - 0.05), ln = step(0.55, fract((q.x * 0.6 - q.y) * 5.0)); if (r > 0.95) discard; float e = smoothstep(0.74, 0.82, r); vec3 c = vC.rgb * (1.0 - 0.45 * sh * ln); c = mix(c, vec3(0.02, 0.025, 0.05), e * 0.85); gl_FragColor = vec4(c, min(1.0, vC.a * 1.5)); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 7; pts.visible = false; scene.add(pts); let n = 0;
  pts.onBeforeRender = r => { r.getCurrentViewport(_c); m.uniforms.uH.value = _c.w; };
  return { points: pts, begin() { n = 0; },
    add(x, y, z, s, r, gg, b, a) { if (n >= max || a <= 0.003) return; P[n * 3] = x; P[n * 3 + 1] = y; P[n * 3 + 2] = z; C[n * 4] = r; C[n * 4 + 1] = gg; C[n * 4 + 2] = b; C[n * 4 + 3] = a; S[n++] = s; },
    end() { pts.visible = n > 0; g.setDrawRange(0, n); if (n) for (const k in g.attributes) g.attributes[k].needsUpdate = true; },
    dispose() { scene.remove(pts); g.dispose(); m.dispose(); } };
}

/** Bits that fly off things: one instanced mesh of bent flakes, unlit but shaded by which way they face. */
export function createBits(scene, max = 160) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -0.7, 0, 1, -0.45, 0.12, 0.35, 1, 0, -0.75, 0.55, 0.2], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: false,
    vertexShader: 'varying vec3 vC; varying vec3 vN; void main(){ vC = instanceColor; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vN = mat3(instanceMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'varying vec3 vC; varying vec3 vN; void main(){ vec3 n = normalize(vN); gl_FragColor = vec4(vC * (0.35 + 0.65 * abs(n.y) + 0.8 * pow(abs(dot(n, normalize(vec3(0.5, 0.6, -0.6)))), 12.0)), 1.0); }' });
  const im = new THREE.InstancedMesh(g, m, max); im.setColorAt(0, new THREE.Color()); im.frustumCulled = false; im.count = 0; im.visible = false; scene.add(im);
  const L = [], mx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), ax = new THREE.Vector3(), col = new THREE.Color();
  return { mesh: im,
    /** o: {n, x,y,z, r, h spread, colors:[...], size, speed, up, drag, floor, life} */
    burst(o) { for (let i = 0; i < o.n && L.length < max; i++) { const a = Math.random() * TAU, u = Math.random(), sp = o.speed * (0.4 + Math.random() * 0.9); L.push({ p: [o.x + Math.sin(a) * (o.r ?? 0.2) * u, o.y + (Math.random() - 0.5) * (o.h ?? 1), o.z + Math.cos(a) * (o.r ?? 0.2) * u], v: [Math.sin(a) * sp + (o.vx || 0), (o.up ?? 1.5) * (0.3 + Math.random()), Math.cos(a) * sp + (o.vz || 0)], ax: [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5], w: 4 + Math.random() * 14, a: Math.random() * 6, s: o.size * (0.5 + Math.random()), d: o.drag ?? 0.5, f: o.floor ?? 0, g: o.g ?? 9, t: 0, life: (o.life ?? 1.6) * (0.7 + Math.random() * 0.6), c: o.colors[Math.random() * o.colors.length | 0], l: o.lit ?? 1 }); } },
    update(dt) { for (let i = L.length - 1; i >= 0; i--) { const b = L[i]; b.t += dt; if (b.t > b.life) { L.splice(i, 1); continue; } const k = Math.exp(-b.d * dt); b.v[1] -= b.g * dt; for (let j = 0; j < 3; j++) { b.v[j] *= k; b.p[j] += b.v[j] * dt; } if (b.p[1] < b.f + 0.02) { b.p[1] = b.f + 0.02; b.v[1] = Math.abs(b.v[1]) > 0.8 ? Math.abs(b.v[1]) * 0.35 : 0; b.v[0] *= 0.6; b.v[2] *= 0.6; b.w *= 0.5; } b.a += b.w * dt; }
      im.count = L.length; im.visible = L.length > 0; L.forEach((b, i) => { ax.set(...b.ax).normalize(); q.setFromAxisAngle(ax, b.a); im.setMatrixAt(i, mx.compose(p.set(...b.p), q, s.setScalar(b.s * Math.min(1, (b.life - b.t) * 5)))); im.setColorAt(i, col.set(b.c).multiplyScalar(b.l)); });
      if (L.length) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } },
    clear() { L.length = 0; im.count = 0; im.visible = false; }, get count() { return L.length; }, dispose() { scene.remove(im); g.dispose(); m.dispose(); im.dispose(); } };
}

/** The mark of a hand on cold glass. */
export const handprintTexture = () => once('tex:print', () => {
  const c = makeCanvas(256, 256), g = c.getContext('2d'), R = seeded(9), b = (x, y, rx, ry, a, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(255,255,255,${a * 0.6})`); q.addColorStop(0.75, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  b(128, 176, 38, 44, 0.8); [[-0.42, 58], [-0.15, 70], [0.12, 66], [0.4, 50]].forEach(([a, l], i) => { for (let j = 0; j < 3; j++) { const d = 48 + (j + 0.5) * l * 0.62; b(128 + Math.sin(a) * d, 168 - Math.cos(a) * d, 9 - j, l * 0.24, 0.85, a); } }); for (let j = 0; j < 2; j++) b(80 - j * 20, 168 - j * 24, 11, 19, 0.8, -0.8);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(0,0,0,${0.15 + R() * 0.3})`; g.lineWidth = 1 + R() * 2; const x = 60 + R() * 140; g.beginPath(); g.moveTo(x, 90 + R() * 60); g.lineTo(x + (R() - 0.5) * 6, 256); g.stroke(); }
  return new THREE.CanvasTexture(c);
});
