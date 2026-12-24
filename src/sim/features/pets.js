// Pip's three animals. None in act 1. The party meets them one by one, keeps them, and has ONE out at a time, picked in the casebook.
// Each helps in its own way, by itself. No animal has a button in the world, and none ever says what to do:
//   Benny whines when a player is close to something that matters. He looks at the player, never at the thing.
//   Roadie growls, then barks, at whatever is coming. He looks straight at it, even through a wall.
//   Willow goes to the nearest free hiding place when something is after you, and waits there with her eyes shining.
// The first meetings belong to foes/entrances.js: flags.<name>_met means "yours now". While flags.pet_busy names one, that animal is theirs.
// state.puz.pets = { have: [names], out: name|null, with: pid }. state.npcs.<name> = { kind, x, y, z, yaw, mode, look, vis }, only while it is out. Keys starting with _ are bookkeeping.
import { walkTo, nearest, dist, flag, cool, act, foeNear, sayLater, calm, danger, hunted, found } from './lib.js';
import { solve } from '../quest.js';
import { NOTE_AT } from './items.js';
import { SPOTS, wallOpen } from './gerald.js';
import { ANCHORS } from '../../shared/anchors.js';

export const PETS = ['benny', 'roadie', 'willow'];
export const JOINS = { benny: 2, roadie: 3, willow: 4 }, STUCK_S = 120;
export const NEAR = 4.5, GROWL = 14, BARK = 8, LEAD = 22;
const HIDES = Object.values(ANCHORS).filter(a => a.type === 'hide'), HUNT = ['hush', 'suet', 'nettle', 'thorne', 'latch', 'keeper'];
const npcs = api => api.state.npcs, up = api => Object.entries(api.state.players).filter(([, p]) => p.st === 'ok' || p.st === 'hidden');
const face = (n, q) => { n.look = { x: q.x, y: (q.y ?? 0) + 1, z: q.z }; n.yaw = Math.atan2(-(q.x - n.x), -(q.z - n.z)); };
const away = s => !!(s.scene || s.lesson || s.chase || s.boss && !(s.boss.id === 'thorne' && s.step !== 'a4_chase'));   // Thorne walks the maze all the while: that is not a fight yet

