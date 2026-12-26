// Drawn faces: a canvas on a patch that hugs the head.
import * as THREE from 'three';
import { makeCanvas, surface, decalMaterial, clamp } from './core.js';

const TAU = Math.PI * 2;
export const EXPRESSIONS = ['neutral', 'smile', 'scared', 'talk', 'asleep', 'grit', 'sad', 'tired', 'sing', 'brave'];

// front(x, y) -> z on the head surface (head-local, facing -Z). Patch covers |x|<=w/2, y0..y1
export function facePatch(front, w, y0, y1, lift = 0.004) {
  const g = surface(16, 14, (u, v) => {
    const x = (u - 0.5) * w, y = y0 + (y1 - y0) * v;
    return [x, y, front(x, y) - lift];
  }, { closed: false });
  // u=0 is at -x which is screen-right for a face looking down -Z: mirror so canvas left = viewer left
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  return g;
}

function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); }

export class Face {
  // style: eye (iris colour), brow, lip, size, spacing, lashes, freckles, blush, old, porcelain, cracks, eyeY, noMouth
  constructor(style, patchGeo, matOpts) {
    this.style = { eye: '#4a2c17', brow: '#2b1b12', lip: '#8d3f3a', size: 1, spacing: 49, eyeY: 118, mouthY: 190, blush: 0.28, ...style };
    const k = style.res || 1; this.canvas = makeCanvas(256 * k, 256 * k); this.g = this.canvas.getContext('2d'); if (k > 1) this.g.scale(k, k);
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.material = decalMaterial(this.tex, matOpts);
    this.mesh = new THREE.Mesh(patchGeo, this.material); this.mesh.renderOrder = 3;
    this.expr = 'neutral'; this.forced = null; this.key = '';
    this.blinkT = 1 + Math.random() * 3; this.blink = 0; this.lx = 0; this.ly = 0; this.wander = 0; this.wx = 0; this.wy = 0; this.talkPh = 0;
    this.draw({ expr: 'neutral', blink: 0, lx: 0, ly: 0, open: 0 });
  }
  update(dt, expr, talk, lx = 0, ly = 0) {
    expr = this.forced || expr;
    this.blinkT -= dt;
    if (this.blinkT < 0) { this.blinkT = 1.8 + Math.random() * 3.5; this.blink = 0.16; }
    this.blink = Math.max(0, this.blink - dt);
    this.wander -= dt;
    if (this.wander < 0) { this.wander = 0.7 + Math.random() * (expr === 'scared' ? 0.4 : 2.4); this.wx = (Math.random() - 0.5) * (expr === 'scared' ? 1.6 : 0.8); this.wy = (Math.random() - 0.5) * 0.4; }
    const tx = clamp(lx || this.wx, -1, 1), ty = clamp(ly || this.wy, -1, 1);
    this.lx += (tx - this.lx) * Math.min(1, dt * 18); this.ly += (ty - this.ly) * Math.min(1, dt * 18);
    this.talkPh += dt * 15;
    let open = 0;
    if (talk > 0.02 || expr === 'talk') open = (talk || 0.7) * (0.35 + 0.65 * Math.abs(Math.sin(this.talkPh) * Math.sin(this.talkPh * 0.37 + 1)));
    const s = { expr, blink: this.blink > 0 ? (this.blink > 0.11 || this.blink < 0.05 ? 0.55 : 1) : 0, lx: Math.round(this.lx * 5) / 5, ly: Math.round(this.ly * 4) / 4, open: Math.round(open * 5) / 5 };
    s.level = this.level || 0;
    const key = s.expr + s.level + ':' + (this.style.drawFn ? s.open : s.blink + ',' + s.lx + ',' + s.ly + ',' + s.open); // glass eyes and leather lids move by themselves: nothing to paint again
    if (key !== this.key) { this.key = key; this.draw(s); this.tex.needsUpdate = true; }
  }
  draw({ expr, blink, lx, ly, open, level = 0 }) {
    const g = this.g, st = this.style, S = st.size;
    if (st.drawFn) { g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.lineJoin = 'round'; st.drawFn(g, { expr, blink, lx, ly, open, level }, st); return; }
    if (expr === 'scare') expr = 'scared';
    g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.lineJoin = 'round';
    const ey = st.eyeY, scared = expr === 'scared', asleep = expr === 'asleep';
    if (st.blush) for (const d of [-1, 1]) {
      const bx = 128 + d * (st.spacing + 22), by = ey + 40;
      const gr = g.createRadialGradient(bx, by, 1, bx, by, 27);
      gr.addColorStop(0, `rgba(226,86,84,${st.blush})`); gr.addColorStop(1, 'rgba(226,86,84,0)');
      g.fillStyle = gr; g.fillRect(bx - 30, by - 30, 60, 60);
    }
    if (st.freckles) { g.fillStyle = 'rgba(120,60,35,0.5)'; for (const d of [-1, 1]) for (const [a, b] of [[0, 0], [9, 4], [-7, 6], [4, 10]]) { ell(g, 128 + d * (st.spacing + 14) + a, ey + 32 + b, 2, 2); g.fill(); } }
    if (st.tiredBags) { g.strokeStyle = 'rgba(90,50,70,0.45)'; g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); g.arc(128 + d * st.spacing, ey + 8, 22 * S, 0.5, Math.PI - 0.5); g.stroke(); } }
    // eyes
    for (const d of [-1, 1]) {
      const cx = 128 + d * st.spacing, rx = (scared ? 23 : 21) * S, ry = (scared ? 29 : 25) * S;
      let close = asleep ? 1 : blink;
      if (expr === 'tired') close = Math.max(close, 0.38);
      if (expr === 'grit') close = Math.max(close, 0.22);
      if (st.lidded && !scared) close = Math.max(close, st.lidded);
      if (close >= 0.95 || (expr === 'sing' && open < 2)) {
        g.strokeStyle = st.brow; g.lineWidth = 6 * S; g.beginPath();
        g.moveTo(cx - rx * 0.95, ey + 2); g.quadraticCurveTo(cx, ey + (expr === 'sing' || st.happyClosed ? -12 : 16) * S, cx + rx * 0.95, ey + 2); g.stroke();
        if (st.lashes) { g.lineWidth = 3; g.beginPath(); g.moveTo(cx + d * rx * 0.9, ey + 3); g.lineTo(cx + d * (rx * 0.9 + 9), ey + 9); g.stroke(); }
        continue;
      }
      g.save(); ell(g, cx, ey, rx, ry); g.clip();
      g.fillStyle = '#fbf7f2'; g.fillRect(cx - 40, ey - 40, 80, 80);
      const ir = (scared ? 10 : 15.5) * S * (st.iris ?? 1), ix = cx + lx * 8 * S, iy = ey + 2 - ly * 8 * S;
      const gr = g.createRadialGradient(ix, iy + ir * 0.5, 1, ix, iy, ir);
      gr.addColorStop(0, st.eyeLight || st.eye); gr.addColorStop(0.65, st.eye); gr.addColorStop(1, '#160d0a');
      g.fillStyle = gr; ell(g, ix, iy, ir, ir * 1.08); g.fill();
      g.fillStyle = '#0b0605'; ell(g, ix, iy, ir * 0.5, ir * 0.55); g.fill();
      g.fillStyle = '#fff'; ell(g, ix - ir * 0.35, iy - ir * 0.42, ir * 0.3, ir * 0.3); g.fill(); ell(g, ix + ir * 0.38, iy + ir * 0.4, ir * 0.14, ir * 0.14); g.fill();
      const sh = g.createLinearGradient(0, ey - ry, 0, ey - ry * 0.3); sh.addColorStop(0, 'rgba(70,40,50,0.35)'); sh.addColorStop(1, 'rgba(70,40,50,0)');
      g.fillStyle = sh; g.fillRect(cx - 40, ey - 40, 80, 40);
      // lid
      if (close > 0) { const ly0 = ey - ry + ry * 2 * close; g.fillStyle = st.lid; g.fillRect(cx - 40, ey - 45, 80, ly0 - ey + 45); g.strokeStyle = st.brow; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - rx, ly0); g.lineTo(cx + rx, ly0); g.stroke(); }
      g.restore();
      g.strokeStyle = st.brow; g.lineWidth = 6.5 * S; g.beginPath();
      if (close > 0.2) { const ly0 = ey - ry + ry * 2 * close; g.moveTo(cx - rx, ly0); g.lineTo(cx + rx, ly0); }
      else g.ellipse(cx, ey, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92);
      g.stroke();
      if (st.lashes) { g.lineWidth = 4; for (const k of [0, 1]) { g.beginPath(); const a = d > 0 ? -0.5 - k * 0.35 : Math.PI + 0.5 + k * 0.35; const x = cx + Math.cos(a) * rx, y = ey + Math.sin(a) * ry + ry * 2 * close * 0.6; g.moveTo(x, y); g.lineTo(x + d * 9, y - 6 + k); g.stroke(); } }
    }
    // brows: inner / outer height offsets
    const B = { neutral: [0, 0], smile: [-4, -2], scared: [-20, -2], talk: [-3, -2], asleep: [2, 4], grit: [13, -6], sad: [-13, 7], tired: [-5, 8], sing: [-12, 0] }[expr] || [0, 0];
    g.strokeStyle = st.brow; g.lineWidth = (st.browW ?? 9) * S;
    for (const d of [-1, 1]) {
      const cx = 128 + d * st.spacing, by = ey - 38 * S - (scared ? 6 : 0);
      g.beginPath(); g.moveTo(cx - d * 19 * S, by + B[0]); g.quadraticCurveTo(cx, by - 7 + (B[0] + B[1]) / 2, cx + d * 22 * S, by + B[1] + 2); g.stroke();
    }
    if (st.old) { g.strokeStyle = 'rgba(100,60,50,0.35)'; g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(128 + d * 22, ey + 36); g.quadraticCurveTo(128 + d * 40, ey + 52, 128 + d * 38, ey + 76); g.stroke(); } g.beginPath(); g.moveTo(96, ey - 62); g.quadraticCurveTo(128, ey - 69, 160, ey - 62); g.stroke(); }
    // mouth
    const my = st.mouthY;
    if (!st.noMouth || expr === 'sing') {
      g.strokeStyle = st.lip; g.fillStyle = '#4a1418'; g.lineWidth = 6.5;
      const mouthOpen = (w, h, round = false) => {
        g.beginPath();
        if (round) g.ellipse(128, my, w, h, 0, 0, TAU);
        else { g.moveTo(128 - w, my - h * 0.35); g.quadraticCurveTo(128, my - h * 0.75, 128 + w, my - h * 0.35); g.quadraticCurveTo(128 + w * 0.65, my + h, 128, my + h); g.quadraticCurveTo(128 - w * 0.65, my + h, 128 - w, my - h * 0.35); }
        g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#d9686c'; ell(g, 128, my + h * 0.95, w * 0.65, h * 0.6); g.fill(); if (!round) { g.fillStyle = '#f6efe8'; g.fillRect(128 - w, my - h, w * 2, h * 0.62); } g.restore(); g.lineWidth = 4; g.stroke();
      };
      if (open > 0.05) mouthOpen(17 + open * 7, 5 + open * 17, expr === 'scared');
      else if (expr === 'sing') mouthOpen(13, 17, true);
      else if (expr === 'smile') mouthOpen(31, 17);
      else if (expr === 'scared') mouthOpen(14, 19, true);
      else if (expr === 'grit') {
        g.fillStyle = '#f4ece4'; g.beginPath(); g.roundRect(101, my - 11, 54, 22, 9); g.fill(); g.lineWidth = 4.5; g.stroke();
        g.lineWidth = 2.5; g.beginPath(); g.moveTo(104, my); g.lineTo(152, my); for (const x of [115, 128, 141]) { g.moveTo(x, my - 9); g.lineTo(x, my + 9); } g.stroke();
      } else if (expr === 'sad' || expr === 'tired') { g.beginPath(); g.moveTo(112, my + 6); g.quadraticCurveTo(128, my - (expr === 'sad' ? 8 : 1), 144, my + 6); g.stroke(); }
      else if (asleep) { ell(g, 128, my, 7, 6); g.fill(); g.lineWidth = 3; g.stroke(); }
      else { g.beginPath(); g.moveTo(108, my - 3); g.quadraticCurveTo(128, my + (st.smirk ? 8 : 11), 148, my - (st.smirk ? 10 : 3)); g.stroke(); }
    }
    if (st.cracks) {
      const crack = (pts, w) => { g.strokeStyle = 'rgba(35,25,30,0.85)'; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
      crack([[176, 14], [168, 44], [184, 68], [170, 92], [181, 104]], 3.5); crack([[168, 44], [146, 52], [140, 70]], 2); crack([[184, 68], [210, 80], [218, 104], [240, 112]], 2);
      crack([[176, 138], [188, 158], [178, 176], [196, 204], [192, 226]], 3); crack([[178, 176], [158, 178]], 1.6); crack([[52, 176], [66, 196], [56, 214]], 2);
      g.fillStyle = 'rgba(20,12,18,0.92)'; g.beginPath(); g.moveTo(176, 14); g.lineTo(197, 22); g.lineTo(188, 40); g.lineTo(168, 44); g.fill();
    }
  }
  dispose() { this.tex.dispose(); this.material.dispose(); }
}
