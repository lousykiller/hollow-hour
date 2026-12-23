// Authored chases with a fixed route (c1 to c4). The hunter runs the route line and never shortcuts; close in, it goes for you.
// state.chase = {id, ph:'armed'|'dread'|'run', t, leg, prog, gap, heat, pr:{pid: metres along the route}, h: hunter metres, ...}
import { CHASES, CHASE, HUSH } from '../../shared/foes.js';
import { list, awake, upright, near, dist, clamp, clear, spawn, drop, dropAll, setMode, stepTo, tryReach, trail, caught, knock, size, by, roomOf, yawTo, turn, wrap } from './util.js';

const lines = {}; // derived from anchors, never state
function line(api, id) {
  if (lines[id]) return lines[id]; const pts = CHASES[id].route.map(a => api.anchors[a]), at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y, pts[i].z - pts[i - 1].z));
  return lines[id] = { pts, at, len: at[at.length - 1] };
}
export function pointAt(L, m) { m = clamp(m, 0, L.len); let i = 0; while (i < L.at.length - 2 && L.at[i + 1] < m) i++; const k = (m - L.at[i]) / Math.max(1e-6, L.at[i + 1] - L.at[i]), a = L.pts[i], b = L.pts[i + 1]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, i }; }
// Where along the route is p? Only looks near where they were, so crossing points do not confuse it.
export function project(L, p, from, back = 6, ahead = 14) {
  let best = from, bd = 1e9; for (let i = 0; i < L.pts.length - 1; i++) { if (L.at[i + 1] < from - back || L.at[i] > from + ahead) continue;
    const a = L.pts[i], b = L.pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1;
    const lo = clamp((from - back - L.at[i]) / Math.sqrt(l2), 0, 1), hi = clamp((from + ahead - L.at[i]) / Math.sqrt(l2), 0, 1), k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / l2, lo, hi);
    const d = Math.hypot(p.x - a.x - dx * k, (p.y - a.y - dy * k) * 2, p.z - a.z - dz * k), m = L.at[i] + k * Math.sqrt(l2); if (d < bd - 0.05) { bd = d; best = m; } }
  return { m: best, off: bd };
}
function begin(api, id) {
  const s = api.state, C = CHASES[id]; s.chase = { id, ph: 'armed', t: 0, leg: 0, prog: 0, gap: 99, heat: 0, pr: {}, h: 0, beats: {}, paused: 0, pd: {}, tries: s.chase?.id === id ? s.chase.tries : 0 };
  drop(s, C.foe); dropAll(s, 'arm_');
}
function fire(api, b) {
  const s = api.state, c = s.chase; if (b.scene) api.emit({ t: 'scene', k: b.scene }); if (b.sfx) api.emit({ t: 'sfx', k: b.sfx }); if (b.flag) s.flags[b.flag] = 1;
  if (b.stop) c.paused = Math.max(c.paused, b.stop);
  if (b.say) { const who = b.who === '@carrier' ? list(s).find(p => p.carry)?.pid : b.who; if (who) api.say(b.say, { who }); }
  if (b.scare) { const f = s.foes[CHASES[c.id].foe] || api.anchors[CHASES[c.id].start]; api.emit({ t: 'scare', k: b.scare, x: f.x, y: f.y, z: f.z }); }
}
export function finish(api) { const s = api.state, C = CHASES[s.chase.id]; if (C.lock) for (const [d] of C.lock) api.unlock(d); drop(s, C.foe); dropAll(s, 'arm_'); s.chase = null; s.flags[C.done] = 1; for (const p of list(s)) { if (p.carry) p.carry = 0; if (p.st === 'asleep' || p.st === 'held') api.wake(p.pid); } const w = s.npcs.wren; if (w) w.on = null; api.music('safe'); }

