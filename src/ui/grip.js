// What is under your thumb while your hands are busy: a crank, a key, a rope, a match, or somebody's hand. It opens where the thumb came down and stays there.
// The words and the moving arrows show for as long as the hand has not found out how, and come back when it stops.
import { h, clamp, setText, setCls, setVar, setPos } from './dom.js';
import { icon, ring } from './icons.js';
import { BEAT } from '../shared/hands.js';
const R = 70, ARM = 46;

const LINGER = 2.4; // on a beat the thumb comes off between two heaves: this long it still counts as holding on
export function createGrip({ root, inp, snd, done }) {
  const r = ring(), knob = h('i.knob'), arm = h('i.arm'), rail = h('i.rail'), say = h('b.say'), pic = h('i.pic'), way = h('i.way', h('u'), h('u'), h('u')), wave = h('i.wave');
  const el = h('div.hh-grip', { 'data-solid': true, hidden: true }, h('i.plate'), r, rail, arm, way, wave, knob, pic, say); let G = null, total = 0;
  // A beat needs a fresh swipe each time, so the whole glass is the handle: a new thumb anywhere but on the stick goes on with it.
  const beat = () => G?.g.k === 'beat' && G, small = e => e.target.closest?.('.hh-small,.hh-over,.hh-sheet');
  const heave = n => { if (G.T.hit > G.hits) { G.hits = G.T.hit; G.good = 0.3; navigator.vibrate?.(35); snd('cloth'); } if (G.T.miss > G.misses) { G.misses = G.T.miss; navigator.vibrate?.([15, 40, 15]); snd('click', { vol: 0.5 }); } };
  const feel = (x, y) => { const n = G.T.n; G.T.move(x - G.tx, y - G.ty); G.tx = x; G.ty = y; heave(); total = G.base + G.T.n; inp.input.hand = total; };
  const on0 = e => { if (!beat() || small(e) || G.pid === e.pointerId) return; const w = root.clientWidth; if (e.pointerType === 'touch' && (root.classList.contains('lefty') ? e.clientX > w * 0.62 : e.clientX < w * 0.38)) { done(G.q); return; } e.stopPropagation(); G.pid = e.pointerId; G.off = 0; G.tx = e.clientX; G.ty = e.clientY; G.T.lift(); };
  const on1 = e => { if (beat() && G.pid === e.pointerId) feel(e.clientX, e.clientY); }, on2 = e => { if (beat() && G.pid === e.pointerId) { G.pid = null; G.off = 0.001; G.T.lift(); } };
  root.addEventListener('pointerdown', on0, true); addEventListener('pointermove', on1, true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, on2, true);
  const words = () => { const { g, me, T } = G; return g.k === 'beat' ? T.off > 0 ? 'TOO SOON!' : G.good > 0 ? 'HEAVE!' : T.hit ? 'And again...' : g.ask : me?.stuck ? 'IT IS STUCK' : G.freed > 0 ? 'AGAIN!' : me?.free ? g.free : g.then && Math.max(G.T.n, me?.n || 0) >= g.open ? g.then : g.ask || ''; };
  return {
    el, on: q => G?.q === q, get busy() { return G?.q; },
    /** the button was let go: false when this task goes on without a finger for a moment */
    ends: q => !(G?.q === q && G.g.k === 'beat'),
    take(q, g, x, y, T, pid = null) {
      if (G) this.drop(G.q); G = { q, g, T, x, y, tx: x, ty: y, cx: null, cy: 0, ang: -Math.PI / 2, idle: 0, busy: 0, base: total, freed: 0, buzz: 0, me: null, pid, off: 0, hits: 0, misses: 0, good: 0 };
      for (const k of ['turn', 'pull', 'swipe', 'hand', 'beat']) setCls(el, k, g.k === k); setCls(el, 'film', q.id.startsWith('film:')); pic.replaceChildren(icon(q.ico || 'hand')); el.hidden = false; inp.input.hand = g.k === 'hand' ? undefined : total;
    },
    /** true when the thumb is busy with this, so that it does not also turn the camera. Holding somebody's hand leaves it free to look around. */
    move(q, x, y) {
      if (G?.q !== q) return q.held; if (G.g.k === 'hand') return false; if (G.g.k === 'beat') return true; const n = G.T.n; G.T.move(x - G.tx, y - G.ty); G.tx = x; G.ty = y;
      total = G.base + G.T.n; inp.input.hand = total; if (Math.abs(G.T.n - n) > 0.002) { G.idle = 0; G.busy += 1; }
      const k = Math.floor(G.T.n * 2); if (k !== G.buzz) { G.buzz = k; navigator.vibrate?.(8); } return true;
    },
    drop(q) { if (G?.q !== q) return; G = null; el.hidden = true; inp.input.hand = undefined; },
    /** f: how far the task is, 0 to 1. me: my own hold as the host sees it. showing: the film is running. Returns the space it takes. */
    draw(f, me, area, dt, calm, showing) {
      const { g, T } = G; if (G.cx === null) { G.cx = clamp(G.x, area.x + R, area.x + area.w - R); G.cy = clamp(G.y, area.y + R + 26, area.y + area.h - R); }
      if (G.me?.stuck && !me?.stuck) { G.freed = 1.2; G.busy = 0; } if (me?.stuck && !G.me?.stuck) navigator.vibrate?.([30, 40, 60]); G.me = me; G.freed -= dt; G.idle += dt;
      if (g.k === 'beat') {
        T.tick(dt); G.good -= dt; if (G.pid === null && (G.off += dt) > LINGER) { const q = G.q; setTimeout(() => done(q)); }
        const now = T.off <= 0 && T.ring * BEAT.every <= BEAT.ok; setVar(wave, 'transform', `scale(${(1 + T.ring * 1.15).toFixed(3)})`); setVar(wave, 'opacity', T.off > 0 ? 0 : (1 - T.ring * 0.75).toFixed(2)); setCls(el, 'now', now); setCls(el, 'good', G.good > 0); setCls(el, 'miss', T.off > 0);
      }
      let kx = 0, ky = 0; const dx = G.tx - G.cx, dy = G.ty - G.cy;
      if (g.k === 'turn') { if (Math.hypot(dx, dy) > 12 && !me?.stuck) G.ang = Math.atan2(dy, dx); kx = Math.cos(G.ang) * ARM; ky = Math.sin(G.ang) * ARM; arm.style.transform = `rotate(${G.ang}rad)`; }
      else if (g.k === 'beat') ky = -T.s * ARM * 1.2; else if (g.k === 'pull') ky = clamp(dy, -ARM, ARM); else if (g.k === 'swipe') kx = clamp(dx, -ARM, ARM);
      knob.style.transform = `translate(${kx.toFixed(1)}px,${ky.toFixed(1)}px)`; setVar(r, '--p', f.toFixed(3)); setText(say, words());
      const learnt = g.k !== 'beat' && G.busy > 14 && G.idle < 1.2 && T.n > 0.6, held = g.then && Math.max(T.n, me?.n || 0) >= g.open; setCls(el, 'sure', learnt && !me?.stuck && G.freed <= 0 && !held); setCls(el, 'still', held || g.k === 'hand' || calm); setCls(el, 'stuck', !!me?.stuck); // the film is the thing to look at: its crank moves down into the corner, and the thumb may stay where it is
      const film = showing && G.q.id.startsWith('film:'), low = film || g.k === 'beat', left = !film && root.classList.contains('lefty'), tall = root.classList.contains('tall'); // a beat is swiped anywhere on the glass, so its ring stands out of the picture, where TAP was
      const sx = !low ? G.cx : film ? area.x + area.w - R : tall ? area.x + area.w / 2 : left ? area.x + R + 34 : area.x + area.w - R - 34, sy = low ? area.y + area.h - R : G.cy; setPos(el, sx - R, sy - R);
      return { x: sx - R, y: sy - R - 26, w: R * 2, h: R * 2 + 26 };
    },
  };
}
