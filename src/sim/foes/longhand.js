// THE LONG HAND (docs/FOES.md). Hiding is not a place to live. Stay in one hiding place long after she has gone, and fingers start drumming
// under the floor. Then a white glove comes up through the boards on a sleeve with no end to it, and feels about for the door you are behind.
// Rule: get out while it drums. It cannot see. It finds the closet empty, knocks three times, waits for an answer, and goes. Still inside when it has
// felt its way round the door: it takes you. Out, but running about beside it: it feels that through the floor. A friend can stamp near it and buy you time.
// The first time it only throws you out (flags.lesson_longhand). state.hand = {ph: drum|up|gone, t, hide, pid} is there while it is about.
import { LONGHAND as L } from '../../shared/foes.js'; import { ANCHORS } from '../../shared/anchors.js';
import { awake, upright, list, dist, near, by, spawn, drop, setMode, blow, caught, knows, learn, teach, canCatch, yawTo, relief } from './util.js';
import { roams } from './hush.js'; import { freed } from '../../shared/wings.js';
const act = s => +(/^a(\d)/.exec(s.step || '')?.[1] ?? -1);
const hunted = s => Object.values(s.foes).some(f => f.vis && !f.soft && f.kind !== 'longarm' && awake(s).some(p => p.st === 'hidden' && near(f, p, L.clear)));
const R3 = v => +v.toFixed(3);

/** where it comes up: in front of the door, a little to one side, on clear floor */
function hole(api, a) {
  const r = a.ry * Math.PI / 180; for (const d of [1.65, 1.45, 1.85, 1.25, 1.05]) for (const k of [0.3, -0.3, 0]) { const x = a.x - Math.sin(r) * d + Math.cos(r) * k, z = a.z - Math.cos(r) * d - Math.sin(r) * k;
    if (!api.world.solids.some(q => q.y1 > a.y + 0.15 && q.y0 < a.y + 1.5 && x > q.x0 - 0.12 && x < q.x1 + 0.12 && z > q.z0 - 0.12 && z < q.z1 + 0.12) && Math.abs(api.world.groundAt(x, a.y + 0.6, z) - a.y) < 0.1) return { x: R3(x), y: a.y, z: R3(z) }; }
  return null;
}
function out(api, p) { const s = api.state, b = p.back; api.setSt(p.pid, 'ok'); if (b) api.tp(p.pid, b[0], b[1], b[2], p.yaw); return p; }

