// node tests/foes/longhand.mjs : stay in one hiding place too long and fingers drum under the floor. Get out in time and it only knocks. Stay, and it has you.
import assert from 'node:assert/strict'; import { rig, STEP, ANCHORS } from './bots.js';
function night({ n = 1, seed = 1, how = 'leave', known = 1, step = 'a3_dolls', hide = 'li_hide', T = 75, puz }) {
  const g = rig(n, seed), s = g.s, A = ANCHORS[hide], r = A.ry * Math.PI / 180, at = { x: A.x - Math.sin(r) * 1.2, y: A.y, z: A.z - Math.cos(r) * 1.2 }; s.cp = 'n_foyer'; s.step = step; s.flags.hunt1_done = s.flags.lesson_hide = s.flags.lesson_guests = 1; if (known) s.flags.lesson_longhand = 1; for (const d of Object.values(s.doors)) d.locked = 0;
  g.put(at, 0.9); s.foes.hush = { kind: 'hush', x: 0, y: 5, z: 14.5, yaw: 0, mode: 'idle', modeT: 0, vis: 0, aware: 0, _roam: 1, _rest: 200, _off: 0, _step: step }; s.guests_b = { cd: 1e3, was: {}, n: {} }; if (puz) puz(s);
  s.lesson = { id: 'test', at: {} }; g.intent(g.bots[0], { t: 'use', id: 'core:hide:' + hide }); g.step(() => ({})); s.lesson = null; /* the button only shows while something is about */ assert.equal(g.me(g.bots[0]).st, 'hidden', 'got in ' + hide); let drum = null, up = null, end = null, modes = [], knocks = 0, thrown = 0, wasU = null, outAt = null, drums = 0, came = null, n0 = g.ev.length;
  for (let t = 0; t < T; t += STEP) { const M = s.hand, f = s.foes.longhand, me = g.me(g.bots[0]);
    if (M && drum === null) drum = +t.toFixed(1); if (f && up === null) up = t; if (f && modes[modes.length - 1] !== f.mode) modes.push(f.mode); if (drum !== null && !M && end === null) end = t;
    if (me.st === 'hidden' && (how === 'leave' || how === 'late' || how === 'run') && M && (how === 'leave' ? M.t > 1.6 : f?.mode === 'feel' && f.modeT > 2.5)) { g.intent(g.bots[0], { t: 'use', id: 'core:unhide' }); outAt = t; }
    if (how === 'early' && me.st === 'hidden' && t > 12) { g.intent(g.bots[0], { t: 'use', id: 'core:unhide' }); }
    const swirl = f ? { x: f.x + Math.cos(s.t * 2) * 1.6, y: f.y, z: f.z + Math.sin(s.t * 2) * 1.6 } : null, away = g.sim.api.world.path(at, { x: at.x - Math.sin(r) * 6, y: at.y, z: at.z - Math.cos(r) * 6 }, s) || [];
    g.step((b, p) => { if (how === 'stamp' && b.i === 1) return g.walk(b, away[Math.min(away.length - 1, 14)] || at); if (outAt !== null && b.i === 0) return how === 'run' && swirl ? g.walk(b, swirl, { sprint: true }) : g.walk(b, away[away.length - 1] || at, { sneak: how === 'late' }); return {}; }); if (how === 'stamp' && f && Math.round(s.t * 20) % 20 === 0) g.intent(g.bots[1], { t: 'emote', k: 'scream' });
    if (s.foes.hush?.vis && came === null && s.catches.length) came = t; }
  const E = g.ev.slice(n0); knocks = E.filter(e => e.k === 'hand_knock').length; drums = E.filter(e => e.k === 'hand_drum').length; thrown = E.filter(e => e.t === 'scare' && e.k === 'hit').length;
  return { n, how, known, hide, step, drum, drums, up: up && +(up - drum).toFixed(1), modes: modes.join(' '), knocks, thrown, caught: s.catches.map(c => c.by).join(), hush: came !== null, over: end && +(end - drum).toFixed(1), learnt: s.flags.lesson_longhand || 0 };
}
const say = r => (console.log(JSON.stringify(r)), r);
for (const n of [1, 3]) { const a = say(night({ n, how: 'leave' })); assert.ok(a.drum >= 21 && a.drum <= 27); assert.equal(a.caught, ''); assert.equal(a.thrown, 0); assert.equal(a.knocks, 3); assert.ok(a.drums >= 4);
  const b = say(night({ n, how: 'late' })); assert.equal(b.caught + b.thrown, '0', 'creep away and it never knows'); const c = say(night({ n, how: 'run' })); assert.equal(c.thrown, 1, 'run about beside it and it has your ankle'); assert.ok(!c.caught.includes('longhand'));
  const d = say(night({ n, how: 'stay' })); assert.equal(d.caught, 'longhand'); assert.ok(n === 1 || d.hush, 'she comes for you'); const e = say(night({ n, how: 'stay', known: 0, T: 62 })); assert.equal(e.caught, ''); assert.equal(e.thrown, 1); assert.ok(e.learnt); const f = say(night({ n, how: 'early' })); assert.equal(f.drum, null); }
const plain = night({ n: 2, how: 'stay' }), st = say(night({ n: 2, how: 'stamp' })); assert.ok(st.over > plain.over + 2, 'a friend can buy you time');
for (const step of ['a1_dining', 'a2_sneak', 'a4_lamps']) assert.equal(night({ step, how: 'stay' }).drum, null, step); assert.ok(night({ step: 'a5_books', how: 'leave' }).drum);
for (const hide of Object.keys(ANCHORS).filter(k => ANCHORS[k].type === 'hide' && !ANCHORS[k].small && !ANCHORS[k].needs && !/^(mz|ce|gh|ba)_/.test(k))) say(night({ hide, how: 'leave', T: 42 })); console.log('longhand ok');
