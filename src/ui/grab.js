// It has you by the shoulders. One big thing under your thumb, and any tap anywhere on the glass counts: nobody should have to look for a button with those hands on them.
//   The first grab in a chase: the ring fills as you work loose, and when it is full you are out (sim/foes/grab.js, player.grab.slip).
//   The second: the ring runs out. Tapping makes it last, and only a friend ends it. "Simple hands" just holds a finger down.
import { h, setText, setCls, setVar } from './dom.js';
import { icon, ring } from './icons.js';
const HOLD = 0.19; // seconds between two taps while a finger is only held down (Simple hands, or a key)
/** her, him: who has you */
export const them = by => by === 'suet' ? { s: 'The cook', o: 'him' } : { s: 'The Hush', o: 'her' };

export function createGrab({ root, emit, S, snd }) {
  const r = ring(), word = h('b', 'TAP!'), say = h('p'), hit = h('div.tap', h('i.disc'), r, icon('hand'), word), el = h('div.hh-grab', { hidden: true, 'aria-live': 'assertive' }, say, hit); let on = false, held = new Set(), due = 0, beat = 0, at = 0;
  const tap = () => { emit('mash', {}); beat ^= 1; setCls(hit, 'a', beat); setCls(hit, 'b', !beat); snd('cloth', { vol: 0.5 }); navigator.vibrate?.(12); };
  const down = e => { if (!on || e.target.closest?.('.hh-small,.hh-over,.hh-sheet')) return; held.add(e.pointerId); due = HOLD; tap(); }, up = e => held.delete(e.pointerId);
  root.addEventListener('pointerdown', down, true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, up, true);
  return {
    el, get on() { return on; },
    /** E or Space on a keyboard. True when it was meant for this. */
    key(d) { if (!on) { held.delete('key'); return false; } if (d) { if (!held.has('key')) { held.add('key'); due = HOLD; tap(); } } else held.delete('key'); return true; },
    update(me) {
      const now = performance.now(), real = Math.min(0.25, (now - at) / 1000); at = now; // the true time since the last picture: a slow phone must not make a slow thumb
      const g = me?.st === 'grabbed' ? me.grab : null; if (!!g !== on) { on = !!g; el.hidden = !on; setCls(root, 'grabbed', on); if (on) { held.clear(); navigator.vibrate?.([60, 30, 120]); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); } } if (!g) return;
      const w = them(g.by), last = g.n > 1; if (held.size && (S().simpleHands || held.has('key'))) for (due -= real; due <= 0; due += HOLD) tap();
      setText(word, S().simpleHands ? 'HOLD!' : 'TAP!'); setText(say, !last ? 'Break free!' : g.alone ? 'Nobody is coming.' : `Hold on! Only a friend can knock ${w.o} off.`); setCls(el, 'last', last); setCls(el, 'idle', g.t > 0.7 && !(g.eff > 0.12));
      setVar(r, '--p', (last ? g.left : Math.max(0.02, g.slip)).toFixed(3));
    },
    dispose() { root.removeEventListener('pointerdown', down, true); for (const k of ['pointerup', 'pointercancel']) removeEventListener(k, up, true); },
  };
}
