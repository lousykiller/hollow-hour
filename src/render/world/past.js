// The ballroom mirrors show the room as it was in 1926: gold, lit, and full of people waltzing.
// The guests notice you. Stand at the glass and they stop. Look away and they come closer.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { shared } from './materials.js';

export const PAST_ROOM = 23; // light slot of the mirrored ballroom, after the real rooms
const N = 9;

function couple() {
  const out = [];
  const add = (g, c, head = 0, bob = 0) => {
    g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, col = new Float32Array(n * 3), hd = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { col.set(c, i * 3); hd[i * 2] = head; hd[i * 2 + 1] = bob; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aHead', new THREE.BufferAttribute(hd, 2)); out.push(g);
  };
  const lathe = (p, z, c, s = 14, head = 0, sx = 1, sz = 1) => { const g = new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), s); g.scale(sx, 1, sz); g.translate(0, 0, z); g.computeVertexNormals(); add(g, c, head); };
  const limb = (a, b, r0, r1, c) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r1, r0, D.length(), 7, 1); g.translate(0, D.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize())); g.translate(...a); add(g, c); };
  const SKIN = [0.92, 0.86, 0.76], TAIL = [0.05, 0.045, 0.06], W = -0.24, M = 0.24; // she stands at -z, he at +z, facing each other
  // her: long bias-cut gown, bare shoulders, bobbed hair with a band
  lathe([[0.44, 0.02], [0.4, 0.1], [0.27, 0.55], [0.2, 0.85], [0.155, 1.02], [0.17, 1.16], [0.16, 1.3], [0.05, 1.38], [0, 1.39]], W, [1, 1, 1], 18, 0, 1, 0.92);
  lathe([[0.05, 1.33], [0.045, 1.46], [0, 1.47]], W, SKIN, 8);
  const face = (z, y, dir, hd) => { // an egg of a face with two hollows and no mouth
    const g = new THREE.SphereGeometry(0.105, 12, 10); g.scale(0.88, 1.18, 0.95); g.translate(0, y, z); add(g, SKIN, hd);
    for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(0.02, 7, 6); e.scale(1, 1.15, 0.4); e.translate(s * 0.036, y + 0.018, z + dir * 0.093); add(e, [0.01, 0.008, 0.012], hd); }
  };
  face(W, 1.55, 1, 1); { const g = new THREE.SphereGeometry(0.122, 12, 9, 0, 7, 0, 1.75); g.scale(0.95, 1.12, 0.98); g.rotateX(-0.42); g.translate(0, 1.56, W - 0.014); add(g, [0.12, 0.07, 0.05], 1); const b = new THREE.TorusGeometry(0.113, 0.012, 5, 16); b.rotateX(Math.PI / 2 - 0.2); b.translate(0, 1.605, W); add(b, [1.4, 1.1, 0.5], 1); }
  // him: tails, white front, trousers
  lathe([[0.13, 0.92], [0.155, 1.0], [0.19, 1.25], [0.205, 1.4], [0.13, 1.5], [0, 1.52]], M, TAIL, 12, 0, 1.08, 0.72);
  for (const s of [-1, 1]) { limb([s * 0.1, 0.02, M + s * 0.04], [s * 0.08, 0.95, M], 0.062, 0.085, TAIL); const t = new THREE.BoxGeometry(0.12, 0.62, 0.025); t.translate(s * 0.075, 0.72, M + 0.13); add(t, TAIL); }
  { const f = new THREE.BoxGeometry(0.13, 0.34, 0.02); f.translate(0, 1.27, M - 0.142); add(f, [1.1, 1.05, 0.95]); }
  lathe([[0.05, 1.48], [0.048, 1.6], [0, 1.61]], M, SKIN, 8); face(M, 1.71, -1, 2);
  { const g = new THREE.SphereGeometry(0.116, 12, 8, 0, 7, 0, 1.45); g.scale(0.92, 1.12, 1); g.rotateX(0.35); g.translate(0, 1.722, M + 0.01); add(g, [0.03, 0.025, 0.03], 2); }
  // arms: one pair held out, one round the back
  limb([0.15, 1.3, W], [0.42, 1.24, W + 0.12], 0.036, 0.03, SKIN); limb([0.42, 1.24, W + 0.12], [0.58, 1.43, -0.02], 0.03, 0.024, SKIN);
  limb([0.2, 1.4, M], [0.42, 1.24, M - 0.06], 0.052, 0.045, TAIL); limb([0.42, 1.24, M - 0.06], [0.58, 1.43, 0.02], 0.045, 0.034, TAIL);
  limb([-0.15, 1.3, W], [-0.24, 1.3, M - 0.06], 0.036, 0.026, SKIN); limb([-0.2, 1.4, M], [-0.25, 1.16, -0.02], 0.052, 0.042, TAIL); limb([-0.25, 1.16, -0.02], [-0.06, 1.12, W - 0.15], 0.042, 0.034, TAIL);
  { const h = new THREE.SphereGeometry(0.04, 7, 6); h.translate(0.59, 1.45, 0); add(h, SKIN); }
  return mergeGeometries(out);
}

