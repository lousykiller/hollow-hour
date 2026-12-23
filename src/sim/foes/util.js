// Shared helpers for hunters. Everything here is pure over the plain-JSON state. Keys starting with _ are host bookkeeping:
// they are still JSON (a new host needs them) but clients never read them.
import { DOORS } from '../../shared/mapdata.js';
import { BRACE, SPOTS } from '../../shared/foes.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const near = (a, b, r) => Math.abs(a.y - b.y) < 1.7 && dist(a, b) < r;
export const wrap = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const yawTo = (a, b) => Math.atan2(a.x - b.x, a.z - b.z); // forward = (-sin yaw, -cos yaw)
export const turn = (f, yaw, rate, dt) => { f.yaw = wrap(f.yaw + clamp(wrap(yaw - f.yaw), -rate * dt, rate * dt)); };
export const pt = a => ({ x: a[0], y: a[1], z: a[2] });
export const spot = (api, id) => api.anchors?.[id] || SPOTS[id];

export const list = s => Object.entries(s.players).map(([pid, p]) => (p.pid = pid, p));
export const awake = s => list(s).filter(p => p.st === 'ok' || p.st === 'hidden');
export const upright = s => list(s).filter(p => p.st === 'ok');
export const nearest = (f, ps) => { let b = null, bd = 1e9; for (const p of ps) { const d = dist(f, p) + Math.abs(f.y - p.y) * 2.5; if (d < bd) { bd = d; b = p; } } return b; };
export const roomOf = (api, o) => api.world.roomAt(o.x, o.y + 0.5, o.z);

// Door views: what a body may walk through (foes open unlocked doors) and what light and sight pass.
export const passable = s => { const o = {}; for (const d of DOORS) { const q = s.doors[d.id]; o[d.id] = !q || !q.locked ? 1 : 0; } return o; };
export const openNow = s => { const o = {}; for (const d of DOORS) { const q = s.doors[d.id]; o[d.id] = !q || q.open ? 1 : 0; } return o; };
export const clear = (api, a, b, ha = 1.6, hb = 1.2) => api.world.ray(a.x, a.y + ha, a.z, b.x, b.y + hb, b.z, openNow(api.state)) >= 0.995;

export function setMode(f, mode, anim) { f.mode = mode; f.modeT = 0; if (anim) f.anim = anim; }
export function mkFoe(s, id, kind, at, mode = 'idle', extra) { return s.foes[id] = { kind, x: at.x, y: at.y, z: at.z, yaw: at.ry || 0, mode, modeT: 0, tgt: null, anim: 'idle', vis: 1, ...extra }; }

// Is player p aiming a lit torch at point o? half = beam half-angle.
export function lit(api, p, o, half, range, h = 1.4) {
  if (p.st !== 'ok' || !p.torch || !(p.batt > 0)) return false;
  const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > range || Math.abs(o.y - p.y) > 3) return false;
  return Math.abs(wrap(yawTo(p, o) - p.yaw)) < half + Math.atan2(0.35, Math.max(d, 0.5)) && clear(api, p, o, 1.5, h);
}
// Can player p see point o right now (used by things that move only when unseen)?
export function sees(api, p, o, half, range) {
  if (p.st !== 'ok') return false; const d = dist(p, o); if (d > range || Math.abs(o.y - p.y) > 3) return false;
  return Math.abs(wrap(yawTo(p, o) - p.yaw)) < half && clear(api, p, o, 1.5, 1.3);
}

