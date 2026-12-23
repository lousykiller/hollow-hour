// Willow's and Roadie's things, and two small things of the house. The animals themselves are characters. Nothing of theirs stands in the yard, the hall, the dining room or the parlor; the china cats on the kitchen shelf are only china.
import { T, TAU, DULL, arc, ring, rod, ball, cup, write } from './items_kit.js';
export default {
  /** Roadie's bed: a gentleman's top hat on its side with a silk handkerchief, and a warning. */
  roadiebed(P) {
    const { B } = P, k = [0.2, 0.18, 0.24]; B.at({ y: 0.112, z: 0.12, rx: -86 }, () => { cup(B, 'velvet', 0, -0.06, 0, [[0, 0], [0.105, 0], [0.108, 0.19], [0.165, 0.2], [0.168, 0.21]], 0.006, 22, { color: k, inside: [0.85, 0.16, 0.22], rim: [0.4, 0.36, 0.46] }); ring(B, 'velvet', 0, 0.105, 0, 0.11, 0.009, { plane: 'xz', n: 18, color: [0.9, 0.14, 0.18] }); });
    B.surf('linen', (u, v) => { const x = -(u - 0.5) * 0.17, z = -0.2 + v * 0.26; return [x, 0.02 + 0.012 * Math.sin(x * 40 + v * 5) * (1 - v) + 0.05 * (x * 5) ** 2 * (0.3 + 0.7 * v), z]; }, 9, 7, { color: p => (Math.floor(p[0] * 45 + 20) + Math.floor(p[2] * 45 + 20)) % 3 ? [1.2, 1.0, 0.5] : [0.4, 0.5, 0.95] });
    const F = P.paint('beware', 72, 76, (g, W, H) => { g.fillStyle = '#d8b980'; g.fillRect(-3, -3, W + 6, H + 6); g.strokeStyle = 'rgba(90,50,20,.4)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-3, i * 14 + 4); g.quadraticCurveTo(W / 2, i * 14 + 9, W + 3, i * 14 + 2); g.stroke(); } write(g, T.beware[0], W / 2, 24, 12.5, { align: 'center', width: 2.4, color: '#a5241a' }); write(g, T.beware[1], W / 2, 41, 9, { align: 'center', width: 1.6 }); write(g, T.beware[2], W / 2, 65, 19, { align: 'center', width: 3.4, color: '#a5241a' }); }); B.at({ x: 0.19, z: -0.05, ry: -12, rz: -5 }, () => { rod(B, 'wood', [[0, 0, 0.012], [0, 0.32, 0.012]], 0.011, { color: [1, 0.75, 0.5], seg: 5 }); B.bevel('wood', -0.085, 0.2, -0.008, 0.085, 0.38, 0.008, 0.004, { color: [1.1, 0.85, 0.6] }); B.card('paint', F, 0, 0.29, -0.0095, 0.158, 0.168); }); ring(B, 'leather', -0.16, 0.01, -0.12, 0.028, 0.006, { plane: 'xz', n: 12, color: [0.5, 0.12, 0.1] }); for (let i = 0; i < 6; i++) B.lathe('brass', -0.16 + Math.sin(i * 1.05) * 0.028, 0.012, -0.12 + Math.cos(i * 1.05) * 0.028, [[0.006, 0], [0, 0.018]], 5, { color: DULL }); // his spiked collar would fit a teaspoon
  },
  /** Willow's cushion, better made than anything else in the house, with a clockwork mouse laid across it as a gift. */
  catcushion(P) {
    const { B } = P; B.pillow('velvet', 0, 0.075, 0, 0.48, 0.15, 0.48, { e: 0.45, nu: 22, nv: 8, color: [0.3, 0.16, 0.5], f: p => [p[0], p[1] - (p[1] > 0.08 ? 0.05 * Math.exp(-(p[0] ** 2 + p[2] ** 2) * 28) : 0), p[2]] }); B.tube('velvet', arc(28, 0, TAU, a => { const s = v => Math.sign(v) * Math.abs(v) ** 0.45; return [s(Math.sin(a)) * 0.238, 0.075, s(Math.cos(a)) * 0.238, 0.008]; }), 5, { color: [1.25, 0.95, 0.35] }); for (const x of [-1, 1]) for (const z of [-1, 1]) { ball(B, 'velvet', x * 0.235, 0.07, z * 0.235, 0.016, [1.25, 0.95, 0.35]); B.lathe('velvet', x * 0.25, 0.004, z * 0.25, [[0.022, 0], [0.012, 0.05], [0.006, 0.062]], 8, { color: [1.25, 0.95, 0.35] }); }
    P.part('mouse', [0.03, 0.108, -0.04], b => { b.pillow('velvet', 0, 0.016, 0, 0.05, 0.042, 0.085, { e: 0.95, nu: 12, nv: 7, color: [0.85, 0.85, 0.95] }); for (const k of [-1, 1]) { b.pillow('velvet', k * 0.02, 0.038, -0.026, 0.024, 0.024, 0.006, { e: 1, nu: 8, nv: 5, color: [1.1, 0.7, 0.75] }); ball(b, 'soot', k * 0.012, 0.024, -0.037, 0.004, [0.2, 0.2, 0.2], { nu: 5, nv: 3 }); } ball(b, 'velvet', 0, 0.016, -0.044, 0.005, [1, 0.4, 0.5], { nu: 6, nv: 4 }); rod(b, 'linen', arc(8, 0, 1, t => [0.02 * Math.sin(t * 7), 0.008 + t * 0.012, 0.04 + t * 0.09]), 0.0026, { seg: 4, color: [1, 0.65, 0.7] }); rod(b, 'brass', [[0.02, 0.02, 0.01], [0.042, 0.02, 0.01]], 0.003, { seg: 4 }); for (const s of [-1, 1]) ring(b, 'brass', 0.05, 0.02 + s * 0.009, 0.01, 0.009, 0.0025, { plane: 'yz', n: 8, seg: 4, color: DULL }); }, { ry: 65, rz: 8 });
    const m = P.parts.mouse; P.update(S => { const k = Math.max(0, Math.sin(S.t * 0.31)) ** 40; m.rotation.x = k * 0.12 * Math.sin(S.t * 30); }); // now and then it twitches
  },
  /** Shelf for the biscuit tin, with three hooks. Nothing has hung there for a long time. */
  tinshelf(P) {
    const { B, w, d } = P, y = 0.92, c = [1.05, 0.8, 0.6]; B.bevel('wood', -w / 2, y - 0.03, -d / 2, w / 2, y, d / 2, 0.008, { color: c }); for (const k of [-1, 1]) B.at({ x: k * (w / 2 - 0.07), y: y - 0.03, ry: -90 }, () => B.cut('wood', [[d / 2, 0], [d / 2, -0.24], [d / 2 - 0.035, -0.23], [0.02, -0.12], [-d / 2 + 0.05, -0.035], [-d / 2 + 0.03, 0]], -0.012, 0.012, { color: c.map(q => q * 0.85), round: true })); B.bevel('wood', -w / 2, y + 0.38, d / 2 - 0.03, w / 2, y + 0.47, d / 2, 0.006, { color: c });
    for (const x of [-0.16, 0, 0.16]) rod(B, 'brass', [[x, y + 0.42, d / 2 - 0.03], [x, y + 0.41, d / 2 - 0.07], [x, y + 0.435, d / 2 - 0.085]], 0.006, { color: DULL, seg: 5 });
  },
  /** High shelf just inside the kitchen with three china cats on it. The middle one is Willow, until flags.willow_shelf; from then on it is a gap, worn clean. After a look away the other two have turned to watch the middle. */
  catshelf(P) {
    const { B, w, d } = P, c = [0.62, 0.42, 0.34], china = [[1.25, 1.22, 1.12], [0.42, 0.5, 0.72]];
    B.bevel('wood', -w / 2, -0.035, -d / 2, w / 2, 0, d / 2, 0.01, { color: c }); B.bevel('wood', -w / 2 + 0.04, -0.075, d / 2 - 0.03, w / 2 - 0.04, -0.035, d / 2, 0.006, { color: c });
    for (const k of [-1, 1]) B.at({ x: k * (w / 2 - 0.16), y: -0.035, ry: -90 }, () => B.cut('wood', [[d / 2, 0], [d / 2, -0.26], [d / 2 - 0.04, -0.25], [0.03, -0.13], [-d / 2 + 0.05, -0.05], [-d / 2 + 0.03, 0]], -0.016, 0.016, { color: c, round: true }));
    B.lathe('lacquer', 0, 0.0015, -0.01, [[0.12, 0], [0, 0.0005]], 18, { color: [0.75, 0.52, 0.4] }); // where the dust has been sat off
    const cat = (n, x, k, col) => { P.part(n, [x, 0, -0.01], b => {
      b.lathe('porcelain', 0, 0, 0, [[0.075, 0], [0.08, 0.02], [0.07, 0.09], [0.045, 0.17], [0.034, 0.2]], 14, { color: col }); b.pillow('porcelain', 0, 0.235, -0.012, 0.1, 0.09, 0.088, { e: 0.95, nu: 12, nv: 8, color: col });
      for (const s of [-1, 1]) { b.lathe('porcelain', s * 0.032, 0.262, -0.006, [[0.02, 0], [0.012, 0.03], [0.001, 0.05]], 6, { color: col }); b.pillow('porcelain', s * 0.03, 0.012, -0.07, 0.034, 0.028, 0.05, { nu: 8, nv: 5, color: col }); }
      b.tube('porcelain', arc(10, 0, 1, t => [k * (0.07 + 0.035 * Math.sin(t * 3)), 0.02 + t * 0.1, 0.03 - t * 0.05, 0.013 * (1 - t * 0.4)]), 6, { color: col });
      const F = P.paint('chinacat', 56, 40, g => { g.strokeStyle = '#1b1626'; g.lineCap = 'round'; g.lineWidth = 2.2; for (const q of [-1, 1]) { g.beginPath(); g.arc(28 + q * 12, 15, 6, 0.15, 2.99); g.stroke(); for (const i of [0, 1]) { g.beginPath(); g.moveTo(28 + q * 12, 27 + i * 4); g.lineTo(28 + q * 26, 24 + i * 8); g.stroke(); } } g.beginPath(); g.moveTo(25, 24); g.lineTo(31, 24); g.lineTo(28, 28); g.closePath(); g.stroke(); }); b.card('decal', F, 0, 0.234, -0.0585, 0.084, 0.06);
    }, { ry: k * 6 }); return P.parts[n]; };
    const a = cat('left', -0.42, -1, china[0]), b = cat('right', 0.42, 1, china[1]); // asleep, both of them
    const m = cat('middle', 0, 1, china[0]); P.when(S => !!S.flags.willow_shelf, out => { m.visible = !out; });
    P.shift(n => { const t = n >= 1 ? 62 : 6; a.rotation.y = -t * Math.PI / 180; b.rotation.y = t * Math.PI / 180; }, { r: 1 });
  },
  /** Striped ball in the great hall. It rolls when you walk into it. When you have gone, it goes back to where she left it. */
  ball(P) {
    P.part('spin', [0, 0.115, 0], b => { ball(b, 'lacquer', 0, 0, 0, 0.115, p => p[1] > 0.028 ? [1.2, 0.18, 0.14] : p[1] < -0.028 ? [0.25, 0.4, 1.1] : [1.35, 1.25, 1.0], { nu: 22, nv: 14 }); for (const y of [-0.036, 0.036]) ring(b, 'lacquer', 0, y, 0, 0.1105, 0.004, { plane: 'xz', n: 20, seg: 4, color: [0.9, 0.7, 0.3] }); }, { rx: 24, rz: 18 });
    const n = P.parts.spin, [X, , Z] = P.pos; let vx = 0, vz = 0, idle = 0;
    P.update(S => {
      const dt = Math.min(0.05, S.dt); let x = n.position.x, z = n.position.z, close = 99; for (const p of Object.values(S.players)) { if (p.y > 1.5) continue; const dx = X + x - p.x, dz = Z + z - p.z, d = Math.hypot(dx, dz); close = Math.min(close, d); if (d < 0.42 && d > 0.01) { vx = dx / d * 2.6; vz = dz / d * 2.6; } }
      idle = close > 5 ? idle + dt : 0; if (idle > 5) { const h = Math.hypot(x, z); if (h > 0.05) { vx += (-x / h * 0.45 - vx) * dt * 2; vz += (-z / h * 0.45 - vz) * dt * 2; } else vx = vz = 0; } else { vx *= 1 - 0.75 * dt; vz *= 1 - 0.75 * dt; if (Math.hypot(vx, vz) < 0.03) vx = vz = 0; }
      x += vx * dt; z += vz * dt; if (X + x < -4 || X + x > 3.8) { vx *= -0.7; x = Math.max(-4 - X, Math.min(3.8 - X, x)); } if (Z + z < 1.5 || Z + z > 15) { vz *= -0.7; z = Math.max(1.5 - Z, Math.min(15 - Z, z)); } n.position.x = x; n.position.z = z; n.rotation.x += vz * dt / 0.115; n.rotation.z -= vx * dt / 0.115; });
  },
};
