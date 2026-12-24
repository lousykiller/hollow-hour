const KEY = 'hh-settings';
/** view: 'first' looks out of your own eyes, 'third' follows from behind. Change the default here.
    V goes up when a default changes for everybody: a phone that saved the old one starts from the new one, once. */
const V = 2, NEW = ['view'];
export const DEFAULTS = { view: 'third', master: 0.9, music: 0.7, scares: 'full', reduceFlash: false, reduceMotion: false, sensitivity: 1, lefty: false, simpleHands: false, quality: 'auto', subs: 'm', realVoice: false, brightness: 0.5 };
const OK = { view: ['first', 'third'], scares: ['full', 'gentle'], quality: ['auto', 'low', 'medium', 'high'], subs: ['s', 'm', 'l'] };
export function loadSettings() {
  const s = { ...DEFAULTS };
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) s.reduceMotion = true; } catch { /* old browser */ }
  try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; for (const k in DEFAULTS) if ((o.v >= V || !NEW.includes(k)) && typeof o[k] === typeof DEFAULTS[k] && (!OK[k] || OK[k].includes(o[k]))) s[k] = o[k]; } catch { /* first run or blocked */ }
  return s;
}
export function saveSettings(s) { try { localStorage.setItem(KEY, JSON.stringify({ ...s, v: V })); } catch { /* private mode */ } }
/** Switches that stay hidden until the thing behind them works. Turn realVoice on when the loudness input is in. */
export const HAS = { realVoice: true };
