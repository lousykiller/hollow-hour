// Turns the furniture list (shared/props.js) into models. How to write one: docs/PROPS.md.
import { ANCHORS } from '../../../shared/anchors.js'; import { peephole } from './lived_hides.js';
import * as THREE from 'three';
import { Builder } from '../geo.js';
import '../shapes.js';
import { WARM, ELEC } from '../fixtures.js';
import common from './common.js';
import entry from './entry.js';          // foyer, parlor, dining
import below from './below.js';          // kitchen, stairs, cellar
import childhood from './childhood.js';  // west hall, nursery, Pip's room, the Den
import guest from './guest.js';          // the guest room
import grand from './grand.js';          // east hall, Odette, library, gallery, ballroom
import halls from './halls_big.js';        // the one big shape of each hall and stair
import works from './works.js';          // workshop, tower
import grounds from './grounds.js';      // yard, glasshouse, maze
import lived from './lived.js';          // signs of life in every room
import items from './items.js';          // small things in every room
import { unseen } from './unseen.js';    // what changes while nobody looks

/** Furniture whose warm light burns before the power is back. Warm means safe, or look here, so keep this list short. A placement can ask for it with o.awake. */
const AWAKE = new Set(['nightlight', 'dollhouse', 'fort', 'glowjar']);
export const MODELS = unseen({ ...common, ...entry, ...below, ...childhood, ...guest, ...grand, ...halls, ...works, ...grounds, ...items, ...lived });
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 1) % 2147483646 + 1; };

/** Soft dark patch where furniture meets the floor: the edges keep their softness whatever the size. */
function contactShadow(B, paint, w, d) {
  const r = paint.add('contact', 64, 64, (g, W) => { const im = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); for (let i = 0; i <= 8; i++) { const t = i / 8; im.addColorStop(t, `rgba(0,0,2,${(0.78 * (1 - t) ** 1.7).toFixed(3)})`); } g.fillStyle = im; g.fillRect(0, 0, W, W); });
  const m = 0.26, cut = 0.05, X = [-w - m, -w + Math.min(cut, w * 0.5), w - Math.min(cut, w * 0.5), w + m], Z = [-d - m, -d + Math.min(cut, d * 0.5), d - Math.min(cut, d * 0.5), d + m], U = [0, 0.5, 0.5, 1];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) B.surf('decal', (u, v) => [X[i] + (X[i + 1] - X[i]) * u, 0.012, Z[j + 1] + (Z[j] - Z[j + 1]) * v], 1, 1, { uv: (u, v) => [r[0] + (r[2] - r[0]) * (U[i] + (U[i + 1] - U[i]) * u), r[1] + (r[3] - r[1]) * (U[j + 1] + (U[j] - U[j + 1]) * v)] });
}

