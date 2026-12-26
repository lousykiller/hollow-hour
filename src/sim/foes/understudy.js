// THE UNDERSTUDY. When somebody wanders off, a clockwork copy of them may be standing with the others. (docs/STORY.md, "The Understudy")
// It hangs from threads, carries no torch, makes no footsteps, and says only what that player has already said tonight.
// Only friends who cannot see the real one see it: foe.only = [pids]. Friends notice, or the real one comes back, and it is drawn up into the dark.
// Rare: at most three a night, act 3 on, never at a puzzle gate, in a fight, a chase, a release, the Den or by the grave.
import { list, upright, dist, spawn, drop, setMode, stepTo, turn, yawTo, roomOf, clear, wrap, size, go, near, relief } from './util.js';
import { habit, startled } from './habits.js'; import { freed } from '../../shared/wings.js';

const KIDS = ['milo', 'sage', 'dex', 'ivy'];
export const US = { alone: 2, gate: 9, max: 3, first: 70, gap: 260, apart: 12, after: 7, life: 45, touch: 1.15, stare: 2.6, stareR: 4.2 };
const NOT = new Set(['yard', 'odette', 'workshop', 'tower', 'maze', 'glasshouse', 'den']), QUIET = /boss|chase|rest|carry|give|film|fold|night|letgo|grave|nettle|hunt/;
const act = s => +(/^a(\d)/.exec(s.step || '')?.[1] ?? -1);
/** can q see the spot, right now: in front of them and nothing in between */
const seen = (api, q, o, half = 1.0) => Math.abs(o.y - q.y) < 3 && (dist(q, o) < 1.5 || Math.abs(wrap(yawTo(q, o) - q.yaw)) < half) && clear(api, q, o, 1.5, 1.2);
const calm = s => act(s) >= 3 && act(s) <= 6 && !s.scene && !s.boss && !s.arm && !s.chase && !relief(s) && !QUIET.test(s.step || '') && !(s.foes.hush?.vis && s.foes.hush.tgt);

// Everything a player says tonight may be used again.
function listen(api) {
  if (api._us) return; api._us = 1; const say = api.say, emit = api.emit;
  api.say = (id, o = {}) => { const p = o.who && api.state.players[o.who]; if (p && !o.us) { const h = habit(api.state, o.who); (h.said ||= []).push(id); if (h.said.length > 6) h.said.shift(); } return say(id, o); };
  api.emit = e => { if (e.t === 'chat' && e.pid && !e.us) { const h = habit(api.state, e.pid); (h.words ||= []).push(e.k); if (h.words.length > 5) h.words.shift(); } return emit(e); };
}
function spot(api, lost, W) { // near the group, in their room, where nobody is looking
  const s = api.state, a = W[0], room = roomOf(api, a); if (!room || NOT.has(room) || freed(s, room)) return null;
  for (let i = 0; i < 14; i++) { const t = a.yaw + Math.PI + (api.rng() - 0.5) * 2.4, r = 3 + api.rng() * 3, o = { x: a.x - Math.sin(t) * r, y: a.y, z: a.z - Math.cos(t) * r }; if (roomOf(api, o) !== room) continue; const g = api.world.groundAt(o.x, o.y + 0.6, o.z); if (!Number.isFinite(g) || Math.abs(g - a.y) > 0.2) continue; o.y = g;
    if (!clear(api, a, o, 0.4, 0.4) || upright(s).some(q => seen(api, q, o, 1.15))) continue; const w = api.world.path(o, a, s, {}); if (!w || !w.length) continue; return o; }
  return null;
}
export function hoist(api, f, why) { if (f.mode === 'hoist') return; setMode(f, 'hoist'); f.why = why; for (const pid of f.only) { api.emit({ t: 'scare', k: 'understudy_up', to: pid, x: f.x, y: f.y, z: f.z }); startled(api.state, pid); } api.sfx('strings_up', f.x, f.y + 1.5, f.z); }

