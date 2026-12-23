// THE TWELFTH (docs/FOES.md). At the end of the East Hall eleven figures stand under dust sheets. The first time they come up here in act 5 there is one
// more, down off the stage. It moves only while none of them is looking, a little nearer every time they look back, and it stops an arm's length behind
// somebody. Walk up to it, or turn round and find it there, and the sheet falls: there is nothing in it. Then small feet, running, behind you.
// Harmless, once a night. It gives way to everything else that hunts.
import { awake, upright, dist, spawn, drop, setMode, turn, yawTo, sees, go, clear } from './util.js';
import { SHEET as K } from '../../shared/foes.js';
import { roams } from './hush.js';
const hall = p => p.x > 7 && p.x < 11 && p.y > 4 && p.y < 8 && p.z > 0 && p.z < 16;
export default {
  id: 'sheet',
  step(api, dt) {
    const s = api.state, f = s.foes.sheet, W = api._sheet ||= { in: 0 }; if (s.flags.sheet_done && !f) return;
    const busy = s.scene || s.boss || s.chase || !roams(s) || s.foes.hush?.vis && dist(s.foes.hush, K.at) < 18, ps = upright(s).filter(hall), seen = o => awake(s).some(p => sees(api, p, o, K.view, 18));
    if (!f) { if (s.act !== 5 || busy || !ps.length) { W.in = 0; return; } W.in += dt; if (W.in > K.wait && !seen(K.at) && ps.every(p => dist(p, K.at) > 4)) { const q = spawn(s, 'sheet', 'sheet', { ...K.at, ry: 180 }, 'stand', { soft: 1 }); q._dark = 0; q._left = 0; } return; }
    if (f.mode === 'fall') { if (f.modeT > K.run && !f._ran) { f._ran = 1; const p = s.players[f.tgt] || ps[0]; if (p) { const a = p.yaw; for (const [i, k] of [[0, 2.2], [1, 3.6], [2, 5.2]]) (f._steps ||= []).push([i * 0.28, p.x + Math.sin(a) * k, p.y, p.z + Math.cos(a) * k]); } }
      while (f._steps?.length && f.modeT > K.run + f._steps[0][0]) { const [, x, y, z] = f._steps.shift(); api.sfx('tiny_creak', x, y, z); } if (f.modeT > 9 && !seen(f)) drop(s, 'sheet'); return; }
    if (busy) { if (!seen(f)) drop(s, 'sheet'); return; } // somebody worse is coming. It has gone back up
    const eye = seen(f), p = ps.reduce((a, q) => !a || dist(q, f) < dist(a, f) ? q : a, null); f._left = p ? 0 : f._left + dt; if (f._left > 25 && !eye) { drop(s, 'sheet'); W.in = 0; return; }
    if (p && (dist(p, f) < K.touch || eye && f._near && dist(p, f) < K.close + 1 && sees(api, p, f, 0.6, 5) && (f._stare = (f._stare || 0) + dt) > K.stare)) { f.tgt = p.pid; s.flags.sheet_done = 1; setMode(f, 'fall'); api.sfx('scare_cloth_pass', f.x, f.y + 1, f.z); api.sfx('gasp', p.x, p.y + 1.4, p.z); api.stat?.(p.pid, 'sheet', 1); return; }
    if (eye || !p) { f._dark = 0; return; } f._stare = 0; f._dark += dt; if (f._dark < K.blink) return;
    const d = dist(p, f); if (d <= K.close) { f._near = 1; turn(f, yawTo(f, p), 4, dt); return; } f._near = 0; const x = f.x, z = f.z; go(api, f, p, Math.min(K.speed, (d - K.close) * 3 + 0.2), dt); turn(f, yawTo(f, p), 6, dt); if (!hall(f)) { f.x = x; f.z = z; }
    if ((f._mv = (f._mv || 0) + Math.hypot(f.x - x, f.z - z)) > 1.3) { f._mv = 0; if (d < 7) api.sfx('cloth', f.x, f.y + 0.3, f.z); } // if you listen, you can hear it
  },
  event(api, ev) { if (ev.t === 'wipe') drop(api.state, 'sheet'); },
};
