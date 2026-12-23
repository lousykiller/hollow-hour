// Smooths remote entities: render them slightly in the past, on a curve through the real samples.
// The delay fits the connection: as short as the last seconds allow, longer when packets come late, and it changes by
// bending time a little, never by a jump.
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, k) => a + (b - a) * k;
// Speed at a sample from the speeds on both sides. Next to a standstill it is zero, so nobody drifts past the spot where they stop.
const slope = (a, b, ta, tb, still) => still ? 0 : (a * tb + b * ta) / (ta + tb);
function curve(a, b, m0, m1, k, T) { const k2 = k * k, k3 = k2 * k; return a * (2 * k3 - 3 * k2 + 1) + b * (3 * k2 - 2 * k3) + (m0 * (k3 - 2 * k2 + k) + m1 * (k3 - k2)) * T; }

export function createInterp({ delay = 120, maxExtrapolate = 150, teleport = 4, minDelay = 100, maxDelay = 420 } = {}) {
  const tracks = new Map();
  let offset = null, heard = 0, need = delay, lag = delay, clock = null; // offset: local ms minus sim ms

  function push(id, time, e) {
    let q = tracks.get(id);
    if (!q) tracks.set(id, q = []);
    const last = q[q.length - 1];
    if (last && time <= last.time) return;
    // A big jump (respawn, stairs, scene) must not be drawn as a slide.
    if (last && Math.hypot(e.x - last.x, e.y - last.y, e.z - last.z) > teleport) q.length = 0;
    q.push({ time, x: e.x, y: e.y, z: e.z, yaw: e.yaw ?? 0 });
    while (q.length > 32) q.shift();
  }

  /** Feed a replicated state; sim time spaces the samples so network jitter does not show. */
  function pushState(state, now) {
    const seen = now - state.t * 1000;
    if (offset === null || Math.abs(seen - offset) > 1000) { offset = seen; heard = 0; }
    else {
      offset += (seen - offset) * (heard < 20 ? 0.1 : 0.03);
      // How far back we had to look to still have a sample ahead of us, a moment before this one came.
      if (heard) need = Math.max(now - heard, need - 0.3);
    }
    heard = state.t * 1000 + offset;
    for (const group of ['players', 'foes', 'npcs']) {
      for (const [id, e] of Object.entries(state[group] ?? {})) push(group + ':' + id, heard, e);
    }
  }
  function aim(now) {
    if (clock !== null && now > clock) { const d = Math.min(100, now - clock), want = Math.min(maxDelay, Math.max(minDelay, need + 30)); lag += Math.max(-0.02 * d, Math.min((want - lag > 80 ? 0.2 : 0.06) * d, want - lag)); }
    if (clock === null || now > clock) clock = now;
    return lag;
  }

  /** Pose of entity `id` as of now - delay, or null. Ids from pushState are 'players:<pid>' etc. */
  function sample(id, now) {
    const q = tracks.get(id);
    if (!q?.length) return null;
    const at = now - aim(now);
    if (at <= q[0].time || q.length === 1) { const { time, ...p } = q[0]; return p; }
    let i = q.length - 1;
    while (i > 1 && q[i - 1].time > at) i--;
    const a = q[i - 1], b = q[i], z = q[i - 2], c = q[i + 1], T = b.time - a.time;
    const k = (Math.min(at, b.time + maxExtrapolate) - a.time) / T;
    if (k > 1) return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), yaw: wrap(a.yaw + wrap(b.yaw - a.yaw) * k) };
    const far = (p, r) => Math.hypot(r.x - p.x, r.y - p.y, r.z - p.z), still = (p, q, r) => Math.min(far(p, q), far(q, r)) < 0.004, s0 = z && still(z, a, b), s1 = c && still(a, b, c);
    const out = {};
    for (const n of ['x', 'y', 'z', 'yaw']) {
      const step = (p, r) => n === 'yaw' ? wrap(r.yaw - p.yaw) : r[n] - p[n], s = step(a, b) / T;
      const m0 = z ? slope(step(z, a) / (a.time - z.time), s, a.time - z.time, T, s0 && n !== 'yaw') : s, m1 = c ? slope(s, step(b, c) / (c.time - b.time), T, c.time - b.time, s1 && n !== 'yaw') : s;
      out[n] = curve(a[n], a[n] + s * T, m0, m1, k, T);
    }
    out.yaw = wrap(out.yaw); return out;
  }

  return { push, pushState, sample, get delay() { return lag; }, drop: id => tracks.delete(id), clear() { tracks.clear(); offset = null; heard = 0; clock = null; } };
}
