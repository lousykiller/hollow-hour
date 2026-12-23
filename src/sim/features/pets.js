// Pip's two animals (docs/STORY.md). None in act 1, then one at a time: Willow in acts 2 and 5, Roadie in acts 3 and 4, both at the very end.
// Each has a home, one job, and a first meeting. Most rooms have no animal in them most of the time.
// Quiet help: a party that has been stuck for a long while may find that act's animal minding its own business a few metres from the right place. Nobody is ever told.
// state.npcs.willow|roadie = {kind,x,y,z,yaw,mode,...}, only while it is about. Keys starting with _ are bookkeeping, not drawn. quiet = it is busy with its own life: no button.
import { P, key, walkTo, nearest, dist, nearP, flag, cool, gag, is, act, fling, pos, found, foeNear, sayLater, calm, danger } from './lib.js';
import { solve } from '../quest.js';
import { SPOTS, wallOpen } from './gerald.js';
import { ANCHORS } from '../../shared/anchors.js';
import { DOORS } from '../../shared/mapdata.js';

const shelf = a => ({ x: a.x, y: a.y + (a.h ?? 0), z: a.z, yaw: (a.ry ?? 0) * Math.PI / 180, room: a.room });   // Willow's gap between the china cats
const HOME = { willow: { 2: shelf(ANCHORS.ki_catshelf ?? ANCHORS.di_shelf), 5: { x: 15.6, y: 0, z: 13.4 } }, roadie: { 3: { x: -10.2, y: 5, z: -3.3 }, 4: { x: -12.4, y: 0, z: -22.4 } } };
export const WHO = { 2: 'willow', 3: 'roadie', 4: 'roadie', 5: 'willow' };
const npcs = api => api.state.npcs, make = (api, kind, a, o = {}) => (npcs(api)[kind] = { kind, x: a.x, y: a.y, z: a.z, yaw: a.yaw ?? 0, mode: 'idle', ...(kind === 'roadie' ? { on: null, shiver: 0 } : {}), ...o });
const busy = api => { const s = api.state; return !!(s.chase || s.boss || s.scene || s.lesson); }, room = (api, a) => a.room ?? api.world.roomAt(a.x, a.y + 0.3, a.z), players = api => Object.values(api.state.players).filter(p => p.st === 'ok');
const unseen = (api, a, r = 6) => players(api).every(p => dist(p, a) > r && p.room !== room(api, a)), home = (api, k) => HOME[k][act(api)];
const go = (api, k) => { delete npcs(api)[k]; };

