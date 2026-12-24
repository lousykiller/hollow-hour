// HER FIRST VISIT (Rama's scene). The host warns them, they hide, and from their hiding places they watch her come in, stop in the middle
// of the hall, look round, and leave through a wall. It teaches the one rule that keeps you alive: when you hear humming, hide. Nobody can be
// caught in it, whatever they do. Runs in step a1_hide and ends by setting flags.lesson_hide. state.visit is only there while it plays.
// She has just been seen on the balcony, one finger up, and that is why they hide (docs/STORY.md). The title scene belongs to the same step, so this starts the moment it ends.
//   warn: the hall goes cold, four hiding places glow and yours the most, her feet go over their heads, down, and stop behind the dining room door
//   come: the door opens, she stands in it, then walks to the middle
//   look: one long look for everybody, straight at them. Whoever is standing in the open is last, and gets the longest
//   near: she goes to every hiding place with somebody in it, one after another, and listens. While they breathe she comes a little closer, and stops, and listens
//         again. Two seconds of held breath and she turns away. This once she turns away in the end whatever they do.
//         Whoever is standing in the open is last. Then her head comes up: she has heard something else
//   fly:  up, over their heads, through the paper where a door used to be
//   gone: two seconds of nothing, the host from nowhere, and then his lamp comes up and he says hello as if nothing had happened
import { LISTEN } from '../../shared/foes.js'; import { list, upright, awake, dist, near, clamp, spawn, drop, setMode, turn, yawTo, knock, go } from './util.js'; import { LINE_S } from '../../shared/line_s.js';
export const VISIT = { step: 'a1_hide', room: 'foyer', mid: { x: 0, y: 0, z: 8 }, door: 'd_dining', from: { x: -8.2, y: 0, z: 2 }, way: [[-5.8, 2.2], [-2.2, 4.6], [0, 8]],
  hurry: 8.2, soonest: 6.6, latest: 15, hold: 1.3, walk: 1.55, look: 1.35, stare: 2.4, glide: 2, close: 3.1, least: 1.5, at: 1.25, patience: [6, 4.6, 3.6, 3], longest: 6, listen: 0.95, fly: 0.85, keep: 1.6,
  feet: [[0.8, 1.2, 5, 13.75], [1.6, -1.6, 5, 13.75], [2.4, -4.4, 5, 13.2], [3.3, -8.4, 5, 10], [4.2, -8.6, 3.4, 7], [5, -8.6, 1.6, 4.5], [5.8, -8.4, 0, 2]], brick: { x: 7, y: 5, z: 7.9 }, name: { sink: 2.4, card: 3.7, up: 5.6 }, far: { t: 7, v: 2.4 } };
const hall = (s, p) => p.room === VISIT.room && p.y < 2.5;
const hides = api => Object.values(api.anchors).filter(a => a.type === 'hide' && !a.small && a.room === VISIT.room);

function places(api, was = {}) { // everybody gets the nearest place that is still free, and nobody is sent to somebody else's. was: you keep yours unless another is a good deal nearer, so no light jumps about
  const s = api.state, free = hides(api).filter(a => !list(s).some(p => p.hide === a.id)), at = {}, open = upright(s);
  while (open.length && free.length) { let b = null; for (const p of open) for (const a of free) { const d = dist(p, a) + Math.abs(p.y - a.y) * 3 - (was[p.pid] === a.id ? VISIT.keep : 0); if (!b || d < b.d) b = { p, a, d }; } at[b.p.pid] = b.a.id; open.splice(open.indexOf(b.p), 1); free.splice(free.indexOf(b.a), 1); }
  return at;
}
function clean(api) { const s = api.state; if (s.lesson?.id === 'hide') s.lesson = null; s.mood = null; s.flags.hides_lit = 0; }
// A warning is no use late. These go to the front: whatever the host was in the middle of, he drops it. She waits behind the door until he has finished (6 s).
function next(V, ph) { V.ph = ph; V.t = 0; }

