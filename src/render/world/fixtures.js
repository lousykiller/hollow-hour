// Built-in architectural fittings: chandeliers, sconces, hearths, windows, curtains, rails.
export const WARM = [1.0, 0.56, 0.24], ELEC = [1.0, 0.72, 0.42], MOON = [0.30, 0.46, 1.0];
const TAU = Math.PI * 2;

export function chandelier(C, x, y, z, ceilY, R = 0.9, arms = 8, lamp = 1, bare = false) { // bare: its drops are a prop of their own, because they move
  const B = C.B, gold = [1, 0.95, 0.8];
  B.lathe('brass', x, y, z, [[0, -0.45], [0.07, -0.38], [0.03, -0.3], [0.16, -0.12], [0.18, 0], [0.05, 0.12], [0.09, 0.3], [0.03, 0.45], [0.025, 0.7]], 8, { color: gold });
  B.tube('brass', [[x, y + 0.7, z, 0.018], [x, ceilY - 0.05, z, 0.018]], 5);
  B.lathe('brass', x, ceilY, z, [[0.02, -0.14], [0.12, -0.08], [0.22, 0]], 10);
  const tier = (r, ty, n, off) => {
    for (let i = 0; i < n; i++) {
      const a = (i + off) * TAU / n, cs = Math.sin(a), sn = Math.cos(a), P = (k, h, rad) => [x + cs * r * k, y + ty + h, z + sn * r * k, rad];
      B.tube('brass', [P(0.12, -0.05, 0.022), P(0.45, -0.3, 0.018), P(0.8, -0.24, 0.016), P(1, 0, 0.014)], 4, { color: gold });
      const [cx, cy, cz] = P(1, 0);
      B.lathe('brass', cx, cy, cz, [[0.01, 0], [0.085, 0.04], [0.09, 0.055]], 6);
      B.lathe('porcelain', cx, cy, cz, [[0.028, 0.05], [0.028, 0.2], [0, 0.2]], 5);
      B.lathe('glowE', cx, cy, cz, [[0, 0.2], [0.03, 0.245], [0, 0.32]], 5, { color: [3.0, 2.0, 1.0] });
      C.flame(cx, cy + 0.27, cz, 0.12, 'electric');
      B.lathe('glowE', cx, cy - 0.17, cz, [[0, -0.055], [0.025, 0], [0, 0.04]], 4, { color: [0.75, 0.62, 0.48] });
      // swag of drops to the next arm
      const b2 = (i + 1 + off) * TAU / n, x2 = x + Math.sin(b2) * r, z2 = z + Math.cos(b2) * r;
      if (!bare) for (let k = 1; k < 4; k++) { const t = k / 4; B.lathe('glowE', cx + (x2 - cx) * t, cy - 0.04 - Math.sin(t * Math.PI) * 0.16, cz + (z2 - cz) * t, [[0, -0.022], [0.018, 0], [0, 0.022]], 4, { color: [0.55, 0.52, 0.55] }); }
    }
  };
  tier(R, 0, arms, 0); if (R > 1) tier(R * 0.55, 0.42, Math.ceil(arms * 0.6), 0.5);
  C.halo(x, y + 0.1, z, R * 2.6, 'electric', 0.5);
  C.lamp(x, y - 0.25, z, ELEC, lamp * (1.2 + R), 7 + R * 5, 1);
}

export function sconce(C, F, s, y = 2.15, o = {}) {
  const B = C.B; F.box(B, 'brass', s - 0.07, s + 0.07, y - 0.32, y + 0.05, 0, 0.035);
  const p = (d, h, r) => [...F.p(s, h, d), r];
  B.tube('brass', [p(0.03, y - 0.2, 0.016), p(0.16, y - 0.27, 0.016), p(0.22, y - 0.12, 0.014)], 4);
  const [x, yy, z] = F.p(s, y - 0.12, 0.22);
  B.lathe('brass', x, yy, z, [[0.01, 0], [0.08, 0.035], [0.085, 0.05]], 7);
  B.lathe('porcelain', x, yy, z, [[0.025, 0.04], [0.025, 0.22], [0, 0.22]], 6);
  C.flame(x, yy + 0.28, z, 0.13, 'base'); C.halo(x, yy + 0.28, z, 1.0, 'base', 0.55);
  const [lx, ly, lz] = F.p(s, y + 0.2, 0.42);
  C.lamp(lx, ly, lz, WARM, o.i ?? 1.25, o.r ?? 6, 0, { flick: true });
}

