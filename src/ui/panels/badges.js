// Badges stay on this phone between games, so the house remembers what you have done and what you have not.
// loadBadges() -> { got: {id: 1}, runs, home, morning }. badgeShelf() -> an element for the casebook, the title screen or the credits.
import { h } from '../dom.js';
import { icon } from '../icons.js';
import { BADGES } from '../../shared/text/puzzles.js';
const KEY = 'hh.badges';
export function loadBadges() { let b = null; try { b = JSON.parse(localStorage.getItem(KEY)); } catch { /* private mode */ } return { got: b?.got && typeof b.got === 'object' ? b.got : {}, runs: +b?.runs || 0, home: +b?.home || 0, morning: +b?.morning || 0, last: b?.last ?? null }; }
/** What the house remembers of this phone's last night. Goes into the host's game settings. Characters only, never the names people typed. */
export function memory() { const b = loadBadges(); return b.runs ? { again: b.runs, last: { home: b.last?.home ? 1 : 0, chars: (Array.isArray(b.last?.chars) ? b.last.chars : []).filter(c => ['milo', 'sage', 'dex', 'ivy'].includes(c)).slice(0, 4) } } : {}; }
function save(b) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* private mode */ } }
export function earn(k) { if (!Object.hasOwn(BADGES, k)) return false; const b = loadBadges(); if (b.got[k]) return false; b.got[k] = 1; save(b); return true; }
/** Call once when a game ends well. Returns true the first time this phone has finished the house twice. */
export function finished(home, chars = []) { const b = loadBadges(); b.runs++; b.last = { home: home ? 1 : 0, chars }; b[home ? 'home' : 'morning']++; save(b); return b.runs >= 2 && earn('second_helping'); }
export function badgeShelf() {
  const b = loadBadges(), all = Object.keys(BADGES), n = all.filter(k => b.got[k]).length;
  return h('div.hp-badges', h('p.hp-tip', `${n} of ${all.length} badges.` + (b.runs ? ` You have left the house ${b.runs === 1 ? 'once' : b.runs + ' times'}.` + (b.home ? '' : ' Somebody was still in there.') : ' Nobody has left the house yet.')),
    h('div.hp-keeps', ...all.sort((x, y) => (b.got[y] || 0) - (b.got[x] || 0)).map(k => h(b.got[k] ? 'div.got' : 'div.no', b.got[k] ? icon('seal') : null, h('b', BADGES[k][0]), BADGES[k][1]))));
}
