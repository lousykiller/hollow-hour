// The van around you: an iced windscreen you can wipe with a finger, the dashboard, and black. Plain 2D canvas, so it is on screen before the house exists.
import { h, svg, setCls } from '../ui/dom.js';
import { portrait } from '../ui/portraits.js';

const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Paint a full pane of ice, w by h. */
function ice(w, hh) {
  const R = rnd(31), mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return [c, c.getContext('2d')]; }, [full, g] = mk(), D = Math.hypot(w, hh);
  const bg = g.createLinearGradient(0, 0, 0, hh); bg.addColorStop(0, 'rgba(84,108,150,.94)'); bg.addColorStop(0.55, 'rgba(52,72,112,.94)'); bg.addColorStop(1, 'rgba(22,32,58,.96)'); g.fillStyle = bg; g.fillRect(0, 0, w, hh);
  for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * hh, r = 20 + R() * D * 0.12, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.05 + R() * 0.1; q.addColorStop(0, i % 3 ? `rgba(190,212,244,${a})` : `rgba(6,10,24,${a * 1.6})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  // ferns: curling stems with barbs, thickest near the edges
  g.lineCap = 'round';
  const fern = (x, y, a, len, a0, w0) => { const curl = (R() - 0.5) * 0.09, n = Math.max(5, len / 5 | 0); let px = x, py = y; for (let i = 0; i < n; i++) { a += curl + (R() - 0.5) * 0.12; const k = 1 - i / n, nx = px + Math.cos(a) * 5, ny = py + Math.sin(a) * 5; g.strokeStyle = `rgba(222,236,255,${a0 * (0.35 + k * 0.65)})`; g.lineWidth = w0 * (0.3 + k); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); const b = len * 0.24 * Math.sin((0.12 + k * 0.88) * Math.PI) * (0.6 + R() * 0.6); g.lineWidth = w0 * 0.45; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(nx, ny); g.quadraticCurveTo(nx + Math.cos(a + s * 0.5) * b * 0.6, ny + Math.sin(a + s * 0.5) * b * 0.6, nx + Math.cos(a + s * 0.95) * b, ny + Math.sin(a + s * 0.95) * b); } g.stroke(); px = nx; py = ny; } };
  const N = Math.min(210, w * hh / 1900 | 0);
  for (let i = 0; i < N; i++) { const e = R(), side = R() * 4 | 0, inn = R() * R() * 0.42; const [x, y, a] = side === 0 ? [e * w, inn * hh, 1.57] : side === 1 ? [e * w, hh * (1 - inn), -1.57] : side === 2 ? [inn * w, e * hh, 0] : [w * (1 - inn), e * hh, 3.14]; fern(x, y, a + (R() - 0.5) * 2, 30 + R() * D * 0.13, 0.05 + R() * 0.17, 0.6 + R() * 0.7); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(236,244,255,${R() * 0.5})`; g.fillRect(R() * w, R() * hh, 1 + R(), 1 + R()); }
  return { full };
}
/** The same pane with one uneven hole melted in it. The rest is a little thinner, so that shapes move behind it: the finger does the rest. */
function open(full, x, y, r) {
  const R = rnd(77), c = document.createElement('canvas'); c.width = full.width; c.height = full.height; const e = c.getContext('2d'); e.globalAlpha = 0.76; e.drawImage(full, 0, 0); e.globalAlpha = 1; e.globalCompositeOperation = 'destination-out';
  blob(e, x, y, r, 1); blob(e, x, y, r * 0.8, 1); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, k = 0.62 + R() * 0.34; blob(e, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, r * (0.16 + R() * 0.22), 0.8); } for (let i = 0; i < 5; i++) { const X = x + (R() - 0.5) * r * 1.2, L = r * (0.9 + R() * 0.9); for (let q = 0; q < L; q += r * 0.03) blob(e, X + Math.sin(q * 0.05) * 1.5, y + r * 0.4 + q, r * 0.035 * (1 + (q > L * 0.94)), 0.5); } // and it has run
  return c;
}
function blob(g, x, y, r, a = 1) { const q = g.createRadialGradient(x, y, r * 0.25, x, y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }

const roof = () => svg('<svg class="roof" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h1000v100c-40-46-190-66-500-66S40 54 0 100z" fill="#05070c"/><path d="M0 100C40 54 190 34 500 34s460 20 500 66" fill="none" stroke="#6d88b8" stroke-opacity=".3" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>');
const dash = () => svg('<svg class="top" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fDash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2436"/><stop offset=".22" stop-color="#0d121d"/><stop offset="1" stop-color="#040609"/></linearGradient></defs><path d="M0 34C120 14 260 10 500 10s380 4 500 24v66H0z" fill="url(#fDash)"/><path d="M0 34C120 14 260 10 500 10s380 4 500 24" fill="none" stroke="#7f9bcc" stroke-opacity=".42" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>');
const wheel = () => svg('<svg class="wheel" viewBox="0 0 300 150" aria-hidden="true"><path d="M14 160a136 136 0 0 1 272 0" fill="none" stroke="#04060a" stroke-width="22"/><path d="M8 160a142 142 0 0 1 284 0" fill="none" stroke="#7f9bcc" stroke-opacity=".28" stroke-width="1.4"/><path d="M150 160L70 78M150 160l80-82" stroke="#04060a" stroke-width="16"/></svg>');
const walkie = () => svg('<svg class="walkie" viewBox="0 0 60 110" aria-hidden="true"><path d="M14 40V4a4 4 0 0 1 8 0v36z" fill="#0a0e16"/><rect x="8" y="34" width="44" height="74" rx="7" fill="#1a2233" stroke="#5d77a6" stroke-opacity=".5"/><path d="M17 74h26M17 80h26M17 86h26M17 92h26" stroke="#060910" stroke-width="3"/><rect x="16" y="42" width="20" height="14" rx="2" fill="#0a1410"/><circle class="led" cx="44" cy="48" r="3.4" fill="#ff3b2e"/><path d="M12 98l38 6" stroke="#f2c62a" stroke-width="7" opacity=".85"/></svg>');
const charm = () => svg('<svg class="charm" viewBox="0 0 40 120" aria-hidden="true"><path d="M20 0v58" stroke="#7f8ba6" stroke-width="1.2"/><path d="M27 60a15 15 0 1 0 6 21 12 12 0 1 1-6-21z" fill="#c9b684"/><path d="M22 88v12" stroke="#7f8ba6" stroke-width="1"/><path d="M22 98l2.6 5.4 6 .8-4.400 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900-4.400-4.100 6-.8z" fill="#c9b684"/></svg>');
const PALM = [[-7.5, 4, 8.5, 12], [7.5, 5, 7.5, 11.5], [0, -8, 15, 6], [0, 8, 8, 8]];
const HAND = (() => { const o = [...PALM]; for (const [a, l, r] of [[-0.4, 38, 4.3], [-0.12, 45, 4.6], [0.14, 43, 4.4], [0.42, 34, 3.8]]) for (const [k, q, n] of [[0.5, 1, 5.4], [0.76, 0.96, 5], [1, 1.04, 5.6]]) o.push([Math.sin(a) * l * k * 1.05, -Math.cos(a) * l * k, r * q, n, a]); for (const [x, y, r] of [[-17.5, 1, 5.4], [-23.5, -7, 5.2]]) o.push([x, y, r, r * 1.35, -0.75]); return o; })();

/** createGlass(root) -> { el, mode(k), melt(), picture(), hole(), update(dt), wipe(x,y), knock(), black(on), flash() } */
export function createGlass({ calm = () => false } = {}) {
  const c = h('canvas.fr-ice'), digits = h('b', '3:07'), radio = h('div.radio', h('span', digits, h('small', 'AM')));
  const van = h('div.fr-van', roof(), h('i.pillar.l'), h('i.pillar.r'), charm(), h('div.dash', dash(), wheel(), radio, walkie())), flashEl = h('i.fr-flash'), blackEl = h('i.fr-black');
  const still = h('img', { alt: '', draggable: 'false' }), sky = h('i.fr-sky', still); still.addEventListener('load', () => setCls(el, 'still', true));
  const el = h('div.fr-glass', { 'aria-hidden': 'true' }, sky, c, van, h('i.fr-shade'), flashEl, blackEl);
  el.hidden = true; let g = c.getContext('2d'), P = null, w = 0, hh = 0, k = 1, mode = 'off', target = 'full', ready = false, late = 0, meltT = 0, acc = 0, prev = null, t = 0, tick = 9, jump = 0, size = '', held = false, hole = null, win = null, shown = '';
  const cut = () => { if (P && hole) P.edge = open(P.full, hole.x * k, hole.y * k, hole.r * k); };
  function resize() {
    const W = el.clientWidth, H = el.clientHeight, key = W + 'x' + H; if (!W || !H || key === size) return; size = key; late = 0; k = Math.min(1, 1100 / Math.max(W, H)); w = c.width = Math.round(W * k); hh = c.height = Math.round(H * k); P = ice(w, hh); cut(); g = c.getContext('2d'); g.drawImage(P[target] || P.full, 0, 0);
  }
  const print = (shapes, x, y, s, rot, a) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.translate(x * k, y * k); g.rotate(rot); g.scale(s * k, s * k); for (const [X, Y, rx, ry, q = 0] of shapes) { g.save(); g.translate(X, Y); g.rotate(q); g.scale(rx * 1.12, ry * 1.12); const f = g.createRadialGradient(0, 0, 0.55, 0, 0, 1); f.addColorStop(0, `rgba(0,0,0,${a})`); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore(); } g.restore(); };
  return {
    el,
    mode(m) { if (m === mode) return; mode = m; el.dataset.m = m; el.hidden = m === 'off'; target = m === 'title' && !held ? 'edge' : 'full'; meltT = target === 'edge' ? 1.2 : 0; if (m !== 'off' && (m !== 'line' || !P)) resize(); },
    /** The house is ready behind the ice: the live picture takes the place of the still one. */
    melt() { if (ready) return; ready = true; setCls(el, 'ready', true); },
    /** Until then: a picture of it, laid so that its two marks fall on a and b, px. */
    picture(name, { w: W, at: [p, q], h: H }, a, b) { if (ready) return; if (shown !== name) { shown = name; setCls(el, 'still', false); still.src = `front/${name}.jpg`; } const z = Math.hypot(b.x - a.x, b.y - a.y) / Math.hypot((q[0] - p[0]) * W, (q[1] - p[1]) * H); still.style.width = (W * z).toFixed(1) + 'px'; still.style.transform = `translate(${(a.x - p[0] * W * z).toFixed(1)}px,${(a.y - p[1] * H * z).toFixed(1)}px)`; },
    /** Where the lit window is, px: there the ice opens. */
    hole(x, y, r, at) { win = at; if (hole && Math.abs(hole.x - x) + Math.abs(hole.y - y) < 2 && hole.r === r) return; hole = { x, y, r }; cut(); if (P && target === 'edge') { g.clearRect(0, 0, w, hh); g.drawImage(P.edge, 0, 0); } },
    wipe(x, y, first) { if (!P || mode === 'line' || mode === 'off') { prev = null; return; } g.save(); g.globalCompositeOperation = 'destination-out'; const r = 25 * k; x *= k; y *= k; if (first || !prev) prev = [x, y]; const d = Math.hypot(x - prev[0], y - prev[1]), n = Math.max(1, d / (r * 0.35) | 0); for (let i = 1; i <= n; i++) blob(g, prev[0] + (x - prev[0]) * i / n, prev[1] + (y - prev[1]) * i / n, r, 0.75); g.restore(); prev = [x, y]; },
    hand(x, y, s = 1.05, rot = -0.12) { if (P && mode !== 'line') print(HAND, x, y, s, rot, 0.9); },
    /** The gate: the ice stays shut, and there is one small handprint on the far side of it. */
    hold(on) { held = on; setCls(el, 'held', on); target = on || mode !== 'title' ? 'full' : 'edge'; if (!on) meltT = 1.2; },
    jolt() { van.animate?.([{ translate: '0 0' }, { translate: '5px -4px' }, { translate: '-4px 3px' }, { translate: '0 0' }], 150); },
    /** Breath on the outside of the glass, then one small hand in it, dragged away. */
    knock() {
      if (!P) return; const W = w / k, H = hh / k, x = W * (W < H ? 0.32 : 0.66), y = H * (W < H ? 0.56 : 0.42), r = 105 * k, f = g.createRadialGradient(x * k, y * k, 0, x * k, y * k, r); f.addColorStop(0, 'rgba(150,176,216,.8)'); f.addColorStop(0.55, 'rgba(130,156,200,.55)'); f.addColorStop(1, 'rgba(120,146,190,0)');
      g.fillStyle = f; g.fillRect(x * k - r, y * k - r, r * 2, r * 2); print(HAND, x, y, 1.2, 0.2, 0.95); for (let i = 1; i < 5; i++) print(HAND, x + i * 3, y + i * 11, 1.2, 0.2, 0.95 - i * 0.2);
    },
    flash(a = 1) { flashEl.style.transition = 'none'; flashEl.style.opacity = a; flashEl.offsetWidth; flashEl.style.transition = 'opacity .7s'; flashEl.style.opacity = 0; },
    black(on, secs = 0.5) { blackEl.style.transitionDuration = (on ? secs : 0) + 's'; setCls(blackEl, 'on', on); },
    get isReady() { return ready; }, resize,
    parallax(x, y) { if (!calm()) van.style.transform = `translate(${(-x * 7).toFixed(1)}px,${(-y * 4).toFixed(1)}px)`; },
    update(dt) {
      if (mode === 'off') return; t += dt;
      // a phone being turned changes size several times: stretch the old ice, and paint new ice once it lies still. Nobody sees any in the line-up
      if (mode !== 'line' && el.clientWidth + 'x' + el.clientHeight !== size && (late += dt) > 0.35) resize();
      // the radio tries for 3:08 and never gets it
      if ((tick -= dt) < 0) { tick = 11 + (t * 5.7) % 8; jump = 0.5; } if (jump > 0) { jump -= dt; digits.textContent = jump > 0.12 ? (jump * 20 & 1 ? '3:08' : '3:0 ') : '3:07'; if (jump <= 0) digits.textContent = '3:07'; }
      if (!P || mode === 'line') return;
      if (meltT > 0) { meltT -= dt; g.save(); g.globalCompositeOperation = 'destination-out'; const u = 1 - meltT / 1.2; if (hole) for (let i = 0; i < 4; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * u * hole.r * 0.75 * k; blob(g, hole.x * k + Math.cos(a) * r, hole.y * k + Math.sin(a) * r, hole.r * k * (0.12 + Math.random() * 0.2), 0.6); } g.restore(); }
      if (target === 'edge' ? meltT <= 0 && (acc += dt) > 1.6 : (acc += dt) > 0.3) { acc = 0; const a = target === 'full' ? 0.18 : 0.05; // on the title what you wiped stays clear for half a minute, then it creeps back
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(P[target] || P.full, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (held && hole) print(HAND, win.x, win.y, 1.7, 0.1, 0.6); }
    },
  };
}
/** The photo on the dashboard: five of you, last summer. Turns over when tapped. Leave it alone long enough and there are four. */
export function polaroid(onFlip) {
  const pics = h('i.pics', ...['milo', 'sage', 'wren', 'dex', 'ivy'].map(id => portrait(id))), label = h('em', 'all five of us'); let t = 0, gone = false, four = null;
  const b = h('button.fr-photo', { 'aria-label': 'A photo of five friends', onclick: () => { b.classList.toggle('over'); onFlip?.(); } }, h('span.front', pics, label), h('span.rear', h('em', 'Wren went in.'), h('em', 'We dared her.')));
  b._show = s => { if (!s.five) return; const im = src => h('img', { src, alt: '', draggable: 'false' }); four = im(s.four); four.className = 'four'; pics.classList.add('real'); pics.replaceChildren(im(s.five), four); };
  b._tick = dt => { if (gone || !four || (t += dt) < 26) return; gone = true; four.classList.add('in'); }; return b;
}
