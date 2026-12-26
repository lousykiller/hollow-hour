// What a blow looks like. The sim sends { t: 'fx', k, x, y, z, what } when something heavy lands and { t: 'hit', k, pid, x, y, z, T } when somebody hits back
// (sim/foes/hit.js). Bits fly, dust and light puff, and a snowball crosses the gap. Nothing here is needed to play: it only shows what the sound already says.
import { THREE } from './kit.js';
import { flight } from '../../shared/powers.js';
import { Builder, loft, blob, bodyMaterial, cached } from '../characters/core.js';

const BOTTLE = ['#4d8060', '#2f5a41', '#e8dcb8'], CHINA = ['#e9e4d6', '#cfd8e6', '#6f8fbf', '#d8c9a4'], GLASS = ['#fff3c4', '#f3c25a', '#cfe4f2'], EMBER = ['#ffb347', '#ff6a2a', '#ffd98a'], TIN = ['#8f959c', '#5d636b', '#c9b48a'], WOOD = ['#5a3d26', '#7b5535', '#3a281a'], ICE = ['#dcecf7', '#a9c8de', '#f4fbff'], BRASS = ['#b98a3c', '#8a6428', '#e3bd6a'], STAR = ['#ffd45e', '#fff0b0', '#f3a93a'];
const DUST = [0.55, 0.5, 0.44], SNOW = [0.92, 0.95, 1], FROST = [0.75, 0.86, 0.95], SMOKE = [0.3, 0.28, 0.27], WARM = [1, 0.72, 0.34];
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// the pan: head up, handle in your fist, flat side away from you
const IRON = { color: '#3b3d44', tile: 'brushed', metal: 0.7, rough: 0.5 }, WORN = { ...IRON, color: '#565a63' };
const panGeo = () => cached('blows:pan', () => { const b = new Builder([['pan', null, 0, 0, 0]]), up = { p: [0, 0.42, 0], r: [-Math.PI / 2, 0, 0] };
  b.add(loft([{ y: -0.012, rx: 0.002 }, { y: -0.012, rx: 0.125 }, { y: 0.0, rx: 0.14 }, { y: 0.045, rx: 0.17 }, { y: 0.05, rx: 0.164 }, { y: 0.008, rx: 0.132 }, { y: 0.004, rx: 0.002 }], { seg: 24 }), { ...IRON, ...up }); b.add(loft([{ y: 0, rx: 0.019 }, { y: 0.12, rx: 0.015 }, { y: 0.27, rx: 0.02 }], { seg: 10 }), WORN); b.add(blob(0.024, 0.02, 0.014, { w: 9, h: 7 }), { ...WORN, p: [0, -0.005, 0] }); return b.build(); });
const SWING = 0.5, LAND = 0.32; // seconds, and how far into it the pan meets the cook

