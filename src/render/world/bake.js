// Per-vertex light baking: static lamps, ray-tested shadows, ambient occlusion, one cheap bounce,
// plus a 3D probe grid so props, characters and doors are lit the same way.
import * as THREE from 'three';
import { shared } from './materials.js';

export const LAMPS = []; // filled from buildMansion: {room,x,y,z,c:[r,g,b],i,r,ch:0 candle/moon|1 electric, dir?, sun?, window?, flick?}
const T = 0.15;
// per-room ambient: [candle/moon, electric, dawn]
const AMB = { def: [[0.085, 0.105, 0.185], [0.05, 0.036, 0.024], [0.54, 0.50, 0.52]] };
const HALL = [[0.125, 0.16, 0.275], [0.05, 0.036, 0.024], [0.54, 0.50, 0.52]];
const AMBS = { den: [[0.045, 0.05, 0.085], [0.02, 0.014, 0.01], [0.5, 0.45, 0.46]], westhall: HALL, easthall: HALL, gallery: HALL, servstair: HALL, cellarstair: HALL, maze: [[0.44, 0.62, 1.12], [0.02, 0.015, 0.01], [0.55, 0.42, 0.36]], yard: [[0.10, 0.15, 0.30], [0.02, 0.015, 0.01], [0.55, 0.42, 0.36]], tower: [[0.11, 0.135, 0.25], [0.04, 0.03, 0.02], [0.5, 0.33, 0.18]], cellar: [[0.125, 0.16, 0.26], [0.04, 0.03, 0.02], [0.22, 0.17, 0.12]], ballroom: [[0.06, 0.085, 0.17], [0.17, 0.11, 0.055], [0.4, 0.3, 0.2]] };
const ALBEDO = 0.35;

let skip = -1; // the prop being shaded does not shadow itself
function hit(o, dx, dy, dz, maxT, boxes) {
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i]; if (skip >= 0 && b[7] === skip) continue; let t0 = 0.02, t1 = maxT;
    if (dx !== 0) { let a = (b[0] - o[0]) / dx, c = (b[3] - o[0]) / dx; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; } else if (o[0] < b[0] || o[0] > b[3]) continue;
    if (t0 > t1) continue;
    if (dy !== 0) { let a = (b[1] - o[1]) / dy, c = (b[4] - o[1]) / dy; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; } else if (o[1] < b[1] || o[1] > b[4]) continue;
    if (t0 > t1) continue;
    if (dz !== 0) { let a = (b[2] - o[2]) / dz, c = (b[5] - o[2]) / dz; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; } else if (o[2] < b[2] || o[2] > b[5]) continue;
    if (t0 <= t1) return true;
  }
  return false;
}

function roomData(mansion, mapdata) {
  const out = {};
  for (const [id, r] of Object.entries(mapdata.ROOMS)) {
    const lamps = LAMPS.filter(l => l.room === id), solids = [...(mansion.solids[id] || []).filter(b => !b[6]), ...(mansion.furniture[id] || []).filter(b => !b[8])]; // furniture boxes carry [7] = which prop
    const lo = r.low ?? r.y, [x0, z0, x1, z1] = r.b;
    const inner = [x0 + T, lo, z0 + T, x1 - T, r.y + r.h, z1 - T];
    // bounce: energy of this room's lamps spread over its surface
    const area = 2 * ((x1 - x0) * (z1 - z0) + (x1 - x0 + z1 - z0) * (r.y + r.h - lo));
    const amb = (AMBS[id] || AMB.def).map(a => [...a]);
    for (const l of lamps) if (!l.sun) { const k = Math.min(1, l.i * Math.min(l.r, 9) * ALBEDO / area * 0.75); for (let j = 0; j < 3; j++) amb[l.ch][j] += l.c[j] * k * 0.16; }
    out[id] = { id, r, lamps, solids, inner, amb, outdoor: !!r.outdoor };
  }
  return out;
}

