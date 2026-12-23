// Cutscenes: start them together, let the party vote to skip, and put everyone where the picture leaves them.
// Pure sim: with nobody drawing anything, a scene is just a clock that runs out.
import { SCENES, START } from '../../shared/scenes.js';
import { CHASES } from '../../shared/foes.js';
import { PRESENT_S } from '../api.js';
import { flag } from './lib.js';

export const WAIT_FIRST = 60, WAIT_REST = 20, CUT_S = 0.5; // seconds: for the first phone to load, for the others after it, and to fade out after a skip
const awake = (api, p) => p.st === 'scene' && api.t - p.seen < PRESENT_S;

export const scenes = {
  id: 'scenes',
  event(api, ev) {
    if (ev.t === 'start') api.scene('intro');
    if (ev.t === 'sceneEnd' && ev.k === 'intro') {
      flag(api, 'gate_shut');
      for (const [id, p] of Object.entries(api.state.players)) if (p.st !== 'away') api.tp(id, START.x(p.slot), 0, START.z, 0);
      if (api.state.step === 'a0_van') api.goto('a0_van'); // the objective and the hints start counting now
    }
    if (ev.t === 'sceneEnd' && ev.k === 'power') { // the picture leaves you staring at him, so that is where you are looking
      const q = CHASES.c2.hs; for (const [id, p] of Object.entries(api.state.players)) if (p.st === 'ok' && p.room === 'cellar') api.tp(id, p.x, p.y, p.z, Math.atan2(-(q.x - p.x), -(q.z - p.z)));
    }
  },
  /** A phone says its picture is up, and whether it has shown this scene before. */
  here(api, pid, i) { const s = api.state.scene; if (s?.data.wait) { s.data.here ??= {}; s.data.here[pid] = 1; if (i.seen) { s.data.seen ??= {}; s.data.seen[pid] = 1; } s.data.first ??= api.t; } },
  /** A vote to skip. {on:false} takes it back. Only first-timers have to agree: once everyone has seen it, one vote skips. */
  skip(api, pid, i) { const s = api.state.scene; if (!s || !SCENES[s.k]?.skip || s.data.cut) return; s.data.skip ??= {}; if (i.on === false) delete s.data.skip[pid]; else s.data.skip[pid] = 1; },
  step(api) {
    const s = api.state.scene; if (!s) return; const d = s.data, all = Object.entries(api.state.players).filter(([, p]) => p.st !== 'away');
    if (d.wait) {
      s.t0 = api.t; d.since ??= api.t;
      if (all.every(([id]) => d.here?.[id]) || api.t - d.since > WAIT_FIRST || (d.first !== undefined && api.t - d.first > WAIT_REST)) { d.wait = 0; delete d.skip; }
      return;
    }
    if (!d.skip || d.cut || !Object.keys(d.skip).length) return;
    const watching = all.filter(([, p]) => awake(api, p)); // a phone that is locked or gone never holds up the rest
    if (watching.every(([id]) => d.skip[id] || d.seen?.[id])) { d.cut = 1; s.dur = Math.min(s.dur, api.t - s.t0 + CUT_S); }
  },
};
