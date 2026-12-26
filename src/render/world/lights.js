// Live light: per-room state (off/dim/on/flicker/red/dawn), flashlights with beams, two roaming point
// lights, lightning, and instanced candle flames / glow halos.
import * as THREE from 'three';
import { shared, MAX_ROOMS } from './materials.js';
import { PAST_ROOM } from './past.js';
import { BEND } from '../style.js';
import { DARK } from './materials.js';
import { darkV } from './dark/glsl.js';

//                 candle/moon, electric, dawn, tint
const MODES = {
  off: [0.85, 0, 0, 0.8, 0.88, 1.15], film: [0.1, 0, 0, 0.8, 0.9, 1.2], // film: somebody has put the lamps out to see the picture
  dim: [1.5, 0, 0, 0.94, 1, 1.04], on: [0.7, 1, 0, 1, 1, 1],
  // the kitchen while the cook runs into things. He has every lamp blazing when they come back in, each crash takes a third of it, and at the end there is the moon (fail4; fail5 is the same, so that one more crash still makes it stutter)
  fail1: [0.95, 1.5, 0, 1.04, 0.99, 0.9], fail2: [0.85, 1, 0, 1.02, 0.98, 0.92], fail3: [0.95, 0.55, 0, 1, 0.97, 0.94], fail4: [1.55, 0.06, 0, 0.94, 1, 1.04], fail5: [1.55, 0.06, 0, 0.94, 1, 1.04],
  flicker: [0.95, 0.55, 0, 1, 0.96, 0.92], red: [0.9, 0.5, 0, 1.7, 0.22, 0.18], dawn: [0.15, 0.05, 1, 1, 1, 1],
};

