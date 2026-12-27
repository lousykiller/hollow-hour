// Builds the whole house from mapdata: shells, trim, windows, doors, stairs, clock, per-room dressing.
import * as THREE from 'three';
import { Builder, Wall } from './geo.js';
import { UNLIT } from './matlib.js';
import { WARM, ELEC, MOON, chandelier, sconce, hearth, curtain, windowUnit, baluster, newel } from './fixtures.js';
import { buildYard } from './exterior.js';
import { buildTower } from './tower.js';
import { buildWorkshop } from './props/works_shop.js';
import { buildDoor } from './doors.js';
import { shelfRow } from './books.js';
import { kitchenSoil, glazeSoil, tileFloor, baldWall } from './wear.js';
import { ruin, damp, WOUNDS } from './ruin.js';
import { stairVault, brokenCeiling, galleryArches, cellarStep } from './halls.js';
import { buildGlasshouse } from './glasshouse.js';
import { buildMaze } from './maze.js';
import { buildDen } from './den.js';
import { OVERHEAD } from './overhead.js';
import { buildProps } from './props/index.js';
import { createParts } from './parts.js';
import { runItems } from './props/items_run.js';
import { ITEMS_PLACED } from '../../shared/props/items.js';
import { PAST_ROOM } from './past.js';
import { FURNITURE, COLLIDERS } from '../../shared/props.js';

export const T = 0.15; // half wall thickness: every room face is inset by this
const TAU = Math.PI * 2;

const W = (x, y, z) => [x, y, z];
// paper/wains/floor material keys; tints are vertex colours
export const STYLE = {
  grand: { paper: 'damaskOx', wains: 1.7, floor: 'marble', ceil: 'plaster', trim: [1.1, 1, 0.95], curtain: [0.34, 0.02, 0.04] },
  parlor: { paper: 'damaskGreen', wains: 1.0, floor: 'oak', ceil: 'plaster', curtain: [0.3, 0.02, 0.05] },
  dining: { paper: 'damaskOx', wains: 1.45, floor: 'oak', ceil: 'plaster', curtain: [0.02, 0.11, 0.09] },
  kitchen: { paper: 'plaster', wains: 2.0, wmat: 'tile', floor: 'tile', ceil: 'plaster', paperTint: [0.94, 0.89, 0.8], soil: kitchenSoil, curtain: [0.3, 0.22, 0.1] },
  service: { paper: 'plaster', wains: 1.1, floor: 'flag', ceil: 'plaster', paperTint: [0.62, 0.58, 0.5] },
  servstair: { paper: 'plaster', wains: 0, floor: 'flag', ceil: 'plaster', paperTint: [0.25, 0.22, 0.22] }, // the panelling climbs with the steps instead: props/below_flight.js
  cellarstair: { paper: 'plaster', wains: 0, floor: 'flag', ceil: 'plaster', paperTint: [0.5, 0.48, 0.44] },
  cellar: { paper: 'brick', wains: 0, floor: 'flag', ceil: 'brick', paperTint: [0.5, 0.5, 0.58], paperTile: 0.95 },
  hall: { paper: 'damaskBlue', wains: 1.1, floor: 'oak', ceil: 'plaster', curtain: [0.05, 0.04, 0.2] },
  nursery: { paper: 'linen', wains: 1.0, floor: 'oak', floorTint: [1.05, 0.92, 0.86], ceil: 'plaster', paperTint: [0.2, 0.4, 0.95], trim: [1.6, 1.52, 1.38], wainsMat: 'linen', curtain: [0.95, 0.5, 0.09] },
  piproom: { paper: 'stars', wains: 1.0, floor: 'oak', ceil: 'plaster', paperTint: [1.5, 0.95, 1.0], trim: [1.68, 1.47, 1.40], wainsMat: 'linen', curtain: [0.45, 0.12, 0.16] },
  easthall: { paper: 'damaskBlue', wains: 1.1, floor: 'oak', ceil: 'plaster', paperTint: [2.6, 1.6, 0.7], trim: [0.85, 0.85, 0.95], curtain: [0.09, 0.08, 0.14] },
  odette: { paper: 'damaskBlue', wains: 0.9, floor: 'oak', ceil: 'plaster', paperTint: [4.6, 2.1, 2.6], trim: [1.3, 1.2, 1.25], wainsMat: 'linen', curtain: [0.3, 0.24, 0.36] },
  guest: { paper: 'damaskBlue', wains: 1.0, floor: 'oak', ceil: 'plaster', paperTint: [2.5, 2.3, 1.25], trim: [1.5, 1.42, 1.28], wainsMat: 'linen', curtain: [0.62, 0.5, 0.42] },
  library: { paper: 'panel', wains: 0, floor: 'oak', ceil: 'plaster', curtain: [0.02, 0.1, 0.07] },
  gallery: { paper: 'damaskGreen', wains: 0.95, floor: 'oak', ceil: 'plaster', paperTint: [1.5, 0.62, 0.95], trim: [0.62, 0.58, 0.62], curtain: [0.22, 0.02, 0.05] },
  ballroom: { paper: 'damaskBlue', wains: 1.2, floor: 'oakGloss', ceil: 'plaster', paperTint: [2.1, 2.0, 1.7], trim: [1.50, 1.39, 1.16], wainsMat: 'linen', curtain: [0.05, 0.05, 0.26] },
  workshop: { paper: 'brick', wains: 0, floor: 'oak', ceil: 'plaster', paperTint: [0.72, 0.68, 0.68], paperTile: 0.95 },
};

// windows: side -> list of [centre world coordinate along the wall, width, y0, y1, arch]
export const WIN = {
  foyer: { S: [[-4.2, 1.3, 0.9, 3.7, 1], [4.2, 1.3, 0.9, 3.7, 1], [-4.2, 1.5, 6.0, 8.7, 1], [0, 2.2, 6.0, 9.1, 1], [4.2, 1.5, 6.0, 8.7, 1]], N: [[-4.3, 1.5, 5.4, 8.8, 1], [4.3, 1.5, 5.4, 8.8, 1]] },
  parlor: { S: [[-15.8, 1.6, 0.8, 3.5], [-10.4, 1.6, 0.8, 3.5]], W: [[7, 1.4, 0.8, 3.5], [13, 1.4, 0.8, 3.5]] },
  dining: { W: [[-5.3, 1.5, 0.8, 3.5], [1.3, 1.5, 0.8, 3.5]] },
  kitchen: { N: [[-12.2, 1.6, 1.6, 3.4]] },
  westhall: { S: [[-9, 1.8, 0.7, 3.5, 1]] },
  nursery: { S: [[-20, 1.6, 0.7, 3.4, 1], [-14.5, 1.6, 0.7, 3.4, 1]], W: [[9, 1.6, 0.8, 3.3]] },
  piproom: { W: [[-6, 1.4, 0.8, 3.3], [-1, 1.4, 0.8, 3.3]], N: [[-17, 2.2, 0.6, 3.6, 1]] },
  easthall: { S: [[9, 1.8, 0.7, 3.5, 1]], N: [[9, 1.8, 0.7, 3.5, 1]] },
  odette: { S: [[14, 1.5, 0.7, 3.5, 1], [20, 1.5, 0.7, 3.5, 1]], E: [[3.5, 1.4, 0.7, 3.4, 1], [12.5, 1.4, 0.7, 3.4, 1]], N: [[17, 2.2, 0.7, 3.6, 1]] },
  guestroom: { S: [[11, 1.6, 0.8, 3.6]] },
  library: { S: [[17, 1.6, 0.8, 3.6]] },
  servstair: { N: [[-8.25, 1.3, 5.5, 7.9, 1]] },
  gallery: { W: [[-17.2, 1.6, 0.8, 3.6, 1]] },
  ballroom: { N: [[13.6, 2.2, 0.5, 6.8, 1], [18, 2.2, 0.5, 6.8, 1], [22.4, 2.2, 0.5, 6.8, 1], [26.6, 2.2, 0.5, 6.8, 1]], E: [[-16.2, 2.2, 0.5, 6.8, 1], [-10, 2.2, 0.5, 6.8, 1], [-3.8, 2.2, 0.5, 6.8, 1]] },
  cellar: { W: [[-4, 1.0, 3.2, 3.8], [4, 1.0, 3.2, 3.8]] },
};

export function roomWalls(r) {
  const [x0, z0, x1, z1] = r.b, y = r.low ?? r.y, H = r.y + r.h - y, w = x1 - x0 - 2 * T, d = z1 - z0 - 2 * T;
  const [cx0, cz0, cx1, cz1] = r.cut || [], inner = r.cut && { cutN: new Wall([cx1 + T, y, cz0 - T], [-1, 0, 0], cx1 - x0), cutE: new Wall([cx1 + T, y, z1 - T], [0, 0, -1], cz1 - cz0) }; // a front left corner that belongs to another room: its two walls seen from this side
  return { H, y, ...inner, N: new Wall([x0 + T, y, z0 + T], [1, 0, 0], w), E: new Wall([x1 - T, y, z0 + T], [0, 0, 1], d), S: new Wall([x1 - T, y, z1 - T], [-1, 0, 0], w), W: new Wall([x0 + T, y, z1 - T], [0, 0, -1], d) };
}
export const sOf = (F, x, z) => (x - F.o[0]) * F.T[0] + (z - F.o[2]) * F.T[2];

