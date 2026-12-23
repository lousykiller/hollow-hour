// Smooths remote entities: render them slightly in the past, between two real samples.
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, k) => a + (b - a) * k;

export function createInterp({ delay = 120, maxExtrapolate = 150, teleport = 4 } = {}) {
  const tracks = new Map();
  let offset = null; // local ms minus sim ms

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
    offset = offset === null || Math.abs(seen - offset) > 1000 ? seen : offset + (seen - offset) * 0.05;
    for (const group of ['players', 'foes', 'npcs']) {
      for (const [id, e] of Object.entries(state[group] ?? {})) push(group + ':' + id, state.t * 1000 + offset, e);
    }
  }

  /** Pose of entity `id` as of now - delay, or null. Ids from pushState are 'players:<pid>' etc. */
  function sample(id, now) {
    const q = tracks.get(id);
    if (!q?.length) return null;
    const at = now - delay;
    if (at <= q[0].time || q.length === 1) { const { time, ...p } = q[0]; return p; }
    let i = q.length - 1;
    while (i > 1 && q[i - 1].time > at) i--;
    const a = q[i - 1], b = q[i];
    const k = (Math.min(at, b.time + maxExtrapolate) - a.time) / (b.time - a.time);
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), yaw: wrap(a.yaw + wrap(b.yaw - a.yaw) * k) };
  }

  return { push, pushState, sample, drop: id => tracks.delete(id), clear() { tracks.clear(); offset = null; } };
}
