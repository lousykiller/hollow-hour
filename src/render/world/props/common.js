// Pieces used in many rooms. Also the worked examples for docs/PROPS.md.
import { candelabra } from '../fixtures.js';
export default {
  _hearth: null, _range: null, _post: null, _block: null, // drawn by the shell
  _candelabra(P) { candelabra(P, 0, 0, 0, P.o.ch ?? 1.35, P.o.light ?? 1.05); },

  /** Small round-cornered table: turned legs, drawer with a brass pull, lace runner. */
  sidetable(P) {
    const { B, w, h, d } = P, c = [0.9, 0.72, 0.6];
    B.bevel('wood', -w / 2, h - 0.035, -d / 2, w / 2, h, d / 2, 0.012, { color: [1.05, 0.85, 0.7] });
    B.bevel('wood', -w / 2 + 0.04, h - 0.17, -d / 2 + 0.035, w / 2 - 0.04, h - 0.035, d / 2 - 0.035, 0.006, { color: c });
    B.bevel('wood', -w / 2 + 0.09, h - 0.15, -d / 2 + 0.022, w / 2 - 0.09, h - 0.055, -d / 2 + 0.04, 0.006, { color: [1.1, 0.9, 0.74] });
    B.lathe('brass', 0, h - 0.115, -d / 2 + 0.012, [[0, 0], [0.018, 0.01], [0.012, 0.025], [0, 0.028]], 7);
    B.legs('wood', w - 0.06, d - 0.06, 0, h - 0.17, 0.026, 'baluster', { color: c });
    B.bevel('wood', -w / 2 + 0.07, 0.13, -d / 2 + 0.07, w / 2 - 0.07, 0.15, d / 2 - 0.07, 0.006, { color: c });
    const lace = P.paint('lace', 128, 128, (g, W) => { g.fillStyle = '#d9cfb8'; g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, r = W * (0.44 + 0.035 * Math.cos(a * 16)); g.lineTo(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r); } g.fill(); g.globalCompositeOperation = 'destination-out'; for (const [n, r, q] of [[16, 0.36, 4], [12, 0.26, 4.5], [8, 0.15, 4]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.arc(W / 2 + Math.cos(a) * r * W, W / 2 + Math.sin(a) * r * W, q, 0, 7); g.fill(); } });
    B.flatCard('decal', lace, 0, h + 0.002, 0, Math.min(w, d) * 0.86, Math.min(w, d) * 0.86);
  },

  /** Night-light, the checkpoint: a porcelain moon with a sleeping face, on a stool. Brighter once it has been lit. */
  nightlight(P) {
    const { B } = P, H = 0.46;
    B.lathe('wood', 0, H - 0.04, 0, [[0.14, 0], [0.17, 0.012], [0.17, 0.034], [0.15, 0.045]], 14, { color: [1.2, 0.95, 0.8] }); B.lathe('wood', 0, H + 0.005, 0, [[0.15, 0], [0, 0.001]], 14, { color: [1.2, 0.95, 0.8] });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; B.tube('wood', [[Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17, 0.016], [Math.sin(a) * 0.1, H - 0.03, Math.cos(a) * 0.1, 0.022]], 6, { color: [1, 0.8, 0.65] }); }
    B.lathe('brass', 0, H, 0, [[0.09, 0], [0.095, 0.02], [0.05, 0.035], [0.022, 0.06], [0.022, 0.1]], 10);
    const face = P.paint('nightmoon', 128, 128, (g, W) => { const r = g.createRadialGradient(64, 60, 6, 64, 64, 64); r.addColorStop(0, '#fff3cf'); r.addColorStop(0.7, '#ffd98c'); r.addColorStop(1, '#f0a850'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.strokeStyle = '#8a4f22'; g.lineWidth = 3.4; g.lineCap = 'round'; for (const x of [44, 84]) { g.beginPath(); g.arc(x, 56, 9, 0.2, 2.94); g.stroke(); } g.beginPath(); g.arc(64, 74, 12, 0.5, 2.64); g.stroke(); g.fillStyle = 'rgba(226,120,80,.35)'; for (const x of [34, 94]) { g.beginPath(); g.arc(x, 74, 9, 0, 7); g.fill(); } });
    P.part('moon', [0, H + 0.24, 0], b => { b.pillow('glowA', 0, 0, 0.004, 0.3, 0.3, 0.12, { e: 1, nu: 16, nv: 10, color: [1.0, 0.62, 0.26] }); b.card('glowPaint', face, 0, 0, -0.06, 0.25, 0.25); b.tube('brass', Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [Math.sin(a) * 0.155, Math.cos(a) * 0.155, 0, 0.011]; }), 5); });
    P.halo(0, H + 0.24, 0, 1.5, 'base', 0.8); P.lamp(0, H + 0.45, -0.1, [1, 0.66, 0.32], 1.5, 5.5, 0);
    const moon = P.parts.moon;
    P.update(S => { const lit = S.state.cp && P.o.night === S.state.cp || S.state.cp === P.id; moon.rotation.y = Math.sin(S.t * 0.7) * 0.12; const k = (lit ? 1.25 : 0.8) + 0.06 * Math.sin(S.t * 2.1); if (P.k !== k) moon.tint(k, k, k); P.k = k; if (lit) S.hint(P.pos[0], P.pos[1] + 1, P.pos[2], 0xffb060, 1.6, 4); });
  },
};
