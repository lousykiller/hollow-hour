// One shared picture sheet for everything painted or written: portraits, labels, chalk, crayon, maps, blood. Canvas 2D, drawn once at load.
import * as THREE from 'three';

/** paint.add(key, w, h, draw) -> [u0,v0,u1,v1]. draw(g, w, h) gets a clean canvas area with (0,0) at its top left. Same key = same picture. */
export function createPaint({ size = 2048, anisotropy = 4, wide = 2048, tall = 3584 } = {}) { // wide, tall: the sheet in its own pixels. size: how many real pixels stand for 2048 of them
  const HT = tall, k = size / 2048, c = document.createElement('canvas'); c.width = wide * k; c.height = HT * k; const g = c.getContext('2d'), cache = new Map(), PAD = 3, COL = 4, sky = new Uint16Array(wide / COL); let area = 0, full = 0;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = anisotropy;
  // Pictures are dropped to the lowest spot of a skyline they fit in, so little of the sheet is wasted whatever order they arrive in.
  const place = (w, h) => {
    const n = Math.ceil(w / COL); let best = 1e9, at = -1; if (n > sky.length) return null;
    for (let i = 0; i + n <= sky.length; i++) { let top = 0; for (let j = i; j < i + n && top < best; j++) if (sky[j] > top) top = sky[j]; if (top < best) { best = top; at = i; } }
    if (best + h > HT) return null; sky.fill(best + h, at, at + n); area += w * h; return [at * COL, best];
  };
  const run = (r, draw) => { g.save(); g.setTransform(k * r.s, 0, 0, k * r.s, r.x * k, r.y * k); g.clearRect(-PAD, -PAD, r.w + 2 * PAD, r.h + 2 * PAD); g.beginPath(); g.rect(-PAD, -PAD, r.w + 2 * PAD, r.h + 2 * PAD); g.clip(); draw(g, r.w, r.h); g.restore(); };
  // Once the whole sheet is on the GPU the canvas is given back (28 MB on a phone). A picture painted later goes up by itself, through a small canvas.
  let gpu = null, small = null; const spot = new THREE.Vector2(), H = c.height, W = c.width;
  const send = (r, draw) => {
    if (!small) { small = new THREE.CanvasTexture(document.createElement('canvas')); small.generateMipmaps = false; }
    const s = small.image, x0 = Math.floor((r.x - PAD) * k), y0 = Math.floor((r.y - PAD) * k), w = Math.min(W - x0, Math.ceil((r.w * r.s + 2 * PAD) * k)), h = Math.min(H - y0, Math.ceil((r.h * r.s + 2 * PAD) * k)), q = (s.width = w, s.height = h, s.getContext('2d'));
    q.setTransform(k * r.s, 0, 0, k * r.s, r.x * k - x0, r.y * k - y0); draw(q, r.w, r.h); gpu.copyTextureToTexture(small, tex, null, spot.set(x0, H - y0 - h)); s.width = s.height = 1;
  };
  const put = (r, draw) => gpu ? send(r, draw) : run(r, draw);
  return { texture: tex, /** a second, finer sheet for the few things the camera goes right up to */ fine: null,
    /** Call when every picture is drawn: the next upload is the last one that needs the canvas. */
    seal(renderer) { tex.onUpdate = () => { tex.onUpdate = null; gpu = renderer; tex.image = { width: W, height: H }; c.width = c.height = 0; }; tex.needsUpdate = true; },
    get used() { return Math.max(...sky) / HT; }, get filled() { return area / (wide * HT); }, get overflow() { return full; },
    add(key, w, h, draw) {
      let r = cache.get(key);
      if (!r) {
        let at = null, q = 1; for (q of [1, 0.75, 0.5]) if ((at = place(Math.ceil(w * q) + 2 * PAD, Math.ceil(h * q) + 2 * PAD))) break; // nearly full: a smaller copy beats none
        if (!at) { cache.set(key, r = { x: 0, y: 0, w: 1, h: 1, s: 0.001, draw: () => {} }); full++; console.warn('paint sheet full at', key); }
        else { r = { x: at[0] + PAD, y: at[1] + PAD, w, h, s: q, draw }; cache.set(key, r); put(r, draw); }
      }
      return [r.x / wide, 1 - (r.y + r.h * r.s) / HT, (r.x + r.w * r.s) / wide, 1 - r.y / HT];
    },
    /** Paint a picture again (a chalk wall that gains a line). Rare events only. */
    redo(key, draw) { const r = cache.get(key); if (r) { put(r, draw || r.draw); if (!gpu) tex.needsUpdate = true; } },
    list: () => [...cache].map(([key, r]) => [key, r.w, r.h, r.s]).sort((a, b) => b[1] * b[2] - a[1] * a[2]),
    dispose() { tex.dispose(); } };
}