/** Wall-face helper bound to openings: bands of wall that respect doors and windows. */
export function makeShell(C, F, ops) {
  const B = C.B;
  const topOf = op => op.arch ? (s => { const r = (op.s1 - op.s0) / 2, c = op.s0 + r; return op.y1 - r + Math.sqrt(Math.max(0, r * r - (s - c) ** 2)); }) : () => op.y1;
  const cuts = () => [...new Set([0, F.L, ...ops.flatMap(o => [o.s0, o.s1])].filter(s => s >= 0 && s <= F.L).map(s => +s.toFixed(3)))].sort((a, b) => a - b);
  return {
    topOf,
    band(mat, yLo, yHi, d = 0, o = {}) {
      const c = cuts();
      for (let i = 0; i < c.length - 1; i++) {
        const a = c[i], b = c[i + 1], m = (a + b) / 2; if (b - a < 0.005) continue;
        const here = ops.filter(q => q.s0 < m && q.s1 > m).sort((p, q) => p.y0 - q.y0);
        let lo = () => yLo, lowest = yLo;
        const arched = here.some(q => q.arch), oo = { ...o, nu: Math.max(arched ? 12 : 1, Math.ceil((b - a) / (o.cell || B.cell) - 0.01)) };
        for (const q of here) {
          const gapTop = Math.min(yHi, q.y0); if (gapTop - lowest > 0.01) F.patch(B, mat, a, b, lo, gapTop, d, oo);
          const t = topOf(q); lo = s => Math.min(yHi, Math.max(yLo, t(s))); lowest = q.arch ? Math.max(yLo, q.y1 - (q.s1 - q.s0) / 2) : Math.max(yLo, q.y1);
        }
        if (yHi - lowest > 0.01) F.patch(B, mat, a, b, lo, yHi, d, { ...oo, nv: Math.max(1, Math.ceil((yHi - lowest) / (o.cell || B.cell) - 0.01)) });
      }
    },
    /** s-ranges with no opening between heights y0..y1 */
    gaps(y0, y1, pad = 0.14) {
      const bl = ops.filter(q => q.y0 < y1 && q.y1 > y0).map(q => [q.s0 - pad, q.s1 + pad]).sort((a, b) => a[0] - b[0]);
      const out = []; let s = 0; for (const [a, b] of bl) { if (a - s > 0.05) out.push([s, a]); s = Math.max(s, b); } if (F.L - s > 0.05) out.push([s, F.L]); return out;
    },
    mould(mat, y, profile, o) { const top = y + profile[profile.length - 1][1]; for (const [a, b] of this.gaps(y + profile[0][1] - 0.001, top + 0.001)) F.mould(B, mat, a, b, y, profile, o); },
    reveal(op, mat, o = {}) {
      const t = topOf(op), jt = op.arch ? op.y1 - (op.s1 - op.s0) / 2 : op.y1, w = op.s1 - op.s0;
      B.surf(mat, (u, v) => F.p(op.s0, op.y0 + (jt - op.y0) * v, -T * u), 1, Math.max(1, Math.ceil((jt - op.y0) / 0.8)), o);
      B.surf(mat, (u, v) => F.p(op.s1, op.y0 + (jt - op.y0) * v, -T + T * u), 1, Math.max(1, Math.ceil((jt - op.y0) / 0.8)), o);
      B.surf(mat, (u, v) => F.p(op.s0 + w * u, t(op.s0 + w * u), -T + T * v), op.arch ? 14 : 2, 1, o);
      B.surf(mat, (u, v) => F.p(op.s0 + w * u, op.y0 + 0.001, -T * v), 2, 1, o);
    },
  };
}

export function baseboard(sh, mat, y, color) { sh.mould(mat, y, [[0, 0], [0.05, 0.001], [0.05, 0.14], [0.025, 0.2], [0, 0.22]], { color }); }
export function cornice(sh, H, color, big = 1) { sh.mould('stone', H - 0.3 * big, [[0, 0], [0.04 * big, 0.04 * big], [0.05 * big, 0.11 * big], [0.17 * big, 0.21 * big], [0.21 * big, 0.3 * big]], { color }); }
export function wainscot(C, sh, F, st, y0 = 0) {
  const B = C.B, h = st.wains, trim = st.trim || [1, 1, 1];
  if (!h) return;
  if (st.wmat === 'tile') { sh.band('tile', y0, y0 + h, 0.012, { color: glazeSoil, cell: 0.3 }); baldWall(B, F, sh, F.T[0] ? (F.T[0] > 0 ? 'N' : 'S') : (F.T[2] > 0 ? 'E' : 'W'), y0, y0 + h); sh.mould('panel', y0 + h, [[0.012, 0], [0.055, 0.02], [0.055, 0.07], [0.012, 0.09]]); return; }
  const mat = st.wainsMat || 'panel';
  sh.band(mat, y0, y0 + h, 0.018, { color: trim.map(v => v * 0.72) });
  for (const [a, b] of sh.gaps(y0 + 0.2, y0 + h - 0.05)) {
    const L = b - a; if (L < 0.4) continue; const n = Math.max(1, Math.round(L / 0.95)), w = L / n;
    for (let i = 0; i < n; i++) { // raised panel with bevel
      const s0 = a + i * w + 0.12, s1 = a + (i + 1) * w - 0.12, p0 = y0 + 0.36, p1 = y0 + h - 0.16; if (s1 - s0 < 0.15) continue;
      const ring = (i0, d0, i1, d1, col) => {
        const q = (k, e, d) => F.p(k & 1 ? s1 - e : s0 + e, k & 2 ? p1 - e : p0 + e, d);
        for (const [k, l] of [[0, 1], [1, 3], [3, 2], [2, 0]]) B.surf(mat, (u, v) => { const A = q(k, i0, d0), Bq = q(l, i0, d0), Cq = q(k, i1, d1), D = q(l, i1, d1);
          return [0, 1, 2].map(j => (A[j] + (Bq[j] - A[j]) * u) * (1 - v) + (Cq[j] + (D[j] - Cq[j]) * u) * v); }, 1, 1, { color: trim.map(v => v * col) });
      };
      ring(-0.03, 0.018, 0.0, 0.05, 1.15); ring(0, 0.05, 0.05, 0.022, 0.7);
      F.patch(B, mat, s0 + 0.05, s1 - 0.05, p0 + 0.05, p1 - 0.05, 0.026, { color: trim.map(v => v * 0.92), nu: 1, nv: 2 });
    }
  }
  sh.mould(mat, y0 + h, [[0.018, -0.02], [0.075, 0.02], [0.075, 0.05], [0.04, 0.08], [0, 0.095]], { color: trim });
}

export function ceiling(C, r, mat, o = {}) {
  const B = C.B, [x0, z0, x1, z1] = r.b, y = r.y + r.h;
  B.quad(mat, [x0 + T, y, z0 + T], [x1 - x0 - 2 * T, 0, 0], [0, 0, z1 - z0 - 2 * T], { color: o.color || [0.75, 0.72, 0.68], cell: 0.7 });
}
export function beams(C, r, nx, nz, depth = 0.22, wdt = 0.2, color) {
  const B = C.B, [x0, z0, x1, z1] = r.b, y = r.y + r.h;
  for (let i = 1; i <= nx; i++) { const x = x0 + (x1 - x0) * i / (nx + 1); B.box('panel', x - wdt / 2, y - depth, z0 + T, x + wdt / 2, y, z1 - T, { skip: 'Yz', color }); }
  for (let i = 1; i <= nz; i++) { const z = z0 + (z1 - z0) * i / (nz + 1); B.box('panel', x0 + T, y - depth * 0.8, z - wdt / 2, x1 - T, y, z + wdt / 2, { skip: 'Yx', color }); }
}
export function rose(C, x, y, z, R) {
  C.B.lathe('stone', x, y, z, [[0, -0.09], [R * 0.22, -0.1], [R * 0.3, -0.03], [R * 0.55, -0.025], [R * 0.62, -0.075], [R * 0.72, -0.025], [R * 0.92, -0.07], [R, -0.002]], 20, { color: [0.95, 0.9, 0.82] });
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; C.B.tube('stone', [[x + Math.sin(a) * R * 0.3, y - 0.035, z + Math.cos(a) * R * 0.3, 0.045], [x + Math.sin(a) * R * 0.58, y - 0.03, z + Math.cos(a) * R * 0.58, 0.01]], 4); }
}
export function rug(C, x0, z0, x1, z1, y, mat = 'carpet', color) {
  const along = z1 - z0 >= x1 - x0, L = along ? z1 - z0 : x1 - x0;
  const uv = mat === 'runner' ? (u, v) => along ? [u, v * L / 2.4] : [v, u * L / 2.4] : (u, v) => along ? [u, v] : [v, u];
  C.B.surf(mat, (u, v) => [x0 + (x1 - x0) * u, y + 0.012, z1 + (z0 - z1) * v], Math.ceil((x1 - x0) / 0.5), Math.ceil((z1 - z0) / 0.5), { uv, color });
}

export function floor(C, r, st) {
  const B = C.B, [x0, z0, x1, z1] = r.b;
  let a = z0 + T, b = z1 - T;
  if (C.id === 'cellarstair') b = -17.5; if (st.floor === 'tile') return tileFloor(B, r, T);
  for (const [p, q, near, far] of r.cut ? [[x0 + T, x1 - T, r.cut[1] - T, a], [r.cut[2] + T, x1 - T, b, r.cut[1] - T]] : [[x0 + T, x1 - T, b, a]]) B.quad(st.floor, [p, r.y, near], [q - p, 0, 0], [0, 0, far - near], { color: st.floorTint });
}

