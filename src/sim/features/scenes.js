// Cutscenes: start them together, let the party vote to skip, and put everyone where the picture leaves them.
// Pure sim: with nobody drawing anything, a scene is just a clock that runs out.
import { ONE_MORE, SAFE_AT, SCENES, START, TABLE_AT } from '../../shared/scenes.js';
import { CHASES } from '../../shared/foes.js';
import { PRESENT_S } from '../api.js';
import { spawn } from '../foes/util.js';
import { flag, sayLater } from './lib.js';

export const WAIT_FIRST = 60, WAIT_REST = 20, CUT_S = 0.5; // seconds: for the first phone to load, for the others after it, and to fade out after a skip
const awake = (api, p) => p.st === 'scene' && api.t - p.seen < PRESENT_S;

/** Up to three of the times she caught somebody, spread over the party and the house, oldest first, for the film to run on into.
 *  One of them may be the Long Hand's: it goes last whatever its time, because that is where the film says who it was. by stays on the record. */
export function herCatches(s, n = 3) {
  const hand = s.catches.filter(c => c.by === 'longhand').at(-1), all = s.catches.filter(c => c.by === 'hush'), out = [], m = hand ? n - 1 : n, score = c => (out.some(o => o.pid === c.pid) ? 1 : 0) + (out.some(o => o.room === c.room) ? 1 : 0);
  while (out.length < m && out.length < all.length) out.push(all.filter(c => !out.includes(c)).sort((a, b) => score(a) - score(b) || b.t - a.t)[0]);
  return [...out.sort((a, b) => a.t - b.t), ...(hand ? [hand] : [])].map(c => ({ ...c }));
}

export const scenes = {
  id: 'scenes',
  event(api, ev) {
    if (ev.t === 'start') api.scene('intro');
    if (ev.t === 'sceneEnd' && ev.k === 'intro') {
      flag(api, 'gate_shut');
      for (const [id, p] of Object.entries(api.state.players)) if (p.st !== 'away') api.tp(id, START.x(p.slot), 0, START.z, 0);
      if (api.state.step === 'a0_van') api.goto('a0_van'); // the objective and the hints start counting now
    }
    const end = ev.t === 'sceneEnd' && ev.k, face = (room, q) => { for (const [id, p] of Object.entries(api.state.players)) if (p.st === 'ok' && p.room === room) api.tp(id, p.x, p.y, p.z, Math.atan2(-(q.x - p.x), -(q.z - p.z))); }; // the picture leaves you staring at somebody, so that is where you are looking
    if (end === 'power') face('cellar', CHASES.c2.hs);
    if (end === 'truth' || end === 'truth_free') { const h = api.anchors.ws_hush; delete api.state.npcs.wren; spawn(api.state, 'hush', 'hush', { x: h.x, y: h.y, z: h.z, ry: 0 }, 'still'); face('workshop', h); if (api.state.flags.gerald_found) api.say('ge_film', { d: 3 }); }
    if (end === 'lift') { // he has put her down by the night light, where he can see her
      const h = api.anchors.n_tower ?? { x: 0, y: 20, z: -9.2 }; api.state.npcs.wren = { kind: 'wren', x: h.x - 1.5, y: h.y, z: h.z - 0.3, yaw: 0, mode: 'sit', on: null, stay: 1 };
      api.state.npcs.onemore = { kind: 'onemore', ...ONE_MORE, mode: 'count', look: null, stay: 1 }; // and somebody was here before any of you, with its face to the wall
      sayLater(api, [1.2, 'a7_keeper_start_2', 0, 'a7_p1'], [6.5, 'a7_wren_no', 0, 'a7_p1']);
    }
    if (end === 'over_cook_run') { // in the guest room with the door shut, and he has gone back to his stove
      api.closeDoor('d_guest'); for (const [id, p] of Object.entries(api.state.players)) if (p.st === 'ok') { const [x, z] = SAFE_AT[p.slot % 4]; api.tp(id, x, 0, z, Math.atan2(x - 7, z - 14.1)); }
    }
    if (end === 'over_cook') for (const [id, p] of Object.entries(api.state.players)) if (p.st === 'ok' && p.room === 'kitchen') { const [x, z] = TABLE_AT[p.slot % 4]; api.tp(id, x, 0, z, Math.atan2(x + 12.2, z + 10.6)); } // round his table, looking at him
    if (end === 'odette' || end === 'odette_ger') delete api.state.foes.hush; // she has gone on ahead
  },
  /** A phone says its picture is up, and whether it has shown this scene before. */
  here(api, pid, i) { const s = api.state.scene; if (s?.data.wait) { s.data.here ??= {}; s.data.here[pid] = 1; if (i.seen) { s.data.seen ??= {}; s.data.seen[pid] = 1; } if (i.whole) { s.data.whole ??= {}; s.data.whole[pid] = 1; } s.data.first ??= api.t; } },
  /** A vote to skip. {on:false} takes it back. Only first-timers have to agree: once everyone has seen it, one vote skips. */
  skip(api, pid, i) { const s = api.state.scene; if (!s || !SCENES[s.k]?.skip || s.data.cut) return; s.data.skip ??= {}; if (i.on === false) delete s.data.skip[pid]; else s.data.skip[pid] = 1; },
  step(api) {
    const s = api.state.scene; if (!s) return; const d = s.data, all = Object.entries(api.state.players).filter(([, p]) => p.st !== 'away');
    if (d.wait) {
      s.t0 = api.t; d.since ??= api.t;
      if (all.every(([id]) => d.here?.[id]) || api.t - d.since > WAIT_FIRST || (d.first !== undefined && api.t - d.first > WAIT_REST)) { d.wait = 0; delete d.skip; const from = SCENES[s.k]?.again; if (from && all.length && all.every(([id]) => d.whole?.[id])) { d.again = 1; s.t0 -= from; } }
      return;
    }
    if (!d.skip || d.cut || !Object.keys(d.skip).length) return;
    const watching = all.filter(([, p]) => awake(api, p)); // a phone that is locked or gone never holds up the rest
    if (watching.every(([id]) => d.skip[id] || d.seen?.[id])) { d.cut = 1; s.dur = Math.min(s.dur, api.t - s.t0 + CUT_S); }
  },
};
