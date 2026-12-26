// Procedural tileable texture sets (colour, normal from height, roughness). No asset files.
import * as THREE from 'three';
import { canPack, createPacker, layerIn } from './pack.js';

const TAB = new Float32Array(65536);
{ let s = 1234567; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; TAB[i] = (s >>> 8 & 0xffffff) / 16777216; } }
const rnd = (x, y) => TAB[((x & 255) | ((y & 255) << 8))];
const smooth = t => t * t * (3 - 2 * t);
// tileable value noise: u,v in tile units, f = integer lattice frequency
function vn(u, v, fx, fy, seed) {
  const x = u * fx, y = v * fy, xi = Math.floor(x), yi = Math.floor(y), a = smooth(x - xi), b = smooth(y - yi);
  const x0 = ((xi % fx) + fx) % fx, y0 = ((yi % fy) + fy) % fy, x1 = (x0 + 1) % fx, y1 = (y0 + 1) % fy;
  const p = rnd(x0 + seed, y0 + seed * 7), q = rnd(x1 + seed, y0 + seed * 7), r = rnd(x0 + seed, y1 + seed * 7), s = rnd(x1 + seed, y1 + seed * 7);
  return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b;
}
const fbm = (u, v, f, s) => vn(u, v, f, f, s) * 0.55 + vn(u, v, f * 2, f * 2, s + 3) * 0.3 + vn(u, v, f * 4, f * 4, s + 9) * 0.15;
const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x;
const step = (a, b, x) => smooth(clamp((x - a) / (b - a)));
const mix = (a, b, t) => a + (b - a) * t;
function set(o, c, k, h, r) { o[0] = c[0] * k; o[1] = c[1] * k; o[2] = c[2] * k; o[3] = h; o[4] = r; }
function blend(o, c, t) { o[0] += (c[0] - o[0]) * t; o[1] += (c[1] - o[1]) * t; o[2] += (c[2] - o[2]) * t; }

