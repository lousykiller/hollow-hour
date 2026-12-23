// Full screen. Android, iPad and computers can do it from a button. An iPhone cannot (only for videos), so there the way is
// Share, then Add to Home Screen: opened from its icon, the game has no browser bars at all.
const D = document, R = D.documentElement, cb = new Set();
const on = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
/** opened from its own icon: there are no bars to get rid of */
const app = () => !on() && (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches);
const able = () => !!((R.requestFullscreen && D.fullscreenEnabled) || (R.webkitRequestFullscreen && D.webkitFullscreenEnabled));
const enter = async () => { try { await (R.requestFullscreen ? R.requestFullscreen({ navigationUI: 'hide' }) : R.webkitRequestFullscreen()); return true; } catch { return false; } };
const leave = () => { try { (D.exitFullscreen || D.webkitExitFullscreen)?.call(D)?.catch?.(() => {}); } catch { /* already out */ } };
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(e, () => { for (const f of [...cb]) if (f(on()) === false) cb.delete(f); });
/** toggle(how): how() shows the steps when a button is not enough */
export const full = { get on() { return on(); }, get app() { return app(); }, able, leave, async toggle(how) { if (on()) return leave(); if (!able() || !await enter()) how(); }, watch(f) { cb.add(f); f(on()); } };
