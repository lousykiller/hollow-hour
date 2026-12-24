// The dark is what makes one light a signpost. A small flame with no candle waits where you are needed next, and it is the only warm thing in view.
//  - Goal in your room: it hangs over the goal. Goal somewhere else: it hangs over the doorway that leads there. In a chase: over the route, a few steps ahead of you.
//  - It goes out in one place and is lit in the next. Nobody ever sees it move. It goes out as you arrive, so it never hangs in your face.
//  - Strong in acts 0 and 1, faint in 2 and 3, then gone (state.guide, 3 to 0). After that warm light only ever means safe.
// Also state.mood = { room, cold: 0..1, warm: [[x, y, z], ...], ids: [anchor, ...], lit: [x, y, z] | null }: a scene can chill a room, leave its hiding places warm, and put one shaft of moon on somebody.
import { DOORS, ROOMS } from '../../../shared/mapdata.js';
import { ANCHORS } from '../../../shared/anchors.js';
import { CHASES } from '../../../shared/foes.js';

const FADE = [3, 3, 2, 2, 1, 1, 0], POWER = [0, 0, 0.5, 1], WAIT = 3, A = Array.isArray(ANCHORS) ? Object.fromEntries(ANCHORS.map(a => [a.id, a])) : ANCHORS;
const away = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) + Math.abs((p.y || 0) - (q.y || 0)) * 3;
const FRONT = DOORS.find(d => d.id === 'd_front'), LANTERN = [0, 3.4, 17.9]; // the porch lantern burns from the start and is the first signpost of all

// It shows the way, never the answer. state.objective comes from the solver, so its spot can be a hidden card or the right bell: only steps listed as 'open' may use it.
// An anchor: the place the puzzle belongs to. ['room']: lead them to the room and say nothing more. Not listed: no light.
const PLACE = { a1_cards: 'di_table', a1_piano: 'pa_piano', a1_door: 'open', a1_hunt: 'open', a2_sneak: 'ce_fusebox', a2_fuses: 'ce_fusebox', a2_valve: 'ce_fusebox', a2_chase: 'open', a2_boss: ['kitchen'], a2_soup: ['kitchen'], a3_up: 'open', a3_dolls: 'nu_dollhouse', a3_nettle: ['nursery'], a3_wren: ['piproom'], a3_carry: 'open' };
function placeOf(o, step) {
  if (/^case_/.test(o.id)) return null; if (o.x !== undefined && !o.find) return o;                   // the goal says exactly where: it only does that for doors, stairs and people
  const p = PLACE[step]; if (Array.isArray(p)) return middle(p[0]); if (p && p !== 'open') return A[p] || null; // while they search, the light stays with the puzzle itself
  return o.x === undefined ? null : { ...o, vague: true };
}
const middle = id => { const { b, y } = ROOMS[id]; return { x: (b[0] + b[2]) / 2, y, z: (b[1] + b[3]) / 2, room: id, vague: true }; };
export const guideLevel = state => typeof state.guide === 'number' ? state.guide : !state.step || state.step === 'none' ? 0 : FADE[state.act] ?? 0;

/** The door to take next from me to a goal in another room, or null. Locked doors only when there is no other way. */
export function nextDoor(me, goal, doors = {}) {
  const best = new Map(), open = new Set(DOORS); let end = null, endAt = Infinity;
  for (const d of DOORS) if (d.a === me.room || d.b === me.room) best.set(d, { at: away(me, d) + toll(d, doors), first: d, to: d.a === me.room ? d.b : d.a });
  for (;;) {
    let d = null; for (const q of open) if (best.has(q) && (!d || best.get(q).at < best.get(d).at)) d = q; if (!d || best.get(d).at >= endAt) return end; open.delete(d);
    const b = best.get(d); if (b.to === goal.room || goal.rooms?.includes(b.to)) { const at = b.at + away(d, goal); if (at < endAt) { endAt = at; end = b.first; } }
    for (const q of open) if (q.a === b.to || q.b === b.to) { const at = b.at + away(d, q) + toll(q, doors); if (!(best.get(q)?.at <= at)) best.set(q, { at, first: b.first, to: q.a === b.to ? q.b : q.a }); }
  }
}
const MILES = {}, milestones = (id, C) => MILES[id] ||= C.route.reduce((l, a, i) => [...l, i ? l[i - 1] + Math.hypot(A[a].x - A[C.route[i - 1]].x, A[a].y - A[C.route[i - 1]].y, A[a].z - A[C.route[i - 1]].z) : 0], []);
const roomOf = p => Object.keys(ROOMS).find(id => { const r = ROOMS[id]; return p.x >= r.b[0] && p.x <= r.b[2] && p.z >= r.b[1] && p.z <= r.b[3] && p.y >= (r.low ?? r.y) - 0.5 && p.y < r.y + r.h; }) || null;
const toll = (d, doors) => doors[d.id]?.locked ? 60 : 0;