export default {
  id: 'visit',
  step(api, dt) {
    const s = api.state; let V = s.visit;
    if (s.step !== VISIT.step || s.flags.lesson_hide) { if (V) { clean(api); if (s.foes.hush?._visit) drop(s, 'hush'); s.visit = null; } return; }
    if (s.scene) return;
    if (!V) { if (!upright(s).some(p => hall(s, p))) return; V = s.visit = { ph: 'warn', t: 0 }; s.flags.hides_lit = 1; api.music('silence'); api.say('host_coming', { who: 'voice', now: 1 }); s.mood = { room: VISIT.room, cold: 1, warm: hides(api).map(a => [a.x - Math.sin(a.ry * Math.PI / 180) * 0.75, a.y + 1.25, a.z - Math.cos(a.ry * Math.PI / 180) * 0.75]), ids: hides(api).map(a => a.id), lit: null }; }
    V.t += dt; const here = awake(s).filter(p => p.st === 'hidden' || hall(s, p)), open = here.filter(p => p.st === 'ok'); let f = s.foes.hush;
    if (V.ph !== 'gone') s.lesson = { id: 'hide', at: places(api, s.lesson?.at) };
    if (f?._visit && V.ph !== 'fly') for (const p of open) if (near(p, f, 1.1) && !(V.push > s.t)) { V.push = s.t + 1.5; knock(api, p, f, 5, 2, 0.3); } // she is not for touching
    if (V.ph === 'warn') {
      const V0 = VISIT.from; for (const [at, x, y, z] of VISIT.feet) if (V.t >= at && V.t - dt < at) api.sfx('hush_step', x, y, z); // off the balcony, round behind the wall, and down
      if (V.t >= 5.8 && !f) f = spawn(s, 'hush', 'hush', { ...V0, ry: 270 }, 'still', { _visit: 1 });
      if (V.t >= VISIT.hurry && !V.hurried && open.length && api.quiet()) { V.hurried = 1; api.say('host_hurry', { who: 'voice' }); }
      if (f && (V.t >= VISIT.latest || V.t >= VISIT.soonest && !open.length && api.quiet())) { next(V, 'come'); V.leg = 0; f.yaw = -Math.PI / 2; api.say('host_still', { who: 'voice', now: 1 }); }
      return;
    }
    if (V.ph === 'gone') { return this.gone(api, V); }
    if (!f) f = spawn(s, 'hush', 'hush', VISIT.mid, 'still', { _visit: 1 });
    if (V.ph === 'come') {
      if (V.t >= 0.5 && V.t - dt < 0.5) { if (s.doors[VISIT.door].locked) api.unlock(VISIT.door, true); api.openDoor(VISIT.door); api.sfx('door_creak', -7, 1, 2); }
      if (V.t < 0.5 + VISIT.hold) return; const [x, z] = VISIT.way[V.leg], to = { x, z }, d = dist(f, to), m = Math.min(d, VISIT.walk * dt); setMode(f, 'glide'); turn(f, yawTo(f, to), 1.8, dt);
      if (d > 1e-3) { f.x += (x - f.x) / d * m; f.z += (z - f.z) / d * m; } if (d - m < 0.05 && ++V.leg >= VISIT.way.length) { // the middle of the floor. Who gets looked at, and in what order
        const empty = hides(api).filter(a => !here.some(p => p.hide === a.id)).slice(0, Math.max(0, 2 - here.length)); // alone, she looks in the wrong place first
        V.see = [...empty.map(a => ({ a: a.id })), ...here.filter(p => p.st === 'hidden').map(p => ({ p: p.pid })), ...open.map(p => ({ p: p.pid }))].slice(0, 5); V.i = 0; V.lt = 0; s.mood = { ...s.mood, lit: [f.x, 0, f.z] }; setMode(f, 'listen'); next(V, 'look'); }
      return;
    }
    const spot = q => q && (q.p ? s.players[q.p] : api.anchors[q.a]);
    if (V.ph === 'look') {
      const q = V.see[V.i], o = spot(q); if (!q) { V.last = [...V.see].reverse().find(e => e.p && s.players[e.p]); return next(V, 'near'); } if (!o || o.st === 'away') { V.i++; return; }
      const bare = q.p && o.st === 'ok'; if (!V.lt) { f.tgt = q.p || null; if (bare) { api.sfx('hush_hear', f.x, 2, f.z); if (!V.dip) { V.dip = 1; api.sfx('lamp_gutter', o.x, 2, o.z); s.mood = { ...s.mood, cold: 1.25 }; } } }
      V.lt += dt; setMode(f, bare || V.lt > 0.7 ? 'still' : 'listen'); turn(f, yawTo(f, o), 2.6, dt); if (V.lt > (bare ? VISIT.stare : VISIT.look)) { if (q.p && s.players[q.p].st === 'ok') (V.saw ||= {})[q.p] = 1; V.lt = 0; V.i++; if (s.mood.cold > 1) s.mood = { ...s.mood, cold: 1 }; }
      return;
    }
    if (V.ph === 'near') { // right up to each of them, slowly. Then her head comes up
      if (!V.calls) { const left = here.filter(p => p.st === 'hidden'), L = V.calls = []; let q = f; while (left.length) { left.sort((a, b) => dist(a, q) - dist(b, q)); q = left.shift(); L.push(q.pid); } const o = V.last && s.players[V.last.p]; if (o?.st === 'ok') L.push(o.pid); V.c = 0; V.ct = 0; V.wait = 0; V.v = 0; }
      const o = s.players[V.calls[V.c]]; if (V.c < V.calls.length) {
        if (!o || o.st === 'away' || !here.includes(o)) { V.c++; V.ct = 0; V.wait = 0; return; } const d = dist(f, o); f.tgt = o.pid; V.ct += dt;
        if (!V.wait && d > VISIT.close && V.ct < VISIT.longest) { V.v = Math.min(VISIT.glide, V.v + 3 * dt, 0.35 + (d - VISIT.close) * 1.8); if (go(api, f, o, V.v, dt) !== 'stuck') { setMode(f, 'glide'); return; } }
        V.v = 0; if (!V.wait) { api.sfx('hush_hear', f.x, 2, f.z); setMode(f, 'listen'); V.q = 0; } V.wait += dt; turn(f, yawTo(f, o), 2.6, dt); const on = () => { V.c++; V.ct = 0; V.wait = 0; V.t = 0; f.ear = null; };
        if (o.st !== 'hidden') { if (V.wait > 0.55) setMode(f, 'still'); if (V.wait > VISIT.at) on(); return; }
        f.ear = o.pid; if (o.quiet) V.q += dt; else V.q = 0; const c = V.wait % (LISTEN.step + LISTEN.stop), k = LISTEN.stop; if (!o.quiet && c > k && d > VISIT.least) go(api, f, o, LISTEN.creep * 0.8, dt); if (!o.quiet && c < dt && V.wait > 0.5) api.sfx('hush_hear', f.x, 2, f.z);
        if (V.q > LISTEN.hold) { api.sfx('hush_leave', f.x, 1, f.z); on(); } else if (V.wait > VISIT.patience[clamp(V.calls.length, 1, 4) - 1]) on(); return; }
      const B = this.brick(api); f.tgt = null; setMode(f, 'still'); turn(f, yawTo(f, B), 7, dt); if (!V.heard) { V.heard = 1; s.mood = { ...s.mood, lit: [f.x, 0, f.z] }; } if ((V.up = (V.up || 0) + dt) < VISIT.listen) return;
      next(V, 'fly'); V.a = [f.x, f.y, f.z]; setMode(f, 'fly'); api.sfx('scare_hush', f.x, 2, f.z); api.shake(0.35); return;
    }
    if (V.ph === 'fly') { // slow for a blink, then faster than anything that size should be
      const B = this.brick(api), u = clamp(V.t / VISIT.fly, 0, 1), e = u ** 1.9, n = Math.hypot(B.x - V.a[0], B.z - V.a[2]) || 1, over = 1.9, tx = B.x + (B.x - V.a[0]) / n * over, tz = B.z + (B.z - V.a[2]) / n * over;
      f.x = V.a[0] + (tx - V.a[0]) * e; f.z = V.a[2] + (tz - V.a[2]) * e; f.y = V.a[1] + (B.y + 0.9 - V.a[1]) * Math.sin(e * Math.PI / 2); f.yaw = yawTo({ x: V.a[0], z: V.a[2] }, B);
      if (!V.hit && f.x >= B.x - 1.6) { V.hit = 1; s.flags.wall_gone = 1; api.emit({ t: 'fx', k: 'wall_gone', x: B.x, y: B.y + 1.4, z: B.z }); api.sfx('body_thud', B.x, B.y + 1.4, B.z); api.sfx('door_slam', B.x, B.y + 1.4, B.z); api.shake(0.6); }
      if (u >= 1) { drop(s, 'hush'); clean(api); next(V, 'gone'); }
    }
  },
  brick: api => api.anchors.fo_brick || VISIT.brick,
  gone(api, V) {
    const s = api.state, was = V.n || 0, say = ['host_wall', 'a1_voice_hello_1', 'a1_voice_balcony_1', ...(Object.keys(V.saw || {}).length ? ['host_missed'] : []), 'host_found']; // each when the one before it is over. The rule comes last, for everybody
    if (was === 3 && V.named === undefined) V.named = 0; if (V.named !== undefined && V.named < 9) { const N = VISIT.name, t = V.t - V.nt, at = x => t >= x && !(V.named > x); if (at(N.sink)) { V.sink = 1; api.music('silence'); } if (at(N.card)) api.emit({ t: 'say', id: 'name_hush', r: 0 }); if (at(N.up)) { V.sink = 0; V.named = 9; } else V.named = Math.max(V.named, t); } // she gets her name, once, over nothing at all (docs/STORY.md, "The name: the Hush"). V.sink: his lamp goes down for that sentence
    if (V.t < VISIT.far.t) { const B = this.brick(api), F = VISIT.far; V.far = { x: B.x + 2 + V.t * F.v, y: 0, z: B.z }; } else V.far = null; // and her humming goes away into the house: audio/score.js
    if (was < say.length && V.t >= (V.at ??= 1.8)) { api.say(say[was], { who: 'voice' }); if (say[was] === 'a1_voice_balcony_1') V.nt = V.t; V.n = was + 1; V.at = V.t + LINE_S[say[was]] + 0.45; if (!was || was === 3) api.music('calm'); }
    if (V.n >= say.length && V.t >= V.at) s.flags.lesson_hide = 1;
  },
};
