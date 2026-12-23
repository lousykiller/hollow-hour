// The logo: THE HOLLOW HOUR scraped into ice. Two of its O's are eyes, and one is a clock that cannot reach 3:08.
import { h, svg } from '../ui/dom.js';

const W = 620, TRACK = 0.015;
let art = null, right = false; // drawn once per page, shared by every copy. right: drawn with our own letters, not the phone's
// Safari can say a font is ready when it is not, so ask a canvas: does naming it change how wide a word is?
const lettered = () => { const m = document.createElement('canvas').getContext('2d'), w = f => { m.font = `60px ${f}`; return m.measureText('HOLLOW').width; }; return Math.abs(w('Federo, monospace') - w('monospace')) > 1; };
function rnd(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function paint(scale) {
  const m = document.createElement('canvas').getContext('2d'), F = s => `400 ${s}px Federo, Georgia, serif`;
  const fit = (word, width) => { m.font = F(100); let w = 0; const adv = [...word].map(c => { const x = w; w += m.measureText(c).width + TRACK * 100; return x; }); const a = m.measureText(word[0]), z = m.measureText(word.at(-1)); const left = -a.actualBoundingBoxLeft, right = adv.at(-1) + z.actualBoundingBoxRight; const k = width / (right - left); return { size: 100 * k, xs: adv.map(x => (x - left) * k), cap: m.measureText('H').actualBoundingBoxAscent * k }; };
  const A = fit('HOLLOW', W), B = fit('HOUR', W), top = 46, gap = 15, yA = top + A.cap, yB = yA + gap + B.cap, H = yB + 44;
  const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale); const g = c.getContext('2d'); g.scale(scale, scale);
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.font = F(33); let x = 0; const the = [...'THE'].map(t => { const p = x; x += g.measureText(t).width + 15; return [t, p]; }); const tw = x - 15, tx = (W - tw) / 2; the.forEach(([t, p]) => g.fillText(t, tx + p, 27));
  g.fillRect(0, 14, tx - 22, 1.6); g.fillRect(0, 18.5, tx - 40, 0.8); g.fillRect(tx + tw + 22, 14, W - tx - tw - 22, 1.6); g.fillRect(tx + tw + 40, 18.5, W - tx - tw - 40, 0.8);
  const holes = {}; const line = (word, L, y) => [...word].forEach((t, i) => { g.font = F(L.size); g.fillText(t, L.xs[i], y); if (t === 'O') { const b = g.measureText(t); holes[word + i] = { x: L.xs[i] + (b.actualBoundingBoxRight - b.actualBoundingBoxLeft) / 2, y: y - (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2, rx: (b.actualBoundingBoxRight + b.actualBoundingBoxLeft) / 2, ry: (b.actualBoundingBoxAscent + b.actualBoundingBoxDescent) / 2 }; } });
  line('HOLLOW', A, yA); line('HOUR', B, yB);
  // runs of melt under the letters
  const R = rnd(11); for (let i = 0; i < 46; i++) { const up = R() < 0.3, X = R() * W, Y = (up ? yA : yB) - 5, l = up ? 8 + R() * 9 : 8 + R() * R() * 46, w = 1 + R() * 2.4; if (!g.getImageData(X * scale | 0, Y * scale | 0, 1, 1).data[3]) continue; const q = g.createLinearGradient(0, Y, 0, Y + l); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(X - w, Y); g.quadraticCurveTo(X, Y + l * 0.4, X, Y + l); g.quadraticCurveTo(X, Y + l * 0.4, X + w, Y); g.fill(); }
  // light: cold at the top, dirtier below
  g.globalCompositeOperation = 'source-in'; const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#ffffff'); q.addColorStop(0.34, '#e6eef8'); q.addColorStop(0.42, '#aebfd6'); q.addColorStop(0.5, '#f6faff'); q.addColorStop(0.82, '#cddaea'); q.addColorStop(1, '#8aa0bf'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  // scratches and pits: something with nails did this
  g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round';
  for (let i = 0; i < 260; i++) { const a = -1.2 + R() * 0.5, l = 6 + R() * R() * 70, X = R() * W, Y = 40 + R() * (H - 60); g.strokeStyle = `rgba(0,0,0,${0.2 + R() * 0.6})`; g.lineWidth = 0.4 + R() * R() * 1.7; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y - Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 900; i++) { const r = R(); g.fillStyle = `rgba(0,0,0,${0.25 + R() * 0.7})`; g.beginPath(); g.arc(R() * W, 40 + R() * (H - 60), 0.3 + r * r * r * 2.6, 0, 7); g.fill(); }
  for (const [X, Y] of [[W * 0.83, yA + 12], [W * 0.17, yB + 8]]) for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = 2.6 - Math.abs(k - 1.4) * 0.6; g.beginPath(); g.moveTo(X + k * 12, Y - 92 + k * 3); g.quadraticCurveTo(X + k * 11 - 6, Y - 50, X + k * 10 - 19, Y - 6 + k * 2); g.stroke(); } // four fingers
  g.globalCompositeOperation = 'destination-over'; // a soft dark edge so it reads over anything
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const og = o.getContext('2d'); og.shadowColor = 'rgba(2,5,12,.95)'; og.shadowBlur = 16 * scale; og.drawImage(c, 0, 0); og.shadowBlur = 5 * scale; og.shadowOffsetY = 2 * scale; og.drawImage(c, 0, 0);
  return { canvas: o, H, holes };
}

