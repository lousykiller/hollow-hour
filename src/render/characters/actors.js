// Everybody on screen: players, residents, pets, foes and what the bosses throw, plus the scares. Options and the hook are at the end of the file.
import * as THREE from 'three';
import { createCharacter, createCleaver, createWaltzers, ghostly, HUMANS } from './index.js';
import { clamp, lerp, smooth, halo } from './core.js';
import { createScares, SOFT } from '../scares/index.js';
import { hushTurn } from '../scares/hush4.js';
import { createTaken, TAKERS, EYES } from '../scares/taken.js';
import { createPuffs, createBits } from '../scares/fx.js';
import { createBlows } from '../scares/blows.js'; import { createMess } from '../scares/mess.js'; import { createClutter } from '../scares/clutter.js';
import { levels, lodStep, simplify, shadowBefore, shadowAfter } from '../scares/lod.js';
import { createEyes } from './eyes.js';
import { loadKids } from './kids/index.js'; import { loadHush } from './hush_cloth.js'; import { loadSuet } from './suet_cloth.js'; import { loadNettle } from './nettle_cloth.js'; import { loadPip } from './pip_cloth.js';
import { shared } from '../world/materials.js';
import { createStrings, HUNG } from './strings.js';
import { hand, ownRig } from '../scares/kit.js';
import { ROOMS } from '../../shared/mapdata.js';
import { ANCHORS } from '../../shared/anchors.js';
import { KEEPER, LATCH, SUET, THORNE } from '../../shared/foes.js';
import { heavyOf } from '../../shared/powers.js';

const PI = Math.PI, TAU = PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), human = new Set(HUMANS);
const LIGHT = { off: 0.2, film: 0.14, dim: 0.62, on: 1, flicker: 0.6, red: 0.7, dawn: 1.15, fail1: 0.92, fail2: 0.84, fail3: 0.76, fail4: 0.68, fail5: 0.68 }, TINT = { off: 0x8fa4dc, film: 0x9fb0e0, dim: 0xc8cbe8, on: 0xfff0dc, flicker: 0xdfe4ff, fail1: 0xfaeede, fail2: 0xf0e6de, fail3: 0xe2dade, fail4: 0xd4d2e4, fail5: 0xd4d2e4, red: 0xff5a48, dawn: 0xffe2c4 };
// names the simulation uses -> names the models know
const MODE = {
  hush: { glide: 'patrol', walk: 'patrol', fly: 'lunge' }, suet: { sleep: 'sit', bash: 'lunge' }, latch: { pinned: 'pinned' }, thorne: { reach: 'lunge', bash: 'lunge' }, nettle: { chase: 'scuttle' },
  roadie: { held: 'carried', shake: 'shiver', on: 'carried' }, willow: { purr: 'rub', swat: 'pounce', smug: 'groom', paw: 'stretch' },
  human: { wander: 'walk', follow: 'walk', sleep: 'asleep', cry: 'scared', talk: 'idle', still: 'idle' },
};
const STILL = new Set(['sleep', 'rest', 'sit', 'unmasked', 'still', 'sing', 'stroke', 'letgo', 'carry']), HUNT = new Set(['chase', 'charge', 'reach', 'lunge', 'scuttle', 'creep', 'track', 'slam', 'grab', 'pounce', 'hold']);
const TALL = { hush: 2.7, suet: 2.8, keeper: 9, thorne: 2.9, beast: 2, arm: 3, face: 1.6, latch: 2, nettle: 2, shears: 1.6, topiary: 1.4, willow: 0.5, roadie: 0.4, benny: 0.65, coat: 1.9, onemore: 1.6, longarm: 1.7, sheet: 1.6 };
const NEXT = [['milo', 'hush'], ['hush', 'roadie', 'willow', 'suet'], ['onemore', 'suet', 'gerald', 'nettle', 'pip'], ['nettle', 'wren', 'pip', 'hush', 'thorne', 'beast'], ['thorne', 'beast', 'benny', 'latch', 'odette', 'shears', 'topiary'], ['latch', 'alistair', 'arm', 'hush'], ['arm', 'pip', 'alistair', 'keeper'], ['keeper', 'face', 'arm', 'hush', 'donna']];
const roomAt = (x, y, z) => { let b = null; for (const [id, r] of Object.entries(ROOMS)) if (x >= r.b[0] && x <= r.b[2] && z >= r.b[1] && z <= r.b[3] && y >= (r.low ?? r.y) - 0.6 && y < r.y + r.h) { b = id; if (!r.outdoor) break; } return b; };
const now = () => performance.now();

