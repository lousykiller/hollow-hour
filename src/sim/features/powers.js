// What only one of the four can do. The rules and numbers are in shared/powers.js, the picture is in render/powers.js.
// state.puz.powers = { heavy: { id: { s: 'held', by } | { s: 'air', a, v, T, t, by } | { s: 'gone', t } }, said: { line: 1 }, gap: 1 once Ivy has used one }
// small: the same for the small things that anybody can throw; players[pid].small says which one is in their hand.
// A thing that is not in the list stands where it belongs. Nothing in the story ever waits for any of this.
import { POWER, HEAVY, SMALL, SHOVE, GAPS, authored, heavyOf, inGap, inParty, mouthOf, through, flight, lead, aimed, meets, readAim, AIM } from '../../shared/powers.js';
import { P, key, cool, danger, dist, okP, sayLater } from './lib.js';

const Z = s => { const z = s.puz.powers ??= { heavy: {}, said: {}, gap: 0 }; z.small ??= {}; return z; };
const quiet = s => !s.chase && !s.boss && !s.scene && !s.lesson && !s.visit && s.act > 0;
// Each line once a night, one at a time, and never on top of somebody else's.
function once(api, id, who, wait = 0) {
  const s = api.state, z = Z(s); if (z.said[id] || s.puz.later?.some(l => Math.abs(l.at - api.t - wait) < 5) || !cool(api, 'pw_line', 14)) return false;
  z.said[id] = 1; sayLater(api, [wait, id, who ? { who } : null]); return true;
}
const spot = (h, z) => !z.heavy[h.id] && !z.small?.[h.id];

// Who a throw starts out aimed at: the Hush, when she has hold of a friend or is running after somebody, and can be seen from here. tap: with a friend in her hands there is no time, one tap is enough
function mark(api, pid) {
  const s = api.state, p = s.players[pid], h = s.foes.hush; if (!h || h.vis === 0 || h.x === undefined || dist(p, h) > 9 || Math.abs(p.y - h.y) > 2.5) return null;
  const has = h.mode === 'hold'; if (!has && s.chase?.ph !== 'run' && !(h.mode === 'chase' && h.tgt === pid) || !api.world.sees(p, h, s)) return null; return { at: { x: h.x, y: h.y + 1.3, z: h.z }, ...(has ? { tap: 1 } : {}) };
}