export function createBlows({ puffs, bits, scene }) {
  let pan = null, swing = null; const F = new THREE.Vector3(), E = new THREE.Euler(), Q = new THREE.Quaternion();
  const L = [], balls = []; // L: puffs that grow and fade; balls: snow in the air
  const cloud = (o, n, col, r, size, life, up = 0.5, a = 0.5) => { for (let i = 0; i < n && L.length < 120; i++) { const g = i * 2.399, k = 0.4 + 0.6 * ((i * 0.618) % 1); L.push({ x: o.x + Math.sin(g) * r * 0.25, y: o.y + ((i * 0.37) % 1) * 0.3, z: o.z + Math.cos(g) * r * 0.25, vx: Math.sin(g) * r * k * 1.6, vy: up * k, vz: Math.cos(g) * r * k * 1.6, s: size * k, col, a, t: 0, life: life * (0.7 + 0.5 * k) }); } };
  const fly = (o, n, colors, size, speed, up, more) => bits.burst({ x: o.x, y: o.y, z: o.z, n, r: 0.35, h: 0.5, colors, size, speed, up, floor: o.floor, ...more });
  const DRAW = {
    crash(e) { const o = { x: e.x, y: e.y, z: e.z, floor: e.y - 1 };
      if (e.what === 'dresser') { fly(o, 46, CHINA, 0.085, 3.2, 3.4, { h: 1.2, life: 2.2 }); fly(o, 12, WOOD, 0.1, 2.4, 2.4); cloud(o, 9, DUST, 1.1, 0.8, 0.9); }
      else if (e.what === 'stove') { fly(o, 34, EMBER, 0.04, 2.8, 4.2, { lit: 2.4, g: 5, life: 1.9 }); fly(o, 10, TIN, 0.09, 2.6, 3); cloud(o, 12, SMOKE, 0.9, 0.9, 1.5, 1.3, 0.6); cloud(o, 4, WARM, 0.5, 0.8, 0.35, 0.8, 0.7); }
      else if (e.what === 'cold') { fly(o, 26, ICE, 0.07, 3, 3, { life: 2 }); fly(o, 8, WOOD, 0.11, 2.6, 2.6); cloud(o, 14, FROST, 1.5, 1, 1.7, 0.35, 0.55); }
      else { fly(o, 14, TIN, 0.08, 2.4, 2.8); cloud(o, 7, DUST, 0.9, 0.6, 0.8); } },
    clutter(e) { const o = { x: e.x, y: e.y, z: e.z, floor: e.y - 0.4 }; if (e.what === 'pans') fly(o, 6, TIN, 0.05, 2, 2.2); else fly(o, 26, e.what === 'jars' ? CHINA : BOTTLE, 0.05, 2.2, 2.4, { life: 2 }); cloud(o, 5, DUST, 0.8, 0.45, 0.7, 0.3); }, // a stack in the cellar
    lens_burst(e) { const o = { x: e.x, y: e.y, z: e.z, floor: e.y - 1.8 }; fly(o, 34, GLASS, 0.055, 3, 2.6, { lit: 1.8, life: 1.8 }); cloud(o, 6, WARM, 0.7, 0.9, 0.4, 0.4, 0.8); },
    slam_ring(e) { const o = { x: e.x, y: e.y + 0.1, z: e.z, floor: e.y }; fly(o, 22, WOOD, 0.09, 3.2, 3.6); cloud(o, 16, DUST, 2, 0.8, 0.9, 0.3); },
    cleaver_stick(e) { fly({ ...e, floor: e.y - 1.5 }, 10, WOOD, 0.045, 1.6, 1.6, { r: 0.05, h: 0.1 }); },
    burst_floor(e) { const o = { x: e.x, y: e.y + 0.15, z: e.z, floor: e.y }; fly(o, 24, WOOD, 0.1, 2.2, 4.6); cloud(o, 9, DUST, 0.9, 0.7, 1); },
  };
  const HIT = {
    bonk(e) { swing = { pid: e.pid, t: 0, e }; },
    bonked(e) { const o = { x: e.x, y: e.y + 2.45, z: e.z, floor: e.y }; fly(o, 13, STAR, 0.075, 1.9, 2.6, { lit: 1.9, g: 4, r: 0.3, h: 0.2, life: 1.5 }); fly(o, 6, TIN, 0.05, 2.2, 2); cloud(o, 5, DUST, 0.6, 0.45, 0.5, 0.4); },
    spin(e) { const o = { x: e.x, y: e.y + 0.1, z: e.z, floor: e.y }; cloud(o, 11, DUST, 0.9, 0.45, 0.9, 0.25); fly({ ...o, y: e.y + 1.3 }, 5, BRASS, 0.03, 1.3, 1.5); },
    bow(e) { cloud({ x: e.x, y: e.y + 0.08, z: e.z }, 7, [0.2, 0.2, 0.28], 0.8, 0.5, 0.8, 0.15); },
    kick(e) { const o = { x: e.x, y: e.y + 0.5, z: e.z, floor: e.y }; fly(o, 20, BRASS, 0.06, 2.8, 3.2, { lit: 1.4 }); cloud(o, 7, DUST, 0.9, 0.5, 0.6); },
    push(e) { const o = { x: e.x, y: e.y + 0.7, z: e.z, floor: e.y }; fly(o, 14, BRASS, 0.05, 1.8, 2.4); cloud({ ...o, y: e.y + 0.1 }, 9, DUST, 1, 0.55, 0.8); },
    snow(e, from) { if (e.miss) { const f = e.miss, [x, y, z] = flight(f, f.T); balls.push({ f, a: from, b: { x, y, z }, floor: y - 0.1, T: f.T, t: 0 }); return; } balls.push({ a: from, b: { x: e.x, y: e.y + 2.1, z: e.z }, floor: e.y, T: e.T || 0.4, t: 0 }); },
  };
  return {
    /** from: where a throw leaves the hand */
    event(e, from) { if (e.t === 'fx') DRAW[e.k]?.(e); else if (e.t === 'hit') HIT[e.k]?.(e, from || e); },
    /** target: where the gardener's lamp is now, so the ball follows him */
    step(dt, target, { camera, own, players } = {}) {
      if (swing && (swing.t += dt) > SWING) { swing = null; if (pan) pan.visible = false; }
      if (swing && scene) { if (!pan) { pan = new THREE.Mesh(panGeo(), bodyMaterial({ side: THREE.DoubleSide })); pan.frustumCulled = false; pan.name = 'blows:pan'; scene.add(pan); }
        const k = swing.t / SWING, d = k < LAND ? (k / LAND) ** 2 : 1 - 0.35 * ((k - LAND) / (1 - LAND)), p = players?.[swing.pid]; pan.visible = !!p; if (k >= LAND && swing.e) { HIT.bonked(swing.e); swing.e = null; } // down hard, then a small shiver back
        if (own === swing.pid && camera) { pan.position.copy(F.set(-0.46 + 0.28 * d, -0.1 - 0.13 * d, -0.5 - 0.1 * d).applyQuaternion(camera.quaternion)).add(camera.position); pan.quaternion.copy(camera.quaternion).multiply(Q.setFromEuler(E.set(0.55 - 1.35 * d, -0.2, 0.75 - 0.95 * d + (k > LAND ? 0.05 * Math.sin(swing.t * 90) * (1 - k) : 0)))); }
        else if (p) { const y = p.face ?? p.yaw ?? 0; pan.position.set(p.x - Math.sin(y + 0.5) * 0.42, (p.y || 0) + 1.35 - 0.25 * d, p.z - Math.cos(y + 0.5) * 0.42); pan.quaternion.setFromEuler(E.set(0.6 - 1.6 * d, y, 0, 'YXZ')); E.order = 'XYZ'; } }
      for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.t += dt; if (target && !b.f) { b.b.x = target.x; b.b.z = target.z; } const k = clamp01(b.t / b.T), q = b.f && flight(b.f, b.t), x = q ? q[0] : b.a.x + (b.b.x - b.a.x) * k, z = q ? q[2] : b.a.z + (b.b.z - b.a.z) * k, y = q ? q[1] : b.a.y + (b.b.y - b.a.y) * k + 0.45 * Math.sin(k * Math.PI);
        if (k < 1) { puffs.add(x, y, z, 0.24, ...SNOW, 1); for (let j = 1; j < 4; j++) puffs.add(x - (b.b.x - b.a.x) * 0.03 * j, y, z - (b.b.z - b.a.z) * 0.03 * j, 0.15 - j * 0.03, ...SNOW, 0.5); }
        else { balls.splice(i, 1); const o = { x, y: b.b.y, z, floor: b.floor }; bits.burst({ ...o, n: 22, r: 0.2, h: 0.3, colors: ICE, size: 0.05, speed: 2.2, up: 1.8, life: 1.3 }); cloud(o, 11, SNOW, 0.8, 0.6, 0.8, 0.2, 0.75); } }
      for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; const k = p.t / p.life; if (k >= 1) { L.splice(i, 1); continue; } const d = Math.exp(-3 * dt); p.vx *= d; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; puffs.add(p.x, p.y, p.z, p.s * (0.45 + 0.75 * Math.sqrt(k)), p.col[0], p.col[1], p.col[2], p.a * (1 - k) * Math.min(1, p.t * 14)); }
    },
    clear() { L.length = balls.length = 0; swing = null; if (pan) pan.visible = false; }, dispose() { if (pan) scene.remove(pan); }, get count() { return L.length + balls.length; },
  };
}