// ---- quiet help
export const STUCK_S = 120, REST_S = 120, STAY_S = 20;
const DOES = { willow: ['groom', 'sleep', 'sit', 'stretch'], roadie: ['sit', 'sleep', 'sit'] };
// A free patch of floor from 2 to 4 metres off, in the same room. Never on top of the thing itself.
function beside(api, a) {
  const y = api.world.groundAt(a.x, a.y + 0.4, a.z), here = room(api, a); if (!here) return null;
  for (let i = 0, t = api.rng() * 6.283; i < 12; i++, t += 2.4) { const d = 2.1 + api.rng() * 1.7, q = { x: a.x + Math.cos(t) * d, y: y > -Infinity ? y : a.y, z: a.z + Math.sin(t) * d }; if (room(api, q) !== here) continue; const w = api.world.path(a, q, () => true), e = w?.at(-1); if (e && Math.hypot(e.x - q.x, e.z - q.z) < 0.3 && w.length < 4) return q; }
  return null;
}
// In by a doorway, the one furthest from everybody.
function wayIn(api, r) { let best = null, bd = 2.5; for (const d of DOORS) if ((d.a === r || d.b === r) && !api.state.doors[d.id]?.locked) { const near = Math.min(...players(api).map(p => Math.hypot(p.x - d.x, p.z - d.z))); if (near > bd) { bd = near; best = { x: d.x, y: d.y, z: d.z }; } } return best; }
export const quiet = {
  id: 'quiet',
  init(api) { api.state.puz.quiet = { on: null, next: 0, stray: 300 }; },
  visit(api, k, a) {
    const to = beside(api, a), r = to && room(api, to), from = to && wayIn(api, r); if (!from) return false; const n = make(api, k, from, { quiet: 1, mode: 'walk' });
    api.state.puz.quiet.on = { k, to, from, r, ph: 'in', t: 0, seen: 0, do: DOES[k][Math.floor(api.rng() * DOES[k].length)] }; n.yaw = Math.atan2(-(to.x - n.x), -(to.z - n.z)); return true;
  },
  step(api, dt) {
    const s = api.state, z = (s.puz.quiet ??= { on: null, next: 0, stray: 300 }), v = z.on, k = WHO[act(api)];
    if (v) {
      const n = npcs(api)[v.k]; if (!n || n.on || busy(api)) { if (n && !n.on && n.quiet) go(api, v.k); z.on = null; z.next = s.t + REST_S; return; }
      v.t += dt; if (v.ph === 'in') { n.mode = 'walk'; if (walkTo(api, n, v.to, v.k === 'willow' ? 1 : 1.2, dt)) { v.ph = 'stay'; v.t = 0; n.mode = v.do; n.yaw += 2; } else if (v.t > 80) v.ph = 'out'; }
      else if (v.ph === 'stay') { n.mode = v.do; if (players(api).some(p => p.room === v.r)) v.seen += dt; if (v.seen > STAY_S || v.t > 75) { v.ph = 'out'; v.t = 0; } }
      else { n.mode = 'walk'; if (walkTo(api, n, v.from, 1.1, dt) || v.t > 60) { go(api, v.k); z.on = null; z.next = s.t + REST_S; } }
      return;
    }
    if (!k || !s.flags['met_' + k] || busy(api) || s.arm || npcs(api)[k] && (npcs(api)[k].on || !unseen(api, npcs(api)[k])) || !cool(api, 'quiet', 4)) return;
    if (s.t > z.next && s.stepT - (s.puz.hint.since ?? s.stepT) > STUCK_S) {
      const g = solve(api).find(q => typeof q.go === 'string' && !q.wait), a = g && api.anchors[g.go]; if (!a) return;
      z.next = s.t + 45; if (api.rng() < 0.7 && quiet.visit(api, k, a)) z.next = s.t + REST_S; return;   // not every time
    }
    // Now and then, when nobody is stuck, it settles somewhere that means nothing. So its being there proves nothing.
    if (s.t > z.stray && s.t > z.next) { z.stray = s.t + 200 + api.rng() * 200; const ps = players(api), p = ps[Math.floor(api.rng() * ps.length)]; if (p && api.rng() < 0.6) { const all = Object.values(ANCHORS).filter(a => a.room === p.room && a.type !== 'foe'), a = all[Math.floor(api.rng() * all.length)]; if (a) quiet.visit(api, k, a); } }
  },
};

