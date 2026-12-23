// A puzzle is never a safe pause. Something goes past behind it, and when a hunter is close a hand comes round the edge of the screen. Each phone does its own.
import { h, svg, setCls } from '../dom.js';
import { SHADE, GRIP } from './objects.js';
import { calm } from '../../sim/features/lib.js';
const HUNT = ['hush', 'suet', 'nettle', 'thorne', 'latch', 'keeper'], NEAR = 10, REACH = 4.5;
export const hunter = (s, me) => { const p = s.players[me]; let best = 99; if (p) for (const k of HUNT) { const f = s.foes?.[k]; if (f && f.vis !== 0 && !calm(f) && Math.abs(f.y - p.y) < 3) best = Math.min(best, Math.hypot(f.x - p.x, f.z - p.z)); } return best; };

export function createDread(audio) {
  const shade = h('div.hp-shade', svg(SHADE())), grip = h('div.hp-grip', svg(GRIP())); let next = 0, idle = 0, opened = 0, side = 1;
  const pass = quick => { side = -side; shade.classList.remove('go', 'quick'); shade.style.setProperty('--s', side); void shade.offsetWidth; shade.classList.add('go'); if (quick) shade.classList.add('quick'); audio?.sfx?.(quick ? 'breath' : 'hush_glide'); };
  return {
    behind: shade, edge: grip, pass,
    open() { opened = performance.now(); shade.classList.remove('go'); setCls(grip, 'on', false); },
    /** Called every frame while a close-up is open. With nothing hunting you, one false alarm every couple of minutes. */
    update(s, me, hero) {
      const t = performance.now(), d = hunter(s, me); setCls(grip, 'on', d < REACH);
      if (d < NEAR && t > next) { next = t + 5200; idle = t + 90000; pass(d < REACH + 1.5); }
      else if (hero && d >= NEAR && s.act >= 1 && s.act < 7 && t > idle && t - opened > 9000) { idle = t + 130000; next = t + 5200; pass(false); }
    },
  };
}