export function candelabra(C, x, y, z, h = 1.35, i = 1.1) {
  const B = C.B;
  B.lathe('brass', x, y, z, [[0.2, 0], [0.17, 0.04], [0.04, 0.1], [0.028, h * 0.5], [0.06, h * 0.55], [0.028, h * 0.62], [0.026, h]], 8);
  for (const [dx, dz, dh] of [[0, 0, 0.12], [0.2, 0, 0], [-0.2, 0, 0]]) {
    if (dx) B.tube('brass', [[x, y + h - 0.14, z, 0.014], [x + dx * 0.7, y + h - 0.16, z + dz, 0.013], [x + dx, y + h, z + dz, 0.012]], 4);
    B.lathe('porcelain', x + dx, y + h + dh - 0.02, z + dz, [[0.045, 0], [0.024, 0.02], [0.024, 0.17], [0, 0.17]], 5);
    C.flame(x + dx, y + h + dh + 0.22, z + dz, 0.11, 'base');
  }
  C.halo(x, y + h + 0.25, z, 1.3, 'base', 0.55);
  C.lamp(x, y + h + 0.4, z, WARM, i, 6.5, 0, { flick: true });
}

/** Hearth or kitchen range on wall F centred at s. */
export function hearth(C, F, s, H, o = {}) {
  const B = C.B, body = o.range ? 'brick' : 'panel', trim = o.range ? 'copper' : 'marble', w = o.range ? 2.6 : 2.2, a = s - w / 2, b = s + w / 2, op = w / 2 - 0.45, oh = o.range ? 1.45 : 1.15, d = 0.45;
  const up = o.range ? 'brick' : o.paper || 'plaster';
  F.box(B, up, a + 0.15, b - 0.15, oh + 0.35, H, 0, d - 0.05, { cell: 0.55 });
  F.box(B, body, a, s - op, 0, oh + 0.35, 0, d + 0.06, { cell: 0.5 }); F.box(B, body, s + op, b, 0, oh + 0.35, 0, d + 0.06, { cell: 0.5 });
  F.box(B, body, s - op, s + op, oh, oh + 0.35, 0, d + 0.06, { cell: 0.5 });
  F.box(B, trim === 'marble' ? 'stone' : trim, a - 0.15, b + 0.15, oh + 0.35, oh + 0.45, 0, d + 0.2, { color: [0.62, 0.56, 0.5] });
  F.box(B, 'stone', a - 0.1, b + 0.1, 0, 0.07, 0, d + 0.55, { color: [0.55, 0.52, 0.5] });
  if (!o.range) for (const e of [s - op - 0.14, s + op + 0.14]) F.box(B, 'brass', e - 0.035, e + 0.035, 0.1, oh, d + 0.06, d + 0.09, { color: [0.4, 0.34, 0.26] });
  F.patch(B, 'soot', s - op, s + op, 0.07, oh, 0.06, { color: [0.6, 0.55, 0.5] });
  F.box(B, 'soot', s - op, s + op, 0.07, 0.1, 0, d + 0.06);
  if (!o.range) for (let k = -2; k <= 2; k++) { const [x, y, z] = F.p(s + k * op * 0.33, 0.17, 0.3 + (k & 1) * 0.06);
    B.lathe('glowB', x, y, z, [[0, -0.07], [0.11, -0.02], [0.08, 0.05], [0, 0.07]], 5, { color: k & 1 ? [1.6, 0.42, 0.08] : [0.8, 0.16, 0.03] });
    if (!(k & 1)) C.flame(x, y + 0.2 + (k ? 0 : 0.1), z, k ? 0.34 : 0.56, 'base'); else C.flame(x, y + 0.1, z + 0.02, 0.27, 'base'); }
  if (!o.range) for (const [dy, k] of [[0.16, 0.13], [0.27, -0.1]]) { const a = F.p(s - op * 0.7, dy - 0.05, 0.28 + k * 0.3), b = F.p(s + op * 0.7, dy + 0.03, 0.34 - k * 0.3); B.tube('wood', [[...a, 0.07], [...b, 0.06]], 6, { color: [0.3, 0.24, 0.21] }); }
  const [hx, hy, hz] = F.p(s, 0.5, d + 0.25); C.halo(hx, hy, hz, 2.6, 'base', 0.5);
  const [lx, ly, lz] = F.p(s, 0.75, d + (o.range ? 1.1 : 0.5)); C.lamp(lx, ly, lz, [1.0, 0.42, 0.14], o.range ? 1.7 : 2.4, 8, 0, { flick: true, hearth: true });
  if (!o.range) C.ember(F.p(s, 0.25, 0.35));
  C.solidWall(F, a, b, 0, H, 0, d + 0.06);
  C.fixture('hearth', F.p(s, 0, d / 2), w, d);
  if (o.range) { // copper hood; the iron range and the pans under it are the prop ki_stove
    B.surf('copper', (u, v) => F.p(a + 0.1 + (b - a - 0.2) * u + (u - 0.5) * -0.7 * v, 2.2 + v * 0.9, d + 0.45 - 0.4 * v), 6, 3, { color: [0.6, 0.68, 0.7] });
  } else { // mantel clock and candlesticks
    const [x, y, z] = F.p(s, oh + 0.45, d * 0.8); if (!o.bare) B.lathe('brass', x, y, z, [[0.14, 0], [0.11, 0.05], [0.13, 0.2], [0.08, 0.3], [0, 0.33]], 8);
    for (const e of [-1.04, 1.04]) { const [px, py, pz] = F.p(s + e, oh + 0.45, d + 0.06); B.lathe('brass', px, py, pz, [[0.07, 0], [0.02, 0.05], [0.018, 0.2], [0.04, 0.23]], 6); B.lathe('porcelain', px, py, pz, [[0.022, 0.23], [0.022, 0.38], [0, 0.38]], 5); C.flame(px, py + 0.44, pz, 0.1, 'base'); }
  }
}