// Willow never seems to arrive. She is simply already there.
const SHELF = { a2_sneak: 'w_stockpot', a5_books: 'li_book_5' };
export const willow = {
  id: 'willow',
  init(api) { api.state.puz.cat = { pets: {}, at: null, paw: 0 }; },
  prompts(api, pid, out) { const n = npcs(api).willow, z = api.state.puz.cat; if (n && act(api) > 0 && n.vis !== 0 && !n.quiet) P(api, pid, out, 'willow', 'pet', n, z.paw ? (found(api, 'k_spoon') ? 'SHOW WILLOW THE SPOON' : 'STOP WILLOW') : 'Pet Willow', { h: n.high && !z.paw ? 0 : 0.5, r: z.paw ? 2.2 : 1.6, icon: 'paw', pri: z.paw ? 6 : -0.6 }); },
  use(api, pid, pr) {
    if (pr !== 'willow:pet') return; const z = api.state.puz.cat, n = npcs(api).willow; if (!n || n.quiet) return;
    if (z.paw) { z.paw = 0; n.mode = 'sit'; api.say(found(api, 'k_spoon') ? 'cat_spoon' : 'cat_saved'); api.stat(pid, 'pets', 1); return; }
    const c = (z.pets[pid] = (z.pets[pid] || 0) + 1); api.say('cat_pet_' + Math.min(3, c), { to: pid }); api.stat(pid, 'pets', 1);
    if (c < 3) { n.mode = 'purr'; api.sfx('purr', n.x, n.y + 0.4, n.z); return; }
    z.pets[pid] = 0; n.mode = 'swat'; api.sfx('cat_hiss', n.x, n.y + 0.4, n.z); const p = api.state.players[pid]; fling(api, pid, (p.x - n.x) * 3, 2, (p.z - n.z) * 3, 0.5, 'swat'); api.badge('cat_scratch', pid);
  },
  step(api) {
    const s = api.state, z = s.puz.cat; let n = npcs(api).willow;
    if (n?.stay) { if (nearest(api, n)[1] < 22 && !s.flags.picked_us) { flag(api, 'picked_us'); api.say('ep_van_pets_1'); sayLater(api, [5, 'ep_van_pets_2']); api.sfx('meow', n.x, n.y + 0.6, n.z); } return; }
    if (n?.quiet || act(api) === 7) return; if (WHO[act(api)] !== 'willow') { if (n && unseen(api, n)) go(api, 'willow'); return; }
    // The first meeting. The kitchen door has slammed, it is dark and quiet, and two eyes open on the shelf.
    if (!s.flags.met_willow) { if (!is(api, 'a2_sneak') || is(api, 'a2_sneak') && s.stepT > 9 && !busy(api) && (nearest(api, home(api, 'willow'))[1] < 6 || s.stepT > 40)) { flag(api, 'met_willow'); if (is(api, 'a2_sneak')) { make(api, 'willow', home(api, 'willow'), { high: 1, mode: 'stare', eyes: 1 }); if (nearest(api, home(api, 'willow'))[1] < 9) sayLater(api, [2, 'host_cat', null, 'a2_sneak']); } } return; }
    if (z.paw && n) { if (api.t < z.paw) return; z.paw = 0; n.mode = 'smug'; api.sfx('plate_smash', n.x, n.y, n.z); api.noise(n.x, n.y, n.z, 16, null); api.say('cat_crash'); return; }
    if (n && !s.chase && foeNear(api, 'hush', n, 7) && nearest(api, n)[1] < 12 && cool(api, 'cat_hush', 300)) { n.mode = 'purr'; api.sfx('purr', n.x, n.y + 0.4, n.z); api.say('cat_hush'); }
    // The worst possible moment: something is hunting nearby and somebody is creeping past.
    const shelf = SHELF[s.step]; if (shelf && !busy(api)) { const a = api.anchors[shelf], [who, d] = nearest(api, a, p => p.sneak); if (who && d < 5 && danger(api, a, 12) < 12 && cool(api, 'shelf', 240)) { n = make(api, 'willow', a, { mode: 'paw', high: 1 }); z.at = null; z.paw = api.t + 3.5; api.say('cat_shelf'); return; } }
    if (!cool(api, 'cat', 3)) return;
    // She stares at walls. There is a boy in them.
    const w = !busy(api) && [0, 2].find(i => wallOpen(api, i) && players(api).some(p => p.room === api.anchors[SPOTS[i]].room)), a = w !== undefined && w !== false ? api.anchors[SPOTS[w]] : null;
    if (a) { if (z.at === SPOTS[w] && n || nearest(api, a)[1] < 3 || n && nearest(api, n)[1] < 2.5) return; z.at = SPOTS[w]; const yaw = (a.ry ?? 0) * Math.PI / 180; n = make(api, 'willow', { x: a.x - Math.sin(yaw) * 1.1, y: a.y, z: a.z - Math.cos(yaw) * 1.1, yaw: yaw + Math.PI }, { mode: 'stare' }); if (cool(api, 'cat_wall' + w, 1e6)) api.say('cat_wall'); api.sfx('meow', n.x, n.y + 0.4, n.z); return; }
    // Otherwise she is at home, or nowhere.
    const h = home(api, 'willow'); if (n && !unseen(api, n)) return; if (busy(api) || is(api, 'a2_fuses', 'a2_valve') || !unseen(api, h, 3)) { if (n) go(api, 'willow'); return; } if (!n || dist(n, h) > 1) { z.at = null; make(api, 'willow', h, { mode: 'sleep', high: +(h.y > 1 && h.y < 4) }); }
  },
};

