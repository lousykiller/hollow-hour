// Small tools for staging a cutscene: easing, paths, shots. Everything is a function of the scene clock T, so a phone that joins late or a test that jumps around sees the same picture.
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, k) => a + (b - a) * k;
export const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const EASE = { line: u => u, io: u => u * u * (3 - 2 * u), out: u => 1 - (1 - u) ** 3, in: u => u ** 3 };
/** Value of a step list [[t, value], ...] at T: the last entry that has begun. */
export const stepAt = (list, T) => { let v = list[0]; for (const e of list) if (e[0] <= T) v = e; else break; return v; };
const yawTo = (dx, dz) => Math.atan2(-dx, -dz), DEG = Math.PI / 180;

/** Where someone is on a path of [t, x, z, yawDegrees?]. Without a yaw they face the way they walk, and keep facing that way when they stop. A yaw at both ends wins, so people can walk backwards. */
export function pathAt(path, T) {
  const p = legAt(path, T); if (path.length < 2) return p;
  // nobody starts, turns or stops in one frame: average the walk over a third of a second, but never across a cut (two keys at the same time)
  let lo = T - EASY, hi = T + EASY; for (let i = 1; i < path.length; i++) if (path[i][0] === path[i - 1][0]) { const c = path[i][0]; if (c <= T) lo = Math.max(lo, c); else hi = Math.min(hi, c - 1e-4); }
  const r = Math.max(0, Math.min(T - lo, hi - T)); if (r < 1e-3) return p; let x = 0, z = 0, v = 0, sn = 0, cs = 0; const N = 6;
  for (let i = -N; i <= N; i++) { const q = legAt(path, T + r * i / N), w = 1 + Math.cos(Math.PI * i / (N + 1)); x += q.x * w; z += q.z * w; v += q.speed * w; sn += Math.sin(q.yaw) * w; cs += Math.cos(q.yaw) * w; }
  const W = 2 * N + 2; return { x: x / W, z: z / W, speed: v / W, yaw: Math.hypot(sn, cs) < 0.01 ? p.yaw : Math.atan2(sn, cs) };
}
const EASY = 0.18;
function legAt(path, T) {
  let i = 0; while (i < path.length - 1 && path[i + 1][0] <= T) i++;
  const a = path[i], b = path[i + 1]; let x = a[1], z = a[2], speed = 0, yaw = a[3] !== undefined ? a[3] * DEG : null;
  if (b) { const k = clamp((T - a[0]) / (b[0] - a[0])); x = mix(a[1], b[1], k); z = mix(a[2], b[2], k); const d = Math.hypot(b[1] - a[1], b[2] - a[2]); speed = T >= a[0] ? d / (b[0] - a[0]) : 0; if (speed > 0.15 && (a[3] === undefined || b[3] === undefined)) yaw = yawTo(b[1] - a[1], b[2] - a[2]); else if (d < 0.02 && b[3] !== undefined && yaw !== null) { let q = b[3] * DEG - yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); yaw += q * smooth(0.6, 1, k); } }
  if (yaw === null) { for (let j = i; j > 0 && yaw === null; j--) { const p = path[j - 1], q = path[j]; if (path[j][3] !== undefined) yaw = path[j][3] * DEG; else if (Math.hypot(q[1] - p[1], q[2] - p[2]) > 0.02) yaw = yawTo(q[1] - p[1], q[2] - p[2]); } yaw ??= 0; }
  return { x, z, yaw, speed };
}

const get = (v, u, T) => typeof v === 'function' ? v(u, T) : Array.isArray(v) && Array.isArray(v[0]) ? mix3(v[0], v[1], u) : v;
/** The camera at T. shots: [{t, pos, look, fov, roll, hand, ease, key, ...}]; pos and look are a point, [from, to] or a function (u, T). fov is for a wide phone; tall screens get more. */
export function shotAt(shots, T, end, { aspect = 2.1, calm = false } = {}) {
  let i = 0; while (i < shots.length - 1 && shots[i + 1].t <= T) i++;
  const s = shots[i], stop = shots[i + 1]?.t ?? end, u = (EASE[s.ease] || EASE.io)(clamp((T - s.t) / (stop - s.t)));
  const pos = [...get(s.pos, u, T)], look = [...get(s.look, u, T)], f = typeof s.fov === 'function' ? s.fov(u, T) : Array.isArray(s.fov) ? mix(s.fov[0], s.fov[1], u) : s.fov ?? 45;
  const h = (s.hand ?? 0.25) * (calm ? 0.15 : 1), n = (a, b) => Math.sin(T * a + b) + 0.5 * Math.sin(T * a * 2.3 + b * 3); // a held camera breathes
  const wide = aspect < 1.6 ? Math.min(2, 1.6 / aspect) : 1;
  return { i, u, s, shot: { pos: [pos[0] + n(1.1, 1) * 0.02 * h, pos[1] + n(1.4, 5) * 0.02 * h, pos[2]], look: [look[0] + n(0.9, 2) * 0.03 * h * dist(pos, look) * 0.3, look[1] + n(1.2, 7) * 0.03 * h * dist(pos, look) * 0.3, look[2]],
    fov: Math.min(95, 2 * Math.atan(Math.tan(f * DEG / 2) * wide) / DEG), roll: (typeof s.roll === 'function' ? s.roll(u, T) : s.roll || 0) + n(0.7, 4) * 0.004 * h } };
}
/** Follow a point without its shakes: keep the result and pass it back in. */
export function trail(q, p, dt, rate = 5) { if (!q) return [...p]; const k = 1 - Math.exp(-dt * rate); for (let i = 0; i < 3; i++) q[i] += (p[i] - q[i]) * k; return q; }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** A light with a direction (the one flashlight that casts shadows), as a stand-in player. at, to: points. */
export function keyLight(at, to, lamp = 0.55) {
  const dx = to[0] - at[0], dy = to[1] - at[1], dz = to[2] - at[2], l = Math.hypot(dx, dy, dz) || 1, yaw = yawTo(dx, dz), pitch = Math.asin(dy / l), d = [dx / l, dy / l, dz / l];
  return { x: at[0] - Math.cos(yaw) * 0.22 - d[0] * 0.2, y: at[1] - 1.25 - d[1] * 0.2, z: at[2] + Math.sin(yaw) * 0.22 - d[2] * 0.2, yaw, pitch, torch: 1, lamp, st: 'cine' }; // lamp: softer than a real flashlight, or faces close to it burn out
}
