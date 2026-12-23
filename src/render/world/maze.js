// The Maze shell: trodden snow, the moon, ground mist, and what stands beyond the hedges. The hedges themselves are props (grounds_maze.js), so they can breathe.
import { SPOTS } from './props/grounds_giants.js';
import * as THREE from 'three';
import { MOON, WARM } from './fixtures.js';
import { MAZE } from '../../shared/mapdata.js';
import { TAU, clamp, mix, lump, crookPine } from './props/grounds_kit.js';
import { shared } from './materials.js';
import { bend } from '../style.js';

/** Distance to the nearest hedge line. */
export const hedgeDist = (x, z) => { let d = 99; for (const [a, b, c, e] of MAZE.hedges) d = Math.min(d, Math.hypot(x - clamp(x, a, c), z - clamp(z, b, e))); return d; };

/** Mist that lies along the paths. Three sheets that follow the eye. */
function mist(C) {
  const g = new THREE.BufferGeometry(), q = [], ix = []; [0.07, 0.15, 0.25].forEach((y, k) => { const s = k * 4; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q.push(a * 15, y, b * 15); ix.push(s, s + 2, s + 1, s, s + 3, s + 2); }); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: shared.uTime, uGust: shared.uGust, uC: { value: new THREE.Color(0.13, 0.19, 0.34) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vW; void main(){ vec3 p = position; p.xz += cameraPosition.xz; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: `uniform float uTime; uniform float uGust; uniform vec3 uC; varying vec3 vW; void main(){ if (vW.x < -34.0 || vW.x > 5.0 || vW.z > -34.0 || vW.z < -73.0) discard; float d = distance(vW.xz, cameraPosition.xz); vec2 p = vW.xz * 0.55 + vec2(uTime * 0.09, uTime * 0.05) * (1.0 + vW.y);
      float n = sin(p.x * 1.7 + sin(p.y * 1.3 + uTime * 0.13) * 1.6) * sin(p.y * 1.9 - sin(p.x * 1.1) * 1.4) * 0.5 + 0.5; n = n * n * (0.6 + 0.4 * sin(p.x * 4.1 + p.y * 3.3)); float a = n * (0.7 - vW.y * 1.9) * smoothstep(15.0, 8.0, d) * smoothstep(0.7, 2.4, d); if (a < 0.01) discard; gl_FragColor = vec4(uC, a * 0.6); }` }));
  m.frustumCulled = false; m.renderOrder = 5; C.animate(m, () => {});
}