// ------------------------------------------------------------------------------------------------
export function shellRoom(C, id, r, st, doors) {
  const walls = roomWalls(r), shells = {};
  for (const side of [...'NESW', ...(r.cut ? ['cutN', 'cutE'] : [])]) {
    const F = walls[side], ops = [];
    if (r.cut && side === 'W') ops.push({ s0: 0, s1: sOf(F, F.o[0], r.cut[1] - T), y0: -1, y1: 99, hole: true }); if (r.cut && side === 'S') ops.push({ s0: sOf(F, r.cut[2] + T, F.o[2]), s1: F.L, y0: -1, y1: 99, hole: true });
    if (side.length === 1) for (const d of doors) {
      if (d.a !== id && d.b !== id) continue;
      const alongX = side === 'N' || side === 'S';
      if ((d.axis === 'x') !== alongX) continue;
      const plane = side === 'N' ? r.b[1] : side === 'S' ? r.b[3] : side === 'W' ? r.b[0] : r.b[2];
      if (Math.abs((alongX ? d.z : d.x) - plane) > 0.4) continue;
      const s = sOf(F, d.x, d.z), y0 = d.y - walls.y;
      ops.push({ s0: s - d.w / 2, s1: s + d.w / 2, y0, y1: y0 + d.h, arch: d.kind === 'arch' || d.id === 'd_front' ? 0 : 0, door: d });
      if (d.kind === 'arch') ops[ops.length - 1].arch = 1;
    }
    for (const [c, w, y0, y1, arch] of WIN[id]?.[side] || []) {
      const alongX = side === 'N' || side === 'S', s = alongX ? sOf(F, c, F.o[2]) : sOf(F, F.o[0], c);
      ops.push({ s0: s - w / 2, s1: s + w / 2, y0, y1, arch, window: true });
    }
    if (id === 'ballroom' && side === 'S') for (const x of [13.6, 18, 22.4, 26.6]) { const s = sOf(F, x, F.o[2]); ops.push({ s0: s - 1.1, s1: s + 1.1, y0: 0.5, y1: 6.8, arch: 1, mirror: true }); }
    const sh = makeShell(C, F, ops); shells[side] = { F, sh, ops };
    const split = st.wains, pc = st.paperTint;
    // wallpaper with grime near the floor and a darker top
    const tint = p => { const h = p[1] - walls.y, g = 0.74 + 0.26 * Math.min(1, Math.max(0, (h - split) / 0.9)) - (h > walls.H - 0.8 ? (h - walls.H + 0.8) * 0.18 : 0); const c = pc || [1, 1, 1], w = st.soil ? st.soil(p) : WOUNDS[id] ? damp(id, side, sOf(F, p[0], p[2]), h) : [1, 1, 1]; return [c[0] * g * w[0], c[1] * g * 0.99 * w[1], c[2] * g * 0.97 * w[2]]; };
    const tile = C.B.uvScale[st.paper]; if (st.paperTile) C.B.uvScale[st.paper] = st.paperTile; // metres one repeat covers, for a room that wants its bricks brick-sized
    sh.band(st.paper, split, walls.H, 0, { color: tint, cell: st.soil ? 0.26 : WOUNDS[id] ? 0.3 : undefined }); C.B.uvScale[st.paper] = tile;
    if (split) sh.band('panel', 0, split, -0.001, { color: [0.4, 0.35, 0.3], cell: 1.5 });
    wainscot(C, sh, F, st); ruin(C, F, id, side, st, walls.H);
    if (id !== 'cellar') { baseboard(sh, st.wainsMat || 'panel', 0, st.trim); cornice(sh, walls.H, [0.85, 0.8, 0.72], r.h > 6 ? 1.5 : 1); }
    for (const op of ops) {
      if (op.hole) continue;
      if (op.mirror) {
        sh.reveal(op, 'brass'); F.patch(C.B, 'mirror', op.s0, op.s1, op.y0, sh.topOf(op), -0.02, { nu: 14, nv: 8 });
        mirrorFrame(C, F, op);
      } else {
        sh.reveal(op, op.door ? 'panel' : 'stone', { color: op.door ? [0.8, 0.75, 0.7] : [0.6, 0.6, 0.66] });
        if (op.window) windowUnit(C, F, op, { curtain: id === 'cellar' || id === 'kitchen' || op.y0 > 5 && id === 'foyer' && side === 'N' ? null : st.curtain, shaft: id !== 'cellar' && !(id === 'foyer' && op.y1 < 4.5), reach: r.h > 6 ? 7 : 4.2, moon: id === 'ballroom' ? 0.8 : 1 });
        else architrave(C, F, sh, op, st, id);
      }
    }
  }
  floor(C, r, st);
  return { walls, shells };
}

function mirrorFrame(C, F, op) {
  const B = C.B, r = (op.s1 - op.s0) / 2, c = op.s0 + r, sp = op.y1 - r, gold = [1.2, 1.05, 0.8];
  const pts = [[...F.p(op.s0, op.y0, 0.03), 0.075]];
  for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; pts.push([...F.p(c - Math.cos(a) * r, sp + Math.sin(a) * r, 0.03), 0.075]); }
  pts.push([...F.p(op.s1, op.y0, 0.03), 0.075]); B.tube('brass', pts, 6, { color: gold });
  F.box(B, 'brass', op.s0 - 0.1, op.s1 + 0.1, op.y0 - 0.1, op.y0, 0, 0.09);
  for (let i = 1; i < 3; i++) F.box(B, 'brass', op.s0 + i * 2 * r / 3 - 0.012, op.s0 + i * 2 * r / 3 + 0.012, op.y0, op.y1 - 0.45, -0.02, 0.005);
}

export function architrave(C, F, sh, op, st, id) {
  const B = C.B, d = op.door; if (d.id === 'd_clock' && id === 'foyer') return;
  const col = st.trim || [1.05, 0.95, 0.9], { s0, s1, y0, y1 } = op, fw = 0.14;
  if (op.arch) {
    const r = (s1 - s0) / 2, c = s0 + r, sp = y1 - r, pts = [[...F.p(s0 - 0.05, y0, 0.02), 0.09]];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; pts.push([...F.p(c - Math.cos(a) * (r + 0.05), sp + Math.sin(a) * (r + 0.05), 0.02), 0.09]); }
    pts.push([...F.p(s1 + 0.05, y0, 0.02), 0.09]); B.tube('panel', pts, 6, { color: col });
    F.box(B, 'stone', c - 0.13, c + 0.13, y1 - 0.02, y1 + 0.3, 0, 0.14); return;
  }
  for (const [a, b] of [[s0 - fw, s0], [s1, s1 + fw]]) { F.box(B, 'panel', a, b, y0, y1, 0, 0.065, { color: col }); F.box(B, 'panel', a - 0.02, b + 0.02, y0, y0 + 0.28, 0, 0.09, { color: col }); F.box(B, 'brass', (a + b) / 2 - 0.035, (a + b) / 2 + 0.035, y1 + 0.04, y1 + 0.11, 0, 0.1); }
  F.box(B, 'panel', s0 - fw, s1 + fw, y1, y1 + 0.18, 0, 0.075, { color: col });
  F.box(B, 'panel', s0 - fw - 0.08, s1 + fw + 0.08, y1 + 0.18, y1 + 0.26, 0, 0.15, { color: col });
  if (d.kind === 'double' || id === 'foyer') { // pediment
    const c = (s0 + s1) / 2, hw = (s1 - s0) / 2 + fw + 0.05, ph = 0.42, yy = y1 + 0.26;
    for (const sg of [-1, 1]) B.tube('panel', [[...F.p(c + sg * hw, yy, 0.06), 0.06], [...F.p(c, yy + ph, 0.06), 0.06]], 5, { color: col });
    B.surf('panel', (u, v) => F.p(c + (u - 0.5) * 2 * hw * (1 - v * 0.98), yy + ph * v, 0.035), 2, 2, { color: col.map(x => x * 0.6) });
    const [px, py, pz] = F.p(c, yy + ph, 0.09); B.lathe('brass', px, py, pz, [[0.03, 0], [0.09, 0.07], [0.03, 0.14], [0.05, 0.18], [0, 0.24]], 8);
  }
}

// ------------------------------------------------------------------------------------------------
/** Banister post, whittled by hand: four sides, no two alike. */
const spindle = (B, x, y, z, h, i) => { const j = Math.sin(i * 7.3) * 0.024, k = Math.cos(i * 4.1) * 0.024; B.tube('panel', [[x, y, z, 0.05], [x + j, y + h * 0.3, z + k, 0.062], [x - j * 0.6, y + h * 0.62, z + k, 0.022], [x + j * 0.4, y + h, z, 0.042]], 4); };