/** Velvet curtain panel hanging from y1 to y0, gathered toward its outer edge. side -1 left / +1 right. */
export function curtain(C, F, sEdge, side, width, y0, y1, color) {
  C.B.surf('velvet', (u, v) => {
    const t = 1 - v; // 0 top, 1 bottom
    const tie = Math.exp(-((t - 0.62) ** 2) * 28), w = width * (1 - 0.55 * tie - 0.15 * t);
    const uu = side < 0 ? u : 1 - u, edge = side < 0 ? sEdge + uu * w : sEdge - uu * w;
    return F.p(edge, y0 + (y1 - y0) * v, 0.14 + Math.sin(uu * Math.PI * 7) * 0.055 * (1 - 0.6 * tie));
  }, 12, 6, { color, uv: (u, v) => [u * 3, v * (y1 - y0) / 0.6] });
}

/** Window trim, glazing, mullions, curtains, moon shaft and moonlight lamp. The wall opening is cut by the shell. */
export function windowUnit(C, F, op, o = {}) {
  const B = C.B, { s0, s1, y0, y1, arch } = op, w = s1 - s0, r = w / 2, c = s0 + r;
  const top = arch ? s => y1 - r + Math.sqrt(Math.max(0, r * r - (s - c) ** 2)) : () => y1;
  const nu = arch ? 14 : 2;
  F.patch(B, 'window', s0, s1, y0, top, -0.13, { nu, nv: 4, uv: (u, v) => [u * w, v * (top(s0 + w * u) - y0)] });
  const bar = o.barColor || [0.55, 0.5, 0.48], mull = (a, b, h0, h1) => F.box(B, 'panel', a, b, h0, h1, -0.13, -0.085, { color: bar });
  for (let i = 1; i < 3; i++) { const s = s0 + w * i / 3; mull(s - 0.025, s + 0.025, y0, top(s)); }
  const spring = arch ? y1 - r : y1, n = Math.max(1, Math.round((spring - y0) / 0.75));
  for (let i = 1; i <= n; i++) { const y = y0 + (spring - y0) * i / n; if (y < y1 - 0.1) mull(s0, s1, y - 0.022, y + 0.022); }
  if (arch) for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; B.tube('panel', [[...F.p(c, spring, -0.1), 0.018], [...F.p(c - Math.cos(a) * r, spring + Math.sin(a) * r, -0.1), 0.018]], 3, { color: bar }); }
  // frame
  const fc = o.frameColor || [1, 0.92, 0.85];
  F.box(B, 'panel', s0 - 0.11, s0, y0, spring, 0, 0.055, { color: fc }); F.box(B, 'panel', s1, s1 + 0.11, y0, spring, 0, 0.055, { color: fc });
  F.box(B, 'panel', s0 - 0.16, s1 + 0.16, y0 - 0.1, y0, 0, 0.16, { color: fc });
  if (arch) B.tube('panel', Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [...F.p(c - Math.cos(a) * (r + 0.05), spring + Math.sin(a) * (r + 0.05), 0.02), 0.07]; }), 5, { color: fc });
  else F.box(B, 'panel', s0 - 0.16, s1 + 0.16, y1, y1 + 0.14, 0, 0.09, { color: fc });
  if (o.curtain) {
    const ry = arch ? spring + 0.25 : y1 + 0.24, cy0 = o.curtainFloor ?? Math.max(0.02, y0 - 0.8);
    curtain(C, F, s0 - 0.42, -1, Math.min(0.9, w * 0.5), cy0, ry, o.curtain); curtain(C, F, s1 + 0.42, 1, Math.min(0.9, w * 0.5), cy0, ry, o.curtain);
    if (!arch) B.tube('brass', [[...F.p(s0 - 0.6, ry + 0.02, 0.16), 0.025], [...F.p(s1 + 0.6, ry + 0.02, 0.16), 0.025]], 6);
  }
  if (o.shaft !== false) {
    const D = Math.min(o.reach ?? 4.2, y1 * 1.5), from = y0 > 0.3 ? [y1 - 0.2, y0 + 0.15] : [y1 * 0.8, y1 * 0.4];
    from.forEach((h, i) => B.surf('shaft', (u, v) => F.p(s0 + w * u + (u - 0.5) * v * 1.1, h + (0.04 - h) * v, -0.05 + (D * (i ? 0.62 : 1)) * v), 4, 4, { uv: (u, v) => [u, v] }));
  }
  const my = (y0 + y1) / 2, [lx, ly, lz] = F.p(c, my, 0.35);
  C.lamp(lx, ly, lz, MOON, (o.moon ?? 1) * (0.7 + w * (y1 - y0) * 0.14), 7.5 + (y1 - y0), 0, { dir: F.N, window: true });
}

