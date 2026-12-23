// Pip's three pets. Biscuit leads the way (he is the hint system), Willow stares and pushes things off shelves, Roadie shivers near danger.
// state.npcs.biscuit|willow|roadie = {kind,x,y,z,yaw,mode,...}. Keys starting with _ are bookkeeping, not drawn.
import { P, key, walkTo, nearest, dist, nearP, flag, cool, gag, is, act, stepT, fling, pos, found, foeNear, sayLater, calm, danger } from './lib.js';
import { solve, wayBack } from '../quest.js';
import { SPOTS, wallOpen } from './gerald.js';

const npc = (kind, a) => ({ kind, x: a.x, y: a.y, z: a.z, yaw: 0, mode: 'idle' });
// He takes you to the room, and there he sits. Only somebody who has asked for the last hint is taken to the thing itself.
const shows = s => { const o = s.objective; return o && o.x !== undefined && !(o.find && Object.values(s.players).some(p => p.st === 'ok' && p.room === o.room)) ? { go: { x: o.x, y: o.y, z: o.z } } : null; };
export const biscuit = {
  id: 'biscuit',
  init(api) { api.state.npcs.biscuit = npc('biscuit', api.anchors.fo_biscuit); api.state.puz.dog = { key: 0, t: 0, lead: 0, fed: 0, run: 0 }; },
  prompts(api, pid, out) {
    const n = api.state.npcs.biscuit, z = api.state.puz.dog; if (!n || api.state.act === 0) return;
    if (z.key) { P(api, pid, out, 'biscuit', 'grab', n, 'Grab the key', { h: 0.5, r: 1.2, pri: 6, icon: 'key' }); return; }
    if (api.has('bones')) P(api, pid, out, 'biscuit', 'feed', 'di_bowl', 'Fill the bowl marked BISCUIT', { h: 0.3, icon: 'bone', pri: 2 });
    P(api, pid, out, 'biscuit', 'pet', n, 'Pet Biscuit', { h: 0.6, r: 1.6, icon: 'paw', pri: -0.5 });
  },
  use(api, pid, pr) {
    const k = key('biscuit', pr), n = api.state.npcs.biscuit, z = api.state.puz.dog;
    if (k === 'grab' && z.key) return biscuit.drop(api);
    if (k === 'feed' && api.take('bones')) { z.fed = 1; api.say('dog_fed'); api.badge('good_dog'); n.mode = 'eat'; n._eat = api.t + 6; return; }
    if (k !== 'pet') return;
    api.stat(pid, 'pets', 1); n.mode = 'pet'; n._pet = api.t + 1.6; api.sfx('dog_happy', n.x, n.y + 0.4, n.z); if (cool(api, 'pet_' + pid, 60)) api.say('dog_pet', { to: pid });
    z.lead = api.t + 25; // a petted dog shows you the way
    if (is(api, 'a2_boss') && cool(api, 'petboss', 20)) { api.say('g_petboss'); gag(api, 'petdog', pid); }
  },
  hint(api) { api.state.puz.dog.lead = api.t + 30; },
  steal(api) { const z = api.state.puz.dog, p = api.anchors.di_table; z.stole = 1; Object.assign(api.state.npcs.biscuit, { x: p.x, y: 0, z: p.z + 3.4, _p: null }); z.key = 1; z.t = api.t; z.run = 0; api.say('dog_key'); api.say('dog_key_tip'); api.sfx('bark', p.x, 0.4, p.z); },
  drop(api) { const z = api.state.puz.dog; z.key = 0; api.give('tuning_key'); api.toast('tuning_key'); api.say('dog_drop'); },
  step(api, dt) {
    const n = api.state.npcs.biscuit, z = api.state.puz.dog; if (!n || api.state.flags.biscuit_busy || api.state.act === 0) return;
    const [who, d] = nearest(api, n), p = who && api.state.players[who];
    if (!z.stole && is(api, 'a1_piano') && api.t > (api.state.flags.supper ?? Infinity) + 4.5) biscuit.steal(api);   // never on top of the laugh
    if (z.key) {
      n.mode = 'keyrun'; const ps = api.present();
      if ((ps.length && ps.every(q => api.state.players[q].emote === 'sit')) || api.t - z.t > 40) return biscuit.drop(api);
      const spots = ['fo_biscuit', 'pa_window', 'di_seat_2', 'c1_4', 'pc_4', 'di_bowl']; if (walkTo(api, n, api.anchors[spots[z.run % spots.length]], d < 4 ? 4.9 : 1.2, dt) || (d < 1.6 && cool(api, 'dodge', 2))) z.run += 1 + Math.floor(api.rng() * 4);
      return;
    }
    if (n._pet > api.t || n._eat > api.t) return; if (!p) { n.mode = 'sleep'; return; }
    if (danger(api, n, 9) < 9) { n.mode = 'growl'; if (cool(api, 'growl', 8)) api.sfx('growl', n.x, n.y + 0.4, n.z); if (d > 3) walkTo(api, n, p, 5, dt); return; }
    const goal = z.lead > api.t && !api.state.chase && (wayBack(api) ? { go: wayBack(api) } : (api.state.puz.hint.n >= 3 ? solve(api).find(g => g.go && !g.wait) : shows(api.state))); let to = null;
    if (goal) { const g = pos(api, goal.go); if (dist(p, g) < 2.2) { n.mode = 'sit'; if (dist(n, g) > 1.2) walkTo(api, n, g, 5, dt); return; } if (d < 5) to = g; else { n.mode = 'wait'; n.yaw = Math.atan2(-(p.x - n.x), -(p.z - n.z)); return; } }
    if (to) { walkTo(api, n, to, 4.4, dt); n.mode = 'lead'; } else if (d > 2.6) { walkTo(api, n, p, d > 6 ? 5.4 : 3.2, dt); n.mode = d > 6 ? 'run' : 'walk'; } else n.mode = 'sit';
  },
  solve: api => [{ go: api.state.npcs.biscuit, emote: 'sit', who: 'all' }],
};