/** What a scene asks of the light. state.flags.hides_lit is the hiding lesson in the main hall: the hall goes cold and its hiding places are the only warm things in it. */
export const moodOf = state => state.mood || (state.flags?.hides_lit ? HIDES : null);
const HIDES = { room: 'foyer', cold: 1, warm: ['fo_hide', 'fo_hide_2', 'fo_hide_3', 'fo_hide_4'].filter(id => A[id]).map(id => [A[id].x + (A[id].x > 0 ? -0.7 : 0.7), A[id].y + 1.2, A[id].z]) };
/** Where the light should be: { x, y, z, door } or null. */
export function signpost(state, me) {
  const ch = state.chase, C = ch && CHASES[ch.id];
  if (C && ch.ph !== 'armed') { // the first corner of the route that is still ahead
    if (ch.nx?.[me.pid] !== undefined) { const a = A[C.route[ch.nx[me.pid]]]; return { x: a.x, y: a.y + 2, z: a.z }; } // the hunt knows how far along you are. Routes cross themselves: the kitchen door is where c1 starts, and where it ends
    // routes cross themselves (chase one starts and ends at the kitchen door), so it goes by how far this player has run, not by what is nearest
    const at = milestones(ch.id, C), m = ch.pr?.[me.pid] ?? 0; let i = at.findIndex(v => v > m + 3.5); if (i < 0) i = C.route.length - 1;
    const a = A[C.route[i]]; return { x: a.x, y: a.y + 2, z: a.z };
  }
  const porch = { x: LANTERN[0], y: LANTERN[1], z: LANTERN[2], lamp: true, door: FRONT };
  if (me.room === 'yard' && /^a0_/.test(state.step || '')) return porch; // whatever the words say, the way in is the porch
  const o = state.objective && placeOf(state.objective, state.step); if (!o || o.x === undefined || !me.room) return null;
  const goal = { x: o.x, y: o.y || 0, z: o.z, room: o.room || roomOf(o) }, at = DOORS.find(q => Math.abs(q.y - goal.y) < 1.5 && Math.hypot(q.x - goal.x, q.z - goal.z) < 1); if (at) goal.rooms = [at.a, at.b]; // the goal is a door: either side of it will do
  const here = goal.rooms ? goal.rooms.includes(me.room) : goal.room === me.room; if (here && o.vague) return null;
  const d = here ? at : nextDoor(me, goal, state.doors);
  if (d) { const along = d.axis === 'z' ? [Math.sign(me.x - d.x) || 1, 0] : [0, Math.sign(me.z - d.z) || 1], h = Math.min(d.h, 2.9) + 0.35; return { x: d.x + along[0] * 0.4, y: d.y + h, z: d.z + along[1] * 0.4, door: d, foot: { x: d.x, y: d.y, z: d.z } }; }
  if (!here) return null; if (o.type === 'puzzle') return { x: goal.x, y: goal.y + 2.1, z: goal.z, low: 0.75 }; // low: its light falls on the table, not on the ceiling
  return { x: goal.x, y: goal.y + (goal.y - Math.floor(goal.y / 5) * 5 > 0.4 ? 0.7 : 1.75), z: goal.z };
}

/** The light itself when you can see it from here, else the furthest corner of the way there that you can see. keep: the corner in use, held until you reach it or lose sight of it. */
export function corner(nav, state, me, goal, keep) {
  const eye = { x: me.x, y: me.y, z: me.z }, sees = q => nav.sees(eye, { x: q.x, y: q.y - 1.5, z: q.z }, state), d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  if (sees(goal)) return goal; if (keep?.via === goal.x + goal.z && d(me, keep) > 2.2 && sees(keep)) return keep;
  const p = nav.path(me, goal.foot || { x: goal.x, y: me.y, z: goal.z }, state, { through: () => true }); if (!p) return goal;
  let best = null; for (const q of p) { const c = { x: q.x, y: (q.y ?? me.y) + 2, z: q.z }; if (sees(c)) best = c; else if (best) break; }
  return best && d(me, best) > 1.5 ? { ...best, door: goal.door, via: goal.x + goal.z } : goal;
}

