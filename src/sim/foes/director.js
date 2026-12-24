// THE QUIET HAND: small things that go wrong without a fright. No jump here, only the feeling that the house was busy while you were out.
// 1. state.shift[room] goes up when a room they know has been left alone; each game shows the next version once its player looks away.
// 2. Wren's lost phone writes to one player at a time (docs/STORY.md, "The texts"). Every text is a true, kind warning.
import { list, upright, dist, near, clear, roomOf, later, relief } from './util.js';
import { SCRIPT } from '../../shared/script.js';
const act = s => +(/^a(\d)/.exec(s.step || '')?.[1] ?? -1);
export const DIR = { away: 22, gap: 40, steps: 6, textFirst: 100, textGap: 210, texts: 4 };
export default {
  id: 'director',
  init(api) { api.state.shift = {}; api.state.quiet = { left: {}, cd: 45, tx: DIR.textFirst, sent: {}, got: {} }; },
  step(api, dt) {
    const s = api.state, a = act(s), Q = s.quiet ||= { left: {}, cd: 45, tx: DIR.textFirst, sent: {}, got: {} }, shift = s.shift ||= {}; if (a < 1 || a > 5 || s.scene) return;
    const ps = list(s).filter(p => p.st !== 'away'), now = {}; for (const p of ps) { const r = roomOf(api, p); if (r) now[r] = 1; }
    for (const r in now) Q.left[r] = 0; for (const r in Q.left) if (!now[r]) Q.left[r] += dt;
    if ((Q.cd -= dt) <= 0) { const c = Object.keys(Q.left).filter(r => Q.left[r] > DIR.away && (shift[r] || 0) < DIR.steps).sort((x, y) => (shift[x] || 0) - (shift[y] || 0) || Q.left[x] - Q.left[y]); if (c.length) { const r = c[0]; shift[r] = (shift[r] || 0) + 1; Q.left[r] = 0.01; Q.cd = DIR.gap; } else Q.cd = 6; }
    // the texts
    if (a < 3 || relief(s) || s.boss || s.arm || s.chase || Object.keys(Q.sent).length >= DIR.texts || !SCRIPT.tx_wren_1) return; if ((Q.tx -= dt) > 0) return; const w = s.npcs.wren; if (!s.flags.wren_found && !w) { Q.tx = 5; return; }
    const C = upright(s).filter(p => !Q.got[p.pid] || ps.length === 1), h = s.foes.hush;
    for (const p of C.sort((x, y) => (w ? dist(x, w) - dist(y, w) : 0))) { const id = this.pick(api, s, p, Q, h); if (!id) continue; Q.sent[id] = p.pid; Q.got[p.pid] = 1; Q.tx = DIR.textGap; api.emit({ t: 'text', id, to: p.pid, from: 'wren' }); api.sfx('phone_buzz', p.x, p.y + 1, p.z, { to: p.pid }); if (w && near(w, p, 6) && !Q.asked) { Q.asked = 1; later(api, 7, 'tx_wren_nophone', 'wren'); } return; }
    Q.tx = 4;
  },
  pick(api, s, p, Q, h) { // only what is true
    if (!Q.sent.tx_wren_2 && h?.vis && Math.abs(h.y - p.y) < 2 && dist(h, p) < 9) { const d = api.world.DOORS.find(d => !s.doors[d.id].open && d.kind !== 'arch' && near(p, d, 3.5) && dist(d, h) < dist(p, h) && !clear(api, p, h, 1.5, 1.8)); if (d) return 'tx_wren_2'; }
    if (!Q.sent.tx_wren_3 && s.catches.some(c => c.pid === p.pid && c.by === 'hush')) return 'tx_wren_3'; // she did
    if (!Q.sent.tx_wren_1) return 'tx_wren_1'; if (!Q.sent.tx_wren_4 && act(s) >= 5) return 'tx_wren_4'; return null;
  },
};