export function createActors(scene, opts = {}) {
  const render = opts.render || null, renderer = opts.renderer || render?.renderer || null, q0 = () => clamp(render?.quality ?? opts.quality ?? 2, 0, 2);
  const live = new Map(), pool = new Map(), born = {}, bad = new Set(), marks = {}, talk = {}, wakeT = {}; let view = null, T = 0, frame = 0, cost = 0, act = -1, waltzHold = false, warmQ = [], warmAt = 0, seenCtx = null, cine = false, auto = !!render?.onFrame;
  const eyes = createEyes(); scene.add(eyes.quad, eyes.collar); let own = false; const strings = createStrings(scene), ts = [];
  const puffs = createPuffs(scene, 260), bits = createBits(scene, 200), blows = createBlows({ puffs, bits, scene }), mess = createMess(scene), stacks = createClutter(scene), eye = new THREE.Vector3(), v = new THREE.Vector3(), sph = new THREE.Sphere(), fr = new THREE.Frustum(), pm = new THREE.Matrix4();

  // ---------------------------------------------------------------- making and keeping bodies
  function make(kind, { variant = 0 } = {}) {
    const key = kind + ':' + variant, free = pool.get(key); if (free?.length) { const c = free.pop(); c.placed = false; c.lastKey = ''; c.setFace?.(null); return c; }
    const t = now(), c = createCharacter(kind, { variant, quality: q0() }), d = now() - t; born[kind] = Math.max(born[kind] || 0, +d.toFixed(1));
    c.poolKey = key; c.meshes = []; c.root.traverse(o => { if (o.isMesh) { c.meshes.push(o); o.userData.shadow = o.castShadow; o.onBeforeShadow = shadowBefore; o.onAfterShadow = shadowAfter; } }); const kill = c.dispose.bind(c); c.dispose = () => { c.root.removeFromParent(); c.root.scale.setScalar(1); if (c.materials.some(m => m.userData.gh)) { kill(); return; } const f = pool.get(key) || []; if (f.length < (human.has(kind) ? 1 : 3)) { pool.set(key, f); f.push(c); } else kill(); }; c.kill = kill; return c;
  }
  const taken = createTaken({ bits, make(kind, o) { const c = make(kind, o); c.dispose = c.kill; scene.add(c.root); return c; } }); // a borrowed shadow is changed for good, so it never goes back
  function get(id, kind, o) {
    let e = live.get(id); if (e && (e.kind !== kind || e.variant !== (o?.variant || 0))) { gone(id); e = null; } if (e) return e; if (bad.has(kind)) return null;
    let c; try { c = kind === 'cleaver' ? cleaver() : kind === 'briar' ? briar() : make(kind, o); } catch (err) { bad.add(kind); console.warn('actors: no model for', kind, err?.message); return null; }
    e = { id, kind, variant: o?.variant || 0, c, lvl: -1, seen: 0, off: 9, sp: 0, px: null, pz: 0, lit: 0.6, look: null, lookT: Math.random() * 0.25, tint: new THREE.Color(1, 1, 1), born: T }; live.set(id, e); scene.add(c.root); return e;
  }
  function gone(id) { const e = live.get(id); if (!e) return; if (e.c.taken) taken.close(e.c); if (e.c.setHat && e.hat) e.c.setHat(null); if (e.c.red) e.c.red.visible = false; if (e.heel) for (const m of e.c.meshes) m.material.visible = true; level(e, 0); e.c.dispose(); live.delete(id); }
  function level(e, l) { if (e.lvl === l || !e.c.meshes || e.kind === 'topiary') return; let ok = true; for (const m of e.c.meshes) { if (m.geometry.userData.ranges) { m.userData.lvl = l; continue; } if ((m.geometry.index?.count || 0) < 2400 || m.isInstancedMesh) continue; const L = levels(m.userData.full ||= m.geometry, e.c.height || 1.6); if (!L) { ok = false; continue; } m.geometry = L[l]; } for (const m of e.c.meshes) m.castShadow = l < 2 && !!m.userData.shadow && !e.dark && !e.r?.ghost; if (ok) e.lvl = l; }
  const tris = e => { let n = 0; if (e.kind === 'topiary') return 3000; for (const m of e.c.meshes || []) if (m.visible) n += Math.min(m.geometry.index?.count || m.geometry.attributes.position.count, m.geometry.drawRange.count) / 3; return n; };

  // ---------------------------------------------------------------- props with no skeleton
  function cleaver() { const m = createCleaver(), root = new THREE.Group(), g = new THREE.Group(); g.add(m); m.position.y = -0.28; root.add(g); m.castShadow = true; return { root, height: 0.6, spin: g, u: m.material.userData.u, meshes: [m], dispose() { root.removeFromParent(); m.material.dispose(); } }; }
  function briar() { // thorny hands out of the hedge, about 0.9 m
    const root = new THREE.Group(), hs = [[-0.13, 0.62, 1, 0.42], [0.17, 0.34, -1, 0.36]].map(([x, y, side, s]) => { const h = hand('briar', side), g = new THREE.Group(); h.scale.setScalar(s); g.add(h); g.position.set(x, y, 0); root.add(g); return { h, g, s }; }), R = ownRig(root);
    return { root, R, hs, height: 1, briar: true, dispose() { root.removeFromParent(); for (const q of hs) q.h.children[0].material.dispose(); } };
  }
  function poseBriar(e, f, dt, cam) {
    const { root, hs, R } = e.c, t = e.mt ?? 0; root.position.set(f.x, f.y || 0, f.z); root.rotation.y = f.yaw || 0; const L = e.lit;
    hs.forEach(({ h }, i) => { const Q = T, j = Math.sin(Q * 27 + i * 2) * 0.03, len = f.mode === 'tell' ? lerp(-0.55, -0.12, smooth(0, 0.9, t)) + 0.02 * Math.sin(T * 19 + i) : f.mode === 'grab' ? lerp(-0.12, 0.52, 1 - 2 ** (-14 * t)) : f.mode === 'hold' ? 0.5 + 0.05 * Math.sin(T * 5 + i) : lerp(0.5, -0.6, smooth(0, 0.6, t));
      const c = f.mode === 'tell' ? 0.12 + 0.1 * Math.sin(T * 6 + i * 2) : f.mode === 'grab' ? (t < 0.13 ? 0 : 0.7) : f.mode === 'hold' ? 0.72 + 0.06 * Math.sin(T * 9 + i) : 0.4; h.curl(c); h.rotation.set(-PI / 2 - (i ? -0.12 : 0.16) + j, 0, j + (i ? 0.12 : -0.1)); h.position.set(0, 0, -len - 0.05); });
    const lp = v.set(lerp(f.x, eye.x, 0.35), 1.5, lerp(f.z, eye.z, 0.35)).applyMatrix4(cam.matrixWorldInverse); R.uP0.value.copy(lp); R.uC0.value.setRGB(1.6 * L + 0.4, 1.7 * L + 0.4, 2.1 * L + 0.5); R.uP1.value.set(f.x + 0.4, 2.2, f.z).applyMatrix4(cam.matrixWorldInverse); R.uC1.value.setRGB(1.5, 1.9, 3.0); R.uAmb.value.setRGB(0.07, 0.09, 0.14); R.uRimC.value.setRGB(0.25, 0.35, 0.6);
    if (f.mode === 'tell' || (f.mode === 'grab' && t < 0.2)) for (let i = 0; i < 9; i++) { const k = (T * 1.7 + i * 0.37) % 1, a = f.yaw || 0; puffs.add(f.x - Math.sin(a) * 0.12 + Math.cos(a) * (((i * 0.61) % 1) - 0.5) * 0.8, 1.35 - k * k * 1.3, f.z - Math.cos(a) * 0.12 - Math.sin(a) * (((i * 0.61) % 1) - 0.5) * 0.8, 0.09 + 0.12 * k, 0.75, 0.82, 0.95, 0.5 * (1 - k) * smooth(0, 0.3, t + 0.2)); }
  }

  // ---------------------------------------------------------------- things on the floor
  const DECAL = { vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 };
  const flat = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2);
  const ring = new THREE.Mesh(flat, new THREE.ShaderMaterial({ ...DECAL, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(3.2, 0.7, 0.15) }, uA: { value: 1 } }, fragmentShader: `varying vec2 vU; uniform float uK, uT, uA; uniform vec3 uC; void main(){ float r = length(vU) * 1.12, a = atan(vU.y, vU.x); if (r > 1.12) discard;
    float edge = smoothstep(0.05, 0.0, abs(r - 1.0)), fill = smoothstep(uK + 0.01, uK - 0.12, r) * smoothstep(1.02, 0.98, r) * (0.35 + 0.65 * smoothstep(uK - 0.35, uK, r)), tick = smoothstep(0.35, 0.5, abs(fract(a / 6.2832 * 12.0 + uT * 0.25) - 0.5)) * smoothstep(0.1, 0.06, abs(r - 0.88)); float p = 0.75 + 0.25 * sin(uT * (10.0 + 22.0 * uK)); gl_FragColor = vec4(uC * (edge * 1.1 + fill * (0.18 + 0.5 * uK) + tick * 0.7) * p * uA, 1.0); }` }));
  ring.renderOrder = 4; ring.visible = false; ring.frustumCulled = false; scene.add(ring); const rings = [ring]; const ringN = i => { if (!rings[i]) { const m = new THREE.Mesh(flat, ring.material.clone()); m.renderOrder = 4; m.frustumCulled = false; scene.add(m); rings[i] = m; } return rings[i]; };
  let handM = null; function minuteHand() { // the big one: a brass blade with a hot edge, and its shadow on the boards
    if (handM) return handM; const g = new THREE.Group(), sh = new THREE.Shape(); [[-0.16, -1.1], [0.16, -1.1], [0.2, 0], [0.13, 2], [0.24, 6.4], [0.42, 7.3], [0.1, 8.3], [0, 9.6], [-0.1, 8.3], [-0.42, 7.3], [-0.24, 6.4], [-0.13, 2], [-0.2, 0]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p)); const h = new THREE.Path(); [[0, 6.7], [0.2, 7.3], [0, 7.9], [-0.2, 7.3]].forEach((p, i) => i ? h.lineTo(...p) : h.moveTo(...p)); sh.holes.push(h);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }).rotateX(-PI / 2), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xb8842c, metalness: 0.55, roughness: 0.32, emissive: 0x3a1c06, emissiveIntensity: 1 })); m.position.y = 0.56; m.castShadow = true; g.add(m);
    const glow = new THREE.Mesh(flat, new THREE.ShaderMaterial({ ...DECAL, uniforms: { uT: { value: 0 } }, fragmentShader: 'varying vec2 vU; uniform float uT; void main(){ float x = abs(vU.x), y = -vU.y; float d = smoothstep(1.0, 0.0, x), e = smoothstep(1.0, 0.9, y) * smoothstep(-1.0, -0.9, y); float c = smoothstep(0.42, 0.25, x); gl_FragColor = vec4(mix(vec3(1.0, 0.34, 0.06) * 1.5, vec3(0.0), c), (c * 0.6 + d * d * (0.4 + 0.12 * sin(uT * 9.0)) * (1.0 - c)) * e); }' })); glow.scale.set(0.75, 1, 4.6); glow.position.set(0, 0.02, -5.0); glow.renderOrder = 3; g.add(glow); g.glow = glow; g.blade = m; g.visible = false; scene.add(g); return handM = g;
  }
  const PR = 520; let prints = null, printKey = ''; function footprints() {
    const g = new THREE.PlaneGeometry(0.15, 0.32).rotateX(-PI / 2); const a = new THREE.InstancedBufferAttribute(new Float32Array(PR * 2), 2); g.setAttribute('aT', a);
    const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { uNow: { value: 0 } }, vertexShader: 'attribute vec2 aT; uniform float uNow; varying vec2 vU; varying float vA; void main(){ vU = uv * 2.0 - 1.0; if (aT.y < 0.0) vU.x = -vU.x; float g = uNow - aT.x; vA = smoothstep(40.0, 22.0, g) * smoothstep(-0.1, 0.15, g); vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; vA *= smoothstep(26.0, 12.0, -p.z); }',
      fragmentShader: 'varying vec2 vU; varying float vA; void main(){ vec2 p = vU; p.x -= 0.10 * p.y; float s = length(vec2(p.x / 0.78, (p.y - 0.34) / 0.62)), h = length(vec2(p.x / 0.6, (p.y + 0.62) / 0.36)); float d = min(s, h), i = smoothstep(1.0, 0.82, d), tr = 0.75 + 0.25 * step(0.0, sin(p.y * 26.0)), rim = smoothstep(1.28, 1.02, d) * (1.0 - i); if (i + rim < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.62, 0.72, 0.95), vec3(0.035, 0.05, 0.11) * tr, i / (i + rim + 1e-4)), (i * 0.78 + rim * 0.3) * vA); }' }), PR); m.frustumCulled = false; m.renderOrder = 2; m.count = 0; scene.add(m); return prints = m;
  }
  function stepPrints(s) {
    const tr = s.tracks; if (!tr?.length) { if (prints) prints.visible = false; return; } const m = prints || footprints(), key = tr.length + ':' + tr[0][2] + ':' + tr[tr.length - 1][2]; m.visible = true; m.material.uniforms.uNow.value = s.t; if (key === printKey) return; printKey = key;
    const mx = new THREE.Matrix4(), a = m.geometry.attributes.aT, from = Math.max(0, tr.length - PR / 2); let n = 0; for (let i = from; i < tr.length; i++) { const [x, z, t, , yaw = 0] = tr[i]; for (const k of [-1, 1]) { mx.makeRotationY(yaw - k * 0.1).setPosition(x + Math.cos(yaw) * 0.11 * k - Math.sin(yaw) * 0.24 * k, 0.022, z - Math.sin(yaw) * 0.11 * k - Math.cos(yaw) * 0.24 * k); m.setMatrixAt(n, mx); a.setXY(n, t + (k > 0 ? 0.15 : 0), k); n++; } } m.count = n; m.instanceMatrix.needsUpdate = true; a.needsUpdate = true;
  }
  let waltz = null; function stepWaltz(s, dt, visible) { // the crowd
    const on = visible?.has?.('ballroom') !== false && (s.act === 5 || s.boss?.id === 'latch') && !s.flags?.latch_rest && !s.flags?.waltz_gone && !(s.boss?.id === 'latch' && s.boss.pins >= LATCH.duel); if (!on) { if (waltz) waltz.visible = false; return; }
    if (!waltz) { const at = [], n = [9, 13, 18][q0()], b = ROOMS.ballroom.b, cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2; for (let i = 0; i < n; i++) { const a = i * 2.39996, r = 0.42 + 0.55 * Math.sqrt((i + 0.6) / n); at.push([cx + Math.cos(a) * r * 6.7, cz + Math.sin(a) * r * 7.4]); } waltz = createWaltzers(at); waltz.geometry = simplify(waltz.geometry, [0.085, 0.07, 0.055][q0()]); waltz.frustumCulled = true; scene.add(waltz); }
    waltz.visible = true; waltz.setStopped(waltzHold || s.boss?.stop > 0); waltz.setLookAt({ x: eye.x, y: 0, z: eye.z }); waltz.setLit(LIGHT[s.lights?.ballroom] ?? 0.6); waltz.update(dt);
  }
  // where the cook is about to run: embers creeping along the boards from his feet, as far as he will go
  let track = null; function stepTrack(s) {
    const f = Object.values(s.foes || {}).find(q => q.kind === 'suet' && q.vis && q.len > 0 && (q.tell > 0 || q.mode === 'charge')); if (!f) { if (track) track.visible = false; return; }
    if (!track) { track = new THREE.Mesh(flat, new THREE.ShaderMaterial({ ...DECAL, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uT: { value: 0 }, uL: { value: 1 }, uA: { value: 1 } }, fragmentShader: `varying vec2 vU; uniform float uK, uT, uL, uA; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ float x = abs(vU.x), m = (vU.y * 0.5 + 0.5) * uL, front = uK * uL - 0.25 * h(vec2(floor(vU.x * 14.0), 3.0)); if (m > front) discard; float rag = 0.06 * sin(m * 7.0) + 0.04 * sin(m * 17.0 + 1.0), edge = smoothstep(0.055, 0.0, abs(x - 0.86 - rag)), head = smoothstep(0.45, 0.0, front - m), in_ = step(x, 0.84 + rag); vec2 c = floor(vec2(vU.x * 20.0, m * 23.0)); float e = step(0.93, h(c)) * (0.5 + 0.5 * sin(uT * 9.0 + h(c + 3.0) * 30.0));
      float hatch = smoothstep(0.35, 0.5, abs(fract((m + vU.x * 0.8) * 1.6) - 0.5)); gl_FragColor = vec4(vec3(2.8, 0.62, 0.1) * (edge * 0.55 + in_ * (e * 0.6 + head * 0.3 + hatch * 0.05)) * uA * smoothstep(0.0, 0.5, m), 1.0); }` })); track.renderOrder = 4; track.frustumCulled = false; scene.add(track); }
    const u = track.material.uniforms, k = f.mode === 'charge' ? 1 : f.tell; track.visible = true; const a = f.lyaw ?? f.yaw, L = f.len; track.position.set(f.lx - Math.sin(a) * L / 2, (f.y || 0) + 0.03, f.lz - Math.cos(a) * L / 2); track.rotation.y = a; track.scale.set(SUET.lane + 0.25, 1, L / 2); u.uK.value = Math.min(1, 0.15 + k * 0.95); u.uL.value = L; u.uT.value = T; u.uA.value = f.mode === 'charge' ? clamp(1 - (f.modeT || 0) * 1.6, 0, 1) : 1;
  }
  let slam = null, shock = null;
  let claw = null; function reach(q, s, camera, Y) { // his other hand: huge, brass, and coming down for one of you
    if (!claw) { const h = hand('brass', 1), g = new THREE.Group(); g.add(h); h.rotation.order = 'YXZ'; claw = { g, h, R: ownRig(g) }; g.scale.setScalar(2.1); scene.add(g); }
    const { g, h, R } = claw, t = q.t, D = q.dur || 1.7, left = D - t, hold = t, k = smooth(0, D - 0.65, hold), drop = left < 0.16 ? 1 - left / 0.16 : 0, f = Object.values(s.foes || {}).find(o => o.kind === 'keeper') || { x: 0, z: -22 }, a = Math.atan2(q.x - f.x, q.z - f.z);
    g.visible = true; const y = lerp(lerp(6, 2.5, k), 1.05, drop * drop); g.position.set(q.x - Math.sin(a) * 0.35, Y + y, q.z - Math.cos(a) * 0.35); g.rotation.set(0, a, 0); h.rotation.set(PI + 0.42 - 0.2 * drop, 0, 0.12 * Math.sin(hold * 9)); h.curl(left < 0.1 ? 0.85 : 0.06 + 0.12 * Math.abs(Math.sin(hold * 13)));
    const M = camera.matrixWorldInverse; R.uP0.value.set(q.x, Y + 0.4, q.z + 1).applyMatrix4(M); R.uC0.value.setRGB(9, 5.4, 2.2); R.uP1.value.set(q.x + 2.5, Y + 6, q.z).applyMatrix4(M); R.uC1.value.setRGB(9, 11, 17); R.uAmb.value.setRGB(0.05, 0.05, 0.08); R.uRimC.value.setRGB(0.3, 0.35, 0.6); R.uFar.value = 0;
  }
  function stepBoss(s, dt, camera) {
    stepTrack(s);
    let n = 0; const B = s.boss || {}; const put = (x, y, z, r, k, a, c) => { const m = ringN(n++), u = m.material.uniforms; m.visible = true; m.position.set(x, y + 0.03, z); m.scale.set(r * 1.12, 1, r * 1.12); u.uK.value = k; u.uT.value = T; u.uA.value = a; u.uC.value.setRGB(...c); };
    const Y = ROOMS.tower.y;
    if (claw) claw.g.visible = false; if (B.slam) { const g = B.slam.grab; put(B.slam.x, Y, B.slam.z, g ? KEEPER.reachR : KEEPER.slamR, clamp(B.slam.t / (B.slam.dur || 1.5), 0, 1), 1, g ? [2.6, 1.7, 0.35] : [3.4, 0.7, 0.12]); if (g) reach(B.slam, s, camera, Y); slam = { ...B.slam }; } else if (slam) { if (slam.t > (slam.dur || 1.5) - 0.4 && !slam.grab) shock = { x: slam.x, z: slam.z, t: 0 }; slam = null; }
    if (shock) { shock.t += dt; const k = shock.t / 0.45; if (k >= 1) shock = null; else { put(shock.x, Y, shock.z, 1.7 + 1.5 * k, 1, (1 - k) * 1.3, [3, 1.8, 0.8]); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; puffs.add(shock.x + Math.sin(a) * (1.2 + k * 1.6), Y + 0.15 + k * 0.4, shock.z + Math.cos(a) * (1.2 + k * 1.6), 0.5 + k * 0.7, 0.5, 0.44, 0.4, 0.35 * (1 - k)); } } }
    for (const j of B.jets || []) { const t = j.t; if (t < 1) { put(j.x, Y, j.z, 1.1, t, 0.8, [1.6, 1.8, 2.2]); for (let i = 0; i < 4; i++) { const k = (T * 1.6 + i / 4) % 1; puffs.add(j.x + Math.sin(i * 2.4) * 0.3, Y + k * 0.5, j.z + Math.cos(i * 2.4) * 0.3, 0.16 + k * 0.2, 0.8, 0.84, 0.9, 0.25 * (1 - k) * t); } }
      else { const f = smooth(0, 0.08, t - 1) * smooth(1.2, 0.8, t - 1); for (let i = 0; i < 22; i++) { const k = (T * 2.4 + i / 22) % 1, r = 0.1 + k * 0.85; puffs.add(j.x + Math.sin(i * 2.4 + k * 2) * r * 0.7, Y + 0.1 + k * 3.4, j.z + Math.cos(i * 2.4 + k * 2) * r * 0.7, 0.45 + k * 0.9, 0.86, 0.9, 0.96, 0.42 * (1 - k * k) * f); } } }
    for (let i = n; i < rings.length; i++) rings[i].visible = false;
    const sweep = B.id === 'keeper' && B.hand !== undefined && B.ph !== 2 && B.ph < 4; if (sweep || handM) { const h = minuteHand(); h.visible = sweep; if (sweep) { h.position.set(0, Y, -19); h.rotation.y = B.hand; h.glow.material.uniforms.uT.value = T; h.blade.material.emissiveIntensity = 1 + 0.4 * Math.sin(T * 9); } }
  }

  // ---------------------------------------------------------------- where people look, and how frightened they are
  function interest(e, x, y, z, yaw, pid, s) {
    let best = null, bw = 0.12; const go = (o, w, h) => { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz); if (d < 0.35 || d > 11 || Math.abs((o.y || 0) - y) > 3) return; const a = Math.abs(wrap(Math.atan2(-dx, -dz) - yaw)); if (a > 1.75) return; const q = w / (1 + d * 0.28) * (a > 1.2 ? 0.5 : 1) * (e.lookId === o ? 1.2 : 1); if (q > bw) { bw = q; best = { x: o.x, y: (o.y || 0) + h, z: o.z, o }; } };
    for (const f of Object.values(s.foes || {})) if (f.vis !== 0 && f.vis !== false && f.x !== undefined && !f.only) go(f, STILL.has(f.mode) ? 1.4 : 3, (TALL[f.kind] || 1.8) * 0.8);
    for (const [id, p] of Object.entries(s.players || {})) if (id !== pid && p.st !== 'away' && p.st !== 'hidden') go(p, p.emote ? 2.2 : talk[id] > T ? 1.4 : p.st === 'asleep' ? 0.9 : 0.35, p.st === 'asleep' ? 0.5 : 1.35);
    for (const [id, p] of Object.entries(s.npcs || {})) if (p.x !== undefined && p.on !== pid && id !== e.npc && p.vis !== 0) go(p, talk[id] > T ? 2 : id === 'willow' || id === 'roadie' || id === 'benny' ? 0.8 : 1, (TALL[p.kind || id] || 1.55) * 0.82);
    return best;
  }
  const dread = (x, y, z, s) => { let d = 99; for (const f of Object.values(s.foes || {})) if (f.vis !== 0 && f.vis !== false && f.x !== undefined && HUNT.has(f.mode) && Math.abs((f.y || 0) - y) < 3) d = Math.min(d, Math.hypot(f.x - x, f.z - z)); return d; };
  const roomLit = (id, s, ctx) => opts.lightLevel ? opts.lightLevel(id, s) : LIGHT[ctx?.lightState?.(id) || s.lights?.[id]] ?? 0.62;

  /** one heave: it swells to the pull and lets go. With a swipe to each beat the work comes in jumps, with a plain hold it runs on */
  function heave(e, q) { const of = q.upOf || 3.2, up = q.up || 0; if (up - (e.hv ?? up) > 0.3) e.hvT = T; e.hv = up; const k = T - (e.hvT ?? -9); e.jerk = k < 0.4 ? 1 : (e.jerk || 0) && T - e.hvT < 1.6 ? 1 : 0; return { up: up / of, beat: e.jerk ? (k < 0.38 ? 0.95 : 0) : (up / 0.8) % 1 }; }
  function playerPose(e, id, p, s, dt) { // state + anim -> what the body does
    const moving = e.sp > 0.35; let x; let anim = p.anim || 'idle', torch = p.torch && p.st !== 'scene' ? 1 : 0, emote = null, scared = (e.dread ?? 99) < 7;
    const was = e.stw; if (p.st !== was) { e.stw = p.st; e.stT = T; if (p.st === 'asleep') e.lie = !!s.chase && was !== undefined; else if (p.st !== 'ok') e.lie = false; if (was === 'grabbed' && p.st === 'ok') e.looseT = T; }
    if (p.st === 'grabbed') return { anim: 'grabbed', emote, torch: 0, scared: true, x: { effort: p.grab?.eff || 0, slip: p.grab?.slip || 0 } }; if (p.st === 'ok' && T - (e.looseT ?? -9) < 0.6) return { anim: 'breakfree', emote, torch, scared: true };
    if (p.st === 'ok' && T - (e.ram?.t ?? -9) < 0.6) return { anim: 'ram', emote: null, torch: 0, scared: false };
    if (p.st === 'asleep' && e.lie) { const g = p.upBy && s.players[p.upBy]; e.lieT = T - e.stT; if (g && p.upOf) return { anim: 'hauled', emote, torch: 0, scared: true, x: heave(e, p) }; return { anim: e.lieT < 0.9 ? 'downing' : 'downed', emote, torch: 0, scared: true, x: { near: Object.values(s.players).some(q => q !== p && q.st === 'ok' && Math.hypot(q.x - p.x, q.z - p.z) < 3) ? 1 : 0 } }; }
    if (p.st === 'waking') wakeT[id] = 2.6; else if (wakeT[id] > 0) { wakeT[id] -= dt; if (moving && wakeT[id] < 1.6) wakeT[id] = 0; }
    if (p.st === 'held' || p.st === 'dragged' || p.st === 'thrown') anim = p.st; else if (p.st === 'hidden') { anim = 'hidden'; torch = 0; } else if (p.st === 'waking' || wakeT[id] > 0) { anim = 'wakeGasp'; torch = 0; }
    else if (p.st === 'ok' || p.st === 'scene') {
      const h = p.hold?.id || (typeof p.hold === 'string' ? p.hold : '');
      if (anim === 'idle' || (p.st === 'scene' && !p.anim)) {
        if (p.emote) emote = p.emote; else if (/brace|chase:bar|chase:gate/.test(h)) { anim = 'brace'; torch = 0; } else if (/^core:wake:/.test(h) && live.get('p:' + h.slice(10))?.lie) { anim = 'haul'; torch = 0; x = heave(e, s.players[h.slice(10)] || {}); } else if (/wake:|:pet/.test(h)) { anim = 'pet'; torch = 0; } else if (h) { anim = 'hold'; torch = 0; } else if (p.snag > 0) { anim = 'scared'; torch = 0; } else if (scared && !torch && e.dread < 5) anim = 'scared';
      }
      if (p.carry === 'wren' && ['idle', 'walk', 'run', 'sneak', 'scared'].includes(anim)) { anim = 'carry'; emote = null; torch = 0; } else if (heavyOf(p)) { torch = 0; emote = null; }
    }
    return { anim, emote, torch, scared, x };
  }
  // models that hold a pose for several frames leave the bones alone in between, so an extra turn must not pile up on itself
  const nudge = (b, ax, d) => { const N = b.userData.nudge ||= {}, q = N[ax], r = b.rotation; let val = r[ax]; if (q && val === q.v) val -= q.d; r[ax] = val + d; N[ax] = { v: r[ax], d }; };
  function shiver(e, amt) { const B = e.c.rig?.by; if (!B?.chest || amt <= 0.01) return; const t = T * 38 + e.born * 7; nudge(B.chest, 'z', Math.sin(t) * 0.014 * amt); if (B.head) nudge(B.head, 'z', Math.sin(t * 1.27) * 0.016 * amt); if (B.shL && B.shR) { nudge(B.shL, 'z', -0.05 * amt); nudge(B.shR, 'z', 0.05 * amt); } }
  function cradle(e) { const B = e.c.rig?.by; if (!B?.elR) return; B.shR.rotation.set(0.55, 0.95, 0.12); B.elR.rotation.x = 1.35; B.haR.rotation.x = 0.2; B.shL.rotation.set(0.4, -0.95, -0.12); B.elL.rotation.x = 1.5; B.haL.rotation.x = 0.2; } // an armful of chihuahua

  const extras = () => [waltz, prints, handM, claw?.g, bits.mesh, ...rings];
  // the party in box, round the sundial: one each
  const SUN = ANCHORS.mz_sundial, KIDS = ['milo', 'sage', 'dex', 'ivy'];
  function topiary(s, add) {
    if (!SUN || (s.act !== undefined && s.act !== 4) || Math.hypot(eye.x - SUN.x, eye.z - SUN.z) > 40 || eye.y > 4.5) return;
    Object.values(s.players || {}).forEach((p, i) => { if (i > 3) return; const a = PI * 0.25 + i * PI / 2 + 0.35, x = SUN.x + Math.sin(a) * 3, z = SUN.z + Math.cos(a) * 3; add('t:' + i, 'topiary', { x, y: 0, z, yaw: Math.atan2(x - SUN.x, z - SUN.z), variant: Math.max(0, KIDS.indexOf(p.char)) }, 't', 't' + i, 'maze'); });
  }

  // ---------------------------------------------------------------- the frame
  // nothing in here may stop the game: a problem is reported once and the frame goes on
  const said = new Set(), oops = (k, err) => { if (!said.has(k)) { said.add(k); console.warn('actors:', k, err?.stack?.split('\n').slice(0, 3).join(' ') || err); } }, safe = (k, f) => { try { return f(); } catch (err) { oops(k, err); } };
  const update = (...a) => { safe('update', () => frameOf(...a)); };
  // When nobody is left to wake you, the rules put you back to bed in the same instant as the catch. The picture may not know that yet:
  // while a catch plays you are still where she found you, and the black waits its turn.
  let takeT = 0, spot = null, held = false, stWas = null, flipT = -9, shown = false;
  /** true from the instant you are caught until the catch has finished playing: the hit lands a breath after the rules have moved on */
  function wakeHeld(vw) {
    const s = vw?.state, me = s?.players?.[vw.me]; if (!me || me.st !== 'waking' || !spot || vw.cine) return false; if (scares.busy) return true;
    if (stWas !== 'waking') { const c = s.catches?.[s.catches.length - 1]; return (stWas === 'ok' || stWas === 'hidden') && !!c && s.catches.some(q => q.pid === vw.me && Math.abs((s.t ?? q.t) - q.t) < 2); }
    return !shown && T - flipT < 0.7;
  }
  function hold(vw, s) {
    const id = vw.me, me = s.players?.[id]; if (!me || vw.cine) { spot = null; held = false; stWas = null; return; } const w = wakeHeld(vw), st = me.st; if (scares.busy) shown = true;
    if (st !== stWas) { if (st === 'waking') { flipT = w ? T : -9; shown = scares.busy; } stWas = st; }
    if (st !== 'waking') { if (me.x !== undefined && !scares.busy) spot = { p: me, yaw: vw.input?.yaw ?? me.yaw, pitch: vw.input?.pitch ?? 0, lights: s.lights }; held = false; return; }
    if (w) { held = true; vw.fade = 0; s.players[id] = { ...spot.p, st: 'held' }; s.lights = spot.lights; vw.input = { ...vw.input, yaw: spot.yaw, pitch: spot.pitch }; } else if (held) { held = false; vw.snap = true; }
  }
  function frameOf(vw, dt, camera, visible, ctx) {
    const t0 = now(); view = vw; const s = vw?.state; if (!s) return; dt = Math.min(dt, 0.1); T += dt; frame++;
    hold(vw, s);
    if (vw.cine) { if (!cine) { cine = true; for (const e of live.values()) { e.c.root.visible = false; if (e.c.taken) taken.close(e.c); } for (const m of extras()) if (m) m.visible = false; scares.clear(); } puffs.begin(); if (vw.crowd) { camera.getWorldPosition(eye); safe('prints', () => stepPrints(s)); safe('waltz', () => stepWaltz(s, dt)); } return; } cine = false; // a cutscene brings its own cast, and at most the footprints and the dancers of the real night
    ctx ||= seenCtx; const pid0 = vw.me, me = s.players?.[pid0]; if (visible && !visible.has) visible = new Set(visible);
    camera.updateMatrixWorld(); camera.getWorldPosition(eye); fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); puffs.begin(); if (s.act !== undefined && s.act !== act) { act = s.act; plan(act); }
    if (scares.active?.k === 'tuck' && me?.st === 'ok') scares.cut('tuck');
    takeT = me?.st === 'asleep' && (vw.input?.zoom ?? 9) < 0.7 && !vw.shot && !live.get('p:' + pid0)?.lie && !s.chase && TAKERS.includes(me.by || 'hush') ? takeT + (scares.busy ? 0 : dt) : 0; vw.taking = takeT > 0 && takeT < EYES.dur; if (scares.busy) vw.sleep = 0; /* the blur of sleep comes after the face, never over it */ // first your own hands, then the view from outside
    if (vw.taking) { const K = EYES[me.by || 'hush']; vw.sleep = 0.12 + 0.7 * smooth(EYES.dur - 0.9, EYES.dur, takeT); vw.input = { ...vw.input, back: 0, taking: K.y, yaw: K.spin ? (live.get('p:' + pid0)?.c.taken?.a ?? vw.input.yaw) : vw.input.yaw, pitch: lerp(vw.input.pitch || 0, K.pitch, smooth(0, 1.1, takeT)) }; }
    const list = [], fade = scares.busy ? 0 : vw.playerFade ?? render?.playerFade ?? 1; // a catch looks out of your own eyes
    own = !scares.busy && !vw.shot && !!me && fade < 0.04 && (vw.taking || ['ok', 'waking', 'hidden', undefined].includes(me.st)); if (!own) eyes.reset();
    { const cy = camera.rotation.y, T_ = []; if (me && !scares.busy && !vw.shot && me.st !== 'asleep') for (const f of Object.values(s.foes || {})) if (f.vis !== 0 && f.vis !== false && f.x !== undefined && Math.abs((f.y || 0) - (me.y || 0)) < 3 && (HUNT.has(f.mode) || f.aware > 0.35)) T_.push({ x: f.x, z: f.z, w: f.tgt === pid0 ? 1 : HUNT.has(f.mode) ? 0.75 : 0.45 }); eyes.edge(camera, cy, T_, dt, camera.aspect); }
    for (const e of live.values()) e.seen = 0;
    const add = (key, kind, r, group, id, room) => { const e = get(key, kind, r); if (!e) return; e.seen = 1; e.r = r; e.group = group; e.pid = id; e.room = room; list.push(e); };
    const roomOf = r => r.room ?? roomAt(r.x, (r.y || 0) + 0.3, r.z);
    for (const [id, p] of Object.entries(s.players || {})) if (p.st !== 'away' && p.x !== undefined) add('p:' + id, p.char || 'milo', p, 'p', id, roomOf(p));
    for (const [id, n] of Object.entries(s.npcs || {})) if (n && n.x !== undefined && n.vis !== 0 && n.vis !== false && id !== 'biscuit') add((n.home ? 'f:' : 'n:') + id, n.kind || id, n, n.home ? 'f' : 'n', id, roomOf(n)); // home: a resident at rest (sim/foes/home.js), the same body they had as a foe
    else if (n?.on && s.players?.[n.on]) add('n:' + id, n.kind || id, { ...n, ...pick(s.players[n.on]) }, 'n', id, roomOf(s.players[n.on]));
    for (const [id, f] of Object.entries(s.foes || {})) if (f && f.vis !== 0 && f.vis !== false && f.x !== undefined && f.kind !== 'arms' && (!f.only || f.only.includes(pid0))) add('f:' + id, f.who && f.mode !== 'hoist' ? s.players[f.who]?.char || f.char || 'milo' : f.who ? 'onemore' : f.kind || id, f, 'f', id, roomOf(f)); // seen through, the borrowed face goes first
    topiary(s, add); for (const [id, e] of live) if (!e.seen) gone(id);

    // who can be seen, and how much they deserve
    for (const e of list) { const r = e.r, h = e.c.height || TALL[e.kind] || 1.7, y = r.y || 0; e.d = Math.hypot(r.x - eye.x, y + h * 0.5 - eye.y, r.z - eye.z); sph.center.set(r.x, y + h * 0.5, r.z); sph.radius = h * 0.75 + 0.6 + (e.kind === 'keeper' ? 6 : e.kind === 'arm' ? 2 : 0); e.show = (!visible || !e.room || visible.has(e.room)) && fr.intersectsSphere(sph) && !(e.group === 'p' && e.pid === pid0 && fade < 0.04 && !own); if (e.group === 'p' && r.st === 'hidden' && e.d > 9) e.show = false; }
    const vis = list.filter(e => e.show).sort((a, b) => (a.d - (a.group === 'f' ? 3 : 0)) - (b.d - (b.group === 'f' ? 3 : 0))), Q = q0(); let left = Q === 0 ? 45000 : 80000; if (waltz?.visible) left -= waltz.geometry.index.count / 3 * waltz.count;
    vis.forEach((e, i) => { const big = e.kind === 'keeper' ? 3 : 1, near = [4, 5.5, 7][Q] * big, far = [8, 11, 14][Q] * big; let l = i >= 5 ? 1 : 0; if (e.d > near || i > 2 && e.d > near * 0.75) l = 1; if (e.d > far || i >= 8) l = 2; if (e.lvl === l + 1 && e.d > (l ? far : near) - 0.7) l = e.lvl; e.want = Math.min(2, l); level(e, e.want); });
    if (!opts.noBudget) { let sum = vis.reduce((n, e) => n + tris(e), 0); for (let i = vis.length - 1; i >= 0 && sum > left; i--) { const e = vis[i]; if (e.lvl < 2 && e.lvl >= 0) { sum -= tris(e); level(e, i > 1 ? 2 : 1); sum += tris(e); } } }

    // Wren rides on a back and Roadie in somebody's arms
    for (const e of list) e.ride = (e.kind === 'wren' || e.kind === 'roadie') && e.r.on && live.get('p:' + e.r.on) || null; list.sort((a, b) => (a.ride ? 1 : 0) - (b.ride ? 1 : 0));
    for (const e of list) try { step(e, s, dt, camera, ctx, pid0, fade); } catch (err) { oops(e.kind + ':' + (e.r.mode || e.r.anim || e.r.st), err); e.c.root.position.set(e.r.x, e.r.y || 0, e.r.z); }
    safe('strings', () => stepStrings(s, dt, camera, me, vw)); safe('prints', () => stepPrints(s)); safe('waltz', () => stepWaltz(s, dt, visible)); safe('boss', () => stepBoss(s, dt, camera)); safe('tells', () => stepTells(s, dt, camera)); safe('stacks', () => stacks.step(s, dt, roomLit('cellar', s, ctx), _c.set(TINT[s.lights?.cellar] ?? TINT.dim), camera.position)); safe('mess', () => mess.step(s, dt, roomLit('kitchen', s, ctx), _c.set(TINT[s.lights?.kitchen] ?? TINT.dim)));  safe('blows', () => blows.step(dt, s.foes?.thorne, { camera, own: own ? vw.me : null, players: s.players })); bits.update(dt);
    if (me) scares.setSnag(me.st === 'ok' ? me.snag || 0 : 0, settings()); scares.setMe(me ? { ...me } : null);
    if (lodStep()) { /* one level set a frame */ } else if (dt < 0.04) idle(s); cost += (now() - t0 - cost) * 0.05;
  }
  // The threads: seen only where a torch falls on them. Freed means the promise is let go: they go slack and fall.
  const freed = (s, k) => k === 'hush' ? !!s.flags?.hush_voice : k === 'keeper' ? !!s.flags?.keeper_rest || !!s.flags?.let_go : k === 'pip' ? !!s.flags?.morning : !!s.flags?.[k + '_rest'] || !!s.puz?.case?.[k]?.done;
  function stepStrings(s, dt, camera, me, vw) {
    ts.length = 0; const add = (p, yaw, pitch) => ts.push({ x: p.x + Math.cos(yaw) * 0.2, y: (p.y || 0) + 1.3, z: p.z - Math.sin(yaw) * 0.2, yaw, pitch }); if (me?.torch && me.st === 'ok') add(me, vw.shot ? me.yaw : camera.rotation.y, vw.shot ? me.pitch || 0 : camera.rotation.x);
    for (const id in s.players) { const p = s.players[id]; if (p !== me && p.torch && p.st === 'ok') add(p, p.yaw || 0, p.pitch || 0); } const T_ = renderer?.domElement; strings.begin(dt, ts, T_?.width, T_?.height);
    if (!scares.busy) for (const e of live.values()) if (e.r?.who && e.group === 'f') strings.add(e.c, e.key ||= 'f:' + e.pid, 'player', { up: 6.5, k: e.r.mode === 'hoist' ? 1.5 : 1, floor: e.r.y || 0 }); else if (e.group !== 'p' && HUNG[e.kind] && !e.r?.ghost && !e.r?.fake && (e.show || e.off < 8) && e.d < 40) strings.add(e.c, e.key ||= e.group + ':' + e.pid, e.kind, { loose: freed(s, e.kind), floor: e.r.y || 0, up: e.kind === 'keeper' ? 9 : 6.5 });
    safe('pull', () => stepPull(s, dt, camera, me, vw)); strings.end();
  }
  // The end of every boss (sim/foes/pull.js): one string to each of them, from his hands and head up into the dark and down again into theirs.
  let tugOf = null, pa = new THREE.Vector3(), pb = new THREE.Vector3();
  function stepPull(s, dt, camera, me, vw) {
    const P = s.boss?.pull; if (P) { tugOf ||= {}; if (tugOf.id !== s.boss.id || P.t < tugOf.t - 1) { tugOf = { id: s.boss.id, n: P.n, down: Array(P.n).fill(null), q: Array(P.n).fill(0), h: [], at: T }; } tugOf.t = P.t; tugOf.live = T; } const G = tugOf; if (!G) return; if (T - G.live > 9) { tugOf = null; return; }
    const e = [...live.values()].find(q => q.group === 'f' && q.kind === G.id && !q.r?.ghost && !q.r?.fake); if (!e || scares.busy) return; const J = HUNG[e.kind] || ['head'], y0 = e.r.y || 0, big = e.kind === 'keeper', come = P ? smooth(-0.6, 0.7, P.t) : 1;
    for (let i = 0; i < G.n; i++) {
      const by = e.c.rig?.by, b = by?.[J[i % J.length]] || by?.head; if (!b) continue; b.getWorldPosition(pa); if (P) G.q[i] += ((P.q[i] || 0) - G.q[i]) * Math.min(1, dt * 8);
      if (P && P.q[i] >= 1 && G.down[i] === null) G.down[i] = T; const fell = G.down[i] === null ? -1 : T - G.down[i], a = (i / G.n) * Math.PI * 2 + 0.6, R = big ? 4.2 : 1.25;
      // where the other end is: in somebody's hands, or hanging where anybody can take it
      const who = P && Object.entries(P.who || {}).find(([, j]) => j === i)?.[0], w = who && live.get('p:' + who), heave = who ? 0.5 + 0.5 * Math.sin((P.t + i * 0.4) * 7) : 0; pb.set(e.r.x + Math.sin(a) * R, y0 + 1.45 - 0.5 * G.q[i], e.r.z + Math.cos(a) * R);
      if (who === vw.me && own) { pb.set(0.03, -0.17 - 0.1 * heave, -0.5); camera.localToWorld(pb); } else if (w?.show) { const B = w.c.rig?.by; if (B?.haR && B.haL) { B.haR.getWorldPosition(pb); B.haL.getWorldPosition(hv); pb.lerp(hv, 0.5); } }
      const H = G.h[i] ||= pb.clone(); if (fell < 0) H.lerp(pb, Math.min(1, dt * (who === vw.me && own ? 60 : 9))); const top = (big ? 9 : 5.2) + 2.5 * (1 - come), glow = (who ? 1 : 0.62 + 0.18 * Math.sin(T * 2.2 + i * 2)) * come;
      const tx = pa.x + (H.x - pa.x) * 0.4, tz = pa.z + (H.z - pa.z) * 0.4, o = { glow, seed: (i * 0.37 + 0.11) % 1, floor: y0, fell }; strings.line(pa.x, pa.y, pa.z, tx, y0 + top, tz, o); strings.line(H.x, H.y, H.z, tx, y0 + top, tz, { ...o, seed: (i * 0.53 + 0.4) % 1 }); if (fell < 0) strings.line(H.x, Math.max(y0 + 0.02, H.y - 0.35 - 0.9 * G.q[i]), H.z, H.x, H.y, H.z, { ...o, glow: glow * 0.8 }); // what they have pulled in hangs from their hands
    }
  }
  /** he hangs by what is left of them: every heave lifts an arm, and with each one that comes down he sinks a little */
  function strung(e, c) {
    const G = tugOf, P = view?.state?.boss?.pull, B = c.rig?.by; if (!G || !P || !B || G.id !== e.kind || e.r.ghost || e.r.fake) return; const up = smooth(-0.4, 0.8, P.t), left = P.q.filter(v => v < 1).length / P.n, on = Object.keys(P.who || {}).length;
    const j = on ? Math.sin(P.t * 7) * 0.09 + Math.sin(P.t * 31) * 0.02 : 0, k = up * left; if (B.shL && B.shR && e.kind !== 'keeper') { nudge(B.shL, 'z', -(0.75 * k + j)); nudge(B.shR, 'z', 0.75 * k - j); } if (B.head) { nudge(B.head, 'z', 0.16 * k + j); nudge(B.head, 'x', 0.42 * up * (1 - left)); }
  }
  const pick = p => ({ x: p.x, y: p.y, z: p.z, yaw: p.face ?? p.yaw });

  // What the house sends is right but abrupt: full speed from one tick to the next, a corner in one turn of the head. Everything that is not a player eases into it.
  const HARD = new Set(['cleaver', 'topiary', 'arm', 'arms', 'beast']), chase1 = (g, k, to, dt, w) => { const x = g[k] - to, tmp = (g['v' + k] + w * x) * dt, q = Math.exp(-w * dt); g['v' + k] = (g['v' + k] - w * tmp) * q; g[k] = to + (x + tmp) * q; };
  function eased(e, dt) {
    const r = e.r; if (e.group === 'p' || r.on || HARD.has(e.kind)) { e.ez = null; return r; } let g = e.ez; const yaw = r.yaw || 0, y = r.y || 0;
    if (!g || !e.show || Math.hypot(r.x - g.x, y - g.y, r.z - g.z) > 2.5) g = e.ez = { x: r.x, y, z: r.z, a: yaw, vx: 0, vy: 0, vz: 0, va: 0 };
    else { chase1(g, 'x', r.x, dt, 24); chase1(g, 'y', y, dt, 24); chase1(g, 'z', r.z, dt, 24); const to = g.a + Math.atan2(Math.sin(yaw - g.a), Math.cos(yaw - g.a)); chase1(g, 'a', to, dt, 14); }
    return Object.assign(Object.create(null), r, { x: g.x, y: g.y, z: g.z, yaw: r.yaw === undefined ? undefined : g.a });
  }
  function step(e, s, dt, camera, ctx, pid0, fade) {
    const r = eased(e, dt), c = e.c, mine = e.group === 'p' && e.pid === pid0; e.off = e.show ? 0 : e.off + dt; c.root.visible = e.show;
    // speed from what we actually see move
    if (e.px !== null && dt > 0) { const v1 = Math.min(9, Math.hypot(r.x - e.px, r.z - e.pz) / dt); e.sp += ((v1 > 8.5 ? 0 : v1) - e.sp) * Math.min(1, dt * 9); } e.px = r.x; e.pz = r.z;
    if (r.mode !== e.mode) { e.mode = r.mode; e.mt = r.modeT < 0.5 ? r.modeT : 0; } else e.mt = (e.mt || 0) + dt;
    if (!e.show) { if (e.kind === 'topiary') { const p = nearest(s, r)?.p; e.grow = s.flags?.topiary || 0; c.update(0.03, { x: r.x, y: 0, z: r.z, yaw: r.yaw, grow: e.grow, look: p ? { x: p.x, y: (p.y || 0) + 1.35, z: p.z } : null, seen: false, lit: e.lit }); } if (c.taken && e.off > 1) { /* keep the look, skip the work */ } return; }
    const want = roomLit(e.room, s, ctx) * (r.lit ?? 1) * (ctx?.sight ? Math.max(e.group === 'p' ? ctx.sight.friend(r.x, (r.y || 0) + 1.2, r.z) : 0.1, ctx.sight.at(r.x, (r.y || 0) + 1.2, r.z, e.room)) : 1); e.lit += (want - e.lit) * Math.min(1, dt * 4); e.tint.lerp(_c.set(TINT[ctx?.lightState?.(e.room) || s.lights?.[e.room]] ?? 0xffffff), Math.min(1, dt * 4));
    e.acc = (e.acc || 0) + dt; if (e.lvl === 2 && !mine && e.group === 'p' && (frame + (e.born * 60 | 0)) % (e.d > 18 ? 3 : 2)) { c.root.position.set(r.x, r.y || 0, r.z); return; } const d = Math.min(0.1, e.acc); e.acc = 0; if (e.off === 0 && e.hid) c.placed = false; e.hid = 0;

    if (e.kind === 'cleaver') { c.root.position.set(r.x, r.y || 0, r.z); c.root.rotation.y = (r.yaw || 0) + PI / 2; c.u.uLit.value = e.lit; if (r.mode === 'stuck') c.spin.rotation.set(0, 0, -2.3 + 0.12 * Math.sin(e.mt * 60) * Math.exp(-e.mt * 7)); else c.spin.rotation.z = -T * 19; return; }
    if (e.kind === 'topiary') { c.update(d, { x: r.x, y: 0, z: r.z, yaw: r.yaw, grow: e.grow ??= s.flags?.topiary || 0, look: null, seen: true, lit: e.lit, tint: e.tint }); return; }
    if (c.briar) { poseBriar(e, r, d, camera); return; }
    const y = r.y || 0, ram = e.ram && r.st === 'ok' && T - e.ram.t < 0.6, yaw = ram ? Math.atan2(r.x - e.ram.x, r.z - e.ram.z) /* squarely into it */ : r.face ?? r.yaw ?? 0, tint = e.tint, base = { x: r.x, y, z: r.z, yaw, lit: Math.max(e.lit, mine && !view.shot ? 0.45 : 0 /* the one you play is never a black shape in front of you */, marks[e.pid]?.lit || 0, r.st === 'grabbed' ? 0.95 : r.st === 'ok' && T - (e.looseT ?? -9) < 1.1 ? 0.95 * smooth(1.1, 0.6, T - e.looseT) : ram ? 0.8 : r.mode === 'hold' ? 0.8 : r.mode === 'reel' ? 0.65 : r.st === 'asleep' && e.lie || s.chase && r.hold?.id?.startsWith?.('core:wake:') ? 0.7 : 0 /* the grab is always seen */, 1.15 * (e.tell || 0), s.boss?.pull && s.boss.id === e.kind ? 0.85 * smooth(-1, 0.6, s.boss.pull.t) : 0), tint, speed: e.sp };

    if (e.kind === 'onemore') { more(e, r, s, d, base); return; }
    if (r.who) { mimic(e, r, s, d, base); return; }
    if (e.group === 'p' || human.has(e.kind)) { // people
      if ((e.lookT -= d) < 0) { e.lookT = 0.22 + Math.random() * 0.12; e.npc = e.group === 'n' ? e.pid : null; const L = interest(e, r.x, y, r.z, yaw, e.group === 'p' ? e.pid : null, s); e.goal = L; e.lookId = L?.o; e.dread = dread(r.x, y, r.z, s); }
      if (e.goal) { const o = e.goal.o, gx = o?.x ?? e.goal.x, gz = o?.z ?? e.goal.z; e.look ||= { x: gx, y: e.goal.y, z: gz }; const k = Math.min(1, d * 7); e.look.x += (gx - e.look.x) * k; e.look.y += (e.goal.y - e.look.y) * k; e.look.z += (gz - e.look.z) * k; } else e.look = null;
      const hat = r.wear || null; if (e.group === 'p' && !mine && !!r.noshadow !== !!e.dark) { e.dark = !!r.noshadow; e.lvl = -1; level(e, e.want ?? 0); } if (hat !== e.hat) { e.hat = hat; c.setHat?.(hat); } const says = talk[e.pid] > T ? 0.35 + 0.55 * Math.abs(Math.sin(T * 13 + e.born) * Math.sin(T * 7.3)) : r.talk || 0; e.dread ??= 99;
      if (e.group === 'p') {
        if (mine) { fadeMe(e, own ? 1 : fade); if (own) { c.yaw = base.yaw = camera.rotation.y; for (const m of c.meshes) m.castShadow = false; } }
        if (r.st !== 'asleep' && r.st !== 'ok') e.lie = false; const q = playerPose(e, e.pid, r, s, d); if (r.st === 'asleep' && !e.lie) { taken.step(c, r.by || 'hush', d, mine && own ? { ...base, own: 1 } : base); if (mine && own) eyes.pose(c, camera, dt, { anim: 'taken_' + (r.by || 'hush'), torch: false, fear: 0.5, speed: 0, by: r.by || 'hush', t: takeT }); return; }
        const big = heavyOf(r); if (e.big && !big && s.puz?.powers?.heavy?.[e.big]?.s === 'air') { c.heave?.(); e.threw = T; } e.big = big; if (e.little && !r.small && s.puz?.powers?.small?.[e.little]?.s === 'air') { c.heave?.(); e.threw = T; } e.little = r.small; c.update(d, { ...base, heavy: big ? 1 : 0, anim: q.anim, emote: q.emote, torch: q.torch, scared: q.scared, talk: says, pitch: mine && own ? 0 : r.pitch || 0, look: mine && own ? null : q.torch && !(e.dread < 9) ? null : e.look, speed: r.speed ?? e.sp, ...q.x });
        if (mine && own) { if (c.taken) taken.after(c, d, base); eyes.pose(c, camera, dt, { anim: big ? 'heavy' : T - (e.threw ?? -9) < 0.5 ? 'heave' : r.carry === 'roadie' ? 'carry' : q.anim === 'idle' && r.sneak ? 'sneak' : q.anim, torch: q.torch, small: !!r.small, fear: Math.max(clamp(1.25 - e.dread / 9, 0, 1), eyes.amount * 0.8), speed: e.sp, down: 0.5 * Math.min(1, (render?.seat || 0) * 5) + (big ? view.heldLow || 0 : 0) }); return; }
        if (r.small && c.rig?.by.haL) { const w = (c.rig.by.fiL || c.rig.by.haL).getWorldPosition(new THREE.Vector3()); (view.palms ||= {})[e.pid] = { x: w.x, y: w.y, z: w.z }; } // where the small thing in their hand is
        if (r.carry === 'roadie' || Object.values(s.npcs || {}).some(n => n.on === e.pid && (n.kind || '') === 'roadie')) { cradle(e); e.arms = 1; } if (q.torch && c.anchors.torch) { const w = c.anchors.torch.getWorldPosition(new THREE.Vector3()); (view.tips ||= {})[e.pid] = { x: w.x, y: w.y, z: w.z, at: frame }; } else if (view.tips) delete view.tips[e.pid]; // where the light really leaves their hand
        if (q.scared && q.anim !== 'run') shiver(e, clamp(1.4 - e.dread / 6, 0, 1)); if (c.taken) taken.after(c, d, base); return;
      }
      if (e.ride) { const R = e.ride, p = R.r; c.update(d, { ...base, x: p.x, y: p.y, z: p.z, yaw: R.c.yaw ?? (p.face ?? p.yaw), anim: 'carried', speed: R.sp, scared: true, talk: says, look: e.look }); c.phase = R.c.phase; return; }
      const m = MODE.human[r.mode] || r.anim || r.mode || 'idle', walk = e.sp > 0.3 && !['carried', 'asleep', 'held'].includes(m); c.update(d, { ...base, anim: walk ? (e.sp > 3.4 ? 'run' : 'walk') : m === 'walk' || m === 'run' ? 'idle' : m, talk: says, look: r.look || e.look, scared: e.dread < 7, torch: r.torch }); return;
    }
    const M = MODE[e.kind] || {}, mk = marks[e.pid] || {}; let mode = M[r.mode] || r.mode, look = null;
    if (e.kind === 'host') { const n = nearest(s, r); c.update(d, { ...only(r), ...base, yaw: r.yaw ?? 0, mode: r.mode, look: r.look || (n && n.d < 9 ? { x: n.p.x, y: (n.p.y || 0) + 1.5, z: n.p.z } : null), talk: talk[e.pid] > T || talk.voice > T ? 0.35 + 0.55 * Math.abs(Math.sin(T * 11) * Math.sin(T * 6.1)) : 0, calm: view.reduceFlash }); return; } // the ghost by the lamp turns by himself, slowly
    if (e.group === 'n') { // pets
      if (e.ride && e.kind === 'roadie') { const a = e.ride.c.anchors?.chest, P = e.ride; if (a && P.show) { a.getWorldPosition(v); const w = P.c.yaw; c.update(d, { ...base, x: v.x - Math.sin(w) * 0.2, y: v.y - 0.02, z: v.z - Math.cos(w) * 0.2, yaw: w, mode: 'carried', fear: r.shiver || 0, speed: 0 }); if (P.pid === pid0 && fade < 0.5) c.root.visible = false; } else c.root.visible = false; if (r.shiver > 0.3) jitter(c, r.shiver); return; }
      if ((mode === 'idle' || mode === 'sit' || !mode) && e.sp > 0.5) mode = e.sp > 2 ? 'run' : 'walk'; const n = nearest(s, r); if (r.look) look = r.look; else if (r.look === undefined && n && n.d < 5) look = { x: n.p.x, y: (n.p.y || 0) + 1.3, z: n.p.z }; // look: null = minds its own business
      c.update(d, { ...base, ...only(r), mode, anim: mode, look, key: r.mode === 'keyrun', holding: r.mode === 'keyrun', petted: r.mode === 'pet' || r.mode === 'purr' || r.mode === 'stroke', fear: r.shiver || 0 }); if (e.kind === 'roadie' && r.shiver > 0.3) jitter(c, r.shiver); return;
    }
    // foes
    const prey = r.tgt && s.players?.[r.tgt]; if (prey) look = { x: prey.x, y: (prey.y || 0) + (prey.st === 'asleep' ? 0.4 : 1.35), z: prey.z }; else if (mode !== 'rest' && mode !== 'sit') { const n = nearest(s, r); if (n && n.d < 4 && e.kind !== 'beast') look = { x: n.p.x, y: (n.p.y || 0) + 1.35, z: n.p.z }; }
    if (mk.look !== undefined && mk.look !== null) look = mk.look ? { x: eye.x, y: eye.y, z: eye.z } : null; if (mk.face !== e.mface) { e.mface = mk.face; c.setFace?.(mk.face || null); }
    if (r.anim && e.sp < 0.4 && ['walk', 'chase', 'idle', 'track', 'patrol'].includes(mode)) mode = M[r.anim] || r.anim; // a one-off gesture, only while standing
    const pe = r.mode === 'hold' && r.tgt && live.get('p:' + r.tgt), pa_ = pe ? pe.c.anchors : null; let held; if (pa_?.shoulderL) { const g = s.players[r.tgt]?.grab || {}; held = e.held ||= { L: new THREE.Vector3(), R: new THREE.Vector3() }; pa_.shoulderL.getWorldPosition(held.L); pa_.shoulderR.getWorldPosition(held.R); held.e = lerp(held.e || 0, g.eff || 0, Math.min(1, d * 8)); held.slip = lerp(held.slip || 0, g.slip || 0, Math.min(1, d * 7)); held.n = g.n; held.left = g.left; }
    const dd = mk.freeze ? 0 : d; mk.pose?.(c, 0); c.update(dd, { ...only(r), ...base, yaw: r.yaw ?? 0, mode, anim: mode, look, modeT: e.mt, tgt: r.tgt, held }); c.root.position.set(r.x, y, r.z); stand(e, r, d); open(e); e.tilt = (e.tilt || 0) + ((r.mode === 'fly' ? -0.75 : 0) - (e.tilt || 0)) * Math.min(1, d * 7); if (e.kind === 'hush') { c.root.rotation.order = 'YXZ'; c.root.rotation.x = e.tilt; } if (e.kind === 'face') { e.flat = (e.flat || 0) + ((r.flat ? 1 : 0) - (e.flat || 0)) * Math.min(1, d * (r.flat ? 9 : 4)); c.root.rotation.order = 'YXZ'; c.root.rotation.x = 1.5 * e.flat; c.root.position.y += 0.14 * e.flat; } /* pushed over (hit.js) */ mk.pose?.(c, 1); if (mk.hide) c.root.visible = false;
    if (e.kind === 'keeper' && s.npcs?.roadie?.mode === 'bite') e.bt ??= T; const g = s.npcs?.roadie || r, gt = e.bt === undefined ? 9 : T - e.bt; if (BOSS.has(e.kind)) strung(e, c); if (gt >= 0 && gt < 1.1 && BOSS.has(e.kind) && Math.hypot(r.x - g.x, r.z - g.z) < 14) flinch(c, r, g, smooth(0, 0.12, gt) * smooth(1.1, 0.45, gt)); // bitten, by a chihuahua
    if (r.ghost) ghostly(c, 0xffc070, smooth(0, 0.8, e.mt) * (r.mode === 'rest' ? 1 : smooth(7, 6, T - e.born)));
  }
  // Without a torch everything in the house is a thin blue line, a cupboard and a cook alike. What hunts you keeps a cold edge of its own, strongest
  // near you, gone by nine metres. Not the sheeted figure and not the guests: those are meant to pass for furniture. The false dancers
  // have it too, or it would tell you which one is Latch.
  const PLAIN = new Set(['sheet', 'coat', 'topiary']);
  // The Keeper is as big as the room. Whatever of him is between you and the camera is cut away, as in a drawing of a machine.
  function open(e) { const p = view?.state?.players?.[view.me], gone = !p || view.shot || scares.busy; e.gap = (e.gap || 0) + ((e.mode === 'hold' || e.mode === 'reel' && e.mt < 0.7 ? 0.95 : 0) - (e.gap || 0)) * 0.35; /* the picture swings round whoever has you: it never goes through a sleeve */ const off = gone ? 0 : Math.max(0.5, Math.hypot(p.x - eye.x, (p.y || 0) + 1.2 - eye.y, p.z - eye.z) - 0.35), swing = gone ? 0 : e.mode === 'hold' && p.st === 'grabbed' ? smooth(0.3, 0.16, e.mt) : e.mode === 'reel' && p.st === 'ok' && T - p.freeT < 0.6 ? smooth(0, 0.08, e.mt) * smooth(0.55, 0.4, e.mt) : 0, want = gone ? 0 : e.kind === 'keeper' ? off : e.gap < 0.05 ? 0 : lerp(e.gap, Math.max(e.gap, off), swing); for (const m of e.c.materials) if (m.userData.u) m.userData.u.uNear.value = want; }
  function stand(e, r, d) { if (PLAIN.has(e.kind)) return; const fine = q0() || e.kind === 'hush', want = r.ghost ? 0 : (fine ? smooth(9, 4, e.d) : smooth(18, 9, e.d)) /* the plainest picture has no light in the air to stand against, so everybody but her starts further off and never quite goes */ * (1 - clamp(e.lit, 0, 1) * (fine ? 1 : 0.4)) * (e.kind === 'hush' ? 0.45 : 1); e.stand = (e.stand || 0) + (want - (e.stand || 0)) * Math.min(1, d * 4); for (const m of e.c.materials) { const u = m.userData.u; if (u?.uStand) u.uStand.value = e.stand; } }
  // ABOUT TO STRIKE. The house is dark and the hands are low, so the warning is in the head: the fire behind the cook's grate, the lamps on the coat
  // stand, the clock in the Keeper's face, the gardener's lantern. It swells while he winds up and is brightest just before. When it goes out, move.
  const TELL = { nettle: [0xc9dcff, 0.85, r => r.mode === 'inspect' ? 0 : (r.crack || 0) * 1.1, 0.5], // hers is not a strike coming: it is how far her face has come open, and there is something pale behind it
    suet: [0xff6a1c, 1.5, (r) => r.tell || 0], latch: [0xffb45a, 1.25, (r, s) => r.mode === 'bow' && s.boss?.id === 'latch' && !(s.boss.shy > 0) && !s.boss.nice ? (r.modeT || 0) / LATCH.tell : 0],
    keeper: [0xffd27a, 3.4, (r, s) => s.boss?.id === 'keeper' && s.boss.slam && s.boss.slam.t > 0 ? s.boss.slam.t / s.boss.slam.dur : 0, 0.5], thorne: [0xffdf9a, 1.5, (r, s) => r.mode === 'lunge' ? (r.modeT || 0) / (s.chase ? THORNE.reachT : THORNE.mazeT) : 0] }, flares = {}, hv = new THREE.Vector3();
  function stepTells(s, dt, camera) {
    for (const k in flares) flares[k].on = 0;
    for (const e of live.values()) { const T1 = TELL[e.kind], r = s.foes?.[e.id] || s.foes?.[e.pid]; if (!T1 || !r || r.ghost) continue; const want = clamp(T1[2](r, s), 0, 1); e.tell = want > (e.tell || 0) ? e.tell + (want - e.tell) * Math.min(1, dt * 20) || want : (e.tell || 0) * Math.exp(-dt * 16);
      if (e.tell < 0.02 || !e.show) { if (e.tell < 0.02) e.tell = 0; continue; } const h = flares[e.id] ||= (() => { const m = halo(T1[0], 1, 0); scene.add(m); return { m }; })(); h.on = 1; const q = e.tell; e.c.headWorld(hv); const D = hv.distanceTo(camera.position) || 1; hv.lerp(camera.position, Math.min(0.5, 0.45 * T1[1] / 1.5 / D)); // in front of the face, not inside it
      h.m.position.copy(hv); h.m.scale.setScalar(T1[1] * (0.35 + 0.65 * q) * (view?.reduceFlash ? 1 : 0.96 + 0.04 * Math.sin(T * 38))); h.m.material.opacity = (0.15 + 0.75 * q) * (T1[3] || 1); }
    for (const k in flares) flares[k].m.visible = !!flares[k].on;
  }
  // The Understudy: your friend's own puppet, but somebody else is moving it. No torch, a head that is a little late.
  function blinker(e, r) { const B = e.c.rig?.by?.ftR; if (!B) return; let g = e.c.red; if (!g) { g = e.c.red = halo(0xff2a1c, 0.3, 0); g.position.set(0.01, -0.04, 0.12); B.add(g); } const h = T % 1.15; g.visible = true; g.material.opacity = h < 0.13 || h > 0.26 && h < 0.36 ? 0.8 : 0; } // it cannot leave that at home
  function mimic(e, r, s, d, base) {
    const c = e.c, up = r.mode === 'hoist' ? smooth(0.12, 1.45, e.mt) : 0, walk = r.mode === 'walk' && e.sp > 0.2;
    const n = nearest(s, r); c.update(d, { ...base, yaw: r.yaw ?? 0, anim: walk ? 'walk' : r.mode === 'beckon' ? 'idle' : 'idle', emote: r.mode === 'beckon' && !up ? 'wave' : null, torch: 0, speed: walk ? 1.6 : 0, scared: false, talk: talk[r.who] > T ? 0.5 : 0, look: n && !up ? { x: n.p.x, y: (n.p.y || 0) + 1.35, z: n.p.z } : null });
    const B = c.rig?.by; if (B?.head) { blinker(e, r); nudge(B.head, 'z', up ? 0.5 * up : 0.17); if (B.shL && B.shR) { nudge(B.shL, 'z', -0.16 - 1.5 * smooth(0, 0.25, up)); nudge(B.shR, 'z', 0.16 + 1.5 * smooth(0, 0.25, up)); } if (up) nudge(B.head, 'x', -0.7 * smooth(0, 0.2, up)); }
    c.root.position.set(r.x, base.y + up * up * 7 + (up ? 0.05 * Math.sin(e.mt * 40) * (1 - up) : 0), r.z);
  }
  // One More: walking about with its hands over its eyes, or to the wall, counting. heel: nothing of it but the red light in one shoe.
  const COUNT = { count: 'count', peek: 'peek', look: 'peek', seat: 'sit', bed: 'count', up: 'count', hoist: 'count', heel: 'idle' };
  function more(e, r, s, d, base) {
    const c = e.c, go = e.sp > 0.25, up = r.mode === 'up' || r.mode === 'hoist' ? smooth(0.42, 1.5, e.mt) : 0, anim = r.mode === 'seat' ? (r.cover ? 'sitcount' : 'sit') : COUNT[r.mode] ? (go && r.mode === 'peek' ? 'peek' : r.mode === 'peek' || r.mode === 'look' ? 'count' : COUNT[r.mode]) : r.mode === 'follow' || r.mode === 'stand' ? (go ? 'walk' : 'idle') : r.anim || r.mode || 'idle';
    const n = nearest(s, r), look = r.mode === 'follow' && n && n.d < 6 ? { x: n.p.x, y: (n.p.y || 0) + 1.35, z: n.p.z } : null; c.update(d, { ...base, yaw: r.yaw ?? 0, anim, look, cheat: r.mode === 'look' ? 1 : 0, speed: go ? Math.max(0.8, e.sp) : 0, strings: r.strings || 0 });
    const heel = r.mode === 'heel'; if (heel || e.heel) { e.heel = heel; for (const m of c.meshes) m.material.visible = !heel; /* the bones hang from the body, so only its paint goes */ } if (up) { const B = c.rig?.by; if (B?.head) nudge(B.head, 'x', -0.5 * up); }
    const flat = r.mode === 'bed' ? 0.67 : 0; c.root.rotation.order = 'YXZ'; c.root.rotation.x = flat ? PI / 2 - 0.07 : 0; c.root.position.set(r.x - Math.sin(r.yaw || 0) * flat, base.y + (flat ? -0.08 : 0) + up * up * 7 + (up ? 0.04 * Math.sin(e.mt * 40) * (1 - up) : 0), r.z - Math.cos(r.yaw || 0) * flat); stand(e, r, d); // on its back in the bed, its feet where ry points
  }
  const BOSS = new Set(['keeper', 'latch', 'nettle', 'thorne', 'suet']);
  function flinch(c, r, g, k) { const a = Math.atan2(r.x - g.x, r.z - g.z), h = c.height || 2; c.root.position.x += Math.sin(a) * 0.17 * h * k; c.root.position.z += Math.cos(a) * 0.17 * h * k; const B = c.rig?.by; if (!B) return; for (const [n, x] of [['spine', 0.2], ['chest', 0.22], ['neck', 0.2], ['head', 0.25]]) if (B[n]) nudge(B[n], 'x', x * k); for (const [n, z] of [['shL', -0.7], ['shR', 0.7]]) if (B[n]) nudge(B[n], 'z', z * k); }
  const _c = new THREE.Color(), SKIP = new Set(['x', 'y', 'z', 'yaw', 'mode', 'anim', 'look', 'lit', 'tint', 'speed', 'kind', 'tgt']);
  const only = r => { const o = {}; for (const k in r) if (k[0] !== '_' && !SKIP.has(k)) o[k] = r[k]; return o; };
  const nearest = (s, r) => { let b = null, d = 1e9; for (const p of Object.values(s.players || {})) if (p.st !== 'away' && Math.abs((p.y || 0) - (r.y || 0)) < 3) { const q = Math.hypot(p.x - r.x, p.z - r.z); if (q < d) { d = q; b = p; } } return b && { p: b, d }; };
  const jitter = (c, a) => { c.root.position.x += Math.sin(T * 71) * 0.004 * a; c.root.position.z += Math.sin(T * 83) * 0.004 * a; };
  function fadeMe(e, f) { // your own body melts away as the camera comes in to your eyes
    if (!e.mine) { e.mine = 1; for (const m of e.c.materials) if (!m.transparent) { m.userData.solid = 1; m.transparent = true; m.forceSinglePass = true; m.needsUpdate = true; } }
    for (const m of e.c.materials) { const u = m.userData.u; if (u && m.userData.solid) u.uFade.value = f; } for (const m of e.c.meshes) if (m.userData.shadow) m.castShadow = f > 0.5 && !e.r.noshadow;
  }

  // ---------------------------------------------------------------- building things before they are needed
  const rt = renderer ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : null, wc = new THREE.PerspectiveCamera(60, 1, 0.05, 6);
  function upload(obj) { // draw it once where nobody looks, with the real lights, so its shaders and buffers are ready
    if (!renderer) return; const p = obj.position.clone(), vis = obj.visible, par = obj.parent; obj.position.set(0, -400, 0); obj.visible = true; scene.add(obj); wc.position.set(0, -399, 4); wc.updateMatrixWorld(); const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; const fc = []; obj.traverse(o => { if (o.isMesh) { fc.push([o, o.frustumCulled]); o.frustumCulled = false; } }); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.render(scene, wc); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au; for (const [o, f] of fc) o.frustumCulled = f; obj.position.copy(p); obj.visible = vis; if (par) par.add(obj); else obj.removeFromParent();
  }
  /** let the phone build an object's shaders on its own threads, so drawing it never has to wait. Phones without that simply carry on. */
  async function compile(...objs) {
    if (!renderer?.compileAsync) return; const old = renderer.getRenderTarget(), all = []; renderer.setRenderTarget(rt);
    try { for (const o of objs) all.push(renderer.compileAsync(o, wc, scene)); } finally { renderer.setRenderTarget(old); }
    await Promise.race([Promise.all(all), new Promise(r => setTimeout(r, 6000))]);
  }
  const job = (kind, variant = 0) => async () => { const key = kind + ':' + variant; if (bad.has(kind) || pool.get(key)?.length || [...live.values()].some(e => e.c.poolKey === key)) return; let c; try { c = make(kind, { variant }); } catch { bad.add(kind); return; } await compile(c.root); upload(c.root); for (const m of c.meshes) if (!m.geometry.userData.ranges && (m.geometry.index?.count || 0) >= 2400) levels(m.userData.full ||= m.geometry, c.height || 1.6); c.dispose(); };
  function plan(a) { const L = [...(NEXT[clamp(a, 0, 7)] || []), ...(NEXT[clamp(a + 1, 0, 7)] || [])]; warmQ = [...new Set(L)].map(k => job(k)); if (a >= 0) warmQ.push(...Array.from({ length: 7 }, () => () => { scares.warm(); })); }
  function idle(s) { if (s.chase && s.chase.ph !== 'armed' || T - warmAt < 0.6 || !warmQ.length) return; warmAt = T; Promise.resolve(warmQ.shift()()).catch(e => console.warn('actors: warm', e.message)); }
  /** for the loading screen: everything the first act can throw, a slice at a time */
  const HEROES = ['heroHush', 'heroGear', 'heroSuet', 'heroNettle', 'heroKeeper', 'heroLatch', 'heroThorne', 'heroLocker'];
  async function prewarm({ kinds = [...HUMANS.slice(0, 4), 'hush', 'arm', 'willow', 'roadie'], heroes = true, onProgress } = {}) {
    { const o = { small: render?.quality < 2 || render?.light > 0, none: render?.light > 2 }; await Promise.all([loadKids(o), loadHush(o), loadSuet(o), loadNettle(o), loadPip(o)]); } // the sculpted four, or the ones drawn in code if the files do not come
    const jobs = [...kinds.map(k => job(k)), ...(heroes ? [...HEROES.map(k => async () => { const h = scares.stage.hero(k), L = [h.group, ...h.extra]; await compile(...L); for (const x of L) upload(x); scares.stage.off(); }), async () => { while (scares.warm()); const L = [scares.stage.root, scares.stage.veil]; await compile(...L); for (const x of L) upload(x); scares.stage.off(); }] : []), () => { while (lodStep()); }];
    for (let i = 0; i < jobs.length; i++) { try { await jobs[i](); } catch (e) { console.warn('actors: prewarm', e.message); } onProgress?.((i + 1) / jobs.length); await new Promise(r => setTimeout(r, 0)); }
  }

  // ---------------------------------------------------------------- scares
  const settings = () => ({ gentle: view?.gentle, reduceFlash: view?.reduceFlash, reduceMotion: view?.reduceMotion });
  const scares = createScares(scene, { onSfx: opts.onSfx, ctx: { renderer, puffs, bits, quality: q0, flash: () => render?.flash?.(), film: () => view?.state && (view.state.step === 'a6_film' ? view.state.puz?.film : { run: 0, p: 1 }), waltz: on => { waltzHold = on; }, foes: kind => Object.values(view?.state?.foes || {}).filter(f => f.kind === kind && f.vis !== 0 && f.x !== undefined), foe: id => { const f = view?.state?.foes?.[id]; return f && f.vis !== 0 ? f : null; }, mark: (id, k, val) => { (marks[id] ||= {})[k] = val; }, make,
    party: () => Object.values(view?.state?.players || {}).filter(p => p.st !== 'away').length, mates: () => Object.entries(view?.state?.players || {}).filter(([id, p]) => id !== view.me && p.st !== 'away').map(([, p]) => p), door: id => render?.mansion?.doors?.[id], lean: id => shared.uRoomB.value[render?.mansion?.index?.[id]]?.toArray() } });
  const shoot = (camera, dt) => { let on = false; try { on = scares.camera(camera, Math.min(dt, 0.1)); } catch (err) { oops('scare', err); safe('scare', () => scares.clear(camera)); } puffs.end(); return on; };
  render?.onFrame?.((vw, dt, c) => { seenCtx = c; if (auto) shoot(c.camera, dt); }); // works by itself; steps back as soon as somebody calls scareCamera
  // Which of the four Hush catches it was is worked out from state.catches alone: her nth catch of a player always plays the same way,
  // so every phone, and the replay in act 6, agrees. Remembered per record, because the list forgets its oldest after sixty.
  const turns = new Map(), nth = {}; let lastC = null; const cKey = c => `${c.pid}|${c.t}|${Math.round(c.x * 10)}|${Math.round(c.z * 10)}`;
  const learn = L => { const z = L?.[L.length - 1]; if (!z || cKey(z) === lastC) return; lastC = cKey(z); for (const c of L) if (c.by === 'hush' && !turns.has(cKey(c))) turns.set(cKey(c), hushTurn(c.pid, nth[c.pid] = (nth[c.pid] ?? -1) + 1)); };
  function catchTurn(o) { // the event may beat the record here, or the record the event
    const s = view?.state, pid = o.to || view?.me; if (!s?.catches || !pid) return undefined; learn(s.catches);
    const c = s.catches.filter(c => c.pid === pid && c.by === 'hush').pop(); return c && (s.t ?? 0) - c.t < 4 && Math.hypot(c.x - (o.x ?? c.x), c.z - (o.z ?? c.z)) < 0.3 ? turns.get(cKey(c)) : hushTurn(pid, (nth[pid] ?? -1) + 1);
  }
  const api = {
    update, scares,
    /** k is any name in scares.kinds. Fields of the scare event can be passed straight in. */
    playScare(k, o = {}) { if (o.to && view?.me && o.to !== view.me) return false; if (k === 'snag' && typeof o.k !== 'number' && view) return true; if (k === 'catch_hush' && o.v === undefined && o.seed === undefined) { const v = catchTurn(o); if (v !== undefined) o = { ...o, v }; } return safe('playScare ' + k, () => scares.play(k, { ...settings(), ...o })) ?? false; },
    /** LAST thing to touch the camera. True while a scare has it. */
    scareCamera(camera, dt) { auto = false; return shoot(camera, dt); },
    get blackout() { return scares.blackout; }, get busy() { return scares.busy || held; }, wakeHeld, isSoft: k => SOFT.has(k), ownsSound: k => scares.ownsSound(k),
    /** one old catch from outside, by time alone: record is an entry of state.catches, t in seconds (about 4.2 long). False once it is over. */
    replayCatch(record, o = {}) { const p = view?.state?.players?.[record.pid]; if (view?.state) learn(view.state.catches); return scares.replay.frame(record, { v: record.v ?? turns.get(cKey(record)) ?? 0, kind: p?.char, variant: p?.variant, wear: p?.wear, ...o }); },
    event(e) { if (e?.t === 'say') { const who = e.who || e.pid; if (who) talk[who] = T + (e.dur || 2.4); }
      else if (e?.t === 'fx' || e?.t === 'hit') { const p = e.pid && view?.state?.players?.[e.pid], b = e.t === 'hit' && live.get('p:' + e.pid); if (b && e.k === 'shove') b.ram = { t: T, x: e.x, z: e.z }; else if (b && e.k !== 'bow') { b.threw = T; b.c.heave?.(); } safe('blow', () => blows.event(e, p && { x: p.x - Math.sin((p.yaw || 0) - 0.5) * 0.4, y: (p.y || 0) + 1.35, z: p.z - Math.cos((p.yaw || 0) - 0.5) * 0.4 })); } },
    prewarm, get ready() { return (api._ready ||= prewarm({ heroes: !render?.light })); }, hazards: () => [],
    /** the live body for a player, npc or foe: 'p:<pid>', 'n:<id>', 'f:<id>' */
    body: id => live.get(id)?.c || null,
    stats() { let draws = 0, n = 0, full = 0; const t = o => { o.traverseVisible(m => { if (m.isMesh || m.isSprite || m.isPoints) { draws++; const g = m.geometry, k = m.isPoints || !g ? 0 : (g.index ? Math.min(g.index.count, g.drawRange.count) : g.attributes.position.count) / 3; n += k * (m.isInstancedMesh ? m.count : 1); } }); }; for (const e of live.values()) if (e.c.root.visible) { t(e.c.root); if (e.lvl <= 0) full++; if (e.c.taken?.partner) t(e.c.taken.partner.root); } for (const m of [puffs.points, ...extras()]) if (m?.visible) t(m); return { actors: live.size, shown: [...live.values()].filter(e => e.show).length, full, draws, triangles: Math.round(n), ms: +cost.toFixed(2), createMs: { ...born }, pooled: [...pool.values()].reduce((a, b) => a + b.length, 0) }; },
    clear() { for (const id of [...live.keys()]) gone(id); for (const k in flares) { flares[k].m.removeFromParent(); flares[k].m.material.dispose(); delete flares[k]; } scares.clear(); bits.clear(); blows.clear(); mess.clear(); stacks.clear(); for (const m of extras()) if (m) m.visible = false; strings.clear(); tugOf = null; puffs.begin(); puffs.end(); for (const o of [marks, talk, wakeT]) for (const k in o) delete o[k]; act = -1; view = null; waltzHold = false; turns.clear(); lastC = null; for (const k in nth) delete nth[k]; },
    dispose() { auto = false; api.clear(); for (const f of pool.values()) for (const c of f) c.kill(); pool.clear(); scares.dispose(); puffs.dispose(); bits.dispose(); blows.dispose(); mess.dispose(); stacks.dispose(); eyes.dispose(); strings.dispose(); rt?.dispose(); for (const m of extras()) if (m) scene.remove(m); },
  };
  return api;
}

/* THE HOOK
     actors = createActors(render.scene, { quality: render.quality, render, onSfx: k => audio.sfx(k) });   await actors.ready;   // builds and uploads act 1 in slices
     each frame:  actors.update(view, dt, render.camera, render.visibleRooms);  render.update(view, dt);
   With `render` given, the camera part of the scares registers itself through render.onFrame (after the camera rig, before the picture is drawn), so there is nothing else to call.
   Without it, call actors.scareCamera(camera, dt) as the LAST thing that touches the camera.
   Useful: view.fade = Math.max(view.fade, actors.blackout) keeps a catch black until the wake scene. Skip render.playScare(k) and the buzz when actors.isSoft(k): the quiet ones must not shake.
   Options: quality, render (gives renderer, playerFade, flash, live quality) or renderer, lightLevel(roomId, state) -> 0..1.2, onSfx(k, opts). */
