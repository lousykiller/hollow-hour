// The cutscene player. The sim says which scene is on and since when; this plays the same picture on every phone.
// createCinema({ render, audio, ui, line, send }) -> { update(view, dt) -> the view to draw, on, T, seek(T) }
// While a scene is on, the returned view has: cine:true, shot:{pos,look,fov,roll}, and a state whose players are the cast. The caller hides the live actors and draws that view.
// A stage is render/cine/stage/<scene>.js: default (c) => { cast, shots, state?(T,S), tick?(T,dt), screen?(T) }.
import * as THREE from 'three';
import { createCharacter } from '../characters/index.js';
import { getWorld } from '../../sim/index.js';
import { SCENES, sayLen } from '../../shared/scenes.js';
import { createCineUI } from '../../ui/cine.js';
import { clamp, pathAt, shotAt, stepAt, keyLight } from './kit.js';
import intro from './stage/intro.js';
import title from './stage/title.js';
import power from './stage/power.js';
import truth from './stage/truth.js';
import odette from './stage/odette.js';
import lift from './stage/lift.js';

export const STAGES = { intro, title, power, truth, truth_free: truth, odette, odette_ger: odette, lift };
const SEEN = 'hh.scenes', seenIt = k => { try { return (localStorage.getItem(SEEN) || '').split(',').includes(k); } catch { return false; } }, markSeen = k => { try { if (!seenIt(k)) localStorage.setItem(SEEN, [localStorage.getItem(SEEN), k].filter(Boolean).join(',')); } catch { /* private mode */ } };
const FRIENDS = ['milo', 'sage', 'dex', 'ivy'];

