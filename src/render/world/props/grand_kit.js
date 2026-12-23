// Helpers shared by the grand wing: who is watching, picture frames, books, fabric figures and little painted people.
import { write, specks } from '../paint.js';
export { write, specks };
export const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const WARMTH = [1, 0.6, 0.28], GOLD = [1.15, 0.92, 0.6], DARKWOOD = [0.62, 0.45, 0.36];
/** Book cloth in warm colours: reds, ochres, greens, plum, a little navy and cream. */
export const BOOKS = [[0.34, 0.045, 0.035], [0.42, 0.13, 0.035], [0.5, 0.25, 0.06], [0.3, 0.09, 0.04], [0.2, 0.1, 0.05], [0.05, 0.17, 0.09], [0.24, 0.03, 0.12], [0.6, 0.48, 0.3], [0.07, 0.09, 0.22], [0.45, 0.07, 0.05]];

/** True while anyone is looking roughly toward (x,z), so secret moves wait until nobody is. */
export function watched(S, P, reach = 15, cone = 0.4) {
  for (const p of Object.values(S.players)) {
    if (Math.abs(p.y - P.pos[1]) > 3.4) continue; const dx = P.pos[0] - p.x, dz = P.pos[2] - p.z, d = Math.hypot(dx, dz); if (d > reach) continue; if (d < 1) return true;
    const yaw = p === S.me ? S.me.yaw || 0 : p.yaw || 0; if ((-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d > cone) return true;
  } return false;
}
/** Calls step(n, S) once each time nobody has looked for `secs`, while somebody is in the room. n counts up. */
export function whenAway(P, secs, step) {
  let t = 0, n = 0, armed = true;
  P.update(S => { if (S.snap) return; if (watched(S, P)) { t = 0; armed = true; return; } t += S.dt; if (armed && t > secs && S.near(13)) { armed = false; step(++n, S); } });
}
/** Yaw, in the prop's own space, that turns its front toward m. */
export const facing = (P, m) => { const a = Math.atan2(P.pos[0] - m.x, P.pos[2] - m.z) - P.ry * Math.PI / 180; return Math.atan2(Math.sin(a), Math.cos(a)); };

/** Moulded frame round a w by h opening centred at (cx,cy), front at z - t, back at z. prof: [[across 0..1, forward 0..1],...] from the picture outward. */
const PROF = { gilt: [[0, 0.35], [0.12, 0.55], [0.3, 0.5], [0.55, 1], [0.8, 0.85], [1, 0.1]], plain: [[0, 0.5], [0.1, 0.9], [0.9, 1], [1, 0.1]], thin: [[0, 0.6], [0.5, 1], [1, 0.2]] };
export function frame(B, mat, cx, cy, z, w, h, fw, t, o = {}) {
  const pr = PROF[o.prof || 'gilt'];
  for (const [nx, ny] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const tx = -ny, ty = nx, half = nx ? w / 2 : h / 2, len = nx ? h / 2 : w / 2;
    for (let k = 0; k < pr.length - 1; k++) { const [a0, d0] = pr[k], [a1, d1] = pr[k + 1];
      B.surf(mat, (u, v) => { const a = (a0 + (a1 - a0) * v) * fw, d = (d0 + (d1 - d0) * v) * t, s = (u * 2 - 1) * (len + a), r = half + a; return [cx + tx * s + nx * r, cy + ty * s + ny * r, z - d]; }, 1, 1, { color: o.color }); } }
}
/** Closed book standing on its foot, spine toward -Z. */
export function book(B, x, y, z, w, h, d, color, gilt = true) {
  B.box('leather', x, y, z, x + w, y + h, z + d, { color, cell: 9, skip: 'yZ' });
  if (gilt && w > 0.03) for (const k of [0.16, 0.8]) B.quad('brass', [x + w - 0.002, y + h * k, z - 0.002], [-w + 0.004, 0, 0], [0, 0.012, 0], { cell: 9, color: [1.2, 0.95, 0.6] });
}
/** A shelf row of books from x0 to x1 at height y; skips gaps, leans the odd one. */
export function bookRow(B, P, x0, x1, y, h, d, z, o = {}) {
  const pal = o.pal || BOOKS; let x = x0, last = null;
  while (x < x1 - 0.03) {
    if (P.rnd() < (o.gap ?? 0.05)) { x += P.rnd(0.04, 0.12); continue; }
    const w = Math.min(P.rnd(0.032, 0.075), x1 - x), k = h * P.rnd(0.68, 0.96), c = P.rnd() < 0.35 && last ? last : P.pick(pal), s = P.rnd(0.8, 1.25), col = c.map(q => q * s); last = c;
    if (P.rnd() < (o.lean ?? 0.05)) B.at({ x: x + 0.05, y, z, rz: P.rnd(7, 13) }, () => book(B, 0, 0, P.rnd(0, 0.02), w, k * 0.95, d, col)), x += w + 0.055; else { book(B, x, y, z + P.rnd(0, 0.03), w - 0.003, k, d, col, P.rnd() < 0.5); x += w; }
  }
}
/** Books lying in a pile. Returns the height of the top. */
export function pile(B, P, x, y, z, n, s = 1, o = {}) {
  for (let i = 0; i < n; i++) { const w = P.rnd(0.19, 0.27) * s, d = P.rnd(0.14, 0.2) * s, h = P.rnd(0.028, 0.06), c = P.pick(BOOKS).map(q => q * P.rnd(0.85, 1.3));
    B.at({ x: x + P.rnd(-0.02, 0.02), y, z: z + P.rnd(-0.02, 0.02), ry: P.rnd(-28, 28) + (o.ry || 0) }, () => { B.box('leather', -w / 2, 0, -d / 2, w / 2, h, d / 2, { color: c, cell: 9 }); B.box('parchment', -w / 2 + 0.012, 0.007, -d / 2 - 0.0015, w / 2 + 0.0015, h - 0.007, d / 2 - 0.02, { color: [0.75, 0.66, 0.5], cell: 9, skip: 'xyYZ' }); }); y += h; }
  return y;
}
/** Open book lying face up, centre (0,y,0), reader at -Z. page: rect from P.paint or null. */
export function openBook(B, y, w, d, color, page, rise = 0.028) {
  B.box('leather', -w / 2 - 0.012, y, -d / 2 - 0.01, w / 2 + 0.012, y + 0.012, d / 2 + 0.01, { color, cell: 9 });
  for (const s of [-1, 1]) { const f = (u, v, up) => { const x = (s > 0 ? u : u - 1) * w / 2, k = Math.abs(x) / (w / 2); return [x, y + 0.017 + up + Math.sin(Math.min(1, k * 1.1 + 0.04) * Math.PI) ** 0.6 * rise, (0.5 - v) * d]; };
    B.surf('parchment', (u, v) => f(u, v, 0), 5, 1, { color: [0.95, 0.86, 0.68] });
    if (page) { const [a, b, c, e] = page; B.surf('decal', (u, v) => f(u, v, 0.002), 5, 1, { uv: (u, v) => [a + (c - a) * (0.5 - (s > 0 ? u : u - 1) / 2), b + (e - b) * (1 - v)] }); } }
}
/** A coat hanging from a hook at the origin: L long, w across the shoulders. */
export function coat(b, L, w, c, ph = 0, o = {}) {
  b.surf(o.mat || 'velvet', (u, v) => { const a = u * TAU, t = 1 - v, sh = smooth(t / 0.16), r = mix(0.05, w / 2, sh) * (1 + 0.16 * t), f = 1 + 0.13 * t * Math.sin(a * 6 + ph) + 0.05 * Math.sin(a * 3 - ph), front = -Math.cos(a) > 0.93 ? 0.8 : 1; return [Math.sin(a) * r * f, -0.03 - 0.1 * smooth(Math.abs(Math.sin(a)) * sh) - t * (L - 0.13) - 0.02 * t * Math.sin(a * 6 + ph), Math.cos(a) * r * 0.48 * f * front]; }, o.nu || 20, o.nv || 7, { color: p => { const k = (0.62 + 0.5 * clamp(1 + p[1] / L)) * (Math.abs(p[0]) < 0.02 && p[2] < 0 ? 0.35 : 1); return c.map(q => q * k); } });
  for (const s of [-1, 1]) b.tube(o.mat || 'velvet', [[s * w * 0.4, -0.13, 0, 0.055], [s * w * 0.56, -0.34, -0.02, 0.06], [s * w * 0.55, -0.62, -0.05, 0.058], [s * w * 0.53, -0.68, -0.055, 0.05]], 7, { color: c.map(q => q * 0.85) });
  if (o.collar) b.surf('velvet', (u, v) => { const a = (u - 0.5) * 4.6; return [Math.sin(a) * (0.075 + 0.06 * (1 - v)), -0.02 - 0.09 * (1 - v), -0.02 - Math.cos(a) * (0.05 + 0.07 * (1 - v))]; }, 8, 2, { color: o.collar });
}
/** A body under a dust sheet: head, slumped shoulders, folds that open toward the floor. H tall, in metres. */
export function draped(B, mat, H, o = {}) {
  const k = o.k ?? H / 1.75, head = (o.head ?? 0.125) * k, sh = (o.shoulder ?? 0.27) * k, foot = o.foot ?? 0.37, n = o.folds ?? 8, ph = o.phase ?? 0, tilt = (o.tilt ?? 0.03) * k, bow = (o.bow ?? 0.05) * k, hh = head * 2.35, nv = o.nv || 26;
  B.surf(mat, (u, v) => {
    const a = u * TAU, sx = Math.sin(a), cz = Math.cos(a), q = 1 - v, d = q < 0.34 ? (q / 0.34) ** 1.35 * (hh + 0.2 * k) : hh + 0.2 * k + (q - 0.34) / 0.66 * (H - hh - 0.2 * k); // d = metres below the crown; more rows near the head
    const dome = d < hh * 0.52 ? Math.sqrt(Math.max(0, 1 - (1 - d / (hh * 0.52)) ** 2)) : 1, neck = smooth((d - hh * 0.55) / (hh * 0.5)), sho = smooth((d - hh * 0.86) / (0.2 * k)), fall = clamp((d - hh - 0.12 * k) / (H - hh - 0.12 * k));
    const face = -cz > 0 ? 1 : 0, nx = head * dome * (1 - 0.16 * neck), rx = mix(nx, sh, sho) * (1 + fall * 0.02), rz = mix(head * 1.14 * dome * (1 - 0.1 * neck), sh * 0.66, sho);
    const fx = mix(rx, foot, smooth(fall * 1.05 - 0.05) * 0.9), fz = mix(rz, foot, smooth(fall * 1.1) * 0.95), amp = 0.02 + 0.3 * fall ** 0.9, f = Math.sin(a * n + ph + 0.9 * Math.sin(a * 2 + ph)) * 0.62 + Math.sin(a * (n - 3) - ph * 1.7 + 0.5) * 0.38, m = 1 + (Math.max(f, -0.75) - 0.12) * amp * (0.35 + 0.65 * sho);
    const e = Math.exp(-((d - hh * 0.46) ** 2) / (head * head * 0.06)), eye = e * Math.exp(-((Math.abs(sx) - 0.4) ** 2) * 40) * face * 0.24 * head * (o.eyes ?? 1), mouth = Math.exp(-((d - hh * 0.74) ** 2) / (head * head * 0.035)) * Math.exp(-(sx * sx) * 14) * face * 0.2 * head * (o.eyes ?? 1);
    const w = Math.exp(-((d / (hh * 1.1)) ** 2) * 1.2); let y = H - d; if (fall > 0.94) y = Math.max(0.006, y + 0.02 + 0.03 * f);
    return [tilt * w + sx * fx * m, y, -bow * w + cz * fz * m + eye + mouth];
  }, o.nu || 36, nv, { color: o.color });
}

// ---------------------------------------------------------------- painted people
export const PEOPLE = { // hair, top and trim follow src/render/characters/humans.js, seen through a century of varnish
  dex: { skin: '#cfa684', hair: '#5e3d1e', top: '#7a2024', trim: '#cfc4a8', style: 'quiff' }, milo: { skin: '#b08464', hair: '#241711', top: '#8a6a22', trim: '#2a2c34', style: 'curls' },
  sage: { skin: '#7d5540', hair: '#140d0d', top: '#33503c', trim: '#c4b897', style: 'puffs' }, ivy: { skin: '#d8b89c', hair: '#0f0d14', top: '#4a345f', trim: '#a85670', style: 'bob' },
  wren: { skin: '#cfa285', hair: '#6e3a20', top: '#9a7a24', trim: '#365f5c', style: 'plaits' }, pip: { skin: '#dcc6b0', hair: '#8f7048', top: '#c8c0ac', trim: '#4d5c80', style: 'long' },
};
/** Figure in old oils, feet at (x,y), h tall: long face, sunken eyes, small mouth. o: {closed, blank, tired 0..1, mouth, hands, lean, head}. Returns eye spots [[x,y],[x,y]], the size of a pupil, and the face [x,y,half width]. */
export function person(g, who, x, y, h, o = {}) {
  const c = typeof who === 'string' ? PEOPLE[who] || PEOPLE.dex : who, u = h / 10, k = o.head || 1, W = 0.98 * u * k, H = 1.62 * u * k, hx = x + (o.lean || 0) * u, hy = y - 5.75 * u - 0.55 * u - H * 0.86, long = c.style === 'long' || c.style === 'plaits', side = -1; g.save(); g.lineCap = g.lineJoin = 'round';
  const E = (px, py, a, b, f, rot = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(px, py, a, b, rot, 0, 7); g.fill(); }, L = (w, col, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 4) g.lineTo(p[2], p[3]); else g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); };
  const soft = (px, py, a, b, col, al) => { g.save(); g.translate(px, py); g.scale(a, b); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(${col},${al})`); r.addColorStop(0.45, `rgba(${col},${al * 0.75})`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (const s of [-1, 1]) { L(0.4 * u, '#17100f', x + s * 0.45 * u, y - 2.2 * u, x + s * 0.5 * u, y - 0.2 * u); E(x + s * 0.62 * u, y - 0.12 * u, 0.5 * u, 0.2 * u, '#0e0909'); }
  g.fillStyle = c.hair; if (c.style === 'long' || c.style === 'bob') { const lo = c.style === 'long' ? 2.1 : 1.02; g.beginPath(); g.moveTo(hx - W * 1.02, hy - H * 0.3); g.quadraticCurveTo(hx - W * 1.45, hy + H * lo * 0.6, hx - W * 1.12, hy + H * lo); g.lineTo(hx + W * 1.12, hy + H * lo); g.quadraticCurveTo(hx + W * 1.45, hy + H * lo * 0.6, hx + W * 1.02, hy - H * 0.3); g.fill(); }
  const skin = g.createLinearGradient(hx - W, 0, hx + W, 0); skin.addColorStop(0, c.skin); skin.addColorStop(0.45, c.skin); skin.addColorStop(1, '#4a2c30'); // lit from the left, as painters do
  g.fillStyle = skin; g.beginPath(); g.moveTo(hx - 0.33 * u, hy + H * 0.7); g.lineTo(x - 0.42 * u, y - 5.5 * u); g.lineTo(x + 0.42 * u, y - 5.5 * u); g.lineTo(hx + 0.33 * u, hy + H * 0.7); g.fill(); soft(hx, hy + H * 1.0, 0.6 * u, 0.4 * u, '30,14,20', 0.75);
  const top = g.createLinearGradient(x - 1.6 * u, y - 6 * u, x + 1.2 * u, y - 1.4 * u); top.addColorStop(0, c.top); top.addColorStop(0.5, c.top); top.addColorStop(1, '#171017'); const f = long ? 1.95 : c.style === 'quiff' || c.style === 'curls' ? 0.95 : 1.3; // narrow shoulders, long skirts
  g.fillStyle = top; g.beginPath(); g.moveTo(x - 0.4 * u, y - 5.9 * u); g.quadraticCurveTo(x - 1.15 * u, y - 5.65 * u, x - 1.2 * u, y - 4.9 * u); g.quadraticCurveTo(x - 0.8 * u, y - 3.9 * u, x - f * u, y - 1.7 * u); g.quadraticCurveTo(x, y - 1.45 * u, x + f * u, y - 1.7 * u); g.quadraticCurveTo(x + 0.8 * u, y - 3.9 * u, x + 1.2 * u, y - 4.9 * u); g.quadraticCurveTo(x + 1.15 * u, y - 5.65 * u, x + 0.4 * u, y - 5.9 * u); g.fill();
  for (let i = 0; i < 5; i++) L(0.09 * u, 'rgba(12,6,12,.45)', x + (i - 2) * 0.2 * u, y - 3.9 * u, x + (i - 2) * 0.3 * u, y - 3 * u, x + (i - 2) * f * 0.38 * u, y - 1.8 * u);
  for (const s of [-1, 1]) { const fr = o.hands === 'front', ex = x + s * (fr ? 1.25 : 1.4) * u, wx = x + s * (fr ? 0.22 : 1.42) * u, wy = y - (fr ? 3.7 : 2.75) * u; L(0.52 * u, s > 0 ? '#171017' : c.top, x + s * 0.98 * u, y - 5.25 * u, ex, y - 4.2 * u, wx, wy); g.strokeStyle = c.trim; E(wx, wy + 0.12 * u, 0.24 * u, 0.16 * u, c.trim); for (let i = 0; i < 4; i++) L(0.1 * u, s > 0 ? '#8a6456' : c.skin, wx + (i - 1.5) * 0.1 * u, wy + 0.2 * u, wx + (i - 1.5) * 0.15 * u, wy + (0.85 - Math.abs(i - 1.5) * 0.12) * u); }
  g.fillStyle = c.trim; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y - 5.55 * u); g.quadraticCurveTo(x + s * 0.4 * u, y - 5.95 * u, x + s * 0.62 * u, y - 5.8 * u); g.lineTo(x + s * 0.5 * u, y - 5.2 * u); g.fill(); }
  const face = () => { g.beginPath(); g.moveTo(hx, hy - H); g.bezierCurveTo(hx + W * 1.12, hy - H, hx + W * 1.18, hy - H * 0.1, hx + W * 0.82, hy + H * 0.36); g.quadraticCurveTo(hx + W * 0.5, hy + H * 0.96, hx, hy + H); g.quadraticCurveTo(hx - W * 0.5, hy + H * 0.96, hx - W * 0.82, hy + H * 0.36); g.bezierCurveTo(hx - W * 1.18, hy - H * 0.1, hx - W * 1.12, hy - H, hx, hy - H); }; g.fillStyle = skin; face(); g.fill();
  g.save(); face(); g.clip(); const ey = hy + H * 0.02, ex = W * 0.42, er = W * 0.15; soft(hx + W * 0.95, hy + H * 0.2, W * 0.95, H * 1.1, '26,12,24', 0.7); soft(hx - W * 0.75, hy + H * 0.48, W * 0.45, H * 0.4, '60,30,34', 0.5); soft(hx, hy + H * 0.95, W * 0.8, H * 0.2, '40,20,26', 0.5); soft(hx - W * 0.25, hy - H * 0.55, W * 0.6, H * 0.3, '255,240,210', 0.3); g.restore();
  for (const s of [-1, 1]) { const px = hx + s * ex; soft(px, ey + H * 0.02, W * 0.42, H * (0.21 + 0.05 * (o.tired || 0)), '34,14,30', 0.8); if (o.tired) soft(px, ey + H * 0.15, W * 0.3, H * 0.1, '60,20,60', 0.6 * o.tired);
    if (o.closed) { L(0.07 * u * k, '#120a10', px - er * 1.7, ey, px, ey + er * 1.5, px + er * 1.7, ey); } else { E(px, ey, er * 1.65, er * 1.05, s > 0 ? '#a49c92' : '#d6cfbe'); L(0.06 * u * k, '#120a10', px - er * 1.8, ey, px, ey - er * 2, px + er * 1.8, ey); if (!o.blank) { E(px, ey, er * 0.62, er * 0.8, '#0a0608'); E(px - er * 0.25, ey - er * 0.3, er * 0.2, er * 0.2, '#fff'); } }
    L(0.06 * u * k, 'rgba(24,12,16,.7)', px - s * er * 1.8, ey - H * 0.17, px + s * er * 0.6, ey - H * 0.27, px + s * er * 2.2, ey - H * 0.17); }
  L(0.07 * u * k, 'rgba(50,22,26,.55)', hx + W * 0.1, ey - H * 0.08, hx + W * 0.1, hy + H * 0.25, hx + W * 0.2, hy + H * 0.4); L(0.09 * u * k, 'rgba(40,16,22,.75)', hx - W * 0.12, hy + H * 0.43, hx, hy + H * 0.47, hx + W * 0.16, hy + H * 0.42); soft(hx + W * 0.2, hy + H * 0.3, W * 0.16, H * 0.2, '40,18,26', 0.5);
  const m = o.mouth ?? 0.2; if (m !== null) { L(0.1 * u * k, '#5a1a20', hx - W * 0.2, hy + H * 0.66, hx, hy + H * (0.66 + m * 0.07), hx + W * 0.2, hy + H * 0.66); soft(hx, hy + H * 0.74, W * 0.2, H * 0.05, '40,14,20', 0.5); }
  g.fillStyle = c.hair; const fringe = (d, dip) => { g.beginPath(); g.moveTo(hx - W * 1.08, hy + H * dip); g.bezierCurveTo(hx - W * 1.3, hy - H * 1.3 * d, hx + W * 1.3, hy - H * 1.3 * d, hx + W * 1.08, hy + H * dip); g.quadraticCurveTo(hx + W * 0.9, hy - H * 0.5, hx + W * 0.1, hy - H * 0.72); g.quadraticCurveTo(hx - W * 0.85, hy - H * 0.5, hx - W * 1.08, hy + H * dip); g.fill(); };
  if (c.style === 'quiff') { fringe(1, -0.15); g.beginPath(); g.moveTo(hx - W * 0.95, hy - H * 0.55); g.quadraticCurveTo(hx - W * 0.8, hy - H * 1.65, hx + W * 1.15, hy - H * 1.35); g.quadraticCurveTo(hx + W * 1.1, hy - H * 0.75, hx - W * 0.95, hy - H * 0.55); g.fill(); }
  else if (c.style === 'curls') { fringe(1, -0.1); for (let i = 0; i < 11; i++) { const a = Math.PI * (0.98 + i * 0.104); E(hx + Math.cos(a) * W * 1.1, hy - H * 0.28 + Math.sin(a) * H * 0.85, W * 0.3, W * 0.27, c.hair); } }
  else if (c.style === 'puffs') { fringe(1, -0.2); for (const s of [-1, 1]) E(hx + s * W * 1.02, hy - H * 0.95, W * 0.66, W * 0.7, c.hair); }
  else if (c.style === 'bob') { fringe(1.02, 0.15); g.fillRect(hx - W * 0.85, hy - H * 0.62, W * 1.7, H * 0.3); L(0.16 * u, c.trim, hx + W * 0.45, hy - H * 0.72, hx + W * 0.95, hy - H * 0.55); }
  else { fringe(1.05, 0.1); if (c.style === 'long') { for (const s of [-1, 1]) { g.fillStyle = c.trim; g.beginPath(); g.moveTo(hx + W * 0.1, hy - H * 1.02); g.quadraticCurveTo(hx + W * (0.1 + s * 0.4), hy - H * 1.4, hx + W * (0.1 + s * 0.85), hy - H * 1.12); g.quadraticCurveTo(hx + W * (0.1 + s * 0.5), hy - H * 0.95, hx + W * 0.1, hy - H * 1.02); g.fill(); } } else for (const s of [-1, 1]) for (let i = 0; i < 5; i++) E(hx + s * W * (1.15 + i * 0.05), hy + H * (0.35 + i * 0.27), W * 0.2, H * 0.16, c.hair, s * 0.4); }
  for (let i = 0; i < 7; i++) L(0.035 * u * k, i & 1 ? 'rgba(255,230,190,.16)' : 'rgba(8,4,8,.4)', hx + (i - 3) * W * 0.28, hy - H * 0.95, hx + (i - 3) * W * 0.38, hy - H * 0.8, hx + (i - 3) * W * 0.34, hy - H * 0.58);
  g.restore(); return { eyes: [[hx - ex, ey], [hx + ex, ey]], r: er, face: [hx, hy, W] };
}
/** Where person() puts the eyes, for pupils that are separate moving parts. */
export const eyesOf = (x, y, h, k = 1, lean = 0) => { const u = h / 10, H = 1.62 * u * k, ey = y - 6.3 * u - H * 0.84; return { eyes: [-1, 1].map(s => [x + lean * u + s * 0.4116 * u * k, ey]), r: 0.147 * u * k }; };
/** Old oil-paint ground: warm glow in the middle, dark corners. */
export function ground(g, w, h, a = '#5a3a26', b = '#1a0f0e', cy = 0.42) { const r = g.createRadialGradient(w / 2, h * cy, 4, w / 2, h * cy, h * 0.75); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(-3, -3, w + 6, h + 6); }
/** Brushwork, craquelure and brown varnish over a finished picture. */
export function varnish(g, w, h, age = 1, seed = 5) {
  let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; g.save(); g.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const x = R() * w, y = R() * h, a = R() * 3; g.strokeStyle = i & 1 ? 'rgba(255,230,180,.045)' : 'rgba(20,8,10,.07)'; g.lineWidth = 2 + R() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke(); }
  g.strokeStyle = 'rgba(16,8,6,.3)'; g.lineWidth = 0.6; for (let i = 0; i < 26 * age; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 12; y += (R() - 0.35) * 10; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = `rgba(120,70,20,${0.1 * age})`; g.fillRect(-3, -3, w + 6, h + 6); g.restore();
}
/** Paper with age. */
export function paper(g, w, h, c = '#e4d6b4', seed = 9) { g.fillStyle = c; g.fillRect(-3, -3, w + 6, h + 6); specks(g, w, h, 26, 'rgba(120,80,30,.13)', 1, 9, seed); g.strokeStyle = 'rgba(90,55,20,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }
