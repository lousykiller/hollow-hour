// Things that are funny because somebody did them. Every gag has a cooldown so it stays funny.
import { P, key, nearP, flag, act, foe, foeNear, cool, gag, is, dist, fling, nearest, find, sayLater, aloud } from './lib.js';

const RAMPS = [[-7, 4, -4.5, 13], [4.5, 4, 7, 13]];
const onStairs = p => p.room === 'foyer' && p.y < 5.6 && RAMPS.some(b => p.x > b[0] - 0.2 && p.x < b[2] + 0.2 && p.z > b[1] && p.z < b[3]);
const name = (api, pid) => api.state.players[pid]?.name || api.state.players[pid]?.char || '';
const TUBES = ['fo_tube', 'pa_tube', 'wh_tube', 'gh_tube', 'li_tube'], MIRRORS = ['od_mirror', 'ba_mirror_1', 'ba_mirror_2'];
// The last one is in the ballroom, so it waits until that is open.
const HIDES = [['fo_armour', 1], ['ar_2', 1], ['ar_3', 3], ['ar_4', 5], ['ar_5', 5]];

export const stairs = { // Sprint and jump on the grand stairs and the stairs win.
  id: 'stairs',
  step(api) {
    for (const [pid, p] of Object.entries(api.state.players)) {
      if (p.st !== 'ok' || !onStairs(p) || p.anim !== 'jump' || p.y < 0.9 || p.stam > 0.96 || api.state.chase || !cool(api, 'stairs_' + pid, 6)) continue; // jumping while out of breath from a sprint
      fling(api, pid, 0, 2.5, -7, 1.8, 'stairs'); api.stat(pid, 'gags', 1); api.sfx('bowling_roll', p.x, p.y, p.z); let hit = 0;
      for (const [id, q] of Object.entries(api.state.players)) if (id !== pid && q.st === 'ok' && q.room === 'foyer' && Math.abs(q.x - p.x) < 1.3 && q.z < p.z + 0.5 && q.z > 1 && p.y - q.y < 5.2 && q.y <= p.y + 0.3) { fling(api, id, (q.x - p.x) * 3, 4, -4, 1.4, 'pin'); hit++; }
      if (hit) { api.say('g_strike'); api.sfx('bowling_strike', p.x, 0, 3); api.stat(pid, 'strikes', hit); api.badge('pinfall', pid); } else if (cool(api, 'tumble', 20)) api.say('g_tumble', { vars: { name: name(api, pid) } });
    }
  },
};

export const duck = { // Gerald's duck lies exactly where a sneaking foot goes.
  id: 'duck',
  step(api, dt) {
    const g = api.state.puz.giggle; if (g) { const who = Object.keys(api.state.players).find(k => aloud(api.state.players[k]) && dist(api.state.players[k], g) < 8); if (who) g.n += dt; if (api.t - g.t > 4) api.state.puz.giggle = null; else if (g.n > 0.25) { const p = api.state.players[who]; api.state.puz.giggle = null; api.noise(p.x, p.y, p.z, 13, who); if (foeNear(api, 'suet', g, 14) && !api.state.flags.suet_rest) api.say('g_giggle', { vars: { name: name(api, who) } }); api.stat(who, 'gags', 1); } }   // the squeak was not the problem
    const at = api.state.puz.items.duck, q = at && api.anchors[at]; if (!q) return;
    for (const [pid, p] of Object.entries(api.state.players)) if (p.st === 'ok' && p.anim !== 'idle' && Math.hypot(p.x - q.x, p.z - q.z) < 0.6 && Math.abs(p.y - q.y) < 1 && cool(api, 'duck', 9)) { api.sfx('squeak', q.x, q.y, q.z); api.noise(q.x, q.y, q.z, 13, pid); api.state.puz.giggle = { t: api.t, n: 0, x: q.x, y: q.y, z: q.z }; if (foeNear(api, 'suet', q, 14) && !api.state.flags.suet_rest) api.say('g_duck'); gag(api, 'duck', pid); }
  },
};

