// The telephone, hidden ducks, and giving keepsakes back.
import { FURNITURE } from '../../shared/props.js';
import { P, key, panel, nearP, flag, act, found, is, nearest, shuffle, danger } from './lib.js';
import { rhymeAt } from '../../shared/rhymes.js';
import { SCRIPT } from '../../shared/script.js';
import { KEEPSAKES } from '../../shared/text/puzzles.js';

export const NUMBERS = ['843', '1926', '1931', '8', '307', '3825', '911', '411'];
export const phone = {
  id: 'phone',
  init(api) { api.state.puz.phone = { calls: {}, busy: 0 }; },
  prompts(api, pid, out) { if (act(api) > 1 && act(api) < 8) P(api, pid, out, 'phone', 'dial', 'fo_phone', 'Pick up the telephone', { icon: 'phone' }); },
  use(api, pid, pr) { if (pr === 'phone:dial') panel(api, pid, 'phone'); },
  puz(api, pid, a) { // {n:'843'}
    const z = api.state.puz.phone, n = String(a?.n ?? '').replace(/\D/g, '').slice(0, 7), q = api.anchors.fo_phone; if (!n || !nearP(api, pid, q, 4) || api.t - z.busy < 2) return; z.busy = api.t; api.stat(pid, 'calls', 1);
    if (!NUMBERS.includes(n)) { api.say('ph_none'); return; }
    const again = z.calls[n]; z.calls[n] = (again || 0) + 1; if (n === '843') { flag(api, 'pizza'); if (again) api.stat(pid, 'pizzas', 1); api.say(again ? 'ph_843b' : 'ph_843'); } else api.say('ph_' + n);
    if (n === '3825') { api.sfx('squeak', q.x, q.y + 1, q.z); } if (n === '307') { api.sfx('phone_ring', -9, 6, 4); api.noise(-9, 5, 4, 18, null); }   // a ring upstairs is also a decoy
    if (n === '411') for (const f of ['hint']) api.broadcast({ t: f, pid }); if (Object.keys(z.calls).length >= 4) api.badge('wrong_number', pid);
  },
};

// Speaking tubes. Somebody at the other end always knows what you are in the middle of. A line exists for a step and a room, `tube_<step>_<room>` in script.js (then _2, _3),
// each is heard once, and a tube with nothing new to say has no button.
const TUBES = { foyer: 'fo_tube', parlor: 'pa_tube', westhall: 'wh_tube', glasshouse: 'gh_tube', library: 'li_tube' };
export function tubeLine(s, room) {
  const step = room === 'glasshouse' && s.step === 'a4_sundial' ? 'a4_lamps' : s.step;
  for (const n of ['', '_2', '_3']) { const id = `tube_${step}_${room}${n}`; if (!SCRIPT[id]) return null; if (s.puz.tubes?.heard[id] || SCRIPT[id].who === 'stranger' && s.flags.gerald_found) continue; return id; } return null;
}
export const tubes = {
  id: 'tubes',
  init(api) { api.state.puz.tubes = { heard: {}, t: -99 }; },
  prompts(api, pid, out) { const s = api.state; if (s.chase || s.boss || s.t - (s.puz.tubes?.t ?? -99) < 7) return; for (const r in TUBES) if (tubeLine(s, r)) P(api, pid, out, 'tubes', r, TUBES[r], 'Speak into the tube', { icon: 'tube', h: 1.4, pri: 1 }); },
  use(api, pid, pr) { const r = key('tubes', pr), s = api.state, id = r in TUBES && tubeLine(s, r); if (!id) return; const z = (s.puz.tubes ??= { heard: {}, t: -99 }); z.heard[id] = 1; z.t = s.t; api.stat(pid, 'calls', 1); api.say(id); },
};

export const ducks = {
  id: 'ducks',
  init(api) { api.state.puz.ducks = { at: shuffle(api, Array.from({ length: 14 }, (_, i) => 'dk_' + (i + 1))).slice(0, 8), got: [] }; },
  step(api) { // walk past one and it squeaks
    const S = api.state, z = S.puz.ducks; if (S.chase || S.boss || S.scene) return;
    for (const a of z.at) { if (z.got.includes(a)) continue; const q = api.anchors[a], [pid, d] = nearest(api, q); if (d > 1.5) continue;
      z.got.push(a); api.sfx('squeak', q.x, q.y + 1, q.z); api.stat(pid, 'finds', 1); api.emit({ t: 'duckfound', n: z.got.length, of: 8, pid }); if (z.got.length === 8) api.badge('ducks'); return; }
  },
};