// ---- throwing. Dex's heavy things and everybody's small ones
function toss(api, pid, aim) { // the whole flight is worked out here, once, so every phone draws the same arc
  const s = api.state, p = s.players[pid], big = heavyOf(p), id = big || p.small; if (!id) return; const h = big ? HEAVY[id] : SMALL[id], at = aim && Math.hypot(aim[2] - p.x, aim[3] - p.z) < 1.5 && api.world.ray(p.x, p.y + 1.3, p.z, aim[2], p.y + 1.3, aim[3], s, { low: false }) >= 1 ? { x: aim[2], y: p.y, z: aim[3] } : p; // from where the thrower saw themselves, if that is about right
  const { a, v, T } = aimed(api.world, s, big ? 'heavy' : 'light', at, aim ? aim[0] : p.yaw, aim ? aim[1] : p.pitch || 0);
  if (big) p.carry = null; else p.small = null; Z(s)[big ? 'heavy' : 'small'][id] = { s: 'air', a, v, T, ...(big ? {} : { g: AIM.light.g }), t: api.t, by: pid }; api.emit({ t: 'throw', pid, k: h.kind }); api.sfx('cloth', p.x, p.y + 1.2, p.z);
}
const CLATTER = { candlestick: ['clang'], ball: ['clunk'], book: ['thunk'], tin: ['rattle', 'clunk'], cup: ['plate_smash'], boot: ['thunk'] };
// a small thing only makes a noise for the players: throwing one somewhere else fools nobody
function drop(api, id, e, at, foe) {
  const h = SMALL[id]; Z(api.state).small[id] = { s: 'gone', t: api.t }; for (const k of CLATTER[h.kind]) api.sfx(k, ...at, { vol: 0.7 }); api.emit({ t: 'smash', k: h.kind, x: at[0], y: at[1], z: at[2] }); api.stat(e.by, 'throws', 1); const hit = foe && api.struck(foe, { pid: e.by, k: 'light', x: at[0], y: at[1], z: at[2] }), f = api.state.foes[foe];
  if (hit === null && f?.kind === 'hush' && f._roam && f.mode === 'chase' && !((f._stung ?? -99) > api.t - POWER.sting)) { f._stung = api.t; f.mode = 'flinch'; f.modeT = 0; api.sfx('hush_flinch', f.x, f.y + 2, f.z); } // it costs her a moment, now and then
}
const CRASH = { bust: ['glass', 'body_thud'], urn: ['glass', 'body_thud'], pot: ['clang'], weight: ['clang', 'body_thud'] };
function smash(api, id, e, at, foe) {
  const s = api.state, z = Z(s), h = HEAVY[id], g = api.world.groundAt(at[0], at[1] + 0.3, at[2]), q = { x: at[0], y: Number.isFinite(g) ? g : h.y, z: at[2] };
  z.heavy[id] = { s: 'gone', t: api.t }; for (const k of CRASH[h.kind]) api.sfx(k, q.x, at[1], q.z); api.noise(q.x, q.y, q.z, POWER.loud, null); api.emit({ t: 'smash', k: h.kind, x: q.x, y: q.y, z: q.z }); api.stat(e.by, 'throws', 1);
  if (foe && api.struck(foe, { pid: e.by, k: 'heavy', x: q.x, y: at[1], z: q.z })) return; // whoever it hit has seen to it
  let fooled = false; const hush = s.foes.hush, c = s.chase;
  if (authored(s)) { // a set chase: it stops the hunter for a moment, once
    const f = Object.values(s.foes).find(o => (o.kind === 'hush' || o.kind === 'suet') && o.vis !== 0); if (c.ph === 'run' && f && !c.smash && dist(f, q) < POWER.stopR) { c.smash = 1; c.paused = Math.max(0, c.paused || 0) + POWER.stop; api.sfx(f.kind === 'hush' ? 'hush_flinch' : 'suet_grunt', f.x, f.y + 1.8, f.z); }
  } else if (hush?._roam && hush.vis && !['grab', 'peer', 'count', 'idle'].includes(hush.mode)) {
    const d = dist(hush, q); if (d < POWER.stagger) { hush.mode = 'flinch'; hush.modeT = 0; api.sfx('hush_flinch', hush.x, hush.y + 2, hush.z); } else if (d < POWER.loud) { fooled = true; if (c && hush._seenT > 0.6) { hush._see = { x: q.x, y: q.y, z: q.z }; hush._seenT = 0.7; } }   // she lost sight of them, and now she goes to look at the noise
  }
  const th = s.foes.thorne; if (th && !s.flags.thorne_calm && th.mode !== 'grab' && dist(th, q) < 14 && !((th._pw || -99) > api.t - 9)) { th._pw = api.t; th._wait = Math.max(th._wait || 0, 2); th._see = null; th.mode = 'puzzled'; th.modeT = 0; fooled = true; }
  if (fooled && okP(api, e.by)) once(api, 'pw_dex_throw', e.by, 1.6);
}

