// The jars in the workshop. One for everybody the house has kept, and the newest have the players' names on. Each beats with its player's heart: the more scared lately, the faster.
import { P, key, panel, nearP, dist, cool, danger, sayLater } from './lib.js';
const EVERY = 0.5, CALM_S = 100, NEAR = 4;
// The ones who came before. Each left something in the house (props lv_<name>), and the name on the jar says whose it was.
export const KIDS = { edith: 1931, tom: 1938, wilf: 1944, rosa: 1952, alan: 1959, june: 1967, dev: 1974, mina: 1998, cal: 2009 };
export const jars = {
  id: 'jars',
  init(api) { api.state.puz.jars = { fear: {}, naps: {}, shook: {}, names: [], all: 0, seen: 0, t: 0 }; },   // fear 0 to 1, shook = when that jar last rattled
  prompts(api, pid, out) { P(api, pid, out, 'jars', 'look', 'ws_jars', 'Look at the jars', { icon: 'heart' }); },
  use(api, pid, pr) { if (key('jars', pr) !== 'look') return; const z = api.state.puz.jars; if (!z.seen) { z.seen = 1; api.say('case_jars'); } panel(api, pid, 'jars'); },
  puz(api, pid, a) { // {tap: pid | 'gerald' | 'kid:<name>'}
    const z = api.state.puz.jars, q = api.anchors.ws_jars, S = api.state; if (!nearP(api, pid, 'ws_jars', NEAR) || typeof a?.tap !== 'string') return;
    if (a.tap === 'gerald') { api.sfx('knock', q.x, q.y + 1.2, q.z); if (cool(api, 'jar_g', 6)) api.say(S.flags.gerald_found ? 'g_jar_gerald_2' : 'g_jar_gerald', { to: pid }); return; }
    const kid = a.tap.startsWith('kid:') ? a.tap.slice(4) : null;
    if (kid !== null) {
      if (!Object.hasOwn(KIDS, kid)) return; api.sfx('glass_tap', q.x, q.y + 1.4, q.z); if (cool(api, 'jar_' + kid + pid, 3)) api.say('g_jar_' + kid, { to: pid });
      if (!z.names.includes(kid)) { z.names.push(kid); if (z.names.length === Object.keys(KIDS).length) { z.all = api.t; sayLater(api, [4, 'g_jar_all']); api.sfx('jar_rattle', q.x, q.y + 1.4, q.z); api.badge('roll_call'); } } return;   // somebody read every name
    }
    const p = Object.hasOwn(S.players, a.tap) && S.players[a.tap]; if (!p || p.st !== 'ok' || !cool(api, 'hic_' + a.tap, 3)) return;
    z.shook[a.tap] = api.t; api.sfx('glass_tap', q.x, q.y + 1.2, q.z); api.sfx('hiccup', p.x, p.y + 1.4, p.z); api.emit({ t: 'fx', k: 'hiccup', pid: a.tap });
    if (a.tap !== pid) { api.stat(pid, 'pokes', 1); if (!p.carry && !S.chase && !S.boss && danger(api, p, 10) >= 10) api.emit({ t: 'knock', to: a.tap, vx: 0, vy: 2.6, vz: 0, stun: 0, k: 'hiccup' }); if (cool(api, 'hic_line', 12)) api.say('g_hiccup', { vars: { name: p.name || p.char } }); }
  },
  emote(api, pid, k) { if (k === 'scream') { const z = api.state.puz.jars; z.fear[pid] = Math.min(1, (z.fear[pid] ?? 0) + 0.3); if (nearP(api, pid, 'ws_jars', NEAR)) jars.rattle(api, pid); } },
  rattle(api, pid) { const z = api.state.puz.jars, q = api.anchors.ws_jars; if (!cool(api, 'rattle_' + pid, 1.2)) return; z.shook[pid] = api.t; api.sfx('jar_rattle', q.x, q.y + 1.2, q.z); },
  step(api) {
    const S = api.state, z = S.puz.jars, q = api.anchors.ws_jars; let by = null, bd = 9;
    if (S.act === 6) for (const [pid, p] of Object.entries(S.players)) if (p.st === 'ok') { const d = dist(p, q); if (d < bd) { bd = d; by = pid; } if (d < NEAR && p.anim === 'jump') jars.rattle(api, pid); }
    if (by && !S.chase && !S.scene && cool(api, 'jar_beat', 1.5 - (z.fear[by] ?? 0))) api.sfx('heartbeat', q.x, q.y + 1.2, q.z, { vol: 0.6 });   // you hear yours before you see it
    if (api.t - z.t < EVERY) return; z.t = api.t;
    for (const [pid, p] of Object.entries(S.players)) {
      let f = z.fear[pid] ?? 0; const n = p.stats.naps; if (n > (z.naps[pid] ?? 0)) f += 0.45; z.naps[pid] = n;
      const d = p.st === 'ok' ? danger(api, p, 14) : 14; f += S.chase || S.boss ? 0.012 : 0; if (d < 14) f += (14 - d) * 0.003; f -= EVERY / CALM_S; z.fear[pid] = Math.round(Math.min(1, Math.max(0, f)) * 1000) / 1000;
    }
    if (z.seen && z.seen < 2 && by && !S.scene) { const ids = api.present(); if (ids.length > 1) { z.seen = 2; const top = ids.reduce((a, b) => ((z.fear[b] ?? 0) > (z.fear[a] ?? 0) ? b : a)), t = S.players[top]; api.say('g_jars_most', { vars: { name: t.name || t.char } }); jars.rattle(api, top); } }
  },
};
