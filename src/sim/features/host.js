// The ghost by the lamp: only his body. What he says, and when, is decided elsewhere (quest.js, plan.js, act1.js, foes/visit.js);
// this puts him in the room where somebody can see him while he says it. Beats and rules are in docs/STORY.md, "The host".
// He has no button, nothing waits for him, and he never walks: he lights up beside a lamp and goes out again. He is never lit where the
// Hush or anything else that hunts can be seen, nor in a chase, nor in a cutscene. From act 4 on he is only a voice.
//   state.voice    = { id, at, end, was? }  the last thing he said to everybody (was: the one still being said while this one waits). Written by api.say, which knows when a queued line really starts
//   state.npcs.host = { kind, x, y, z, yaw, stage, glow, mode, look }  only while he is lit, and a second longer while he fades
import { is } from './lib.js';

/** Where he can stand: next to a lamp, clear of furniture and doorways, and never between anybody and the door they are meant to find. Best first.
 * [x, z, y?, shy?]: at the head of the back stairs he is gone before anybody is within `shy` metres, so nobody has to walk through him. */
export const SPOTS = {
  foyer: [[-3.1, 2.9]], dining: [[-9.2, -4.9], [-16.8, 2.2]], parlor: [[-14.9, 12.4], [-17.6, 9.3]], kitchen: [[-11.6, -10.6], [-13.4, -18]],
  servstair: [[-8.25, -10.3, 4.5, 3.6]], westhall: [[-10.2, -0.6], [-7.9, 9.9]], nursery: [[-20.4, 9.6]],
};
/** The lines he is seen saying. Any other line of his is a voice from nowhere. more: how long he stays after it. */
const BEAT = {
  host_ears: { mode: 'listen', more: 3 }, a1_voice_table: { more: 4 }, host_cards: { more: 5 }, host_cards_wrong: { more: 3 }, host_cards_mother: { more: 3 }, host_stuck_cards: { more: 4 }, a1_voice_table_done: { more: 3 },
  host_piano: { mode: 'listen', more: 2 }, new_benny: { more: 4 }, a2_voice_cook: { more: 3 },
  a2_voice_after: { more: 8 }, host_fade_1: { more: 0.6 }, a3_voice_up: { more: 3 }, host_fade_2: { more: 0.6 },
};
const DIAL = { x: 0, y: 7.2, z: 0.6 }; // the great clock's face
export const HOST = { early: 0.7, fade: 1.1, hunt: 11 };
export const SINK = { line: 'a1_voice_balcony_1', from: 2.7, to: 4.9, glow: 0.22 }; // "We call her the Hush." Even his lamp does not like the name
const CALM = { suet: 'suet_rest', nettle: 'nettle_rest', thorne: 'thorne_rest', latch: 'latch_rest' };
const up = s => Object.values(s.players).filter(p => p.st === 'ok' || p.st === 'hidden'), inRoom = (s, r) => up(s).filter(p => p.room === r);

/** Anything that hunts, near enough to share a room with. Her first visit has its own cue: he is there until the door opens. */
const danger = (s, x, y, z, room, world) => Object.entries(s.foes).some(([id, f]) => f.x !== undefined && f.vis !== 0 && !f._visit && !s.flags[CALM[f.kind || id]] && (Math.hypot(f.x - x, f.z - z) < HOST.hunt && Math.abs((f.y || 0) - y) < 3 || world.roomAt(f.x, (f.y || 0) + 0.2, f.z) === room));