export function createCinema({ render, actors, audio, ui, line, send, host }) {
  const screen = createCineUI(host, { onSkip: on => send({ t: 'skip', on }) });
  let on = null, after = 0, lights = [], hereT = 0;
  render.onFrame((view, dt, ctx) => { if (view.cine) for (const l of lights) ctx.pointHint(...l); });

  function open(view) {
    const sc = view.state.scene, make = STAGES[sc.k]; if (!make) return null;
    screen.clear(); audio.score?.warm(SCENES[sc.k].cues.filter(c => c[1] === 'music' && c[2]).map(c => c[2]));
    const party = Object.entries(view.state.players).filter(([, p]) => p.st !== 'away').sort((a, b) => a[1].slot - b[1].slot).map(([pid, p]) => ({ pid, char: p.char, variant: p.variant || 0, slot: p.slot, name: (p.name || '').trim(), wear: p.wear, me: pid === view.me }));
    const group = new THREE.Group(); render.scene.add(group);
    const c = { k: sc.k, data: sc.data || {}, THREE, group, render, actors, party, state: view.state, me: party.find(p => p.me), out: FRIENDS.filter(k => !party.some(p => p.char === k)), dur: SCENES[sc.k].dur, talk: {}, text: (id, ev) => line(id, ev).text, playedBy: k => party.find(p => p.char === k && p.me) || party.find(p => p.char === k),
      own: [], keep(o) { this.own.push(o); return o; }, light: (x, y, z, color, power, range) => lights.push([x, y, z, color, power, range]), marks: {}, T: 0 };
    const s = { k: sc.k, c, T: 0, last: -0.001, actors: {}, heads: {}, wait: true, cut: 0 };
    c.marks = s.heads; c.head = id => s.heads[id] || [0, 1.45, 0]; c.anchor = (id, n) => { const a = s.actors[id]; return a?.ch.root.visible ? a.ch.getAnchor(n) : null; }; c.root = id => s.actors[id]?.ch.root;
    on = s; s.pose = {}; s.stage = make(c); const Q = render.quality;
    for (const [id, a] of Object.entries(s.stage.cast)) { const ch = createCharacter(a.kind || id, { variant: a.variant || 0, quality: Q }); if (a.wear) ch.setHat?.(a.wear); render.scene.add(ch.root); s.actors[id] = { ch, a }; }
    for (const [id] of Object.entries(s.actors)) pose(s, id, 0, 0.016);
    return s;
  }
  function close() { if (!on) return; render.renderer.domElement.style.filter = ''; for (const { ch } of Object.values(on.actors)) { render.scene.remove(ch.root); ch.dispose?.(); } render.scene.remove(on.c.group); for (const o of on.c.own) o.dispose?.(); audio.stopLoop?.('cine'); on = null; lights = []; }

  /** Put one actor where the clock says, and move them on by dt. */
  function pose(s, id, T, dt) {
    const { ch, a } = s.actors[id], act = a.acts ? stepAt(a.acts, T)[1] : {}, p = pathAt(a.path, T), h = s.heads[id] ||= [0, 1.45, 0];
    const seen = (a.from ?? 0) <= T && T < (a.to ?? 1e9) && !act.gone; ch.root.visible = seen;
    const y = act.y ?? a.y ?? (Math.max(0, getWorld().groundAt(p.x, 1, p.z)) || 0), look = typeof act.look === 'string' ? s.heads[act.look] : act.look;
    const anim = act.anim || (p.speed > 3 ? 'run' : p.speed > 0.15 ? 'walk' : 'idle');
    s.pose[id] = { char: a.kind || id, x: p.x, y, z: p.z, yaw: act.yaw !== undefined ? act.yaw * Math.PI / 180 : p.yaw, pitch: act.pitch || 0, st: 'ok', torch: act.torch ? 1 : 0, beam: act.beam, room: getWorld().roomAt(p.x, y + 0.3, p.z), anim };
    if (seen) { ch.setFace(act.face || 'auto'); ch.update(dt, { ...s.pose[id], mode: act.mode, speed: p.speed, look: look && { x: look[0], y: look[1], z: look[2] }, talk: T < (s.c.talk[id] || 0) ? 1 : 0, lit: act.lit ?? 0.9, scared: act.scared, open: act.open, bound: act.bound }); const w = ch.headWorld(_v); h[0] = w.x; h[1] = w.y; h[2] = w.z; } else delete s.pose[id];
  }
  const _v = new THREE.Vector3();

  function cues(s, from, to) {
    for (const [t, kind, key, o = {}] of SCENES[s.k].cues) {
      if (t <= from || t > to) continue; if (o.if === 'shut' && !s.c.out.length) continue;
      const late = to - t; if (late > 1 && kind !== 'music' && kind !== 'say' && kind !== 'loop') continue;
      if (kind === 'music') audio.music(key, { fade: o.fade, g: o.g });
      else if (kind === 'sfx') audio.sfx(key, { ...(o.at ? { x: o.at[0], y: o.at[1], z: o.at[2] } : {}), vol: o.vol, rate: o.rate });
      else if (kind === 'cue') audio.cue?.(key, { ...(o.at ? { x: o.at[0], y: o.at[1], z: o.at[2] } : {}), vol: o.vol, rate: o.rate });
      else if (kind === 'loop') key ? audio.loop?.(key, 'cine', { vol: o.vol }) : audio.stopLoop?.('cine');
      else if (kind === 'shake') render.shake(key);
      else if (kind === 'say') {
        const who = o.who || (s.stage.speaker?.(key)), l = line(key, who ? { who, char: who } : {}), secs = audio.voiceSecs?.(l) || sayLen(l.text); if (late > secs * 0.5) continue;
        s.c.talk[who || l.who] = t + secs - 0.2; ui.say({ ...l, radio: o.radio, now: true, dur: Math.max(l.dur || 0, secs + 0.3) });
      }
    }
  }

  function update(view, dt) {
    const sc = view.state?.scene;
    if (on && (!sc || sc.k !== on.k)) { const k = on.k; if (on.T > 3) markSeen(k); const soft = on.stage.handover && !on.cut; if (on.cut) { ui.hush?.(); audio.hushVoices?.(); } if (soft) render.rig.release(render.camera, on.stage.handover); close(); audio.music(view.state.flags.music || 'explore1'); after = soft ? 0 : 1; screen.end(k === 'intro' ? line('in_goal').text : '', soft); return { ...view, snap: true }; }
    if (!sc || !STAGES[sc.k]) { if (after > 0) { after -= dt; screen.fade(clamp(after)); } screen.idle(dt); return view; }
    const s = on || open(view), D = sc.data || {}, first = s.wait && !D.wait;
    if (D.wait) { if ((hereT -= dt) < 0) { hereT = 1; send({ t: 'here', seen: seenIt(sc.k) ? 1 : 0 }); } }
    else { // ride our own clock, eased toward the host's
      const host = view.hostT - sc.t0; s.T = first || Math.abs(host - s.T) > 0.5 ? host : s.T + dt + (host - s.T) * Math.min(1, dt * 2); if (first) s.last = s.T > 2 ? s.T - 0.1 : -0.001; s.wait = false;
    }
    const T = clamp(s.T, 0, s.c.dur); if (!D.wait) { if (!D.cut) cues(s, s.last, T); s.last = Math.max(s.last, T); }
    s.cut = D.cut ? Math.min(1, s.cut + dt / 0.4) : 0;
    const v = picture(s, view, T, dt);
    const need = Object.entries(view.state.players).filter(([id, p]) => p.st === 'scene' && !D.seen?.[id]), voters = need.length, votes = need.filter(([id]) => D.skip?.[id]).length; // friends who have seen it are happy to skip
    screen.show({ ...s.stage.screen?.(T), waiting: D.wait ? Object.values(view.state.players).filter(p => p.st !== 'away').length > 1 : false, black: D.wait ? 1 : Math.max(s.cut, s.stage.fade?.(T) || 0), skip: !D.wait && !D.cut && SCENES[s.k].skip && T > 1.5 && T < s.c.dur - 2 ? { votes, voters, mine: !!D.skip?.[view.me] } : null }, dt);
    return { ...v, snap: first };
  }
  function picture(s, view, T, dt) {
    lights = []; s.pose = {}; for (const id in s.actors) pose(s, id, T, dt);
    const cam = shotAt(s.stage.shots, T, s.c.dur, { aspect: render.camera.aspect, calm: view.reduceMotion }); s.shot = cam;
    const S = { ...view.state, foes: {}, npcs: {}, doors: { ...view.state.doors }, lights: { ...view.state.lights }, players: {} };
    for (const id in s.pose) S.players['cine_' + id] = s.pose[id].beam === 0 ? { ...s.pose[id], torch: 0 } : s.pose[id]; // beam:0 keeps the flashlight in the hand but its glare out of a close shot
    const grade = s.stage.grade?.(T) || '', cv = render.renderer.domElement; if (cv.style.filter !== grade) cv.style.filter = grade;
    s.stage.state?.(T, S, view); s.stage.tick?.(T, dt, cam, view);
    const key = typeof cam.s.key === 'function' ? cam.s.key(cam.u, T) : cam.s.key, p = cam.shot.pos;
    S.players.cine_key = key ? { ...keyLight(key[0], key[1]), room: cam.s.room || s.stage.room } : { x: p[0], y: Math.max(0.6, p[1] - 1), z: p[2], st: 'cine', yaw: 0, pitch: 0, room: cam.s.room || s.stage.room };
    audio.listener?.(p[0], p[1], p[2], Math.atan2(-(cam.shot.look[0] - p[0]), -(cam.shot.look[2] - p[2])));
    return { ...view, state: S, me: 'cine_key', cine: true, shot: cam.shot, windows: s.stage.windows?.(T), prompts: [], interact: null, fear: s.stage.fear?.(T) || 0, sleep: 0, fade: 0, chase: null };
  }
  return { update, get on() { return !!on; }, get T() { return on?.T ?? null; }, screen, close,
    /** Dev: the line being spoken at T, if any. */
    line(k, T) { for (const [t, kind, key, o = {}] of SCENES[k].cues) if (kind === 'say' && T >= t && !(o.if === 'shut' && !on?.c.out.length)) { const who = o.who || on?.stage.speaker?.(key), l = line(key, who ? { who, char: who } : {}); if (T < t + (audio.voiceSecs?.(l) || sayLen(l.text))) return l; } return null; },
    /** Dev and tests: draw scene k at time T with nothing running. view needs state.players and me. */
    still(k, T, view, steps = 12) { if (on && on.k !== k) close(); view.state.scene = { k, t0: 0, dur: SCENES[k].dur, data: {} }; const s = on || open(view); let v; for (let i = steps; i >= 0; i--) v = picture(s, view, clamp(T - i / 30, 0, 1e9), 1 / 30); s.T = T; screen.show({ ...s.stage.screen?.(T), black: s.stage.fade?.(T) || 0, skip: SCENES[k].skip ? { votes: 0, voters: 1 } : null }, 9); return { ...v, snap: true }; } };
}
