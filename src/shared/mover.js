// How a player moves. Runs on each player's own phone, and in the test bots, so both feel the same rules.
import { BODY } from './world.js';
export const MOVE = { walk: 3.6, stroll: 3.1, brisk: 4.1, settle: [2.2, 1.4] /* seconds of walking before they break into a jog, and how long that takes */, sneak: 1.6, sprint: 5.6, carry: 3.0, jump: 6.0, sprintTime: 6, refill: 8, winded: 1.5, battery: 180, recharge: 60 };
const NOISE = { sneak: 0, walk: 5, sprint: 14, land: 10 };

const FELL = -9; // the cellar floor is at -5

export function createMover(char = 'milo') {
  let safe = null, prev = null, safeT = 0;
  const m = { x: 0, y: 0, z: 0, vy: 0, ground: true, yaw: 0, pitch: 0, stam: 1, batt: 1, torch: false, sneak: false, anim: 'idle', speed: 0, noise: 0, n: 0, winded: 0, stumble: 0, step: 0, far: 0, vx: 0, vz: 0 };
  const sprintTime = char === 'dex' ? 8 : MOVE.sprintTime, battery = char === 'milo' ? 252 : MOVE.battery, soft = char === 'ivy' ? 0.6 : 1;
  /** input: {mx, mz, yaw, pitch, sprint, sneak, jump, torch, brisk, calm}; brisk: nothing is hunting, so there is no sprint and you go a little faster; calm: no danger at all, so you walk, and on a long stretch you break into that easy jog; mx right, mz forward, both camera relative -1..1 */
  m.update = (input, dt, world, doorsOpen, { frozen = false, carrying = false, arena = false, slow = 1, tucked = false } = {}) => {
    m.yaw = input.yaw ?? m.yaw; m.pitch = input.pitch ?? m.pitch;
    if (tucked) { m.vx = m.vy = m.vz = m.speed = m.noise = 0; m.anim = 'idle'; m.jumped = false; m.landed = 0; m.sneak = false; m.stam = Math.min(1, m.stam + dt / MOVE.refill); return; } // hiding: look around, but stay inside the furniture instead of being pushed out of it
    let mx = frozen ? 0 : input.mx || 0, mz = frozen ? 0 : input.mz || 0; const mag = Math.min(1, Math.hypot(mx, mz));
    if (mag > 0) { const k = 1 / Math.hypot(mx, mz); mx *= k; mz *= k; }
    m.winded = Math.max(0, m.winded - dt); m.stumble = Math.max(0, m.stumble - dt);
    m.sneak = !carrying && mag > 0.08 && (input.sneak || mag < 0.5);
    const sprinting = !carrying && !m.sneak && input.sprint && mag > 0.5 && m.stam > 0 && !m.winded;
    if (sprinting) { m.stam = Math.max(0, m.stam - dt / sprintTime); if (m.stam === 0) m.winded = MOVE.winded; } else if (!m.winded) m.stam = Math.min(1, m.stam + dt / MOVE.refill);
    const easy = input.calm && !carrying && !m.sneak && !sprinting && mag > 0.08; m.far = easy && m.speed > 1.5 ? m.far + dt : 0; const u = Math.max(0, Math.min(1, (m.far - MOVE.settle[0]) / MOVE.settle[1])), long = u * u * (3 - 2 * u);
    let v = mag < 0.08 ? 0 : carrying ? char === 'dex' ? MOVE.walk : MOVE.carry : m.sneak ? MOVE.sneak : sprinting ? MOVE.sprint : easy ? MOVE.stroll + (MOVE.brisk - MOVE.stroll) * long : input.brisk ? MOVE.brisk : MOVE.walk;
    if (m.winded) v *= 0.8; if (m.stumble) v *= 0.25; v *= slow;
    const s = Math.sin(m.yaw), c = Math.cos(m.yaw), tx = (c * mx - s * mz) * v, tz = (-s * mx - c * mz) * v, k = 1 - Math.exp(-dt * (m.knocked > 0 ? 1.5 : m.ground ? 14 : 5)); m.knocked = Math.max(0, (m.knocked || 0) - dt);
    m.vx += (tx - m.vx) * k; m.vz += (tz - m.vz) * k;
    if (v === 0 && Math.hypot(m.vx, m.vz) < 0.05) m.vx = m.vz = 0;
    const jumped = !frozen && !carrying && input.jump && m.ground && !m.stumble; if (jumped) { m.vy = MOVE.jump; m.ground = false; }
    const ox = m.x, oz = m.z; m.hit = world.moveBody(m, m.vx * dt, m.vz * dt, dt, doorsOpen);
    if (m.ground) { if ((safeT += dt) > 0.5) { safeT = 0; prev = safe; safe = { x: m.x, y: m.y, z: m.z }; } } else if (m.y < FELL && (prev || safe)) { m.teleport(prev || safe); m.knocked = 0; prev = safe = null; } // through the floor: nobody should be able to, but if somebody is, they are put back where they last stood
    m.speed = Math.hypot(m.x - ox, m.z - oz) / Math.max(dt, 1e-4); m.jumped = jumped;
    if (m.speed > 0.4) m.face = Math.atan2(-(m.x - ox), -(m.z - oz));
    m.anim = m.knocked > 0 ? 'thrown' : !m.ground ? (m.vy > 0 ? 'jump' : 'fall') : m.stumble ? 'stumble' : m.speed < 0.3 ? 'idle' : m.sneak ? 'sneak' : m.speed > 4.4 ? 'run' : 'walk';
    m.noise = (m.landed > 3 ? NOISE.land : m.speed < 0.3 ? 0 : m.sneak ? NOISE.sneak : m.speed > 4.4 ? NOISE.sprint : NOISE.walk) * soft;
    if (m.ground && m.speed > 0.3) { m.step += m.speed * dt; }
    if (input.torch !== undefined) m.torch = !!input.torch;
    m.batt = m.torch && !arena ? Math.max(0.15, m.batt - dt / battery) : Math.min(1, m.batt + (m.torch ? 0 : dt / MOVE.recharge));
  };
  /** A shove from a boss: {vx,vy,vz,stun}. */
  m.knock = e => { m.vx = +e.vx || 0; m.vz = +e.vz || 0; m.vy = +e.vy || 3; m.ground = false; m.knocked = m.stumble = Math.min(3, +e.stun || 0.8); };
  m.teleport = e => { m.x = e.x; m.y = e.y; m.z = e.z; if (e.yaw !== undefined) m.yaw = m.face = e.yaw; m.vy = m.vx = m.vz = 0; m.ground = true; if (e.n !== undefined) m.n = e.n; };
  const r2 = v => Math.round(v * 100) / 100;
  m.pose = () => ({ x: r2(m.x), y: r2(m.y), z: r2(m.z), yaw: r2(m.yaw), face: r2(m.face ?? m.yaw), pitch: r2(m.pitch), anim: m.anim, torch: m.torch ? 1 : 0, sneak: m.sneak ? 1 : 0, noise: r2(m.noise), stam: r2(m.stam), batt: r2(m.batt), n: m.n });
  return m;
}
export { BODY };
