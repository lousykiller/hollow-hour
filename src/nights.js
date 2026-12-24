// The nights kept on this phone, so that Resume game can go on with one of them. Every phone in a party keeps its own copy, so any of them can open the house again.
const KEY = 'hh.night.', OLD = 'hh.save.v1', NOW = OLD + '-now', KEEP = 3, DAYS = 60;
const get = k => { try { const s = JSON.parse(localStorage.getItem(k)); return s?.state?.v === 1 && !s.state.lobby ? s : null; } catch { return null; } };
const drop = k => { try { localStorage.removeItem(k); } catch { /* private mode */ } };
const keys = () => { try { return Object.keys(localStorage).filter(k => k === OLD || k.startsWith(KEY)); } catch { return []; } };
/** One game keeps its name on every phone and every time it is resumed. */
export const nightId = state => String(state.night ?? state.seed);

/** @param s {room, solo, char, pid, build, state}. A chapter opened for testing is kept only for a page that crashes. */
export function keepNight(s) {
  const k = s.state.settings.chapter ? NOW : KEY + nightId(s.state), v = JSON.stringify({ at: Date.now(), ...s });
  try { localStorage.setItem(k, v); } catch { for (const n of all().filter(n => n.key !== k)) drop(n.key); try { localStorage.setItem(k, v); } catch { /* private mode */ } } // full: tonight matters more than older nights
}
const all = () => keys().map(key => ({ key, ...get(key) })).filter(s => s.state).sort((a, b) => b.at - a.at);

/** The nights that can be resumed, newest first: the ones that reached a night-light. Forgets the rest once they are old. */
export function loadNights() {
  const seen = new Set(), out = [];
  for (const s of all()) { const id = nightId(s.state), ok = s.state.cp && !s.state.settings?.chapter && Date.now() - s.at < DAYS * 864e5; if (!ok) { if (Date.now() - s.at > 864e5) drop(s.key); continue; } if (seen.has(id) || out.length >= KEEP) { drop(s.key); continue; } seen.add(id); out.push({ id, ...s }); }
  return out;
}
/** Where a page that died a moment ago was, in a real night or in a chapter opened for testing. */
export function loadCrash(ms = 5 * 60e3) { const s = [all()[0], get(NOW)].filter(s => s && Date.now() - s.at < ms).sort((a, b) => b.at - a.at); return s[0] ?? null; }
/** That night is over: they saw the morning. */
export function endNight(state) { for (const s of all()) if (nightId(s.state) === nightId(state)) drop(s.key); }
