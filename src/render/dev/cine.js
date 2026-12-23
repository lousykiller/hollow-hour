// Cutscene viewer, driven by tools/cine.mjs. window.at(scene, seconds, {party:[['dex','Name'],...], me:0}) draws one moment; window.sheet() is built by the tool.
import '../../style.css';
import { createRender } from '../index.js';
import { createActors } from '../actors.js';
import { createCinema } from '../cine/index.js';
import { createSim } from '../../sim/index.js';
import { createUI } from '../../ui/index.js';
import { createAudio } from '../../audio/index.js';
import { line } from '../../game.js';

const canvas = document.createElement('canvas'), root = document.createElement('div'); canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh'; document.body.append(canvas, root);
const audio = createAudio(), ui = createUI(root, { audio }), sim = createSim({ settings: {} }); ui.show('hud');
const render = createRender(canvas, { quality: window.QUALITY ?? 1, only: window.ONLY, world: sim.world }); let cinema, actors, key = '', state;
window.at = (k, T, o = {}) => {
  const party = o.party || [['dex', ''], ['milo', '']], id = JSON.stringify([k, party, o.me]);
  if (id !== key) { key = id; cinema.close(); const s = createSim({ settings: {} }); party.forEach(([char, name], i) => s.addPlayer('p' + i, { char, name })); state = s.state; for (const p of Object.values(state.players)) p.st = 'scene'; }
  const view = { me: 'p' + (o.me || 0), state, hostT: T, input: {}, reduceMotion: o.calm, reduceFlash: o.calm };
  const v = cinema.still(k, T, view, o.steps); actors.update(v, 0.03, render.camera, render.visibleRooms); render.update(v, 0.016); render.update({ ...v, snap: false }, 0.03); ui.update({ ...view, prompts: [], project: () => ({ x: 0, y: 0 }) }, 0.016);
  const cue = cinema.line(k, T); root.querySelector('.hh-sub').classList.toggle('on', !!cue); if (cue) { root.querySelector('.hh-sub b').textContent = cue.name; root.querySelector('.hh-sub p').textContent = cue.text; }
  const c = render.camera.position; return { ...render.stats(), visible: render.stats().visible.join(), free: render.rig.free(c.x, c.y, c.z) };
};
window.render = render; window.cinema = () => cinema;
render.ready.then(async () => { actors = createActors(render); await actors.ready; cinema = createCinema({ render, audio, ui, line, send() {}, host: root.querySelector('.hh') }); await document.fonts?.ready; window.READY = true; }).catch(e => console.error(e.stack));
