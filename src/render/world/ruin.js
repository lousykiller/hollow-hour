// WHAT A CENTURY DID TO THE WALLS. One big wound at eye height here and there, placed by hand where people walk close past, and whole paper in between, so that it still reads as somebody's house:
// paper torn off in one go, plaster fallen down to the laths, a sheet still hanging on by its top edge, cracks running on under the paper, damp coming down from it, crumbs along the skirting.
// Clear of every picture, clue, door, board and hiding place. Moving furniture against a wall? Look here too (tests/world/ruin.mjs checks).
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, hash = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, TAU = Math.PI * 2;
const soft = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };

/** room: side of the room: [metres along the wall, middle's height, half width, half height, laths showing, sheet hanging (which side)] */
export const WOUNDS = {
  westhall: { E: [[5.35, 2.4, 1.15, 1.05, 1, 1], [20.6, 2.45, 0.98, 0.95, 1, -1]], W: [[5.05, 2.35, 0.5, 0.85, 0, 1], [23.6, 2.45, 0.95, 1.0, 1, -1]] },
  easthall: { E: [[5.25, 2.25, 0.72, 0.85, 1, -1], [9.55, 2.2, 0.62, 0.85, 0, 1]], W: [[3.6, 2.15, 0.5, 0.75, 0, -1], [10.7, 2.5, 0.68, 0.9, 1, 1]] },
  gallery: { W: [[1.0, 2.35, 0.78, 1.0, 1, 1], [5.04, 2.4, 0.46, 0.8, 0, -1], [9.42, 2.4, 0.48, 0.9, 0, 1], [13.72, 2.6, 0.85, 1.0, 1, -1]], E: [[19.05, 2.7, 0.48, 0.75, 0, 1]] },
  parlor: { N: [[1.2, 2.35, 0.86, 1.0, 1, 1], [10.45, 2.45, 0.85, 1.0, 1, 1]], E: [[7.52, 2.3, 0.54, 0.95, 0, 1]], S: [[5.05, 2.35, 0.66, 0.95, 1, -1]] },
  dining: { N: [[10.1, 2.75, 1.05, 0.95, 1, -1]], E: [[3.68, 2.65, 0.7, 0.9, 1, 1]], S: [[8.2, 2.7, 0.95, 0.95, 1, 1], [1.35, 2.6, 0.85, 0.85, 0, -1]], W: [[4.2, 2.7, 0.66, 0.85, 1, 1]] },
};
const seedOf = (id, side, i) => id.length * 31 + id.charCodeAt(0) + side.charCodeAt(0) * 7 + i * 13;
// how far out the torn edge lies in direction t (0..1): paper comes off in upright strips, so the shape is boxy and its top and bottom are the ragged ends
const rim = (t, q) => { const a = t * TAU, c = Math.abs(Math.cos(a)), z = Math.abs(Math.sin(a)), box = 1 / Math.pow(c ** 3 + z ** 3, 1 / 3), k = 22, i = Math.floor(t * k), f = t * k - i, tooth = n => hash((n + k) % k, q), jag = lerp(tooth(i), tooth(i + 1), f < 0.72 ? f * 0.45 : lerp(0.324, 1, (f - 0.72) / 0.28)), big = 0.5 + 0.5 * Math.sin(a * 2 + q) * Math.sin(a + q * 2); return Math.min(1.12, box) * (0.66 + 0.16 * big + (0.12 + 0.12 * z) * jag); };

/** what the damp has done to the paper round the wounds: a multiplier per point. s along the wall, h above the floor */
export function damp(id, side, s, h) {
  const L = WOUNDS[id]?.[side]; let k = 0.82 + 0.3 * soft(s * 0.7 + 3, h * 0.8), wet = 0;
  if (L) for (const [c, y, w, hh] of L) { const dx = (s - c) / (w * 1.35), dy = h - y, r = Math.hypot(dx, dy / (hh * 1.45)), run = Math.abs(dx) < 1 ? clamp((y - h) / 0.4) * clamp(1.25 * soft(s * 5.2, c) - 0.1) * (1 - dx * dx) : 0; wet = Math.max(wet, clamp(1.35 - r) * 0.75, run * 0.85); k *= 1 - 0.35 * Math.exp(-(((r - 1.12) / 0.09) ** 2)); }
  k *= 1 - 0.62 * wet; return [k * (1 + 0.10 * wet), k, k * (1 - 0.22 * wet)];
}

