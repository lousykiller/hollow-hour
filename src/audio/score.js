// The recorded score: decides what should be playing from the game state, streams it from public/music, and leaves long silences.
// `cue` is pure so it can be tested. Everything here falls back to the generated tracks in music.js when a file is missing or late.
// Pieces are made by tools/music. index.json: { v, tracks: { key: [file, from, to, loops?1:0, sections, volume] }, sounds: { key: [file, seconds, volume] } }
// Several keys may be portions of one file: the Hush's two themes are long, and different scenes and rooms borrow different parts of them.

// Whose rooms are whose. g and lp: how it is heard there (the Host's record plays in the parlor; elsewhere it comes through a wall).
import { decode, MUSIC_HZ } from './decode.js';
import { LEAD } from '../shared/scenes.js';
export const AREA = {
  yard: { k: 'yard', who: null }, foyer: { k: 'host', who: 'host', g: 0.5, lp: 1100 }, guestroom: { k: 'host', who: null, g: 0.3, lp: 700 }, parlor: { k: 'host', who: 'host' }, dining: { k: 'host', who: 'host', g: 0.7, lp: 2200 },
  kitchen: { k: 'kitchen', who: 'suet' }, cellar: { k: 'kitchen', who: 'suet', g: 0.8, lp: 1500 }, cellarstair: { k: 'kitchen', who: 'suet', g: 0.6, lp: 900 },
  servstair: { k: 'nursery', who: 'nettle', g: 0.4, lp: 900 }, westhall: { k: 'nursery', who: 'nettle', g: 0.6, lp: 1600 }, nursery: { k: 'nursery', who: 'nettle' }, piproom: { k: 'nursery', who: 'nettle', g: 0.5, lp: 1300 },
  glasshouse: { k: 'garden', who: 'thorne', g: 0.7, lp: 2600 }, maze: { k: 'garden', who: 'thorne' },
  library: { k: 'library', who: 'latch' }, gallery: { k: 'library', who: 'latch', g: 0.8, lp: 3000 }, ballroom: { k: 'library', who: 'latch', g: 0.9 },
  easthall: { k: 'odette', who: 'odette', g: 0.5, lp: 1200 }, odette: { k: 'odette', who: 'odette' },
  workshop: { k: 'workshop', who: 'keeper' }, tower: { k: 'workshop', who: 'keeper' }, den: { k: 'den', who: 'gerald', g: 0.8 },
};
// The sounds that belong to each of them, heard now and then in their rooms, until they are put to rest.
export const HAUNTS = {
  host: ['tube_breath', 'party_wall', 'needle'], suet: ['ladle', 'pot_breath', 'cleaver_steel', 'stomach', 'sack_drag'], nettle: ['key_wind', 'neck_turn', 'cradle', 'shushing', 'glass_eye'],
  thorne: ['shears', 'roots', 'hedge_breath', 'snow_steps', 'lantern'], latch: ['hangers', 'applause', 'waltz_feet', 'desk_bell', 'silk'], odette: ['nib', 'mattress', 'weeping', 'veil'],
  keeper: ['winding', 'jar_hearts', 'brass_fingers', 'pendulum'], gerald: ['cassette', 'wall_crunch'], yard: ['iron_gate', 'lantern'],
};
// Something is near: the dark music of each part of the house. Silence is the rule and this is the exception, so it always means something.
const TENSE = { host: 'tense-house', suet: 'tense-kitchen', nettle: 'tense-nursery', thorne: 'tense-maze', latch: 'tense-ballroom', odette: 'tense-ballroom', keeper: 'tense-clock', gerald: 'tense-nursery' };
const RUN = { c1: 'chase-hush', c2: 'chase-suet', c3: 'chase-wren', c4: 'chase-arms', c5: 'thorne' };
// She was here before any of them. In some rooms, on some nights, what comes through the wall is a portion of one of her themes instead of their own piece.
const HERS = { host: 'theme-box', nursery: 'theme-box', garden: 'theme-cello', library: 'waltz-alone', odette: 'theme-cello', workshop: 'waltz-end' };
// generated stand-ins, for a game that has no recordings at all
export const STAND_IN = { yard: 'title', host: 'explore1', kitchen: 'explore1', nursery: 'explore2', garden: 'explore2', library: 'explore2', odette: 'truth', workshop: 'tension', den: 'explore2', dread: 'tension', 'tense-house': 'tension', 'tense-kitchen': 'tension', 'tense-nursery': 'tension', 'tense-maze': 'tension', 'tense-ballroom': 'tension', 'tense-clock': 'tension', hunt: 'chase1', 'hunt-strike': 'chase1', 'theme-box': 'title', 'theme-hum': 'title', 'theme-house': 'title', 'theme-cello': 'explore2', 'waltz-alone': 'explore2', 'waltz-end': 'explore2', 'chase-hush': 'chase1', 'chase-suet': 'chase2', 'chase-wren': 'chase3', 'chase-arms': 'chase4', thorne: 'chase', keeper: 'keeper3', lullaby: 'keeper4', years: 'keeper3', minute: 'waltz', safe: null, title: 'title', suet: 'suet', nettle: 'nettle', waltz: 'waltz', letgo: 'letgo', dawn: 'dawn', credits: 'credits' };
// names the cutscenes and menus may use for the older generated tracks
const ALSO = { explore1: 'yard', explore2: 'nursery', tension: 'dread', truth: 'odette', latch: 'library', keeper1: 'workshop', keeper2: 'keeper', keeper3: 'keeper', keeper4: 'lullaby', calm: 'yard' };
// fetched when an act begins, so that a chase or a fight never waits for its music
const SOON = { 2: ['suet', 'chase-suet'], 3: ['nettle', 'chase-wren'], 4: ['thorne'], 5: ['waltz'], 6: ['waltz', 'chase-arms'], 7: ['keeper', 'lullaby', 'letgo', 'chase-arms'] };
const VISIT = { visit: 1 }, SHORT = { fade: 0.35 };