// ---- canvas masks for ornament ----
function mask(n, draw) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = 'round'; draw(g, n);
  const d = g.getImageData(0, 0, n, n).data, m = new Float32Array(n * n); for (let i = 0; i < n * n; i++) m[i] = d[i * 4] / 255;
  return (u, v) => m[(Math.floor((v - Math.floor(v)) * n) * n) + Math.floor((u - Math.floor(u)) * n)];
}
function damaskMask() {
  return mask(256, (g, n) => {
    const motif = (cx, cy, s) => {
      g.save(); g.translate(cx, cy); g.scale(s, s);
      for (const m of [1, -1]) {
        g.save(); g.scale(m, 1);
        const leaf = (x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * 0.5, 0, -l); g.quadraticCurveTo(-w, -l * 0.5, 0, 0); g.fill(); g.restore(); };
        leaf(0, -8, 0, 44, 16); leaf(3, -6, 0.75, 34, 12); leaf(4, 0, 1.45, 30, 9); leaf(3, 8, 2.3, 34, 12); leaf(0, 10, 3.14, 40, 13);
        g.lineWidth = 4; g.beginPath(); g.moveTo(6, 14); g.bezierCurveTo(44, 22, 48, -26, 24, -30); g.bezierCurveTo(12, -32, 12, -16, 24, -18); g.stroke();
        g.lineWidth = 3; g.beginPath(); g.moveTo(4, 36); g.bezierCurveTo(26, 56, 46, 42, 34, 32); g.stroke();
        g.beginPath(); g.arc(20, -44, 4, 0, 7); g.arc(44, 6, 3.5, 0, 7); g.arc(16, 46, 3, 0, 7); g.fill();
        g.restore();
      }
      g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
      g.restore();
    };
    motif(n / 2, n / 2, 1.05); for (const x of [0, n]) for (const y of [0, n]) motif(x, y, 1.05);
    for (const [x, y] of [[n / 2, 0], [n / 2, n], [0, n / 2], [n, n / 2]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(x + Math.cos(i * 0.785) * 12, y + Math.sin(i * 0.785) * 12, 2.4, 0, 7); g.fill(); } }
  });
}
function starMask() {
  return mask(256, (g, n) => {
    const star = (x, y, r, a) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5, rr = i & 1 ? r * 0.45 : r; g.lineTo(x + Math.sin(q) * rr, y - Math.cos(q) * rr); } g.fill(); };
    const at = [[30, 40, 13], [118, 20, 7], [204, 62, 10], [70, 118, 8], [170, 150, 15], [34, 196, 9], [122, 222, 11], [230, 210, 7], [232, 128, 6]];
    at.forEach(([x, y, r], i) => star(x, y, r, i * 0.4));
    for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(8 + rnd(i, 3) * 240, 8 + rnd(i, 9) * 240, 1 + rnd(i, 5) * 1.3, 0, 7); g.fill(); }
    // crescent moon
    g.beginPath(); g.arc(128, 92, 22, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(139, 85, 20, 0, 7); g.fill();
  });
}
function rugMask(runner) {
  return mask(512, (g, n) => {
    const grey = v => { g.fillStyle = g.strokeStyle = `rgb(${v},${v},${v})`; };
    const diamond = (x, y, rx, ry) => { g.beginPath(); g.moveTo(x, y - ry); g.lineTo(x + rx, y); g.lineTo(x, y + ry); g.lineTo(x - rx, y); g.closePath(); g.fill(); };
    const flower = (x, y, r, a, b) => { grey(a); for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(x + Math.cos(i * 0.785) * r * 0.6, y + Math.sin(i * 0.785) * r * 0.6, r * 0.42, r * 0.22, i * 0.785, 0, 7); g.fill(); } grey(b); g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.fill(); };
    grey(30); g.fillRect(0, 0, n, n);
    if (runner) {
      for (const [x, w, v] of [[0, 20, 200], [26, 8, 120], [40, 34, 70], [80, 8, 200]]) { grey(v); g.fillRect(x, 0, w, n); g.fillRect(n - x - w, 0, w, n); }
      for (let y = 0; y <= n; y += 64) { flower(57, y + 32, 16, 200, 120); flower(n - 57, y + 32, 16, 200, 120); }
      for (let y = 0; y <= n; y += 256) { grey(160); diamond(256, y, 120, 122); grey(70); diamond(256, y, 92, 94); grey(200); diamond(256, y, 56, 58); flower(256, y, 44, 30, 230); flower(120, y + 128, 34, 160, 220); flower(392, y + 128, 34, 160, 220); }
    } else {
      // values pick a thread: under 56 field red, under 107 navy, under 168 field, under 204 gold, above that cream
      const F = 20, D = 80, O = 185, C = 235, M = n / 2, line = (v, w, f) => { grey(v); g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
      const ring = (rx, ry, k, amp, v, w) => { const path = () => { for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, q = 1 + amp * Math.cos(a * k); g.lineTo(M + Math.cos(a) * rx * q, M + Math.sin(a) * ry * q); } g.closePath(); }; grey(v); g.beginPath(); path(); if (w) { g.lineWidth = w; g.stroke(); } else g.fill(); };
      const bloom = (x, y, r, a, b) => { flower(x, y, r, a, b); grey(D); g.beginPath(); g.arc(x, y, r * 0.12, 0, 7); g.fill(); };
      for (const [i, v] of [[0, D], [9, O], [11, D], [16, F], [54, O], [56, D], [66, O], [68, F]]) { grey(v); g.fillRect(i, i, n - 2 * i, n - 2 * i); }
      // winding vine in the wide border
      const N = 17, st = (n - 70) / N; for (const side of [0, 1, 2, 3]) { g.save(); g.translate(M, M); g.rotate(side * Math.PI / 2); g.translate(-M, -M);
        line(O, 2, () => { for (let i = 0; i <= N * 8; i++) g.lineTo(35 + i * st / 8, 35 + Math.sin(i / 8 * Math.PI) * 9); });
        for (let i = 0; i < N; i++) { const x = 35 + (i + 0.5) * st, up = i & 1 ? -1 : 1; bloom(x, 35 - up * 5, 9, i % 3 ? C : O, D); grey(D); for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + q * 9, 35 + up * 9, 5, 2.2, q * 0.6, 0, 7); g.fill(); } } g.restore(); }
      // quiet field of sprigs
      for (let y = 84, r = 0; y < n - 76; y += 19, r++) for (let x = 84 + (r & 1) * 11; x < n - 76; x += 22) { grey(D); for (const a of [0.6, 1.57, 2.54]) { g.beginPath(); g.ellipse(x + Math.cos(a) * 3.4, y - Math.sin(a) * 3.4, 3.4, 1.2, -a, 0, 7); g.fill(); } if ((x + r) % 3 === 0) { grey(O); g.beginPath(); g.arc(x, y - 6, 1.5, 0, 7); g.fill(); } }
      // corner pieces echo the medallion
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const X = M + sx * (M - 68), Y = M + sy * (M - 68), arc = (r, v, w) => { grey(v); g.beginPath(); g.moveTo(X, Y); for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI / 2, q = r * (1 + 0.05 * Math.cos(a * 12)); g.lineTo(X - sx * Math.cos(a) * q, Y - sy * Math.sin(a) * q); } g.closePath(); if (w) { g.lineWidth = w; g.stroke(); } else g.fill(); }; arc(86, D); arc(80, O, 2); arc(60, F); arc(54, O, 1.5); bloom(X - sx * 24, Y - sy * 24, 17, C, O); }
      // medallion: lobed rings, petals, two pendants
      for (const sy of [-1, 1]) { grey(D); diamond(M, M + sy * 142, 17, 26); line(O, 2, () => { g.moveTo(M, M + sy * 164); g.lineTo(M + 13, M + sy * 142); g.lineTo(M, M + sy * 122); g.lineTo(M - 13, M + sy * 142); g.closePath(); }); bloom(M, M + sy * 142, 8, C, O); }
      ring(96, 118, 16, 0.035, D); ring(91, 112, 16, 0.035, O, 2.2); ring(74, 93, 8, 0.05, F); ring(70, 88, 8, 0.05, O, 1.8); ring(44, 56, 12, 0.04, D); ring(41, 52, 12, 0.04, C, 1.6);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; bloom(M + Math.cos(a) * 82, M + Math.sin(a) * 102, 7, i & 1 ? O : C, F); } for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; bloom(M + Math.cos(a) * 56, M + Math.sin(a) * 71, 9, O, C); }
      bloom(M, M, 30, O, C); bloom(M, M, 15, C, D);
    }
  });
}
/** Sprigs, darkest at the back. Everything is drawn nine times over so the edges meet. */
function leafMask() {
  return mask(512, (g, n) => {
    const grey = v => `rgb(${v},${v},${v})`; let k = 0; const R = () => rnd(k++ * 7 + 3, 77);
    const leaf = (l, w, v) => { // along +x from the stalk: ink line, two halves, a rib and a few strokes on the shaded half
      const half = s => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, s * w, l * 0.7, s * w * 0.9, l, 0); g.closePath(); };
      g.strokeStyle = grey(0); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, w, l * 0.7, w * 0.9, l, 0); g.bezierCurveTo(l * 0.7, -w * 0.9, l * 0.25, -w, 0, 0); g.stroke();
      g.fillStyle = grey(v); half(-1); g.fill(); g.fillStyle = grey(v * 0.62 | 0); half(1); g.fill(); g.strokeStyle = grey(v * 0.2 | 0); g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.93, 0); for (let i = 1; i < 4; i++) { const x = l * (0.18 + i * 0.17); g.moveTo(x, w * 0.1); g.lineTo(x + l * 0.1, w * 0.52); } g.stroke();
    };
    // twelve sprigs, each drawn once and then stamped, darker ones first
    const kinds = Array.from({ length: 12 }, (_, q) => { const c = document.createElement('canvas'); c.width = c.height = 128; const G = c.getContext('2d'), keep = g; g = G; G.lineCap = 'round'; const m = 6 + q % 3, a = R() * 6.28; for (const [n1, l, turn, v] of [[m, 1, 0, 150], [m - 2, 0.62, 0.45, 255]]) for (let i = 0; i < n1; i++) { const b = a + turn + i / n1 * 6.28 + (R() - 0.5) * 0.5; G.save(); G.translate(64, 64); G.rotate(b); G.translate(3, 0); leaf(l * (42 + 14 * R()), l * 13, v * (0.8 + 0.2 * R()) | 0); G.restore(); } g = keep; return c; });
    for (let q = 0; q < 250; q++) {
      const x = R() * n, y = R() * n, a = (R() - 0.5) * 0.9, s = 0.62 + R() * 0.32, c = kinds[Math.floor(R() * 12) % 12];
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const X = x + ox, Y = y + oy; if (X < -50 || X > n + 50 || Y < -50 || Y > n + 50) continue; g.save(); g.translate(X, Y); g.rotate(a); g.scale(s, s); g.drawImage(c, -64, -64); g.restore(); }
      if (q % 60 === 59) { g.fillStyle = 'rgba(0,0,0,.36)'; g.fillRect(0, 0, n, n); } // each layer sinks into ink before the next is laid on it
    }
  });
}