export const powers = {
  id: 'powers',
  init(api) { Z(api.state); },
  prompts(api, pid, out) {
    const s = api.state, p = s.players[pid], z = s.puz.powers; if (!z || s.visit || s.lesson) return;
    const hands = !p.carry && !p.small;
    if (p.small) out.push({ id: 'powers:throw', x: p.x, y: p.y + 1.2, z: p.z, label: 'Throw', icon: 'throw', aim: 'light', ...mark({ state: s, world: api.world }, pid), hold: 0, pri: 0.4, always: 1 });
    else if (hands && !s.boss && (s.flags.hunt1_done || s.chase?.ph === 'run')) for (const id in SMALL) { const h = SMALL[id]; if (Math.abs(h.y - p.y) > 1 || !spot(h, z) || Math.hypot(h.x - p.x, h.z - p.z) > POWER.take + 1) continue; if (-Math.sin(p.yaw) * (h.x - p.x) - Math.cos(p.yaw) * (h.z - p.z) > 0) P(api, pid, out, 'powers', 'take:' + id, h, 'Pick up', { icon: 'hand', r: POWER.take, h: 0.35, pri: -0.4 }); } // last in the queue: anything else to do here comes first
    if (p.char === 'ivy' && !p.carry && s.chase?.id !== 'c4') for (const a of GAPS) {
      if (Math.abs(a.y - p.y) > 1.5 || Math.hypot(a.x - p.x, a.z - p.z) > POWER.gapR + 1 || Object.values(s.players).some(q => q.hide === a.id)) continue;
      const on = through(s, a), hunted = !!s.chase || !!s.boss || danger(api, p, 14) < 14; if (on || hunted) P(api, pid, out, 'powers', 'in:' + a.id, a, 'Crawl in', { icon: 'crawl', r: POWER.gapR, h: 0.6, pri: 1 }); // 1: a speaking tube beside it asks for as much, and then the nearer one wins
    }
    if (p.char === 'dex') {
      if (hands && !authored(s)) for (const id in SHOVE) if (!s.flags[id]) P(api, pid, out, 'powers', 'shove:' + id, SHOVE[id], 'Shove', { icon: 'heave', r: 1.9, h: 0.6, hold: POWER.shove, pri: 0.3 });
      if (heavyOf(p)) out.push({ id: 'powers:throw', x: p.x, y: p.y + 1.2, z: p.z, label: 'Throw', icon: 'throw', aim: 'heavy', ...mark({ state: s, world: api.world }, pid), hold: 0, pri: 0.6, always: 1 });
      else if (hands && !authored(s) || hands && s.chase?.ph === 'run') for (const id in HEAVY) if (spot(HEAVY[id], z)) P(api, pid, out, 'powers', 'lift:' + id, HEAVY[id], 'Lift', { icon: 'heave', r: 1.6, h: 0.7, hold: POWER.lift, pri: 0.3 });
    }
  },
  /** inside a gap: the way on, if it has one */
  hidden(api, pid, out) { const s = api.state, p = s.players[pid]; if (inGap(p) && through(s, api.anchors[p.hide])) out.push({ id: 'powers:on', x: p.x, y: p.y + 0.6, z: p.z, label: 'Crawl on', icon: 'crawl', hold: 0, dist: 0, always: 1 }); },
  use(api, pid, pr, aim) {
    const s = api.state, p = s.players[pid], z = Z(s), [k, id] = (key('powers', pr) ?? '').split(':');
    if (k === 'in' || k === 'on') { const from = k === 'on' ? api.anchors[p.hide] : null, a = from ? through(s, from) : api.anchors[id]; if (!a?.small) return; const m = mouthOf(a); p.back = [m.x, m.y, m.z]; if (!from) api.setSt(pid, 'hidden', { hide: a.id }); else p.hide = a.id; api.tp(pid, a.x, a.y, a.z, a.ry * Math.PI / 180); api.sfx('cloth', a.x, a.y + 0.5, a.z, { vol: 0.6 }); z.gap = 1; if (from) api.stat(pid, 'crawls', 1); return; }
    if (k === 'take' && SMALL[id] && spot(SMALL[id], z) && !p.carry && !p.small) { p.small = id; z.small[id] = { s: 'held', by: pid }; api.sfx('pickup', p.x, p.y + 0.8, p.z, { vol: 0.6 }); api.emit({ t: 'took', to: pid, k: SMALL[id].kind }); }
    if (k === 'lift' && HEAVY[id] && spot(HEAVY[id], z) && !p.carry && !p.small) { p.carry = 'heavy:' + id; z.heavy[id] = { s: 'held', by: pid }; api.sfx('pot_stomp', p.x, p.y + 0.5, p.z, { vol: 0.4 }); api.stat(pid, 'lifts', 1); }
    if (k === 'shove' && SHOVE[id] && !s.flags[id]) { const q = SHOVE[id]; s.flags[id] = 1; api.sfx('chair_scrape', q.x, q.y + 0.4, q.z, { vol: 0.9 }); api.sfx('pot_stomp', q.x, q.y + 0.4, q.z, { vol: 0.5 }); api.stat(pid, 'lifts', 1); api.emit({ t: 'shove', pid, id }); }
    if (k === 'throw') toss(api, pid, readAim(aim));
  },
  step(api, dt) {
    const s = api.state, z = Z(s);
    for (const id in z.heavy) {
      const e = z.heavy[id], h = HEAVY[id]; if (!h) { delete z.heavy[id]; continue; }
      if (e.s === 'held') { const p = s.players[e.by]; if (!p || p.st !== 'ok' || heavyOf(p) !== id) { if (p && heavyOf(p) === id) p.carry = null; z.heavy[id] = { s: 'gone', t: api.t }; } }
      else if (e.s === 'air') { const q = flight(e, api.t - e.t), foe = meets('heavy', q, s.foes); if (api.t - e.t >= e.T || foe) smash(api, id, e, q, foe); }
      else if (api.t - e.t > POWER.back && !Object.values(s.players).some(p => p.st !== 'away' && (p.room === h.room || dist(p, h) < 12))) delete z.heavy[id];   // the house puts everything back, and nobody ever sees it done
    }
    for (const p of Object.values(s.players)) { const id = heavyOf(p); if (id && z.heavy[id]?.s !== 'held') p.carry = null; }
    for (const id in z.small) {
      const e = z.small[id], h = SMALL[id]; if (!h) { delete z.small[id]; continue; }
      if (e.s === 'held') { const p = s.players[e.by]; if (!p || !['ok', 'hidden', 'held', 'grabbed', 'scene'].includes(p.st) || p.carry || p.small !== id) { if (p?.small === id) p.small = null; z.small[id] = { s: 'gone', t: api.t }; } }
      else if (e.s === 'air') { const q = flight(e, api.t - e.t), foe = meets('light', q, s.foes); if (api.t - e.t >= e.T || foe) drop(api, id, e, q, foe); }
      else if (api.t - e.t > POWER.smallBack && !Object.values(s.players).some(p => p.st !== 'away' && dist(p, h) < 9)) delete z.small[id];
    }
    for (const p of Object.values(s.players)) if (p.small && z.small[p.small]?.s !== 'held') p.small = null;
    this.lines(api, z, dt);
  },
  // The one line that teaches each of them. Said by whoever is standing there.
  lines(api, z, dt) {
    const s = api.state; if (s.scene || s.lobby) return;
    if ((z.lt = (z.lt || 0) + dt) < 0.4) return; const gone = z.lt; z.lt = 0;
    const c = s.chase; if (authored(s) && c.ph === 'run' && c.t > 4 && c.t < 9) for (const pid of inParty(s, 'milo')) if (okP(api, pid) && s.players[pid].torch && lead(s, s.players[pid])) once(api, 'pw_milo_run', pid);
    if (!s.chase && !s.boss) for (const [pid, p] of Object.entries(s.players)) if (p.char === 'sage' && p.st === 'ok' && p.stats.notes) once(api, 'pw_sage', pid, 2.5); // the first pencil note, just after she has read something
    if (!quiet(s)) return; const ivy = inParty(s, 'ivy').length, dex = inParty(s, 'dex').length;
    for (const [pid, p] of Object.entries(s.players)) {
      if (p.st !== 'ok') continue; const sees = a => a.room === p.room && dist(p, a) < 2.8 && api.world.sees(p, a.small ? mouthOf(a, 0.5) : a, s);
      if ((p.char === 'ivy' ? !z.said.pw_ivy : ivy && !z.said.pw_ask_ivy) && GAPS.some(sees)) { once(api, p.char === 'ivy' ? 'pw_ivy' : 'pw_ask_ivy', pid); continue; }
      if ((p.char === 'dex' ? !z.said.pw_dex : dex && !z.said.pw_ask_dex) && Object.values(HEAVY).some(h => spot(h, z) && sees(h))) { once(api, p.char === 'dex' ? 'pw_dex' : 'pw_ask_dex', pid); continue; }
      if (p.char === 'milo' && !z.said.pw_milo) { z.mt = p.torch && lead(s, p) ? (z.mt || 0) + gone : 0; if (z.mt > 3) once(api, 'pw_milo', pid); }
      const n = s.npcs.pip; if (s.act === 5 && n && n.vis !== 0 && dist(p, n) < 6) { if (p.char === 'milo') once(api, 'pw_pip_milo', 'pip'); else if (p.char === 'ivy' && z.gap) once(api, 'pw_pip_ivy', 'pip'); }
    }
  },
};
