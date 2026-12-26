// Quiet authored scares between set pieces. Each fires once, never two within 50 s, never during a chase, fight or scene.
// Personal ones (to = pid) are seen by one player only, so they shout and nobody believes them.
import { ROOMS } from '../../shared/mapdata.js';
import { upright as up, dist, near, spawn, drop, setMode, sees, roomOf, clear, size, scare, version, later, yawTo, relief } from './util.js';
import { startled } from './habits.js';
import { SCRIPT } from '../../shared/script.js';
import { filmAt } from '../../shared/film.js';
import { freed } from '../../shared/wings.js'; // no scare finds anybody in a room that has been won back
const upright = s => up(s).filter(p => !freed(s, p.room));
const act = s => +(/^a(\d)/.exec(s.step || '')?.[1] ?? -1);
const alone = (s, p) => upright(s).every(q => q.pid === p.pid || dist(q, p) > 7 || Math.abs(q.y - p.y) > 2);
// The panes as they are built (WIN in render/world/mansion.js), pulled in to the glass.
const WIN = [[-15.8, 1.6, 15.8, 'parlor'], [-10.4, 1.6, 15.8, 'parlor'], [-18.8, 1.6, 7, 'parlor'], [-18.8, 1.6, 13, 'parlor'], [-18.8, 1.6, -5.3, 'dining'], [-18.8, 1.6, 1.3, 'dining'], [-12.2, 1.9, -19.8, 'kitchen']];
// Shut doors with the cold behind them: id, x, z, which way they face the players, the room to stand in.
const COLD = [['d_kitchen', -14, -8, 180, 'dining'], ['d_cstair', -19, -19, 270, 'kitchen'], ['d_nursery', -11, 9, 270, 'westhall']];
function closet(api) { const s = api.state, L = ['fo_hide', 'fo_hide_3'].filter(id => api.anchors[id]); if (version(s, 'coats_fall')) L.reverse(); return L.find(id => !s.dir.used?.[id]) || L[0]; }
const LIST = [
  // Once she has gone and they are breathing again: something shifts in a closet nobody hid in. Whoever goes to look gets an armful of small coats. If nobody does, it does not wait.
  { k: 'coats', urgent: 1, when: s => s.flags.lesson_hide && !s.lesson && !s.visit && (s.step === 'a1_plan' && s.stepT > 14 || s.step === 'a1_cards' && s.stepT > 4), go(api, s) {
    const D = s.dir, C = D.coats ||= { t: api.t, n: 0, at: closet(api) }, a = api.anchors[C.at], T = api.t - C.t, ps = upright(s).filter(p => p.room === 'foyer' && p.y < 1 && !p.hold); if (!a) return false;
    const r = a.ry * Math.PI / 180, o = { x: a.x - Math.sin(r) * 1.1, y: 0, z: a.z - Math.cos(r) * 1.1 }, e = { x: a.x, y: a.y, z: a.z, ry: a.ry }; if (T > 2 + C.n * 6 && C.n < 5) { C.n++; api.sfx(C.n % 2 ? 'rattle' : 'knock', a.x, 1, a.z); }
    const p = ps.filter(p => dist(p, o) < (T > 14 ? 2.6 : 1.5) && (T > 14 || sees(api, p, dist(p, o) < 0.7 ? e : o, 1, 7) || Math.abs(yawTo(p, e) - p.yaw) < 0.8)).sort((x, y) => dist(x, a) - dist(y, a))[0]; if (Object.values(s.players).some(q => q.hide === C.at) || !p && (T < 28 || !ps.length || !api.quiet() && T < 45)) return false;
    api.sfx('door_slam', a.x, 1, a.z); api.shake(0.3); s.flags.coats_out = 1; if (SCRIPT.first_coats) later(api, 3, 'first_coats'); if (!p) return { k: 'coats_pile', sfx: 'scare_sting', lead: 0, ...e }; // nobody came. It bursts anyway
    api.emit({ t: 'scare', k: 'coats_pile', soft: 1, ...e }); return { k: 'coats_fall', to: p.pid, lead: 0, ...e }; } },
  { k: 'chairs', when: s => s.step === 'a1_cards' && s.flags.card_first, go(api, s) { const t = api.anchors.di_table, o = { x: t.x, y: t.y, z: t.z }; if (!upright(s).some(p => near(p, t, 9)) || upright(s).some(p => sees(api, p, o, 0.9, 14))) return false; s.flags.chairs_out = 1; return { k: 'chairs', ...o }; } },
  { k: 'balcony', urgent: 1, when: s => s.step === 'a1_door' && !s.foes.hush, go(api, s) { const p = upright(s).find(q => q.room === 'foyer' && q.y < 1); if (!p) return false; const a = api.anchors.fo_hush_a, b = api.anchors.fo_hush_b; const v = version(s, 'hush_balcony');
    // 0: she walks across. 1: she is already there, looking down, counting; the lights blink and she is not. 2: she comes the other way, stops, sees you, and is gone in a rush.
    if (v === 1) spawn(s, 'hush', 'hush', { ...a, x: p.x > 0 ? 1.6 : -1.6 }, 'still', { _stand: 3.6 }); else spawn(s, 'hush', 'hush', v ? b : a, 'glide', { _cross: v ? { x: a.x, z: a.z, stop: 1 } : { x: b.x, z: b.z } });
    const f = s.foes.hush; if (v === 1) f.yaw = Math.atan2(f.x - p.x, f.z - p.z); api.music('silence'); return { k: 'hush_balcony', v, x: f.x, y: f.y, z: f.z }; } },
  { k: 'window', when: s => act(s) >= 1 && act(s) <= 2, go(api, s) { for (const p of upright(s)) for (const [x, y, z, room] of WIN) if (p.room === room && Math.hypot(p.x - x, p.z - z) < 2.4 && alone(s, p) && sees(api, p, { x, y: p.y, z }, 0.7, 4)) return { k: 'window_face', to: p.pid, x, y, z }; return false; } },
  { k: 'cold', when: s => act(s) >= 1 && act(s) <= 3 && !s.foes.suet && !s.foes.nettle && s.step !== 'a1_door', go(api, s) { for (const [id, x, z, ry, room] of COLD) { const d = s.doors[id]; if (!d || d.open) continue; const a = ry * Math.PI / 180, o = { x: x - Math.sin(a) * 0.4, y: room === 'westhall' ? 5 : 0, z: z - Math.cos(a) * 0.4 }, p = upright(s).find(q => q.room === room && near(q, o, 4.2) && !near(q, o, 1.2) && sees(api, q, o, 0.6, 4.4)); if (p) return { k: 'cold_door', x, y: o.y, z, ry }; } return false; } },
  // Alone, and standing still, with nobody hunting. It is only her, counting heads.
  { k: 'shoulder', when: s => act(s) >= 1 && act(s) <= 3 && !s.foes.hush, go(api, s) { const S = s.dir.still ||= {}; for (const p of upright(s)) { const q = S[p.pid], g = Math.round(p.x * 4) + ',' + Math.round(p.z * 4); if (!q || q.g !== g) { S[p.pid] = { g, t: api.t }; continue; } if (api.t - q.t > 6 && alone(s, p) && !p.hold && p.room !== 'van') return { k: 'hand_shoulder', to: p.pid, x: p.x, y: p.y, z: p.z }; } return false; } },
  { k: 'mirror', when: s => act(s) === 5, go(api, s) { const a = api.anchors.od_vanity, p = upright(s).find(q => near(q, a, 1.8) && (size(s) === 1 || alone(s, q))); return p && { k: 'mirror_late', to: p.pid, x: a.x, y: a.y + 1.4, z: a.z }; } },
  { k: 'portrait', when: s => act(s) === 5, go(api, s) { const a = api.anchors.ga_today, seen = s.dir.seen ||= {}; for (const p of upright(s)) { const n = near(p, a, 3), q = seen[p.pid] ||= { n: 0, in: 0 }; if (n && !q.in) { q.n++; q.in = 1; if (q.n >= 2) return { k: 'portrait_shut', to: p.pid, x: a.x, y: a.y + 1.5, z: a.z }; } else if (!n) q.in = 0; } return false; } },
  { k: 'waltz', urgent: 1, when: s => s.step === 'a5_latch', go(api, s) { const n = api.noises.find(q => q.r >= 9 && q.x > 11 && q.z < 0); if (!n) return false; if (s.boss) { s.boss.stop = 2; s.boss.stopped = 1; } return { k: 'waltz_stop', x: n.x, y: n.y, z: n.z }; } },
  // The film has been running a little while. She is in the beam, behind them, hands at her sides. Nobody is told.
  { k: 'beam', urgent: 1, when: s => s.step === 'a6_film' && s.puz.film?.run && s.puz.film.p > filmAt(0.22) && s.puz.film.p < filmAt(0.9), go(api, s) { const h = api.anchors.ws_hush; if (!s.foes.hush) spawn(s, 'hush', 'hush', { x: h.x, y: h.y, z: h.z + 1.2, ry: 0 }, 'still'); return { k: 'projector_shadow', x: h.x, y: h.y, z: h.z + 1.2 }; } },
  { k: 'behind', urgent: 1, when: s => s.step === 'a6_give' && s.stepT > 10 && !s.foes.hush, go(api, s) { const h = api.anchors.ws_hush; if (!s.foes.hush) spawn(s, 'hush', 'hush', { x: h.x, y: h.y, z: h.z + 1.2, ry: 0 }, 'still'); return { k: 'hush_behind', x: h.x, y: h.y, z: h.z }; } },
];
// Small personal things that can repeat, for whoever is alone.
const SOFT = ['steps_behind', 'whisper_name', 'breath_neck', 'knock_wall', 'shadow_pass'];
export default {
  id: 'scares',
  init(api) { api.state.dir = { last: -99, done: {}, soft: 25 + api.rng() * 45 }; },
  step(api, dt) {
    const s = api.state, D = s.dir ||= { last: -99, done: {}, soft: 40 }, h = s.foes.hush;
    if (h && h._stand) { const was = h._stand; h._stand -= dt; const p = upright(s).sort((x, y) => dist(x, h) - dist(y, h))[0]; if (p) h.yaw = Math.atan2(h.x - p.x, h.z - p.z); if (was > 0.35 && h._stand <= 0.35) { h._lamp = s.lights.foyer; api.light('foyer', 'flicker'); api.sfx('lamp_gutter', h.x, h.y + 2, h.z); } if (h._stand <= 0) { api.light('foyer', h._lamp ?? 'on'); drop(s, 'hush'); api.music('calm'); } }
    if (h && h._cross) {
      const C = h._cross, d = dist(h, C); if (C.stop && d < 5) { const p = upright(s).sort((x, y) => dist(x, h) - dist(y, h))[0]; C.stop = 0; C.hold = 1.5; setMode(h, 'still'); if (p) C.p = p.pid; }
      if (C.hold > 0) { C.hold -= dt; const p = s.players[C.p]; if (p) h.yaw = Math.atan2(h.x - p.x, h.z - p.z); if (C.hold <= 0) { setMode(h, 'chase'); C.v = 8; } }
      else { const m = Math.min(d, (C.v || 2.3) * dt); h.yaw = Math.atan2(h.x - C.x, h.z - C.z); if (d < 0.2) { drop(s, 'hush'); api.music('calm'); } else { h.x += (C.x - h.x) / d * m; h.z += (C.z - h.z) / d * m; } }
    }
    if (s.scene || s.foes.onemore || s.visit || s.wolf || s.chase && s.chase.ph !== 'dread' || (s.boss && s.step !== 'a5_latch')) return;
    for (const c of LIST) { if (D.done[c.k] || !c.when(s) || (!c.urgent && (relief(s) || api.t - D.last < (D.gap ||= 40 + api.rng() * 35)))) continue; const e = c.go(api, s); if (!e) continue; D.done[c.k] = 1; D.gap = 0; if (!c.urgent || c.k !== 'waltz') D.last = api.t; scare(api, { lead: 1.3, ...e }); if (e.k !== 'projector_shadow') startled(s, e.to || null); return; }
    if (act(s) < 1 || s.boss || s.arm || relief(s)) return; D.soft -= dt; if (D.soft > 0 || api.t - D.last < 25) return; const ps = upright(s), lone = ps.filter(p => alone(s, p)), p = (lone.length ? lone : ps)[Math.floor(api.rng() * (lone.length || ps.length))]; if (!p) return;
    D.soft = 45 + api.rng() * 50; const a = p.yaw + Math.PI + (api.rng() - 0.5) * 1.2; api.emit({ t: 'scare', k: SOFT[Math.floor(api.rng() * SOFT.length)], to: p.pid, soft: 1, x: +(p.x - Math.sin(a) * 2).toFixed(2), y: p.y, z: +(p.z - Math.cos(a) * 2).toFixed(2) });
  },
  // Hiding places upstairs: the third time, somebody is already in there. It is Pip.
  event(api, ev) { const s = api.state; if (ev.t !== 'hide') return; const U = s.players[ev.pid]?.hide; if (U && s.visit) (s.dir.used ||= {})[U] = 1; if (act(s) === 3 && s.players[ev.pid]?.y > 3 && !freed(s, s.players[ev.pid].room)) { const D = s.dir; D.up = (D.up || 0) + 1; if (D.up >= 3 && !D.done.wardrobe) { D.done.wardrobe = 1; const p = s.players[ev.pid]; scare(api, { k: 'wardrobe_pip', to: ev.pid, x: p.x, y: p.y + 1.2, z: p.z }); } } },
};