/** What should be playing for a player standing in `room`? { k, top?, visit?, once?, fade?, g?, lp? }, or null for silence.
 *  tense: something is close but has not started hunting. */
export function cue(s, room, tense = false) {
  if (!s) return null;
  if (s.lobby) return { k: 'title' };
  const F = s.flags || {}, sc = s.scene?.k, m = F.music;
  if (sc === 'years') return s.t - s.scene.t0 < LEAD ? null : { k: 'years', once: 1, ...SHORT };
  if (sc === 'minute' || s.step === 'end_minute' && s.stepT < 22) return { k: 'minute', once: 1, ...SHORT };
  if (sc === 'credits' || F.credits) return { k: 'credits' };
  if (F.dawn) return { k: 'dawn', fade: 4 };
  if (F.let_go || s.boss?.id === 'keeper' && s.boss.letgo) return { k: 'letgo' };
  if (s.step === 'a6_film') return { k: 'odette' };
  if (s.chase) return s.chase.ph === 'run' || s.chase.id === 'c5' && s.chase.ph !== 'armed' ? { k: RUN[s.chase.id] || 'chase-hush', ...SHORT } : s.chase.ph === 'armed' ? null : { k: 'dread', fade: 1.5 };
  if (m === 'silence') return null;
  if (m === 'hunt') return { k: 'hunt', ...SHORT };
  if (s.boss && ['suet', 'nettle', 'waltz', 'keeper', 'lullaby'].includes(m)) return { k: m, fade: 0.6 };
  if (m === 'guests') return { k: 'waltz', fade: 0.8, g: 0.8 }; // the coats are dancing. When it stops, it stops dead
  if (m === 'dread') return { k: 'dread', fade: 1.5 };
  const a = AREA[room]; if (!a) return null;
  if (tense) return { k: TENSE[a.who] || 'tense-house', fade: 3.5 };
  return atPeace(s, a.who) ? { k: 'safe', ...VISIT, g: 0.8 } : { ...a, ...VISIT };
}
/** Has this resident been let go of their promise? Then their music and their noises stop. */
export const atPeace = (s, who) => !!(s?.puz?.case?.[who]?.done || who === 'odette' && s?.flags?.hush_voice || who === 'gerald' && s?.flags?.gerald_found);
/** Is somebody hunting? The house keeps quiet then. */
export const busy = s => !!(s?.chase || s?.boss || s?.scene || s?.flags?.music === 'hunt' || s?.flags?.dawn || s?.lobby);

