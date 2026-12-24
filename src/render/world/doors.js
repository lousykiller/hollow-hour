// Animated door leaves, one builder per kind. Leaves are lit by the probe grid so they match both rooms.
import * as THREE from 'three';
import { Builder } from './geo.js';
import { shelfRow } from './books.js';

function panelLeaf(B, w, h, kind, mirrored) {
  const th = 0.045;
  if (kind === 'bookcase') {
    B.box('panel', 0, 0, -0.04, w, h, 0.04);
    // both faces are real shelves. On the library side one red book is half out, as if somebody had just had a hand on it
    let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, wood = [1.25, 1.05, 0.9];
    for (const sg of [-1, 1]) B.at(sg > 0 ? {} : { x: w, ry: 180 }, () => { for (let r = 0; r < 5; r++) {
      const y = 0.14 + r * (h - 0.2) / 5; B.box('panel', 0.06, y - 0.04, 0.04, w - 0.06, y, 0.135, { color: wood, skip: 'xXz' }); shelfRow(B, R, 0.07, w - 0.07, y, (h - 0.2) / 5 - 0.055, 0.04, 0.125, { round: true, tone: 1.7, low: y < 1.2, pull: r === 2 ? 0.62 : undefined });
    } B.box('panel', 0.0, h - 0.06, 0.04, w, h, 0.15, { color: wood, skip: 'zxX' }); });
    for (const x of [0.02, w - 0.06]) B.box('panel', x, 0, -0.14, x + 0.04, h, 0.14, { color: [1.25, 1.05, 0.9] });
    return;
  }
  if (kind === 'plain') {
    const n = Math.round(w / 0.24);
    for (let i = 0; i < n; i++) B.box('panel', i * w / n + 0.004, 0.005, -th, (i + 1) * w / n - 0.004, h - 0.005, th, { color: [1.2 + (i & 1) * 0.25, 1.1 + (i & 1) * 0.2, 1] });
    for (const y of [0.35, h - 0.5]) for (const sg of [-1, 1]) B.box('soot', 0, y, sg > 0 ? th : -th - 0.014, w * 0.8, y + 0.09, sg > 0 ? th + 0.014 : -th, { color: [1.3, 1.3, 1.4] });
  } else {
    B.box('panel', 0.005, 0.005, -th, w - 0.005, h - 0.005, th, { color: [1.05, 0.9, 0.8] });
    const rows = [[0.22, h * 0.3], [h * 0.36, h * (kind === 'swing' ? 0.62 : 0.72)], [h * 0.78, h - 0.16]];
    for (const [y0, y1] of rows) for (const sg of [-1, 1]) {
      if (kind === 'swing' && y0 > h * 0.75) continue;
      const face = (i, t, col) => B.box('panel', 0.13 + i, y0 + i, sg > 0 ? th : -th - t, w - 0.13 - i, y1 - i, sg > 0 ? th + t : -th, { color: col, skip: sg > 0 ? 'z' : 'Z' });
      face(0, 0.012, [1.5, 1.25, 1.05]); face(0.045, 0.022, [0.85, 0.7, 0.6]);
    }
  }
  // furniture
  const kx = w - 0.13;
  for (const sg of [-1, 1]) {
    const z0 = sg > 0 ? th : -th - 0.012, z1 = sg > 0 ? th + 0.012 : -th;
    B.box('brass', kx - 0.045, 0.92, z0, kx + 0.045, 1.2, z1);
    B.tube('brass', [[kx, 1.06, sg * th, 0.014], [kx, 1.06, sg * (th + 0.05), 0.016], [kx, 1.06, sg * (th + 0.07), 0.045], [kx, 1.06, sg * (th + 0.1), 0.028]], 7);
    B.box('brass', 0.08, 0.04, z0, w - 0.08, 0.17, z1, { color: [0.8, 0.7, 0.5] });
    if (kind === 'swing') {
      const cy = h * 0.775; B.tube('brass', Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [w / 2 + Math.cos(a) * 0.29, cy + Math.sin(a) * 0.29, sg * (th + 0.01), 0.036]; }), 5);
      B.surf('glowA', (u, v) => { const a = u * sg * Math.PI * 2, r = 0.285 * (1 - v); return [w / 2 + Math.cos(a) * r, cy + Math.sin(a) * r, sg * (th + 0.006)]; }, 18, 4, { color: ([x, y]) => { const k = Math.max(0, 1 - Math.hypot(x - w / 2, y - cy + 0.1) / 0.42); return [0.25 + 1.2 * k, 0.08 + 0.68 * k * k, 0.03 + 0.18 * k * k * k]; } });
      // the stove is lit on the other side: a warm round window, high enough to see over the chairs, with the ladles hanging against it
      const zz = sg * (th + 0.012), bit = (x0, y0, x1, y1) => B.box('soot', w / 2 + x0, cy + y0, zz - 0.003, w / 2 + x1, cy + y1, zz + 0.003, { color: [0.3, 0.2, 0.2] });
      bit(-0.012, -0.28, 0.012, 0.28); bit(-0.28, 0.02, 0.28, 0.044); for (const [x, l, r] of [[-0.15, 0.15, 0.04], [0.1, 0.1, 0.055], [0.19, 0.17, 0.03]]) { bit(x - 0.005, 0.02 - l, x + 0.005, 0.02); B.surf('soot', (u, v) => { const a = u * sg * Math.PI * 2, q = r * (1 - v); return [w / 2 + x + Math.cos(a) * q, cy + 0.02 - l + Math.sin(a) * q * 0.8, zz + sg * 0.004]; }, 9, 1, { color: [0.3, 0.2, 0.2] }); }
    }
    if (kind === 'clock') {
      const cy = h * 0.66; B.tube('brass', Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [w / 2 + Math.cos(a) * 0.55, cy + Math.sin(a) * 0.55, sg * (th + 0.035), 0.03]; }), 5);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; B.tube('brass', [[w / 2 + Math.cos(a) * 0.4, cy + Math.sin(a) * 0.4, sg * (th + 0.035), 0.016], [w / 2 + Math.cos(a) * 0.52, cy + Math.sin(a) * 0.52, sg * (th + 0.035), 0.016]], 3); }
    }
  }
}