function grandStairs(C) {
  const B = C.B, N = 25, z0 = 4, z1 = 13, run = (z1 - z0) / N, rise = 5 / N;
  for (const side of [-1, 1]) {
    const xi = side * 4.5, xo = side * (7 - T), a = Math.min(xi, xo), b = Math.max(xi, xo), mid = (a + b) / 2;
    let y = 0, v = 0;
    for (let i = 0; i <= N; i++) {
      const z = z0 + i * run - run * 0.5, zz = Math.max(z0, z), ny = i === N ? 5 : (i + 0.5) * rise, ze = Math.min(z1, z0 + (i + 0.5) * run);
      B.quad('oak', [b, y, zz], [a - b, 0, 0], [0, ny - y, 0], { color: [0.55, 0.5, 0.45], cell: 0.9 });
      B.quad('runner', [mid + 0.72, y, zz - 0.012], [-1.44, 0, 0], [0, ny - y, 0], { cell: 0.75, uvRect: [0, v / 2.4, 1, (v + ny - y) / 2.4] }); v += ny - y;
      if (i < N) {
        B.quad('oak', [a, ny, ze], [b - a, 0, 0], [0, 0, zz - ze], { cell: 0.9 });
        B.box('panel', a, ny - 0.045, zz - 0.04, b, ny, zz, { skip: 'Zyxx', color: [1.2, 1.1, 1] });
        B.quad('runner', [mid - 0.72, ny + 0.012, ze], [1.44, 0, 0], [0, 0, zz - ze], { cell: 0.75, uvRect: [0, v / 2.4, 1, (v + ze - zz) / 2.4] }); v += ze - zz;
        B.tube('brass', [[mid - 0.8, ny + 0.02, ze - 0.015, 0.012], [mid + 0.8, ny + 0.02, ze - 0.015, 0.012]], 4);
      }
      y = ny;
    }
    // stringer panelling facing the hall
    const yr = z => (z - z0) / (z1 - z0) * 5 + 0.16;
    B.surf('panel', (u, v2) => { const z = side < 0 ? z1 - (z1 - z0) * u : z0 + (z1 - z0) * u; return [xi, yr(z) * v2, z]; }, 18, 6, { color: [0.62, 0.57, 0.53] });
    { const F = side < 0 ? new Wall([xi + 0.02, 0, z1], [0, 0, -1], z1 - z0) : new Wall([xi - 0.02, 0, z0], [0, 0, 1], z1 - z0), gold = [0.42, 0.33, 0.22];
      const sz = z => side < 0 ? z1 - z : z - z0;
      for (let z = z0 + 1.8; z < z1 - 0.3; z += 1.45) {
        const h = yr(z - 0.55) - 0.45, a = sz(z) - 0.55, b = sz(z) + 0.55; if (h < 0.55) continue;
        for (const [p, q, u, v] of [[a, b, 0.3, 0.34], [a, b, h - 0.04, h], [a, a + 0.04, 0.34, h - 0.04], [b - 0.04, b, 0.34, h - 0.04]]) F.box(B, 'brass', p, q, u, v, 0, 0.035, { color: gold });
        F.box(B, 'panel', a + 0.1, b - 0.1, 0.4, h - 0.1, 0, 0.025, { color: [0.95, 0.78, 0.68] });
      }
      F.box(B, 'panel', 0.1, F.L - 0.1, 0, 0.16, 0, 0.06, { color: [1.3, 1.05, 0.9] });
      sconce(C, F, sz(8.3), 1.75, { i: 0.8, r: 4.5 }); sconce(C, F, sz(11.2), 2.6, { i: 0.8, r: 4.5 });
    }
    B.tube('panel', [[xi, 0.2, z0, 0.07], [xi, 5.18, z1, 0.07]], 6, { color: [1.3, 1.15, 1] });
    for (let i = 1; i < N; i += 1) { const z = z0 + i * run; spindle(B, xi, yr(z), z, 0.86, i); }
    B.tube('panel', [[xi, 1.05, z0, 0.065], [xi, 3.55, (z0 + z1) / 2, 0.065], [xi, 6.05, z1, 0.065]], 8, { color: [1.5, 1.2, 1] });
    newel(C, xi, 0, z0 - 0.05, 1.25); newel(C, xi, 5, z1 + 0.02, 1.2, false);
    // wall-side dado rising with the stair
    B.tube('panel', [[xo - side * 0.04, 1.0, z0, 0.05], [xo - side * 0.04, 6.0, z1, 0.05]], 5);
    B.surf('panel', (u, v2) => { const z = side < 0 ? z0 + (z1 - z0) * u : z1 - (z1 - z0) * u; return [xo - side * 0.03, yr(z) - 0.2 + v2 * 1.0, z]; }, 16, 2, { color: [0.6, 0.55, 0.5] });
  }
}

function balcony(C) {
  const B = C.B, x0 = -7 + T, x1 = 7 - T, z0 = 13, z1 = 16 - T;
  B.quad('oak', [x0, 5, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1]);
  rug(C, -6.6, 13.8, 6.6, 15.4, 5, 'runner');
  B.quad('panel', [x0, 4.6, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], { color: [0.7, 0.62, 0.55] });
  for (let x = x0 + 0.1; x <= x1; x += (x1 - x0 - 0.2) / 8) B.box('panel', x - 0.08, 4.44, z0, x + 0.08, 4.6, z1, { skip: 'Y' });
  B.quad('panel', [x1, 4.6, z0], [x0 - x1, 0, 0], [0, 0.4, 0]);
  for (const [y, p, h] of [[4.55, 0.1, 0.11], [4.94, 0.09, 0.09]]) B.box('panel', x0, y, z0 - p, x1, y + h, z0, { skip: 'Z', color: [1.35, 1.15, 1] });
  for (let x = -6.3; x < 6.4; x += 0.7) B.box('brass', x - 0.06, 4.71, z0 - 0.03, x + 0.06, 4.83, z0, { skip: 'Z' });
  for (let i = 0; i < 29; i++) spindle(B, -4.2 + i * 0.3, 5.03, z0 + 0.06, 0.92, i + 40);
  B.box('panel', -4.5, 5.93, z0 + 0.02, 4.5, 5.97, z0 + 0.1, { skip: 'Y', color: [0.9, 0.75, 0.65] });
  B.tube('panel', Array.from({ length: 10 }, (_, i) => [-4.5 + i, 6.0 + (i % 3 - 1) * 0.004, z0 + 0.06, 0.05]), 8, { color: [1.2, 0.95, 0.8] });
  for (const x of [-4.5, 4.5]) { // columns
    B.box('stone', x - 0.24, 0, 13.0, x + 0.24, 0.45, 13.48, { color: [0.7, 0.66, 0.62] });
    B.lathe('stone', x, 0.45, 13.24, [[0.2, 0], [0.15, 0.12], [0.14, 1.4], [0.115, 3.8], [0.17, 3.95], [0.22, 4.15]], 12, { color: [0.95, 0.9, 0.84] });
    C.solid(x - 0.2, 0, 13.04, x + 0.2, 4.6, 13.44);
  }
  C.solid(x0, 4.6, z0, x1, 5, z1 + T);
}

// stepped approximations of the sloped floors, for light occlusion
function rampSolids(C, rm) {
  const [x0, z0, x1, z1] = rm.b, n = 8;
  for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = a + (z1 - z0) / n, y = rm.y0 + (rm.y1 - rm.y0) * (rm.y1 > rm.y0 ? i : i + 1) / n, base = Math.min(rm.y0, rm.y1); if (y - base > 0.15) C.solid(x0, base, a, x1, y - 0.12, b); }
}

/** The Grand Clock's camera boxes. Everything you see is the prop fo_clock, props/entry_clock.js. */
function grandClock(C, F) {
  const c = sOf(F, 0, 0);
  C.solidWall(F, c - 1.85, c - 1.02, 0, 9, 0, 0.62); C.solidWall(F, c + 1.02, c + 1.85, 0, 9, 0, 0.62); C.solidWall(F, c - 1.02, c + 1.02, 3.02, 9, 0, 0.6);
}
export const CLOCK_SOCKETS = [1.05, 1.5, 1.95].map(y => ({ x: 1.39, y, z: T + 0.5 }));

export function disc(B, mat, F, s, y, d, r, color, thick = 0.05, seg = 16) {
  B.surf(mat, (u, v) => { const a = u * TAU; return F.p(s + Math.cos(a) * r * (1 - v), y + Math.sin(a) * r * (1 - v), d); }, seg, 1, { color });
  if (thick) B.surf(mat, (u, v) => { const a = u * TAU; return F.p(s + Math.cos(a) * r, y + Math.sin(a) * r, d - thick + thick * v); }, seg, 1, { color });
}
function ringTube(B, mat, F, s, y, d, R, r, color, frac = 1) {
  B.tube(mat, Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU * frac; return [...F.p(s + Math.cos(a) * R, y + Math.sin(a) * R, d), r]; }), 5, { color });
}
function hands(B, mat, x, y, z, R, h, m, color) {
  for (const [a, L, w] of [[(h + m / 60) / 12 * TAU, R * 0.56, 0.06], [m / 60 * TAU, R * 0.86, 0.038]]) {
    const dx = Math.sin(a), dy = Math.cos(a);
    B.tube(mat, [[x - dx * R * 0.18, y - dy * R * 0.18, z, w * 0.5], [x + dx * L * 0.3, y + dy * L * 0.3, z, w * 0.6], [x + dx * L * 0.75, y + dy * L * 0.75, z, w * 0.9], [x + dx * L, y + dy * L, z, 0.004]], 4, { color });
  }
}

