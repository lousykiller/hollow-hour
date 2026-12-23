// The little flame that goes ahead of you: to the next door, the next stair, then the thing itself. Each phone works out its own way.
// It is always there in the first rooms, comes only now and then in act 2, and after that only when somebody is stuck or asks.
import { h, svg, setCls } from '../dom.js';
import { FLAME } from './ink.js';
import { CHASES } from '../../shared/foes.js';
import { NIGHTLIGHTS } from '../../shared/mapdata.js';
import { ANCHORS } from '../../shared/anchors.js';
import { guideOf } from '../../sim/features/plan.js';
const HIDES = Object.values(ANCHORS).filter(a => a.type === 'hide'), far = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) + Math.abs(p.y - (q.y ?? 0)) * 2.5;
export const ASK_S = 15, SEEK_S = 45;
/** Should the flame show now? age = seconds since the goal changed. */
export function wanted(g, age, asked, mark) { return g >= 3 || !!asked || !!mark || (g === 2 ? age < 12 || age > 40 : g === 1 ? age < 7 || age > 90 : false); }
/** Where this player should be heading, or null. mem keeps their place on a chase route: two points ahead at most, because a route may pass its own start. */
export function aim(s, me, asked, mem = {}) {
  const p = s.players[me], o = s.objective; if (!p || p.st !== 'ok' || !o || s.scene || s.boss) return null; const C = CHASES[s.chase?.id];
  if (C && s.chase.ph === 'run') { if (mem.id !== s.chase.id) { mem.id = s.chase.id; const D = C.route.map(r => far(p, ANCHORS[r])), m = Math.min(...D); mem.i = Math.min(D.findIndex(d => d < m + 3) + 1, C.route.length - 1); } for (let j = Math.min(mem.i + 1, C.route.length - 1); j >= mem.i; j--) if (far(p, ANCHORS[C.route[j]]) < 3) { mem.i = Math.min(j + 1, C.route.length - 1); break; } return ANCHORS[C.route[mem.i]]; }
  mem.id = null; const g = guideOf(s);
  if (o.id === 'hunted') { const taken = new Set(Object.values(s.players).map(q => q.hide)), lit = NIGHTLIGHTS.findIndex(n => n.id === s.cp); return g < 2 && (s.hunts || 0) > 3 ? null : [...NIGHTLIGHTS.filter((n, i) => i <= lit), ...HIDES.filter(a => !taken.has(a.id))].reduce((b, q) => (!b || far(p, q) < far(p, b) ? q : b), null); }
  const at = o.each ? ANCHORS[o.each[me]] : o.x === undefined ? null : o; if (!at) return null; const age = s.t - o.t;
  if (o.each || o.id.startsWith('lesson_')) return at; if (!wanted(g, age, asked, o.mark)) return null;
  if (o.find && p.room === o.room) return null;   // the right room. The rest is theirs to find
  if (o.find === 2 && !o.mark && age < SEEK_S) return null;   // searching is the puzzle: not even the room, for a while
  return at;
}
/** The next point on the way. path(a, b, doors, opts) comes from the shared world. */
export function step(path, s, p, at) {
  const w = path(p, at, s, { through: id => !s.doors[id]?.locked }) ?? path(p, at, s, { through: () => true }); if (!w?.length) return at; let d = 0, q = p;
  for (const n of w) { d += Math.hypot(n.x - q.x, n.z - q.z); q = n; if (n.door ? d > 1.3 : d > (Math.abs(n.y - p.y) > 0.3 ? 3.2 : 1.6)) return n; } return w.at(-1);
}

export function createLead(host, path) {
  const el = h('div.hh-lead', { 'aria-hidden': true, hidden: true }, h('i.pt'), svg(FLAME)); host.append(el); const mem = {}, w = { x: 0, y: 0, z: 0 }; let next = 0, to = null, askT = 0, on = false;
  const hide = () => { if (on) { on = false; el.hidden = true; } to = null; };
  return {
    ask() { askT = performance.now() + ASK_S * 1000; },
    update(view, busy) {
      const s = view.state, me = view.me, p = s.players[me], now = performance.now(), at = busy || !path || !view.project ? null : aim(s, me, now < askT, mem); if (!at || far(p, at) < 2.1) { hide(); return; }
      const key = at.x + '|' + at.z; if (now > next || to?.key !== key) { const n = step(path, s, p, at); if (!to || Math.hypot(n.x - w.x, n.z - w.z) > 9 || Math.abs(n.y - w.y) > 2) Object.assign(w, { x: n.x, y: n.y, z: n.z }); to = { x: n.x, y: n.y ?? p.y, z: n.z, key }; next = now + 450; }
      const k = 0.14; w.x += (to.x - w.x) * k; w.y += (to.y - w.y) * k; w.z += (to.z - w.z) * k; if (!on) { on = true; el.hidden = false; }
      const W = host.clientWidth, H = host.clientHeight, bob = view.reduceMotion ? 0 : Math.sin(now / 420) * 4, a = view.project(w.x, w.y + 1.35, w.z), L = W * 0.14, R = W * 0.86, T = H * (H > W ? 0.3 : 0.27), B = H * (H > W ? 0.6 : 0.62), seen = a && !a.behind && a.x > L && a.x < R && a.y > T - 20 && a.y < B + 20;
      let x, y, turn = 0; if (seen) { x = a.x; y = a.y + bob; } else { const yaw = view.input?.yaw ?? p.yaw, dx = w.x - p.x, dz = w.z - p.z, b = Math.atan2(dx * Math.cos(yaw) - dz * Math.sin(yaw), -dx * Math.sin(yaw) - dz * Math.cos(yaw)); x = W / 2 + Math.max(-1, Math.min(1, Math.sin(b) * 1.4)) * (R - L) / 2; y = Math.cos(b) > 0.3 ? (a && !a.behind ? Math.max(T, Math.min(B, a.y)) : H * 0.42) : H * 0.5; turn = Math.sin(b) >= 0 ? 90 : -90; }
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; setCls(el, 'off', !seen); if (el._r !== turn) { el._r = turn; el.style.setProperty('--r', turn + 'deg'); }
    },
  };
}