export default {
  id: 'understudy',
  init(api) { api.state.under = { n: 0, cd: US.first, apart: {} }; },
  step(api, dt) {
    listen(api); const s = api.state, U = s.under ||= { n: 0, cd: US.first, apart: {} }, f = s.foes.understudy;
    if (f) return this.play(api, f, U, dt);
    if (act(s) < 3) return; if (U.cd > 0) { U.cd -= dt; return; } if (U.n >= (size(s) < 2 ? US.alone : US.max) || !calm(s)) return;
    // Playing alone: you watched that gate close on your friends. One of them is standing behind you, and has one thing to say.
    if (size(s) < 2) { const p = upright(s)[0]; if (!p || p.st !== 'ok') return; const o = spot(api, p, [p]); if (!o) { U.cd = 1.5; return; } const L = KIDS.filter(k => k !== p.char && k !== U.last), who = U.last = L[Math.floor(api.rng() * L.length)];
      spawn(s, 'understudy', 'understudy', o, 'stand', { who, char: who, only: [p.pid], yaw: yawTo(o, p), _say: 2.2, _t: 0, _lure: 0 }); U.n++; U.cd = US.gap; return; }
    const ps = list(s).filter(p => p.st === 'ok');
    for (const p of ps) { const W = ps.filter(q => q !== p), far = W.length && W.every(q => dist(p, q) > US.apart || Math.abs(p.y - q.y) > 3) && W.every(q => roomOf(api, q) !== roomOf(api, p)); U.apart[p.pid] = far ? (U.apart[p.pid] || 0) + dt : 0; if (U.apart[p.pid] < US.after) continue;
      const group = W.filter(q => near(q, W[0], 9)), o = spot(api, p, group); if (!o) { U.apart[p.pid] = US.after - 1.5; continue; }
      spawn(s, 'understudy', 'understudy', o, 'stand', { who: p.pid, only: group.map(q => q.pid), yaw: yawTo(o, group[0]), _say: 5 + api.rng() * 3, _t: 0, _lure: s.foes.hush?.vis && s.foes.hush._roam && api.rng() < 0.5 ? 1 : 0 }); U.n++; U.cd = US.gap; U.apart = {}; return; }
  },
  play(api, f, U, dt) {
    const s = api.state, real = s.players[f.who]; f._t += dt; if (f.mode === 'hoist') { if (f.modeT > 1.5) { drop(s, 'understudy'); if (f.char && !U.gate && f.why !== 'end') { U.gate = 1; api.say('us_outside', { who: f.only[0] }); } } return; }
    const W = f.only.map(pid => s.players[pid]).filter(q => q && q.st === 'ok'); if (!W.length || !f.char && (!real || real.st === 'away')) { drop(s, 'understudy'); return; }
    // the real one is back, or something bigger is happening
    if (!calm(s) || real && real.st !== 'ok') { if (W.some(q => seen(api, q, f))) hoist(api, f, 'end'); else drop(s, 'understudy'); return; }
    if (real && W.some(q => near(q, real, 9) && clear(api, q, real, 1.5, 1.2)) || real && near(real, f, 7)) return hoist(api, f, 'back');
    for (const q of W) { const d = dist(q, f); if (Math.abs(q.y - f.y) > 2) continue; if (d < US.touch) return hoist(api, f, 'touch'); // somebody looks closely, with a light
      if (q.torch && d < US.stareR && Math.abs(wrap(yawTo(q, f) - q.yaw)) < 0.3 && clear(api, q, f, 1.5, 1.2)) f._st = (f._st || 0) + dt; }
    if (f._st > US.stare * (f.char ? 1.8 : 1)) return hoist(api, f, 'light');
    const a = W.reduce((x, q) => dist(q, f) < dist(x, f) ? q : x), watched = W.some(q => seen(api, q, f, 0.7)); if (f._t > US.life && !watched) { drop(s, 'understudy'); return; }
    // it stands with you; when you walk on it follows; when nobody looks it is simply nearer
    const d = dist(a, f), hush = s.foes.hush; let to = d > 3.6 ? a : null, speed = watched ? 1.9 : 2.8; if (f._lure && f._t > 9 && hush?.vis && dist(hush, f) > 4) { to = hush; speed = 1.5; f.beckon = 1; }
    if (to && go(api, f, to, speed, dt) === 'go') setMode(f, 'walk'); else { setMode(f, f.beckon ? 'beckon' : 'stand'); if (!f.beckon || (Math.floor(f._t / 3) & 1)) turn(f, yawTo(f, a), 1.6, dt); }
    if (f.char) { if ((f._say -= dt) <= 0) { f._say = US.gate + api.rng() * 3; api.emit({ t: 'say', id: 'in_gate', who: f.who, char: f.char, to: a.pid, us: 1, x: f.x, y: f.y, z: f.z, r: 0 }); } if (!U.gate && f._t > 5.2 && seen(api, a, f, 0.7) && api.quiet()) { U.gate = 1; api.say('us_outside', { who: a.pid, to: a.pid }); } }
    else if ((f._say -= dt) <= 0) { f._say = 7 + api.rng() * 6; const h = habit(s, f.who), all = [...(h.words || []).map(k => ['w', k]), ...(h.said || []).map(k => ['s', k])], q = all[Math.floor(api.rng() * all.length)];
      for (const pid of f.only) if (q) q[0] === 'w' ? api.emit({ t: 'chat', pid: f.who, k: q[1], to: pid, us: 1, x: f.x, y: f.y, z: f.z }) : api.emit({ t: 'say', id: q[1], who: f.who, to: pid, us: 1, x: f.x, y: f.y, z: f.z, r: 0 }); }
    if (f._t > 14 && !U.told) { U.told = 1; for (const pid of f.only) api.say('us_voice_count', { who: 'voice', to: pid }); } else if (f._t > 14 && U.n > 1 && !U.toys) { U.toys = 1; for (const pid of f.only) api.say('us_voice_toys', { who: 'voice', to: pid }); }
  },
  event(api, ev) { if (ev.t === 'wipe') drop(api.state, 'understudy'); },
};
