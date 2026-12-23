// The van around you: an iced windscreen you can wipe with a finger, the dashboard, and black. Plain 2D canvas, so it is on screen before the house exists.
import { h, svg, setCls } from '../ui/dom.js';
import { portrait } from '../ui/portraits.js';

const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Paint a full pane of ice and an edges-only pane, w by h. */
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
  // edges only: eat the middle away with soft uneven bites
  const [edge, e] = mk(); e.drawImage(full, 0, 0); e.globalCompositeOperation = 'destination-out';
  const q = e.createRadialGradient(0, 0, 0.35, 0, 0, 1); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.62, 'rgba(0,0,0,.97)'); q.addColorStop(1, 'rgba(0,0,0,0)'); e.save(); e.translate(w * 0.54, hh * 0.44); e.scale(w * 0.66, hh * 0.82); e.fillStyle = q; e.fillRect(-2, -2, 4, 4); e.restore();
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, k = 0.72 + R() * 0.3, r = D * (0.03 + R() * 0.06); blob(e, w * 0.54 + Math.cos(a) * w * 0.47 * k, hh * 0.44 + Math.sin(a) * hh * 0.52 * k, r, 0.8); }
  return { full, edge };
}
function blob(g, x, y, r, a = 1) { const q = g.createRadialGradient(x, y, r * 0.25, x, y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }

const roof = () => svg('<svg class="roof" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h1000v100c-40-46-190-66-500-66S40 54 0 100z" fill="#05070c"/><path d="M0 100C40 54 190 34 500 34s460 20 500 66" fill="none" stroke="#6d88b8" stroke-opacity=".3" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>');
const dash = () => svg('<svg class="top" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fDash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2436"/><stop offset=".22" stop-color="#0d121d"/><stop offset="1" stop-color="#040609"/></linearGradient></defs><path d="M0 34C120 14 260 10 500 10s380 4 500 24v66H0z" fill="url(#fDash)"/><path d="M0 34C120 14 260 10 500 10s380 4 500 24" fill="none" stroke="#7f9bcc" stroke-opacity=".42" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>');
const wheel = () => svg('<svg class="wheel" viewBox="0 0 300 150" aria-hidden="true"><path d="M14 160a136 136 0 0 1 272 0" fill="none" stroke="#04060a" stroke-width="22"/><path d="M8 160a142 142 0 0 1 284 0" fill="none" stroke="#7f9bcc" stroke-opacity=".28" stroke-width="1.4"/><path d="M150 160L70 78M150 160l80-82" stroke="#04060a" stroke-width="16"/></svg>');
const walkie = () => svg('<svg class="walkie" viewBox="0 0 60 110" aria-hidden="true"><path d="M14 40V4a4 4 0 0 1 8 0v36z" fill="#0a0e16"/><rect x="8" y="34" width="44" height="74" rx="7" fill="#1a2233" stroke="#5d77a6" stroke-opacity=".5"/><path d="M17 74h26M17 80h26M17 86h26M17 92h26" stroke="#060910" stroke-width="3"/><rect x="16" y="42" width="20" height="14" rx="2" fill="#0a1410"/><circle class="led" cx="44" cy="48" r="3.4" fill="#ff3b2e"/><path d="M12 98l38 6" stroke="#f2c62a" stroke-width="7" opacity=".85"/></svg>');
const charm = () => svg('<svg class="charm" viewBox="0 0 40 120" aria-hidden="true"><path d="M20 0v58" stroke="#7f8ba6" stroke-width="1.2"/><path d="M27 60a15 15 0 1 0 6 21 12 12 0 1 1-6-21z" fill="#c9b684"/><path d="M22 88v12" stroke="#7f8ba6" stroke-width="1"/><path d="M22 98l2.6 5.4 6 .8-4.400 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900-4.400-4.100 6-.8z" fill="#c9b684"/></svg>');
const PAW = [[0, 6, 9, 7.5], [-10, -5, 4, 5.4], [-3.6, -10.5, 4, 5.6], [3.8, -10.5, 4, 5.6], [10.2, -5, 4, 5.4]];
const HAND = (() => { const o = [[0, 0, 15, 17, 0]]; for (const [a, l, r] of [[-0.42, 34, 5], [-0.13, 39, 5.4], [0.14, 38, 5.2], [0.42, 32, 4.6]]) for (let k = 14; k < l; k += 4) o.push([Math.sin(a) * k * 1.1, -Math.cos(a) * k, r, r, 0]); for (let k = 0; k < 4; k++) o.push([-15 - k * 4, 4 - k * 4.4, 5.6, 5.6, 0]); return o; })();

/** createGlass(root) -> { el, mode(k), melt(), update(dt), wipe(x,y), paw(), black(on), flash() } */
export function createGlass({ calm = () => false } = {}) {
  const c = h('canvas.fr-ice'), digits = h('b', '3:07'), radio = h('div.radio', h('span', digits, h('small', 'AM')));
  const van = h('div.fr-van', roof(), h('i.pillar.l'), h('i.pillar.r'), charm(), h('div.dash', dash(), wheel(), radio, walkie())), flashEl = h('i.fr-flash'), blackEl = h('i.fr-black');
  const el = h('div.fr-glass', { 'aria-hidden': 'true' }, h('i.fr-sky'), c, van, h('i.fr-shade'), flashEl, blackEl);
  el.hidden = true; let g = c.getContext('2d'), P = null, w = 0, hh = 0, k = 1, mode = 'off', target = 'full', ready = false, meltT = 0, acc = 0, prev = null, t = 0, tick = 9, jump = 0, size = '';
  function resize() {
    const W = el.clientWidth, H = el.clientHeight, key = W + 'x' + H; if (!W || !H || key === size) return; size = key; k = Math.min(1, 1100 / Math.max(W, H)); w = c.width = Math.round(W * k); hh = c.height = Math.round(H * k); P = ice(w, hh); g = c.getContext('2d'); g.drawImage(P[target], 0, 0);
  }
  const print = (shapes, x, y, s, rot, a) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.translate(x * k, y * k); g.rotate(rot); g.scale(s * k, s * k); for (const [X, Y, rx, ry] of shapes) { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 7); g.fill(); } g.restore(); };
  return {
    el,
    mode(m) { if (m === mode) return; mode = m; el.dataset.m = m; el.hidden = m === 'off'; target = ready && m !== 'join' && m !== 'create' ? 'edge' : 'full'; if (ready && target === 'edge') meltT = 1.6; if (m !== 'off') resize(); },
    /** The house is ready behind the ice: let it through. */
    melt() { if (ready) return; ready = true; setCls(el, 'ready', true); if (mode === 'title') { target = 'edge'; meltT = 2.6; } },
    wipe(x, y, first) { if (!P || mode === 'line' || mode === 'off') { prev = null; return; } g.save(); g.globalCompositeOperation = 'destination-out'; const r = 25 * k; x *= k; y *= k; if (first || !prev) prev = [x, y]; const d = Math.hypot(x - prev[0], y - prev[1]), n = Math.max(1, d / (r * 0.35) | 0); for (let i = 1; i <= n; i++) blob(g, prev[0] + (x - prev[0]) * i / n, prev[1] + (y - prev[1]) * i / n, r, 0.75); g.restore(); prev = [x, y]; },
    hand(x, y) { if (P && mode !== 'line') print(HAND, x, y, 1.05, -0.12, 0.9); },
    paw() { if (!P) return; const W = w / k, H = hh / k, y = H * 0.74; for (const [dx, r] of [[-0.03, -0.15], [0.04, 0.12]]) print(PAW, W * (0.66 + dx), y, 1.5, r, 0.95); },
    flash(a = 1) { flashEl.style.transition = 'none'; flashEl.style.opacity = a; flashEl.offsetWidth; flashEl.style.transition = 'opacity .7s'; flashEl.style.opacity = 0; },
    black(on, secs = 0.5) { blackEl.style.transitionDuration = (on ? secs : 0) + 's'; setCls(blackEl, 'on', on); },
    get isReady() { return ready; }, resize,
    parallax(x, y) { if (!calm()) van.style.transform = `translate(${(-x * 7).toFixed(1)}px,${(-y * 4).toFixed(1)}px)`; },
    update(dt) {
      if (mode === 'off') return; t += dt; resize();
      // the radio tries for 3:08 and never gets it
      if ((tick -= dt) < 0) { tick = 11 + (t * 5.7) % 8; jump = 0.5; } if (jump > 0) { jump -= dt; digits.textContent = jump > 0.12 ? (jump * 20 & 1 ? '3:08' : '3:0 ') : '3:07'; if (jump <= 0) digits.textContent = '3:07'; }
      if (!P || mode === 'line') return;
      if (meltT > 0) { meltT -= dt; g.save(); g.globalCompositeOperation = 'destination-out'; const u = 1 - meltT / 2.6; for (let i = 0; i < 5; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * u; blob(g, w * (0.54 + Math.cos(a) * r * 0.46), hh * (0.44 + Math.sin(a) * r * 0.5), hh * (0.05 + Math.random() * 0.13), 0.5); } g.restore(); }
      if ((acc += dt) > 0.3) { acc = 0; const a = meltT > 0 ? 0.05 : target === 'full' ? 0.18 : 0.1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(P[target], 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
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
