// Fresh air: the frozen front door, the moonflower, the maze lanterns, the sundial.
import { P, key, nearP, flag, holding, hands, is, doorPos, viaDoors, cool, sayLater, linkedN } from './lib.js';

export const frontdoor = {
  id: 'frontdoor',
  prompts(api, pid, out) { if (is(api, 'a4_ice')) P(api, pid, out, 'frontdoor', 'try', { ...doorPos('d_front'), h: 1.3 }, 'Leave', { icon: 'door', pri: 9 }); },
  use(api, pid, pr) { if (pr === 'frontdoor:try' && is(api, 'a4_ice')) { flag(api, 'front_tried'); api.sfx('ice', 0, 1.2, 16); api.say('front_iced'); } },
  solve: api => [...viaDoors(api, 'd_westhall').slice(0, 1), { go: doorPos('d_front'), use: 'frontdoor:try' }],
};

// Three coloured panes, eight facings each. Pane i passes the beam on when it faces the next one.
export const PANES = ['gh_glass_1', 'gh_glass_2', 'gh_glass_3'];
const TARGET = ['gh_glass_2', 'gh_glass_3', 'gh_flower'];
export function paneGoal(anchors, i) { const a = anchors[PANES[i]], b = anchors[TARGET[i]], yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z)); return ((Math.round(yaw / (Math.PI / 4)) % 8) + 8) % 8; }
export const panes = {
  id: 'panes',
  init(api) { api.state.puz.panes = { f: [0, 1, 2].map(i => (paneGoal(api.anchors, i) + 2 + Math.floor(api.rng() * 5)) % 8), lit: 0 }; },
  prompts(api, pid, out) { if (api.state.flags.flower_open) return; PANES.forEach((a, i) => { P(api, pid, out, 'panes', i + 'r', a, 'Turn the ' + ['red', 'gold', 'blue'][i] + ' glass', { icon: 'turn', pri: 2 }); }); },
  use(api, pid, pr) {
    const k = key('panes', pr), i = +k?.[0], z = api.state.puz.panes; if (!(i >= 0 && i < 3) || api.state.flags.flower_open) return;
    z.f[i] = (z.f[i] + 1) % 8; const q = api.anchors[PANES[i]]; api.sfx('glass_turn', q.x, q.y + 1, q.z); this.trace(api, pid);
  },
  trace(api, pid) {
    const z = api.state.puz.panes; let n = 0; while (n < 3 && z.f[n] === paneGoal(api.anchors, n)) n++;
    if (n > z.lit) { const q = api.anchors[TARGET[n - 1]]; api.sfx('beam', q.x, q.y + 1, q.z); } z.lit = n;
    if (n === 3) { flag(api, 'flower_open'); api.state.puz.items.garden_key = 'gh_flower'; api.say('flower_open'); api.sfx('bloom', -16.2, 1, -27); api.stat(pid, 'solves', 1); }
  },
  solve(api) { const z = api.state.puz.panes; return [0, 1, 2].filter(i => z.f[i] !== paneGoal(api.anchors, i)).map(i => ({ go: PANES[i], use: `panes:${i}r` })); },
};

export const LAMPS = ['mz_lamp_1', 'mz_lamp_2', 'mz_lamp_3', 'mz_lamp_4'];
// One flame alone will not stay. With friends in the maze, the first lantern gutters after LONELY seconds unless a second is lit,
// so two of you light up at two corners together. It is kinder the second time, and the third time it stays.
export const LONELY = [14, 26];
export const lamps = {
  id: 'lamps',
  init(api) { api.state.puz.lamps = { lit: [0, 0, 0, 0], prog: [0, 0, 0, 0], outs: 0, alone: 0 }; },
  active: api => is(api, 'a4_lamps', 'a4_chase'),
  secs: api => (is(api, 'a4_chase') ? 2 : linkedN(api) > 1 ? 4 : 2.5),
  prompts(api, pid, out) { if (!lamps.active(api)) return; const z = api.state.puz.lamps; LAMPS.forEach((a, i) => { if (!z.lit[i]) P(api, pid, out, 'lamps', i, a, 'Light the lantern', { hold: 99, icon: 'flame', pri: 5, p: z.prog[i] }); }); },
  step(api, dt) {
    if (!lamps.active(api)) return; const z = api.state.puz.lamps;
    for (let i = 0; i < 4; i++) if (!z.lit[i] && hands(api, 'lamps:' + i)) {
      z.prog[i] = Math.min(1, z.prog[i] + dt * hands(api, 'lamps:' + i, 1.2) / lamps.secs(api)); if (z.prog[i] < 1) continue;
      z.lit[i] = 1; const q = api.anchors[LAMPS[i]]; api.sfx('lantern', q.x, q.y + 1, q.z); for (const pid of holding(api, 'lamps:' + i)) api.stat(pid, 'solves', 1);
    }
    const on = z.lit.filter(Boolean).length; if (on !== 1 || !is(api, 'a4_lamps') || api.present().length < 2 || z.outs >= LONELY.length) { z.alone = 0; return; }
    const i = z.lit.indexOf(1), q = api.anchors[LAMPS[i]], was = z.alone; if (!was) api.say('lamp_lonely'); z.alone += dt; const left = LONELY[z.outs] - z.alone; if (left < 5 && left + dt >= 5) api.sfx('candle', q.x, q.y + 1.4, q.z);
    if (left <= 0) { z.lit[i] = 0; z.prog[i] = 0.5; z.alone = 0; z.outs++; api.sfx('breath', q.x, q.y + 1.4, q.z); api.say('lamp_out'); }
  },
  out(api) { const z = api.state.puz.lamps; z.lit = [0, 0, 0, 0]; z.prog = [0, 0, 0, 0]; api.sfx('lanterns_die'); },
  solve(api) { const z = api.state.puz.lamps, o = LAMPS.map((a, i) => ({ go: a, hold: 'lamps:' + i, secs: 99 })).filter((_, i) => !z.lit[i]); return o.length ? o : [{ go: is(api, 'a4_chase') ? 'mz_sundial' : 'mz_in', wait: 1 }]; },
};