// Everything in the house that is still worth finding, as [id, place].
export function matters(api) {
  const s = api.state, L = Object.entries(s.puz.items).filter(([id]) => id !== 'cyl_blank' || s.flags.film_done).map(([id, a]) => [id, ANCHORS[a]]);
  for (const id in NOTE_AT) if (!found(api, id)) L.push([id, ANCHORS[NOTE_AT[id]]]);
  SPOTS.forEach((a, i) => { if (wallOpen(api, i)) L.push([a, ANCHORS[a]]); });
  for (const g of solve(api)) if (typeof g.go === 'string' && !g.wait) L.push([s.step + g.go, ANCHORS[g.go]]);
  return L.filter(q => q[1]);
}
const TRAIT = {
  benny(api, n, z) {
    const s = api.state; if (n._w > s.t) { const p = s.players[z.with]; n.mode = 'whine'; if (p) face(n, p); return true; }
    if (s.t < (z.hush ?? 0) || !cool(api, 'benny', 0.5)) return false; let best = null, bd = NEAR;
    for (const [id, a] of matters(api)) { if ((z.told[id] ?? 0) > 1) continue; for (const [pid, p] of up(api)) { if (p.st !== 'ok' || p.room !== (a.room ?? p.room)) continue; const d = dist(p, a); if (d < bd) { bd = d; best = [id, pid]; } } }
    if (!best) return false; z.with = best[1]; if (dist(n, s.players[best[1]]) > 4) return false;   // he goes to them first
    z.told[best[0]] = (z.told[best[0]] ?? 0) + 1; n._w = s.t + 3; z.hush = s.t + 14; n.mode = 'whine'; face(n, s.players[z.with]); api.sfx('dog_whine', n.x, n.y + 0.4, n.z); return true;
  },
  roadie(api, n, z) {
    const s = api.state, U = s.foes.understudy || s.foes.onemore; if (U && !['hoist', 'up', 'heel'].includes(U.mode) && Math.abs(U.y - n.y) < 5 && dist(n, U) < 9) { face(n, U); n.mode = 'growl'; if (cool(api, 'roadie_growl', 3.5)) api.sfx('tiny_growl', n.x, n.y + 0.3, n.z); return true; }   // it may look like your friend
    let f = null, d = GROWL; for (const k of HUNT) { const q = s.foes[k]; if (q && q.vis !== 0 && !calm(q) && Math.abs(q.y - n.y) < 5 && dist(n, q) < d) { f = q; d = dist(n, q); } }
    const c = s.foes_near; if (!f && c && Math.hypot(c.x - n.x, c.z - n.z) < GROWL + 6) { f = { x: c.x, y: n.y, z: c.z }; d = GROWL; }   // not in the room yet
    n.shiver = Math.round((1 - danger(api, n, 16) / 16) * 10) / 10; if (!f) return false; if (s.players[z.with]?.st === 'hidden') { n.mode = 'shiver'; n.look = null; return true; } face(n, f); const near = d < BARK; n.mode = near ? 'bark' : 'growl';
    if (cool(api, 'roadie_' + n.mode, near ? 1.1 : 3.5)) api.sfx(near ? 'tiny_bark' : 'tiny_growl', n.x, n.y + 0.3, n.z); return true;   // never api.noise: he warns you, he does not give you away
  },
  willow(api, n, z, dt) {
    const s = api.state, p = s.players[z.with]; if (!p) return false;
    if (p.st === 'hidden') { n.mode = foeNear(api, 'hush', n, 9) ? 'purr' : 'sit'; n.look = null; if (n.mode === 'purr' && cool(api, 'cat_hush', 8)) api.sfx('purr', n.x, n.y + 0.4, n.z); return true; }   // she is not afraid of Her
    const M = s.foes.onemore; if (M && !['up', 'heel'].includes(M.mode) && Math.abs(M.y - n.y) < 1.5 && dist(n, M) < 8 && !hunted(s, p, 16)) { if (dist(n, M) > 0.7) walkTo(api, n, M, 1.6, dt); else { face(n, M); n.mode = 'purr'; if (cool(api, 'cat_more', 9)) api.sfx('purr', n.x, n.y + 0.4, n.z); } return true; }   // round its ankles, as she does with Her
    if (!hunted(s, p, 16)) { n._to = null; return false; }
    const free = a => Math.abs(a.y - p.y) < 1.5 && !Object.values(s.players).some(q => q.hide === a.id); if (!n._to || !free(ANCHORS[n._to])) { const a = HIDES.filter(a => free(a) && dist(p, a) < LEAD).sort((a, b) => dist(p, a) - dist(p, b))[0]; n._to = a?.id ?? null; if (a) api.sfx('meow', n.x, n.y + 0.4, n.z); }
    const a = ANCHORS[n._to]; if (!a) return false; if (dist(n, a) > 1.3 && dist(n, p) < 7) walkTo(api, n, a, 4.4, dt); else face(n, p); n.mode = 'lead'; n.eyes = 1; return true;
  },
};
export const pets = {
  id: 'pets',
  init(api) { api.state.puz.pets = { have: [], out: null, with: null, told: {} }; },
  puz(api, pid, a) { const z = api.state.puz.pets; if (a?.out === null || z.have.includes(a?.out)) { z.out = a.out; api.sfx('ui_tap'); } },
  emote(api, pid, k) { const n = npcs(api).roadie, p = api.state.players[pid]; if (k === 'scream' && n && !n.stay && dist(p, n) < 5 && cool(api, 'howl', 12)) api.sfx('howl', n.x, n.y + 0.5, n.z); },
  step(api, dt) {
    const s = api.state, z = (s.puz.pets ??= { have: [], out: null, with: null, told: {} }), N = npcs(api);
    if (s.puz.dog || N.biscuit) { delete s.puz.dog; delete N.biscuit; if (s.step === 'a1_piano' && !s.puz.piano.tuned && !api.has('tuning_key')) api.give('tuning_key'); }   // a night saved before the corgi was called Benny
    if (N.willow?.stay) return;   // waiting at the van: the epilogue has the words for it
    for (const k in JOINS) if (act(api) > JOINS[k]) s.flags[k + '_met'] ||= 1;   // a chapter was skipped, or nobody came by
    const busy = s.flags.pet_busy;
    for (const k of PETS) if (s.flags[k + '_met'] && !z.have.includes(k) && busy !== k) { z.have.push(k); z.out = k; if (z.have.length === 2) api.emit({ t: 'first', k: 'pets' }); }
    for (const k of PETS) if (N[k] && k !== busy && (k !== z.out || away(s) && z.tower !== 1 || act(api) === 7 && z.tower !== 1)) pets.fade(N, k, dt);
    if (s.step === 'a7_p1' && pets.tower(api, z, dt)) return;
    if (z.have.includes('benny') && z.out !== 'benny' && !away(s) && !hunted(s, up(api)[0]?.[1] ?? { x: 0, y: 0, z: 0 }) && s.stepT - (s.puz.hint.since ?? s.stepT) > STUCK_S && z.far !== s.step) { z.far = s.step; const q = ANCHORS.ki_soup; api.sfx('dog_whine', q.x, 1, q.z); }   // once, a long way off
    if (!z.out || busy || away(s) || act(api) < 2 || act(api) === 7) return;
    if (z.out === 'benny' && /^a4_(lamps|sundial)$/.test(s.step) && s.flags.lesson_thorne && !s.flags.shark_done && s.stepT > 45 && s.stepT < 170 && !s.chase) { if (N.benny) pets.fade(N, 'benny', dt); return; }   // off under the snow for a while: foes/entrances.js brings him back
    // It keeps to one of you, and changes over when that one is gone. Benny goes to whoever is close to something, Willow to whoever is hunted.
    const ps = up(api); if (!ps.length) return; if (!ps.some(([k]) => k === z.with)) z.with = ps[0][0];
    if (z.out === 'willow' && !hunted(s, s.players[z.with], 16)) { const q = ps.find(([, p]) => p.st === 'ok' && hunted(s, p, 16)); if (q) z.with = q[0]; }
    const p = s.players[z.with]; let n = N[z.out];
    if (!n) { const b = [Math.sin(p.yaw) * 1.6, Math.cos(p.yaw) * 1.6], ok = api.world.roomAt(p.x + b[0], p.y + 0.3, p.z + b[1]) === p.room; n = N[z.out] = { kind: z.out, x: p.x + (ok ? b[0] : 0), y: p.y, z: p.z + (ok ? b[1] : 0), yaw: p.yaw, mode: 'idle', look: null, vis: 0 }; }
    if (n.vis !== undefined && n.vis < 1) n.vis = Math.min(1, n.vis + dt * 1.6); n.eyes = 0;
    if (TRAIT[z.out](api, n, z, dt)) return; n.look = null;
    const d = dist(n, p); if (d > 2.4 || n._f && d > 1.5) { n._f = 1; n.mode = d > 4 ? 'run' : 'walk'; walkTo(api, n, p, d > 7 ? 7 : d > 4 ? 4.6 : 2.4, dt); n._s = 0; return; }
    n._f = 0; n._s = (n._s ?? 0) + dt; pets.rest(api, n, p, z);
  },
  // In the tower the one that is out has its moment, once. The words are Wren's.
  tower(api, z, dt) {
    const s = api.state, f = s.foes.keeper, N = npcs(api); if (!z.out || !f || s.flags.pet_busy || z.tower === 2 || !(s.boss?.t > 22)) return false; const ps = up(api).filter(([, p]) => p.st === 'ok'); if (!ps.length) return false;
    if (!z.tower) { const a = ANCHORS.sp_tower_0; z.tower = 1; z.tt = 0; N[z.out] = { kind: z.out, x: a.x, y: a.y, z: a.z, yaw: 0, mode: 'idle', vis: 1 }; api.sfx({ benny: 'dog_happy', roadie: 'tiny_howl', willow: 'meow' }[z.out], a.x, a.y + 0.4, a.z); sayLater(api, [4, 'a7_' + z.out, null, 'a7_p1']); }
    const n = N[z.out]; if (!n) return false; z.tt += dt; if (z.tt > 9) { z.tower = 2; return false; }
    if (z.out === 'willow') { n.mode = 'stare'; face(n, f); return true; }
    const mid = ANCHORS.to_hand, q = z.out === 'roadie' ? f : ps.map(e => e[1]).sort((a, b) => dist(b, mid) - dist(a, mid))[0];
    if (dist(n, q) > 1.6) { n.mode = z.out === 'roadie' ? 'charge' : 'run'; walkTo(api, n, q, z.out === 'roadie' ? 7.5 : 4.6, dt); } else { n.mode = z.out === 'roadie' ? 'bite' : 'lean'; face(n, q); if (z.out === 'roadie' && !z.bit) { z.bit = 1; api.sfx('clang', n.x, n.y + 1, n.z); } }
    return true;
  },
  // Stand still beside one and it leans on you. Otherwise it sits, and after a while it gets on with its own life.
  rest(api, n, p, z) {
    if (n._s < 2 || p.anim !== 'idle') { n.mode = n._s < 1 ? 'idle' : 'sit'; return; }
    if (n._s < 7) { if (cool(api, 'lean_' + z.with, 30)) { n._l = n._s; api.stat(z.with, 'pets', 1); if (n.kind !== 'willow') api.badge('good_dog', z.with); api.sfx(n.kind === 'willow' ? 'purr' : 'dog_happy', n.x, n.y + 0.4, n.z); } n.mode = n._l ? (n.kind === 'willow' ? 'rub' : 'lean') : 'sit'; return; }
    n._l = 0; n.mode = n._s % 24 < 14 ? (n.kind === 'willow' ? 'groom' : 'sniff') : 'sit';
  },
  fade(N, k, dt) { const n = N[k]; n.vis = (n.vis === undefined ? 1 : n.vis) - dt * 1.6; if (n.vis <= 0) delete N[k]; },
};