const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
let KEEP = 24e6, HZ = MUSIC_HZ; // bytes of decoded music held at once, and how finely it is decoded
/** For a phone with little memory. */
export const thrifty = () => { KEEP = 12e6; HZ = 24000; };
// seconds. A resident's own music is heard once when you first walk into their rooms, then hardly ever again: the rest is footsteps and the house.
const REST = [280, 460], FIRST = [3, 8], HAUNT = [13, 34], SIGN = [80, 170], BUILD = [110, 240], HUSHED = [14, 26];

export function createScore({ ctx, graph, play, synth, rand = Math.random, ear = () => null, base = 'music/', wait = () => {}, fetcher = (...a) => fetch(...a), recorded = true }) {
  let index = null, now = null, want = null, state = null, room = null, close = 0, gentle = false, manual = null, visit = null, haunt = 0, sign = 0, last = '', asked = 0, tense = false, mute = 0, build = 0, bait = 0, met = new Map(), climb = null, act = -1, tried = !recorded, stand = null, hunts = 0, hunting = false, whoNow;
  const raw = new Map(), ready = new Map();
  const has = k => !!index?.tracks?.[k];
  async function load(url = base + 'index.json') { try { const r = await fetcher(url); if (r.ok) index = await r.json(); } catch { /* no recordings: the generated score plays */ } tried = true; if (want) { const w = want; want = null; go(w); } if (index) for (const k of ['dread', 'chase-hush', 'hunt', 'hunt-strike', 'chase-suet']) await bytes(k); }
  function bytes(k) { // the small file, kept; only decoding costs memory
    const t = index?.tracks?.[k] || index?.sounds?.[k]; if (!t) return Promise.resolve(null);
    const f = t[0]; if (!raw.has(f)) raw.set(f, fetcher(base + f + '?v=' + index.v).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(() => { raw.delete(f); return null; }));
    return raw.get(f);
  }
  function portion(k, b) { // keep only the part that this key plays, with a little room on both sides
    const [, a, z] = index.tracks[k] || [], from = Math.max(0, a - 0.1), to = Math.min(b.duration, z + 0.1); if (!(to - from < b.duration * 0.8)) { b.from = 0; return b; }
    const i = Math.floor(from * b.sampleRate), n = Math.floor((to - from) * b.sampleRate), c = ctx().createBuffer(b.numberOfChannels, n, b.sampleRate); for (let q = 0; q < b.numberOfChannels; q++) c.getChannelData(q).set(b.getChannelData(q).subarray(i, i + n)); c.from = i / b.sampleRate; return c;
  }
  function buffer(k) {
    if (ready.has(k)) { const p = ready.get(k); ready.delete(k); ready.set(k, p); return p; }
    const e = { size: 0 }, p = bytes(k).then(b => b && decode(ctx(), b.slice(0), HZ)).then(b => { if (!b) { ready.delete(k); return null; } b = portion(k, b); e.size = b.length * b.numberOfChannels * 4; trim(k); return b; }).catch(() => { ready.delete(k); return null; });
    p.e = e; ready.set(k, p); return p;
  }
  function trim(k) { let sum = 0; for (const p of ready.values()) sum += p.e.size; for (const [n, p] of ready) { if (sum <= KEEP) break; if (n === k || now?.keys.includes(n) || want && want.k === n) continue; sum -= p.e.size; ready.delete(n); } }

  function stop(secs) {
    if (stand) { synth(null, { fade: secs }); stand = null; }
    if (!now) return; const n = now, t = ctx().currentTime; now = null;
    const p = n.out.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + secs);
    for (const s of n.src) try { s.stop(t + secs + 0.05); } catch { /* already over */ }
    const apart = () => { for (const q of [n.out, n.lp, ...n.gains.map(g => g[1]), ...n.src]) q.disconnect(); }; if (n.src.length) n.src.at(-1).onended = apart; else apart();
  }
  const chasing = c => !!c && (c.k.startsWith('chase') || c.k === 'thorne'), dealt = [];
  const same = (a, b) => a === b || !!a && !!b && a.k === b.k && !a.visit === !b.visit;
  function go(c, out) { // out: how fast to fall silent
    if (same(c, want)) { want = c; if (c && now) shape(now, c, 1); return; }
    const old = want; want = c; visit = null; const id = ++asked;
    if (!ctx() || !graph()) return;
    const over = chasing(old) && !chasing(c); // a chase does not fade: caught or through the door, it is cut off, and then there is nothing
    if (over) stop(0.07);
    const fade = over && !c ? 0.07 : c?.fade ?? out ?? (old?.visit || !old ? 2.5 : 1.8);
    if (!c) return stop(fade);
    if (c.visit) { stop(over ? 0.07 : old?.visit || !old ? 3 : 4); const seen = met.has(c.k), [a, b] = seen ? REST : FIRST; visit = book(c.k, ctx().currentTime + (seen ? 0.4 : 1) * (a + rand() * (b - a))); if (has(visit.k)) bytes(visit.k); return; }
    start(c, id, fade);
  }
  /** When a room will next be heard, and as what: its own piece and hers take turns, and which comes first depends on the night. */
  function book(k, at) { const n = met.get(k) ?? 0, h = HERS[k]; met.set(k, n); return { at, k: h && has(h) && ((state?.night ?? state?.seed ?? 0) + n) % 2 ? h : k }; }
  function start(c, id, fade) {
    const keys = has(c.k) ? [c.k] : [];
    const synthIn = () => { stop(fade); const k = STAND_IN[c.k] ?? c.k; if (k) { stand = k; synth(k, { fade }); } };
    // The generated track is only for a game that has no recordings at all. It once covered the half second until a file had arrived, and that meant making
    // a hundred notes on the spot, at the very moment a chase or a fight began: on a phone that is the worst time there is. A late piece starts late.
    if (!keys.length) return index ? stop(fade) : tried ? synthIn() : undefined; // the list is still on its way: load() calls again
    wait(Promise.all(keys.map(buffer)).then(bufs => {
      if (asked !== id) return; if (!bufs[0]) { stop(fade); setTimeout(() => { if (asked === id && !now) start(c, id, fade); }, 3000); return; }
      const ac = ctx(), t = ac.currentTime + 0.03, out = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.3; lp.connect(out); stop(fade);
      out.gain.setValueAtTime(0, t); out.connect(graph().music); const n = { keys, k: c.k, src: [], gains: [], out, lp, t, end: 0, vol: index.tracks[keys[0]][5] ?? 1 };
      if (index.tracks[keys[0]][4] && !c.once) { n.seq = { b: bufs[0], i: -1, at: t, key: 0, run: 0 }; deal(n); }
      else bufs.forEach((b, i) => { if (!b) return; const [, a, z, loops = 1] = index.tracks[keys[i]], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (loops && !c.once) { s.loop = true; s.loopStart = a - b.from; s.loopEnd = Math.min(z - b.from, b.duration); } s.connect(g); g.connect(lp); if (s.loop) s.start(t, a - b.from); else s.start(t, a - b.from, z - a); n.src.push(s); n.gains.push([keys[i], g]); if (!i) n.end = c.visit ? t + (z - a) : 0; });
      now = n; heat(n, 0.001); shape(n, c, 0.001); const v = (c.g ?? 1) * n.vol; out.gain.linearRampToValueAtTime(v, t + Math.max(0.05, Math.min(fade, 2.5))); n.full = t + Math.min(fade, 2.5);
    }));
  }
  function shape(n, c, secs) { const t = ctx().currentTime; n.lp.frequency.setTargetAtTime(Math.min(c.lp || 20000, ctx().sampleRate * 0.45), t, secs); if (n.g !== undefined && n.g !== (c.g ?? 1) && !n.leaving) { n.out.gain.cancelScheduledValues(t); n.out.gain.setTargetAtTime((c.g ?? 1) * n.vol, t, 0.8); } n.g = c.g ?? 1; }
  // A chase or a fight is not a loop. Its recording holds sections of equal length, each cut on the beat, that may follow each other in any order. They are
  // dealt out as it goes: which one comes next depends on how close the hunter is, never the same twice running, and the pitch creeps up until it lets go.
  function deal(n) {
    const q = n.seq, ac = ctx(); if (!q || n.leaving) return; const [, a, z, , count] = index.tracks[n.k], len = (Math.min(z, q.b.from + q.b.duration) - a) / count;
    while (q.at < ac.currentTime + 1.2) {
      if (q.at < ac.currentTime) q.at = ac.currentTime + 0.03; // the phone was away for a while
      q.i = n.k === 'hunt' ? rise(q, count) : next(q, count, n.k); const rate = 2 ** (q.key / 12), src = ac.createBufferSource(), g = ac.createGain(), d = len / rate, t = q.at; src.buffer = q.b; src.playbackRate.value = rate; src.connect(g); g.connect(n.lp);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.006); g.gain.setValueAtTime(1, t + d - 0.004); g.gain.linearRampToValueAtTime(0, t + d + 0.012); src.start(t, a - q.b.from + q.i * len); src.stop(t + d + 0.02);
      src.onended = () => { src.disconnect(); g.disconnect(); }; n.src = n.src.filter(x => x.till > ac.currentTime); src.till = t + d + 0.02; n.src.push(src); q.at = t + d; dealt.push(q.i); if (dealt.length > 40) dealt.shift();
    }
  }
  function next(q, count, k) {
    const last = q.i, before = q.was; q.was = last; q.run++;
    const pick = l => { l = l.filter(i => i !== last && (i !== before || rand() < 0.5)); return l.length ? l[Math.floor(rand() * l.length)] : before; };
    if (!k.startsWith('chase') && k !== 'hunt-strike') { if (q.run % 3 === 0 && q.key < 2) q.key++; else if (q.key === 2 && q.run % 3 === 0) q.key = 0; return last < 0 ? 0 : pick([...Array(count).keys()]); } // a fight: its passes, shuffled
    if (last < 0) return close > 0.6 ? 1 : 0;
    if (last === 2) { q.key = 0; q.run = 1; return close > 0.4 ? 3 : pick([0, 1]); } // out of the quiet
    if (q.run > (close < 0.4 ? 3 : close < 0.75 ? 4 : 6) + Math.floor(rand() * 3)) return 2; // everything drops away but a heartbeat
    if (q.run % 2 === 0 && q.key < 2) q.key++;
    const top = count - 1; // 3 is the attack; 4, where there is one, is the attack at its worst
    return pick(close > 0.6 ? [0, 1, 3, 3, top, top] : close > 0.3 ? [0, 1, 1, 3, top] : [0, 0, 1, 3]);
  }
  /** The climb only ever goes up, as far as she is close. At the top of what it is allowed it slips back a step and climbs again. */
  function rise(q, count) { const cap = close < 0.3 ? 1 : close < 0.6 ? 2 : close < 0.8 ? 3 : count - 1; return q.i < 0 ? 0 : q.i < cap ? q.i + 1 : Math.max(0, Math.min(q.i, cap + 1) - 1); }
  /** The Hush hunts all night long, so she has two pieces and they take turns: one that only climbs, and one that is mostly silence. */
  function vary(c) { const on = c?.k === 'hunt'; if (on && !hunting) hunts++; hunting = on; return on && hunts % 2 === 0 ? { ...c, k: 'hunt-strike' } : c; }
  function heat(n, secs = 0.3) {
    const t = ctx().currentTime;
    if (n.seq) { if (chasing(n) || n.k.startsWith('hunt')) n.lp.frequency.setTargetAtTime(Math.min(4200 + 15800 * clamp(close * 1.6, 0, 1), ctx().sampleRate * 0.45), t, secs); }
    else if (n.k.startsWith('tense')) for (const [i, [, g]] of n.gains.entries()) { g.gain.setTargetAtTime(0.25 + 0.75 * clamp(close * 1.4, 0, 1), t, secs); n.src[i].playbackRate.setTargetAtTime(0.94 + 0.08 * close, t, secs * 2); }
  }

  /** Called a dozen times a second with the clock: brings visits and noises in and out. */
  function tick() {
    const ac = ctx(); if (!ac || !graph()) return; const t = ac.currentTime; hush(); if (now?.seq) deal(now);
    if (want?.visit) {
      if (visit && t < mute) visit.at = Math.max(visit.at, mute + 4);
      if (visit && !now && t >= visit.at) { const k = visit.k; met.set(want.k, (met.get(want.k) ?? 0) + 1); visit = null; start({ ...want, k }, asked, 3); }
      else if (now && now.end && t > now.end - 5 && !now.leaving) { now.leaving = 1; const id = asked; stop(5); if (id === asked) visit = book(want.k, t + 5 + REST[0] + rand() * (REST[1] - REST[0])); }
    }
    const who = room && (AREA[room]?.who || (room === 'yard' ? 'yard' : null));
    if (who !== whoNow) { whoNow = who; haunt = t + 5 + rand() * 9; sign = t + 14 + rand() * 16; }
    if (!who || !index || manual !== null || busy(state) || atPeace(state, who)) { if (haunt < t) haunt = t + 6; if (sign < t) sign = t + 12; if (build < t + 30) build = t + 30 + rand() * 60; bait = 0; return; }
    const soft = gentle ? 0.5 : 1, side = () => (rand() < 0.5 ? -1 : 1) * (0.35 + rand() * 0.6);
    if (t < mute) { haunt = Math.max(haunt, mute); sign = Math.max(sign, mute + 10); build = Math.max(build, mute + 40); return; }
    // now and then the music climbs for no reason and is cut off dead. Then nothing. Then one small sound, close behind.
    if (!build) build = t + BUILD[0] + rand() * (BUILD[1] - BUILD[0]);
    if (t >= build && !now && !gentle && !tense) { const k = 'build-' + (1 + Math.floor(rand() * 3)), d = index.tracks[k]?.[2] || 0; build = t + d + BUILD[0] + rand() * (BUILD[1] - BUILD[0]); if (d) { noise(k, { vol: 0.75, bus: graph().music, wet: 0 }); bait = t + d + 1.6 + rand() * 1.6; haunt = Math.max(haunt, bait + 12); sign = Math.max(sign, bait + 20); if (visit) visit.at = Math.max(visit.at, bait + 25); return; } }
    if (bait && t >= bait) { bait = 0; const L = ['steps_after', 'breath_neck', 'dress_near', 'knuckle', 'nails', 'toy_steps'].filter(k => index.sounds?.[k]), k = L[Math.floor(rand() * L.length)]; if (k) noise(k, { vol: 0.75, pan: side(), wet: 0.12 }); }
    if (t >= haunt) { haunt = t + HAUNT[0] + rand() * (HAUNT[1] - HAUNT[0]); const L = (HAUNTS[who] || []).filter(k => index.sounds?.[k]), pool = L.length > 1 ? L.filter(k => k !== last) : L, k = pool[Math.floor(rand() * pool.length)]; if (k) { last = k; noise(k, { vol: index.sounds[k][2] * (0.55 + rand() * 0.45) * soft, pan: side(), rate: 0.95 + rand() * 0.1, wet: 0.7, lowpass: rand() < 0.4 ? 1800 : 6500 }); } }
    if (t >= sign && !now) { sign = t + SIGN[0] + rand() * (SIGN[1] - SIGN[0]); noise('sig-' + who, { vol: 0.5 * soft, pan: side(), wet: 0.9, lowpass: 2600 }); haunt = Math.max(haunt, t + 14); }
  }
  function noise(k, o) { const g = graph(), id = whoNow; if (!has(k) && !index?.sounds?.[k]) return; buffer(k).then(b => { if (!b || whoNow !== id) return; const v = play(b, { bus: g.amb, prio: 2, ...o }); if (k.startsWith('build')) climb = v; }); }

  // You hear the Hush before you see her: her hum hangs in the air where she is. Far off it is hurried and a little sharp; the nearer she
  // comes, the slower and truer it gets, until it is exactly the lullaby. Players are told a rule, and it has to be true all night: when she stops to
  // listen, or has seen you, it stops DEAD. When she leaves, it goes away into the distance. Never the other way round.
  let hum = null;
  const HUMS = ['glide', 'idle', 'carry'], AWAY = 5;
  function hush() {
    const h = state?.foes?.hush || state?.visit?.far || state?.ears?.she, e = ear(), g = graph(), ac = ctx(), on = h && h.vis !== 0 && h.vis !== false && e && (!h.mode || HUMS.includes(h.mode)) && !state.chase && !state.scene && !state.flags?.hush_voice && has('hush-hum');
    const t = ac.currentTime;
    if (!on) { if (hum?.src) { const gone = !h || h.vis === 0 || h.vis === false, x = hum; x.out.gain.cancelScheduledValues(t); x.out.gain.setTargetAtTime(0, t, gone ? AWAY / 4 : 0.03); if (gone) { x.lp.frequency.setTargetAtTime(260, t, AWAY / 4); x.wet.gain.setTargetAtTime(1, t, 0.8); } try { x.src.stop(t + (gone ? AWAY : 0.4)); } catch { /* over */ } x.src.onended = () => { for (const q of [x.src, x.lp, x.out, x.pan, x.wet]) q.disconnect(); }; } hum = null; return; }
    if (!hum) { const me = hum = {}; buffer('hush-hum').then(b => { if (!b || hum !== me) { if (hum === me) hum = null; return; } const [, a, z] = index.tracks['hush-hum'], s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = a; s.loopEnd = Math.min(z, b.duration); const lp = ac.createBiquadFilter(), out = ac.createGain(), pan = ac.createStereoPanner(), wet = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 500; out.gain.value = 0; wet.gain.value = 0.7; s.connect(lp); lp.connect(out); out.connect(pan); pan.connect(g.amb); if (g.large) { pan.connect(wet); wet.connect(g.large); } s.start(ac.currentTime, a); Object.assign(me, { src: s, lp, out, pan, wet }); }); return; }
    if (!hum.src) return;
    const dx = h.x - e.x, dz = h.z - e.z, dy = Math.abs(h.y + 1.5 - e.y), flat = Math.hypot(dx, dz), d = flat + dy, near = clamp(1 - (d - 2) / 24, 0, 1), floor = dy > 2.5;
    hum.near = near; hum.out.gain.setTargetAtTime(near ** 1.4 * (floor ? 0.4 : 0.9) * (gentle ? 0.6 : 1), t, 0.25); hum.lp.frequency.setTargetAtTime(floor ? 480 : 550 + 5200 * near ** 2, t, 0.25); hum.wet.gain.setTargetAtTime(0.9 - 0.75 * near, t, 0.3);
    hum.src.playbackRate.setTargetAtTime(1 + 0.11 * (1 - near) + 0.012 * (1 - near) * Math.sin(t * 1.7), t, 0.4); hum.pan.pan.setTargetAtTime(clamp((dx * Math.cos(e.yaw) - dz * Math.sin(e.yaw)) / (flat || 1) * 0.9 * clamp(flat / 1.5, 0, 1), -1, 1), t, 0.1);
  }

  return {
    /** One recorded one-off by name, for this phone only: audio.cue('steps_after', { x, y, z }) or flat with { pan }. Returns its length, 0 if unknown.
     *  A sound marked loud in the index skips the compressor, as scares do, unless the player chose gentle. */
    cue(k, o = {}) { const s = index?.sounds?.[k]; if (!s || !ctx() || !graph()) return 0; wait(buffer(k).then(b => b && play(b, { ...(s[3] && !gentle ? { bus: graph().scare, prio: 9, wet: 0 } : { bus: graph().sfx, prio: 7, wet: s[3] ? 0 : 0.3 }), ...o, vol: (o.vol ?? 1) * s[2] * 1.4 * (s[3] && gentle ? 0.4 : 1) }))); return s[1]; },
    load, tick, warm(keys) { for (const k of keys) if (has(k) || index?.sounds?.[k]) bytes(k); }, // fetch now what a scene will need on the beat
    playing: () => now?.k || (stand ? '~' + stand : null),
    /** Every frame from the game: s is its state, r the room this player stands in, fear 0..1. */
    follow(s, r, fear = 0) { state = s; if (index && s.act !== act) { act = s.act; for (const k of SOON[act] || []) bytes(k); } tense = tense ? fear > 0.1 : fear > 0.22; if (r) room = r; if (manual !== null && !s.scene) manual = null; if (s.flags?.music === 'hunt' && !s.chase) this.closeness(fear); if (chasing(want) && !s.chase && s.flags?.music !== 'hunt' && ctx()) mute = Math.max(mute, ctx().currentTime + 7); if (manual === null) go(vary(cue(s, room, tense && !(ctx()?.currentTime < mute)))); if (tense && now?.k.startsWith('tense')) { close = fear; heat(now, 0.6); } },
    /** A menu or a cutscene names a piece (null for silence). In the game this lasts until its scene ends. */
    set(k, o = {}) { if (state && !state.lobby && !state.scene && k && k === (state.flags?.music || 'explore1')) { manual = null; return; } if (!k) state = null; k = ALSO[k] || k; manual = { k }; go(k ? { k, ...o } : null, o.fade); },
    closeness(v) { close = clamp(v || 0, 0, 1); if (now) heat(now); },
    /** A scare has just landed: whatever was climbing stops dead, and the house holds its breath for a while. */
    hit() { const ac = ctx(); if (!ac || !graph()) return; const t = ac.currentTime; bait = 0; climb?.kill?.(t); climb = null; mute = t + HUSHED[0] + rand() * (HUSHED[1] - HUSHED[0]); if (want?.k.startsWith('tense')) { asked++; want = null; stop(0.07); } else if (want?.visit && now) { asked++; stop(0.12); visit = book(want.k, mute + REST[0] * 0.3); } },
    /** The five notes in somebody's own sound: host suet nettle thorne latch odette keeper gerald */
    signature(who, o = {}) { noise('sig-' + who, { vol: 0.8, wet: 0.5, ...o }); },
    ready() { const w = want; if (w && !now) { want = null; go(w); } }, gentle(b) { gentle = !!b; },
    stats() { let mb = 0; for (const p of ready.values()) mb += p.e.size; return { dealt: dealt.slice(), key: now?.seq?.key ?? 0, want: want?.k || null, playing: now?.k || null, stand, files: raw.size, hum: hum?.src ? +hum.near?.toFixed(2) : null, decodedMB: +(mb / 1e6).toFixed(1) }; },
  };
}