// The closed door a mover is about to hit, if any.
function doorAhead(s, f, nx, nz) {
  for (const d of DOORS) { const q = s.doors[d.id]; if (!q || q.open || Math.abs(d.y - f.y) > 1.6) continue;
    const a = d.axis === 'x' ? f.z - d.z : f.x - d.x, b = d.axis === 'x' ? nz - d.z : nx - d.x, side = d.axis === 'x' ? Math.abs(nx - d.x) : Math.abs(nz - d.z);
    if (side < d.w / 2 + 0.3 && (Math.abs(b) < 0.75) && Math.abs(b) <= Math.abs(a) + 1e-6) return d; }
  return null;
}
export const bracers = (s, id) => upright(s).filter(p => p.hold && p.hold.id === 'brace:' + id).length;
// Walk toward `to`. Returns 'door' while a closed door is being forced, 'there' on arrival, 'stuck' if no way exists, else 'go'.
export function go(api, f, to, speed, dt, o = {}) {
  const s = api.state; f._rp = (f._rp ?? 0) - dt;
  const moved = !f._to || Math.hypot(f._to.x - to.x, f._to.z - to.z) > 0.6 || Math.abs(f._to.y - to.y) > 1;
  if (!f._path || (f._rp <= 0 && moved) || f._rp < -2) {
    const p = api.world.path({ x: f.x, y: f.y, z: f.z }, { x: to.x, y: to.y, z: to.z }, passable(s));
    f._path = p && p.length ? p.map(q => ({ x: q.x, y: q.y, z: q.z })) : null; f._pi = 0; f._rp = 0.35; f._to = { x: to.x, y: to.y, z: to.z };
    if (!f._path) return 'stuck';
  }
  let left = speed * dt, res = 'go';
  while (left > 1e-5) {
    const q = f._path[f._pi]; if (!q) { res = 'there'; break; }
    const dx = q.x - f.x, dz = q.z - f.z, d = Math.hypot(dx, dz);
    if (d < 0.08) { f._pi++; continue; }
    const m = Math.min(left, d), nx = f.x + dx / d * m, nz = f.z + dz / d * m, door = doorAhead(s, f, nx, nz);
    if (door) { force(api, f, door, dt, o); res = 'door'; turn(f, Math.atan2(-dx, -dz), 9, dt); break; }
    f.x = nx; f.z = nz; const g = api.world.groundAt(nx, f.y + 0.6, nz); if (g != null && Math.abs(g - f.y) < 1.3) f.y = g; else f.y += clamp(q.y - f.y, -left, left);
    turn(f, Math.atan2(-dx, -dz), o.turn || 7, dt); left -= m;
  }
  if (res !== 'door' && f._force) f._force = null;
  return res;
}
function force(api, f, door, dt, o) {
  const s = api.state, q = s.doors[door.id], n = bracers(s, door.id); if (!f._force || f._force.id !== door.id) f._force = { id: door.id, t: 0, hit: 0 };
  const k = f._force; k.t += dt; k.hit -= dt; const base = o.doorT ?? 0.6, need = n ? Math.max(base, BRACE.one + BRACE.more * (n - 1)) : base;
  q.shake = clamp(k.t / need, 0, 1); f.anim = base > 0.9 || n ? 'bash' : 'reach';
  if (k.hit <= 0 && (n || base > 0.9)) { k.hit = 0.7; api.emit({ t: 'sfx', k: 'door_bang', x: door.x, y: door.y + 1, z: door.z }); api.emit({ t: 'shake', a: 0.25, x: door.x, y: door.y, z: door.z, r: 8 }); }
  if (k.t >= need) { q.open = 1; q.shake = 0; f._force = null; const loud = n || base > 0.9; api.emit({ t: 'sfx', k: loud ? 'door_burst' : 'door_creak', x: door.x, y: door.y + 1, z: door.z });
    if (n) for (const p of upright(s)) if (p.hold && p.hold.id === 'brace:' + door.id) { p.hold = null; knock(api, p, f, 3.2, 1.6, BRACE.stun); } }
}
// Clients own their pose, so a shove is an event the client applies to its own body.
export function knock(api, p, from, power, up = 2, stun = 0.4) { const d = Math.max(0.1, dist(from, p)); api.emit({ t: 'knock', to: p.pid, vx: (p.x - from.x) / d * power, vz: (p.z - from.z) / d * power, vy: up, stun }); }
export function warp(api, p, x, y, z, yaw = 0) { p.x = x; p.y = y; p.z = z; p.yaw = yaw; p.warp = (p.warp || 0) + 1; api.emit({ t: 'warp', to: p.pid, x, y, z, yaw, n: p.warp }); }

// Loudest thing a listener can hear now: one-off noises first, then moving players. r = how far it carries, in metres.
export function hear(api, f, range = 12, skip) {
  const s = api.state; let b = null, bs = 0;
  for (const n of s.noises || []) { if (skip && skip(n)) continue; const v = n.r * 1.25 - Math.hypot(n.x - f.x, n.z - f.z) - Math.abs(n.y - f.y) * 2; if (v > bs) { bs = v; b = { x: n.x, y: n.y, z: n.z, k: n.k, pid: n.pid, one: 1 }; } }
  for (const p of upright(s)) { const v = (p.noise || 0) * range - dist(f, p) - Math.abs(p.y - f.y) * 2.5; if (v > bs) { bs = v; b = { x: p.x, y: p.y, z: p.z, pid: p.pid, k: 'step' }; } }
  return b;
}
export function addNoise(s, x, y, z, r, k, pid) { (s.noises ||= []).push({ x, y, z, r, k, pid, t: 0.25 }); }
export function stepNoises(s, dt) { if (s.noises && s.noises.length) { for (const n of s.noises) n.t -= dt; s.noises = s.noises.filter(n => n.t > 0); } }
// A foe that should react to a gag pauses once per gag.
export function gagged(api, f, dt, kinds) { const g = api.state.flags.gag; if (g && f._gag !== g.t && api.state.t - g.t < 1.5 && kinds.includes(g.k) && near(f, g, 14)) { f._gag = g.t; f._gagT = g.k === 'petdog' ? 3 : 2.2; f._gk = g.k; }
  if (f._gagT > 0) { f._gagT -= dt; f.anim = f._gk === 'dance' ? 'dance' : 'puzzled'; return true; } return false; }