const from = [0, 0, 0]; // where the rays start; one list for every point of the house
const res = new Float32Array(12); // base, electric and dawn light, then the direction most of it comes from
/** light arriving at p with normal n (n may be null for probes); writes [base, electric, dawn] into res */
function shade(R, px, py, pz, nx, ny, nz, probe) {
  let br = 0, bg = 0, bb = 0, er = 0, eg = 0, eb = 0, dr = 0, dg = 0, db = 0, lx = 0, ly = 0, lz = 0, ls = 0;
  const o = from; o[0] = px + nx * 0.06; o[1] = py + ny * 0.06; o[2] = pz + nz * 0.06;
  // ambient occlusion: darken toward creases with other room planes and near solids
  let ao = 1;
  if (!R.outdoor && !probe) {
    const I = R.inner;
    if (Math.abs(nx) < 0.7) ao *= (1 - 0.34 * Math.exp(-Math.max(0, px - I[0]) * 3.4)) * (1 - 0.34 * Math.exp(-Math.max(0, I[3] - px) * 3.4));
    if (Math.abs(ny) < 0.7) ao *= (1 - 0.40 * Math.exp(-Math.max(0, py - I[1]) * 2.6)) * (1 - 0.34 * Math.exp(-Math.max(0, I[4] - py) * 2.2));
    if (Math.abs(nz) < 0.7) ao *= (1 - 0.34 * Math.exp(-Math.max(0, pz - I[2]) * 3.4)) * (1 - 0.34 * Math.exp(-Math.max(0, I[5] - pz) * 3.4));
  }
  const s = R.solids;
  if (!probe) {
    const qx = px + nx * 0.3, qy = py + ny * 0.3, qz = pz + nz * 0.3; let near = 9;
    for (let i = 0; i < s.length; i++) { const b = s[i]; if (skip >= 0 && b[7] === skip) continue; const dx = Math.max(b[0] - qx, 0, qx - b[3]), dy = Math.max(b[1] - qy, 0, qy - b[4]), dz = Math.max(b[2] - qz, 0, qz - b[5]), d = dx * dx + dy * dy + dz * dz; if (d < near) near = d; }
    if (near < 0.25) ao *= 0.62 + 0.76 * Math.sqrt(near);
  }
  let sky = 1;
  if (R.outdoor) { sky = probe ? 1 : 0.62 + 0.38 * Math.max(0, ny); if (hit(o, 0.01, 1, 0.01, 12, s)) sky *= 0.55; }
  for (let i = 0; i < R.lamps.length; i++) {
    const l = R.lamps[i]; let k, dx, dy, dz, dist;
    if (l.sun) {
      [dx, dy, dz] = l.sun; const nd = probe ? 0.7 : nx * dx + ny * dy + nz * dz; if (nd <= 0) continue; const q = l.zone; if (q && (px < q[0] || py < q[1] || pz < q[2] || px > q[3] || py > q[4] || pz > q[5])) continue; // a sun for one part of the room only
      if (hit(o, dx, dy, dz, 60, s)) continue; k = l.i * nd;
    } else {
      dx = l.x - px; dy = l.y - py; dz = l.z - pz; const d2 = dx * dx + dy * dy + dz * dz; if (d2 >= l.r * l.r) continue;
      dist = Math.sqrt(d2); const inv = 1 / (dist || 1); dx *= inv; dy *= inv; dz *= inv;
      let nd = probe ? 0.75 : nx * dx + ny * dy + nz * dz; nd = (nd + 0.18) / 1.18; if (nd <= 0) continue;
      const f = 1 - d2 / (l.r * l.r); k = l.i * nd * f * f / (1 + d2 * 0.19);
      if (l.dir) { const c = -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]); k *= l.window ? Math.max(0.05, c) * 1.5 : Math.max(0, c); }
      if (k < 0.004) continue;
      if (hit(o, dx, dy, dz, dist - 0.05, s)) k *= 0.14;
    }
    const c = l.c, lum = (c[0] + c[1] + c[2]) * k; lx += dx * lum; ly += dy * lum; lz += dz * lum; ls += lum;
    if (l.ch) { er += c[0] * k; eg += c[1] * k; eb += c[2] * k; } else { br += c[0] * k; bg += c[1] * k; bb += c[2] * k; }
    // dawn: light pours through every window, warm
    if (l.window || l.sun) { const w = k * (l.sun ? 2.4 : l.room === 'tower' ? 1.1 : 4.6); dr += w * 1.0; dg += w * 0.66; db += w * 0.36; }
  }
  const A = R.amb, up = 0.88 + 0.12 * ny, m = ao * sky * up;
  res[0] = br * (0.55 + 0.45 * ao) + A[0][0] * m; res[1] = bg * (0.55 + 0.45 * ao) + A[0][1] * m; res[2] = bb * (0.55 + 0.45 * ao) + A[0][2] * m;
  res[3] = er * (0.6 + 0.4 * ao) + A[1][0] * m; res[4] = eg * (0.6 + 0.4 * ao) + A[1][1] * m; res[5] = eb * (0.6 + 0.4 * ao) + A[1][2] * m;
  res[6] = dr * ao + A[2][0] * m; res[7] = dg * ao + A[2][1] * m; res[8] = db * ao + A[2][2] * m;
  const amb = ls + 0.35; res[9] = lx / amb; res[10] = (ly + 0.1) / amb; res[11] = lz / amb;
  return res;
}
const enc = v => { const t = Math.sqrt(v * 0.25); return t >= 1 ? 255 : (t * 255 + 0.5) | 0; };