/** A step you run through gets its light at once, also in the seconds after the chase itself has ended. */
const HUNTS = new Set(Object.values(CHASES).map(c => c.step)), hurry = state => !!state.chase || HUNTS.has(state.step);

export function createGuide() {
  let at = null, lit = 0, stepK = '', since = 0, look = 0, want = null; const warm = Array.from({ length: 6 }, () => 0); let mood = null;
  const api = {
    /** the doorway to take next, for the light under the doors */
    next: null,
    update(dt, t, { state, me, pid, here, snap, nav = null, gloom = () => 1, sprites, dyn, eye, off }) {
      const level = off ? 0 : guideLevel(state), k = `${state.step}|${state.objective?.id}|${state.chase?.id || ''}`; if (k !== stepK) { stepK = k; since = 0; look = 0; } since += dt;
      if ((look -= dt) <= 0 || snap) { look = 0.3; want = level > 1 && !state.scene && !moodOf(state) && (me.st === 'ok' || me.st === undefined) ? signpost(state, { x: me.x, y: me.y, z: me.z, room: here, pid: pid ?? me.pid }) : null; if (want && nav && !want.lamp && !state.chase) want = corner(nav, state, me, want, at); }
      api.next = want?.door ? { x: want.door.x, y: want.door.y, z: want.door.z } : null;
      const same = at && want && Math.hypot(at.x - want.x, at.y - want.y, at.z - want.z) < 0.6, ready = same && since > (hurry(state) ? 0.3 : WAIT);
      lit += ((ready ? 1 : 0) - lit) * (snap ? 1 : Math.min(1, dt * (ready ? 2.2 : 5))); if (!same && (lit < 0.03 || snap)) { at = want && { ...want }; lit = 0; }
      if (snap && at && ready) lit = 1;
      if (at && lit > 0.02) {
        const d = Math.hypot(at.x - eye.x, at.y - eye.y, at.z - eye.z), k = lit * POWER[level] * Math.min(1, Math.max(0, (d - 0.9) / 1.2)) * (0.15 + 0.85 * gloom(at.x, at.y, at.z)), y = at.y + (at.lamp ? 0 : Math.sin(t * 1.3) * 0.04);
        if (k > 0.02) { const s = 1 + Math.min(1.6, d * 0.07); if (!at.lamp) sprites.flame(at.x, y, at.z, 0.13 * Math.sqrt(k) * s); sprites.add(at.x, y, at.z, 1.1 * s, 0.75 * k, 0.4 * k, 0.12 * k); dyn.hint(at.x, y - (at.low || 0.1), at.z, 0xffa648, (at.low ? 4.5 : 7) * k, at.low ? 4 : 6.5); }
      }
      // a scene that needs one room cold and its hiding places warm
      const M = moodOf(state); if (M) mood = M; let any = 0;
      warm.forEach((v, i) => { const q = mood?.warm?.[i], on = M && q ? M.ids && state.lesson?.at ? state.lesson.at[pid ?? me.pid] === M.ids[i] ? 2.1 + 0.35 * Math.sin(t * 2.6) : 0.4 : 1 : 0; /* your own hiding place is the brightest on your own phone */ warm[i] = v = v + (on - v) * (snap ? 1 : Math.min(1, dt * 3)); if (!q || v < 0.02) return; any = 1; const s = 1 + Math.min(1, Math.hypot(q[0] - eye.x, q[2] - eye.z) * 0.05); sprites.add(q[0], q[1], q[2], (v > 1.2 ? 2 : 1.5) * s, 0.5 * v + 0.2 * Math.min(1, v), 0.36 * v, 0.1 * v); dyn.hint(q[0], q[1], q[2], 0xffa648, 6 * v, v > 1.2 ? 7 : 4.5, !!(M?.ids && state.lesson?.at) && on < 1); });
      if (!any && !M) mood = null;
      const L = M?.lit; if (L) { dyn.hint(L[0], L[1] + 3.6, L[2] + 0.5, 0xbcd2ff, 13, 5.6); sprites.add(L[0], L[1] + 3.4, L[2], 1.6, 0.16, 0.24, 0.42); }
    },
  };
  return api;
}