// Willow never walks anywhere. She is simply already there.
const SHELF = { a2_sneak: 'w_stockpot', a3_dolls: 'nu_key_3', a5_books: 'li_book_5' };
export const willow = {
  id: 'willow',
  init(api) { api.state.npcs.willow = npc('willow', { x: -13, y: 0, z: 10 }); api.state.puz.cat = { pets: {}, at: null, paw: 0, spot: null }; },
  spot(api) {
    if (!api.state.chase && !api.state.boss) for (const i in SPOTS) if (wallOpen(api, i)) { const r = api.anchors[SPOTS[i]].room; if (Object.values(api.state.players).some(p => p.st === 'ok' && p.room === r)) return { a: SPOTS[i], why: 'wall' }; }
    const g = stepT(api) > 25 && act(api) > 0 && act(api) < 7 && !api.state.chase && solve(api).find(q => typeof q.go === 'string' && !q.wait); if (g) return { a: g.go, why: 'sit' };
    return null;
  },
  prompts(api, pid, out) { const n = api.state.npcs.willow, z = api.state.puz.cat; if (n && act(api) > 0 && n.vis !== 0) P(api, pid, out, 'willow', 'pet', n, z.paw ? (found(api, 'k_spoon') ? 'SHOW WILLOW THE SPOON' : 'STOP WILLOW') : 'Pet Willow', { h: 0.5, r: z.paw ? 2.2 : 1.4, icon: 'paw', pri: z.paw ? 6 : -0.6 }); },
  use(api, pid, pr) {
    if (pr !== 'willow:pet') return; const z = api.state.puz.cat, n = api.state.npcs.willow;
    if (z.paw) { z.paw = 0; n.mode = 'sit'; api.say(found(api, 'k_spoon') ? 'cat_spoon' : 'cat_saved'); api.stat(pid, 'pets', 1); return; }
    const c = (z.pets[pid] = (z.pets[pid] || 0) + 1); api.say('cat_pet_' + Math.min(3, c), { to: pid }); api.stat(pid, 'pets', 1);
    if (c < 3) { n.mode = 'purr'; api.sfx('purr', n.x, n.y + 0.4, n.z); return; }
    z.pets[pid] = 0; n.mode = 'swat'; api.sfx('cat_hiss', n.x, n.y + 0.4, n.z); const p = api.state.players[pid]; fling(api, pid, (p.x - n.x) * 3, 2, (p.z - n.z) * 3, 0.5, 'swat'); api.badge('cat_scratch', pid);
  },
  step(api) {
    const z = api.state.puz.cat, n = api.state.npcs.willow; if (!n || act(api) === 0) return;
    if (z.paw) { if (api.t < z.paw) return; z.paw = 0; n.mode = 'smug'; api.sfx('plate_smash', n.x, n.y, n.z); api.noise(n.x, n.y, n.z, 16, null); api.say('cat_crash'); return; }
    if (n.stay) { if (nearest(api, n)[1] < 22 && !api.state.flags.picked_us) { flag(api, 'picked_us'); api.say('ep_van_pets_1'); sayLater(api, [5, 'ep_van_pets_2']); api.sfx('meow', n.x, n.y + 0.6, n.z); } return; }
    if (act(api) > 1 && !api.state.chase && foeNear(api, 'hush', n, 7) && nearest(api, n)[1] < 12 && cool(api, 'cat_hush', 300)) { n.mode = 'purr'; api.sfx('purr', n.x, n.y + 0.4, n.z); api.say('cat_hush'); }
    // The worst possible moment: something is hunting nearby and somebody is creeping past.
    const shelf = SHELF[api.state.step]; if (shelf && !api.state.chase) {
      const a = api.anchors[shelf], [who, d] = nearest(api, a, p => p.sneak); if (who && d < 5 && danger(api, a, 12) < 12 && cool(api, 'shelf', 120)) { Object.assign(n, { x: a.x, y: a.y, z: a.z, mode: 'paw', high: 1 }); z.at = null; z.paw = api.t + 3.5; api.say('cat_shelf'); return; }
    }
    if (!cool(api, 'cat', 3)) return; const s = willow.spot(api); if (!s || z.at === s.a) return;
    const a = pos(api, s.a); if (nearest(api, a)[1] < 3 || nearest(api, n)[1] < 2.5) return; // only when nobody is close enough to catch her at it
    z.at = s.a; const off = s.why === 'wall' ? 1.1 : 0.5, yaw = (a.ry ?? 0) * Math.PI / 180; Object.assign(n, { x: a.x - Math.sin(yaw) * off, y: a.y, z: a.z - Math.cos(yaw) * off, yaw: yaw + Math.PI, mode: s.why === 'wall' ? 'stare' : 'sit', high: 0 });
    if (s.why === 'wall') { api.say('cat_wall'); api.sfx('meow', n.x, n.y + 0.4, n.z); }
  },
};

