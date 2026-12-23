// Room viewer. window.setView(roomId, yaw, pitch, {lights, torch, x, y, z, zoom, open, quality}), window.stats()
import { createRender } from '../index.js';
import { ROOMS, DOORS } from '../../shared/mapdata.js';

const canvas = document.createElement('canvas'); canvas.style.cssText = 'width:100vw;height:100vh'; document.body.appendChild(canvas);
const q = new URLSearchParams(location.search).get('q');
const render = createRender(canvas, { quality: q === null ? (window.QUALITY ?? 2) : +q });
let view = null;

window.setView = (room = 'foyer', yaw = 0, pitch = 0, o = {}) => {
  const r = ROOMS[room], [x0, z0, x1, z1] = r.b, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), back = o.back ?? 0.78;
  const x = o.x ?? Math.max(x0 + 0.7, Math.min(x1 - 0.7, cx - fx * (x1 - x0) / 2 * back));
  const z = o.z ?? Math.max(z0 + 0.7, Math.min(z1 - 0.7, cz - fz * (z1 - z0) / 2 * back));
  const y = o.y ?? r.y;
  const doors = {}; for (const d of DOORS) doors[d.id] = { open: o.open === true || (Array.isArray(o.open) && o.open.includes(d.id)) ? 1 : 0 };
  const lights = {}; for (const k in ROOMS) lights[k] = o.lights || 'on';
  view = { me: 'p1', snap: true, input: { yaw, pitch, zoom: o.zoom ?? 0 }, state: { doors, lights, players: { p1: { x, y, z, yaw, pitch, room, st: 'ok', torch: !!o.torch } } }, interact: o.interact, fear: o.fear, sleep: o.sleep };
  for (let i = 0; i < 3; i++) render.update(view, i ? 0.4 : 0.016);
  return window.stats();
};
window.stats = () => render.stats();
render.ready.then(info => { window.INFO = info; console.log('ready', JSON.stringify(info)); window.READY = true;
  if (!navigator.webdriver) { let last = performance.now(); window.setView('foyer', 0, 0.1, { zoom: 3 }); const loop = t => { view.snap = false; render.update(view, Math.min(0.05, (t - last) / 1000)); last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop); } });