export default {
  id: 'chase',
  step(api, dt) {
    const s = api.state, id = Object.keys(CHASES).find(k => CHASES[k].step === s.step);
    if (!id) { if (s.chase && CHASES[s.chase.id]) { drop(s, CHASES[s.chase.id].foe); dropAll(s, 'arm_'); s.chase = null; } return; }
    const C = CHASES[id]; if (s.flags[C.done]) return;
    if (!s.chase || s.chase.id !== id) begin(api, id);
    const c = s.chase, L = line(api, id), ps = awake(s); c.t += dt;
    if (c.ph === 'armed') { // waits for someone to walk into the start zone; for Wren, for someone to pick her up
      const w = s.npcs.wren; if (C.carry) { if (!w) s.npcs.wren = { kind: 'wren', x: L.pts[0].x, y: L.pts[0].y, z: L.pts[0].z, yaw: 0, mode: 'sit', on: null }; else if (!w.on && size(s) > 1) { w.x = L.pts[0].x; w.y = L.pts[0].y; w.z = L.pts[0].z; } }
      const ready = C.carry && size(s) > 1 ? !!s.npcs.wren.on : ps.some(p => near(p, L.pts[0], C.startR)); if (!ready) return;
      c.ph = 'dread'; c.t = 0; for (const [d] of C.lock || []) api.lock(d, 'jammed'); if (C.shut) { api.closeDoor(C.shut); api.lock(C.shut, 'jammed'); }
      const at = api.anchors[C.hs]; if (C.foe !== 'arms') spawn(s, C.foe, C.foe, at, C.foe === 'hush' ? 'still' : 'listen'); api.music('dread'); return;
    }
    const f = s.foes[C.foe], beatKey = (b, i) => { if (!c.beats[i]) { c.beats[i] = 1; fire(api, b); } };
    if (c.ph === 'dread') {
      c.heat = clamp(c.t / C.dread, 0, 1) * 0.5; C.beats.forEach((b, i) => b.d !== undefined && c.t >= b.d && beatKey(b, i));
      if (f && ps.length) { const p = ps.reduce((a, b) => dist(a, f) < dist(b, f) ? a : b); f.tgt = p.pid; turn(f, yawTo(f, p), 2, dt); }
      if (c.t >= C.dread) { c.ph = 'run'; c.t = 0; api.music('chase'); if (f) setMode(f, 'chase'); for (const p of ps) c.pr[p.pid] = project(L, p, 0, 0, 12).m; c.h = C.foe === 'arms' ? -9 : f ? -dist(f, L.pts[0]) : 0; }
      return;
    }
    // ---- running
    for (const p of list(s)) { if (c.pr[p.pid] === undefined) c.pr[p.pid] = Math.max(0, c.h); if (p.st !== 'ok') continue; const q = project(L, p, c.pr[p.pid]); if (q.off < 5) c.pr[p.pid] = q.m; }
    const run = upright(s); let lead = 0, last = 1e9; for (const p of run) { lead = Math.max(lead, c.pr[p.pid]); last = Math.min(last, c.pr[p.pid]); }
    if (!run.length) { c.heat = 1; if (!awake(s).length) return; }
    c.prog = Math.max(c.prog, lead / L.len); c.leg = pointAt(L, lead).i; if (last < 1e9) c.gap = Math.max(0, last - c.h); c.heat = clamp(1.05 - c.gap / 16, 0.35, 1);
    C.beats.forEach((b, i) => { if ((b.t !== undefined && c.t >= b.t) || (b.p !== undefined && c.prog >= b.p)) beatKey(b, i); });
    for (const [d, , until] of C.lock || []) if (until < 90 && c.leg >= until - 1 && lead >= L.at[until] - 2 && s.doors[d]?.locked) { api.unlock(d); api.openDoor(d); }
    carry(api, c, C, L, dt);
    // the end
    const end = L.pts[L.pts.length - 1], there = p => near(p, end, 3.2), all = run.length && run.every(there) && (!C.carry || !s.npcs.wren || near(s.npcs.wren, end, 3.6));
    if (C.atEnd && lead > L.len - 3 && !s.flags[C.atEnd]) { s.flags[C.atEnd] = 1; if (id === 'c4') C.beats.forEach((b, i) => b.end && beatKey(b, i)); }
    if (C.endFlag ? s.flags[C.endFlag] : C.gate ? c.gate >= 1 && all : all) { if (id !== 'c4') C.beats.forEach((b, i) => b.end && beatKey(b, i)); return finish(api); }
    const slow = Math.max(CHASE.floor / CHASE.mid, Math.pow(CHASE.deathSlow, c.tries)) * (C.slowBand || 1);
    if (c.paused > 0) { c.paused -= dt; if (f) setMode(f, C.foe === 'suet' ? 'stunned' : 'still'); if (C.foe !== 'arms') return; }
    const pace = (c.gap > CHASE.farGap ? CHASE.far : c.gap < CHASE.closeGap ? CHASE.close : CHASE.mid) * slow;
    if (C.foe === 'arms') return front(api, c, C, L, run, pace, dt);
    hunt(api, f, c, C, L, run, pace, dt);
  },
  prompts(api, pid, out) {
    const s = api.state, c = s.chase, me = s.players[pid]; if (!c || !me || me.st !== 'ok' || !CHASES[c.id]) return; const C = CHASES[c.id], w = s.npcs.wren;
    if (C.carry && w && !w.on && !me.carry && size(s) > 1 && near(me, w, 2)) out.push({ id: 'chase:carry', x: w.x, y: w.y + 0.9, z: w.z, label: 'CARRY WREN', hold: 0.6, icon: 'carry' });
    if (C.gate && s.flags[C.atEnd] && c.gate < 1 | c.gate === undefined) { const e = api.anchors.ss_lift; if (near(me, e, 2.4)) out.push({ id: 'chase:gate', x: e.x, y: e.y + 1.2, z: e.z, label: 'PULL THE GATE', hold: by(s, C.gate), icon: 'hold' }); }
  },
  use(api, pid, id) {
    const s = api.state, c = s.chase; if (!c) return; if (id === 'chase:carry' && s.npcs.wren && !s.npcs.wren.on) { s.npcs.wren.on = pid; s.players[pid].carry = 'wren'; } if (id === 'chase:gate') c.gate = 1;
  },
  event(api, ev) { if (ev.t === 'wipe' && api.state.chase && CHASES[api.state.chase.id]) { const t = api.state.chase.tries + 1, id = api.state.chase.id; if (CHASES[id].atEnd) delete api.state.flags[CHASES[id].atEnd]; for (const p of list(api.state)) p.carry = 0; if (api.state.npcs.wren) api.state.npcs.wren.on = null; begin(api, id); api.state.chase.tries = t; } },
};