// ---- per-pixel generators: (u, v, out[r,g,b,height,rough]) ----
function wood(o, u, v, base, seed, rough) {
  const g = vn(u + vn(u, v, 6, 6, seed) * 0.05, v, 90, 3, seed), g2 = vn(u, v, 180, 9, seed + 2), k = 0.72 + g * 0.42 + (g2 - 0.5) * 0.22;
  set(o, base, k, 0.5 + (g2 - 0.5) * 0.12, rough + (g - 0.5) * 0.15);
}
const GEN = {
  oak: () => (u, v, o) => {
    // herringbone: 2:1 planks on a diagonal weave
    const N = 8; let x = u * N, y = v * N; const ix = Math.floor(x), iy = Math.floor(y), L = 4;
    const k = (((ix - iy) % (2 * L)) + 2 * L) % (2 * L), horiz = k < L;
    const along = horiz ? (k + (x - ix)) / L : ((2 * L - 1 - k) + (y - iy)) / L, across = horiz ? y - iy : x - ix;
    const id = horiz ? rnd((ix - k + 64) % N, iy % N) : rnd(ix % N, (iy - (2 * L - 1 - k) + 64) % N + 31);
    const gr = vn(along * 1.0 + id * 7, across + id * 3, 7, 30, 4), fine = vn(along + id, across, 3, 90, 8);
    const edge = Math.min(across, 1 - across, along * L, (1 - along) * L), seam = step(0.0, 0.07, edge);
    const tone = 0.72 + id * 0.45 + (gr - 0.5) * 0.45 + (fine - 0.5) * 0.18;
    set(o, [116, 72, 40], tone * (0.45 + 0.55 * seam), seam * 0.7 + gr * 0.1, 0.34 + (1 - seam) * 0.5 + fbm(u, v, 5, 21) * 0.22);
    const wear = step(0.55, 0.85, fbm(u, v, 3, 40)); blend(o, [140, 108, 76], wear * 0.25 * seam); o[4] += wear * 0.2;
  },
  panel: () => (u, v, o) => {
    wood(o, u, v, [78, 44, 28], 5, 0.42);
    const p = u * 4, f = p - Math.floor(p), seam = step(0, 0.025, Math.min(f, 1 - f)); const t = 0.85 + rnd(Math.floor(p), 3) * 0.3;
    o[0] *= t * (0.5 + 0.5 * seam); o[1] *= t * (0.5 + 0.5 * seam); o[2] *= t * (0.5 + 0.5 * seam); o[3] *= seam;
    const dust = step(0.6, 0.9, fbm(u, v, 4, 11)); blend(o, [110, 92, 74], dust * 0.2); o[4] += dust * 0.3;
  },
  damaskOx: m => damask(m, [78, 24, 30], [104, 38, 38], [146, 100, 62]),
  damaskGreen: m => damask(m, [30, 56, 48], [46, 78, 62], [122, 114, 76]),
  damaskBlue: m => damask(m, [44, 52, 82], [62, 74, 110], [128, 124, 138]),
  stars: m => (u, v, o) => {
    const s = m(u, v), stripe = Math.abs(((u * 8) % 1) - 0.5) < 0.22 ? 1.07 : 1;
    set(o, [54, 74, 116], stripe * (0.92 + fbm(u, v, 6, 2) * 0.16), 0.4 + s * 0.15, 0.85); if (s > 0.02) blend(o, [232, 204, 130], s); o[4] -= s * 0.35; stain(o, u, v, 61);
  },
  plaster: () => (u, v, o) => {
    const n = fbm(u, v, 8, 13), f = fbm(u, v, 48, 17);
    set(o, [172, 160, 143], 0.93 + n * 0.12 + (f - 0.5) * 0.08, 0.5 + n * 0.2 + (f - 0.5) * 0.12, 0.9);
    const w = u + (fbm(u, v, 9, 23) - 0.5) * 0.22, w2 = v + (fbm(u, v, 9, 29) - 0.5) * 0.22;
    const cr = Math.abs(vn(w, w2, 4, 4, 31) - 0.5), gate = step(0.45, 0.62, fbm(u, v, 3, 37));
    const c = (1 - step(0.003, 0.012, cr)) * gate * step(0.5, 0.75, fbm(u, v, 6, 39)); o[0] *= 1 - c * 0.55; o[1] *= 1 - c * 0.55; o[2] *= 1 - c * 0.55; o[3] -= c * 0.4; stain(o, u, v, 71, 0.35);
  },
  marble: () => (u, v, o) => {
    const x = u * 2, y = v * 2, ix = Math.floor(x), iy = Math.floor(y), black = (ix + iy) & 1;
    const w = fbm(u, v, 4, 41), vein = Math.abs(Math.sin((u * 3 + v * 2) * 6.2832 + w * 14)), vv = 1 - step(0.0, 0.22, vein), v2 = 1 - step(0, 0.08, Math.abs(fbm(u, v, 12, 43) - 0.5));
    const edge = Math.min(x - ix, 1 - x + ix, y - iy, 1 - y + iy), seam = step(0, 0.012, edge);
    if (black) { set(o, [26, 28, 36], 0.9 + w * 0.35, 0.5, 0.16); blend(o, [120, 118, 126], vv * 0.4 + v2 * 0.15); }
    else { set(o, [184, 176, 164], 0.88 + w * 0.2, 0.5, 0.2); blend(o, [104, 100, 104], vv * 0.45 + v2 * 0.2); }
    o[0] *= 0.55 + 0.45 * seam; o[1] *= 0.55 + 0.45 * seam; o[2] *= 0.55 + 0.45 * seam; o[3] = seam * 0.5; o[4] += (1 - seam) * 0.5 + step(0.6, 0.85, fbm(u, v, 3, 47)) * 0.25;
  },
  tile: () => (u, v, o) => {
    const x = u * 6, y = v * 6, ix = Math.floor(x), iy = Math.floor(y), id = rnd(ix, iy + 50), e = Math.min(x - ix, 1 - x + ix, y - iy, 1 - y + iy), s = step(0.02, 0.06, e);
    const base = (ix + iy) & 1 ? [150, 146, 132] : [118, 130, 124];
    set(o, base, (0.82 + id * 0.3) * (0.92 + fbm(u, v, 16, 51) * 0.16), s * 0.6, 0.25 + step(0.55, 0.8, fbm(u, v, 4, 53)) * 0.4);
    if (s < 1) blend(o, [54, 46, 36], 1 - s); o[4] += (1 - s) * 0.6; const chip = step(0.74, 0.8, fbm(u, v, 14, 57)) * (1 - step(0.06, 0.2, e)); blend(o, [80, 66, 52], chip); stain(o, u, v, 81);
  },
  flag: () => (u, v, o) => {
    const rows = 4, y = v * rows, iy = Math.floor(y), x = u * 3 + rnd(iy, 5) + (vn(u, v, 6, 6, 61) - 0.5) * 0.18, ix = Math.floor(x);
    const yy = y + (vn(u, v, 7, 7, 63) - 0.5) * 0.16, fy = yy - Math.floor(yy), fx = x - ix, e = Math.min(fx * 1.33, (1 - fx) * 1.33, fy, 1 - fy), s = step(0.015, 0.09, e);
    const id = rnd(((ix % 3) + 3) % 3, iy + 90), n = fbm(u, v, 12, 67);
    set(o, [96, 92, 90], (0.7 + id * 0.45) * (0.75 + n * 0.5), s * 0.6 + n * 0.3, 0.72 - id * 0.15);
    if (s < 1) { blend(o, [34, 30, 28], 1 - s); }
    const moss = step(0.62, 0.82, fbm(u, v, 3, 69)) * (1 - step(0.05, 0.3, e)); blend(o, [44, 58, 36], moss * 0.8);
  },
  brick: () => (u, v, o) => {
    const rows = 10, y = v * rows, iy = Math.floor(y), x = u * 4 + (iy & 1) * 0.5, ix = Math.floor(x), fx = x - ix, fy = y - iy;
    const e = Math.min(fx * 2.4, (1 - fx) * 2.4, fy, 1 - fy) + (fbm(u, v, 24, 71) - 0.5) * 0.14, s = step(0.04, 0.12, e), id = rnd(((ix % 4) + 4) % 4, iy + 130), n = fbm(u, v, 20, 73);
    set(o, id > 0.8 ? [86, 50, 46] : [132, 68, 50], (0.72 + id * 0.38) * (0.8 + n * 0.4), s * 0.7 + n * 0.25, 0.88);
    if (s < 1) blend(o, [116, 106, 94], (1 - s) * 0.85);
    const soot = step(0.5, 0.85, fbm(u, v, 3, 77)); blend(o, [34, 30, 30], soot * 0.45);
  },
  carpet: (m, mm) => rug(mm, [86, 28, 30], [28, 32, 46], [126, 98, 64]),
  runner: (m, mm) => rug(mm, [94, 24, 30], [30, 28, 46], [140, 108, 66]),
  brass: () => (u, v, o) => {
    const br = vn(u, v, 4, 200, 83), n = fbm(u, v, 6, 85), tarn = step(0.5, 0.82, fbm(u, v, 5, 87));
    set(o, [214, 164, 78], 0.85 + br * 0.2 + n * 0.1, 0.5 + br * 0.08, 0.26 + br * 0.1); blend(o, [88, 80, 48], tarn * 0.65); o[4] += tarn * 0.35;
  },
  copper: () => (u, v, o) => {
    const n = fbm(u, v, 24, 91), ham = vn(u, v, 24, 24, 93), tarn = step(0.55, 0.85, fbm(u, v, 4, 95));
    set(o, [196, 104, 66], 0.82 + ham * 0.3 + (n - 0.5) * 0.15, ham * 0.6, 0.3); blend(o, [70, 110, 92], tarn * 0.55); o[4] += tarn * 0.4;
  },
  velvet: () => (u, v, o) => {
    const n = fbm(u, v, 64, 97), m = fbm(u, v, 5, 99); set(o, [206, 206, 206], 0.75 + n * 0.25 + m * 0.3, 0.5 + n * 0.2, 0.95);
  },
  linen: () => (u, v, o) => {
    const wx = vn(u, v, 128, 4, 101), wy = vn(u, v, 4, 128, 103), n = fbm(u, v, 6, 105);
    set(o, [206, 196, 176], 0.82 + wx * 0.16 + wy * 0.16 + n * 0.1, 0.3 + wx * 0.3 + wy * 0.3, 0.92); stain(o, u, v, 111);
  },
  parchment: () => (u, v, o) => {
    const n = fbm(u, v, 6, 113), f = fbm(u, v, 80, 115); set(o, [214, 188, 136], 0.84 + n * 0.28 + (f - 0.5) * 0.14, 0.5 + f * 0.2, 0.88); stain(o, u, v, 117);
  },
  porcelain: () => (u, v, o) => {
    const n = fbm(u, v, 4, 121), w = u + (fbm(u, v, 10, 123) - 0.5) * 0.2, cr = 1 - step(0.002, 0.012, Math.abs(vn(w, v, 6, 6, 125) - 0.5));
    set(o, [232, 228, 220], 0.94 + n * 0.08, 0.5 - cr * 0.3, 0.14); blend(o, [120, 100, 84], cr * 0.5);
  },
  snow: () => (u, v, o) => {
    const n = fbm(u, v, 5, 131), f = fbm(u, v, 64, 133), rip = vn(u + n * 0.3, v, 3, 14, 135);
    set(o, [206, 218, 240], 0.9 + n * 0.14 + (f > 0.68 ? 0.12 : 0), n * 0.6 + rip * 0.3 + f * 0.12, f > 0.7 ? 0.25 : 0.75);
  },
  timber: () => (u, v, o) => { // furniture wood: long grain, a few knots, waxed. Pale enough to tint.
    const k = vn(u, v, 3, 2, 161), warp = v + (k - 0.5) * 0.16, g = vn(warp, u, 40, 3, 163), g2 = vn(warp, u, 130, 5, 165), ring = Math.abs(Math.sin((warp * 9 + k * 1.6) * 6.2832));
    set(o, [150, 96, 60], 0.66 + g * 0.3 + (g2 - 0.5) * 0.2 + ring * 0.16, 0.5 + (g2 - 0.5) * 0.25, 0.36 + (1 - g) * 0.16);
    const wear = step(0.62, 0.88, fbm(u, v, 5, 167)); blend(o, [176, 140, 104], wear * 0.22); o[4] += wear * 0.25;
  },
  leather: () => (u, v, o) => {
    const w = u + (fbm(u, v, 12, 171) - 0.5) * 0.08, a = Math.abs(vn(w, v, 34, 34, 173) - 0.5), b = Math.abs(vn(v, w, 46, 46, 175) - 0.5), cr = 1 - step(0.0, 0.09, Math.min(a, b)), n = fbm(u, v, 4, 177);
    set(o, [206, 204, 200], (0.8 + n * 0.26) * (1 - cr * 0.28), 0.6 - cr * 0.4, 0.42 + cr * 0.3 + n * 0.1); const rub = step(0.64, 0.85, fbm(u, v, 6, 179)); blend(o, [226, 214, 196], rub * 0.3);
  },
  iron: () => (u, v, o) => {
    const n = fbm(u, v, 14, 181), f = fbm(u, v, 70, 183), rust = step(0.56, 0.8, fbm(u, v, 5, 185)) * step(0.35, 0.7, f);
    set(o, [92, 94, 102], 0.66 + n * 0.5, 0.5 + f * 0.3, 0.5 + f * 0.15); blend(o, [104, 54, 32], rust * 0.7); o[4] += rust * 0.35;
  },
  leaf: m => (u, v, o) => { // clipped box and yew: sprigs of pointed leaves, each with an ink line round it and solid ink between the sprigs
    const t = m(u, v), tone = t * (0.86 + 0.28 * vn(u, v, 5, 5, 191)), lit = step(0.35, 0.85, tone);
    o[0] = 4 + 62 * tone + 26 * lit; o[1] = 7 + 80 * tone + 22 * lit; o[2] = 9 + 62 * tone + 4 * lit; o[3] = t; o[4] = 0.94 - t * 0.3;
  },
  wicker: () => (u, v, o) => {
    const N = 10, x = u * N, y = v * N * 2, ix = Math.floor(x), iy = Math.floor(y), over = (ix + iy) & 1, fx = x - ix, fy = y - iy, h = over ? Math.sin(fx * 3.1416) * (0.4 + 0.6 * Math.sin(fy * 3.1416)) : Math.sin(fy * 3.1416) * 0.55;
    set(o, [170, 132, 84], 0.45 + h * 0.62 + rnd(ix, iy) * 0.12, h, 0.7);
  },
  soot: () => (u, v, o) => { const n = fbm(u, v, 8, 141), f = fbm(u, v, 40, 143); set(o, [40, 34, 32], 0.5 + n * 0.9, n * 0.6 + f * 0.4, 0.96); },
};
function damask(mm, a, b, gold) {
  return (u, v, o) => {
    const s = mm(u, v), f = fbm(u, v, 64, 3), n = fbm(u, v, 4, 5), pin = Math.abs(((u * 4) % 1) - 0.5) < 0.012 ? 1 : 0;
    set(o, a, 0.86 + f * 0.2 + n * 0.14, 0.4 + s * 0.35 + f * 0.06, 0.86);
    if (s > 0.02) { blend(o, b, s); const g = step(0.5, 0.78, fbm(u, v, 24, 7)); blend(o, gold, s * g * 0.4); o[4] -= s * (0.3 + g * 0.2); }
    const band = Math.abs(((u * 2) % 1) - 0.5) < 0.25 ? 1.06 : 0.95; o[0] *= band; o[1] *= band; o[2] *= band; // broad quiet stripes keep the pattern from floating
    if (pin) blend(o, gold, 0.25); stain(o, u, v, 19);
  };
}
function stain(o, u, v, s, amt = 1) {
  const n = fbm(u, v, 3, s), ring = 1 - step(0, 0.025, Math.abs(n - 0.68)), body = step(0.68, 0.74, n);
  const k = 1 - (body * 0.09 + ring * 0.035) * amt; o[0] *= k; o[1] *= k * 0.985; o[2] *= k * 0.95;
}
function rug(mm, field, dark, gold) {
  return (u, v, o) => {
    const t = mm(u, v), pile = vn(u, v, 128, 200, 151), wear = step(0.55, 0.85, fbm(u, v, 4, 153));
    const c = t < 0.22 ? field : t < 0.42 ? dark : t < 0.66 ? field : t < 0.8 ? gold : [142, 124, 98];
    set(o, t > 0.42 && t < 0.56 ? dark : c, 0.78 + pile * 0.44, 0.4 + pile * 0.4 + t * 0.15, 0.97); blend(o, [104, 88, 76], wear * 0.45);
  };
}

// name -> [pixels, metres per tile, normal strength, base colour]
export const SETS = {
  oak: [512, 1.5, 2.2, '#5a3a22'], panel: [512, 1.6, 2.0, '#3c2216'], damaskOx: [512, 0.95, 1.4, '#64202a'], damaskGreen: [512, 0.95, 1.4, '#224a38'],
  damaskBlue: [512, 0.95, 1.4, '#222c52'], stars: [512, 1.6, 0.8, '#364a74'], plaster: [512, 3.0, 2.0, '#a89c8a'], marble: [512, 1.6, 1.2, '#706a68'],
  tile: [512, 1.8, 2.4, '#848a7e'], flag: [512, 2.6, 4.0, '#54504e'], brick: [512, 1.8, 3.5, '#6e4236'], carpet: [512, 1, 1.0, '#6a1a22'],
  runner: [512, 2.4, 1.0, '#6a1a22'], brass: [256, 0.8, 0.7, '#b48a44'], copper: [256, 0.8, 2.0, '#a45c3c'], velvet: [256, 0.6, 0.8, '#c8c8c8'],
  linen: [256, 0.5, 1.6, '#bcb29c'], parchment: [256, 1, 1.0, '#c4aa7a'], porcelain: [256, 1, 0.8, '#e4e0d8'], snow: [512, 4, 2.6, '#c8d4ee'], soot: [256, 1.2, 3, '#242020'],
  timber: [512, 1.1, 1.2, '#7a4e30'], leather: [256, 0.5, 1.6, '#c4c0ba'], iron: [256, 0.9, 1.6, '#54565e'], leaf: [512, 1.25, 2.2, '#26402a'], wicker: [128, 0.35, 2.4, '#9a7448'],
};

