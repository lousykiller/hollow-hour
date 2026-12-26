// The cutscene player. The sim says which scene is on and since when; this plays the same picture on every phone.
// createCinema({ render, audio, ui, line, send }) -> { update(view, dt) -> the view to draw, on, T, seek(T) }
// While a scene is on, the returned view has: cine:true, shot:{pos,look,fov,roll}, and a state whose players are the cast. The caller hides the live actors and draws that view.
// A stage is render/cine/stage/<scene>.js: default (c) => { cast, shots, state?(T,S), tick?(T,dt), screen?(T) }.
import * as THREE from 'three';
import { createCharacter, ghostly } from '../characters/index.js';
import { getWorld } from '../../sim/index.js';
import { SCENES, sceneOf, castOf, holds, sayLen } from '../../shared/scenes.js';
import { createCineUI } from '../../ui/cine.js';
import { clamp, pathAt, shotAt, stepAt, keyLight } from './kit.js';
import intro from './stage/intro.js';
import title from './stage/title.js';
import power from './stage/power.js';
import truth from './stage/truth.js';
import odette from './stage/odette.js';
import lift from './stage/lift.js';
import memory from './stage/memory.js';
import found from './stage/found.js';
import years from './stage/years.js';
import morning from './stage/morning.js';
import minute from './stage/minute.js';
import van from './stage/van.js';
import { overFirst, overCookRun, overCook, overNettle, overCarry, overThorne, overLatch } from './stage/over.js';
import { cookAgain } from './stage/kitchen.js';
import { meetNettle, meetThorne, meetLatch } from './stage/meet.js';

const when = (w, c) => holds(w, { shut: c.out.length > 0, ger: c.state.flags?.gerald_found, cast: c.party.map(p => p.char) });
const SOON = { suet: ['suet'], nettle: ['nettle', 'pip'], thorne: ['thorne'], latch: ['latch', 'pip'], wren: ['wren'] };
export const STAGES = { cook_again: cookAgain, meet_nettle: meetNettle, meet_thorne: meetThorne, meet_latch: meetLatch, over_first: overFirst, over_nettle: overNettle, over_carry: overCarry, over_thorne: overThorne, over_latch: overLatch, over_cook_run: overCookRun, over_cook: overCook, intro, title, power, truth, truth_free: truth, odette, odette_ger: odette, lift, wren_found: found, years, morning, minute, home: van, van, replay_suet: memory, replay_nettle: memory, replay_thorne: memory, replay_latch: memory };
const SEEN = 'hh.scenes', seenIt = k => { try { return (localStorage.getItem(SEEN) || '').split(',').includes(k); } catch { return false; } }, markSeen = k => { try { if (!seenIt(k)) localStorage.setItem(SEEN, [localStorage.getItem(SEEN), k].filter(Boolean).join(',')); } catch { /* private mode */ } };
const SETTLE = 0.35; // seconds of black after a scene: the players have just been put where it leaves them, and their own camera gets there behind it, unseen
const FRIENDS = ['dex', 'milo', 'sage', 'ivy']; // the first of them who was shut out speaks for the rest. It is Dex's sister in there