// Bring a keepsake back to whoever lost it. Ten plates at breakfast. Before dawn you hand it over; after dawn you leave it by their plate.
const seen = (api, k) => api.state.npcs[k] && api.state.npcs[k].vis !== 0 ? api.state.npcs[k] : null;
export const KIND = {
  wren: { item: 'k_welly', at: api => (api.state.flags.wren_found ? seen(api, 'wren') : null), label: 'Give Wren her boot' },
  suet: { item: 'k_spoon', at: api => (api.state.flags.suet_rest ? 'ki_soup' : null), label: 'Give Mr. Suet his spoon' },
  nettle: { item: 'k_eye', at: api => (api.state.flags.nettle_rest ? api.state.npcs.nettle ?? api.state.foes.nettle ?? 'nu_nettle' : null), label: 'Give Nanny her eye' },
  pip: { item: 'chalk_yellow', at: api => (api.state.flags.wren_found ? 'pr_chalk' : null), label: 'Leave the yellow chalk for Pip' },
  latch: { item: 'k_glove', at: api => (api.state.flags.latch_rest ? 'ba_door' : null), label: 'Give Mr. Latch his glove' },
  odette: { item: 'k_honey', at: api => (is(api, 'a6_fold') || act(api) === 7 ? seen(api, 'odette') ?? 'to_hush' : null), label: 'Give her the honey' },
  willow: { item: 'k_tag', at: () => null },   // hers goes by her plate at breakfast. The animals have no buttons
  guest: { item: 'k_guest', at: api => (api.state.flags.places_done ? 'di_guest' : null), label: 'Set the GUEST card' },
  thorne: { item: 'watering_can', at: () => null }, gerald: { item: 'duck', at: () => null },
};
const holds = (api, i) => api.has(i) || (i in KEEPSAKES && found(api, i));
export const kindness = {
  id: 'kindness',
  init(api) { api.state.puz.kind = {}; },
  prompts(api, pid, out) {
    const z = api.state.puz.kind, late = is(api, 'a7_dawn');
    for (const k in KIND) if (!z[k] && holds(api, KIND[k].item)) { if (late) { P(api, pid, out, 'kindness', k, 'di_table', 'Leave it by the plate: ' + (KEEPSAKES[KIND[k].item]?.name ?? k), { icon: 'heart', pri: 2, r: 4 }); continue; } const a = KIND[k].at(api); if (a) P(api, pid, out, 'kindness', k, a, KIND[k].label, { icon: 'heart', pri: 2.5 }); }
  },
  use(api, pid, pr) {
    const k = key('kindness', pr), z = api.state.puz.kind, q = KIND[k]; if (!q || z[k] || !holds(api, q.item)) return; const late = is(api, 'a7_dawn'); if (!late && !q.at(api)) return;
    z[k] = 1; if (k === 'guest') api.state.flags.guest_set = api.t; api.take(q.item); api.stat(pid, 'kind', 1); api.say(late ? 'kind_plate' : 'kind_' + k); if (Object.keys(KIND).every(i => z[i])) api.badge('good_morning');
  },
};

// The lost children's rhyme, half in one hiding place and half in another (shared/rhymes.js). Whoever has had both halves in front of them says so, once a night,
// still beside the second one, as soon as it is safe to talk.
export const rhymes = {
  id: 'rhymes',
  init(api) { api.state.puz.rhymes = { at: {}, read: {}, said: 0 }; },
  step(api) {
    const s = api.state, z = (s.puz.rhymes ??= { at: {}, read: {}, said: 0 }); if (z.said) return;
    for (const [pid, p] of Object.entries(s.players)) {
      if (p.st === 'hidden' && p.hide) { if (z.at[pid]?.h !== p.hide) z.at[pid] = { h: p.hide, id: rhymeAt(s, p.hide), t: s.t }; } // what is there when you climb in, and nothing appears later
      const q = z.at[pid]; if (!q?.id) continue; if (p.st === 'hidden' && s.t - q.t > 2) (z.read[pid] ??= {})[q.id] = 1;
      const R = z.read[pid]; if (!R?.hide_rhyme_1 || !R.hide_rhyme_2) continue;
      const a = api.anchors[q.h]; if ((p.st === 'ok' || p.st === 'hidden') && Math.hypot(p.x - a.x, p.z - a.z) < 5 && Math.abs(p.y - a.y) < 2 && !s.chase && danger(api, p, 14) >= 14) { z.said = 1; api.say('hide_rhyme_say', { who: pid }); return; }
    }
  },
};

// New faces over the workshop bench, one for each of you. The first to find their own says so, once a night: before the picture runs, or while they look for something to give her afterwards.
const PEGS = FURNITURE.find(p => p.id === 'ws_faces'), ROW = ['sage', 'ivy', 'dex', 'milo', 'wren'];
export const FACE_AT = Object.fromEntries(ROW.map((who, i) => [who, { x: PEGS.x, y: PEGS.y, z: PEGS.z + (i - 2) * PEGS.w / ROW.length }]));
const turned = (p, a) => { const d = Math.hypot(a.x - p.x, a.z - p.z) || 1; return (-Math.sin(p.yaw) * (a.x - p.x) - Math.cos(p.yaw) * (a.z - p.z)) / d; };
/** Which face is in the middle of what this player sees, if any. */
export function faceSeen(p) {
  if (p.st !== 'ok' || p.room !== 'workshop' || Math.hypot(p.x - PEGS.x, p.z - PEGS.z) > 2.8) return null;
  const who = ROW.reduce((a, b) => (turned(p, FACE_AT[b]) > turned(p, FACE_AT[a]) ? b : a)); return turned(p, FACE_AT[who]) > 0.95 ? who : null;
}
export const faces = {
  id: 'faces',
  init(api) { api.state.puz.faces = { t: {}, said: 0 }; },
  step(api, dt) {
    const s = api.state, z = s.puz.faces; if (!z || z.said || s.act !== 6 || s.chase || s.boss || s.scene) return;
    if (is(api, 'a6_film') ? s.puz.film.p > 0 || s.puz.film.turn : !is(api, 'a6_give') || !s.puz.items.cyl_blank) return;
    for (const [pid, p] of Object.entries(s.players)) { z.t[pid] = faceSeen(p) === p.char && p.char ? (z.t[pid] || 0) + dt : 0; if (z.t[pid] >= 0.5 && api.quiet()) { z.said = 1; api.say('om_faces', { who: pid }); return; } }
  },
};