/** near [x, z, metres]: bays round this spot have somebody's nose in them, so their shelves get curved spines and bands. */
export function bookshelf(C, F, a, b, y0, y1, depth = 0.34, seed = 1, near = null) {
  const B = C.B; let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  F.patch(B, 'panel', a, b, y0, y1, 0.02, { color: [0.3, 0.25, 0.2], nv: 6 });
  const n = Math.max(1, Math.round((b - a) / 1.15)), w = (b - a) / n, rows = Math.floor((y1 - y0 - 0.2) / 0.52), rh = (y1 - y0 - 0.2) / rows, wood = [1.25, 1.05, 0.9];
  for (let i = 0; i <= n; i++) F.box(B, 'panel', Math.max(a, a + i * w - 0.045), Math.min(b, a + i * w + 0.045), y0, y1, 0, depth + 0.03, { color: wood });
  F.box(B, 'panel', a, b, y1 - 0.08, y1 + 0.06, 0, depth + 0.1, { color: [1.3, 1.1, 0.95] }); F.box(B, 'panel', a, b, y0, y0 + 0.14, 0, depth + 0.06);
  for (let r = 0; r < rows; r++) { const y = y0 + 0.14 + r * rh; F.box(B, 'panel', a, b, y - 0.035, y, 0, depth, { color: [1.35, 1.12, 0.95] }); }
  const [x, , z] = F.p(0, 0, 0); B.at({ x, y: F.o[1], z, ry: Math.atan2(-F.T[2], F.T[0]) * 180 / Math.PI }, () => { for (let i = 0; i < n; i++) { const c = F.p(a + (i + 0.5) * w, 0, 0), close = near && Math.hypot(c[0] - near[0], c[2] - near[1]) < near[2]; for (let r = 0; r < rows; r++) { const y = y0 + 0.14 + r * rh; shelfRow(B, R, a + i * w + 0.05, a + (i + 1) * w - 0.05, y, rh - 0.05, 0.02, depth - 0.03, { round: close && y < 2.4, low: y + rh < 1.9, pull: close && r === 2 && i === 0 ? a + w * 0.5 : undefined }); } } });
  C.solidWall(F, a, b, y0, y1, 0, depth);
}

function gear(B, mat, cx, cy, cz, R, teeth, th, color, normal = 'z') {
  const P = (x, y, z) => normal === 'z' ? [cx + x, cy + y, cz + z] : [cx - z, cy + y, cz + x];
  const prof = a => R * (1 + 0.09 * (Math.sin(a * teeth) > 0 ? 1 : -0.4)), seg = teeth * 6;
  const rim = (r0, r1, z) => B.surf(mat, (u, v) => { const a = (z < 0 ? u : -u) * TAU, r = (r1 < 0 ? prof(a) : r1) * v + r0 * (1 - v); return P(Math.cos(a) * r, Math.sin(a) * r, z); }, seg, 1, { color });
  rim(R * 0.74, -1, th / 2); rim(R * 0.74, -1, -th / 2); B.surf(mat, (u, v) => { const a = u * TAU, r = prof(a); return P(Math.cos(a) * r, Math.sin(a) * r, -th / 2 + th * v); }, seg, 1, { color });
  B.surf(mat, (u, v) => { const a = -u * TAU; return P(Math.cos(a) * R * 0.74, Math.sin(a) * R * 0.74, -th / 2 + th * v); }, 24, 1, { color });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; B.tube(mat, [[...P(0, 0, 0), th * 0.45], [...P(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78, 0), th * 0.35]], 4, { color }); }
  rim(0, R * 0.2, th / 2 + 0.03);
}
export { gear };

