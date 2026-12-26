// Faces. Brows, lids, eyes and irises are carved and move; the mouth is painted, one picture per pose, like a drawer of replacement mouths.
// Each kid is frightened in their own way: Milo grins, Sage bites her lip, Dex shows his teeth, Ivy goes very small.
import * as THREE from 'three';
import { makeCanvas, decalMaterial, clamp } from '../core.js';
const TAU = Math.PI * 2;

// mouth: w half width; l, r = height of the corners (l = the kid's right, screen left); t, b = pull of the upper and lower lip; k = teeth
// brow [inner, outer, height]; lid 0 open .. 1 shut, below 0 = wider than wide; low = lower lid; iris = size
const BASE = {
  neutral: { m: { w: 0.03, l: 0, r: 0, t: -0.006, b: -0.006 }, brow: [0, 0, 0], lid: -0.34, low: 0, iris: 1 },
  smile: { m: { w: 0.04, l: 0.01, r: 0.01, t: -0.012, b: -0.012 }, brow: [0.02, 0.02, 0.004], lid: -0.34, low: 0.35, iris: 1.05 },
  scared: { m: { w: 0.02, l: 0, r: 0, t: 0.02, b: -0.03 }, brow: [0.35, -0.1, 0.014], lid: -0.62, low: -0.25, iris: 0.62 },
  scream: { m: { w: 0.03, l: 0, r: 0, t: 0.03, b: -0.05, jaw: 1 }, brow: [0.42, -0.1, 0.018], lid: -0.66, low: -0.1, iris: 0.5 },
  talk: { m: { w: 0.03, l: 0, r: 0, t: -0.004, b: -0.012 }, brow: [0.05, 0, 0.004], lid: -0.32, low: 0, iris: 1 },
  asleep: { m: { w: 0.012, l: 0, r: 0, t: 0.007, b: -0.01 }, brow: [0.02, 0.04, -0.004], lid: 1, low: 0, iris: 1 },
  grit: { m: { w: 0.038, l: 0.002, r: 0.002, t: 0.014, b: -0.016, k: 'both' }, brow: [-0.42, 0.1, -0.008], lid: -0.14, low: 0.45, iris: 0.85 },
  sad: { m: { w: 0.028, l: -0.009, r: -0.009, t: 0.006, b: 0.006 }, brow: [0.4, 0.05, 0.004], lid: -0.3, low: 0.1, iris: 1.08 },
  tired: { m: { w: 0.024, l: -0.004, r: -0.004, t: 0.002, b: 0.002 }, brow: [0.1, 0.12, -0.004], lid: 0.12, low: 0.1, iris: 1 },
  sing: { m: { w: 0.015, l: 0, r: 0, t: 0.014, b: -0.022 }, brow: [0.25, 0, 0.01], lid: 0.8, low: 0, iris: 1 },
  smug: { m: { w: 0.036, l: -0.002, r: 0.013, t: -0.008, b: -0.008 }, brow: [-0.1, 0.1, 0.002], lid: -0.16, low: 0.15, iris: 1, cock: 0.012 },
  brave: { m: { w: 0.03, l: -0.004, r: 0.008, t: 0.002, b: 0.002 }, brow: [0.42, -0.05, 0.012], lid: -0.5, low: 0.05, iris: 0.8, cock: 0.006 }, // frightened, and smiling at you anyway
};
const own = (over) => { const o = {}; for (const k in BASE) o[k] = { ...BASE[k], ...over[k], m: { ...BASE[k].m, ...over[k]?.m } }; return o; };
export const EXPR = {
  milo: own({
    neutral: { m: { w: 0.037, l: -0.001, r: 0.012, t: -0.009, b: -0.009, dim: 1 }, brow: [0.12, 0, 0.004], cock: 0.008 },
    smile: { m: { w: 0.05, l: 0.016, r: 0.02, t: -0.012, b: -0.05, k: 'top', gap: 1 }, brow: [0.15, 0.05, 0.01], lid: -0.36 },
    scared: { m: { w: 0.056, l: 0.013, r: 0.016, t: -0.003, b: -0.038, k: 'both', gap: 1 }, brow: [0.6, -0.12, 0.018], lid: -0.7, low: -0.3, iris: 0.52 }, // the grin does not go away. It sets
    scream: { m: { w: 0.034, l: 0.004, r: 0.004, t: 0.034, b: -0.06, k: 'top', gap: 1, jaw: 1 } }, talk: { m: { w: 0.036, l: 0.004, r: 0.01, k: 'top', gap: 1 } },
  }),
  sage: own({
    neutral: { m: { w: 0.026, l: 0.002, r: -0.003, t: 0.001, b: 0.001, lips: 1.35 }, brow: [-0.06, 0.02, 0], cock: 0.006 },
    smile: { m: { w: 0.034, l: 0.009, r: 0.007, t: -0.01, b: -0.01, lips: 1.35, dim: 1 }, lid: -0.36 },
    scared: { m: { w: 0.03, l: -0.007, r: -0.007, t: 0.011, b: -0.004, k: 'bite', lips: 1.35 }, brow: [0.5, -0.05, 0.012], lid: -0.75, low: -0.2, iris: 0.66 },
    scream: { m: { w: 0.027, l: 0, r: 0, t: 0.028, b: -0.046, k: 'top', lips: 1.35, jaw: 0.8 } }, talk: { m: { w: 0.028, lips: 1.35, k: 'top' } }, sad: { m: { lips: 1.35 } }, tired: { m: { lips: 1.35 } }, asleep: { m: { lips: 1.35 } }, sing: { m: { lips: 1.35 } },
  }),
  dex: own({
    neutral: { m: { w: 0.04, l: 0.001, r: 0.013, t: -0.006, b: -0.006, dim: 1 }, brow: [-0.2, 0.05, -0.002], lid: -0.3, cock: 0.011 },
    smile: { m: { w: 0.05, l: 0.008, r: 0.018, t: -0.008, b: -0.036, k: 'top' }, brow: [-0.05, 0, 0.004], lid: -0.4 },
    scared: { m: { w: 0.05, l: -0.013, r: -0.011, t: 0.016, b: -0.018, k: 'both' }, brow: [0.62, -0.2, 0.016], lid: -0.8, low: -0.35, iris: 0.6 },
    scream: { m: { w: 0.04, l: -0.004, r: -0.004, t: 0.03, b: -0.056, k: 'top', jaw: 1 }, lid: -0.75 }, talk: { m: { w: 0.04, k: 'top' } }, sad: { m: { w: 0.036 } },
  }),
  ivy: own({
    neutral: { m: { w: 0.0155, l: 0, r: 0, t: -0.002, b: -0.002, lips: 1.25 }, brow: [0.06, 0.05, 0.002], lid: -0.24 },
    smile: { m: { w: 0.025, l: 0.007, r: 0.007, t: -0.011, b: -0.011, lips: 1.2 }, lid: -0.2, low: 0.2 },
    scared: { m: { w: 0.0095, l: 0, r: 0, t: 0.012, b: -0.014, lips: 1 }, brow: [0.45, 0, 0.02], lid: -0.6, low: -0.22, iris: 1.28 }, // her eyes go black instead
    scream: { m: { w: 0.026, l: 0.002, r: 0.002, t: 0.034, b: -0.064, k: 'top', jaw: 1.15 }, iris: 1.3 }, talk: { m: { w: 0.018, lips: 1.2 } }, sad: { m: { w: 0.018 } }, grit: { m: { w: 0.026 } }, smug: { m: { w: 0.02, r: 0.009 } },
  }),
};

