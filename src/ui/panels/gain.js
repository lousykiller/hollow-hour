// The small paper that comes up when a puzzle is solved. It sits under the goal line, touches nothing, and leaves by itself.
import { h, svg, setCls } from '../dom.js';
import { icon } from '../icons.js';
import { GAINS } from '../../shared/text/puzzles.js';
export const GAIN_S = 8;
export function createGain(root, words) {
  let el = null, left = 0; const drop = () => { el?.remove(); el = null; setCls(root, 'gaining', false); };
  return {
    show(k) { const g = GAINS[k]; if (!g) return; drop(); el = h('div.hp-gain', { role: 'status', 'data-solid': true }, h('i.seal', icon(g.icon)), h('div', h('p.say', words('won_' + k)), h('p', h('b', g.got)))); (root.querySelector('.hh-toasts') ?? root).prepend(el); setCls(root, 'gaining', true); left = GAIN_S; },
    update(dt, danger) { if (!el) return; if (!root.classList.contains('carded')) left -= dt; /* a title card hides it: it waits */ if (danger || left <= 0) drop(); else setCls(el, 'bye', left < 0.35); },
  };
}