export async function bake(mansion, mapdata, onProgress, { slice = 14, sync = false } = {}) {
  LAMPS.length = 0; LAMPS.push(...mansion.lamps);
  const rooms = roomData(mansion, mapdata), t0 = performance.now();
  let last = t0, done = 0;
  const yieldNow = async () => { if (!sync && performance.now() - last > slice) { onProgress?.(done); await new Promise(r => setTimeout(r, 0)); last = performance.now(); } };
  const meshes = mansion.meshes.filter(m => m.material.isMeshStandardMaterial || m.material.isMeshLambertMaterial);
  let total = meshes.reduce((a, m) => a + m.geometry.attributes.position.count, 0), count = 0;
  for (const mesh of meshes) {
    const g = mesh.geometry, n = g.attributes.position.count;
    const src = mesh.userData.bakeFrom; // reflections reuse the light of what they mirror
    if (src?.attributes.aL0) { for (const k of ['aL0', 'aL1', 'aL2']) g.setAttribute(k, src.attributes[k]); count += n; continue; }
    const R = rooms[mesh.userData.room], own = g.userData.own, tops = mansion.propBase, p = g.attributes.position.array, nr = g.attributes.normal.array;
    const L = [0, 1, 2].map(() => new Uint8Array(n * 4));
    for (let i = 0; i < n; i++) {
      const o = i * 3, w = i * 4; skip = own ? own[i] : -1; const v = shade(R, p[o], p[o + 1], p[o + 2], nr[w] / 127, nr[w + 1] / 127, nr[w + 2] / 127, false);
      if (skip < 0 && !R.outdoor && nr[w + 1] < -90) for (let q = 0; q < 9; q++) v[q] *= q < 6 ? 0.45 : 0.8; // the ceiling is the darkest thing in a room
      if (skip >= 0) { const k = (0.6 + 0.4 * Math.min(1, Math.max(0, p[o + 1] - tops[skip]) / 0.7)) * (nr[w + 1] < -50 ? 0.5 : 1); if (k < 1) for (let q = 0; q < 9; q++) v[q] *= k; }
      for (let c = 0; c < 3; c++) { L[c][w] = enc(v[c * 3]); L[c][w + 1] = enc(v[c * 3 + 1]); L[c][w + 2] = enc(v[c * 3 + 2]); L[c][w + 3] = 127.5 + 127 * v[9 + c]; }
      if ((i & 255) === 255) { done = (count + i) / total * 0.85; await yieldNow(); }
    }
    for (let c = 0; c < 3; c++) g.setAttribute('aL' + c, new THREE.BufferAttribute(L[c], 4, true));
    count += n;
  }
  skip = -1; await bakeProbes(rooms, mapdata, async f => { done = 0.85 + f * 0.15; await yieldNow(); });
  onProgress?.(1);
  return { ms: performance.now() - t0, vertices: total };
}

