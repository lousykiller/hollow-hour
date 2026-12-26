// Room viewer, driven by tools/look.mjs or tools/page.mjs. window.near(propId, {dist, side, up, ...}) looks at one piece.
// window.setView(roomId, yaw, pitch, {lights, torch, x, y, z, zoom, open, quality}), window.stats()
import { createRender } from '../index.js';
import { KID_KINDS, loadKid } from '../characters/kids/index.js'; import { loadHush } from '../characters/hush_cloth.js'; import { loadSuet } from '../characters/suet_cloth.js'; import { loadNettle } from '../characters/nettle_cloth.js'; import { loadPip } from '../characters/pip_cloth.js';
import { createActors } from '../actors.js';
import { ROOMS, DOORS, RAMPS } from '../../shared/mapdata.js';
import { getWorld } from '../../sim/index.js';

const canvas = document.createElement('canvas'); canvas.style.cssText = 'width:100vw;height:100vh'; document.body.appendChild(canvas);
const q = new URLSearchParams(location.search).get('q');
const render = createRender(canvas, { quality: q === null ? (window.QUALITY ?? 2) : +q, only: window.ONLY });
let view = null, actors = null;

window.real = () => Promise.all([...KID_KINDS.map(loadKid), loadHush({ none: window.OLDHUSH, small: window.QUALITY < 2 }), loadSuet({ none: window.OLDSUET, small: window.QUALITY < 2 }), loadNettle({ none: window.OLDNETTLE, small: window.QUALITY < 2 }), loadPip({ none: window.OLDPIP, small: window.QUALITY < 2 })]); // the sculpted kids, when public/models has them
window.setView = (room = 'foyer', yaw = 0, pitch = 0, o = {}) => {
  const r = ROOMS[room], [x0, z0, x1, z1] = r.b, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), back = o.back ?? 0.78;
  const x = o.x ?? Math.max(x0 + 0.7, Math.min(x1 - 0.7, cx - fx * (x1 - x0) / 2 * back));
  const z = o.z ?? Math.max(z0 + 0.7, Math.min(z1 - 0.7, cz - fz * (z1 - z0) / 2 * back));
  const q = RAMPS.find(m => m.room === room && m.kind !== 'grand'), y = o.y ?? (q ? q.y0 + (q.y1 - q.y0) * Math.max(0, Math.min(1, (z - q.b[1]) / (q.b[3] - q.b[1]))) : r.y); // on a stair you stand on the steps
  const doors = {}; for (const d of DOORS) doors[d.id] = { open: o.open === true || (Array.isArray(o.open) && o.open.includes(d.id)) ? 1 : 0, locked: o.locked?.includes(d.id) ? 'story' : 0 };
  const lights = {}; for (const k in ROOMS) lights[k] = o.lights === 'moon' ? 'dim' : o.lights || 'on'; // the game's own word for moonlight is dim
  view = { me: 'p1', snap: true, nav: o.nav ? getWorld() : undefined, way: o.way, input: { yaw, pitch, zoom: o.zoom ?? 0 }, state: { doors, lights, puz: o.puz || {}, flags: o.flags || {}, settings: o.settings || {}, scene: o.scene, objective: o.objective, found: o.found || [], deaths: o.deaths || 0, t: 0, shift: o.shift, chase: o.chase, foes: o.foes, npcs: o.npcs, ...o.state, players: { p1: { x, y, z, yaw, pitch, room, st: o.hide ? 'hidden' : 'ok', hide: o.hide, torch: !!o.torch, char: o.me || 'milo' }, ...o.players } }, interact: o.interact, fear: o.fear, sleep: o.sleep, windows: o.windows, cine: o.cine, gentle: o.gentle, brightness: o.brightness, reduceFlash: o.reduceFlash };
  for (let i = 0; i < (o.steps ?? 3); i++) { if (o.players || o.foes || o.npcs || actors) { actors ||= createActors(render); actors.update(view, i ? (o.step ?? 0.4) : 0.016, render.camera, render.world.visible); } render.update(view, i ? (o.step ?? 0.4) : 0.016); view.snap = i < 1; }
  return window.stats();
};
/** Let time pass in the current view: fn(view) may change it first. n frames of dt seconds. */
window.step = (fn, n = 1, dt = 0.05) => { fn?.(view); view.snap = false; for (let i = 0; i < n; i++) { if (actors) actors.update(view, dt, render.camera, render.world.visible); render.update(view, dt); } return window.stats(); };
window.near = (id, o = {}) => {
  const p = render.world.prop(id); if (!p) throw new Error('no prop ' + id);
  const a = (p.ry + 180 + (o.side ?? 20)) * Math.PI / 180, big = Math.max(p.w, p.h, p.d), dist = o.dist ?? big * 1.1 + 0.9, x = p.x + Math.sin(a) * dist, z = p.z + Math.cos(a) * dist, ty = p.y + (o.at ?? p.h * 0.5);
  const base = ROOMS[p.room].low ?? ROOMS[p.room].y, ey = base + (o.up ?? 1.52), yaw = Math.atan2(x - p.x, z - p.z), pitch = Math.atan2(ty - ey, dist);
  return window.setView(p.room, yaw, pitch, { torch: false, ...o, x, y: ey - 1.52, z, zoom: 0 });
};
window.render = render;
window.stats = () => render.stats();
render.ready.then(info => { window.INFO = info; console.log('ready', JSON.stringify(info)); window.READY = true;
  if (!navigator.webdriver) { let last = performance.now(); window.setView('foyer', 0, 0.1, { zoom: 3 }); const loop = t => { view.snap = false; render.update(view, Math.min(0.05, (t - last) / 1000)); last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop); } });