const wolf = (api, n, p) => { const b = api.state.boss, f = b && api.state.foes[b.id]; return !!f && f.vis !== 0 && !calm(f) && n.fought !== b.id && dist(p, f) < 18; };
export const roadie = {
  id: 'roadie',
  prompts(api, pid, out) {
    const n = npcs(api).roadie; if (!n || n.quiet || n.busy || act(api) === 0) return; const p = api.state.players[pid];
    if (n.on === pid) out.push({ id: 'roadie:down', x: p.x, y: p.y + 1.2, z: p.z, r: 9, label: wolf(api, n, p) ? 'LET ROADIE AT IT' : 'Put Roadie down', hold: 0.5, icon: 'paw', pri: wolf(api, n, p) ? 1 : -3 });
    else if (!n.on && !p.carry) { if (api.has('bones')) P(api, pid, out, 'roadie', 'feed', n, 'Give Roadie a biscuit', { h: 0.4, r: 1.7, icon: 'bone', pri: 1 }); P(api, pid, out, 'roadie', 'up', n, 'Pick up Roadie', { h: 0.4, r: 1.5, icon: 'paw', pri: -0.4 }); }
  },
  use(api, pid, pr) {
    const k = key('roadie', pr), n = npcs(api).roadie; if (!n || n.quiet) return;
    if (k === 'feed' && !n.on && api.take('bones')) { api.say('dog_fed'); api.badge('good_dog'); api.stat(pid, 'pets', 1); n.mode = 'beg'; n._eat = api.t + 5; api.sfx('dog_happy', n.x, n.y + 0.4, n.z); return; }
    if (k === 'up' && !n.on && !api.state.players[pid].carry) { n.on = pid; n.mode = 'held'; api.stat(pid, 'pets', 1); api.sfx('yip', n.x, n.y + 1, n.z); if (cool(api, 'roadie_up', 90)) api.say('roadie_up'); }
    if (k === 'down' && n.on === pid) { n.on = null; n.by = pid; n.mode = 'idle'; n._idle = api.t + 12; if (cool(api, 'roadie_down', 90)) api.say('roadie_down', { to: pid }); const b = api.state.boss; if (wolf(api, n, n)) { n.fought = b.id; n.after = b.id; n.mode = 'charge'; api.say('roadie_charge'); api.sfx('tiny_howl', n.x, n.y + 0.4, n.z); } }
  },
  emote(api, pid, k) { const n = npcs(api).roadie; if (k === 'scream' && n && !n.quiet && (n.on === pid || nearP(api, pid, n, 5)) && cool(api, 'howl', 12)) { api.say('roadie_howl'); api.sfx('howl', n.x, n.y + 0.5, n.z); api.noise(n.x, n.y, n.z, 14, pid); } },
  step(api, dt) {
    const s = api.state; let n = npcs(api).roadie; if (n?.stay || n?.quiet) return;
    if (WHO[act(api)] === 'roadie' && !s.flags.met_roadie) {
      // The first meeting, upstairs: a terrible growl, and the shadow of a wolf all over the wall. Then he steps out.
      if (s.act > 3) { flag(api, 'met_roadie'); return; } if (!is(api, 'a3_dolls') || busy(api) || !(nearest(api, api.anchors.wh_wolf)[1] < 9 || s.stepT > 30 && players(api).some(p => p.room === 'westhall'))) return;
      const h = { x: -8.3, y: 5, z: 11.6, yaw: Math.PI / 2 };   /* between the night-light and the long bare wall, wh_wolf */ flag(api, 'met_roadie'); n = make(api, 'roadie', h, { mode: 'growl', wolf: 1, busy: 1, _wolf: api.t + 5 }); api.sfx('dog_growl', h.x, h.y + 1, h.z); return;
    }
    if (n?._wolf) { if (api.t < n._wolf) return; delete n._wolf; n.wolf = 0; n.busy = 0; n.mode = 'sit'; n._idle = api.t + 8; api.sfx('yip', n.x, n.y + 0.4, n.z); api.say('new_roadie'); return; }
    // Between the party and the Hush, on the stairs. She stops.
    if (s.chase?.id === 'c3' && s.flags.pet_stair && !s.flags.pet_stood) { const f = s.foes.hush; if (f) { flag(api, 'pet_stood'); const [who] = nearest(api, f), p = who && s.players[who], d = p ? Math.max(0.1, Math.hypot(p.x - f.x, p.z - f.z)) : 1, x = p ? f.x + (p.x - f.x) / d * 1.5 : f.x, z = p ? f.z + (p.z - f.z) / d * 1.5 : f.z, g = api.world.groundAt(x, f.y + 0.6, z); make(api, 'roadie', { x, y: g > -Infinity ? g : f.y, z, yaw: Math.atan2(-(f.x - x), -(f.z - z)) }, { mode: 'growl', busy: 1 }); api.sfx('tiny_bark', x, f.y + 0.4, z); sayLater(api, [2, 'c3_wren_dog']); } return; }
    // The Keeper has a brass finger, and somebody very small has had enough of it.
    if (s.act === 7 && is(api, 'a7_p1') && s.boss?.id === 'keeper' && s.boss.t > 22 && !s.flags.pet_bit) { const f = s.foes.keeper, a = api.anchors.sp_tower_0; if (f) { flag(api, 'pet_bit'); make(api, 'roadie', a, { after: 'keeper', fought: 'keeper', by: nearest(api, f)[0], mode: 'charge', _go: api.t + 14 }); api.say('roadie_charge'); api.sfx('tiny_howl', a.x, a.y + 0.4, a.z); } return; }
    if (!n) { if (WHO[act(api)] === 'roadie' && !busy(api) && cool(api, 'roadie_home', 5)) { const h = home(api, 'roadie'); if (unseen(api, h, 3)) make(api, 'roadie', h, { mode: 'sit' }); } return; }
    const p = n.on && s.players[n.on]; if (n.on && (!p || ['away', 'asleep', 'held', 'waking'].includes(p.st) || p.carry)) { n.on = null; n.mode = 'idle'; }
    if (p && n.on) { n.x = p.x; n.y = p.y; n.z = p.z; n.yaw = p.face; api.stat(n.on, 'dogsec', dt); }
    const d = danger(api, n, 16), sh = Math.round((1 - d / 16) * 10) / 10; if (sh !== n.shiver) { if (n.on && sh >= 0.4 && n.shiver < 0.4 && cool(api, 'shake', 45)) api.say('roadie_shake', { to: n.on }); n.shiver = sh; }
    if (n.after) { // believes he is a wolf: once per fight, and the boss believes it too
      const f = s.boss?.id === n.after && s.foes[n.after]; if (!f || n.on) { n.after = null; return; }
      n.mode = 'charge'; walkTo(api, n, f, 7.5, dt); if (dist(n, f) < 1.8 || n._go && api.t > n._go - 8) { gag(api, 'roadie', n.by); api.sfx('tiny_bark', n.x, n.y + 0.4, n.z); if (n.after === 'keeper') api.sfx('clang', n.x, n.y + 1, n.z); api.badge('small_wolf'); n.after = null; } return;
    }
    if (n._go && api.t > n._go) { go(api, 'roadie'); return; } if (n._go || n.on || n._eat > api.t) return;
    if (WHO[act(api)] !== 'roadie' || busy(api) && !s.boss) { if (unseen(api, n, 5) || n.busy && !s.chase) go(api, 'roadie'); return; }
    // The boy in the nursery wall.
    const w = wallOpen(api, 1) && api.anchors[SPOTS[1]]; if (w && !n.busy && nearest(api, w)[1] < 7 && dist(n, w) < 14) { if (walkTo(api, n, { x: w.x, y: w.y, z: w.z }, 2, dt) || dist(n, w) < 1.6) { n.mode = 'growl'; if (cool(api, 'dog_wall', 1e6)) { api.say('dog_wall'); api.sfx('dog_growl', n.x, n.y + 0.3, n.z); } } else n.mode = 'walk'; return; }
    if (n._idle > api.t || n.busy) { if (!n.busy) n.mode = n.shiver > 0.4 ? 'shake' : 'idle'; return; }
    // Put down, he goes home on his own. He has a door to mind.
    const h = home(api, 'roadie'); if (dist(n, h) < 0.6) { n.mode = n.shiver > 0.4 ? 'shake' : 'sit'; return; } if (dist(n, h) > 20 && unseen(api, n)) { make(api, 'roadie', h, { mode: 'sit', shiver: n.shiver }); return; } n.mode = 'walk'; walkTo(api, n, h, 1.8, dt);
  },
};