function dress(C, id, r, st, shell) {
  const B = C.B, { walls, shells } = shell, [x0, z0, x1, z1] = r.b, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = walls.H, top = r.y + r.h;
  const S = side => shells[side].F;
  const at = (side, world) => side === 'N' || side === 'S' ? sOf(S(side), world, S(side).o[2]) : sOf(S(side), S(side).o[0], world);
  const sc = (side, w, y = 2.15, o) => sconce(C, S(side), at(side, w), y, o);
  if (id === 'westhall') brokenCeiling(C, r, [0.75, 0.72, 0.68]); else if (OVERHEAD[id]) OVERHEAD[id](C, r, top); else if (id !== 'cellarstair' && id !== 'servstair') ceiling(C, r, st.ceil, id === 'cellar' || id === 'workshop' ? { color: [0.45, 0.42, 0.4] } : {});
  switch (id) {
    case 'foyer': {
      grandStairs(C); balcony(C); grandClock(C, S('N'));
      beams(C, r, 3, 3, 0.34, 0.24); rose(C, 0, top, 8, 1.7);
      chandelier(C, 0, 6.9, 8, top, 1.45, 10, 1.6, true);
      for (const side of 'NESW') { // first-floor string course
        const { sh } = shells[side]; sh.mould('panel', 4.6, [[0, -0.08], [0.06, -0.04], [0.04, 0.12], [0.11, 0.24], [0.11, 0.32], [0, 0.34]], { color: [1.2, 1.05, 0.95] });
        sh.mould('panel', 8.95 + 0.0, [[0, 0], [0.04, 0.03], [0, 0.07]], { color: [1.2, 1.05, 0.95] });
      }
     
      sc('W', 0.9); sc('W', 3.4); sc('E', 3.6); sc('E', 0.8);
      sc('W', 12.4, 1.9, { i: 0.8 }); sc('E', 12.4, 1.9, { i: 0.8 }); sc('S', -2.2, 2.2); sc('S', 2.2, 2.2);
      sc('W', 6.5, 6.6); sc('W', 10.5, 6.6); sc('E', 6.5, 6.6); sc('E', 10.5, 6.6); sc('S', -2.1, 6.9); sc('S', 2.1, 6.9);
      rug(C, -1.5, 1.4, 1.5, 12.6, 0, 'runner');
      break;
    }
    case 'parlor': {
      hearth(C, S('W'), at('W', 10), H, { paper: st.paper });
      beams(C, r, 2, 2, 0.18, 0.16); rose(C, cx, top, cz, 0.8); chandelier(C, cx, 3.4, cz, top, 0.72, 7, 0.9);
      rug(C, -16.6, 6.8, -9.6, 13.4, 0);
      sc('N', -16.6); sc('N', -9.4); sc('S', -13); sc('E', 7); sc('E', 11);
     
      break;
    }
    case 'dining': {
      hearth(C, S('N'), at('N', -11.55), H, { paper: st.paper, bare: true });
      beams(C, r, 0, 4, 0.24, 0.22);
      for (const z of [-4.4, 0.6]) { rose(C, cx, top, z, 0.55); chandelier(C, cx, 3.35, z, top, 0.62, 6, 0.65); }
      rug(C, -15.6, -6, -10.4, 2.4, 0);
      sc('N', -17.3); sc('W', -1.2); sc('E', -5); sc('E', -1.5); sc('S', -16.6); sc('S', -9.6);
      break;
    }
    case 'kitchen': {
      hearth(C, S('W'), at('W', -13.6), H, { range: true });
      beams(C, r, 0, 4, 0.26, 0.24, [0.7, 0.6, 0.5]);
      for (const z of [-18, -10.5]) bareBulb(C, cx, 3.45, z, top, 1.3);
      sc('E', -14, 2.4); sc('S', -17.4, 2.4); sc('N', -10.4, 2.4);
      break;
    }
    case 'cellar': {
      for (let x = x0 + 2.8; x < x1 - 1; x += 3.6) { // brick arch ribs and pilasters
        const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, z = z0 + T + (z1 - z0 - 2 * T) * t; pts.push([x, -5 + 2.55 + Math.sin(t * Math.PI) * 1.55, z, 0.19]); }
        B.tube('brick', pts, 6, { color: [0.85, 0.8, 0.8] });
        for (const z of [z0 + T, z1 - T - 0.3]) { if (Math.abs(x + 20.5) < 1.4 && z < 0) continue; B.box('brick', x - 0.28, -5, z, x + 0.28, -2.4, z + 0.3); B.box('stone', x - 0.34, -2.5, z - 0.04, x + 0.34, -2.32, z + 0.34); }
      }
      for (const [z, y, rr] of [[-7.4, -1.6, 0.09], [-7.55, -2.0, 0.05], [7.5, -1.5, 0.12]]) B.tube('copper', [[x0 + 0.3, y, z, rr], [x1 - 0.3, y, z, rr]], 7);
      for (const x of [-17, -12]) { B.tube('copper', [[x, -1.6, -7.4, 0.07], [x, -5, -7.4, 0.07]], 7); ringTube(B, 'brass', S('N'), at('N', x), 5 - 1.7, 0.55, 0.22, 0.028, [1.1, 0.5, 0.3]); }
      for (const [x, z] of [[-18.6, -5.9], [-13, 2.4], [-10.5, -5.4], [-17.2, 2.3], [-14.2, -1.4], [-18.4, 6.2], [-10.8, 5.6]]) bareBulb(C, x, -1.9, z, top, 1.7);
      sc('E', 0, 2.2); sc('W', 0, 2.2);
      C.cold(id);
      break;
    }
    case 'servstair': case 'cellarstair': stairwell(C, id, r, shell); break;
    case 'westhall': case 'easthall': {
      beams(C, r, 0, id === 'westhall' ? 7 : 4, 0.14, 0.14);
      rug(C, cx - 0.85, z0 + 0.6, cx + 0.85, z1 - 0.6, r.y, 'runner', id === 'easthall' ? [0.5, 0.75, 1.1] : undefined);
      const zs = id === 'westhall' ? [-6.5, 2, 7.2, 13] : [2.5, 6, 11.5];
      zs.forEach((z, i) => sc(id === 'westhall' ? (i & 1 ? 'E' : 'W') : (i & 1 ? 'W' : 'E'), z, 2.1, { i: 1.5, r: 6.5 }));
      for (const z of id === 'westhall' ? [-3, 8] : [8]) bareBulb(C, cx, top - 0.8, z, top, 1.1, true);
      break;
    }
    case 'nursery': case 'piproom': {
      chandelier(C, cx, r.y + 3.3, cz, top, 0.55, 5, 0.9);
      let s = id === 'nursery' ? 7 : 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      if (id === 'nursery') nurseryPaper(C, st, shells); // Pip's ceiling stars spell the lullaby on the bed side (prop pr_song); these are the leftovers
      else for (let i = 0; i < 26; i++) { const x = x0 + 5.4 + R() * (x1 - x0 - 6), z = z0 + 0.6 + R() * (z1 - z0 - 1.2), k = 0.03 + R() * 0.05;
        B.quad('glowA', [x - k, top - 0.012, z], [k, 0, -k], [k, 0, k], { color: [0.55, 0.62, 0.4], cell: 9 }); }
      // paper moon and star mobile
      const mx = cx + 2.4, mz = cz - 1.6; B.tube('brass', [[mx - 0.8, top - 0.5, mz, 0.008], [mx + 0.8, top - 0.5, mz, 0.008]], 3); B.tube('brass', [[mx, top - 0.5, mz, 0.006], [mx, top, mz, 0.006]], 3);
      for (let i = 0; i < 5; i++) { const x = mx - 0.8 + i * 0.4, y = top - 0.85 - (i % 2) * 0.3; B.tube('brass', [[x, top - 0.5, mz, 0.003], [x, y, mz, 0.003]], 3); B.lathe('glowB', x, y, mz, [[0, -0.09], [0.075 + (i === 2) * 0.04, 0], [0, 0.09]], 5, { color: [0.9, 0.65, 0.25] }); }
      if (id === 'nursery') { for (let i = 0; i < 9; i++) B.lathe('linen', cx, r.y + 0.004, cz, [[2.7 - i * 0.29, 0], [2.68 - i * 0.29, 0.016], [2.44 - i * 0.29, 0.016]], 36, { color: i % 3 === 0 ? [0.95, 0.5, 0.08] : i % 3 === 1 ? [1.25, 1.15, 1.0] : [0.13, 0.28, 0.46] }); // braided rag rug
        sc('N', -20); sc('N', -13.5); sc('E', 13); sc('E', 5); for (const x of [-18.4, -13.8]) C.lamp(x, r.y + 2.0, 11.4, [1, 0.84, 0.64], 2.6, 4.4, 1); } // over the row of beds
      else { rug(C, cx - 2.2, cz - 2.2, cx + 2.2, cz + 2.2, r.y, 'carpet', [1.8, 1.4, 1.5]); sc('S', -21); sc('S', -13.5); sc('E', -7); sc('E', 0); }
      break;
    }
    case 'odette': {
      hearth(C, S('E'), at('E', 8), H, { paper: st.paper });
      beams(C, r, 2, 3, 0.16, 0.14); rose(C, cx, top, cz, 0.9); chandelier(C, cx, r.y + 3.2, cz, top, 0.78, 8, 0.95);
      sc('W', 3.5); sc('W', 12.5); sc('N', 15.3); sc('N', 18.6); sc('S', 17); C.lamp(19.4, 7.3, 3.0, [1, 0.68, 0.5], 2.8, 4.6, 1); // the swan bed, seen from the door
      break;
    }
    case 'library': {
      for (const side of ['N', 'E', 'S', 'W', 'cutN', 'cutE']) {
        const { sh, F } = shells[side];
        for (const [a, b] of sh.gaps(0, 3.9, 0.3)) {
          let segs = [[a, b]];
          if (side === 'E') { const h = at('E', 8); segs = [[a, Math.min(b, h - 1.45)], [Math.max(a, h + 1.45), b]]; }
          for (const [p, q] of segs) if (q - p > 0.7) bookshelf(C, F, p + 0.04, q - 0.04, 0, 3.75, 0.32, Math.floor(p * 97) + side.charCodeAt(0) * 31, [8, 2, 3.7]);
        }
      }
      hearth(C, S('E'), at('E', 8), H, { paper: 'panel' });
      for (const [side, p, q] of [['N', 12.6, 20.5], ['E', 1.4, 6.45], ['E', 9.62, 15.48], ['W', 3.3, 10.0]]) { const F = S(side), u = at(side, p), v = at(side, q), lo = Math.min(u, v), hi = Math.max(u, v); C.solidWall(F, lo, hi, 2.4, 3.45, 0, 1.25); const k = F.p(lo, 2.5, 0.4), m = F.p(hi, 2.54, 1.15); C.solid(...[0, 1, 2].map(i => Math.min(k[i], m[i])), ...[0, 1, 2].map(i => Math.max(k[i], m[i]))); } // the upper walks (prop bookwalk): the camera stays out, and they shade what is under them
      beams(C, r, 3, 3, 0.2, 0.18); rose(C, cx, top, cz, 0.8); chandelier(C, cx, 3.3, cz, top, 0.75, 8, 1.0);
      rug(C, 10.4, 3.4, 17.6, 9.8, 0, 'carpet', [0.9, 1.2, 1.0]);
      C.solid(...[r.cut[0], 0, r.cut[1] - T, r.cut[2] + T, r.h, r.cut[3]]); // the guest room stands in that corner
      sc('N', 7.58, 2.3, { i: 2.4, r: 5.5 }); bareBulb(C, 15.75, 2.12, 1.0, 2.38, 3.2, true); C.lamp(14.6, 1.7, 2.3, ELEC, 1.8, 4.5, 1); // two pools: the case by the door, and the alcove under the upper walk where the ladder stands
      C.lamp(18.1, 1.5, 8, WARM, 2.6, 5.5, 1); C.lamp(19.2, 1.7, 13, ELEC, 2.6, 5, 1); // the two chairs by the fire, and the little desk in the far corner
     
      break;
    }
    case 'guestroom': {
      beams(C, r, 2, 0, 0.16, 0.16); rose(C, cx, top, cz, 0.6);
      rug(C, 7.9, 13.35, 10.7, 15.2, 0, 'carpet', [1.1, 0.95, 0.8]);
      sc('N', 9.55, 2.25, { i: 1.3, r: 4.6 });
      break;
    }
    case 'gallery': {
      galleryArches(C, r);
      rug(C, cx - 0.8, z0 + 0.7, cx + 0.8, z1 - 0.7, 0, 'runner');
      for (const z of [-7.85, -13.2]) sc('E', z, 2.35);
      for (const z of [-5.75, -11.45, -14.9]) sc('W', z, 2.35);
      for (const z of [-15, -6]) bareBulb(C, cx, 3.8, z, top, 1.1, true);
      for (const { sh } of Object.values(shells)) sh.mould('brass', 3.55, [[0, 0], [0.035, 0.015], [0, 0.04]]);
      break;
    }
    case 'ballroom': {
      rose(C, 15.5, top, -10, 1.4); chandelier(C, 15.5, 6.0, -10, top, 1.25, 10, 1.5); // the other one is on the floor: prop ba_fallen
      rose(C, 20, top, -10, 0.7); chandelier(C, 20, 6.7, -10, top, 0.7, 6, 0.6);
      const pil = (side, w) => { const F = S(side), s = at(side, w), gold = [1.15, 1, 0.75]; if (s < 0.2 || s > F.L - 0.2) return;
        F.box(B, 'stone', s - 0.32, s + 0.32, 0, 1.3, 0, 0.2, { color: [1.2, 1.15, 1.05] }); F.box(B, 'linen', s - 0.23, s + 0.23, 1.3, 6.9, 0, 0.13, { color: [1.1, 1.05, 0.95] });
        for (const u of [-0.12, 0, 0.12]) F.box(B, 'brass', s + u - 0.012, s + u + 0.012, 1.6, 6.5, 0.13, 0.145);
        F.box(B, 'brass', s - 0.3, s + 0.3, 6.9, 7.1, 0, 0.21, { color: gold }); F.box(B, 'stone', s - 0.36, s + 0.36, 7.1, 7.3, 0, 0.27);
      };
      for (const x of [11.55, 15.8, 20.2, 24.5, 28.45]) { if (x !== 20.2) pil('N', x); pil('S', x); }
      for (const z of [-19.4, -13.1, -6.9, -0.6]) pil('E', z);
      for (const x of [15.8, 20.2, 24.5]) { if (x !== 20.2) sc('N', x, 2.6, { i: 1.0 }); sc('S', x, 2.6, { i: 1.0 }); }
      sc('E', -13.1, 2.6); sc('E', -6.9, 2.6); sc('W', -10.5, 2.6); sc('W', -2, 2.6); sc('W', -18.6, 2.6);
      break;
    }
    case 'workshop': {
      beams(C, r, 4, 1, 0.26, 0.22, [0.8, 0.65, 0.5]);
      for (const [x, z] of [[-5.7, -3.4], [2.6, -9.6]]) bareBulb(C, x, 3.15, z, top, 3.2);
      sc('E', -9.6); sc('W', -7.3); buildWorkshop(C);
      break;
    }
  }
}