/** Turned baluster + rail helpers. pts: list of [x,y,z] floor points. */
export function baluster(B, x, y, z, h, mat = 'panel', color) {
  B.lathe(mat, x, y, z, [[0.045, 0], [0.03, h * 0.12], [0.06, h * 0.32], [0.022, h * 0.62], [0.03, h * 0.94], [0.045, h]], 6, { color });
}
export function newel(C, x, y, z, h = 1.25, lampOn = true) {
  const B = C.B;
  B.box('panel', x - 0.14, y, z - 0.14, x + 0.14, y + h, z + 0.14); B.box('panel', x - 0.19, y + h, z - 0.19, x + 0.19, y + h + 0.09, z + 0.19);
  B.box('panel', x - 0.17, y, z - 0.17, x + 0.17, y + 0.22, z + 0.17);
  if (!lampOn) { B.lathe('brass', x, y + h + 0.09, z, [[0.05, 0], [0.1, 0.09], [0.07, 0.17], [0, 0.2]], 8); return; }
  B.lathe('brass', x, y + h + 0.09, z, [[0.1, 0], [0.03, 0.06], [0.03, 0.14]], 8);
  B.lathe('glowE', x, y + h + 0.2, z, [[0, 0], [0.11, 0.07], [0.12, 0.15], [0.07, 0.24], [0, 0.26]], 8, { color: [2.2, 1.5, 0.8] });
  C.halo(x, y + h + 0.33, z, 1.2, 'electric', 0.45);
  C.lamp(x, y + h + 0.45, z, ELEC, 0.8, 5, 1);
}