export function ruin(C, F, id, side, st, H) {
  const B = C.B, tint = st.paperTint || [1, 1, 1], paper = st.paper;
  (WOUNDS[id]?.[side] || []).forEach(([cs, cy, w, hh, laths, hang], i) => {
    const q = seedOf(id, side, i), r = k => hash(q, k), n = w > 0.8 ? 44 : 32, at = (t, k) => { const A = t * TAU, e = rim(((t % 1) + 1) % 1, q) * k; return [cs + Math.cos(A) * w * e, cy + Math.sin(A) * hh * e]; };
    const dirt = p => 0.55 + 0.6 * soft((p[0] + p[2]) * 3.1 + q, p[1] * 2.7);
    // bare plaster, and round it the pale underside of the paper, lifted off the wall by the damp
    B.surf('plaster', (u, v) => F.p(...at(1 - u, v), 0.004), n, 3, { color: p => { const d = dirt(p) * 0.31, w = soft((p[0] + p[2]) * 1.3 + q, p[1] * 5); return [d * 1.0, d * (0.95 - 0.08 * w), d * (0.92 - 0.20 * w)]; } });
    B.surf('plaster', (u, v) => { const t = 1 - u, e = 0.02 + 0.09 * soft(t * 23 + q, 3) ** 2; return F.p(...at(t, lerp(1 - e, 1.015, v)), v < 0.5 ? 0.022 + 0.02 * soft(t * 11, q) : 0.003); }, n, 1, { color: (p) => { const d = 0.5 + 0.35 * soft((p[0] + p[2]) * 9, p[1] * 9); return [0.95 * d, 0.86 * d, 0.70 * d]; } });
    if (laths) { // the plaster has gone as well
      const ox = (r(1) - 0.5) * w * 0.3, oy = (r(2) - 0.5) * hh * 0.3, k = 0.6, hole = (t, m) => { const A = t * TAU, a = 0.74 + 0.26 * soft(((t % 1) + 1) % 1 * 9 + q, 8) + 0.14 * (hash(Math.round((((t % 1) + 1) % 1) * n) % n, q) - 0.5); return [cs + ox + Math.cos(A) * w * k * a * m, cy + oy + Math.sin(A) * hh * k * a * m]; };
      B.surf('soot', (u, v) => F.p(...hole(1 - u, v), 0.006), n, 1, { color: [0.1, 0.08, 0.07] });
      B.surf('plaster', (u, v) => F.p(...hole(1 - u, lerp(1.0, 1.09, v)), v < 0.5 ? 0.007 : 0.02), n, 1, { color: [0.72, 0.66, 0.57] }); // the broken edge catches the light
      const step = 0.088, m = Math.floor(hh * k * 0.9 / step); for (let j = -m; j <= m; j++) { const y = cy + oy + j * step, e = (y - cy - oy) / (hh * k * 0.98), ww = w * k * 0.9 * Math.sqrt(Math.max(0, 1 - e * e)); if (ww < 0.08) continue;
        const gone = hash(q + j, 60), a = cs + ox - ww * (gone < 0.16 ? -0.15 : 1), b = cs + ox + ww * (gone > 0.84 ? 0.1 : 1), sag = (hash(q + j, 61) - 0.5) * 0.045, tone = 0.8 + 0.6 * hash(q + j, 62); B.surf('bark', (u, v) => F.p(lerp(a, b, u), y + sag * (u - 0.5) * 2 + lerp(-0.026, 0.026, v), 0.010 + 0.012 * v), 1, 1, { color: [1.7 * tone, 1.35 * tone, 0.95 * tone] }); }
    }
    // the paper that came off: it let go at the top, fell forward over itself and hangs by its lower end with its bare back to the room, and it has curled as it dried
    const tongue = (x0, y0, fw, L, lean, k) => { const f = (u, v) => { const e = (u - 0.5) * 2, up = 0.11 + 0.05 * hash(q, k), a = Math.min(1, v / 0.22) * Math.PI, w2 = fw * (v < 0.22 ? 1 : (1 - 0.55 * ((v - 0.22) / 0.78) ** 1.3)) * (1 + 0.16 * (hash(Math.round(v * 8) + q, k + (u > 0.5 ? 3 : 0)) - 0.5)), d = Math.max(0, v - 0.22) / 0.78, curl = Math.max(0, d - 0.6) / 0.4;
        return F.p(x0 + e * w2 + lean * d * d * L, y0 + Math.sin(a) * up - d * L * (1 - 0.22 * curl * curl) + 0.05 * e * lean * 3, 0.012 + (1 - Math.cos(a)) * 0.045 + 0.05 * Math.sin(d * 3) + 0.15 * curl * curl - 0.03 * e * e * (0.4 + d)); }, nv = 9, shade = m => p => { const d = m * (0.62 + 0.5 * soft((p[0] + p[2]) * 5 + q, p[1] * 7)); return [d, d * 0.90, d * 0.74]; };
      B.surf('plaster', (u, v) => f(u, 1 - v), 4, nv, { color: shade(0.72) }); B.surf(paper, (u, v) => f(1 - u, 1 - v), 4, nv, { color: tint.map(c => c * 0.45) }); };
    tongue(cs + hang * w * 0.42, cy - hh * 0.52, Math.min(0.3, w * 0.36), Math.min(0.62, cy - hh * 0.6 - (st.wains || 0.3) + 0.25), hang * 0.25, 1); if (w > 0.8) tongue(cs - hang * w * 0.46, cy - hh * 0.62, 0.13, 0.3 + 0.12 * r(9), -hang * 0.4, 2);
    // cracks, on under the paper
    for (let j = 0; j < 3; j++) { const t0 = (j + 0.15 + 0.7 * r(20 + j)) / 3, [a, b] = at(t0, 0.97), A = t0 * TAU, len = 0.3 + 0.45 * r(30 + j); let x = a, y = b; const pts = [[x, y]]; for (let e = 1; e <= 5; e++) { x += Math.cos(A) * len / 5 + (hash(q + j, e) - 0.5) * 0.11; y += Math.sin(A) * len / 5 + (hash(q + j, e + 9) - 0.5) * 0.11; pts.push([x, y]); }
      if (pts.some(([, y]) => y < (st.wains || 0.3) + 0.15 || y > H - 0.35)) continue; for (let e = 0; e < 5; e++) { const [p, o] = pts[e], [s, d] = pts[e + 1], l = Math.hypot(s - p, d - o) || 1, wd = e2 => 0.011 * (1 - e2 / 5.4), nx = -(d - o) / l, ny = (s - p) / l; B.surf('soot', (u, v) => { const g = (v - 0.5) * 2 * wd(e + u); return F.p(lerp(p, s, u) + nx * g, lerp(o, d, u) + ny * g, 0.005); }, 1, 1, { color: [0.14, 0.11, 0.1] }); } }
    // and what fell down, swept up by nobody
    for (let j = 0; j < (laths ? 7 : 3); j++) { const s = 0.025 + 0.05 * r(40 + j) ** 2, [x, , z] = F.p(cs + (r(50 + j) - 0.5) * w * 1.9, 0, 0.12 + 0.2 * r(60 + j)), c = 0.5 + 0.4 * r(70 + j); B.at({ x, y: F.o[1] + 0.002, z, ry: r(80 + j) * 360 }, () => B.cut('plaster', [[-s, -s * 0.6], [s * 0.6, -s], [s, s * 0.3], [0, s * 0.9]], 0, s * 0.45, { color: [c, c * 0.9, c * 0.75], rot: 0 })); }
  });
}