export function createRoomLights(ids, rooms = {}) {
  const mid = ids.map(id => { const b = rooms[id]?.b; return b ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, rooms[id].y || 0] : [0, 0, 0]; }), wait = ids.map(() => 0), since = ids.map(() => 9), gold = ids.map(() => 0);
  const cur = ids.map(() => [...MODES.dim]); let flashT = 9, nextBolt = 14, mode = ids.map(() => 'dim');
  return {
    bolt() { flashT = 0; },
    state(id) { return mode[ids.indexOf(id)]; },
    /** from: where power comes back from or fails from; a change rolls through the house instead of landing everywhere at once. */
    update(lights, dt, t, { reduceFlash = false, held, snap = false, from = null, memory = null, home = null } = {}) {
      flashT += dt; nextBolt -= dt;
      if (nextBolt <= 0) { flashT = 0; nextBolt = 18 + 25 * Math.abs(Math.sin(t * 13.7)); }
      let flash = flashT < 0.09 ? 1 : flashT < 0.16 ? 0.15 : flashT < 0.26 ? 0.75 : Math.max(0, 0.5 - (flashT - 0.26));
      if (held !== undefined) { flash = held; flashT = 9; nextBolt = Math.max(nextBolt, 12); } // a cutscene holds the lightning, and no other comes
      if (reduceFlash) flash *= held !== undefined ? 0.4 : 0.15;
      shared.uFlash.value = flash; shared.uTime.value = t; shared.uInkTime.value = t;
      for (let i = 0; i < ids.length && i < MAX_ROOMS; i++) {
        const want = lights?.[ids[i]] || 'dim';
        if (want !== mode[i] && !wait[i]) { const roll = from && !snap && (want === 'on' || want === 'off'); const lag = roll ? Math.min(2.2, Math.hypot(mid[i][0] - from[0], mid[i][1] - from[1], (mid[i][2] - from[2]) * 2) * 0.06) : 0; wait[i] = 0.001 + (want === 'off' && roll ? 2.2 - lag : lag); } // darkness comes from far away and reaches you last
        if (wait[i] && ((wait[i] -= dt) <= 0 || snap)) { wait[i] = 0; mode[i] = want; since[i] = 0; } since[i] += dt;
        const m = mode[i], target = MODES[m] || MODES.dim, c = cur[i];
        const k = snap ? 1 : Math.min(1, dt * (m === 'on' ? 6 : 3)); for (let j = 0; j < 6; j++) c[j] += (target[j] - c[j]) * k;
        let n = 1, sag = 1; // sag: the lamps alone, never the moon
        if (m === 'flicker') { const a = Math.sin(t * 7.1 + i * 7) + Math.sin(t * 11.7 + i) + Math.sin(t * 3.3); n = reduceFlash ? 0.85 + 0.1 * Math.sin(t * 3) : a > 1.3 ? 0.12 : a < -1.7 ? 0.45 : 1; } // never more than about two dips a second
        if (m.startsWith('fail')) { const q = since[i], b = Math.sin(t * 5.1 + i) + Math.sin(t * 1.9) + Math.sin(t * 0.83); // a blow, two drops, and they catch again, lower. Once he has hit something they sag now and then, softly: a hard step looks like a broken screen. Before the first crash (fail1) they burn steady
          n = reduceFlash ? (q < 0.8 ? 0.7 : 1) : q < 0.16 ? 0.1 : q < 0.42 ? 1.15 : q < 0.66 ? 0.18 : q < 1 ? 0.9 : q < 1.2 ? 0.5 : 1; if (m !== 'fail1' && !reduceFlash && q > 2) { const k = Math.min(1, Math.max(0, (b - 1.9) / 0.8)); sag = 1 - 0.45 * k * k * (3 - 2 * k); } }
        const warm = m === 'on' && since[i] < 1.5 && !reduceFlash ? (since[i] < 0.22 ? 1.5 : since[i] < 0.5 ? 0.15 : 1 + 0.35 * Math.max(0, 1.1 - since[i])) : 1; // bulbs surge, sag once, then hold
        const pulse = m === 'red' ? 0.85 + 0.15 * Math.sin(t * 2.4) : 1;
        shared.uRoomW.value[i].set(c[0] * n * pulse, c[1] * n * pulse * warm * sag, c[2], flash * (ids[i] === 'yard' || ids[i] === 'tower' ? 0.3 : held !== undefined ? 0.12 : 0.05));
        // a memory of the past plays here: the room warms to old gold, then lets go
        gold[i] += ((memory === ids[i] ? 1 : 0) - gold[i]) * (snap ? 1 : Math.min(1, dt * 1.6));
        if (gold[i] > 0.004) { const g = gold[i], w = shared.uRoomW.value[i], breathe = 1 + 0.05 * Math.sin(t * 1.3); w.x += (1.15 * breathe - w.x) * g; w.y += (0.75 * breathe - w.y) * g; shared.uRoomT.value[i].set(c[3] + (1.5 - c[3]) * g, c[4] + (0.98 - c[4]) * g, c[5] + (0.42 - c[5]) * g); }
        else { const h = home?.(ids[i]) || 0; shared.uRoomW.value[i].x *= 1 - 0.3 * h; shared.uRoomT.value[i].set(c[3] * (1 + 0.12 * h), c[4], c[5] * (1 - 0.3 * h)); } // a freed room: lamplight, and less of the moon
      }
    },
  };
}