export const bigduck = { // Somebody put the duck in the dollhouse.
  id: 'bigduck',
  prompts(api, pid, out) { if (api.state.flags.big_duck) P(api, pid, out, 'bigduck', 'hug', 'fo_giant_duck', 'Squeeze', { r: 2.6, icon: 'duck' }); },
  use(api, pid, pr) { if (pr !== 'bigduck:hug' || !api.state.flags.big_duck || !cool(api, 'bigduck', 4)) return; const q = api.anchors.fo_giant_duck; api.sfx('squeak_giant', q.x, 1, q.z); api.shake(0.4); api.noise(q.x, q.y, q.z, 30, pid); if (cool(api, 'bigduck_line', 40)) api.say('g_bigsqueak'); api.stat(pid, 'gags', 1); }, // also the best decoy in the house
};

export const SUPPER_S = 7.4;   // the Voice starts at 2 s and speaks for five
const CHAIRS = ['di_seat_1', 'di_seat_2', 'di_seat_3', 'di_seat_4', 'va_sofa', 'ba_chair'];
export const seat = { // Pip's cushion has been waiting since 1926.
  id: 'seat',
  init(api) { api.state.puz.cushion = { at: 'di_seat_3', sat: 0 }; },
  prompts(api, pid, out) {
    const z = api.state.puz.cushion, f = api.state.flags; if (f.places_done && z.at === 'di_seat_3') P(api, pid, out, 'seat', z.sat ? 'take' : 'sit', 'di_seat_3', z.sat ? 'Take the cushion' : 'Sit down', { h: 0.7, icon: 'chair' });
    for (const c of CHAIRS) { if (c === 'di_seat_3' && z.at === c && !z.by) continue; const his = c === 'ba_chair' && act(api) === 5; if (!z.sat && c !== 'ba_chair') continue; if (api.has('cushion') ) P(api, pid, out, 'seat', 'put' + c, c, his ? 'Leave the cushion on his chair' : 'Hide the cushion here', { h: 0.7, icon: 'cushion', pri: his ? 2 : -0.2 }); else if (!api.has('cushion') && z.by !== pid) P(api, pid, out, 'seat', 'on' + c, c, 'Sit down', { h: 0.7, icon: 'chair', pri: -0.2 }); }
  },
  use(api, pid, pr) {
    const k = key('seat', pr), z = api.state.puz.cushion, q = api.anchors.di_seat_3;
    if (k === 'sit' && z.at === 'di_seat_3') { z.sat = 1; api.sfx('raspberry', q.x, 0.6, q.z); api.noise(q.x, 0, q.z, 10, pid); api.say('g_seat'); api.stat(pid, 'gags', 1); }
    if (k === 'take' && z.sat && z.at === 'di_seat_3') { z.at = 'bag'; api.give('cushion'); api.toast('cushion'); }
    if (k?.startsWith('put') && CHAIRS.includes(k.slice(3)) && api.take('cushion')) { z.at = k.slice(3); z.by = pid; flag(api, 'cushion_by', pid); }
    if (k?.startsWith('on') && CHAIRS.includes(k.slice(2)) && cool(api, 'sit_' + pid, 1.5)) {   // every chair is just a chair, until it isn't
      const c = k.slice(2), a = api.anchors[c], p = api.state.players[pid]; p.emote = 'sit'; p.emoteT = api.t; if (z.at !== c || z.by === pid) { api.sfx('cloth', a.x, a.y + 0.6, a.z); return; }
      api.sfx('raspberry', a.x, a.y + 0.6, a.z); api.noise(a.x, a.y, a.z, 10, pid); api.say('g_sat_on', { vars: { name: name(api, pid) } }); gag(api, 'cushion', z.by); if (api.state.players[z.by]) api.stat(z.by, 'pranks', 1); z.at = 'bag'; z.by = null; api.give('cushion');
    }
  },
  step(api) {
    const z = api.state.puz.cushion, f = api.state.flags;
    // The first laugh is not left to luck. The family takes its seats, the Voice says something beautiful, and somebody has left a cushion on Nanny's chair.
    if (f.places_done && z.sup !== 4 && !api.state.scene) {
      z.supT ??= api.t; const T = api.t - z.supT, n = z.sup ?? 0;
      if (n < 3 && T > 0.5 + n * 0.5) { const q = api.anchors[['di_seat_1', 'di_seat_2', 'di_seat_4'][n]]; api.sfx('chair_scrape', q.x, q.y + 0.4, q.z); z.sup = n + 1; }
      else if (n === 3 && T > SUPPER_S) { z.sup = 4; flag(api, 'supper', api.t); const q = api.anchors.di_seat_3; if (!z.sat && z.at === 'di_seat_3') { api.sfx('chair_scrape', q.x, q.y + 0.4, q.z); sayLater(api, [1.5, 'g_ghost_seat']); z.fart = api.t + 0.8; } }
    }
    if (z.fart && api.t > z.fart) { const q = api.anchors.di_seat_3; z.fart = 0; api.sfx('raspberry', q.x, q.y + 0.6, q.z); z.gig = api.t + 1.1; }
    if (z.gig && api.t > z.gig) { const q = api.anchors.di_seat_3; z.gig = 0; api.sfx('giggle', q.x, q.y + 1, q.z); }
    if (z.at === 'ba_chair' && is(api, 'a5_night') && !z.done && api.state.stepT > 3) { z.done = 1; const q = api.state.foes.latch ?? api.anchors.ba_chair; api.sfx('raspberry', q.x, 0.8, q.z); api.say('g_cushion'); gag(api, 'cushion', api.state.flags.cushion_by); }
  },
};