export class KidFace {
  constructor(K, geo) {
    this.K = K; this.set = EXPR[K.kind] || EXPR.sage; this.canvas = makeCanvas(256, 256); this.g = this.canvas.getContext('2d'); this.box = geo.userData.box;
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.material = decalMaterial(this.tex, { rough: 0.7, suck: true }); this.mesh = new THREE.Mesh(geo, this.material); this.mesh.renderOrder = 3;
    this.forced = null; this.key = ''; this.expr = 'neutral'; this.open = 0; this.jaw = 0; this.blink = 0; this.lx = this.ly = this.wx = this.wy = 0; this.n = 0; this.next = 1.4; this.wander = 0.6; this.t = 0; this.ph = 0;
    this.draw(this.set.neutral.m, 0);
  }
  chance() { this.n++; const v = Math.sin(this.n * 127.1 + this.K.kind.length * 31.7) * 43758.5; return v - Math.floor(v); } // the same every time, so a replay is a replay
  /** expr, talk 0..1, and where the eyes want to go (-1..1); returns the recipe in use */
  update(dt, expr, talk, lx = 0, ly = 0) {
    let e = this.forced || expr; if (e === 'scare') e = 'scared'; const E = this.set[e] || this.set.neutral, fear = e === 'scared' || e === 'scream'; this.expr = e; this.t += dt;
    if ((this.next -= dt) < 0) { this.next = fear ? 2.6 + this.chance() * 3 : 1.6 + this.chance() * 3.4; this.blink = 0.17; } this.blink = Math.max(0, this.blink - dt);
    if ((this.wander -= dt) < 0) { const still = this.K.kind === 'ivy' ? 0.35 : 1; this.wander = (fear ? 0.25 : 0.8) + this.chance() * (fear ? 0.5 : 2.2) / still; this.wx = (this.chance() - 0.5) * (fear ? 1.5 : 0.8) * still; this.wy = (this.chance() - 0.5) * 0.4 * still; }
    const k = Math.min(1, dt * 18); this.lx += (clamp(lx || this.wx, -1, 1) - this.lx) * k; this.ly += (clamp(ly || this.wy, -1, 1) - this.ly) * k;
    this.ph += dt * 15; const open = e === 'scream' ? 0.86 + 0.14 * Math.sin(this.ph * 1.9) : talk > 0.02 ? talk * (0.3 + 0.7 * Math.abs(Math.sin(this.ph) * Math.sin(this.ph * 0.37 + 1))) : e === 'talk' ? 0.5 * Math.abs(Math.sin(this.ph)) : 0;
    this.open = Math.round(open * 6) / 6; this.jaw = e === 'scream' ? (E.m.jaw || 1) * open : open * 0.5 + (e === 'sing' ? 0.25 : 0);
    const key = e + this.open; if (key !== this.key) { this.key = key; this.draw(E.m, e === 'scream' ? 0 : this.open); this.tex.needsUpdate = true; } return E;
  }
  draw(m, open) { if (this.K.real) return; // a real mouth moves by itself
    const g = this.g, { K, box } = this, H = K.H, W = 256, X = x => 128 - x / box.w * W, Y = y => (box.y1 - y) / (box.y1 - box.y0) * W, px = W / box.w, my = H.mouthY; g.clearRect(0, 0, W, W); g.lineCap = g.lineJoin = 'round';
    const path = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w * px; g.beginPath(); pts.forEach((p, i) => (i ? p.length > 2 ? g.quadraticCurveTo(X(p[0]), Y(p[1]), X(p[2]), Y(p[3])) : g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.stroke(); };
    // glue seams: down the middle of the chin, and where the jaw is hung
    path([[0.001, my - 0.03], [-0.001, box.y0]], 0.0013, 'rgba(30,14,8,0.5)'); const jx = H.rx * 0.46; for (const d of [-1, 1]) path([[d * jx, my + 0.014], [d * jx * 1.04, my - 0.03, d * jx * 0.86, box.y0 + 0.004]], 0.0016, 'rgba(24,10,6,0.6)');
    if (K.freckles) { g.fillStyle = 'rgba(96,44,20,0.6)'; for (const d of [-1, 1]) for (const [a, b] of [[0.045, -0.052], [0.058, -0.06], [0.07, -0.053], [0.052, -0.07], [0.066, -0.073], [0.08, -0.064]]) { g.beginPath(); g.arc(X(d * a + 0.003 * d), Y(b), 0.0017 * px, 0, TAU); g.fill(); } }
    if (K.kind === 'sage') { g.fillStyle = '#2a1610'; g.beginPath(); g.arc(X(-0.05), Y(-0.082), 0.0036 * px, 0, TAU); g.fill(); } // a beauty mark
    // the mouth
    const o = open, w = m.w * (1 - 0.16 * o), l = m.l * (1 - 0.5 * o), r = m.r * (1 - 0.5 * o), t = m.t + 0.011 * o, bt = m.b - 0.036 * o * (0.6 + 14 * m.w * 0.6), gap = t - bt, L = [w, my + l], Rr = [-w, my + r], lipW = 0.0042 * (m.lips || 1);
    const shape = () => { g.beginPath(); g.moveTo(X(L[0]), Y(L[1])); g.bezierCurveTo(X(w * 0.62), Y(my + t + l * 0.35), X(-w * 0.62), Y(my + t + r * 0.35), X(Rr[0]), Y(Rr[1])); g.bezierCurveTo(X(-w * 0.8), Y(my + bt + r * 0.2), X(w * 0.8), Y(my + bt + l * 0.2), X(L[0]), Y(L[1])); g.closePath(); };
    if (gap > 0.004) {
      shape(); g.strokeStyle = K.lip; g.lineWidth = lipW * 2.3 * px; g.stroke(); g.fillStyle = '#180508'; g.fill(); g.save(); shape(); g.clip();
      if (gap > 0.045) { g.fillStyle = '#7a2a2c'; g.beginPath(); g.ellipse(X(0), Y(my + bt * 0.92), w * 0.62 * px, 0.014 * px, 0, 0, TAU); g.fill(); }
      const teeth = (y0, h, n, up) => { const tw = w * 2.1 / n; for (let i = 0; i < n; i++) { const x = w * 1.05 - i * tw, mid = i === Math.floor(n / 2) - 1; if (m.gap && up && mid) { g.fillStyle = '#e2d8be'; g.fillRect(X(x), Y(y0), tw * px * 0.78, h * px); continue; } g.fillStyle = (i * 7 + n) % 5 ? '#e2d8be' : '#cfc2a2'; g.fillRect(X(x), Y(y0), tw * px - 1.6, h * px * (K.kind === 'dex' && up && i === n - 3 ? 0.62 : 1)); } };
      const top = my + Math.max(t, l, r) + 0.004, n = Math.max(4, Math.round(w / 0.0068)); if (m.k === 'top') teeth(top, (top - (my + t * 0.6)) + 0.0105, n, 1);
      if (m.k === 'both') { const mid = my + (t + bt) * 0.42 + (l + r) * 0.12; teeth(top, top - mid, n, 1); teeth(mid - 0.0012, 0.05, n, 0); }
      if (m.k === 'bite') { teeth(top, top - (my + bt * 0.35), n, 1); }
      g.restore(); shape(); g.strokeStyle = K.line; g.lineWidth = 0.0017 * px; g.stroke();
    } else {
      path([L, [0, my + (t + bt) * 1.0, Rr[0], Rr[1]]], lipW * 1.9, K.lip); path([L, [0, my + (t + bt) * 1.0, Rr[0], Rr[1]]], 0.0026, K.line);
      if (m.lips > 1.1) path([[w * 0.5, my + (t + bt) * 0.6 - 0.0075], [0, my + (t + bt) * 0.8 - 0.012, -w * 0.5, my + (t + bt) * 0.6 - 0.0075]], 0.0045, K.lip);
    }
    if (m.dim) { path([[-w - 0.004, my + r + 0.009], [-w - 0.0095, my + r + 0.001, -w - 0.004, my + r - 0.007]], 0.0022, K.line); }
    if (l > 0.009) path([[w + 0.003, my + l + 0.009], [w + 0.0095, my + l + 0.002, w + 0.005, my + l - 0.007]], 0.0022, K.line);
    path([[0.01, my + bt - 0.02], [0, my + bt - 0.0235, -0.01, my + bt - 0.02]], 0.0018, 'rgba(60,24,18,0.45)'); // the shadow under the lip
  }
  dispose() { this.tex.dispose(); this.material.dispose(); }
}
