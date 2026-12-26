// How far you can see. The house is ink black; moonlight reaches only as far as your own eyes let it, and the torch is a hard circle in it.
//  - Torch on: your eyes are used to the light, so the dark outside the circle is deeper. Torch off: over about four seconds they open up and you see a little further.
//  - Whoever hunts carries the dark with her: bulbs, fires, windows and moonlight die around her and creep back when she has gone. Night-lights never do.
//  - Clouds cross the moon. Bulbs buzz. The torch gutters when something is close, or the battery is low.
// Flash rule: nothing here dips more than twice a second, and Reduce flashing turns every dip into a slow, shallow sag.
import { shared } from '../materials.js';
import { moodOf } from './guide.js';
import { GLOOMS } from './glsl.js';
import { PAST_ROOM } from '../past.js';
import { CHASES } from '../../../shared/foes.js';
import { ANCHORS } from '../../../shared/anchors.js';
import { ROOMS } from '../../../shared/mapdata.js';
import { freed } from '../../../shared/wings.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = v => v * v * (3 - 2 * v);
//             near  far  level   metres and strength of moonlight for your eyes
const EYES = { torch: [0.8, 4.2, 0.4], fresh: [0.6, 2.8, 0.36], open: [1.2, 5.5, 0.58] }, OUTSIDE = { torch: [2, 12, 0.2], fresh: [2, 10, 0.2], open: [3, 16, 0.36] };
/** rooms that never go fully dark: the last fight and the way in need their shapes, and hedges have to read as hedges across a court */
const DEPTH = { tower: 0.35, yard: 1, glasshouse: 0.8, maze: 0.78 };
/** Before the power is back every long dark room keeps one far light to walk toward: [x, y, z, colour, strength, metres]. Cold is the moon, red is the furnace, warm is what you came for. */
const FAR = { foyer: [0, 8.1, 2.2, 0x9dbcff, 7, 5.5], westhall: [-9, 6.6, -7.4, 0x7ea6ff, 7, 5.5], servstair: [-8.25, 8.2, -10.2, 0x7ea6ff, 6, 6], cellarstair: [-20.5, -4.1, -8.4, 0xff5a2a, 3, 3.6], cellar: [-14, -3.4, 6.2, 0xffb35c, 6, 5] };
/** And every big room shows one shape before the torch finds it, also from the next room: the stairs, pot cloud, tablecloth, piano lid, the gauze over the small beds, dollhouse. [x, y, z, metres, strength]. Always moon cold, because warm means the way in. */
const SHAPE = { foyer: [0, 3.4, 5, 8, 2.2], kitchen: [-14, 1.9, -12, 4.2, 5], dining: [-13, 2.5, -2, 4.2, 15], parlor: [-15.6, 2.7, 7, 3.9, 20], guestroom: [10.9, 2.6, 13.4, 3.6, 5], nursery: [-16, 7.4, 10.6, 4.2, 2] };
/** Once the power is on the same pool moves to the room's hiding place, a step out into the room: between the lamps it is dark again, and that is the one thing you must find in a hurry. */
const HIDE = {}; for (const a of Object.values(ANCHORS)) if (a.type === 'hide' && !HIDE[a.room] && ROOMS[a.room] && !ROOMS[a.room].outdoor) { const b = ROOMS[a.room].b, dx = (b[0] + b[2]) / 2 - a.x, dz = (b[1] + b[3]) / 2 - a.z, d = Math.hypot(dx, dz) || 1; HIDE[a.room] = [a.x + dx / d * 1.6, a.y + 2.1, a.z + dz / d * 1.6, 3.2, 3.2]; }
/** How much lamplight a freed resident's room gives off by itself. The garden and the long gallery have few lamps of their own. */
const GLOW = { maze: 1.5, glasshouse: 1.8, gallery: 1.6 };
const HUNTS = /^(hush|understudy)/;

/** One light that dips now and then. rate = dips a minute, depth = how far down. Dips are at least half a second apart. */
function gutter() {
  let wait = 3, t = 9, len = 0.3, deep = 0.5;
  return (dt, rate, depth, calm) => {
    t += dt; wait -= dt;
    if (wait <= 0 && rate > 0) { t = 0; len = calm ? 1.6 : 0.16 + Math.random() * 0.3; deep = depth * (0.6 + Math.random() * 0.4) * (calm ? 0.35 : 1); wait = Math.max(calm ? 2.5 : 0.55, 60 / rate * (0.4 + Math.random() * 1.2)); }
    if (t > len) return 1; const k = t / len; return 1 - deep * (calm ? Math.sin(k * Math.PI) : ease(clamp(Math.min(k * 5, (1 - k) * 2.5))));
  };
}

