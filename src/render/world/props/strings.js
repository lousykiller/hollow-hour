// Fine threads that rise into the dark: whatever hangs from them is held by a promise. They are plain pale thread, so only torchlight finds them.
/** Hang something from threads. pts: [[x, y, z], ...] where each thread is tied, in the prop's own space; top: height where they are lost in the dark. Returns the node: hide it, or sway it. */
export function strings(P, pts, top, o = {}) {
  const dot = P.paint('thread', 8, 8, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(-3, -3, W + 6, H + 6); }); // decal: no depth, so the pen never outlines a thread the torch has not found
  return P.part(o.name || 'strings', [0, 0, 0], b => pts.forEach(([x, y, z], i) => {
    const lean = ((i * 0.618) % 1 - 0.5) * 0.16, n = Math.max(2, Math.ceil((top - y) / 0.9));
    b.tube('decal', Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [x * (1 - t * 0.3) + lean * t, y + (top - y) * t, z * (1 - t * 0.3) - lean * t * 0.5, o.r ?? 0.0028]; }), 3, { uv: () => [(dot[0] + dot[2]) / 2, (dot[1] + dot[3]) / 2], color: p => { const k = 0.75 * (1 - 0.75 * Math.min(1, (p[1] - y) / (top - y))); return [k, k * 0.97, k * 0.9]; } });
    b.pillow('linen', x, y, z, 0.016, 0.02, 0.016, { e: 1, nu: 5, nv: 3, color: [1.6, 1.5, 1.4] }); // the knot
  }));
}
