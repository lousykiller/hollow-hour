// The telephone, hidden ducks, things to wear, and giving keepsakes back.
import { P, key, panel, nearP, flag, act, find, found, foeNear, cool, gag, is, shuffle, pos, sayLater } from './lib.js';
import { KEEPSAKES } from '../../shared/text/puzzles.js';

export const NUMBERS = ['843', '1926', '1931', '8', '307', '3825', '911', '411'];
export const phone = {
  id: 'phone',
  init(api) { api.state.puz.phone = { calls: {}, busy: 0 }; },
  prompts(api, pid, out) { if (act(api) > 0 && act(api) < 8) P(api, pid, out, 'phone', 'dial', 'fo_phone', 'Pick up the telephone', { icon: 'phone' }); },
  use(api, pid, pr) { if (pr === 'phone:dial') panel(api, pid, 'phone'); },
  puz(api, pid, a) { // {n:'843'}
    const z = api.state.puz.phone, n = String(a?.n ?? '').replace(/\D/g, '').slice(0, 7), q = api.anchors.fo_phone; if (!n || !nearP(api, pid, q, 4) || api.t - z.busy < 2) return; z.busy = api.t; api.stat(pid, 'calls', 1);
    if (!NUMBERS.includes(n)) { api.say('ph_none'); return; }
    const again = z.calls[n]; z.calls[n] = (again || 0) + 1; if (n === '843') { flag(api, 'pizza'); if (again) api.stat(pid, 'pizzas', 1); api.say(again ? 'ph_843b' : 'ph_843'); } else api.say('ph_' + n);
    if (n === '3825') { api.sfx('squeak', q.x, q.y + 1, q.z); } if (n === '307') { api.sfx('phone_ring', -9, 6, 4); api.noise(-9, 5, 4, 18, null); }   // a ring upstairs is also a decoy
    if (n === '411') for (const f of ['hint']) api.broadcast({ t: f, pid }); if (Object.keys(z.calls).length >= 4) api.badge('wrong_number', pid);
  },
};

export const ducks = {
  id: 'ducks',
  init(api) { api.state.puz.ducks = { at: shuffle(api, Array.from({ length: 14 }, (_, i) => 'dk_' + (i + 1))).slice(0, 8), got: [] }; },
  prompts(api, pid, out) { const z = api.state.puz.ducks; for (const a of z.at) if (!z.got.includes(a)) P(api, pid, out, 'ducks', a, a, 'Squeak', { icon: 'duck', r: 1.6 }); },
  use(api, pid, pr) {
    const a = key('ducks', pr), z = api.state.puz.ducks; if (!z.at.includes(a) || z.got.includes(a)) return; const q = api.anchors[a];
    z.got.push(a); api.sfx('squeak', q.x, q.y + 1, q.z); api.noise(q.x, q.y, q.z, 8, pid); api.stat(pid, 'finds', 1); api.emit({ t: 'duckfound', n: z.got.length, of: 8, pid }); if (z.got.length === 8) { api.badge('ducks'); }
  },
};

export const HATS = { lampshade: 'w_lampshade', colander: 'w_colander', stockpot: 'w_stockpot', wig: 'w_wig', bucket: 'w_bucket' };
const REACT = [['lampshade', 'hush', 'g_shade_hush', 5], ['colander', 'suet', 'g_colander', 7], ['stockpot', 'suet', 'g_stockpot', 7], ['wig', 'nettle', 'g_wig', 7], ['bucket', 'thorne', 'g_bucket', 9]];
export const wear = {
  id: 'wear',
  init(api) { api.state.puz.wear = Object.fromEntries(Object.keys(HATS).map(h => [h, null])); },
  prompts(api, pid, out) { const z = api.state.puz.wear; for (const h in HATS) if (!z[h] && (h !== 'lampshade' || api.state.flags.hunt1_done)) P(api, pid, out, 'wear', h, HATS[h], 'Wear the ' + h, { icon: 'hat' }); },
  use(api, pid, pr) { const h = key('wear', pr), z = api.state.puz.wear; if (!(h in HATS) || z[h]) return; wear.off(api, pid); z[h] = pid; api.state.players[pid].wear = h; api.stat(pid, 'hats', 1); const p = api.state.players[pid]; api.sfx(h === 'stockpot' || h === 'colander' ? 'clang' : 'cloth', p.x, p.y + 1.6, p.z); },
  off(api, pid) { const z = api.state.puz.wear; for (const h in z) if (z[h] === pid) z[h] = null; if (api.state.players[pid]) api.state.players[pid].wear = null; },
  puz(api, pid, a) { if (a?.off) wear.off(api, pid); },
  step(api, dt) {
    const z = api.state.puz.wear, S = api.state;
    for (const h in z) { const p = z[h] && S.players[z[h]]; if (!z[h]) continue; if (!p) { z[h] = null; continue; } S.players[z[h]].stats.hatsec = (S.players[z[h]].stats.hatsec || 0) + dt; }
    for (const [h, f, line, r] of REACT) { const p = z[h] && S.players[z[h]]; if (p && p.st === 'ok' && !S.scene && foeNear(api, f, p, r) && api.world.sees({ x: p.x, y: p.y, z: p.z }, S.foes[f], id => !api.world.doorBlocks(S, id)) && cool(api, 'hat_' + h, 75)) { api.say(line); gag(api, h, z[h]); if (h === 'lampshade') sayLater(api, [7, 'g_shade_voice']); } }
  },
};

// Bring a keepsake back to whoever lost it. Ten plates at breakfast. Before dawn you hand it over; after dawn you leave it by their plate.
const seen = (api, k) => api.state.npcs[k] && api.state.npcs[k].vis !== 0 ? api.state.npcs[k] : null;
export const KIND = {
  wren: { item: 'k_welly', at: api => (api.state.flags.wren_found ? seen(api, 'wren') : null), label: 'Give Wren her boot' },
  suet: { item: 'k_spoon', at: api => (api.state.flags.suet_rest ? 'ki_soup' : null), label: 'Give Mr. Suet his spoon' },
  nettle: { item: 'k_eye', at: api => (api.state.flags.nettle_rest ? api.state.foes.nettle ?? 'nu_nettle' : null), label: 'Give Nanny her eye' },
  pip: { item: 'chalk_yellow', at: api => (api.state.flags.wren_found ? 'pr_chalk' : null), label: 'Leave the yellow chalk for Pip' },
  latch: { item: 'k_glove', at: api => (api.state.flags.latch_rest ? 'ba_door' : null), label: 'Give Mr. Latch his glove' },
  odette: { item: 'k_honey', at: api => (is(api, 'a6_fold') || act(api) === 7 ? seen(api, 'odette') ?? 'to_hush' : null), label: 'Give her the honey' },
  willow: { item: 'k_tag', at: api => (api.state.npcs.willow?.quiet ? null : seen(api, 'willow')), label: 'Give Willow her bell' },
  guest: { item: 'k_guest', at: api => (api.state.flags.places_done ? 'di_seat_3' : null), label: 'Set the GUEST card' },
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
    z[k] = 1; api.take(q.item); api.stat(pid, 'kind', 1); api.say(late ? 'kind_plate' : 'kind_' + k); if (Object.keys(KIND).every(i => z[i])) api.badge('good_morning');
  },
};