// Handwriting made of strokes, so notes look the same on every phone. write(g, text, x, y, size, {style, color, width, wobble, seed, align, maxWidth})
const F = { A: '0,0 3,8 6,0|1,3 5,3', B: '0,0 0,8 4,8 5,6 4,4 0,4|4,4 6,2 4,0 0,0', C: '6,7 3,8 0,5 0,3 3,0 6,1', D: '0,0 0,8 3,8 6,5 6,3 3,0 0,0', E: '6,8 0,8 0,0 6,0|0,4 4,4', F: '6,8 0,8 0,0|0,4 4,4', G: '6,7 3,8 0,5 0,3 3,0 6,1 6,4 3,4', H: '0,0 0,8|6,0 6,8|0,4 6,4', I: '3,0 3,8|1,8 5,8|1,0 5,0', J: '5,8 5,2 3,0 1,1 0,2', K: '0,0 0,8|6,8 0,3|2,5 6,0', L: '0,8 0,0 5,0', M: '0,0 1,8 3,3 5,8 6,0', N: '0,0 0,8 6,0 6,8', O: '3,8 0,5 0,3 3,0 6,3 6,5 3,8', P: '0,0 0,8 4,8 6,6 4,4 0,4', Q: '3,8 0,5 0,3 3,0 6,3 6,5 3,8|4,2 6,0', R: '0,0 0,8 4,8 6,6 4,4 0,4|3,4 6,0', S: '6,7 3,8 0,6 1,5 5,3 6,2 3,0 0,1', T: '0,8 6,8|3,8 3,0', U: '0,8 0,2 3,0 6,2 6,8', V: '0,8 3,0 6,8', W: '0,8 1,0 3,5 5,0 6,8', X: '0,0 6,8|0,8 6,0', Y: '0,8 3,4 6,8|3,4 3,0', Z: '0,8 6,8 0,0 6,0',
  a: '4,5 1,5 0,3 0,1 2,0 4,2|4,5 4,1 5,0', b: '0,8 0,0 3,0 4,2 3,4 0,4', c: '4,4 2,5 0,3 0,1 2,0 4,1', d: '4,8 4,0|4,4 2,5 0,3 0,1 2,0 4,1', e: '0,3 4,3 3,5 1,5 0,3 0,1 2,0 4,1', f: '4,7 3,8 2,7 2,0|0,5 4,5', g: '4,4 2,5 0,3 0,1 2,0 4,1|4,5 4,-2 2,-3 0,-2', h: '0,8 0,0|0,4 2,5 4,4 4,0', i: '1,5 1,0|1,7 1.3,7.4', j: '2,5 2,-2 0,-3|2,7 2.3,7.4', k: '0,8 0,0|4,5 0,2|1,3 4,0', l: '1,8 1,1 2,0', m: '0,5 0,0|0,4 1.5,5 3,4 3,0|3,4 4.5,5 6,4 6,0', n: '0,5 0,0|0,4 2,5 4,4 4,0', o: '2,5 0,3 0,1 2,0 4,1 4,3 2,5', p: '0,5 0,-3|0,4 2,5 4,3 4,1 2,0 0,1', q: '4,5 4,-3|4,4 2,5 0,3 0,1 2,0 4,1', r: '0,5 0,0|0,3 2,5 4,5', s: '4,4 2,5 0,4 1,3 3,2 4,1 2,0 0,1', t: '2,8 2,1 3,0 4,0|0,5 4,5', u: '0,5 0,1 2,0 4,1|4,5 4,0', v: '0,5 2,0 4,5', w: '0,5 1,0 3,4 5,0 6,5', x: '0,0 4,5|0,5 4,0', y: '0,5 2,0|4,5 1,-3', z: '0,5 4,5 0,0 4,0',
  0: '2,8 0,5 0,3 2,0 4,3 4,5 2,8', 1: '0,6 2,8 2,0', 2: '0,6 2,8 4,6 0,0 5,0', 3: '0,7 2,8 4,6 2,4 4,2 2,0 0,1', 4: '3,0 3,8 0,3 5,3', 5: '4,8 0,8 0,5 3,5 4,2 2,0 0,1', 6: '4,8 1,5 0,2 2,0 4,2 2,4 0,2', 7: '0,8 5,8 2,0', 8: '2,4 0,6 2,8 4,6 2,4 0,2 2,0 4,2 2,4', 9: '4,6 2,4 0,6 2,8 4,6 3,0',
  '.': '0,0 0.4,0.3', ',': '1,0 0,-2', ':': '0,1 0.3,1.3|0,4 0.3,4.3', '!': '1,8 1,3|1,0 1.3,0.3', '?': '0,6 2,8 4,6 2,4 2,2|2,0 2.3,0.3', "'": '1,8 0.5,6', '"': '0,8 0,6|2,8 2,6', '-': '0,3 4,3', '/': '0,0 4,8', '(': '2,8 0,5 0,3 2,0', ')': '0,8 2,5 2,3 0,0', '+': '2,1 2,5|0,3 4,3', '&': '5,0 1,6 2,8 3,6 0,2 2,0 5,3', '=': '0,2 4,2|0,4 4,4', '*': '2,1 2,5|0,2 4,4|0,4 4,2' };