async function bakeProbes(rooms, mapdata, tick) {
  const min = [-34, -5, -74], max = [30, 34.5, 45], step = [1, 1.25, 1];
  const nx = Math.round((max[0] - min[0]) / step[0]) + 1, ny = Math.round((max[1] - min[1]) / step[1]) + 1, nz = Math.round((max[2] - min[2]) / step[2]) + 1;
  const d = [0, 1, 2].map(() => new Uint8Array(nx * ny * nz * 4)), filled = new Uint8Array(nx * ny * nz), ids = Object.keys(mapdata.ROOMS);
  const entries = Object.entries(mapdata.ROOMS);
  for (let ri = 0; ri < entries.length; ri++) {
    const [id, r] = entries[ri], R = rooms[id], lo = r.low ?? r.y, [x0, z0, x1, z1] = r.b, hi = r.y + Math.min(r.h, 14);
    for (let k = Math.ceil(z0 - min[2]); k <= Math.floor(z1 - min[2]); k++) {
      for (let j = Math.ceil((lo - min[1]) / step[1]); j < ny && min[1] + j * step[1] < hi; j++) for (let i = Math.ceil(x0 - min[0]); i <= Math.floor(x1 - min[0]); i++) {
        const c = i + nx * (j + ny * k); if (r.cut && min[0] + i < r.cut[2] && min[2] + k > r.cut[1]) continue; // the other room has lit that corner
        // pull the sample inside the walls
        const px = Math.min(x1 - 0.4, Math.max(x0 + 0.4, min[0] + i)), pz = Math.min(z1 - 0.4, Math.max(z0 + 0.4, min[2] + k)), py = Math.max(lo + 0.3, min[1] + j * step[1]);
        const v = shade(R, px, py, pz, 0, 0, 0, true);
        for (let t = 0; t < 3; t++) { d[t][c * 4] = enc(v[t * 3]); d[t][c * 4 + 1] = enc(v[t * 3 + 1]); d[t][c * 4 + 2] = enc(v[t * 3 + 2]); d[t][c * 4 + 3] = t ? 255 : ri; }
        filled[c] = 1;
      }
      await tick((ri + (k - z0 + min[2]) / (z1 - z0)) / entries.length);
    }
  }
  // dilate into empty cells so filtering never pulls in black
  for (let pass = 0; pass < 2; pass++) {
    const add = []; // where, from where, one after the other. Whole numbers only: small lists made for every cell left 200 MB behind in Safari's engine
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = i + nx * (j + ny * k); if (filled[c]) continue;
      const o = i > 0 && filled[c - 1] ? -1 : i < nx - 1 && filled[c + 1] ? 1 : j > 0 && filled[c - nx] ? -nx : j < ny - 1 && filled[c + nx] ? nx : k > 0 && filled[c - nx * ny] ? -nx * ny : k < nz - 1 && filled[c + nx * ny] ? nx * ny : 0;
      if (o) add.push(c, c + o);
    }
    for (let q = 0; q < add.length; q += 2) { const c = add[q], s = add[q + 1]; for (let t = 0; t < 3; t++) for (let w = 0; w < 4; w++) d[t][c * 4 + w] = d[t][s * 4 + w]; filled[c] = 1; }
  }
  ['uProbe0', 'uProbe1', 'uProbe2'].forEach((u, t) => {
    const tex = new THREE.Data3DTexture(d[t], nx, ny, nz); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true; tex.onUpdate = () => { tex.image.data = null; tex.onUpdate = null; }; // 3 MB of light, now on the graphics side
    shared[u].value.dispose(); shared[u].value = tex;
  });
  shared.uProbeMin.value.set(...min); shared.uProbeStep.value.set(...step);
}