export default {
  id: 'longhand',
  step(api, dt) {
    const s = api.state, a = act(s), M = s.hand, B = s.hand_b ||= { cd: 0, in: {} };
    for (const p of list(s)) { const q = B.in[p.pid]; if (p.st !== 'hidden' || !p.hide) delete B.in[p.pid]; else if (!q || q.id !== p.hide) B.in[p.pid] = { id: p.hide, t: 0 }; }
    if (s.scene || s.boss || s.arm || s.chase || s.visit || !roams(s)) { if (M) this.end(api, 0); return; }
    if (!M) {
      B.cd -= dt; if (a < 3 || a > 5 || s.guests || relief(s) || hunted(s)) return; const h = s.foes.hush;
      for (const p of list(s)) { const q = B.in[p.pid], A = ANCHORS[p.hide]; if (!q) continue; q.t += dt; if (q.t < by(s, L.wait) || B.cd > 0 || !A || A.small || freed(s, api.world.roomAt(A.x, A.y + 0.3, A.z))) continue; /* nobody comes for you in a room you have won back */ const at = hole(api, A); if (!at) { q.t = -60; continue; }
        if (h && !h.vis) h._rest = Math.max(h._rest || 0, 14); s.hand = { ph: 'drum', t: 0, hide: p.hide, pid: p.pid, at, n: 0, more: 0 }; B.n = (B.n || 0) + 1; if (teach(api, 'teach_longhand', 'wren', 0.2)) s.hand.hold = 1; return; }
      return;
    }
    M.t += dt; const h = s.foes.hush, A = ANCHORS[M.hide], T = list(s).find(p => p.st === 'hidden' && p.hide === M.hide), f = s.foes.longhand; if (h && !h.vis && M.ph !== 'gone') h._rest = Math.max(h._rest || 0, 6);
    if (M.hold) { if (M.t > 0.8 && api.quiet() || M.t > 12) { M.hold = 0; M.t = 0; } return; } // the warning first, then the thing it warns about
    if (M.ph === 'drum') { // little, ring, middle, first. Again. Again. Nearer
      if (M.t > M.n * 0.95) { api.sfx('hand_drum', M.at.x, M.at.y, M.at.z, { gain: 0.6 + 0.13 * M.n }); M.n++; }
      if (M.t > L.drum) { if (!T && !awake(s).some(p => near(p, M.at, 16))) return this.end(api, L.cd * 0.5); M.ph = 'up'; M.t = 0; const g = spawn(s, 'longhand', 'longarm', M.at, 'rise', { variant: a >= 5 ? 2 : B.n > 1 ? 1 : 0 }); g.yaw = R3(yawTo(M.at, A)); g.reach = R3(Math.max(0.4, dist(M.at, A) - (A.peep || 0.3) - 0.42)); g._first = knows(s, 'longhand') ? 0 : 1; api.sfx('board_snap', g.x, g.y, g.z); api.sfx('scare_hand_creep', g.x, g.y + 0.5, g.z); }
      return;
    }
    if (!f) return this.end(api, L.cd);
    if (f.mode === 'rise') { if (f.modeT > 2.4) { setMode(f, 'feel'); f._left = T ? L.feel : L.feel * 0.55; f._pat = 0; } return; }
    if (f.mode === 'feel') {
      if ((f._pat -= dt) <= 0) { f._pat = 0.95; api.sfx('scare_pat', A.x, A.y + 1.1, A.z); } f._left -= dt;
      const loud = api.noises.find(n => n.pid && n.pid !== T?.pid && n.r >= 7 && near({ x: n.x, y: n.y, z: n.z }, f, 7) && dist(n, f) > L.near); if (loud && M.more < 2 && !(f._ear > 0)) { M.more++; f._ear = 2.5; f._left += 2.2; api.sfx('cloth', f.x, f.y + 1, f.z); } f._ear = Math.max(0, (f._ear || 0) - dt); // somebody is stamping over there. It turns, and listens with its fingertips
      if (this.feet(api, f, M)) return;
      if (f._left > 0) return; if (!T) { setMode(f, 'knock'); f._k = 0; return; }
      if (!canCatch(api, T)) { f._left = 0.5; return; } M.hit = 1; api.sfx('door_open', A.x, A.y + 1, A.z);
      if (!knows(s, 'longhand')) { out(api, T); f.tgt = T.pid; setMode(f, 'snatch'); blow(api, T, { x: A.x, y: A.y, z: A.z }, 'longhand', 6.5, 2); learn(s, 'longhand'); return; }
      caught(api, f, T, 'longhand'); setMode(f, 'snatch'); if (h && !h.vis && h._roam) { h._rest = 1.2; h._at = null; h._lure = { x: f.x, y: f.y, z: f.z }; } return; // and somebody comes to take you off it. You will not know that until much later
    }
    if (f.mode === 'snatch') { if (f.modeT > 1.3) { f.tgt = null; setMode(f, 'retract'); api.sfx('scare_hand_gone', f.x, f.y, f.z); } return; }
    if (f.mode === 'knock') { // three. The other knocker in this house does two
      if (f._k < 3 && f.modeT > 0.24 + f._k * 0.45) { f._k++; api.sfx('hand_knock', A.x, A.y + 1.3, A.z); }
      if (f.modeT < 1.5 && this.feet(api, f, M)) return; if (f.modeT > L.knock + 1.2) { setMode(f, 'retract'); api.sfx('scare_hand_gone', f.x, f.y, f.z); if (!M.hit && upright(s).some(p => near(p, f, 9))) teach(api, 'hand_joke', null, 1.6); } return;
    }
    if (f.mode === 'retract' && f.modeT > 1.7) { learn(s, 'longhand'); this.end(api, L.cd); }
  },
  /** it cannot see you, but it can feel you run */
  feet(api, f, M) {
    const s = api.state; for (const p of upright(s)) { const q = (f._was ||= {})[p.pid], v = q ? Math.hypot(p.x - q[0], p.z - q[1]) / 0.05 : 0; f._was[p.pid] = [p.x, p.z]; const g = (f._v ||= {})[p.pid] = (f._v[p.pid] || 0) * 0.8 + Math.min(v, 8) * 0.2; f._c = f._c || {}; const d = dist(p, f); if (!near(p, f, L.near)) { f._c[p.pid] = 0; continue; } // the first second and a half beside it are free: you have only just fallen out of there
      f._c[p.pid] = (f._c[p.pid] || 0) + 0.05; if (f._c[p.pid] < 1.5 || g < 2.4 || p.sneak || d > L.near || !canCatch(api, p)) continue; f.tgt = p.pid; setMode(f, 'snatch'); M.hit = 1; api.sfx('scare_hand_grip', p.x, p.y + 0.3, p.z); blow(api, p, f, 'longhand', 6, f._first ? 2 : 1); return true; }
    return false;
  },
  end(api, cd) { const s = api.state; drop(s, 'longhand'); s.hand = null; s.hand_b.cd = cd; s.hand_b.in = {}; },
  event(api, ev) { if (ev.t === 'wipe' && api.state.hand) this.end(api, L.cd); },
};
