// Particles and ground decals: dust motes, falling snow, embers, breath, steam, ghost wisps, sparkles, footprints.
import * as THREE from 'three';
import { shared } from './materials.js';

const uScale = { value: 400 };
function points(n, vertex, fragment, uniforms = {}, blending = THREE.AdditiveBlending) {
  const g = new THREE.BufferGeometry(), seed = new Float32Array(n * 3); let s = 7;
  for (let i = 0; i < n * 3; i++) { s = (s * 16807) % 2147483647; seed[i] = s / 2147483647; }
  g.setAttribute('position', new THREE.BufferAttribute(seed, 3));
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: shared.uTime, uScale, ...uniforms }, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 10; return p;
}
const DOT = `varying float vA; uniform vec3 uColor; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.2, d) * vA; if (a < 0.004) discard; gl_FragColor = vec4(uColor, a); }`;

export function createFx(scene, mansion) {
  const dust = points(260, `uniform float uTime; uniform float uScale; varying float vA;
    void main(){ vec3 box = vec3(9.0, 4.0, 9.0); vec3 p = position * box + vec3(sin(uTime * 0.11 + position.y * 40.0) * 0.5, sin(uTime * 0.07 + position.x * 30.0) * 0.4 - uTime * 0.03, cos(uTime * 0.09 + position.z * 50.0) * 0.5);
      p = mod(p - cameraPosition + box * 0.5, box) - box * 0.5 + cameraPosition; vec4 mv = viewMatrix * vec4(p, 1.0);
      vA = 0.35 * smoothstep(0.4, 1.4, -mv.z) * smoothstep(5.0, 2.5, -mv.z) * (0.5 + 0.5 * sin(uTime * 0.8 + position.x * 90.0));
      gl_PointSize = min(6.0, uScale * 0.014 / -mv.z); gl_Position = projectionMatrix * mv; }`, DOT, { uColor: { value: new THREE.Color(1.0, 0.82, 0.55) } });
  const uWind = { value: new THREE.Vector2() }, uGust = { value: 0 }, uGround = { value: 0 }; let gust = 0, outT = 0; // distance the wind has carried things, and how hard it blows now (0..1)
  const snow = points(1600, `uniform float uTime; uniform float uScale; uniform vec2 uWind; varying float vA;
    void main(){ vec3 box = vec3(26.0, 13.0, 26.0); float fall = 1.3 + position.x * 1.2; vec3 p = position * box;
      p.y -= uTime * fall; p.x += uWind.x * (0.8 + position.y * 0.4) + sin(uTime * 1.3 + position.z * 60.0) * 0.5; p.z += uWind.y + cos(uTime * 1.1 + position.y * 40.0) * 0.4;
      p = mod(p - cameraPosition + box * 0.5, box) - box * 0.5 + cameraPosition;
      if (p.z < 19.3 && p.z > 2.0 && abs(p.x) < 22.0 && p.y < 11.0 - 5.0 * step(16.2, p.z) * step(6.0, abs(p.x))) p.y = -50.0;
      if (p.z < 19.3 && abs(p.x) < 4.3 && p.y < 5.0) p.y = -50.0;
      if (p.z > 14.0 && distance(p.xz, vec2(0.0, 18.0)) < 9.0) p.y = -50.0; // near the porch the snow has stopped: see stillSnow in exterior.js
      vec4 mv = viewMatrix * vec4(p, 1.0); vA = (0.45 + position.y * 0.5) * smoothstep(0.3, 1.2, -mv.z);
      gl_PointSize = min(14.0, uScale * (0.03 + position.z * 0.035) / -mv.z); gl_Position = projectionMatrix * mv; }`, DOT, { uWind, uColor: { value: new THREE.Color(0.62, 0.72, 0.95) } });
  // spindrift: soft sheets of snow the gusts lift off the ground
  const drift = points(150, `uniform float uTime; uniform float uScale; uniform vec2 uWind; uniform float uGust; uniform float uGround; varying float vA;
    void main(){ vec3 box = vec3(24.0, 1.0, 24.0); vec3 p = position * box; p.x += uWind.x * (1.5 + position.y * 0.5); p.z += uWind.y * 1.5 + sin(uTime * 0.6 + position.x * 20.0) * 0.8;
      p.xz = mod(p.xz - cameraPosition.xz + 12.0, 24.0) - 12.0 + cameraPosition.xz; p.y = uGround + 0.05 + position.y * 0.55;
      if (p.z < 19.5 && p.z > -1.0 && abs(p.x) < 22.0) p.y = -50.0;
      vec4 mv = viewMatrix * vec4(p, 1.0); float band = smoothstep(0.35, 0.8, sin(p.x * 0.35 + uTime * 0.9) * 0.5 + 0.5);
      vA = (0.12 + uGust) * band * 0.24 * smoothstep(1.5, 5.0, -mv.z) * smoothstep(13.0, 9.0, length(p.xz - cameraPosition.xz)); gl_PointSize = min(200.0, uScale * (0.9 + position.x) / -mv.z); gl_Position = projectionMatrix * mv; }`,
    `varying float vA; uniform vec3 uColor; void main(){ vec2 q = (gl_PointCoord - 0.5) * vec2(2.0, 8.0); float a = smoothstep(1.0, 0.0, length(q)) * vA; if (a < 0.004) discard; gl_FragColor = vec4(uColor * a, 1.0); }`, { uWind, uGust, uGround, uColor: { value: new THREE.Color(0.55, 0.68, 0.95) } });
  scene.add(dust, snow, drift);
  // embers above each hearth, one draw per room
  for (const id of mansion.ids) {
    const list = mansion.embers.filter(e => e.room === id); if (!list.length) continue;
    for (const e of list) {
      const p = points(26, `uniform float uTime; uniform float uScale; uniform vec3 uAt; varying float vA;
        void main(){ float t = fract(uTime * (0.25 + position.x * 0.35) + position.y); vec3 p = uAt + vec3((position.z - 0.5) * 0.7 + sin(uTime * 3.0 + position.y * 30.0) * 0.08 * t, t * 1.0, (position.x - 0.5) * 0.3);
          vec4 mv = viewMatrix * vec4(p, 1.0); vA = (1.0 - t) * step(0.3, position.y + 0.3); gl_PointSize = min(5.0, uScale * 0.018 / -mv.z); gl_Position = projectionMatrix * mv; }`, DOT,
        { uColor: { value: new THREE.Color(2.5, 0.8, 0.15) }, uAt: { value: new THREE.Vector3(e.x, e.y, e.z) } });
      mansion.rooms[id].add(p);
    }
  }
  // generic puff pool (breath, steam, wisps)
  const N = 220, pos = new Float32Array(N * 3), data = new Float32Array(N * 2), col = new Float32Array(N * 3), parts = Array.from({ length: N }, () => ({ life: 0 }));
  const pg = new THREE.BufferGeometry();
  for (const [n, a, s] of [['position', pos, 3], ['aD', data, 2], ['aC', col, 3]]) pg.setAttribute(n, new THREE.BufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage));
  const puffs = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: { uScale }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec2 aD; attribute vec3 aC; uniform float uScale; varying float vA; varying vec3 vC; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vA = aD.y; vC = aC; gl_PointSize = min(128.0, uScale * aD.x / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d) * vA; if (a < 0.003) discard; gl_FragColor = vec4(vC, a); }` }));
  puffs.frustumCulled = false; puffs.renderOrder = 11; scene.add(puffs);
  let head = 0;
  function emit(x, y, z, o = {}) {
    const p = parts[head]; head = (head + 1) % N;
    Object.assign(p, { x, y, z, vx: o.vx || 0, vy: o.vy ?? 0.2, vz: o.vz || 0, life: o.life || 1.5, max: o.life || 1.5, size: o.size || 0.2, grow: o.grow ?? 0.25, a: o.alpha ?? 0.25, c: o.color || [0.55, 0.62, 0.75] });
  }
  // sparkles on interactables
  const SP = 48, sparkGeo = new THREE.BufferGeometry(), sparkPos = new Float32Array(SP * 3), sparkSeed = new Float32Array(SP);
  for (let i = 0; i < SP; i++) sparkSeed[i] = (i * 0.618) % 1;
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3).setUsage(THREE.DynamicDrawUsage)); sparkGeo.setAttribute('aS', new THREE.BufferAttribute(sparkSeed, 1));
  const sparks = new THREE.Points(sparkGeo, new THREE.ShaderMaterial({ uniforms: { uScale, uTime: shared.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS; uniform float uScale; uniform float uTime; varying float vA; void main(){ float t = fract(uTime * 0.6 + aS); vec3 p = position + vec3(sin(aS * 40.0) * 0.28, (t - 0.3) * 0.45, cos(aS * 70.0) * 0.28);
      vec4 mv = modelViewMatrix * vec4(p,1.0); vA = sin(t * 3.1416); gl_PointSize = min(22.0, uScale * 0.09 * vA / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 p = abs(gl_PointCoord - 0.5) * 2.0; float a = max(0.0, 1.0 - (p.x * 7.0 + p.y)) + max(0.0, 1.0 - (p.y * 7.0 + p.x)) + max(0.0, 0.4 - length(p)); gl_FragColor = vec4(vec3(1.5, 1.2, 0.6) * a * vA, 1.0); }` }));
  sparks.frustumCulled = false; sparks.renderOrder = 12; scene.add(sparks);
  // footprints in the snow
  const FP = 90, print = new THREE.PlaneGeometry(0.16, 0.3); print.rotateX(-Math.PI / 2);
  const prints = new THREE.InstancedMesh(print, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vU; void main(){ vec2 p = vU * 2.0 - 1.0; float a = smoothstep(1.0, 0.45, length(p * vec2(1.0, 1.0 + 0.0))) * (1.0 - 0.6 * smoothstep(0.18, 0.0, abs(p.y + 0.25))); gl_FragColor = vec4(0.012, 0.022, 0.06, a * 0.55); }` }), FP);
  prints.count = 0; prints.frustumCulled = false; scene.add(prints);
  const walkers = new Map(), dummy = new THREE.Object3D(); let fpn = 0, sparkTargets = [];
  return {
    emit,
    footstep(key, x, y, z, yaw) {
      let w = walkers.get(key); if (!w) walkers.set(key, w = { x, z, side: 1 });
      if (Math.hypot(x - w.x, z - w.z) < 0.55) return;
      w.x = x; w.z = z; w.side *= -1;
      dummy.position.set(x + Math.cos(yaw) * 0.12 * w.side, y + 0.006, z - Math.sin(yaw) * 0.12 * w.side); dummy.rotation.set(0, yaw, 0); dummy.updateMatrix();
      prints.setMatrixAt(fpn % FP, dummy.matrix); fpn++; prints.count = Math.min(FP, fpn); prints.instanceMatrix.needsUpdate = true;
    },
    sparkle(list) { sparkTargets = list || []; },
    /** 0..1, how hard the wind blows right now. Hedges, lanterns and curtains can lean with it. */
    get gust() { return gust; },
    update(dt, { outdoor, indoorDust, viewHeight, fov, quality, ground = 0 }) {
      outT += dt; const g = Math.sin(outT * 0.31) + Math.sin(outT * 0.53 + 1.7) * 0.7 + Math.sin(outT * 0.117 + 4) * 0.6; gust += (Math.max(0, Math.min(1, g * 0.6)) - gust) * Math.min(1, dt * 1.2);
      uGust.value = gust; uGround.value = ground; uWind.value.x += dt * (1.5 + gust * 5); uWind.value.y += dt * (0.4 + gust * 1.2); shared.uGust.value = gust; drift.visible = outdoor && quality > 0;
      uScale.value = viewHeight / (2 * Math.tan(fov * Math.PI / 360));
      snow.visible = outdoor; snow.geometry.setDrawRange(0, quality > 1 ? 1600 : quality > 0 ? 1000 : 500);
      dust.visible = indoorDust && quality > 0;
      for (let i = 0; i < N; i++) {
        const p = parts[i];
        if (p.life <= 0) { data[i * 2 + 1] = 0; continue; }
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.size += p.grow * dt;
        const k = Math.max(0, p.life / p.max);
        pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; data[i * 2] = p.size; data[i * 2 + 1] = p.a * Math.sin(Math.min(1, k) * Math.PI); col.set(p.c, i * 3);
      }
      for (const n of ['position', 'aD', 'aC']) pg.attributes[n].needsUpdate = true;
      const per = 6, n = Math.min(sparkTargets.length, SP / per);
      for (let i = 0; i < n * per; i++) { const t = sparkTargets[(i / per) | 0]; sparkPos[i * 3] = t.x; sparkPos[i * 3 + 1] = t.y; sparkPos[i * 3 + 2] = t.z; }
      sparkGeo.setDrawRange(0, n * per); sparkGeo.attributes.position.needsUpdate = true; sparks.visible = n > 0;
    },
  };
}