export function createCinema({ render, actors, audio, ui, line, send, host }) {
  const screen = createCineUI(host, { onSkip: on => send({ t: 'skip', on }) });
  let on = null, after = 0, lights = [], hereT = 0;
  render.onFrame((view, dt, ctx) => { if (view.cine || on?.stage.free) for (const l of lights) ctx.pointHint(...l); });

  function open(view) {
    const sc = view.state.scene, make = STAGES[sc.k]; if (!make) return null;
    const say = sceneOf(sc.k, sc.data); screen.clear(); audio.warmLines?.(say.cues.filter(c => c[3]?.p !== undefined || c[1] === 'voice').map(c => ({ id: c[2], char: c[3]?.who }))); audio.warmFx?.(say.cues.filter(c => c[1] === 'sfx').map(c => c[2])); audio.score?.warm(say.cues.filter(c => (c[1] === 'music' || c[1] === 'cue') && c[2]).map(c => c[2]));
    const party = Object.entries(view.state.players).filter(([, p]) => p.st !== 'away').sort((a, b) => a[1].slot - b[1].slot).map(([pid, p]) => ({ pid, char: p.char, variant: p.variant || 0, slot: p.slot, name: (p.name || '').trim(), wear: p.wear, me: pid === view.me }));
    const group = new THREE.Group(); render.scene.add(group);
    const c = { k: sc.k, data: sc.data || {}, THREE, group, render, actors, party, state: view.state, me: party.find(p => p.me), out: FRIENDS.filter(k => !party.some(p => p.char === k)), dur: say.dur, at: say.at, talk: {}, text: (id, ev) => line(id, ev).text, playedBy: k => party.find(p => p.char === k && p.me) || party.find(p => p.char === k),
      own: [], keep(o) { this.own.push(o); return o; }, light: (x, y, z, color, power, range) => lights.push([x, y, z, color, power, range]), marks: {}, T: 0 };
    const s = { k: sc.k, say, c, T: 0, last: -0.001, actors: {}, heads: {}, soft: {}, gaze: {}, foot: {}, pre: 0, wait: true, cut: 0 };
    c.marks = s.heads; c.head = id => s.soft[id] || s.heads[id] || [0, 1.45, 0]; /* where to point a camera: their head without the bob of it */ c.anchor = (id, n) => { const a = s.actors[id]; return a?.ch.root.visible ? a.ch.getAnchor(n) : null; }; c.root = id => s.actors[id]?.ch.root;
    on = s; s.pose = {}; s.stage = make(c); const Q = render.quality;
    for (const [id, a] of Object.entries(s.stage.cast)) { const kind = a.kind || id, ch = !a.variant && pool.get(kind) || createCharacter(kind, { variant: a.variant || 0, quality: Q }); pool.delete(kind); if (a.wear) ch.setHat?.(a.wear); if (a.gold) ghostly(ch, 0xffc070, 0); ch.root.visible = false; render.scene.add(ch.root); s.actors[id] = { ch, a }; }
    for (const [id] of Object.entries(s.actors)) pose(s, id, 0, 0.016);
    return s;
  }
  function close() { if (!on) return; render.renderer.domElement.style.filter = ''; for (const { ch } of Object.values(on.actors)) { render.scene.remove(ch.root); ch.dispose?.(); } render.scene.remove(on.c.group); for (const o of on.c.own) o.dispose?.(); audio.stopLoop?.('cine'); on = null; lights = []; }

  /** Put one actor where the clock says, and move them on by dt. */
  function pose(s, id, T, dt) {
    const { ch, a } = s.actors[id], act = a.acts ? stepAt(a.acts, T)[1] : {}, p = pathAt(a.path, T), h = s.heads[id] ||= [0, 1.45, 0]; if (a.yaw) p.yaw = a.yaw(T);
    const seen = (a.from ?? 0) <= T && T < (a.to ?? 1e9) && !act.gone; ch.root.visible = seen;
    const y = act.y ?? a.y ?? climb(s, id, p, Math.max(0, getWorld().groundAt(p.x, 1, p.z)) || 0, dt), look = typeof act.look === 'string' ? s.heads[act.look] : act.look;
    const anim = act.anim || (p.speed > 3 ? 'run' : p.speed > 0.15 ? 'walk' : 'idle');
    s.pose[id] = { char: a.kind || id, x: p.x, y, z: p.z, yaw: act.yaw !== undefined ? act.yaw * Math.PI / 180 : p.yaw, pitch: act.pitch || 0, st: 'ok', torch: act.torch ? 1 : 0, beam: act.beam, room: getWorld().roomAt(p.x, y + 0.3, p.z), anim };
    if (seen) { if (a.gold) ghostly(ch, 0xffc070, s.stage.gold(T, id)); ch.setFace(act.face || 'auto'); ch.update(dt, { ...s.pose[id], mode: act.mode, speed: p.speed, look: gaze(s, id, look, p, y, h, dt), talk: T < (s.c.talk[id] || 0) ? audio.mouth?.(a.voice || a.kind && a.kind !== 'hush' ? a.kind : id === 'her' ? 'odette' : id) ?? 0.8 : 0, lit: act.lit ?? 0.9, scared: act.scared, open: act.open, bound: act.bound, strings: act.strings, cleaver: act.cleaver, raise: act.raise, mirth: act.mirth, tug: act.tug, pose: act.pose, sniff: act.sniff, tell: act.tell }); const w = ch.headWorld(_v); h[0] = w.x; h[1] = w.y; h[2] = w.z; const q = s.soft[id], k = 1 - Math.exp(-dt * 4.5); if (!q || Math.hypot(h[0] - q[0], h[1] - q[1], h[2] - q[2]) > 0.8) s.soft[id] = [...h]; else for (let i = 0; i < 3; i++) q[i] += (h[i] - q[i]) * k; } else delete s.pose[id];
  }
  const _v = new THREE.Vector3();
  /** Steps and porches are walked up, not jumped onto. */
  function climb(s, id, p, y, dt) { const q = s.foot[id]; if (!q || Math.hypot(p.x - q.x, p.z - q.z) > 0.8) { s.foot[id] = { x: p.x, z: p.z, y }; return y; } q.x = p.x; q.z = p.z; q.y += (y - q.y) * (1 - Math.exp(-dt * 9)); return q.y; }
  /** Eyes and heads travel to the next thing to look at, they never jump to it. */
  function gaze(s, id, look, p, y, h, dt) {
    const g = s.gaze[id], tall = Math.max(0.4, h[1] - y); let a = 0, b = 0; if (look) { const dx = look[0] - p.x, dz = look[2] - p.z; a = Math.atan2(-dx, -dz) - p.yaw; a = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.3, 1.3); b = clamp(Math.atan2(look[1] - y - tall, Math.max(0.2, Math.hypot(dx, dz))), -0.9, 0.9); }
    const q = g || (s.gaze[id] = { a, b, x: p.x, z: p.z }); if (Math.hypot(p.x - q.x, p.z - q.z) > 0.8) { q.a = a; q.b = b; } q.x = p.x; q.z = p.z; const k = 1 - Math.exp(-dt * 8); q.va = (q.va || 0) + ((a - q.a) * k - (q.va || 0)) * Math.min(1, dt * 20); q.a += q.va; q.b += (b - q.b) * k;
    if (!look && Math.abs(q.a) < 0.02 && Math.abs(q.b) < 0.02) return null; return { x: p.x - Math.sin(p.yaw + q.a) * 4, y: y + tall + Math.tan(q.b) * 4, z: p.z - Math.cos(p.yaw + q.a) * 4 };
  }

  function cues(s, from, to) {
    for (const [t, kind, key, o = {}] of s.say.cues) {
      if (t <= from || t > to) continue; if (o.if && !when(o.if, s.c)) continue;
      const late = to - t; if (late > 1 && kind !== 'music' && kind !== 'say' && kind !== 'loop') continue; const me = o.p !== undefined ? 'p' + o.p : null;
      if (kind === 'music') audio.music(key, { fade: o.fade, g: o.g });
      else if (kind === 'sfx') audio.sfx(key, { ...(o.at ? { x: o.at[0], y: o.at[1], z: o.at[2] } : {}), vol: o.vol, rate: o.rate });
      else if (kind === 'cue') audio.cue?.(key, { ...(o.at ? { x: o.at[0], y: o.at[1], z: o.at[2] } : {}), vol: o.vol, rate: o.rate });
      else if (kind === 'loop') key ? audio.loop?.(key, 'cine', { vol: o.vol }) : audio.stopLoop?.('cine');
      else if (kind === 'shake') render.shake(key);
      else if (kind === 'voice') { const l = line(key, {}), secs = audio.speak?.(l, { vol: o.vol, wet: o.wet, from: o.from, dur: o.dur, fade: o.fade }) || sayLen(l.text); if (me) s.c.talk[me] = t + secs - 0.1; }
      else if (kind === 'say') {
        const who = o.who || (s.stage.speaker?.(key)), l = line(key, { r: o.r, ...(who ? { who, char: who } : {}) }), secs = o.secs || audio.voiceSecs?.(l) || sayLen(l.text); if (late > secs * 0.5) continue;
        s.c.talk[me || s.stage.lips?.(key) || who || l.who] = t + secs - 0.2; ui.say({ ...l, radio: o.radio, quiet: o.quiet, keep: o.keep, now: true, dur: Math.max(l.dur || 0, secs + 0.3), ...(o.tight ? { ends: secs + 0.1 } : {}) });
      }
    }
  }

  function update(view, dt) {
    const sc = view.state?.scene;
    if (on && (!sc || sc.k !== on.k)) { const k = on.k; if (on.T > 3) markSeen(k); if (on.T > on.c.dur - 2.5 && !on.cut) markSeen(k + ':whole'); const soft = on.stage.handover && !on.cut; if (on.stage.free) { close(); audio.music(view.state.flags.music || 'explore1'); return view; } if (on.cut) { ui.hush?.(); audio.hushVoices?.(); } if (soft) render.rig.release(render.camera, on.stage.handover); close(); audio.music(view.state.flags.music || 'explore1'); after = soft ? 0 : 1 + SETTLE; screen.end(k === 'intro' ? line('in_goal').text : '', soft); return { ...view, snap: true }; }
    if (!sc || !STAGES[sc.k]) { if (after > 0) { const set = after > 1; after -= dt; screen.fade(clamp(after)); if (set && !sc && view.state) { screen.idle(dt); return { ...view, snap: true }; } } screen.idle(dt); if (view.state && !sc) ahead(view.state, dt); return view; }
    const s = on || open(view), D = sc.data || {}, first = s.wait && !D.wait; if (s.stage.free) return room(s, view, dt);
    if (D.wait) { s.T = s.stage.shots[s.pre]?.t + 0.3 || 0; if (s.pre < s.stage.shots.length) s.pre++; /* behind the black, draw every shot once, so nothing has to be built when it is time to look */ else if ((hereT -= dt) < 0) { hereT = 1; send({ t: 'here', seen: seenIt(sc.k) ? 1 : 0, whole: seenIt(sc.k + ':whole') ? 1 : 0 }); } }
    else { // ride our own clock, eased toward the host's
      const host = view.hostT - sc.t0; s.T = first || Math.abs(host - s.T) > 0.5 ? host : s.T + dt * (1 + clamp((Math.abs(host - s.T) > 0.1 ? host - s.T : 0) * 1.5, -0.3, 0.3)); if (first) s.last = s.T > 2 ? s.T - 0.1 : -0.001; s.wait = false;
    }
    const T = clamp(s.T, 0, s.c.dur); if (!D.wait) { if (!D.cut) cues(s, s.last, T); s.last = Math.max(s.last, T); }
    s.cut = D.cut ? Math.min(1, s.cut + dt / 0.4) : 0;
    const v = picture(s, view, T, dt);
    const need = Object.entries(view.state.players).filter(([id, p]) => p.st === 'scene' && !D.seen?.[id]), voters = need.length, votes = need.filter(([id]) => D.skip?.[id]).length; // friends who have seen it are happy to skip
    screen.show({ ...s.stage.screen?.(T), waiting: D.wait ? Object.values(view.state.players).filter(p => p.st !== 'away').length > 1 : false, black: D.wait ? 1 : Math.max(s.cut, s.stage.fade?.(T) || 0), skip: !D.wait && !D.cut && SCENES[s.k].skip && T > 1.5 && T < s.c.dur - 2 ? { votes, voters, mine: !!D.skip?.[view.me] } : null }, dt);
    return { ...v, snap: first };
  }
  /** Memories start on the touch of a hand, so whoever is in the next one is made ahead of time: one at a time, while nothing is chasing anybody. */
  const pool = new Map(); let poolT = 0;
  function ahead(S, dt) {
    if ((poolT -= dt) > 0 || S.lobby || S.chase || S.boss) return; poolT = 1.5; const C = S.puz?.case || {}, want = new Set();
    for (const id in SOON) if (id === 'wren' ? S.step === 'a3_wren' && !S.flags.wren_found : C[id]?.truth && !C[id].replay) for (const k of SOON[id]) want.add(k);
    for (const [k, ch] of pool) if (!want.has(k)) { pool.delete(k); render.scene.remove(ch.root); ch.dispose?.(); }
    for (const k of want) if (!pool.has(k)) { const ch = createCharacter(k, { variant: 0, quality: render.quality }); if (k !== 'wren') ghostly(ch, 0xffc070, 0); pool.set(k, ch); render.prepare?.(ch.root); return; }
  }
  /** A scene that happens in the room: the actors play it, and every player watches with their own eyes. */
  function room(s, view, dt) {
    const T = s.T = clamp(view.hostT - view.state.scene.t0, 0, s.c.dur); cues(s, s.last, T); s.last = T; s.wait = false; inRoom(s, view, T, dt); return view;
  }
  function inRoom(s, view, T, dt) { lights = []; s.pose = {}; for (const id in s.actors) pose(s, id, T, dt); s.stage.tick?.(T, dt, null, view); }
  function picture(s, view, T, dt) {
    if (s.stage.free) { inRoom(s, view, T, dt); const [pos, look, fov] = s.stage.seen; s.shot = { i: 0, shot: { pos, look, fov } }; return { ...view, me: 'cine_key', cine: true, shot: { pos, look, fov }, state: { ...view.state, players: { cine_key: { x: pos[0], y: pos[1] - 1.4, z: pos[2], st: 'cine', yaw: 0, pitch: 0, room: s.stage.room } } }, prompts: [], interact: null, fear: 0, sleep: 0, fade: 0, chase: null }; }
    lights = []; s.pose = {}; for (const id in s.actors) pose(s, id, T, dt);
    const cam = shotAt(s.stage.shots, T, s.c.dur, { aspect: render.camera.aspect, calm: view.reduceMotion }), cut = !s.shot || s.shot.i !== cam.i; s.shot = cam;
    const S = { ...view.state, foes: {}, npcs: {}, doors: { ...view.state.doors }, lights: { ...view.state.lights }, players: {} };
    for (const id in s.pose) S.players['cine_' + id] = s.pose[id].beam === 0 ? { ...s.pose[id], torch: 0 } : s.pose[id]; // beam:0 keeps the flashlight in the hand but its glare out of a close shot
    const grade = s.stage.grade?.(T) || '', cv = render.renderer.domElement; if (cv.style.filter !== grade) cv.style.filter = grade;
    s.stage.state?.(T, S, view); s.stage.tick?.(T, dt, cam, view);
    const key = typeof cam.s.key === 'function' ? cam.s.key(cam.u, T) : cam.s.key, p = cam.shot.pos;
    S.players.cine_key = key ? { ...keyLight(...key), room: cam.s.room || s.stage.room } : { x: p[0], y: Math.max(0.6, p[1] - 1), z: p[2], st: 'cine', yaw: 0, pitch: 0, room: cam.s.room || s.stage.room };
    audio.listener?.(p[0], p[1], p[2], Math.atan2(-(cam.shot.look[0] - p[0]), -(cam.shot.look[2] - p[2])));
    return { ...view, state: S, me: 'cine_key', cine: true, cut, crowd: s.stage.crowd, glow: cam.s.glow ?? s.stage.glow ?? 0.6 /* a face close to the lens must keep its shape */, shot: cam.shot, windows: s.stage.windows?.(T), bolt: s.stage.bolt?.(T), dark: s.stage.dark?.(T), prompts: [], interact: null, fear: s.stage.fear?.(T) || 0, sleep: 0, fade: 0, chase: null };
  }
  return { /** Dev: where everything is right now. */ probe: () => on && { cuts: on.stage.shots?.map(s => s.t), shot: on.shot?.i, cam: [...on.shot.shot.pos, ...on.shot.shot.look, on.shot.shot.fov], who: Object.fromEntries(Object.entries(on.actors).filter(([, { ch }]) => ch.root.visible).map(([id, { ch }]) => { const w = ch.headWorld(_v), r = [w.x, w.y, w.z], a = ch.getAnchor?.('hand'); if (a) { a.updateWorldMatrix(true, false); a.getWorldPosition(_v); r.push(_v.x, _v.y, _v.z); } return [id, r]; })) },
    update, get on() { return !!on; }, get T() { return on?.T ?? null; }, screen, close,
    /** Dev: the line being spoken at T, if any. */
    line(k, T) { let now = null; for (const [t, kind, key, o = {}] of (on?.k === k ? on.say : SCENES[k]).cues) if (kind === 'say' && T >= t && (!o.if || on && when(o.if, on.c))) { const who = o.who || on?.stage.speaker?.(key), l = line(key, { r: o.r, ...(who ? { who, char: who } : {}) }); now = T < t + (o.secs || audio.voiceSecs?.(l) || sayLen(l.text)) ? l : null; } return now; /* the later one, where somebody is cut off */ },
    /** Dev and tests: draw scene k at time T with nothing running. view needs state.players and me. */
    still(k, T, view, steps = 12, dt = 1 / 30) { if (on && on.k !== k) close(); const data = { ...(SCENES[k].tell ? { cast: castOf(view.state.players) } : {}), ...view.data }; view.state.scene = { k, t0: 0, dur: sceneOf(k, data).dur, data }; const s = on || open(view); let v; view.state.scene.data = s.stage.data || data; for (let i = steps; i >= 0; i--) v = picture(s, view, clamp(T - i * dt, 0, 1e9), dt); s.T = T; screen.show({ ...s.stage.screen?.(T), black: s.stage.fade?.(T) || 0, skip: SCENES[k].skip ? { votes: 0, voters: 1 } : null }, 9); return { ...v, snap: true }; } };
}