export function buildMaze(C, r) {
  const B = C.B, [X0, Z0, X1, Z1] = r.b, door = -14.5;
  for (const [a, b, c, d] of MAZE.hedges) C.solid(a - 0.34, 0, b - 0.34, c + 0.34, 2.7, d + 0.34);
  // snow: trodden and blue along the paths, banked against the roots
  B.surf('snow', (u, v) => { const x = mix(X0 - 9, X1 + 9, u), z = mix(Z1, Z0 - 9, v), out = x < X0 || x > X1 || z < Z0; return [x, out ? 0.12 + 0.3 * lump(x * 0.4, 0, z * 0.4) : 0.13 * clamp(1 - (hedgeDist(x, z) - 0.3) / 0.55) + 0.025 * lump(x * 1.7, 0, z * 1.7) - 0.01, z]; }, 66, 56, { color: p => { const d = hedgeDist(p[0], p[2]), t = clamp((d - 0.5) / 0.7), k = 0.86 * mix(0.95, 0.6 + 0.3 * lump(p[0] * 2.3, 0, p[2] * 2.3), t); return [k * mix(1, 0.86, t), k * mix(1, 0.92, t), k]; } });
  // beyond: hooked pines on three sides
  for (let i = 0; i < 34; i++) { const s = i / 34 * (39 * 3 + 30), side = s < 45 ? 0 : s < 96 ? 1 : 2, d = 5 + (i * 7 % 5) * 1.5; const x = side === 0 ? X0 - d : side === 2 ? X1 + d : mix(X0 - 4, X1 + 4, (s - 45) / 51), z = side === 1 ? Z0 - d : side === 0 ? mix(Z1 - 4, Z0 - 4, s / 45) : mix(Z0 - 4, Z1 - 4, (s - 96) / 51); if (SPOTS.some(([, nx, nz, gx, gz]) => { const u = (x - gx) * nx + (z - gz) * nz; return u > 0 && Math.abs((x - gx) * nz - (z - gz) * nx) < 4.6; })) continue; /* the giants stand here, clear against the sky */ crookPine(B, x, 0, z, 8 + (i * 5 % 7) * 1.1, i + 90, 0.85, 1); }
  // south: the back of the house over the hedge, its lit windows, the clock looking down into the maze
  const dark = [0.34, 0.33, 0.44], slab = (x0, x1, y0, y1, z, mat = 'brick', c = dark) => B.surf(mat, (u, v) => [mix(x1, x0, u), mix(y0, y1, v), z], 3, 2, { color: c }); slab(-26, 25, 1.5, 11.5, -17); slab(-7, 7, 11.5, 16.5, -20.5); for (const s of [-1, 1]) B.surf('brick', (u, v) => [s * 7, mix(1.5, 16.5, v), s > 0 ? mix(-17, -20.5, u) : mix(-20.5, -17, u)], 1, 1, { color: dark });
  B.surf('roof', (u, v) => { const x = mix(27, -27, u); return [x, 11.3 + v * 3.2 + 0.25 * Math.sin(x * 0.7) * (1 - v), -16.6 - 0.5 + v * 4]; }, 16, 1, { color: [0.42, 0.47, 0.62] }); for (let i = 0; i < 6; i++) { const x = -22 + i * 8.6, h = 2 + (i * 3 % 4) * 0.5; if (Math.abs(x) > 7) B.box('brick', x - 0.6, 11.4, -15.6, x + 0.6 + 0.1 * (i % 2), 14 + h, -14.6, { color: dark }); }
  for (let i = 0; i < 16; i++) { const x = -24 + i * 3.15, y = i % 2 ? 7.4 : 7.7, lit = i === 4 || i === 11, c = lit ? [1.7, 0.9, 0.3] : [0.03, 0.05, 0.11]; if (x > -24 && x < -8 && i % 2) continue; B.surf('glowA', (u, v) => { const w = 0.55 * (v > 0.75 ? Math.sqrt(1 - ((v - 0.75) / 0.25) ** 2 * 0.95) : 1); return [x - (u - 0.5) * 2 * w, y + v * 2.1, -17.06]; }, 2, 6, { color: c }); for (const q of [-0.18, 0.18]) B.tube('iron', [[x + q, y, -17.1, 0.03], [x + q, y + 2.05, -17.1, 0.03]], 3); if (lit) C.halo(x, y + 1, -17.4, 3, 'base', 0.35); }
  B.surf('roof', (u, v) => { const a = u * TAU + Math.PI / 4, q = 7.6 * (1 - v) ** 0.8 * (1 - 0.12 * Math.sin(v * 6)); return [Math.sin(a) * q * 1.05 + v * v * 1.2, 16.3 + v * 11, -15 + Math.cos(a) * q * 0.8]; }, 8, 6, { color: [0.45, 0.48, 0.62] }); const [bx, by, bz] = bend([0, 14.1, -20.7], [0, 0.14]); C.dial(bx, 14.1 + by, -21.05 + bz, 1.9, [0, 0, -1], { glow: 1 }); C.halo(bx, 14.1 + by, -21.6 + bz, 5, 'always', 0.06); /* dials do not lean with the house, so lean it by hand */ B.tube('stone', Array.from({ length: 25 }, (_, i) => [Math.sin(i / 24 * TAU) * 2, 14.1 + Math.cos(i / 24 * TAU) * 2, -20.7, 0.17]), 5, { color: dark });
  // the glasshouse end wall, seen from outside only: a fan of iron over dim green glass
  const gx = -16.25, hw = 6.55, gy = x => 3.3 + 4.3 * Math.sqrt(Math.max(0, 1 - Math.abs((x - gx) / hw) ** 2.1)), gz = -33.99; for (let i = 0; i < 14; i++) { const a = mix(gx + hw, gx - hw, i / 14), b = mix(gx + hw, gx - hw, (i + 1) / 14); B.surf('glowA', (u, v) => { const x = mix(a, b, u); return [x, mix(3.05, gy(x), v), gz]; }, 1, 3, { color: p => { const k = (0.25 + 0.8 * lump(p[0] * 2, p[1] * 2, 3)) * (0.6 + 0.5 * ((i * 5) % 7) / 6), w = Math.exp(-((p[0] + 11.8) ** 2) / 7 - ((p[1] - 3) ** 2) / 3); return [0.018 * k + 0.32 * w, 0.032 * k + 0.17 * w, 0.06 * k + 0.05 * w]; } }); }
  const iron = { color: [0.4, 0.5, 0.55] }; for (let i = 1; i < 11; i++) { const a = -Math.PI / 2 + Math.PI * i / 11, x = gx + Math.sin(a) * hw; B.tube('iron', [[gx + Math.sin(a) * 0.9, 3.35 + Math.cos(a) * 0.6, gz - 0.04, 0.035], [x, gy(x), gz - 0.04, 0.03]], 4, iron); } for (const q of [0.35, 0.68]) B.tube('iron', Array.from({ length: 17 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / 16; return [gx + Math.sin(a) * hw * q, 3.35 + Math.cos(a) * 4.2 * q, gz - 0.04, 0.03]; }), 4, iron); B.tube('iron', Array.from({ length: 21 }, (_, i) => { const x = mix(gx - hw, gx + hw, i / 20); return [x, gy(x), gz - 0.05, 0.08]; }), 5, iron); B.tube('iron', [[gx - hw, 3.3, gz - 0.05, 0.05], [gx + hw, 3.3, gz - 0.05, 0.05]], 5, iron); B.surf('snow', (u, v) => { const x = mix(gx + 3.6, gx - 3.6, u); return [x, gy(x) - 0.06 + v * 0.22, gz - 0.12 + v * 0.3]; }, 12, 2);
  // the garden gate: two iron thorns that lean together over the door
  for (const s of [-1, 1]) { B.tube('iron', Array.from({ length: 12 }, (_, i) => { const t = i / 11; return [door + s * (1.3 + 0.12 * Math.sin(t * 6) - 1.25 * Math.max(0, t - 0.55) ** 1.4 * 2.1), t * 4.5, -34.5, 0.075 * (1.1 - t)]; }), 6, iron); for (let i = 1; i < 9; i++) { const t = i / 10, x = door + s * (1.3 + 0.12 * Math.sin(t * 6)); B.tube('iron', [[x, t * 4, -34.5, 0.03], [x + s * 0.12 * (i % 2 ? 1 : -0.7), t * 4 + 0.12, -34.6, 0.002]], 4, iron); } B.surf('stone', (u, v) => [door + s * (s > 0 ? mix(1.55, 1.03, u) : mix(1.03, 1.55, u)), v * 3.05, -34.17], 1, 3, { color: dark }); } B.surf('stone', (u, v) => [door + mix(1.55, -1.55, u), mix(2.93, 3.35, v), -34.18], 3, 1, { color: dark });
  C.halo(door, 3.62, -34.62, 1.9, 'base', 0.55); C.flame(door, 3.6, -34.6, 0.16); B.lathe('glowB', door, 3.42, -34.6, [[0.06, 0], [0.11, 0.3]], 6, { color: [1.9, 1.05, 0.4] }); B.lathe('brass', door, 3.72, -34.6, [[0.17, 0], [0.05, 0.1], [0, 0.24]], 6); C.lamp(door, 3.3, -35, WARM, 2.6, 9, 0, { flick: true });
  // moon, and pools of blue so that no path is quite black
  C.lamp(0, 0, 0, MOON, 0.72, 0, 0, { sun: [-0.42, 0.72, -0.55] }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) C.lamp(-29.2 + i * 9.8, 5.2, -68 + j * 9.6, [0.3, 0.46, 0.95], 3.6, 11, 0); C.cold('maze'); mist(C);
}
