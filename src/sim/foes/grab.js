// THE GRAB (Rama's rule for every chase). It has you from behind, by both shoulders, and you tap to get out.
//   The first one in a chase: tap, and you tear free. It reels for two seconds, and then it comes on.
//   The second: nobody gets out of that alone. Tapping only buys time. A friend has to knock it off you: by hand, or with something thrown.
//   Too late: you go down where you stand, it turns on whoever is closest, and a friend can get you up (players.js, 'core:wake'). Everybody down: back to the night-light.
//   Alone the second grab is a catch, and a quick one: nobody can come.
// state.players[pid].grab = { by, n, t, slip 0..1 (how far out of its hands), eff 0..1 (how hard they tap), left 0..1 (what the second one still gives them) }, st 'grabbed'.
// The foe: mode 'hold' while it has somebody (tgt), then 'reel'. Counted per chase and player in state.chase.grabs. It is over when the chase is.
import { GRAB } from '../../shared/foes.js';
import { list, awake, dist, near, clamp, setMode, turn, yawTo, knock, taken, clear } from './util.js';

const foeOf = (s, p) => s.foes[p.grab?.by];
const friends = (s, p) => awake(s).filter(q => q !== p && !s.chase?.out?.[q.pid] && !(q._afk > GRAB.afk));
/** Who shouts what, and when: C.shout = [{ t, id, who }]. A shout that has lost its moment is not made. */
const shout = (api, after, id, who, ok) => { const s = api.state; (s.chase ? s.chase.shout ||= [] : []).push({ t: api.t + after, id, who, ok }); };
function shouts(api) { const C = api.state.chase, L = C?.shout; if (!L?.length) return; C.shout = L.filter(q => { if (q.t > api.t) return true; const p = api.state.players[q.who]; if (p && (!q.ok || p.st === q.ok) && !(q.ok === 'asleep' && p.upBy)) api.say(q.id, { who: q.who, now: 1 }); return false; }); }
/** It has caught up with somebody. True if that is a grab, false if it is a catch like any other. */
export function grab(api, f, p, kind) {
  const s = api.state, C = s.chase; if (!C || !f || s.boss || !GRAB.who.includes(kind) || p.st !== 'ok') return false; const N = C.grabs ||= {}, n = N[p.pid] = (N[p.pid] || 0) + 1, by = Object.keys(s.foes).find(k => s.foes[k] === f);
  const face = dist(f, p) > 0.05 ? yawTo(f, p) : p.face ?? p.yaw; // whichever way you were looking, it is behind you now
  p.carry = null; api.setSt(p.pid, 'grabbed', { grab: { by, n, t: 0, slip: 0, eff: 0, left: 1, alone: friends(s, p).length ? 0 : 1 } }); p.face = p.yaw = Math.round(face * 100) / 100;
  f._rch = null; f._path = null; f.tgt = p.pid; f.ear = null; setMode(f, 'hold'); f._gx = f.x; f._gz = f.z; C.grabbed = (C.grabbed || 0) + 1;
  api.emit({ t: 'grab', pid: p.pid, foe: by, n, x: p.x, y: p.y, z: p.z, yaw: p.face }); api.sfx(kind === 'suet' ? 'suet_grunt' : 'hush_spot', p.x, p.y + 1.4, p.z); api.stat(p.pid, 'grabs', 1);
  const pals = friends(s, p), pal = pals.sort((a, b) => dist(a, p) - dist(b, p))[0]; if (n === 1 || pal) shout(api, 0.35, (n === 1 ? 'grab_held_' : 'grab_stuck_') + p.char, p.pid, 'grabbed'); if (n > 1 && pal) shout(api, 1.7, 'grab_got_' + p.char, pal.pid, 'ok'); return true;
}
/** Out of its hands. by: the friend who did it. */
function free(api, p, f, by, sec) {
  const s = api.state; api.setSt(p.pid, 'ok', { grab: null, safe: api.t + sec + 0.8, freeT: api.t }); if (by) api.stat(by, 'saves', 1); else api.stat(p.pid, 'loose', 1);
  if (f) { knock(api, p, f, 4.6, 1.2, 0.18); reel(api, f, sec); f._bx = Math.sin(f.yaw); f._bz = Math.cos(f.yaw); } api.emit({ t: 'free', pid: p.pid, by: by || null, x: p.x, y: p.y, z: p.z }); if (s.chase) s.chase.shout = null; shout(api, 0.3, 'grab_free_' + p.char, p.pid, 'ok'); if (by) s.flags[(f?.kind || 'hush') + '_struck'] = 1; // the cutscenes ask: has anybody ever hit her for a friend
}
/** It has lost its hold: back a step, bent over its own hands. The chase waits for it, and so does a hunt. */
export function reel(api, f, sec) { const s = api.state; f._reel = f.rl = sec; f._rch = null; f._path = null; f._rcd = 0.5; f._bx = f._bz = 0; setMode(f, 'reel'); f.modeT = 0; if (s.chase) s.chase.paused = Math.max(s.chase.paused || 0, sec); api.sfx(f.kind === 'suet' ? 'suet_grunt' : 'hush_flinch', f.x, f.y + 2, f.z); }
export const holding = s => list(s).find(p => p.st === 'grabbed');

