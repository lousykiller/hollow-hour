// Did this page die on this phone last time? Phones with little memory close a heavy page without a word, reload it, and close it again.
// So a mark is kept while the house is being built or played, and taken away when the page ends the normal way. A mark still there
// at the start means a crash, and this phone gets a lighter house: 1 = small surface pictures, which hardly shows, 2 = also a little less sharp, 3 = simple light and people too: plain to see, so only for the third crash in a row.
// It does not stay that way: a good long visit takes one step back, and a new version starts at step 1 at most, or afresh when the last crash is three days old.
// (With several versions a day, a phone that had just crashed kept getting the heavy house back.) It used to last two weeks, with a blocky picture.
const K = 'hh.guard', read = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } }, write = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch { /* private mode */ } };

// A phone that closes a page by force opens it again by itself, in the same tab. A page that was simply shut (an app with its own small browser does not always say so)
// comes back later, in a new tab: that is no crash and must not cost any picture. While the house is still being built, any sudden end counts.
const T = 'hh.tab', sameTab = () => { try { return !!sessionStorage.getItem(T); } catch { return false; } }, stay = () => { try { sessionStorage.setItem(T, '1'); } catch { /* private mode */ } };

/** Old iPhones stop at iOS 16 or older, or have the small screen of an iPhone 8. */
export function small({ ua = navigator.userAgent, w = screen.width, h = screen.height, cores = navigator.hardwareConcurrency || 4, memory = navigator.deviceMemory || 4 } = {}) {
  const ios = /iPhone|iPod/.test(ua) && ua.match(/OS (\d+)_/); return ios ? +ios[1] <= 16 || Math.max(w, h) <= 667 : memory <= 2 || cores <= 2;
}
export function createGuard(now = () => Date.now(), build = '') {
  const start = now(), was = read(), past = was.build === build ? was.light || 0 : now() - (was.at || 0) < 3 * 864e5 ? Math.min(1, was.light || 0) : 0, left = !!was.open && now() - was.open < 6 * 60e3, crashed = left && (sameTab() || now() - was.open < 12e3 || /^(building|pictures|first drawing)/.test(was.doing || '')); let on = false, doing = '', told = 0, lostAt = 0; const trail = [];
  const n = !crashed ? 0 : now() - (was.at || 0) < 10 * 60e3 ? (was.n || 0) + 1 : 1; // crashes in a row
  const died = [...(was.died || []), ...(crashed ? [`${new Date(was.open).toISOString().slice(5, 16)} ${was.doing || '?'}, light ${was.light || 0}, version ${was.build || '?'}`] : [])].slice(-4); // what the page was doing each time it died here, for the phone report
  // holds: set by main.js, what the page is keeping at that moment in a few words, to see on a real phone whether something piles up
  const g = { holds: null, left, crashed, n, died, build, now: () => `${doing}, ${Math.round((now() - start) / 6e3) / 10} min in`, light: Math.min(3, Math.max(small() ? 1 : 0, now() - (was.at || 0) < 14 * 864e5 ? past : 0) + (crashed ? 1 : 0)),
    /** on while the page does something heavy */
    busy(v) { on = v; mark(); },
    /** what the page is doing now, in a word or two: kept, so that after a crash we know where it died */
    say(what) { if (what === doing) return; doing = what; if (on) mark(); },
    /** something just happened (a sound, a line, a scare): the last six are kept too, because the room alone did not tell us why a phone gave up */
    note(what) { trail.push([now(), what]); if (trail.length > 6) trail.shift(); if (on && now() - told > 1000) mark(); },
    /** the picture was lost: the graphics side ran out */
    lost() { g.light = Math.min(3, g.light + 1); lostAt = now(); died.push(`${new Date(lostAt).toISOString().slice(5, 16)} ${doing}, ${Math.round((lostAt - start) / 6e3) / 10} min in${last()}, picture lost, light ${g.light - 1}, version ${build || '?'}`); if (died.length > 4) died.shift(); on = false; mark(); } };
  const well = () => now() - start > 15 * 60e3 ? 1 : 0; // fifteen minutes without a crash
  const keep = () => ({ build, light: crashed || past || lostAt ? Math.max(0, g.light - (lostAt ? 0 : well())) : 0, at: lostAt || (crashed ? start : was.at || 0), n: n || was.n || 0, died });
  const last = () => trail.length ? ` (${trail.map(([t, k]) => `${k} ${Math.round((now() - t) / 1000)}s`).join(', ')})` : '';
  const holds = () => { const h = g.holds?.(); return h ? `, ${h}` : ''; };
  const mark = () => { told = now(); write(on && document.visibilityState !== 'hidden' ? { ...keep(), open: now(), doing: `${doing}, ${Math.round((now() - start) / 6e3) / 10} min in${last()}${holds()}` } : keep()); };
  mark(); stay(); setInterval(() => { if (on) mark(); }, 5000);
  document.addEventListener('visibilitychange', mark); addEventListener('pagehide', () => { on = false; mark(); });
  return g;
}