// --- flames and halos ----------------------------------------------------------------------------
const spriteMat = () => new THREE.ShaderMaterial({
  uniforms: { ...DARK, uRoomB: shared.uRoomB, uRoomW: shared.uRoomW, uRoomT: shared.uRoomT, uTime: shared.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `${BEND}${darkV(MAX_ROOMS)}uniform vec2 uRoomB[${MAX_ROOMS}]; attribute vec3 iPos; attribute vec4 iA; attribute vec3 iC; uniform vec4 uRoomW[${MAX_ROOMS}]; uniform vec3 uRoomT[${MAX_ROOMS}]; uniform float uTime;
    varying vec2 vU; varying vec3 vC; varying float vT; varying float vS;
    void main(){ // iA: size, type (0 flame 1 halo), channel (0 candle 1 electric 2 always), room
      int r = int(iA.w + 0.5); vec4 w = uRoomW[r]; float on = iA.z < 0.5 ? min(1.15, w.x + w.y * 0.3) : iA.z < 1.5 ? w.y : 1.0;
      on *= 1.0 - w.z * 0.8; if (iA.z < 1.5) on *= mix(1.0, hhGloom(iPos) * (iA.z > 0.5 ? hhBulb(iPos, r) : 1.0), uRoomD[r]); vT = iA.y; vU = position.xy; vS = fract(sin(dot(iPos, vec3(12.99, 78.23, 37.72))) * 43758.5);
      vC = iC * on * mix(vec3(1.0), uRoomT[r], 0.6);
      vec4 mv = modelViewMatrix * vec4(iPos + hhBend(iPos, uRoomB[r]) * step(iA.z, 1.5), 1.0);
      vec2 q = position.xy * iA.x * step(0.01, on);
      if (iA.y < 0.5) { q.x *= 0.62; q.x += sin(uTime * 9.0 + vS * 20.0 + position.y * 3.0) * 0.07 * iA.x * (position.y + 0.5); q.y *= 1.0 + 0.09 * sin(uTime * 13.0 + vS * 40.0); mv.z += 0.03; }
      else { mv.z += min(0.35, iA.x * 0.2); }
      mv.xy += q; gl_Position = projectionMatrix * mv; if (iA.y > 0.5) vC *= smoothstep(0.3, 1.6, -mv.z); }`,
  fragmentShader: `uniform float uTime; varying vec2 vU; varying vec3 vC; varying float vT; varying float vS;
    void main(){
      if (vT < 0.5) { vec2 p = vU * 2.0; p.y += 0.25; float w = p.y < 0.0 ? 1.0 : max(0.0, 1.0 - p.y * 0.75); float d = length(vec2(p.x / max(0.05, w * 0.75), min(p.y, 0.0) * 1.5));
        float body = smoothstep(1.0, 0.3, d) * smoothstep(1.3, 0.6, p.y); float core = smoothstep(0.55, 0.0, length(vec2(p.x * 2.2, (p.y + 0.15) * 1.3)));
        gl_FragColor = vec4(vC * (vec3(1.5, 0.62, 0.14) * body + vec3(2.2, 1.9, 1.2) * core), 1.0); }
      else { float d = length(vU * 2.0); float a = exp(-d * d * 4.0) - 0.018; float fl = 0.92 + 0.08 * sin(uTime * 7.0 + vS * 30.0);
        gl_FragColor = vec4(vC * max(0.0, a) * fl, 1.0); } }`,
});
function quadGeo(n, dynamic) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, size] of [['iPos', 3], ['iA', 4], ['iC', 3]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); if (dynamic) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); }
  g.instanceCount = n; return g;
}
const CH = { moon: 0, base: 1, electric: 1, always: 2 }; // base = fire, which wakes with the power; moon = burns from the start
export function buildSprites(mansion) {
  const mat = spriteMat();
  for (const id of mansion.ids) {
    const list = [...mansion.flames.filter(f => f.room === id).map(f => ({ ...f, type: 0, c: [1, 1, 1] })),
      ...mansion.halos.filter(f => f.room === id).map(f => ({ ...f, type: 1, c: f.channel === 'electric' ? [f.k * 0.5, f.k * 0.33, f.k * 0.17] : [f.k * 0.52, f.k * 0.27, f.k * 0.09] }))];
    if (!list.length) continue;
    const lit = (at, room, parent) => {
      const g = quadGeo(list.length);
      list.forEach((f, i) => { g.attributes.iPos.setXYZ(i, f.x, f.y, at(f.z)); g.attributes.iA.setXYZW(i, f.size * (f.type ? 1 : 1.5), f.type, CH[f.channel], room); g.attributes.iC.setXYZ(i, ...f.c); });
      const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 7; m.userData.sprites = true; parent.add(m);
    };
    lit(z => z, mansion.index[id], mansion.rooms[id]);
    if (id === 'ballroom' && mansion.past) lit(z => 2 * mansion.past.plane - z, PAST_ROOM, mansion.past.group);
  }
  // dynamic halos (hazard lights, friends' torches, ghosts)
  const N = 128, g = quadGeo(N, true), mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 8; let n = 0;
  return {
    mesh,
    begin() { n = 0; },
    add(x, y, z, size, r, gr, b) { if (n >= N) return; g.attributes.iPos.setXYZ(n, x, y, z); g.attributes.iA.setXYZW(n, size, 1, 2, 0); g.attributes.iC.setXYZ(n, r, gr, b); n++; },
    flame(x, y, z, size) { if (n >= N) return; g.attributes.iPos.setXYZ(n, x, y, z); g.attributes.iA.setXYZW(n, size * 1.5, 0, 2, 0); g.attributes.iC.setXYZ(n, 1, 1, 1); n++; },
    end() { g.instanceCount = n; mesh.visible = n > 0; for (const k of ['iPos', 'iA', 'iC']) g.attributes[k].needsUpdate = true; },
  };
}