export default {
  id: 'grab',
  step(api, dt) {
    const s = api.state; shouts(api);
    // once a night, when the first chase with a grab in it is behind them, the host says what the rule was
    if (s.chase?.grabbed) s.flags.grab_due ||= 1; else if (s.flags.grab_due === 1 && !s.chase && !s.scene && !s.boss && api.quiet() && awake(s).length) { s.flags.grab_due = 2; if ((s.act || 0) < 5) api.say(list(s).filter(p => p.st !== 'away').length > 1 ? 'host_grab' : 'host_grab_alone'); }
    for (const p of list(s)) if (p.st === 'asleep' && s.chase) { if (p.upBy && !p._urged) { p._urged = 1; shout(api, 0.1, 'grab_up', p.upBy, 'ok'); } else if (!p.upBy) p._urged = 0; }
    for (const f of Object.values(s.foes)) if (f._reel > 0) { f._reel -= dt; const k = f.modeT < 0.4 ? 2.6 * (1 - f.modeT / 0.4) * dt : 0, q = { x: f.x + (f._bx || 0) * k, y: f.y, z: f.z + (f._bz || 0) * k }; if (k && clear(api, f, { ...q, x: q.x + (f._bx || 0) * 0.3, z: q.z + (f._bz || 0) * 0.3 }, 1, 1)) { f.x = q.x; f.z = q.z; } if (f._reel <= 0) { f._reel = 0; if (f.mode === 'reel') setMode(f, 'chase'); } else if (f.mode !== 'reel') setMode(f, 'reel'); } else if (f.mode === 'hold' && s.players[f.tgt]?.st !== 'grabbed') setMode(f, 'chase');
    for (const p of list(s)) {
      if (p.st === 'waking' && s.chase?.grabs) delete s.chase.grabs[p.pid]; // back at the night-light: a fresh start
      const g = p.grab; if (!g) continue; if (p.st !== 'grabbed') { p.grab = null; continue; } const f = foeOf(s, p); if (!f || !s.chase || s.scene) { api.setSt(p.pid, 'ok', { grab: null, safe: api.t + 2 }); continue; }
      const T = Math.min(2, g.taps || 0); g.taps = (g.taps || 0) - T; /* a slow phone or a bad line hands in its taps in bunches: none of them is lost */ g.t = +(g.t + dt).toFixed(3); g.rate = (g.rate || 0) + (T / dt - (g.rate || 0)) * Math.min(1, dt / 0.35); g.eff = Math.round(clamp(g.rate / GRAB.full, 0, 1) * 100) / 100;
      const w = { x: p.x + Math.sin(p.face) * GRAB.behind, z: p.z + Math.cos(p.face) * GRAB.behind }, k = Math.min(1, g.t / GRAB.land); { const gx = f._gx ?? w.x, gz = f._gz ?? w.z; f.x = gx + (w.x - gx) * k; f.z = gz + (w.z - gz) * k; } f.y = p.y; turn(f, p.face, 14, dt); if (f.mode !== 'hold') setMode(f, 'hold'); f.tgt = p.pid; f._tr = [];
      if (s.chase) { s.chase.gap = 0.5; s.chase.heat = 1; }
      if (g.n === 1) { g.slip = clamp(g.slip + T * GRAB.tap - GRAB.drain * dt, 0, 1); if (g.slip >= 1) { free(api, p, f, null, GRAB.stun); continue; } if (g.t < GRAB.first) continue; }
      else { g.alone = friends(s, p).length ? 0 : 1; g.left = clamp(g.left - dt / (g.alone ? GRAB.alone : GRAB.second[0] + (GRAB.second[1] - GRAB.second[0]) * g.eff), 0, 1); g.slip = Math.round(0.36 * g.left * (0.35 + 0.65 * g.eff) * 100) / 100; if (g.left > 0) continue; }
      api.setSt(p.pid, 'ok', { grab: null }); p.safe = 0; taken(api, f, p, g.by === 'suet' ? 'suet' : f.kind); if (s.chase) { s.chase.close = p.pid; if (friends(s, p).length) shout(api, 1.5, 'grab_down', p.pid, 'asleep'); } // and now whoever is closest
    }
  },
  prompts(api, pid, out) {
    const s = api.state, me = s.players[pid]; if (!me || me.st !== 'ok') return; const p = holding(s); if (!p || p.pid === pid) return; const f = foeOf(s, p); if (f) out.push({ id: 'grab:knock', x: f.x, y: f.y + 1.3, z: f.z, r: GRAB.reach, label: f.kind === 'suet' ? 'Knock him off' : 'Knock her off', icon: 'hit', hold: 0, pri: 9 });
  },
  use(api, pid, id) { if (id !== 'grab:knock') return; const s = api.state, p = holding(s), f = p && foeOf(s, p), me = s.players[pid]; if (!f || !near(me, f, GRAB.reach + 0.8)) return; api.emit({ t: 'hit', k: 'shove', pid, x: f.x, y: f.y, z: f.z }); free(api, p, f, pid, GRAB.stun * (me.char === 'dex' ? 1.5 : 1)); },
  /** One tap on the button, or anywhere else on the glass. */
  mash(api, pid) { const g = api.state.players[pid]?.grab; if (g && api.state.players[pid].st === 'grabbed' && (g.taps || 0) < 8) g.taps = (g.taps || 0) + 1; },
  /** Something thrown has touched a foe (features/powers.js). True if it noticed. */
  struck(api, id, { pid, k = 'light' } = {}) {
    const s = api.state, f = s.foes[id], heavy = k === 'heavy'; if (!f || !GRAB.who.includes(f.kind) || f.vis === 0 || s.boss) return false; const p = holding(s);
    if (p && foeOf(s, p) === f) { if (p.pid === pid) return false; free(api, p, f, pid, GRAB.thrown[heavy ? 1 : 0]); return true; }
    if (s.chase && (s.chase.ph === 'run' || /^h\d/.test(s.chase.id)) && f.mode !== 'grab') { if (f._hitCd > api.t && !heavy) return false; f._hitCd = api.t + GRAB.hitCd; reel(api, f, heavy ? 2 : 0.9); return true; }
    if (!s.chase && f._roam && f.vis && !f._bye && pid && s.players[pid]) { const q = s.players[pid]; f._go = { x: q.x, y: q.y, z: q.z, why: 'noise' }; f._srch = Math.max(f._srch || 0, 6); f._ear = 1.1; setMode(f, 'listen'); api.sfx('hush_hear', f.x, f.y + 2, f.z); return true; }
    return false;
  },
};