/** logo() -> <h1>. el.look(x, y) turns the eyes (-1..1); el.stare(seconds) opens them; el.tick(dt). */
export function logo() {
  const el = h('h1.fr-logo', { 'aria-label': 'The Hollow Hour' }), box = h('div.art', { 'aria-hidden': 'true' }); el.append(box);
  let eyes = [], hand = null, open = 0, wait = 6, t = 0, tock = 0, mine = false, look = 0;
  const pct = (v, of) => (v / of * 100).toFixed(2) + '%';
  function build() {
    if (art && !right && lettered()) art = null; if (!art) { right = lettered(); art = paint(Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * 0.75))); } const c = document.createElement('canvas'); c.width = art.canvas.width; c.height = art.canvas.height; c.getContext('2d').drawImage(art.canvas, 0, 0); box.style.aspectRatio = `${W}/${art.H}`; box.replaceChildren(c);
    const put = (o, cls, k, inner) => { const e = h('i.' + cls, inner); e.style.cssText = `left:${pct(o.x - o.rx * k, W)};top:${pct(o.y - o.ry * k, art.H)};width:${pct(o.rx * 2 * k, W)};height:${pct(o.ry * 2 * k, art.H)}`; box.append(e); return e; };
    eyes = ['HOLLOW1', 'HOLLOW4'].map(k => { const p = h('i.pupil'); put(art.holes[k], 'eye', 0.72, p); return p; });
    const clock = svg('<svg viewBox="-50 -50 100 100"><path d="M0-42v7M0 42v-7M42 0h-7M-42 0h7" stroke="currentColor" stroke-width="4"/><path d="M0 0L27 3" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><g class="mh"><path d="M0 5L0-37" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/></g><circle r="4.5" fill="currentColor"/></svg>'); hand = clock.querySelector('.mh'); put(art.holes.HOUR1, 'clock', 0.86, clock);
  }
  const go = () => { try { build(); mine = right; } catch { box.textContent = 'The Hollow Hour'; box.className = 'plain'; } };
  if (document.fonts?.check?.('60px Federo') || !document.fonts?.load) go(); else Promise.race([document.fonts.load('60px Federo'), new Promise(r => setTimeout(r, 1500))]).then(go, go);
  el.look = (x, y) => { for (const p of eyes) p.style.transform = `translate(${(x * 26).toFixed(1)}%,${(y * 20).toFixed(1)}%)`; };
  el.stare = (s = 2) => { open = Math.max(open, s); };
  el.tick = dt => {
    t += dt; if (!mine && box.firstChild && (look -= dt) < 0) { look = 0.4; if (lettered()) go(); } if (open > 0) { open -= dt; if (open <= 0) wait = 7 + (t * 7.3) % 9; } else if ((wait -= dt) < 0) open = 1.6 + (t * 3.1) % 1.6;
    el.classList.toggle('awake', open > 0 && !(open % 1.7 < 0.13)); // a blink now and then
    if (hand) { tock += dt; const u = tock % 5.2; hand.setAttribute('transform', `rotate(${(42 + (u < 3.6 ? 0 : u < 4.1 ? (u - 3.6) * 9 : u < 4.6 ? 4.5 + Math.sin(u * 60) * 0.7 : Math.max(0, 4.5 - (u - 4.6) * 60))).toFixed(2)})`); }
  };
  return el;
}