/** The first time anybody sees him: one word from nowhere about the wall, and then his lamp. */
const shown = (s, V) => { const v = s.voice; return v && v.id !== 'host_still' && (v.id !== 'host_wall' || s.t >= v.end - 0.1) && V.t > 2 || V.t > 9; };
/** What he should be doing now: { room?, mode, look } or null for nothing. */
function wanted(api) {
  const s = api.state, v = s.voice?.was && s.t < s.voice.at - HOST.early ? s.voice.was : s.voice, V = s.visit; if (s.act < 1 || s.act > 3 || s.scene || s.chase || s.boss || s.arm || s.lobby || is(api, 'a1_hunt')) return null;
  const saying = v && s.t >= v.at - HOST.early && v, now = saying && s.t < v.end ? v.id : null;
  if (is(api, 'a1_hide')) return V?.ph === 'gone' && shown(s, V) ? { room: 'foyer', mode: now === 'a1_voice_hello_1' ? 'bow' : 'idle' } : null; // only a whisper until she has gone through the wall. Then nobody has ever seen a warmer welcome
  if (is(api, 'a1_plan')) { const q = api.anchors.fo_plan; return { room: 'foyer', mode: 'idle', look: now === 'host_plan' ? { x: q.x, y: q.y + 1, z: q.z } : now === 'host_name' ? DIAL : null }; } // a look up at the clock he keeps, and a glance at the plan when he speaks of it
  if (is(api, 'a1_cards') && inRoom(s, 'foyer').length && s.stepT < 40) return { room: 'foyer', mode: 'idle' };
  if (is(api, 'a1_piano') && s.flags.host_piano && !s.flags.piano_done && s.t < (s.puz.host.song ??= s.t) + 60) return { room: 'parlor', mode: 'listen' };
  const b = saying && BEAT[v.id]; return b && s.t < v.end + (b.more || 0) ? { mode: 'idle', ...b } : null;
}
/** How much of him is left. Whole until Suet is free, which costs him; from then on a lamp and an outline. */
const left = (api, room) => (api.state.act < 3 ? 'whole' : is(api, 'a3_up') && room !== 'servstair' ? 'gutter' : 'outline');
/** The place in this room that somebody is most nearly looking at, not on top of anyone. */
function place(api, room) {
  const s = api.state, ps = inRoom(s, room); let best = null, n = 1e9;
  (SPOTS[room] || []).forEach(([x, z, y = api.world.ROOMS[room].y, shy], i) => { if (shy && ps.some(p => Math.hypot(x - p.x, z - p.z) < shy) || danger(s, x, y, z, room, api.world)) return; for (const p of ps) { const d = Math.hypot(x - p.x, z - p.z), a = Math.atan2(-(x - p.x), -(z - p.z)) - (p.yaw || 0), off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), w = off * 2 + Math.abs(d - 4) * 0.4 + (d < 1.6 ? 6 : 0) + i * 0.3; if (w < n) { n = w; best = { x, y, z, yaw: Math.atan2(-(p.x - x), -(p.z - z)), ...(shy ? { shy } : {}) }; } } });
  return best;
}

export const host = {
  id: 'host',
  init(api) { api.state.puz.host = { room: null, off: 0 }; },
  step(api) {
    const s = api.state, z = (s.puz.host ??= { room: null, off: 0 }), n = s.npcs.host; let w = wanted(api);
    if (n && !n.off) { // lit. He stays where he is as long as somebody is there to see him
      if (!w || w.room && w.room !== z.room || !inRoom(s, z.room).length || n.shy && up(s).some(p => Math.hypot(n.x - p.x, n.z - p.z) < n.shy) || danger(s, n.x, n.y, n.z, z.room, api.world)) { n.glow = 0; n.off = 1; z.off = s.t; return; }
      const v = s.voice, u = v?.id === SINK.line ? s.t - v.at : -1; n.glow = u >= SINK.from && u < SINK.to ? SINK.glow : 1; n.stage = left(api, z.room); n.mode = w.mode; if (w.look) n.look = w.look; else delete n.look; return;
    }
    if (n) { if (s.t - z.off > HOST.fade) delete s.npcs.host; return; }
    if (!w) return; const count = r => inRoom(s, r).length, room = w.room || Object.keys(SPOTS).filter(count).sort((a, b) => count(b) - count(a))[0], at = room && count(room) && place(api, room); if (!at) return;
    z.room = room; s.npcs.host = { kind: 'host', ...at, stage: left(api, room), mode: w.mode, glow: 1, stay: 1, ...(w.look ? { look: w.look } : {}) }; if (!s.scene) api.sfx('ghost_arrive', at.x, at.y + 1.4, at.z, { vol: 0.35 });
  },
};
