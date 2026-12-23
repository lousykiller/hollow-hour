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
export const PEOPLE = { // hair, top, skin follow src/render/characters/humans.js
  dex: { skin: '#e3ac84', hair: '#8a5a28', top: '#a8252c', trim: '#efe6d2', style: 'quiff' }, milo: { skin: '#c98f68', hair: '#3a2417', top: '#d9a21f', trim: '#23262e', style: 'curls' },
  sage: { skin: '#8a5a3c', hair: '#1c1210', top: '#3f7050', trim: '#e9dcc0', style: 'puffs' }, ivy: { skin: '#f0c6a4', hair: '#15121c', top: '#6d46a8', trim: '#e86a9a', style: 'bob' },
  wren: { skin: '#eab48f', hair: '#b0582a', top: '#f2c21c', trim: '#3f8a86', style: 'plaits' }, pip: { skin: '#f6d3b8', hair: '#c99a5c', top: '#e9dcc6', trim: '#6f86c0', style: 'long' },
};
/** Storybook figure in oils, feet at (x,y), h tall. o: {closed, tired 0..1, crude 0..1, look, mouth}. Returns eye spots [[x,y],[x,y]] and their radius. */
export function person(g, who, x, y, h, o = {}) {
  const c = typeof who === 'string' ? PEOPLE[who] || PEOPLE.dex : who, u = h / 10, hx = x + (o.lean || 0) * u, hy = y - h + 2.2 * u, r = 1.75 * u, line = 'rgba(24,12,10,.75)'; g.save(); g.lineCap = g.lineJoin = 'round';
  const E = (px, py, a, b, f, rot = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(px, py, a, b, rot, 0, 7); g.fill(); };
  g.strokeStyle = '#2a1c1a'; g.lineWidth = 0.75 * u; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 0.65 * u, y - 2.4 * u); g.lineTo(x + s * 0.7 * u, y - 0.2 * u); g.stroke(); E(x + s * 0.85 * u, y - 0.15 * u, 0.7 * u, 0.32 * u, '#17100f'); }
  const k = o.head || 1, ny = hy + 1.5 * u; const headOn = () => { g.translate(hx, ny); g.scale(k, k); g.translate(-hx, -ny); }; g.save(); headOn();
  if (c.style === 'long') { E(hx, hy + 1.1 * u, 1.95 * u, 2.6 * u, c.hair); } if (c.style === 'bob') { g.fillStyle = c.hair; g.beginPath(); g.roundRect(hx - 2.05 * u, hy - 1.9 * u, 4.1 * u, 3.9 * u, 1.5 * u); g.fill(); } g.restore();
  const sk = c.style === 'long' ? 1 : 0; g.fillStyle = c.top; g.beginPath(); g.moveTo(x - 1.05 * u, y - 5.9 * u); g.quadraticCurveTo(x - (1.5 + sk * 0.2) * u, y - 4.6 * u, x - (1.5 + sk * 0.75) * u, y - 2.0 * u); g.lineTo(x + (1.5 + sk * 0.75) * u, y - 2.0 * u); g.quadraticCurveTo(x + (1.5 + sk * 0.2) * u, y - 4.6 * u, x + 1.05 * u, y - 5.9 * u); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(x + 0.3 * u, y - 5.8 * u); g.lineTo(x + 1.05 * u, y - 5.9 * u); g.lineTo(x + (1.5 + sk * 0.7) * u, y - 2.0 * u); g.lineTo(x + 0.7 * u, y - 2.0 * u); g.fill();
  for (const s of [-1, 1]) { g.strokeStyle = c.top; g.lineWidth = 0.95 * u; g.beginPath(); g.moveTo(x + s * 1.05 * u, y - 5.4 * u); g.quadraticCurveTo(x + s * 1.9 * u, y - 4.4 * u, x + s * (o.hands === 'front' ? 0.35 : 1.7) * u, y - 3.4 * u); g.stroke(); E(x + s * (o.hands === 'front' ? 0.25 : 1.7) * u, y - 3.15 * u, 0.42 * u, 0.42 * u, c.skin); }
  g.strokeStyle = c.trim; g.lineWidth = 0.32 * u; g.beginPath(); g.moveTo(x - 0.8 * u, y - 5.7 * u); g.quadraticCurveTo(x, y - 5.0 * u, x + 0.8 * u, y - 5.7 * u); g.stroke();
  headOn(); E(hx, hy, r, r * 0.98, c.skin); g.save(); g.beginPath(); g.ellipse(hx, hy, r, r * 0.98, 0, 0, 7); g.clip(); E(hx + r * 0.75, hy + r * 0.25, r * 0.65, r * 1.1, 'rgba(60,20,20,.22)'); g.restore();
  g.fillStyle = c.hair; const cap = (d, lo) => { g.beginPath(); g.ellipse(hx, hy - 0.15 * u, r * d, r * d, 0, Math.PI + lo, TAU - lo); g.fill(); };
  if (c.style === 'quiff') { cap(1.04, 0.25); g.beginPath(); g.moveTo(hx - 1.6 * u, hy - 0.9 * u); g.quadraticCurveTo(hx - 0.9 * u, hy - 3.0 * u, hx + 1.9 * u, hy - 2.4 * u); g.quadraticCurveTo(hx + 1.2 * u, hy - 1.0 * u, hx - 1.6 * u, hy - 0.9 * u); g.fill(); }
  else if (c.style === 'curls') for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * 0.12); E(hx + Math.cos(a) * r * 0.98, hy - 0.25 * u + Math.sin(a) * r * 0.92, 0.68 * u, 0.62 * u, c.hair); }
  else if (c.style === 'puffs') { cap(1.05, 0.12); for (const s of [-1, 1]) E(hx + s * 1.6 * u, hy - 1.55 * u, 1.0 * u, 0.95 * u, c.hair); }
  else if (c.style === 'bob') { g.beginPath(); g.ellipse(hx, hy - 0.5 * u, r * 1.08, r * 0.95, 0, Math.PI, TAU); g.fill(); g.fillRect(hx - r * 0.85, hy - 0.62 * u, r * 1.7, 0.4 * u); E(hx + 1.35 * u, hy - 0.7 * u, 0.42 * u, 0.14 * u, c.trim, -0.3); }
  else { cap(1.07, 0.06); g.beginPath(); g.moveTo(hx - r, hy - 0.2 * u); g.quadraticCurveTo(hx - 0.7 * u, hy - 1.5 * u, hx + 0.2 * u, hy - 1.35 * u); g.quadraticCurveTo(hx + 1.2 * u, hy - 1.2 * u, hx + r, hy - 0.1 * u); g.lineTo(hx + r * 0.9, hy - 1.3 * u); g.lineTo(hx - r * 0.9, hy - 1.3 * u); g.fill(); if (c.style === 'long') { E(hx - 0.55 * u, hy - 1.95 * u, 0.6 * u, 0.34 * u, c.trim, 0.4); E(hx + 0.55 * u, hy - 1.95 * u, 0.6 * u, 0.34 * u, c.trim, -0.4); } }
  const ey = hy + 0.2 * u, er = 0.3 * u; for (const s of [-1, 1]) { const px = hx + s * 0.68 * u;
    if (o.tired) E(px, ey + 0.32 * u, 0.42 * u, 0.24 * u, `rgba(70,40,80,${0.5 * o.tired})`);
    g.strokeStyle = line; g.lineWidth = 0.17 * u; if (o.closed) { g.beginPath(); g.arc(px, ey - 0.1 * u, 0.36 * u, 0.25, 2.9); g.stroke(); } else if (o.blank) E(px, ey, er, er * 1.15, '#f3ecdc'); else { E(px, ey, er * 0.82, er * 1.05, '#1c100e'); E(px - er * 0.25, ey - er * 0.4, er * 0.28, er * 0.28, '#fff'); }
    E(px + s * 0.25 * u, ey + 0.68 * u, 0.36 * u, 0.24 * u, 'rgba(220,90,70,.28)'); }
  g.strokeStyle = 'rgba(120,40,36,.9)'; g.lineWidth = 0.17 * u; g.beginPath(); const m = o.mouth ?? 0.5; if (m !== null) { g.moveTo(hx - 0.42 * u, hy + 0.98 * u); g.quadraticCurveTo(hx, hy + (0.98 + m * 0.55) * u, hx + 0.42 * u, hy + 0.98 * u); g.stroke(); }
  g.restore(); const Y = q => ny + (q - ny) * k; return { eyes: [[hx - 0.68 * u * k, Y(ey)], [hx + 0.68 * u * k, Y(ey)]], r: er * k, face: [hx, Y(hy), r * k] };
}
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