/** Every surface pattern, drawn into two texture arrays: colour + roughness, and bumps. One layer per name.
    Each layer goes to the graphics chip as soon as it is drawn, over the same sheet of paper, so a phone never holds all 26 at once (it used to need 160 MB for this). */
export function createTextures({ renderer, scale = 1, anisotropy = 4 }) {
  const packed = canPack(renderer), packer = packed && createPacker(2), sent = []; let waiting = 0;
  const names = Object.keys(SETS), N = Math.max(128, 512 * scale) | 0, L = names.length, sets = {};
  let A = new Uint8Array(N * N * 4), B = new Uint8Array(N * N * 2), H = new Float32Array(N * N), PX = new Float32Array(N * N * 5);
  names.forEach((name, layer) => { const [px, tile, ns] = SETS[name]; sets[name] = { layer, tile, ns, n: Math.min(N, Math.max(128, px * scale) | 0) }; });
  const sizes = []; for (let n = N; ; n >>= 1) { sizes.push({ data: null, width: n, height: n }); if (n === 1) break; }
  const arr = (format, srgb) => { const t = packed ? new THREE.CompressedArrayTexture(sizes, N, N, L, format === THREE.RGFormat ? THREE.RG11_EAC_Format : THREE.RGBA_ETC2_EAC_Format, THREE.UnsignedByteType) : new THREE.DataArrayTexture(null, N, N, L); if (!packed) t.format = format; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = !packed; t.anisotropy = anisotropy; t.unpackAlignment = 1; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const colour = arr(THREE.RGBAFormat, true), normal = arr(THREE.RGFormat, false); normal.isBump = true; const spot = new THREE.Vector3();
  const send = (to, data, layer) => {
    if (packed) { waiting++; sent.push(packer.pack(data, N, N, to === colour ? 4 : 2).then(M => { waiting--; layerIn(renderer, to, layer, M, sizes); })); return; }
    const from = new THREE.DataTexture(data, N, N, to.format); to.mipmapsAutoUpdate = layer === L - 1; renderer.copyTextureToTexture(from, to, null, spot.set(0, 0, layer)); }; // the smaller copies are made once, with the last layer
  function* gen(name) {
    const s = sets[name], n = s.n, mm = name.startsWith('damask') ? damaskMask() : name === 'stars' ? starMask() : name === 'leaf' ? leafMask() : name === 'carpet' ? rugMask(false) : name === 'runner' ? rugMask(true) : null;
    const f = GEN[name](mm, mm); yield;
    const px = PX, o = [0, 0, 0, 0, 0];
    for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { f((x + 0.5) / n, (y + 0.5) / n, o); const q = (y * n + x) * 5; px[q] = o[0]; px[q + 1] = o[1]; px[q + 2] = o[2]; px[q + 3] = o[3]; px[q + 4] = o[4]; } if ((y & 15) === 15) yield; }
    // small patterns are enlarged smoothly to the layer size; rows run upward in the texture
    const k = N / n, clip = v => v < 0 ? 0 : v > 255 ? 255 : v;
    for (let Y = 0; Y < N; Y++) {
      const fy = (Y + 0.5) / k - 0.5, y0 = Math.floor(fy), b = fy - y0, ya = ((y0 + n) % n) * n, yb = ((y0 + 1) % n) * n, row = (N - 1 - Y) * N;
      for (let X = 0; X < N; X++) {
        const fx = (X + 0.5) / k - 0.5, x0 = Math.floor(fx), a = fx - x0, xa = (x0 + n) % n, xb = (x0 + 1) % n, p = (ya + xa) * 5, q = (ya + xb) * 5, r = (yb + xa) * 5, t = (yb + xb) * 5, w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b, i = (row + X) * 4;
        for (let c = 0; c < 3; c++) A[i + c] = clip(px[p + c] * w0 + px[q + c] * w1 + px[r + c] * w2 + px[t + c] * w3);
        H[Y * N + X] = px[p + 3] * w0 + px[q + 3] * w1 + px[r + 3] * w2 + px[t + 3] * w3; A[i + 3] = clip((px[p + 4] * w0 + px[q + 4] * w1 + px[r + 4] * w2 + px[t + 4] * w3) * 255);
      }
      if ((Y & 63) === 63) yield;
    }
    const g = s.ns * N / 512 * (0.5 + 0.5 / k);
    for (let y = 0; y < N; y++) {
      const up = ((y - 1 + N) % N) * N, dn = ((y + 1) % N) * N, row = y * N, out = (N - 1 - y) * N;
      for (let x = 0; x < N; x++) { const dx = (H[row + ((x + 1) % N)] - H[row + ((x - 1 + N) % N)]) * g, dy = (H[up + x] - H[dn + x]) * g, l = 127 / Math.sqrt(dx * dx + dy * dy + 1), i = (out + x) * 2; B[i] = 128 - dx * l; B[i + 1] = 128 - dy * l; }
      if ((y & 63) === 63) yield;
    }
    send(colour, A, s.layer); send(normal, B, s.layer);
  }
  async function generate(onProgress) {
    if (packer) await packer.ready;
    let t0 = performance.now(), worst = 0;
    for (const t of [colour, normal]) { t.source.dataReady = false; t.needsUpdate = true; renderer.initTexture(t); } // room for every layer, nothing in it yet
    for (let i = 0; i < L; i++) {
      for (const _ of gen(names[i])) { const dt = performance.now() - t0; if (dt > 14) { worst = Math.max(worst, dt); await new Promise(r => setTimeout(r, 0)); t0 = performance.now(); } }
      onProgress?.((i + 1) / L); if (waiting > 8) await sent[sent.length - 8]; // never more than a few drawings waiting in memory
    }
    const packing = Promise.all(sent).then(() => packer && packer.close()); A = B = H = PX = null; return { worstSlice: worst, packing };
  }
  return { sets, colour, normal, generate, bytes: () => N * N * L * (packed ? 2 : 6) * 1.33, dispose() { colour.dispose(); normal.dispose(); } };
}