export const tubes = { // The Voice, on the line.
  id: 'tubes',
  prompts(api, pid, out) { if (act(api) > 0 && act(api) < 6) TUBES.forEach(a => P(api, pid, out, 'tubes', a, a, api.state.chase ? 'CALL FOR HELP' : 'Speak into the tube', { icon: 'tube', h: 1.4 })); },
  use(api, pid, pr) {
    const a = key('tubes', pr); if (!TUBES.includes(a)) return; api.stat(pid, 'calls', 1);
    if (api.state.chase) { if (cool(api, 'hold', 6)) { api.say(api.state.flags.on_hold ? 'g_hold_2' : 'g_hold'); flag(api, 'on_hold', 1); api.stat(pid, 'gags', 1); } return; }
    const n = api.state.flags.tube_n = (api.state.flags.tube_n || 0) + 1; const l = api.state.flags.tube_l; flag(api, 'tube_l', { pid, t: api.t }); if (l && l.pid !== pid && api.t - l.t < 6 && cool(api, 'party_line', 60)) { api.say('g_tube_party'); return; } api.say('g_tube_' + (((n - 1) % 3) + 1));
  },
  step(api) { if (api.state.flags.on_hold && !api.state.chase) delete api.state.flags.on_hold; }, // audio plays the waltz while flags.on_hold
};

export const toilet = {
  id: 'toilet',
  init(api) { api.state.puz.toilet = { flushes: 0 }; },
  prompts(api, pid, out) { P(api, pid, out, 'toilet', 'sorry', 'wh_toilet', api.state.puz.toilet.flushes ? 'Apologise' : 'Flush', { h: 0.8, icon: 'toilet' }); },
  flush(api, pid) { const q = api.anchors.wh_toilet; api.state.puz.toilet.flushes++; api.sfx('flush', q.x, q.y + 0.5, q.z); api.noise(q.x, q.y, q.z, 12, pid); },
  use(api, pid, pr) { if (pr !== 'toilet:sorry' || !cool(api, 'flush', 3)) return; if (api.state.puz.toilet.flushes) api.say('g_toilet', { to: pid }); toilet.flush(api, pid); api.stat(pid, 'gags', 1); },
  step(api) { // while somebody is hiding upstairs and she is right outside
    const h = Object.entries(api.state.players).find(([, p]) => p.st === 'hidden' && p.room === 'westhall'); if (h && foeNear(api, 'hush', h[1], 9) && cool(api, 'toilet', 90)) { toilet.flush(api, h[0]); api.say('g_flush'); gag(api, 'toilet', h[0]); }
  },
};