function carry(api, c, C, L, dt) {
  const s = api.state, w = s.npcs.wren; if (!C.carry || !w) return;
  if (w.on) { const p = s.players[w.on]; if (!p || p.st !== 'ok' || !p.carry) { if (p) p.carry = 0; w.on = null; w.mode = 'sit'; } else { w.x = p.x; w.y = p.y; w.z = p.z; w.yaw = p.yaw; w.mode = 'carried'; } }
  else if (size(s) === 1) { const p = upright(s)[0]; if (!p) return; c.w = clamp((c.w || 0) + Math.min(4.6 * dt, Math.max(0, c.pr[p.pid] - 0.9 - (c.w || 0))), 0, L.len); const q = pointAt(L, c.w); w.yaw = Math.atan2(w.x - q.x, w.z - q.z) || w.yaw; w.x = q.x; w.y = q.y; w.z = q.z; w.mode = 'limp'; }
}
function hunt(api, f, c, C, L, run, pace, dt) {
  const s = api.state; trail(f, api.t); if (f.mode === 'grab') { if (f.modeT < 1.5) return; setMode(f, 'chase'); }
  for (const [i, sec, fx] of C.pause || []) if (!c.pd[i] && c.h >= L.at[i] - 0.5) { c.pd[i] = 1; c.paused = sec; api.emit({ t: 'fx', k: 'crash', x: f.x, y: f.y, z: f.z }); api.sfx(fx, f.x, f.y + 1, f.z); api.shake(0.4); return; }
  if (C.vault && !c.pd.v && c.vaulted && near(f, api.anchors[C.vault], 1.6)) { c.pd.v = 1; c.paused = 1.2; return; }
  if (C.vault && run.some(p => p.anim === 'vault' && near(p, api.anchors[C.vault], 2))) c.vaulted = 1;
  // light stalls the Hush, once in a while
  if (C.foe === 'hush') { c.lit = Math.max(0, (c.lit || 0) - dt); if (!c.lit && run.some(p => p.torch && dist(p, f) < HUSH.lightR && Math.abs(wrap(yawTo(p, f) - p.yaw)) < HUSH.lightCone && clear(api, p, f, 1.5, 1.8))) { c.lit = HUSH.stallCd; c.paused = 1.2; api.sfx('hush_flinch', f.x, f.y + 2, f.z); return; } }
  const got = tryReach(api, f, run, HUSH.reach, HUSH.reachT, dt); if (got) { caught(api, f, got, C.foe); return; }
  // close and in plain view: straight at them. Otherwise run the line.
  const prey = run.reduce((a, p) => !a || dist(p, f) < dist(a, f) ? p : a, null);
  f.tgt = prey?.pid || null; let r;
  if (prey && Math.abs(prey.y - f.y) < 1 && dist(prey, f) < 4.5 && clear(api, f, prey, 1, 1)) { if (dist(prey, f) > 0.55) r = stepTo(api, f, prey, Math.min(pace * dt, dist(prey, f) - 0.5), dt); const q = project(L, f, Math.max(0, c.h), 3, 8); if (q.off < 3) c.h = Math.max(c.h, q.m); }
  else { if (c.h < 0) { const q = L.pts[0]; r = stepTo(api, f, q, pace * dt, dt); if (!r.door) c.h = Math.min(0, -dist(f, q)); if (dist(f, q) < 0.2) c.h = 0.01; }
    else { const cap = Math.max(...run.map(p => c.pr[p.pid]), c.h), q = pointAt(L, Math.min(cap, c.h + 0.9)); r = stepTo(api, f, q, pace * dt, dt); if (!r.door && dist(f, pointAt(L, c.h)) < 1.6) c.h = Math.min(cap, c.h + pace * dt); } }
  setMode(f, r?.door ? (f.kind === 'suet' ? 'bash' : 'reach') : f._rch ? 'reach' : 'chase');
}
// The House Folds: a collapse front instead of a body, and brass arms that burst out ahead of it.
function front(api, c, C, L, run, pace, dt) {
  const s = api.state; if (c.gate === undefined && s.flags[C.atEnd]) c.gate = 0;
  const stop = L.len - 4.5; c.h = Math.min(stop, c.h + pace * dt * (c.paused > 0 ? 0 : 1)); const q = pointAt(L, Math.max(0, c.h));
  s.foes.arms = { kind: 'arms', x: q.x, y: q.y, z: q.z, yaw: 0, mode: 'sweep', modeT: c.t, tgt: null, vis: 0, front: +c.h.toFixed(2) };
  for (const p of run) if (c.pr[p.pid] < c.h - 0.4 && c.h < stop) caught(api, null, p, 'arms');
  c.armCd = (c.armCd ?? 1.2) - dt; if (c.armCd <= 0 && run.length && c.h < stop - 6) { // one arm at a time, 4 to 6 m ahead of someone, off to one side
    c.armCd = 1.5 + api.rng(); const p = run[Math.floor(api.rng() * run.length)], m = c.pr[p.pid] + 4 + api.rng() * 2, a = pointAt(L, m), b = pointAt(L, m + 0.5), yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z)), side = api.rng() < 0.5 ? 1 : -1; c.arms = (c.arms || 0) + 1;
    spawn(s, 'arm_' + c.arms % 5, 'arm', { x: a.x + Math.cos(yaw) * side * 1.1, y: a.y, z: a.z - Math.sin(yaw) * side * 1.1 }, 'rise', { yaw: yaw + side * Math.PI / 2 }); api.emit({ t: 'fx', k: 'burst_floor', x: a.x, y: a.y, z: a.z }); api.sfx('brass_burst', a.x, a.y, a.z); }
  for (const [id, a] of Object.entries(s.foes)) if (id.startsWith('arm_')) { if (a.mode === 'rise' && a.modeT > 0.6) { setMode(a, 'slam'); } else if (a.mode === 'slam' && a.modeT > 0.35 && !a._hit) { a._hit = 1; api.shake(0.35); const hx = a.x - Math.sin(a.yaw) * 1.2, hz = a.z - Math.cos(a.yaw) * 1.2; for (const p of run) if (Math.abs(p.y - a.y) < 1 && Math.hypot(p.x - hx, p.z - hz) < 0.8) { knock(api, p, a, 3.5, 2, 0.5); api.emit({ t: 'scare', k: 'hit', to: p.pid, x: a.x, y: a.y, z: a.z }); } } else if (a.mode === 'slam' && a.modeT > 1.4) setMode(a, 'retract'); else if (a.mode === 'retract' && a.modeT > 0.8) delete s.foes[id]; }
  for (const [i, g] of C.gaps.entries()) { const gp = { x: g[0], y: g[1], z: g[2] }; for (const p of run) if (Math.abs(p.z - gp.z) < 0.55 && Math.abs(p.x - gp.x) < 2 && p.y - gp.y < 0.22 && p.y > gp.y - 0.6 && !(c.pd['g' + i + p.pid] > api.t)) { c.pd['g' + i + p.pid] = api.t + 2; knock(api, p, { x: p.x, z: gp.z - Math.sign(p.z - gp.z || 1) }, 2, 2.5, 0.7); api.sfx('board_snap', p.x, p.y, p.z); } }
}