// Water the moonflower: Thorne's kindness.
export const watering = {
  id: 'watering',
  prompts(api, pid, out) { if (api.state.flags.flower_open && api.has('watering_can')) P(api, pid, out, 'watering', 'pour', 'gh_flower', 'Water her', { hold: 1.5, icon: 'can' }); },
  use(api, pid, pr) { if (pr === 'watering:pour' && api.take('watering_can')) { api.state.puz.kind.thorne = 1; api.sfx('water', -16.2, 1, -27); api.say('kind_thorne'); api.stat(pid, 'kind', 1); } },
};

// Her own stone. Once Thorne is at rest Pip is standing by it, in the quiet, and says whose it is. Nobody is stopped: you watch, or you walk past.
// It starts when the title of the act has gone and nobody is talking. z.t: seconds since somebody came near. It waits for them for as long as they are out here.
const G = { near: 9, secs: 14.8, turn: 5.4, go: 10.6 };
export const grave = {
  id: 'grave',
  init(api) { api.state.puz.grave = { t: -1 }; },
  step(api, dt) {
    const s = api.state, z = s.puz.grave, g = api.anchors.mz_grave_pip; if (!z || z.done) return;
    if (z.t >= 0 && !is(api, 'a5_open')) { z.done = 1; if (!s.npcs.pip?.case) delete s.npcs.pip; sayLater(api, [2, 'a5_voice_back']); return; } if (!is(api, 'a5_open') || s.chase || s.scene) return;
    if (P_(api).some(p => HOUSE(p.room))) { if (z.t < 0 || z.t > G.secs) { z.done = 1; delete s.npcs.pip; sayLater(api, [1, 'a4_gate_back'], [8.5, 'a5_voice_back']); return; } }
    if (z.t > G.secs) return; const n = s.npcs.pip, near = P_(api).filter(p => p.room === 'maze').map(p => [Math.hypot(p.x - g.x, p.z - g.z), p]).sort((a, b) => a[0] - b[0])[0];
    if (z.t < 0) { if (s.stepT < 7.5 || !near || near[0] > G.near || !api.quiet()) return; z.t = 0; s.npcs.pip = { kind: 'pip', x: g.x - 0.75, y: 0, z: g.z + 0.35, yaw: -0.75, mode: 'idle' }; api.sfx('ghost_arrive', g.x, 1, g.z); }
    const was = z.t; z.t += dt; const at = v => was < v && z.t >= v; if (!n) return;
    if (at(2.2)) api.say('a4_pip_mine_1'); if (at(6.2)) api.say('a4_pip_mine_2');
    if (z.t > G.turn && z.t < G.go - 0.6 && near) n.yaw = ease(n.yaw, Math.atan2(-(near[1].x - n.x), -(near[1].z - n.z)), dt); // she turns to whoever is nearest to tell them the rest
    if (z.t > G.go) { n.mode = 'walk'; n.yaw = ease(n.yaw, 0, dt); n.z -= dt * 0.75; } // and goes on, past it, into the snow
    if (z.t > G.secs) { api.sfx('ghost_arrive', n.x, 1, n.z); delete s.npcs.pip; }
  },
};
const P_ = api => Object.values(api.state.players).filter(p => p.st === 'ok'), HOUSE = r => !['maze', 'glasshouse', 'yard'].includes(r), ease = (a, b, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, dt * 3);