export const armour = { // As scared of you as you are of it. Moves somewhere sillier every time.
  id: 'armour',
  init(api) { api.state.puz.armour = { i: 0, st: 'stand', seenT: 0, kind: 0 }; },
  prompts(api, pid, out) { const z = api.state.puz.armour; if (z.st === 'hide') P(api, pid, out, 'armour', 'ok', HIDES[z.i][0], "Pretend you didn't see", { icon: 'eye', pri: 1.5 }); },
  use(api, pid, pr) { const z = api.state.puz.armour; if (pr !== 'armour:ok' || z.st !== 'hide') return; z.st = 'thanks'; z.seenT = api.t; z.kind++; api.say(z.kind === 1 ? 'g_armour_ok' : 'g_armour_' + (z.i + 1)); api.stat(pid, 'gags', 1); },
  scare(api, pid, line) { const z = api.state.puz.armour, q = api.anchors[HIDES[z.i][0]]; z.st = 'flee'; z.seenT = api.t; api.say(line); api.sfx('armour_clatter', q.x, q.y + 1, q.z); api.noise(q.x, q.y, q.z, 16, pid); api.stat(pid, 'gags', 1); },
  step(api) {
    const z = api.state.puz.armour; if (act(api) === 0 || act(api) > 6 || api.state.chase) return; const q = api.anchors[HIDES[z.i][0]];
    if (z.st === 'flee') { if (api.t - z.seenT < 2.5) return; let n = z.i; do n = (n + 1) % HIDES.length; while (HIDES[n][1] > act(api) || (HIDES[n][0] === 'ar_5' && !api.state.flags.gallery_done)); z.i = n; z.st = n === 0 ? 'stand' : 'hide'; return; }
    const dog = api.state.npcs.roadie; if (dog?.on && dist(dog, q) < 4 && api.state.flags.armour_met && cool(api, 'armour_dog', 25)) { armour.scare(api, dog.on, 'g_armour_dog'); api.badge('chihuahua'); return; }
    if (z.st === 'thanks') { if (api.t - z.seenT > 12 && nearest(api, q)[1] > 8) z.st = 'flee'; return; }   // you were kind, so it creeps off somewhere worse
    if (z.st !== 'stand') return;
    for (const [pid, p] of Object.entries(api.state.players)) if (p.st === 'ok' && p.torch && dist(p, q) < 5) { const d = Math.hypot(q.x - p.x, q.z - p.z) || 1, f = (-Math.sin(p.yaw) * (q.x - p.x) - Math.cos(p.yaw) * (q.z - p.z)) / d; if (f > 0.93) { flag(api, 'armour_met'); armour.scare(api, pid, 'g_armour'); return; } }
  },
};

export const dance = {
  id: 'dance',
  emote(api, pid, k) {
    if (k === 'scream') { if (MIRRORS.some(m => nearP(api, pid, m, 3.5)) && cool(api, 'mirror', 15)) { api.say('g_mirror'); api.emit({ t: 'mirror', k: 'embarrassed', to: pid }); api.stat(pid, 'gags', 1); } return; }
    if (k !== 'dance') return; api.stat(pid, 'dances', 1); const p = api.state.players[pid], ps = api.present();
    if (p.room === 'ballroom' && act(api) === 5) { flag(api, 'ghosts_dance', api.t + 6); if (ps.every(q => api.state.players[q].emote === 'dance') && is(api, 'a5_latch') && cool(api, 'dance', 35)) { flag(api, 'latch_shy', api.t + 5); api.say('g_dance'); gag(api, 'dance', pid); } }
    if (foeNear(api, 'nettle', p, 9) && is(api, 'a3_nettle')) flag(api, 'nettle_dance', api.t + 6); // she copies you the moment nobody is looking
  },
};

// A replay rule: shoes that squeak.
export const squeaky = { id: 'squeaky', step(api) { if (!api.state.settings.squeaky) return; for (const [pid, p] of Object.entries(api.state.players)) if (p.st === 'ok' && p.noise >= 4 && cool(api, 'sq_' + pid, 0.45)) { api.sfx('squeak', p.x, p.y, p.z, { vol: 0.3 }); api.noise(p.x, p.y, p.z, p.noise * 1.5, pid); } } };
