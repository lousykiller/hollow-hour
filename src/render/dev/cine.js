// Cutscene viewer, driven by tools/cine.mjs. window.at(scene, seconds, {party:[['dex','Name'],...], me:0}) draws one moment; window.sheet() is built by the tool.
import '../../style.css';
import { createRender } from '../index.js';
import { createActors } from '../actors.js';
import { createCinema } from '../cine/index.js';
import { createSim } from '../../sim/index.js';
import { createUI } from '../../ui/index.js';
import { createAudio } from '../../audio/index.js';
import { line } from '../../game.js';
import { SCENES, sceneOf } from '../../shared/scenes.js';

const canvas = document.createElement('canvas'), root = document.createElement('div'); canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh'; document.body.append(canvas, root);
const audio = createAudio({ voBase: 'http://vo.local/' }), ui = createUI(root, { audio }), sim = createSim({ settings: {} }); ui.show('hud');
const render = createRender(canvas, { quality: window.QUALITY ?? 1, only: window.ONLY, world: sim.world }); let cinema, actors, key = '', state;
window.at = (k, T, o = {}) => {
  const party = o.party || [['dex', ''], ['milo', '']], id = JSON.stringify([k, party, o.me, o.flags, o.data]);
  if (id !== key) { key = id; cinema.close(); const s = createSim({ settings: {} }); party.forEach(([char, name], i) => s.addPlayer('p' + i, { char, name })); state = s.state; for (const f of o.flags || []) state.flags[f] = 1; for (const p of Object.values(state.players)) p.st = 'scene'; }
  const view = { me: 'p' + (o.me || 0), state, hostT: T, input: {}, data: o.data, reduceMotion: o.calm, reduceFlash: o.calm };
  const v = cinema.still(k, T, view, o.steps); actors.update(v, 0.03, render.camera, render.visibleRooms); if (!o.once) render.update(v, 0.016); render.update({ ...v, snap: false }, 0.03); ui.update({ ...view, prompts: [], project: () => ({ x: 0, y: 0 }) }, o.dt || 0.016); // captions keep time with the film
  const cue = cinema.line(k, T); root.querySelector('.hh-sub').classList.toggle('on', !!cue); if (cue) { root.querySelector('.hh-sub b').textContent = cue.name; root.querySelector('.hh-sub p').textContent = cue.text; }
  const c = render.camera.position; return { ...render.stats(), visible: render.stats().visible.join(), free: render.rig.free(c.x, c.y, c.z) };
};
/** How smooth a scene is: play it frame by frame at a phone's rate and list the biggest jumps in speed between two frames. Metres a second for places, degrees a second for where the camera points. */
window.tale = (k, party) => { const s = sceneOf(k, { cast: party?.map(p => p[0]) }); return { dur: s.dur, at: s.at }; };
window.motion = (k, o, fps = 60, end = window.tale(k, o.party).dur) => {
  cinema.close(); window.at(k === 'title' ? 'power' : 'title', 0.01, { ...o, steps: 0 }); const t0 = performance.now(); window.cinema().close(); cinema.still(k, 0.01, { me: 'p0', state, hostT: 0, input: {}, data: o.data }, 0); console.warn(`opening it took ${(performance.now() - t0).toFixed(0)} ms`); window.at(k, 0.01, { ...o, steps: 0 }); const view = { me: 'p0', state, hostT: 0, input: {}, data: o.data }, out = { cam: [], turn: [], head: [], hand: [], zoom: [] }; let a = null, b = null; const dt = 1 / fps, sub = (p, q, i = 0) => [p[i] - q[i], p[i + 1] - q[i + 1], p[i + 2] - q[i + 2]], len = v => Math.hypot(...v), dir = c => { const v = sub(c, c, 0).map((_, i) => c[i + 3] - c[i]), l = len(v); return v.map(x => x / l); };
  for (let T = 0.02; T < end; T += dt) {
    cinema.still(k, T, view, 0, dt); const c = cinema.probe();
    if (a && b) {
      const jump = (p, q, r, i) => { const u = sub(p, q, i), v = sub(q, r, i); return len(u.map((x, j) => x - v[j])) / dt; };
      if (a.shot === c.shot) { out.cam.push([jump(c.cam, b.cam, a.cam, 0), T]); const [x, y, z] = [dir(c.cam), dir(b.cam), dir(a.cam)]; out.turn.push([len(x.map((v, i) => v - 2 * y[i] + z[i])) / dt * 57.3, T]); out.zoom.push([Math.abs(c.cam[6] - 2 * b.cam[6] + a.cam[6]) / dt, T]); }
      if (a.shot === c.shot) for (const id in c.who) if (b.who[id] && a.who[id] && len(sub(c.who[id], b.who[id])) < 0.5 && len(sub(b.who[id], a.who[id])) < 0.5) { out.head.push([jump(c.who[id], b.who[id], a.who[id], 0), T, id]); if (c.who[id].length > 3) out.hand.push([jump(c.who[id], b.who[id], a.who[id], 3), T, id]); }
    }
    if (o.trace && T > o.trace[0] && T < o.trace[1]) out.log = [...(out.log || []), [T, ...c.cam.slice(0, 3), ...(c.who[o.trace[2]] || [])].map(v => v?.toFixed(3)).join(' ')];
    a = b; b = c;
  }
  if (out.log) { console.warn(out.log.join('\n')); delete out.log; }
  return Object.fromEntries(Object.entries(out).map(([n, l]) => { l.sort((p, q) => q[0] - p[0]); const top = []; for (const e of l) { if (top.length > 7) break; if (!top.some(t => Math.abs(t[1] - e[1]) < 0.3 && t[2] === e[2])) top.push(e); } return [n, { typical: l[l.length >> 1]?.[0], top }]; }));
};
/** The whole scene's sound as a wav, base64: the same cues, heard from the same camera. Call window.at(k, 0, o) first. */
window.sound = async (k, o) => {
  const SR = 44100, S = sceneOf(k, { cast: o.party?.map(p => p[0]) }), c = new OfflineAudioContext(2, Math.ceil(S.dur * SR), SR), a = createAudio({ context: c, voBase: 'http://vo.local/', musicBase: 'http://vo.local/music/' }); await Promise.all([a.loadVoices(), a.score.load()]); a.unlock();
  const cues = S.cues.map(q => { window.at(k, Math.max(0.01, q[0]), { ...o, steps: 0 }); const p = render.camera.position, f = render.camera.getWorldDirection(p.clone()); return { q, ear: [p.x, p.y, p.z, Math.atan2(-f.x, -f.z)], l: q[1] === 'say' ? !q[3]?.quiet && cinema.line(k, q[0] + 0.01) : q[1] === 'voice' ? line(q[2], {}) : null }; });
  await a.pump(1); const times = [...new Set(cues.map(e => Math.max(0.02, e.q[0])))];
  times.forEach((t, i) => c.suspend(t).then(async () => {
    for (const { q: [at, kind, key, p = {}], ear, l } of cues) if (Math.max(0.02, at) === t) { a.listener(...ear); if (kind === 'music') a.music(key, { fade: p.fade, g: p.g }); else if (kind === 'sfx') a.sfx(key, { ...(p.at ? { x: p.at[0], y: p.at[1], z: p.at[2] } : {}), vol: p.vol, rate: p.rate }); else if (kind === 'loop') key ? a.loop(key, 'cine') : a.stopLoop('cine'); else if (kind === 'cue') a.cue(key, { ...(p.at ? { x: p.at[0], y: p.at[1], z: p.at[2] } : {}), vol: p.vol, rate: p.rate }); else if (l) { if (kind === 'say' && !p.keep) a.hushVoices(); a.speak({ ...l, radio: p.radio }, { vol: p.vol }); } }
    await a.pump((times[i + 1] ?? S.dur) + 0.6); c.resume();
  }));
  const b = await c.startRendering(), n = b.length, d = new DataView(new ArrayBuffer(44 + n * 4)), w = (i, s) => [...s].forEach((x, j) => d.setUint8(i + j, x.charCodeAt(0))); w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, SR, true); d.setUint32(28, SR * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  const L = b.getChannelData(0), R = b.getChannelData(1); for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, L[i] * 32767, true); d.setInt16(46 + i * 4, R[i] * 32767, true); }
  let s = ''; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
};
window.render = render; window.cinema = () => cinema;
render.ready.then(async () => { actors = createActors(render); await actors.ready; await audio.loadVoices(); cinema = createCinema({ render, actors, audio, ui, line, send() {}, host: root.querySelector('.hh') }); await document.fonts?.ready; window.READY = true; }).catch(e => console.error(e.stack));