const wolf = (api, n, p) => { const b = api.state.boss, f = b && api.state.foes[b.id]; return !!f && f.vis !== 0 && !calm(f) && n.fought !== b.id && dist(p, f) < 18; };
export const roadie = {
  id: 'roadie',
  init(api) { api.state.npcs.roadie = npc('roadie', api.anchors.pa_roadie); Object.assign(api.state.npcs.roadie, { on: null, shiver: 0 }); },
  prompts(api, pid, out) {
    const n = api.state.npcs.roadie; if (!n || act(api) === 0) return; const p = api.state.players[pid];
    if (n.on === pid) out.push({ id: 'roadie:down', x: p.x, y: p.y + 1.2, z: p.z, r: 9, label: wolf(api, n, p) ? 'LET ROADIE AT IT' : 'Put Roadie down', hold: 0.5, icon: 'paw', pri: wolf(api, n, p) ? 1 : -3 });
    else if (!n.on && !p.carry) P(api, pid, out, 'roadie', 'up', n, 'Pick up Roadie', { h: 0.4, r: 1.5, icon: 'paw', pri: -0.4 });
  },
  use(api, pid, pr) {
    const k = key('roadie', pr), n = api.state.npcs.roadie;
    if (k === 'up' && !n.on && !api.state.players[pid].carry) { n.on = pid; n.mode = 'held'; api.stat(pid, 'pets', 1); api.sfx('yip', n.x, n.y + 1, n.z); if (cool(api, 'roadie_up', 90)) api.say('roadie_up'); }
    if (k === 'down' && n.on === pid) { n.on = null; n.by = pid; n.mode = 'idle'; if (cool(api, 'roadie_down', 90)) api.say('roadie_down', { to: pid }); const b = api.state.boss; if (wolf(api, n, n)) { n.fought = b.id; n.after = b.id; n.mode = 'charge'; api.say('roadie_charge'); api.sfx('tiny_howl', n.x, n.y + 0.4, n.z); } }
  },
  emote(api, pid, k) { const n = api.state.npcs.roadie; if (k === 'scream' && n && (n.on === pid || nearP(api, pid, n, 5)) && cool(api, 'howl', 12)) { api.say('roadie_howl'); api.sfx('howl', n.x, n.y + 0.5, n.z); api.noise(n.x, n.y, n.z, 14, pid); } },
  step(api, dt) {
    const n = api.state.npcs.roadie; if (!n || act(api) === 0) return; const p = n.on && api.state.players[n.on];
    if (n.on && (!p || p.st === 'away' || p.st === 'asleep' || p.st === 'held' || p.st === 'waking' || p.carry)) { n.on = null; n.mode = 'idle'; }
    if (p && n.on) { n.x = p.x; n.y = p.y; n.z = p.z; n.yaw = p.face; api.stat(n.on, 'dogsec', dt); }
    const d = danger(api, n, 16), s = Math.round((1 - d / 16) * 10) / 10; if (s !== n.shiver) { if (n.on && s >= 0.4 && n.shiver < 0.4 && cool(api, 'shake', 45)) api.say('roadie_shake', { to: n.on }); n.shiver = s; }
    if (n.after) { // believes he is a wolf: once per fight, and the boss believes it too
      const f = api.state.boss?.id === n.after && api.state.foes[n.after]; if (!f || n.on) { n.after = null; return; }
      n.mode = 'charge'; walkTo(api, n, f, 7.5, dt); if (dist(n, f) < 1.8) { gag(api, 'roadie', n.by); api.sfx('tiny_bark', n.x, n.y + 0.4, n.z); if (n.after === 'keeper') api.sfx('clang', n.x, n.y + 1, n.z); api.badge('small_wolf'); n.after = null; } return;
    }
    if (n.on || n.stay) return; const [who, near] = nearest(api, n); if (!who || near < 3.4) { n.mode = n.shiver > 0.4 ? 'shake' : 'idle'; return; }
    n.mode = 'run'; walkTo(api, n, api.state.players[who], near > 8 ? 5.4 : 3.4, dt);
  },
};