export function buildProps(C, list, { parts, paint, only }) {
  const props = {}, updaters = [], missing = new Set(), tiles = C.B.uvScale;
  list.forEach((f, own) => {
    if (only && !only.includes(f.room)) return;
    const model = MODELS[f.id] || MODELS[f.type]; if (model === null) return; // null = the shell already draws it
    C.id = f.room; const main = C.B; main.setRoom(f.room, C.index[f.room]); main.own = own;
    let seed = hash(f.id); const base = { x: f.x, y: f.y, z: f.z, ry: f.ry };
    let node = null; const keep = AWAKE.has(f.type) || !!f.o.awake; // node: the part being drawn, if any
    const wp = (x, y, z) => P.B.world(x, y, z);
    const P = {
      B: main, id: f.id, type: f.type, room: f.room, w: f.w, h: f.h, d: f.d, o: f.o, pos: [f.x, f.y, f.z], ry: f.ry, paint: paint.add, fine: paint.fine.add, repaint: paint.redo, parts: {}, sockets: {},
      rnd: (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; },
      pick: a => a[Math.floor(P.rnd() * a.length) % a.length],
      lamp(x, y, z, c, i, r, ch = 0, o = {}) { if (node) return; const [X, Y, Z] = wp(x, y, z); C.lamp(X, Y, Z, c, i, r, ch, keep ? { ...o, keep } : o); },
      flame(x, y, z, size = 0.11, channel = 'base') { if (node) { node.flames.push({ x, y, z, size }); return; } const [X, Y, Z] = wp(x, y, z); C.flame(X, Y, Z, size, keep && channel === 'base' ? 'moon' : channel); },
      halo(x, y, z, size = 1, channel = 'base', k = 0.5) { if (node) { node.halos.push({ x, y, z, size, c: channel === 'electric' ? [k * 0.5, k * 0.33, k * 0.17] : [k * 0.52, k * 0.27, k * 0.09] }); return; } const [X, Y, Z] = wp(x, y, z); C.halo(X, Y, Z, size, keep && channel === 'base' ? 'moon' : channel, k); },
      /** Your own mesh, drawn while the room is in view (world metres). */
      stage(mesh, fn = () => {}) { C.animate(mesh, fn); return mesh; },
      ember(p) { if (!node) C.ember(wp(...p)); }, solid() {}, solidWall() {}, cold() {},
      /** A lit candle standing at (x,y,z): wax h tall, r thick. lamp = light strength, 0 for none. */
      candle(x, y, z, { h = 0.16, r = 0.024, lamp = 0.5, reach = 4, halo = 0.7 } = {}) { P.B.lathe('porcelain', x, y, z, [[r * 1.5, 0], [r, r * 0.6], [r * 0.95, h], [0, h - r * 0.3]], 6, { color: [1, 0.93, 0.78] }); P.flame(x, y + h + 0.05, z, 0.1); if (halo) P.halo(x, y + h + 0.06, z, halo, 'base', 0.45); if (lamp) P.lamp(x, y + h + 0.25, z, WARM, lamp, reach, 0, { flick: true }); },
      /** A piece that moves or comes and goes. pivot = where its own origin sits. Inside fn, P.B draws into the part. Returns the node. */
      part(name, pivot, fn, o = {}) {
        const outer = P.B, holder = outer.m, keep = node; let parent = keep;
        if (!keep) { parent = parts.node(f.room); if (holder) { parent.matrixAutoUpdate = false; parent.matrix.copy(holder); parent.updateMatrix = () => {}; } }
        const n = parts.node(f.room, parent); n.position.set(...pivot); if (o.rx || o.ry || o.rz) n.rotation.set((o.rx || 0) * Math.PI / 180, (o.ry || 0) * Math.PI / 180, (o.rz || 0) * Math.PI / 180); if (o.hidden) n.visible = false;
        const b = new Builder(1.2); b.uvScale = tiles; b.setRoom(f.room, C.index[f.room]); node = n; P.B = b; try { fn(b, n); } finally { P.B = outer; node = keep; }
        for (const g of b.geometries()) parts.geometry(n, g.mat, g.geometry); if (name) P.parts[name] = n; return n;
      },
      /** fn(S) runs each frame while the room is in view. S: {state, puz, flags, t, dt, players, me, reduceFlash, glow, hint, emit, near(m)}. */
      update(fn) { updaters.push({ room: f.room, x: f.x, y: f.y, z: f.z, fn }); },
      /** A picture whose answer is dealt anew every game: pick(state) gives a word or a number, draw(it) the painter. Painted at once with pick({}), again only if it differs. */
      dealt(key, w, h, pick, draw) { let at = pick({}); P.when(S => pick(S.state), v => { if (v !== at) { at = v; paint.redo(key, draw(v)); } }); return paint.add(key, w, h, draw(at)); },
      /** Runs fn(value, instant) when pick(S) gives a new value. Use for state changes instead of testing every frame. */
      when(pick, fn) { let last, first = true; P.update(S => { const v = pick(S); if (first || v !== last) { fn(v, first || S.snap); last = v; first = false; } }); },
      /** Not while you watch: like when, but fn waits until this player is not looking at the prop (or has only just come into the room). Never move anything solid with it. */
      unseen(pick, fn, { r = Math.hypot(f.w, f.h, f.d) / 2 + 0.25, y = f.h / 2 } = {}) { let last, first = true; const [X, Y, Z] = [f.x, f.y + y, f.z]; P.update(S => { const v = pick(S); if (!first && v === last) return; if (!first && !S.snap && !S.fresh && S.sees(X, Y, Z, r)) return; fn(v, true); last = v; first = false; }); },
      /** fn(n) with n = how many times the house has shifted this room so far (state.shift[room], raised by the scare director). Shows the next version unseen. */
      shift(fn, o) { P.unseen(S => S.shift, fn, o); },
      socket(name, x, y, z) { P.sockets[name] = wp(x, y, z); },
    };
    props[f.id] = { ...f, parts: P.parts, sockets: P.sockets, redraw: null };
    const draw = () => { if (model) model(P); else { missing.add(f.type); P.B.bevel('linen', -f.w / 2, 0, -f.d / 2, f.w / 2, f.h, f.d / 2, 0.02, { color: [0.35, 0.3, 0.32] }); } };
    main.at(base, () => {
      if (f.flag || f.on || f.dyn) { const n = P.part('all', [0, 0, 0], draw); if (f.flag || f.on) P.update(S => { n.visible = f.on ? !!S.flags[f.on] : !S.flags[f.flag]; }); } // dyn: the whole thing is one moving part
      else { draw(); if (ANCHORS[f.id]?.gap) peephole(P, ANCHORS[f.id]); if (f.solid && f.o.contact !== 0 && !MODELS[f.type]?.noContact) contactShadow(main, paint, f.w / 2, f.d / 2); }
    });
    main.own = -1;
  });
  return { props, updaters, missing: [...missing] };
}
export { WARM, ELEC };