/** group: hidden unless the camera is in the ballroom. plane: z of the glass; the past lies beyond it. */
export function createPast(group, plane) {
  const u = { uTime: shared.uTime, uStare: { value: 0 }, uGold: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, vertexColors: true,
    vertexShader: `attribute vec2 aHead; attribute vec3 iGown; uniform float uStare; uniform float uTime; varying vec3 vC; varying vec3 vN; varying vec3 vP;
      void main(){ vec3 p = position, n = normal; mat3 R = mat3(instanceMatrix);
        if (aHead.x > 0.5) { // heads turn to the glass, a little too far
          float z0 = aHead.x < 1.5 ? -0.24 : 0.24, home = aHead.x < 1.5 ? 0.0 : 3.14159; vec3 e = transpose(R) * (cameraPosition - instanceMatrix[3].xyz);
          float a = atan(e.x, e.z - z0) - home; a = mod(a + 3.14159, 6.28318) - 3.14159; a *= uStare; float c = cos(a), s = sin(a);
          p.z -= z0; p.xz = vec2(c * p.x + s * p.z, -s * p.x + c * p.z); p.z += z0; n.xz = vec2(c * n.x + s * n.z, -s * n.x + c * n.z);
          float t = 0.22 * uStare * (aHead.x < 1.5 ? 1.0 : -1.0), y0 = aHead.x < 1.5 ? 1.45 : 1.6; p.x += (p.y - y0) * t; }
        bool gown = color.g > 0.99 && color.r > 0.99 && color.r < 1.01; vC = gown ? iGown * 0.5 : color * 0.85; if (gown && p.y < 1.0) { float g = atan(p.x, p.z + 0.24); n = normalize(n + vec3(cos(g), 0.0, -sin(g)) * 0.7 * cos(g * 13.0) * (1.0 - p.y)); vC *= 0.8 + 0.2 * sin(g * 13.0); } vC *= 0.55 + 0.45 * smoothstep(0.0, 0.9, p.y);
        vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * R * n); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uGold; varying vec3 vC; varying vec3 vN; varying vec3 vP;
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float top = 0.5 + 0.5 * n.y, rim = pow(1.0 - max(0.0, dot(n, v)), 3.0), key = max(0.0, dot(n, normalize(vec3(-0.4, 0.7, -0.6))));
        vec3 c = vC * (vec3(0.30, 0.17, 0.08) + vec3(0.62, 0.42, 0.2) * top + vec3(0.7, 0.5, 0.27) * key) * uGold * uGold * uGold + vec3(1.0, 0.62, 0.24) * rim * 0.4 * uGold;
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const geo = couple(), gown = new Float32Array(N * 3), G = [[0.75, 0.2, 0.2], [0.85, 0.75, 0.5], [0.2, 0.42, 0.45], [0.8, 0.8, 0.82], [0.5, 0.25, 0.5], [0.25, 0.4, 0.25], [0.9, 0.5, 0.35], [0.3, 0.32, 0.65], [0.75, 0.62, 0.35]];
  G.slice(0, N).forEach((c, i) => gown.set(c, i * 3)); geo.setAttribute('iGown', new THREE.InstancedBufferAttribute(gown, 3));
  const mesh = new THREE.InstancedMesh(geo, mat, N); mesh.frustumCulled = false; group.add(mesh); group.visible = false;
  const S = [...Array(N)].map((_, i) => ({ a: i / N * Math.PI * 2, spin: i * 1.7, x: 20, z: 10, ry: 0, near: 0 })), M = new THREE.Matrix4(), dir = new THREE.Vector3();
  let speed = 1, atGlass = 0, crept = 0, away = 0;
  return {
    group, mesh, couples: N, set crept(v) { crept = v; atGlass = 9; },
    /** me: the player on this phone. here: room of the camera. */
    update(dt, camera, me, here, snap) {
      const on = here === 'ballroom' && camera.position.z < plane - 0.05; group.visible = on; if (!on) { atGlass = crept = 0; speed = 1; return; }
      camera.getWorldDirection(dir);
      const d = plane - me.z, facing = dir.z > 0.1, looking = dir.z > -0.25;
      atGlass = d < 3.2 && facing ? atGlass + dt : d < 3.2 ? atGlass : Math.max(0, atGlass - dt * 0.5); if (snap) atGlass = d < 3.2 && facing ? 9 : 0;
      const stare = atGlass > 2.2 || crept > 0; speed += ((stare ? 0 : 1) - speed) * Math.min(1, dt * 5);
      u.uStare.value += ((stare && atGlass > 2.6 || crept ? 1 : 0) - u.uStare.value) * Math.min(1, dt * (stare ? 9 : 2));
      u.uGold.value += ((crept ? 0.4 : stare ? 0.75 : 1) - u.uGold.value) * Math.min(1, dt * 1.5);
      // they only move when nobody is watching
      away = looking ? 0 : away + dt;
      if (away > 0.35) { if (d < 8 && u.uStare.value > 0.5) { crept = Math.min(3, crept + 1); away = -2.5; } else if (d >= 8) { crept = 0; atGlass = 0; } }
      S.forEach((c, i) => {
        c.a += dt * 0.32 * speed; c.spin += dt * 1.9 * speed * (i & 1 ? 1 : -1);
        const inner = i % 3 === 2 ? 0.45 : 1, tx = 20 + Math.cos(c.a) * 6.2 * inner, tz = plane + 10 + Math.sin(c.a) * 6 * inner;
        const line = 13.6 + (i % 5) * 3.3 + (i >= 5 ? 1.6 : 0), k = [0, 0.4, 0.75, 1][crept];
        c.x = tx + (line - tx) * k; c.z = tz + (plane + (i >= 5 ? 1.9 : 0.75) - tz) * k; c.ry = c.spin;
        M.makeRotationY(c.ry); M.setPosition(c.x, 0.02 + Math.abs(Math.sin(c.spin * 1.5)) * 0.015, c.z); mesh.setMatrixAt(i, M);
      });
      mesh.instanceMatrix.needsUpdate = true;
      const W = shared.uRoomW.value[PAST_ROOM], g = u.uGold.value; W.set(1.15 * g, 1.35 * g, 0, 0); shared.uRoomT.value[PAST_ROOM].set(1.25, 0.95, 0.62);
    },
  };
}