const G = {}; for (const [k, s] of Object.entries(F)) { const l = s.split('|').map(q => q.split(' ').map(p => p.split(',').map(Number))); G[k] = { l, w: Math.max(...l.flat().map(p => p[0])) }; }
const adv = ch => ch === ' ' ? 3.4 : (G[ch]?.w ?? 3) + 1.8;
export const textWidth = (t, size) => [...t].reduce((a, c) => a + adv(c), 0) * size / 8;
export function write(g, text, x, y, size, o = {}) {
  let seed = o.seed || 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5, wob = o.wobble ?? 0.5, k = size / 8, st = o.style || 'ink';
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = o.color || (st === 'chalk' ? '#e9e6da' : st === 'crayon' ? '#b5342c' : '#2a1c14'); g.lineWidth = o.width || size * (st === 'ink' ? 0.08 : 0.14);
  const lines = []; for (const para of String(text).split('\n')) { let cur = ''; for (const w of para.split(' ')) { const t = cur ? cur + ' ' + w : w; if (o.maxWidth && cur && textWidth(t, size) > o.maxWidth) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur); }
  lines.forEach((ln, n) => { let cx = x - (o.align === 'center' ? textWidth(ln, size) / 2 : o.align === 'right' ? textWidth(ln, size) : 0); const cy = y + n * size * (o.lead || 1.6);
    for (const ch of ln) { const gl = G[ch] || G[ch.toUpperCase()]; if (gl) { const dy = R() * wob * 1.4, tilt = R() * wob * 0.12;
      for (const s of gl.l) for (let pass = 0; pass < (st === 'ink' ? 1 : 3); pass++) { if (st !== 'ink') g.globalAlpha = (pass ? 0.35 : 0.85) * (o.alpha ?? 1); else g.globalAlpha = o.alpha ?? 1; const j = st === 'ink' ? 0 : pass * 0.35; g.beginPath();
        s.forEach(([px, py], i) => { const X = cx + (px + py * tilt + R() * wob * 0.5 + R() * j) * k, Y = cy - (py + dy + R() * wob * 0.5 + R() * j) * k; if (!i) g.moveTo(X, Y); else { const p = s[i - 1]; g.lineTo(X, Y); } }); g.stroke(); } }
      cx += adv(ch) * k; } });
  g.restore(); return lines.length * size * (o.lead || 1.6);
}
/** The same handwriting as lines in space, for scratches and chalk that must read in the dark: [[[x, y], ...], ...], first line at y 0, going down. */
export function strokes(text, size, { wobble = 0.5, seed = 7, lead = 1.5, slant = 0 } = {}) {
  let q = seed; const R = () => (q = (q * 16807) % 2147483647) / 2147483647 - 0.5, k = size / 8, out = [];
  String(text).split('\n').forEach((ln, n) => { let cx = 0; for (const ch of ln) { const dy = R() * wobble * 1.8, tilt = slant + R() * wobble * 0.14, big = 1 + R() * wobble * 0.22; for (const s of (G[ch] || G[ch.toUpperCase()])?.l || []) out.push(s.map(([x, y]) => [cx + (x * big + y * tilt + R() * wobble * 0.6) * k, (y * big + dy + R() * wobble * 0.6) * k - n * size * lead])); cx += adv(ch) * k; } });
  return out;
}
/** Scatter soft dots: age spots, splatter, dust. */
export function specks(g, w, h, n, color, r0, r1, seed = 3) { let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fillStyle = color; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(R() * w, R() * h, r0 + R() * R() * (r1 - r0), 0, 7); g.fill(); } }
