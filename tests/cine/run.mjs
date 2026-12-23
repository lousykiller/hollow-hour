// node tests/cine/run.mjs : cutscene data and rules, with nothing drawn. The pictures are checked with tools/cine.mjs.
import { SCENES, sayLen } from '../../src/shared/scenes.js'; import { SCRIPT } from '../../src/shared/script.js';
import { SFX } from '../../src/audio/sfx.js'; import { INTENSE } from '../../src/audio/sfx_intense.js'; import { COMEDY } from '../../src/audio/sfx_comedy.js'; import { CINE } from '../../src/audio/sfx_cine.js'; import { TRACKS } from '../../src/audio/music.js';
import { createSim } from '../../src/sim/index.js'; import { WAIT_REST, WAIT_FIRST } from '../../src/sim/features/scenes.js'; import { pathAt, shotAt } from '../../src/render/cine/kit.js'; import { existsSync, readFileSync } from 'node:fs';
let n = 0, bad = 0; const ok = (v, what) => { n++; if (!v) { bad++; console.log('FAIL', what); } };
const score = JSON.parse(readFileSync('public/music/index.json', 'utf8'));
const sounds = { ...SFX, ...INTENSE, ...COMEDY, ...CINE }, vo = existsSync('public/vo/index.json') ? JSON.parse(readFileSync('public/vo/index.json', 'utf8')).lines : {};
for (const [k, s] of Object.entries(SCENES)) for (const way of s.cues.some(q => q[3]?.if) ? ['shut', 'ger', 'noger'] : [null]) { // a cue with an `if` belongs to one telling of the scene; each is checked on its own
  let end = 0, who = null, last = -1;
  for (const [t, kind, key, o = {}] of s.cues) {
    if (o.if && o.if !== way) continue;
    ok(t >= last - 0.001 || kind !== 'say', `${k}: ${key} is out of order`); if (kind === 'say') last = t; ok(t < s.dur, `${k}: ${key} comes after the end`);
    if (kind === 'sfx') ok(sounds[key], `${k}: no sound ${key}`); if (kind === 'music' && key) ok(score.tracks[key] || TRACKS[key], `${k}: no music ${key}`); if (kind === 'cue') ok(score.sounds[key], `${k}: no sound ${key}`);
    if (kind !== 'say') continue; const l = SCRIPT[key]; ok(l, `${k}: no words for ${key}`); if (!l) continue;
    const secs = Math.max(0, ...Object.entries(vo).filter(([id]) => id.startsWith(key + '.')).map(e => e[1][1])) || sayLen(l.text);
    ok(t >= end - (l.who === who ? 0 : o.over || 0.6), `${k}: ${key} at ${t} starts ${(end - t).toFixed(1)} s before the last line is done`); end = t + secs; who = l.who; ok(end <= s.dur, `${k}: ${key} is cut off by the end`);
  }
}
// ---- the rules, in the real sim
const game = (...pids) => { const s = createSim({ seed: 3, settings: { lobby: 1 } }); s.strict = true; pids.forEach((p, i) => s.addPlayer(p, { char: ['dex', 'milo', 'ivy', 'sage'][i], name: '' })); return s; };
const seen = (s, ...pids) => { for (const p of pids) s.state.players[p].seen = s.state.t; }, run = (s, secs, ...awake) => { for (let i = 0; i < secs * 20; i++) { seen(s, ...awake); s.step(); } };
{ const s = game('a', 'b'); s.intent('a', { t: 'start' }); ok(s.state.scene?.k === 'intro' && s.state.scene.data.wait, 'the intro starts and waits'); run(s, 5, 'a'); ok(s.state.t - s.state.scene.t0 < 0.1, 'the clock is held while phones load');
  s.intent('a', { t: 'here' }); run(s, 3, 'a'); ok(s.state.scene.data.wait, 'waits for the second phone'); s.intent('b', { t: 'here' }); run(s, 1, 'a', 'b'); ok(!s.state.scene.data.wait && s.state.t - s.state.scene.t0 > 0.8, 'runs once everyone is here');
  s.intent('a', { t: 'skip' }); run(s, 2, 'a', 'b'); ok(s.state.scene, 'one vote of two is not enough'); s.intent('b', { t: 'skip' }); run(s, 1, 'a', 'b'); ok(!s.state.scene, 'both votes end it'); const p = s.state.players.a; ok(p.st === 'ok' && p.z < 36 && p.z > 31.5 && s.state.flags.gate_shut, 'players stand inside the shut gate'); ok(s.state.step === 'a0_van', 'still act 0'); }
{ const s = game('a', 'b'); s.intent('a', { t: 'start' }); s.intent('a', { t: 'here' }); run(s, WAIT_REST + 1, 'a'); ok(!s.state.scene.data.wait, 'a phone that never loads does not hold the party for ever'); s.intent('a', { t: 'skip' }); run(s, 1, 'a'); ok(!s.state.scene, 'a sleeping phone never blocks a skip'); }
{ const s = game('a', 'b'); s.intent('a', { t: 'start' }); for (const p of 'ab') s.intent(p, { t: 'here' }); run(s, 1, 'a', 'b'); s.intent('a', { t: 'skip' }); s.intent('a', { t: 'skip', on: false }); s.intent('b', { t: 'skip' }); run(s, 1, 'a', 'b'); ok(s.state.scene, 'a vote can be taken back'); s.removePlayer('a'); run(s, 1, 'b'); ok(!s.state.scene, 'leaving does not block it'); }
{ const s = game('a', 'b'); s.intent('a', { t: 'start' }); s.intent('a', { t: 'here', seen: 1 }); s.intent('b', { t: 'here', seen: 0 }); run(s, 1, 'a', 'b'); s.intent('a', { t: 'skip' }); run(s, 2, 'a', 'b'); ok(s.state.scene, 'someone who has seen it cannot skip it for a first-timer'); s.intent('a', { t: 'skip', on: false }); s.intent('b', { t: 'skip' }); run(s, 1, 'a', 'b'); ok(!s.state.scene, 'the only first-timer can skip it alone'); }
{ const s = game('a', 'b'); s.intent('a', { t: 'start' }); for (const p of 'ab') s.intent(p, { t: 'here', seen: 1 }); run(s, 2, 'a', 'b'); ok(s.state.scene, 'nobody asked, so it plays'); s.intent('b', { t: 'skip' }); run(s, 1, 'a', 'b'); ok(!s.state.scene, 'once everyone has seen it, one hold skips'); }
{ const s = game('a'); s.intent('a', { t: 'start' }); run(s, WAIT_FIRST + SCENES.intro.dur + 2); ok(!s.state.scene && s.state.players.a.st === 'ok', 'with nobody watching it simply runs out'); }
{ const s = game('a'); s.intent('a', { t: 'start' }); s.intent('a', { t: 'here' }); run(s, 4, 'a'); s.addPlayer('late', { char: 'ivy' }); ok(s.state.players.late.st === 'scene', 'a late friend joins the scene part way'); const j = JSON.stringify(s.state); ok(createSim({ state: JSON.parse(j) }).state.scene.k === 'intro', 'the scene survives a new host'); }
for (const [whole, short] of [[['a', 'b'], true], [['a'], false]]) { const s = game('a', 'b'); s.intent('a', { t: 'start' }); for (const p of 'ab') s.intent(p, { t: 'here', seen: 1, whole: whole.includes(p) ? 1 : 0 }); run(s, 1, 'a', 'b'); const T = s.state.t - s.state.scene.t0, D = SCENES.intro;
  ok(short ? s.state.scene.data.again && T > D.again && T < D.again + 1.2 : !s.state.scene.data.again && T < 1.2, short ? 'a party that has all watched it starts at the window' : 'one new friend, and everybody sees the whole opening'); if (short) { run(s, D.dur - D.again + 0.5, 'a', 'b'); ok(!s.state.scene && s.state.players.a.st === 'ok', 'the short opening ends where the long one does'); } }
// ---- the little maths
ok(Math.abs(pathAt([[0, 0, 0], [2, 0, -4]], 1).z + 2) < 1e-6 && Math.abs(pathAt([[0, 0, 0], [2, 0, -4]], 1).yaw) < 1e-6, 'walking north faces north'); ok(pathAt([[0, 0, 0], [2, 4, 0]], 9).x === 4 && Math.abs(pathAt([[0, 0, 0], [2, 4, 0]], 9).yaw + Math.PI / 2) < 1e-6, 'stops where the path ends, facing the same way');
const sh = [{ t: 0, pos: [0, 0, 0], look: [0, 0, -1], fov: 40 }, { t: 2, pos: [1, 0, 0], look: [0, 0, -1], fov: 40 }]; ok(shotAt(sh, 1.9, 4).i === 0 && shotAt(sh, 2, 4).i === 1, 'cuts land on time'); ok(shotAt(sh, 1, 4, { aspect: 0.46 }).shot.fov > 60, 'tall phones see wider');
console.log(`${n - bad}/${n} cutscene checks passed`); process.exit(bad ? 1 : 0);
