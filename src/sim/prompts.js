// What can this player do right now? Pure: UI draws the answer, and the host checks every request against the same answer.
import { doorPrompts } from './doors.js';
import { playerPrompts } from './players.js';
import { ANCHORS } from '../shared/anchors.js';
import { FEATURES } from './features/index.js';
import { FOES } from './foes/index.js';

const IDLE = new Set(['hat', 'star', 'paw', 'phone', 'duck', 'cushion', 'toilet']);
export function getPrompts(state, world, pid, { slack = 0 } = {}) {
  const p = state.players[pid]; if (!p || state.scene) return [];
  if (p.st === 'hidden') { const out = []; if (state.visit && !['warn', 'gone'].includes(state.visit.ph)) return out; out.push({ id: 'core:unhide', x: p.x, y: p.y + 1.2, z: p.z, label: 'Come out', icon: 'hide', hold: 0, dist: 0, always: 1 }); for (const f of FEATURES) f.hidden?.({ state, world, anchors: ANCHORS, t: state.t }, pid, out); return out; }
  if (p.st !== 'ok') return [];
  const raw = []; doorPrompts(state, world, pid, raw); playerPrompts(state, world, pid, raw);
  const view = { state, world, anchors: ANCHORS, t: state.t, has: i => state.satchel.includes(i), near: (id, a, r = 2.2) => { const q = state.players[id], b = typeof a === 'string' ? ANCHORS[a] : a; return Math.hypot(q.x - b.x, q.z - b.z) <= r && Math.abs(q.y - b.y) < 2; } };
  for (const f of [...FEATURES, ...FOES]) if (f.prompts) f.prompts(view, pid, raw);
  // with something after you, a hat or a dog only asks for you when you stand on top of it: the screen belongs to the monster
  const c = state.chase, h = state.foes?.hush, danger = !!state.boss || c?.ph === 'run' || c?.ph === 'dread' || (h?.mode === 'chase' && h.tgt === pid);
  const out = [];
  for (const q of raw) {
    if (danger && IDLE.has(q.icon) && !q.hold && Math.hypot(q.x - p.x, q.z - p.z) > 0.8 + slack) continue;
    const d = Math.hypot(q.x - p.x, q.z - p.z); if (!q.always && (d > (q.r || 2.2) + slack || Math.abs(q.y - 1.2 - p.y) > 2.2)) continue;
    const facing = -Math.sin(p.yaw) * (q.x - p.x) - Math.cos(p.yaw) * (q.z - p.z); out.push({ hold: 0, ...q, dist: d, rank: (q.pri || 0) * 2 - d + (facing > 0 ? 0.8 : 0) });
  }
  return out.sort((a, b) => b.rank - a.rank);
}
