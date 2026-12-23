// Hand-drawn shapes for the puzzle close-ups: wobbly pen lines, engraved hatching. Returns constant SVG markup, the same every time.
let s = 11; const R = () => (s = s * 16807 % 2147483647) / 2147483647, n1 = v => Math.round(v * 10) / 10;
export const INK = '#0b0a10';
export const seed = n => { s = n; return ''; };
/** A path through the points with a shaky hand. k = how shaky. */
export function line(pts, k = 1, close = false) {
  const P = close ? [...pts, pts[0]] : pts; let d = `M${n1(P[0][0])} ${n1(P[0][1])}`;
  for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.round(l / 46)); for (let j = 1; j <= m; j++) { const t = j / m, u = (j - 0.5) / m, w = Math.min(k, l / 14); d += `Q${n1(ax + (bx - ax) * u + (R() - 0.5) * 2 * w)} ${n1(ay + (by - ay) * u + (R() - 0.5) * 2 * w)} ${n1(ax + (bx - ax) * t + (j < m ? (R() - 0.5) * w : 0))} ${n1(ay + (by - ay) * t + (j < m ? (R() - 0.5) * w : 0))}`; } }
  return d + (close ? 'Z' : '');
}
export const shape = (pts, fill, o = {}) => `<path d="${line(pts, o.k ?? 1.2, true)}" fill="${fill}" stroke="${o.ink ?? INK}" stroke-width="${o.w ?? 2}" stroke-linejoin="round"${o.a ? ' ' + o.a : ''}/>`;
export const box = (x, y, w, h, fill, o) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
export const pen = (pts, o = {}) => `<path d="${line(pts, o.k ?? 1)}" fill="none" stroke="${o.ink ?? INK}" stroke-width="${o.w ?? 1.6}" stroke-linecap="round"${o.op ? ` opacity="${o.op}"` : ''}/>`;
export const oval = (x, y, rx, ry, fill, o = {}) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${o.ink ?? INK}" stroke-width="${o.w ?? 2}"${o.a ? ' ' + o.a : ''}/>`;
/** Engraved shadow: slanted pen strokes inside a box, thinning out towards one side. deg = slant, gap = spacing. */
export function hatch(x, y, w, h, { deg = 58, gap = 6, op = 0.55, ink = INK, sw = 1.3, fade = 0 } = {}) {
  const a = deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, c = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(p => p[0] * nx + p[1] * ny); let d = '';
  for (let o = Math.min(...c) + gap / 2; o < Math.max(...c); o += gap * (0.75 + R() * 0.5)) {
    let t0 = -1e4, t1 = 1e4; const px = nx * o, py = ny * o; for (const [p, v, lo, hi] of [[px, dx, x, x + w], [py, dy, y, y + h]]) { if (Math.abs(v) < 1e-6) { if (p < lo || p > hi) t1 = -1e5; continue; } const a0 = (lo - p) / v, a1 = (hi - p) / v; t0 = Math.max(t0, Math.min(a0, a1)); t1 = Math.min(t1, Math.max(a0, a1)); }
    if (t1 - t0 < 3) continue; const L = t1 - t0; t0 += R() * L * 0.12; t1 -= L * (R() * 0.12 + fade * R()); const m = (t0 + t1) / 2, b = (R() - 0.5) * 3; d += `M${n1(px + dx * t0)} ${n1(py + dy * t0)}Q${n1(px + dx * m + nx * b)} ${n1(py + dy * m + ny * b)} ${n1(px + dx * t1)} ${n1(py + dy * t1)}`;
  }
  return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`;
}
export const cross = (x, y, w, h, o = {}) => hatch(x, y, w, h, o) + hatch(x, y, w, h, { ...o, deg: (o.deg ?? 58) - 72 });
export const flame = (x, y, k = 1) => `<g class="flame" transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="-10" rx="34" ry="34" fill="url(#hpGlow)"/><path class="fl" d="M0 0C-7-4-6-12 0-24 6-12 7-4 0 0Z" fill="#ffc45a" stroke="#c4571c" stroke-width="1.2"/><path d="M0-1C-3-4-2-8 0-13 2-8 3-4 0-1Z" fill="#fff3cf"/></g>`;
export const candle = (x, y, hgt = 34, k = 1) => shape([[x - 5 * k, y - hgt], [x + 4 * k, y - hgt - 1], [x + 5 * k, y], [x - 5 * k, y]], '#b9ab88') + pen([[x - 3 * k, y - hgt + 2], [x - 3 * k, y - hgt * 0.5]], { ink: '#efe4c4', w: 1.4 }) + pen([[x, y - hgt], [x + 0.5, y - hgt - 5]], { w: 1.4 }) + flame(x, y - hgt - 3, k);
/** The flame that leads the way, on its own. */
export const FLAME = '<svg class="pl-fl" viewBox="-12 -28 24 30" aria-hidden="true"><path class="fl" d="M0 0C-9-3-8-12 0-26 8-12 9-3 0 0Z" fill="#f0b866" stroke="#0b0a10" stroke-width="2" stroke-linejoin="round"/><path d="M0-2C-4-4-3-9 0-15 3-9 4-4 0-2Z" fill="#fff3cf"/></svg>';
export const DEFS = '<defs><radialGradient id="hpGlow"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset=".4" stop-color="#f28a2c" stop-opacity=".25"/><stop offset="1" stop-color="#f28a2c" stop-opacity="0"/></radialGradient></defs>';
export const art = (w, h, body, cls = '') => `<svg class="hp-art ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${DEFS}${body}</svg>`;