/** Nursery wallpaper: cream stripes on dusty rose, and a painted parade above the rail. Every animal in it is walking to Pip's door. */
function nurseryPaper(C, st, shells) {
  for (const [side, { F, sh, ops }] of Object.entries(shells)) {
    const w = 0.4, n = Math.round(F.L / w);
    for (let i = 0; i < n; i += 2) { const a = i * F.L / n, b = a + 0.17, H = 4.1, cut = ops.filter(q => q.s1 + 0.16 > a && q.s0 - 0.16 < b); let y = st.wains + 0.09; for (const q of cut) { if (q.y0 - 0.1 > y) F.patch(C.B, 'linen', a, b, y, q.y0 - 0.1, 0.003, { color: [0.55, 0.72, 0.98], nu: 1 }); y = q.y1 + 0.28; } if (y < H) F.patch(C.B, 'linen', a, b, y, H, 0.003, { color: [0.55, 0.72, 0.98], nu: 1 }); }
    const r = C.paint?.('parade', 288, 40, parade); if (!r) continue;
    const door = side === 'N' ? sOf(F, -17, F.o[2]) : side === 'W' ? F.L : side === 'E' ? 0 : F.L / 2; // nearest way to the door
    for (const [a, b] of sh.gaps(1.1, 1.5, 0.2)) { const k = Math.max(1, Math.round((b - a) / 1.7)); for (let i = 0; i < k; i++) { const p = a + (b - a) * i / k, q = p + (b - a) / k, right = (p + q) / 2 < door; F.patch(C.B, 'decal', p, q, 1.13, 1.13 + (q - p) / 288 * 40, 0.006, { nu: 3, nv: 1, uv: (u, v) => [right ? r[0] + (r[2] - r[0]) * u : r[2] - (r[2] - r[0]) * u, r[1] + (r[3] - r[1]) * v] }); } }
  }
}
function parade(g, W, H) { // rabbit, goose, bear, mouse, hedgehog, fox: heads right, one round white eye each
  const E = (x, y, a, b, c, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); }, leg = (x, c) => { g.fillStyle = c; g.fillRect(x, H - 10, 3, 8); }, eye = (x, y) => { E(x, y, 2.6, 2.6, '#f4ecd8'); E(x + 0.9, y, 1.2, 1.4, '#1c1210'); };
  g.fillStyle = 'rgba(90,40,40,.5)'; g.fillRect(0, H - 2.4, W, 1.6); const c = ['#6b4a3a', '#8a7f74', '#4e3428', '#6a6470', '#5a4632', '#8c4a2c'];
  for (const x of [14, 26]) leg(x, c[0]); E(20, 24, 12, 8, c[0]); E(33, 17, 6.5, 6, c[0]); E(30, 6, 2, 7, c[0], -0.2); E(34, 6, 2, 7, c[0], 0.1); E(8, 21, 3, 3, '#e6d8c4'); eye(35, 16);
  for (const x of [66, 72]) leg(x, '#b8743a'); E(68, 24, 13, 7, c[1]); E(81, 14, 2.6, 11, c[1], 0.2); E(84, 6, 5, 4, c[1]); E(90, 7, 4, 1.6, '#b8743a'); eye(85, 5);
  for (const x of [106, 114, 124, 130]) leg(x, c[2]); E(118, 21, 16, 11, c[2]); E(136, 14, 8, 7.5, c[2]); E(131, 7, 3, 3, c[2]); E(143, 16, 4, 3, '#8a6a52'); eye(138, 12);
  for (const x of [164, 174]) leg(x, c[3]); E(169, 26, 10, 6.5, c[3]); E(180, 21, 5.5, 5, c[3]); E(176, 15, 4, 4, '#a08c94'); g.strokeStyle = c[3]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(160, 26); g.quadraticCurveTo(152, 18, 150, 28); g.stroke(); eye(182, 20);
  for (const x of [204, 214]) leg(x, c[4]); g.fillStyle = c[4]; g.beginPath(); g.moveTo(194, 32); for (let i = 0; i <= 9; i++) { const a = Math.PI * (1 - i / 9); g.lineTo(209 + Math.cos(a) * 18, 30 - Math.sin(a) * 19); g.lineTo(209 + Math.cos(a - 0.15) * 13, 31 - Math.sin(a - 0.15) * 13); } g.fill(); E(222, 27, 8, 5, '#a8855e'); eye(223, 25);
  for (const x of [250, 270]) leg(x, c[5]); E(260, 24, 13, 7, c[5]); E(244, 20, 9, 3.6, c[5], 0.5); E(275, 16, 7, 5.6, c[5]); E(271, 8, 2.4, 4, c[5]); E(277, 8, 2.4, 4, c[5]); E(283, 18, 4, 2.2, '#e6d8c4'); eye(277, 15);
}

export function bareBulb(C, x, y, z, ceil, i = 1.2, lantern = false) {
  const B = C.B;
  B.tube('brass', [[x, y + 0.14, z, 0.008], [x, ceil, z, 0.008]], 3);
  if (lantern) { B.lathe('brass', x, y, z, [[0.03, -0.19], [0.13, -0.15]], 6); B.lathe('brass', x, y, z, [[0.15, 0.15], [0.02, 0.27]], 6); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; B.tube('brass', [[x + Math.sin(a) * 0.13, y - 0.15, z + Math.cos(a) * 0.13, 0.008], [x + Math.sin(a) * 0.15, y + 0.15, z + Math.cos(a) * 0.15, 0.008]], 3); } }
  else B.lathe('brass', x, y, z, [[0.05, 0.07], [0.02, 0.15]], 6);
  B.lathe('glowE', x, y, z, [[0, -0.1], [0.06, -0.05], [0.055, 0.03], [0, 0.09]], 7, { color: [3.2, 2.2, 1.2] });
  C.halo(x, y, z, 1.3, 'electric', 0.55); C.lamp(x, y - 0.15, z, ELEC, i, 7.5, 1);
}

function stairwell(C, id, r, shell) {
  const B = C.B, rm = C.ramps.find(q => q.room === id), [x0, z0, x1, z1] = rm.b, N = 22;
  const run = (z1 - z0) / N, rise = (rm.y1 - rm.y0) / N, a = x0 + T, b = x1 - T;
  for (let i = 0; i < N; i++) {
    const za = z0 + i * run, zb = za + run, y = rm.y0 + rise * (i + 0.5);
    B.quad('flag', [a, y, zb], [b - a, 0, 0], [0, 0, -run], { cell: 0.8 });
    const py = i ? y - rise : rm.y0;
    if (rise > 0) B.quad('stone', [b, py, za], [a - b, 0, 0], [0, y - py, 0], { color: [0.45, 0.42, 0.4], cell: 0.9 });
    else B.quad('stone', [a, y, za], [b - a, 0, 0], [0, py - y, 0], { color: [0.45, 0.42, 0.4], cell: 0.9 });
    B.box('stone', a, y - 0.05, rise > 0 ? za - 0.03 : zb - 0.03, b, y, rise > 0 ? za : zb, { color: [0.8, 0.76, 0.72], skip: rise > 0 ? 'xXZy' : 'xXzy' });
  }
  for (const x of [a + 0.07, b - 0.07]) {
    B.tube('brass', [[x, rm.y0 + 0.95, z0, 0.035], [x, rm.y1 + 0.95, z1, 0.035]], 6);
    for (let k = 0; k <= 4; k++) { const t = k / 4, y = rm.y0 + (rm.y1 - rm.y0) * t + 0.95; B.tube('brass', [[x < (a + b) / 2 ? a : b, y - 0.1, z0 + (z1 - z0) * t, 0.015], [x, y, z0 + (z1 - z0) * t, 0.012]], 4); }
  }
  const cx = (x0 + x1) / 2;
  if (id === 'servstair') {
    B.quad('oak', [a, 5, -9 - T], [b - a, 0, 0], [0, 0, -(0.5 - T)]);
    B.box('panel', a, 4.7, -9.5, b, 5, -9.15, { skip: 'YZxX' });
    ceiling(C, r, 'plaster'); beams(C, r, 0, 5, 0.2, 0.18);
    sconce(C, shell.shells.W.F, sOf(shell.shells.W.F, r.b[0], -20), 2.3); sconce(C, shell.shells.E.F, sOf(shell.shells.E.F, r.b[2], -13), 5.2);
    bareBulb(C, cx, 7.6, -13, r.y + r.h, 1.0, true);
    bareBulb(C, cx, 3.62, -16.95, 4.34, 1.5, true); // the staff's own lamp, on the first tie beam: the lower half of the climb is warm, the upper half is not
  } else {
    stairVault(C, r);
    B.quad('flag', [a, -5, -8 - T], [b - a, 0, 0], [0, 0, -(0.5 - T)]);
    const F = shell.shells.E.F, W = shell.shells.W.F;
    sconce(C, W, sOf(W, r.b[0], -18.6), 7.2); sconce(C, F, sOf(F, r.b[2], -12.6), 4.35);
    bareBulb(C, cx, cellarStep(-12.5) + 2.8, -12.5, cellarStep(-12.5) + 3.33, 1.3, true); // over everyone's head, never on the line you walk
    C.cold(id);
  }
}