/** plain: the low picture quality has no pen lines in the dark, so its moonlight reaches a little further instead */
export function createSight(rooms, ids, { plain = false } = {}) {
  const g = Array.from({ length: GLOOMS }, () => ({ x: 0, y: -99, z: 0, r: 0, want: 0 })), bulbs = [gutter(), gutter(), gutter()], torchG = gutter(), cur = { near: 1, far: 4, level: 0.5, out: 0, here: 1, lit: 0 };
  shared.uRoomD.value[PAST_ROOM] = 0; // 1926 is never dark
  const home = ids.map(() => 0);
  let adapt = 0, dazzle = 0, wasOn = false, trail = 0, last = null, torch = 1, cold = 0, sag = 0, chill = 0, young = 0, cloud = 1, dark = 1, modes = null;
  const api = {
    /** strength of the player's own torch right now, dips and dazzle included */
    get torch() { return torch; },
    /** true when a room whose door is this far away is too dark to make out its furniture, so it need not be drawn */
    black: (id, metres = 0) => metres > 12 && dark > 0.9 && !rooms[id]?.outdoor && api.unlit(id),
    /** the far light of the room you are in, or null: [x, y, z, colour, strength, metres]. It dies with everything else when she is near it. */
    far(id) { const f = FAR[id]; if (!f || !api.unlit(id)) return null; const k = dark * (1 - chill) * api.gloom(f[0], f[1], f[2]); return [f[0], f[1], f[2], f[3], f[4] * k * (f[3] === 0xff5a2a ? 1 : 0.4 + 0.6 * cloud), f[5]]; },
    /** 1 = lights live at this spot, 0 = she has killed them */
    gloom(x, y, z) { let k = 1; for (const q of g) if (q.r > 0.05) k = Math.min(k, ease(clamp((Math.hypot(x - q.x, (y - q.y) * 1.7, z - q.z) - q.r * 0.55) / (q.r * 0.45)))); return k; },
    /** 0..1: how much a room has come home. Its resident is at rest, so it is warm and safe for the rest of the night. */
    home: id => home[ids.indexOf(id)] || 0,
    unlit: id => /^(dim|off|film|fail[45])?$/.test(modes?.[id] || ''),
    get outside() { return cur.out; },
    /** 0..1: the torch loses its warmth while she hunts you, because warm light means safe */
    get cold() { return cold; },
    /** [strength, metres] of the pale lines the pen scratches into solid dark (post.js) */
    get scratch() { return [cur.here * (1 - 0.6 * cur.lit) * (0.85 + 0.9 * cur.level + 0.5 * young), 6 + cur.far * 1.2 + 4 * young]; },
    /** 0..1: how much of the room light on something at this spot reaches these eyes. Characters use it, so a figure in the dark is a darker shape until a beam finds it. */
    at(x, y, z, room) { const D = shared.uRoomD.value[ids.indexOf(room)] ?? 1, e = shared.uEye.value, d = Math.hypot(x - e.x, y - e.y, z - e.z), k = 1 - ease(clamp((d - cur.near) / (cur.far - cur.near))); const v = mix(1, k * cur.level, D); return api.unlit(room) ? v : Math.max(v, 0.75 * api.gloom(x, y, z)); }, // the light floor of a powered room is for people too
    /** the least light on a friend: whoever is within about 4 m keeps a face, however dark the room */
    friend(x, y, z) { const e = shared.uEye.value; return 0.4 + 0.45 * (1 - ease(clamp((Math.hypot(x - e.x, y - e.y, z - e.z) - 4) / 3))); },
    update(dt, t, { view, state, me, here, camera, snap, lights, reduceFlash }) {
      const on = !!me.torch && me.st !== 'hidden', calm = !!reduceFlash, gentle = !!view.gentle, foes = Object.values(state.foes || {}).filter(f => f.x !== undefined && f.vis !== false && f.vis !== 0);
      modes = lights;
      // the eyes
      if (on !== wasOn) { if (on && adapt > 0.5) dazzle = 1; wasOn = on; } dazzle = Math.max(0, dazzle - dt * 1.4);
      adapt = on ? Math.max(0, adapt - dt * 3) : Math.min(1, adapt + dt / 3.8); if (snap) { adapt = on ? 0 : 1; dazzle = 0; }
      const outside = rooms[here]?.outdoor || here === 'glasshouse' ? 1 : 0; cur.out = snap ? outside : cur.out + (outside - cur.out) * Math.min(1, dt * 2.5);
      const set = S => on ? S.torch : S.fresh.map((v, i) => mix(v, S.open[i], ease(adapt))), a = set(EYES), b = set(OUTSIDE), k = snap ? 1 : Math.min(1, dt * (on ? 6 : 2.2)), scared = (view.fear || 0) * 0.3, lift = clamp((view.brightness ?? 0.5) - 0.5, -0.5, 0.5);
      let near = mix(a[0], b[0], cur.out), far = mix(a[1], b[1], cur.out) * (1 - scared), level = mix(a[2], b[2], cur.out);
      const first = /^a[01]_/.test(state.step || '') && !state.flags?.hunt1_done && !state.chase && !cur.out; young = snap ? +first : young + (first - young) * Math.min(1, dt * 1.2);
      near *= 1 + 0.5 * young; far *= 1 + 0.6 * young; level *= 1 + 0.45 * young; // until the first hunt is over the house lets you find its doors
      const M = moodOf(state), wantM = M && (!M.room || M.room === here) ? M.cold ?? 1 : 0; chill = snap ? wantM : chill + (wantM - chill) * Math.min(1, dt * 3); level *= 1 - 0.5 * chill;
      if (plain) { near += 0.6; far += 2; level *= 1.35; }
      if (gentle) { near *= 1.6; far *= 1.7; level = Math.max(level * 1.7, 0.75); }
      if (view.focus) { near = Math.max(near, 2.5); level = Math.max(level, 0.9); } // leaning in to a puzzle: it is always readable
      level *= 1 + lift * 1.6; far *= 1 + lift * 0.8;
      cur.near += (near - cur.near) * k; cur.far += (far - cur.far) * k; cur.level += (level - cur.level) * k;
      // clouds: about once a minute the moon goes behind one for some seconds
      const c = Math.sin(t * 0.105 + 1) * 0.7 + Math.sin(t * 0.043 + 4) * 0.5, wantC = 1 - 0.7 * ease(clamp((c - 0.55) * 2.6)); cloud = snap ? 1 : cloud + (wantC - cloud) * Math.min(1, dt * 0.8);
      const eye = view.shot ? camera.position : null; shared.uEye.value.set(eye ? eye.x : me.x, eye ? eye.y : me.y + 1.5, eye ? eye.z : me.z);
      shared.uSee.value.set(cur.near, cur.far, cur.level, cloud); shared.uPatch.value = mix(0.5, gentle ? 0.95 : 0.75 + 0.2 * Math.max(0, lift), cur.out); // indoors a shaft from a window stays bright on the floor; outside, sills, roofs and pines catch the moon at a distance too

      // how much of the dark each room takes
      const all = view.dark ?? (view.menu ? 0 : view.cine || view.shot ? 0.4 : 1); dark = snap ? all : dark + (all - dark) * Math.min(1, dt * (all > dark && cur.out > 0.5 ? 1.1 : 3)); // a film outside ends in your own hands: the night closes in slowly
      const hunter = foes.filter(f => HUNTS.test(f.kind || ''));
      ids.forEach((id, i) => { const m = lights?.[id];
        // a freed resident's room: half the dark, no dead lamps to speak of, no cold pool. If she comes through on a chase the warmth goes with her there, because warm means safe
        const b = rooms[id].b, wantH = freed(state, id) && (m === 'on' || rooms[id].outdoor && m !== 'dawn') && !hunter.some(f => f.x > b[0] && f.x < b[2] && f.z > b[1] && f.z < b[3] && Math.abs((f.y || 0) - (rooms[id].y || 0)) < 3) ? 1 : 0;
        home[i] = snap ? wantH : home[i] + (wantH - home[i]) * Math.min(1, dt * (wantH ? 0.5 : 2.5));
        shared.uRoomD.value[i] = dark * (DEPTH[id] ?? 1) * (m === 'dawn' ? 0 : LAMPS_LEFT[m] ?? 1) * (1 - 0.5 * home[i]); const un = api.unlit(id), S = un ? SHAPE[id] : m === 'dawn' ? null : HIDE[id]; if (S) shared.uHero.value[i].set(S[0], S[1], S[2], S[3]); shared.uHeroI.value[i] = !S ? 0 : un ? S[4] * (0.5 + 0.5 * cloud) * (1 - 0.6 * chill) : S[4] * (1 - home[i]); if (home[i] > 0.02) shared.uHeroI.value[i] = -home[i] * (GLOW[id] ?? 0.5); }); // below zero it is lamplight on everything instead of moon on one thing

      cur.here = shared.uRoomD.value[ids.indexOf(here)] ?? dark; // no pale lines where it is morning, and hardly any where the power is on
      const lit = here && !api.unlit(here) && rooms[here] && !rooms[here].outdoor ? api.gloom(me.x, me.y + 1.5, me.z) : 0; cur.lit = snap ? lit : cur.lit + (lit - cur.lit) * Math.min(1, dt * (lit < cur.lit ? 5 : 1.5)); // back at once when she kills the lamps round you

      // the dark she carries
      const she = foes.filter(f => HUNTS.test(f.kind || '')).sort((p, q) => Math.hypot(p.x - me.x, p.z - me.z) - Math.hypot(q.x - me.x, q.z - me.z))[0], ch = state.chase, run = ch?.ph === 'run', C = ch && CHASES[ch.id];
      if (she && !state.mood?.lit) {
        Object.assign(g[0], { x: she.x, y: she.y + 1.4, z: she.z, want: run ? 7.5 : 5 });
        if (!last || Math.hypot(she.x - last.x, she.z - last.z) > 2.8) { last = { x: she.x, z: she.z }; trail = trail % 2 + 1; Object.assign(g[trail], { x: she.x, y: she.y + 1.4, z: she.z, want: run ? 6.5 : 4.2, hold: 5 }); g[trail].r = Math.max(g[trail].r, g[trail].want * 0.8); }
      } else { g[0].want = 0; last = null; }
      for (let i = 1; i < 3; i++) if ((g[i].hold = (g[i].hold || 0) - dt) <= 0) g[i].want = 0; // bulbs come back a few seconds after she has gone by
      if (ch?.ph === 'dread' && C?.foe === 'hush') Object.assign(g[3], { ...spot(C.hs, she), want: 2 + 40 * ease(clamp((ch.t || 0) / C.dread)) }); else g[3].want = 0; // before a chase the lights go out from where she stands, room by room, toward you
      g.forEach((q, i) => { q.r += (q.want - q.r) * (snap ? 1 : Math.min(1, dt * (q.want > q.r ? 5 : 0.9))); if (q.r < 0.06) q.r = 0; shared.uGloom.value[i].set(q.x, q.y, q.z, q.r); });

      // bulbs and torch
      shared.uBuzz.value.set(bulbs[0](dt, 14, 0.75, calm), bulbs[1](dt, 9, 0.85, calm), bulbs[2](dt, 6, 0.5, calm));
      let close = 99; for (const f of foes) if (Math.abs((f.y || 0) - me.y) < 3) close = Math.min(close, Math.hypot(f.x - me.x, f.z - me.z));
      const dread = clamp(1 - (close - 2.5) / 7), low = clamp(1 - (me.batt ?? 1) / 0.3), rate = Math.max(dread * 55, low * 26);
      const hunted = C?.foe === 'hush' && (run || ch.ph === 'dread'); cold += (Math.max(chill, hunted ? 1 : she ? 0.6 * dread : 0) - cold) * (snap ? 1 : Math.min(1, dt * 1.5));
      sag += ((hunted && !run ? 0.45 : 0.3 * chill) - sag) * (snap ? 1 : Math.min(1, dt * (run ? 4 : 0.6))); // it sinks while the lights die, and catches again when she moves
      torch = (1 - sag) * (0.72 + 0.28 * clamp((me.batt ?? 1) / 0.4)) * torchG(dt, gentle ? rate * 0.4 : rate, 0.35 + 0.4 * dread, calm) * (1 + 0.55 * dazzle * (calm ? 0.3 : 1));
      if (snap) torch = 1;
    },
  };
  return api;
}
const LAMPS_LEFT = { fail1: 0.4, fail2: 0.66, fail3: 0.86 }; // the cook's kitchen, crash by crash: the corners go dark with the lamps (modes in lights.js)
const spot = (hs, she) => hs?.x !== undefined ? { x: hs.x, y: hs.y + 1.4, z: hs.z } : she ? { x: she.x, y: she.y + 1.4, z: she.z } : { x: 0, y: -99, z: 0 };
