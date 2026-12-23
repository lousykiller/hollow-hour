// Cutscene viewer, driven by tools/cine.mjs. window.at(scene, seconds, {party:[['dex','Name'],...], me:0}) draws one moment; window.sheet() is built by the tool.
import '../../style.css';
import { createRender } from '../index.js';
import { createActors } from '../actors.js';
import { createCinema } from '../cine/index.js';
import { createSim } from '../../sim/index.js';
import { createUI } from '../../ui/index.js';
import { createAudio } from '../../audio/index.js';
import { line } from '../../game.js';
import { SCENES } from '../../shared/scenes.js';
import { VOICE_OF } from '../../ui/text.js';

const canvas = document.createElement('canvas'), root = document.createElement('div'); canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh'; document.body.append(canvas, root);
const audio = createAudio({ voBase: 'http://vo.local/' }), ui = createUI(root, { audio }), sim = createSim({ settings: {} }); ui.show('hud');
const render = createRender(canvas, { quality: window.QUALITY ?? 1, only: window.ONLY, world: sim.world }); let cinema, actors, key = '', state;
window.at = (k, T, o = {}) => {
  const party = o.party || [['dex', ''], ['milo', '']], id = JSON.stringify([k, party, o.me]);
  if (id !== key) { key = id; cinema.close(); const s = createSim({ settings: {} }); party.forEach(([char, name], i) => s.addPlayer('p' + i, { char, name })); state = s.state; for (const p of Object.values(state.players)) p.st = 'scene'; }
  const view = { me: 'p' + (o.me || 0), state, hostT: T, input: {}, reduceMotion: o.calm, reduceFlash: o.calm };
  const v = cinema.still(k, T, view, o.steps); actors.update(v, 0.03, render.camera, render.visibleRooms); if (!o.once) render.update(v, 0.016); render.update({ ...v, snap: false }, 0.03); ui.update({ ...view, prompts: [], project: () => ({ x: 0, y: 0 }) }, 0.016);
  const cue = cinema.line(k, T); root.querySelector('.hh-sub').classList.toggle('on', !!cue); if (cue) { root.querySelector('.hh-sub b').textContent = cue.name; root.querySelector('.hh-sub p').textContent = cue.text; }
  const c = render.camera.position; return { ...render.stats(), visible: render.stats().visible.join(), free: render.rig.free(c.x, c.y, c.z) };
};
/** The whole scene's sound as a wav, base64: the same cues, heard from the same camera. Call window.at(k, 0, o) first. */
window.sound = async (k, o) => {
  const SR = 44100, S = SCENES[k], c = new OfflineAudioContext(2, Math.ceil(S.dur * SR), SR), a = createAudio({ context: c, voBase: 'http://vo.local/', musicBase: 'http://vo.local/music/' }); await Promise.all([a.loadVoices(), a.score.load()]); a.unlock();
  const say = l => a.speak(l) || a.babble(VOICE_OF[l.who] || l.who, l.text, { radio: l.radio }), cues = S.cues.map(q => { window.at(k, Math.max(0.01, q[0]), { ...o, steps: 0 }); const p = render.camera.position, f = render.camera.getWorldDirection(p.clone()); return { q, ear: [p.x, p.y, p.z, Math.atan2(-f.x, -f.z)], l: q[1] === 'say' ? cinema.line(k, q[0] + 0.01) : null }; });
  await a.pump(1); const times = [...new Set(cues.map(e => Math.max(0.02, e.q[0])))];
  times.forEach((t, i) => c.suspend(t).then(async () => {
    for (const { q: [at, kind, key, p = {}], ear, l } of cues) if (Math.max(0.02, at) === t) { a.listener(...ear); if (kind === 'music') a.music(key, { fade: p.fade, g: p.g }); else if (kind === 'sfx') a.sfx(key, { ...(p.at ? { x: p.at[0], y: p.at[1], z: p.at[2] } : {}), vol: p.vol, rate: p.rate }); else if (kind === 'loop') key ? a.loop(key, 'cine') : a.stopLoop('cine'); else if (kind === 'cue') a.cue(key, { ...(p.at ? { x: p.at[0], y: p.at[1], z: p.at[2] } : {}), vol: p.vol, rate: p.rate }); else if (l) say({ ...l, radio: p.radio }); }
    await a.pump((times[i + 1] ?? S.dur) + 0.6); c.resume();
  }));
  const b = await c.startRendering(), n = b.length, d = new DataView(new ArrayBuffer(44 + n * 4)), w = (i, s) => [...s].forEach((x, j) => d.setUint8(i + j, x.charCodeAt(0))); w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, SR, true); d.setUint32(28, SR * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  const L = b.getChannelData(0), R = b.getChannelData(1); for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, L[i] * 32767, true); d.setInt16(46 + i * 4, R[i] * 32767, true); }
  let s = ''; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
};
window.render = render; window.cinema = () => cinema;
render.ready.then(async () => { actors = createActors(render); await actors.ready; await audio.loadVoices(); cinema = createCinema({ render, actors, audio, ui, line, send() {}, host: root.querySelector('.hh') }); await document.fonts?.ready; window.READY = true; }).catch(e => console.error(e.stack));