// ------------------------------------------------------------------------------------------------
/** only: build just these rooms (dev viewers). */
export function buildMansion(mapdata, matlib, paint, { only = null } = {}) {
  const { ROOMS, DOORS, RAMPS } = mapdata;
  const B = new Builder(0.55); B.uvScale = matlib.tileSizes();
  const ids = Object.keys(ROOMS), index = Object.fromEntries(ids.map((k, i) => [k, i]));
  const out = { ids, index, lamps: [], flames: [], halos: [], embers: [], cold: new Set(), solids: {}, fixtures: [], dials: [], animated: [], doors: {}, rooms: {}, extraLamps: [], meshes: [], furniture: {}, propBase: FURNITURE.map(f => f.y) };
  { const at = Object.fromEntries(FURNITURE.map((f, i) => [f.id, i])); for (const c of COLLIDERS) if (!c.flag && !c.on) (out.furniture[c.room] ||= []).push([...c.b, 0, at[c.id], FURNITURE[at[c.id]]?.type === '_block' && c.b[3] - c.b[0] > 6]); } // [8]: an invisible barrier along a wall, no shadow
  const C = {
    B, id: null, ramps: RAMPS,
    // Before the power is back the house is moon blue and ink black. Fires, candles and gas wake with the power (channel 1); a hearth keeps a red
    // breath of coals. o.keep: a warm light that always burns. Only night-lights and the things players are meant to find get one.
    lamp(x, y, z, c, i, r, ch, o = {}) {
      const L = { room: C.id, x, y, z, c, i, r, ch, ...o }; if (ch || o.keep || o.window || o.sun || c[0] <= c[2]) { out.lamps.push(L); return; }
      out.lamps.push({ ...L, ch: 1 }); if (o.hearth) out.lamps.push({ ...L, c: [1, 0.2, 0.05], i: i * 0.2, r: r * 0.6 });
    },
    flame(x, y, z, size, channel) { out.flames.push({ room: C.id, x, y, z, size, channel }); },
    halo(x, y, z, size, channel, k = 0.5) { out.halos.push({ room: C.id, x, y, z, size, channel, k }); },
    ember(p) { out.embers.push({ room: C.id, x: p[0], y: p[1], z: p[2] }); },
    cold(id) { out.cold.add(id); },
    solid(x0, y0, z0, x1, y1, z1, seeThrough = 0) { (out.solids[C.id] ||= []).push([x0, y0, z0, x1, y1, z1, seeThrough]); },
    solidWall(F, s0, s1, y0, y1, d0, d1) { const a = F.p(s0, y0, d0), b = F.p(s1, y1, d1); C.solid(...[0, 1, 2].map(i => Math.min(a[i], b[i])), ...[0, 1, 2].map(i => Math.max(a[i], b[i])), 1); }, // wall-hugging: camera only
    fixture(type, p, w, d) { out.fixtures.push({ type, room: C.id, x: p[0], y: p[1], z: p[2], w, d }); },
    dial(x, y, z, R, n, opts) { out.dials.push({ room: C.id, x, y, z, R, n, ...opts }); },
    animate(obj, fn) { out.animated.push({ room: C.id, obj, fn }); },
    index, matlib, paint: paint?.add,
  };
  for (const [id, r] of Object.entries(ROOMS)) {
    if (only && !only.includes(id)) continue;
    C.id = id; B.setRoom(id, index[id]);
    if (id === 'glasshouse') { buildGlasshouse(C, r, mapdata); continue; } if (id === 'maze') { buildMaze(C, r, mapdata); continue; } if (id === 'den') { buildDen(C, r, mapdata); continue; }
    if (id === 'yard') { buildYard(C, r, mapdata); continue; }
    if (id === 'tower') { buildTower(C, r); continue; }
    const st = STYLE[id] || STYLE[r.style] || STYLE.hall, shell = shellRoom(C, id, r, st, DOORS);
    const tile = B.uvScale[st.ceil]; if (id === 'cellar') B.uvScale[st.ceil] = st.paperTile; dress(C, id, r, st, shell); B.uvScale[st.ceil] = tile; // the vault is built of the same bricks as the walls
    for (const rm of RAMPS) if (rm.room === id && rm.kind === 'grand') rampSolids(C, rm);
  }
  // meshes
  const group = new THREE.Group(); group.name = 'mansion';
  for (const id of ids) { const g = new THREE.Group(); g.name = id; g.matrixAutoUpdate = false; out.rooms[id] = g; group.add(g); }
  const CAST = new Set(['foyer', 'tower', 'yard', 'maze', 'glasshouse']); // rooms whose own structure is worth a flashlight shadow; elsewhere only furniture casts
  const addMesh = (room, name, geometry, prop) => {
    const m = new THREE.Mesh(geometry, matlib.get(name)); m.matrixAutoUpdate = false; m.userData = { room, mat: name }; m.name = room + ':' + name + (prop ? ':props' : '');
    m.receiveShadow = !UNLIT.has(name); m.castShadow = name === 'solid' && (prop || CAST.has(room)); m.renderOrder = { shaft: 6, mirror: 2, decal: 1, fineDecal: 1, glass: 4 }[name] || 0;
    out.rooms[room].add(m); out.meshes.push(m); return m;
  };
  for (const g of B.geometries()) addMesh(g.room, g.mat, g.geometry);
  // furniture: standing pieces merge per room, moving pieces and door leaves go into shared batches
  const PB = new Builder(1.2), parts = createParts(matlib); PB.uvScale = B.uvScale; C.B = PB;
  const built = buildProps(C, FURNITURE, { parts, paint, only }), loose = buildProps(C, ITEMS_PLACED, { parts, paint, only }); C.B = B;
  Object.assign(built.props, loose.props); built.missing.push(...loose.missing); built.updaters.push(...loose.updaters, ...runItems(loose.props, ids, Object.fromEntries(ids.map((id, i) => [id, i])))); out.props = built.props; out.updaters = built.updaters; out.missing = built.missing; out.parts = parts;
  for (const g of PB.geometries()) addMesh(g.room, g.mat, g.geometry, true); PB.empty();
  // fake reflections: mirrored copies of the bright things below polished floors and behind the ballroom mirrors
  const reflect = (room, mats, axis, plane, slot) => {
    const whole = !mats && out.meshes.filter(m => m.userData.room === room && !m.name.endsWith(':props') && !['mirror', 'shaft'].includes(m.userData.mat) && !m.userData.bakeFrom).map(m => ({ mat: m.userData.mat, geometry: m.geometry }));
    for (const g of whole || B.geometries(b => b.room === room && mats.includes(b.mat))) {
      if (!whole) { const src = new THREE.Mesh(g.geometry, matlib.get(g.mat)); src.userData = { room, mat: g.mat }; out.meshes.push(src); } // baked, never drawn: the copy borrows its light
      const geo = g.geometry.clone(), p = geo.attributes.position.array, n = geo.attributes.normal.array, k = axis === 'y' ? 1 : 2;
      for (let i = 0; i < p.length / 3; i++) { p[i * 3 + k] = 2 * plane - p[i * 3 + k]; n[i * 4 + k] *= -1; }
      const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
      if (slot) { // through the mirrors nobody can see what faces away from them, nor crumbs under 12 cm
        const keep = [], P3 = i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]; for (let i = 0; i < ix.length; i += 3) { const a = P3(ix[i]), b = P3(ix[i + 1]), c = P3(ix[i + 2]), u = b.map((v, q) => v - a[q]), w = c.map((v, q) => v - a[q]), nx = u[1] * w[2] - u[2] * w[1], ny = u[2] * w[0] - u[0] * w[2], nz = u[0] * w[1] - u[1] * w[0], l = Math.hypot(nx, ny, nz) || 1; if (nz / l > 0.75 || Math.max(Math.hypot(...u), Math.hypot(...w)) < 0.12) continue; keep.push(ix[i], ix[i + 1], ix[i + 2]); }
        geo.setIndex(keep);
      }
      if (slot) { const am = geo.attributes.aMat; if (am) for (let i = 0; i < am.count; i++) am.setY(i, slot); }
      geo.computeBoundingSphere(); geo.computeBoundingBox(); const m = addMesh(room, g.mat, geo); m.userData.bakeFrom = g.geometry;
      if (slot) { m.castShadow = false; out.past.group.add(m); }
    }
  };
  if (!only || only.includes('foyer')) reflect('foyer', ['window', 'glowE', 'glowB'], 'y', 0);
  if (!only || only.includes('ballroom')) { out.past = { plane: -0.02 - T, group: new THREE.Group() }; out.past.group.name = 'past'; group.add(out.past.group); reflect('ballroom', null, 'z', out.past.plane, PAST_ROOM); reflect('ballroom', ['window', 'glowE', 'glowB'], 'y', 0); }
  // doors
  for (const d of DOORS) out.doors[d.id] = d.kind === 'arch' ? { def: d, open: 1, leaf: false } : buildDoor(d, ROOMS, matlib, parts, index);
  parts.finish(group); B.empty(); // the loose lists are packed now; keeping them would cost a phone 85 MB
  out.group = group;
  return out;
}

/** A flashlight shadow does not need every triangle: floors, snow, crumbs under 3 cm and anything far overhead stay out of it. Casting triangles go to the front of the index. */
export function thriftyShadow(m, r) {
  const g = m.geometry, ix = g.index?.array, p = g.attributes.position.array; if (!ix) return;
  const base = r.low ?? r.y, tall = r.outdoor ? base + 4.6 : base + 9, tiny = r.style === 'ballroom' ? 0.13 : 0.06, rest = new ix.constructor(ix.length); let cast = 0, left = 0;
  for (let i = 0; i < ix.length; i += 3) {
    const A = ix[i], B = ix[i + 1], C = ix[i + 2], a = A * 3, b = B * 3, c = C * 3, low = Math.min(p[a + 1], p[b + 1], p[c + 1]), high = Math.max(p[a + 1], p[b + 1], p[c + 1]);
    const ab = edge(p, a, b), flat = high - base < 0.06 || r.outdoor && high < 0.6 && high - low < 0.12 && ab > 0.6;
    if (low > tall || flat || Math.max(ab, edge(p, b, c), edge(p, a, c)) < tiny) { rest[left++] = A; rest[left++] = B; rest[left++] = C; } else { ix[cast++] = A; ix[cast++] = B; ix[cast++] = C; }
  }
  ix.set(rest.subarray(0, left), cast); if (!cast) { m.castShadow = false; return; }
  shadowRange(m, g, cast);
}
const edge = (p, u, v) => Math.max(Math.abs(p[u] - p[v]), Math.abs(p[u + 1] - p[v + 1]), Math.abs(p[u + 2] - p[v + 2]));
// Its own function on purpose: a small function made inside thriftyShadow would keep every point and index of the room in memory for as long as the house stands.
function shadowRange(m, g, n) { m.onBeforeShadow = () => g.setDrawRange(0, n); m.onAfterShadow = () => g.setDrawRange(0, Infinity); }