// --- flashlights and roaming lights --------------------------------------------------------------
const WIDE = 0.78, BEAM = 0.5, CORE = Math.tan(BEAM) / Math.tan(WIDE); // half angles: the faint spill, the bright circle
function cookie() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  // a hard bright circle, a thin brighter lip where the lens ends, and outside it a faint spill that only just finds the furniture
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(129, 127, 2, 128, 128, 127), R = CORE; for (const [at, c] of [[0, '#fff'], [R * 0.35, '#f6efe0'], [R * 0.7, '#cfc5ae'], [R * 0.9, '#d8cdb4'], [R * 0.97, '#c4b99f'], [R * 1.05, '#4c463b'], [R * 1.12, '#2e2b26'], [0.85, '#1d1b18'], [1, '#000']]) gr.addColorStop(at, c);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.filter = 'blur(9px)'; g.fillStyle = 'rgba(0,0,0,0.13)'; for (const [x, y, w, h, a] of [[88, 96, 30, 14, 0.5], [172, 150, 24, 34, 1.1], [120, 190, 40, 12, 0.1]]) { g.beginPath(); g.ellipse(x, y, w, h, a, 0, 7); g.fill(); } g.filter = 'none'; // smudges on the glass
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const beamMat = () => new THREE.ShaderMaterial({
  uniforms: { uTime: shared.uTime, uI: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `varying float vL; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vL = -position.z; vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; vec4 mv = viewMatrix * w; vV = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uTime; uniform float uI; varying float vL; varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); float n = 0.75 + 0.25 * sin(vP.x * 4.1 + uTime * 0.5) * sin(vP.y * 3.3 - uTime * 0.3) * sin(vP.z * 3.7 + uTime * 0.4);
      float a = e * pow(1.0 - vL, 2.4) * smoothstep(0.0, 0.12, vL) * smoothstep(0.8, 3.0, length(vV)) * n * uI;
      gl_FragColor = vec4(vec3(0.95, 0.85, 0.62) * a * 0.075, 1.0); }`,
});

export function createDynamicLights(scene, { shadowSize = 512 } = {}) {
  const tex = cookie(), mat = beamMat();
  const coneGeo = new THREE.ConeGeometry(Math.tan(BEAM * 0.95), 1, 24, 8, true); coneGeo.translate(0, -0.5, 0); coneGeo.rotateX(Math.PI / 2);
  const spots = [0, 1, 2, 3].map(i => {
    const s = new THREE.SpotLight(0xffe9c4, 0, 9.5, i ? BEAM : WIDE, i ? 0.18 : 0.1, 0.8); scene.add(s, s.target);
    if (!i) { s.castShadow = true; s.shadow.mapSize.set(shadowSize, shadowSize); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.03; s.shadow.camera.near = 0.15; s.shadow.camera.far = 14; s.map = tex; }
    const cone = new THREE.Mesh(coneGeo, mat); cone.visible = false; cone.renderOrder = 9; cone.frustumCulled = false; scene.add(cone);
    return { light: s, cone };
  });
  const points = [0, 1].map(() => { const p = new THREE.PointLight(0xffffff, 0, 6, 1.4); scene.add(p); return p; });
  let wants = [], dim = -1, held = null;
  const _d = new THREE.Vector3(), _c = new THREE.Color(), WARM = new THREE.Color(0xffe9c4), COLD = new THREE.Color(0xb4ccff);
  return {
    spots,
    /** torches: [{x,y,z,dx,dy,dz}] local first (or null) */
    /** power: 0..1.5 of the player's own torch (dips, battery, dazzle: dark/sight.js). reach: metres. */
    torches(local, others, dt = 0, snap = false, { power = 1, reach = 9.5, fear = 0, t = 0, still = false, cold = 0 } = {}) {
      // eyes get used to a torch held close to a wall: it dims with the wall's nearness, smoothly, so wood and paper at arm's length keep their colour
      const near = local ? 0.22 + 0.78 * Math.min(1, Math.max(0, ((local.len || 6) - 0.7) / 3.3)) : 1; dim = dim < 0 || snap ? near : dim + (near - dim) * Math.min(1, dt * 5);
      if (local) { // a torch is held in a hand: it swings a little after your eyes, breathes, and shakes when you are afraid
        const w = still ? 0 : 1, sx = (Math.sin(t * 1.1) * 0.006 + Math.sin(t * 23) * 0.004 * fear) * w, sy = (Math.sin(t * 1.7 + 1) * 0.007 + Math.sin(t * 19 + 2) * 0.005 * fear) * w;
        _d.set(local.dx + local.dz * sx, local.dy + sy, local.dz - local.dx * sx).normalize(); if (!held || snap || still || held.dot(_d) < 0.2) held = (held || new THREE.Vector3()).copy(_d); else held.lerp(_d, 1 - Math.exp(-dt * 13)).normalize();
        local.dx = held.x; local.dy = held.y; local.dz = held.z;
      } else held = null;
      // the one shadow belongs to your torch. While yours is off, a friend's gets it, and throws their shadow and yours up the wall
      const list = [local, others[0], others[1], others[2]]; let lent = false; if (!local && others[0]) { list[0] = others[0]; list[1] = null; lent = true; }
      list.forEach((q, i) => {
        const s = spots[i];
        if (!q) { s.light.intensity = 0; s.cone.visible = false; return; }
        s.light.color.copy(i || lent ? WARM : _c.copy(WARM).lerp(COLD, cold)); s.light.distance = reach; s.light.intensity = i || lent ? 18 : 40 * dim * power; s.light.position.set(q.x, q.y, q.z); s.light.target.position.set(q.x + q.dx * 5, q.y + q.dy * 5, q.z + q.dz * 5);
        s.cone.visible = true; s.cone.position.set(q.x, q.y, q.z); _d.set(q.x + q.dx, q.y + q.dy, q.z + q.dz); s.cone.lookAt(_d); const len = q.len || 6; s.cone.scale.set(len, len, len);
      });
      mat.uniforms.uI.value = 1.5 * Math.min(1.1, power);
    },
    /** request a roaming point light this frame */
    hint(x, y, z, color, intensity, range = 6, last = false) { if (intensity > 0.01) wants.push({ x, y, z, color, intensity, range, last }); }, // last: only when nothing else wants a light
    flush(eye) {
      wants.sort((a, b) => (a.last ? 1 : 0) - (b.last ? 1 : 0) || ((a.x - eye.x) ** 2 + (a.y - eye.y) ** 2 + (a.z - eye.z) ** 2) - ((b.x - eye.x) ** 2 + (b.y - eye.y) ** 2 + (b.z - eye.z) ** 2));
      points.forEach((p, i) => { const w = wants[i]; if (!w) { p.intensity = 0; return; } p.position.set(w.x, w.y, w.z); p.color.set(w.color); p.intensity = w.intensity; p.distance = w.range; });
      wants = [];
    },
  };
}