/** Leaves are moving parts, so all doors in the house share the parts batches. */
export function buildDoor(d, ROOMS, matlib, parts, index) {
  const dbl = d.kind === 'double' || d.kind === 'clock';
  const w = dbl ? d.w / 2 : d.w, h = d.h - 0.01;
  const b = ROOMS[d.b].b, bc = d.axis === 'x' ? (b[1] + b[3]) / 2 : (b[0] + b[2]) / 2;
  const sign = d.axis === 'x' ? (bc < d.z ? 1 : -1) : (bc > d.x ? 1 : -1);
  const pivots = [];
  for (let k = 0; k < (dbl ? 2 : 1); k++) {
    const B = new Builder(1.5); B.uvScale = matlib.tileSizes(); B.setRoom(d.id, index[d.a]);
    panelLeaf(B, w, h, d.kind === 'double' ? 'panel' : d.kind, k === 1);
    if (dbl && !k) B.box('panel', w - 0.01, 0.01, -0.012, w + 0.012, h - 0.02, 0.012, { color: [0.4, 0.4, 0.4] }); // a rebate, so no sky shows between the leaves
    const pivot = parts.node(d.a); pivot.room2 = d.b; pivot.userData = {}; for (const g of B.geometries()) parts.geometry(pivot, g.mat, g.geometry);
    const off = (k ? 1 : -1) * d.w / 2;
    if (d.axis === 'x') { pivot.position.set(d.x + off, d.y, d.z); pivot.userData.base = k ? Math.PI : 0; }
    else { pivot.position.set(d.x, d.y, d.z + off); pivot.userData.base = k ? Math.PI / 2 : -Math.PI / 2; }
    pivot.userData.sign = k ? -sign : sign; pivot.rotation.y = pivot.userData.base;
    pivots.push(pivot);
  }
  const max = d.kind === 'bookcase' ? 1.55 : d.kind === 'clock' ? 1.75 : 1.65;
  return { def: d, leaf: true, pivots, open: 0, target: 0,
    update(dt) {
      if (this.open === this.target) return;
      const sp = dt * (d.kind === 'bookcase' || d.kind === 'clock' ? 0.55 : d.id === 'd_front' ? 1.6 : 2.2);
      this.open = this.target > this.open ? Math.min(this.target, this.open + sp) : Math.max(this.target, this.open - sp);
      const e = this.open * this.open * (3 - 2 * this.open);
      for (const p of pivots) p.rotation.y = p.userData.base + p.userData.sign * e * max;
    },
    /** A cutscene has hold of it: exactly this far, 0 to 1. */
    pose(v) { this.open = this.target = v; for (const p of pivots) p.rotation.y = p.userData.base + p.userData.sign * v * max; },
    set(v, instant) { this.target = v; if (instant) { this.open = v === 0 ? 0.0001 : v - 0.0001; this.update(10); } },
  };
}
