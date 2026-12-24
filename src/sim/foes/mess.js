// WHAT A CRASH LEAVES ON THE FLOOR (Rama, 2026-12-24: "things can scatter from it, ice from the cooler, pots and pans"). Every time the cook runs into something its contents skid across
// the kitchen, and lie there. Tread on a piece, on tiptoe or not, and it rings, and he hears exactly whose foot it was. A piece that is kicked slides on, so the floor keeps changing.
// state.mess = [{ i: its number, k: 'ice' | 'pan' | 'pot' | 'dish', x, z, a: which way it points }]. Drawn by render/scares/mess.js. It stays until the cook is put to rest, and through a lost fight.
import { MESS } from '../../shared/foes.js';
import { upright, dist, clear } from './util.js';

const KINDS = { cold: ['ice', 'ice', 'ice'], stove: ['pan', 'pot', 'pan'], dresser: ['dish', 'dish', 'pot'] }, KEEP = ['ki_bell_1', 'ki_bell_2', 'ki_bell_3', 'ki_soup']; // never where somebody has to stand still
const R2 = v => Math.round(v * 100) / 100, floor = (api, x, z) => x > -18.6 && x < -9.9 && z > -19.6 && z < -8.9 && !KEEP.some(k => Math.hypot(api.anchors[k].x - x, api.anchors[k].z - z) < MESS.clear) && !!api.world.path({ x, y: 0, z }, api.anchors.ki_pat_1, api.state, {});
/** f has just run into `what`, on a line (f.dx, f.dz). Its pieces come back at him. */
export function scatter(api, what, f) {
  const s = api.state, L = s.mess ||= [], K = KINDS[what]; if (!K) return; const back = Math.atan2(-f.dx, -f.dz), from = { x: f.x, y: 0, z: f.z };
  for (let i = 0, n = 0; i < 40 && n < MESS.n; i++) { const a = back + (api.rng() - 0.5) * 2.6, d = 1 + api.rng() * MESS.far, x = R2(f.x + Math.sin(a) * d), z = R2(f.z + Math.cos(a) * d);
    if (!floor(api, x, z) || !clear(api, from, { x, y: 0, z }, 0.5, 0.3) || L.some(q => Math.hypot(q.x - x, q.z - z) < 0.75) || upright(s).some(p => Math.hypot(p.x - x, p.z - z) < 0.7)) continue; L.push({ i: s.messN = (s.messN || 0) + 1, k: K[n % K.length], x, z, a: R2(api.rng() * 6.28) }); n++; }
  while (L.length > MESS.max) L.shift(); // the oldest are kicked under the cupboards
}
/** Once a step, before the cook listens. */
export function treadOn(api) {
  const s = api.state; if (!s.mess?.length) return; const now = api.t;
  for (const p of upright(s)) { if (p.y > 0.5 || p.y < -0.5) continue; const x0 = p._mx ?? p.x, z0 = p._mz ?? p.z, dx = p.x - x0, dz = p.z - z0, l = Math.hypot(dx, dz); p._mx = p.x; p._mz = p.z; if (l < 0.01 || l > 1) continue;
    const q = s.mess.find(q => Math.hypot(q.x - p.x, q.z - p.z) < MESS.r); if (!q || now - (p._mt ?? -9) < 0.5) continue; p._mt = now;
    const ice = q.k === 'ice'; api.sfx(ice ? 'ice' : q.k === 'dish' ? 'plate' : 'pot_clang', q.x, 0.1, q.z); api.noise(q.x, 0, q.z, MESS.noise, p.pid); q.a = R2(q.a + 1 + api.rng() * 3);
    for (let i = 0; i < 6; i++) { const a = Math.atan2(dx, dz) + (api.rng() - 0.5) * (1 + i * 0.6), d = (ice ? 1.4 : 0.9) * (1 - i * 0.08), x = R2(q.x + Math.sin(a) * d), z = R2(q.z + Math.cos(a) * d); if (floor(api, x, z)) { q.x = x; q.z = z; break; } } }
}
