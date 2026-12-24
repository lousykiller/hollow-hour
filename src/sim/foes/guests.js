// THE GUESTS (docs/FOES.md). Coats that were never fetched. A gramophone somewhere winds itself up, or somebody plays the piano, and the coats get
// up off the floor and dance. Couples turn on the spot. One has no partner. It wanders between you, looking, and whoever MOVES has said yes.
// Rule: stand still until the music stops. Being asked costs you a spin and a great deal of noise, and noise is what brings her.
// The first time nobody can be hurt by it (flags.lesson_guests). state.guests = {ph, t, room, m:{pid: 0..1.4}} is only there while they are up.
import { GUESTS as G } from '../../shared/foes.js';
import { upright, awake, dist, near, by, spawn, dropAll, setMode, turn, yawTo, knock, clamp, wrap, knows, learn, teach, clear, relief } from './util.js';
import { roams, cue } from './hush.js';
const act = s => +(/^a(\d)/.exec(s.step || '')?.[1] ?? -1);
const inside = (R, p, pad = 0) => Math.abs(p.y - R.y) < 1.6 && p.x > R.b[0] - pad && p.x < R.b[2] + pad && p.z > R.b[1] - pad && p.z < R.b[3] + pad;
const DONE = s => !!(s.flags.latch_rest || s.puz.case?.latch?.done); // he has said goodnight to everybody. The hooks are empty
const free = (w, x, y, z, r) => !w.solids.some(q => q.y1 > y + 0.15 && q.y0 < y + 1.8 && x > q.x0 - r && x < q.x1 + r && z > q.z0 - r && z < q.z1 + r);
const guests = s => Object.entries(s.foes).filter(([k]) => k.startsWith('guest_')).map(([, f]) => f);

function floor(api, R, r) { const out = []; for (let x = R.b[0] + r; x <= R.b[2] - r; x += 0.7) for (let z = R.b[1] + r; z <= R.b[3] - r; z += 0.7) if (free(api.world, x, R.y, z, r)) out.push({ x: +x.toFixed(2), y: R.y, z: +z.toFixed(2) }); return out; }
function begin(api, room) {
  const s = api.state, R = G.rooms[room], ps = awake(s), F = floor(api, R, 0.95), at = [], n = G.couples + G.max; if (F.length < 8) return false;
  const far = q => Math.min(...ps.map(p => dist(p, q)), 9), gap = q => Math.min(...at.map(p => dist(p, q)), 9); // not on top of anybody, and well apart
  for (let i = 0; i < n; i++) { const c = F.filter(q => far(q) > 1.8 && gap(q) > 2.3); if (!c.length) break; at.push(c[Math.floor(api.rng() * c.length)]); } if (at.length < 2) return false;
  let k = 0, look = Math.floor(api.rng() * 5); const one = (q, x) => { const f = spawn(s, 'guest_' + k++, 'coat', q, 'heap', { variant: look++ % 5, soft: 1, ...x }); f.yaw = api.rng() * 6.28; return f; };
  at.forEach((q, i) => { if (i === at.length - 1) one(q, { lone: 1 }); else { const a = api.rng() * 6.28; for (const d of [0, 1]) one({ x: q.x + Math.cos(a + d * Math.PI) * G.orbit, y: q.y, z: q.z + Math.sin(a + d * Math.PI) * G.orbit }, { _c: [q.x, q.z], _a: a + d * Math.PI, _w: i % 2 ? -1 : 1 }); } });
  s.guests = { ph: 'wind', t: 0, room, m: {} }; api.sfx('hold_music', (R.b[0] + R.b[2]) / 2, 1.5, (R.b[1] + R.b[3]) / 2); api.music('guests'); if (!knows(s, 'guests')) teach(api, 'teach_coats', 'voice', 1); return true;
}
function stop(api, clean) { const s = api.state; if (s.guests && s.flags.music === 'guests') api.music('calm'); s.guests = null; if (clean) dropAll(s, 'guest_'); }

export default {
  id: 'guests',
  step(api, dt) {
    const s = api.state, a = act(s), M = s.guests, B = s.guests_b ||= { cd: G.first * (0.7 + api.rng() * 0.8), was: {}, n: {} };
    if (!M) {
      for (const f of guests(s)) if (f.mode === 'heap' && f.modeT > G.fall && awake(s).every(p => dist(p, f) > 7 || !clear(api, p, f, 1.5, 0.2)) || f.modeT > 60) { dropAll(s, 'guest_'); break; }
      if (!roams(s) || a < 2 || a > 5 || DONE(s) || s.visit || s.hand || relief(s)) return; B.cd -= dt; const h = s.foes.hush; if (h?.vis || h && h._rest < 14 || guests(s).length) return;
      const piano = B.cd < G.after - 30 && api.noises.find(n => n.pid && n.r === 9 && inside(G.rooms.parlor, n, 1)); // they will dance to anything that is nearly a tune
      if (B.cd > 0 && !piano) return; const ps = upright(s); for (const room of piano ? ['parlor'] : ['foyer', 'library', 'parlor']) if (ps.some(p => inside(G.rooms[room], p)) && (piano || (B.n[room + a] || 0) < 1) && begin(api, room)) { B.n[room + a] = 1; B.cd = G.after; return; }
      B.cd = Math.max(B.cd, 2); return;
    }
    M.t += dt; const R = G.rooms[M.room], F = guests(s), ps = upright(s).filter(p => inside(R, p, 0.6)), h = s.foes.hush;
    if (s.scene || s.boss || s.arm || s.chase || !roams(s) && a !== 5) return stop(api, true);
    if (h && !h.vis) h._rest = Math.max(h._rest || 0, 4); // she lets them finish
    if (h?.vis && near(h, { x: (R.b[0] + R.b[2]) / 2, y: R.y, z: (R.b[1] + R.b[3]) / 2 }, 11) && M.ph !== 'fall') M.t = 1e3;
    // how much each of them is moving. Looking round costs nothing; a sneak costs a little
    for (const p of upright(s)) { const w = B.was[p.pid], v = w ? Math.hypot(p.x - w[0], p.z - w[1]) / dt : 0; B.was[p.pid] = [p.x, p.z]; const m = M.m[p.pid] || 0, sp = v > 12 ? 0 : v; B.v = B.v || {}; B.v[p.pid] = (B.v[p.pid] || 0) * 0.75 + sp * 0.25; const go = B.v[p.pid];
      M.m[p.pid] = +clamp(m + dt * (go > G.still && inside(R, p) ? Math.min(2, go / 2.6) / by(s, G.warm) * (M.ph === 'dance' ? 1 : 0) : -G.cool), -1.5, 1.4).toFixed(3); }
    if (M.ph === 'wind') { if (M.t > G.wind && (api.quiet() || M.t > G.wind + 9 || knows(s, 'guests'))) { M.ph = 'rise'; M.t = 0; for (const f of F) { setMode(f, 'rise'); } api.sfx('scare_cloth_pass', F[0].x, 1, F[0].z); } return; }
    if (M.ph === 'rise') { if (M.t > G.rise) { M.ph = 'dance'; M.t = 0; for (const f of F) setMode(f, 'waltz'); } return; }
    if (M.ph === 'dance') {
      M.gone = ps.length ? 0 : (M.gone || 0) + dt; if (M.t > by(s, G.dance) || M.gone > 5 || M.n >= 2 && F.some(f => f.mode === 'bow' && f.modeT > 1.2)) { M.ph = 'fall'; M.t = 0; api.music('silence'); api.sfx('waltz_stop', F[0].x, 1.2, F[0].z); for (const f of F) { setMode(f, 'fall'); f.tgt = null; } if (M.take) { if (h && !h.vis) { h._off = 99; cue(api, M.take, 5); } } else if (h && !h.vis) h._rest = Math.max(h._rest, 25); /* well behaved. The house leaves you alone a while */ if (!M.take) teach(api, 'coats_joke', null, 2.5); if (ps.length) learn(s, 'guests'); return; }
      for (const f of F) if (f._c) { f._a += f._w * G.spin * dt; f.x = f._c[0] + Math.cos(f._a) * G.orbit; f.z = f._c[1] + Math.sin(f._a) * G.orbit; f.yaw = yawTo(f, { x: f._c[0], z: f._c[1] }); for (const p of ps) if (dist(p, f) < 0.62 && !(M.bump > s.t)) { M.bump = s.t + 1.5; knock(api, p, { x: f._c[0], z: f._c[1] }, 5, 2.5, 0.3); api.sfx('cloth', f.x, 1.2, f.z); M.m[p.pid] = Math.max(M.m[p.pid] || 0, 0.6); } }
        else if (f.lone) this.lone(api, f, M, R, ps, dt);
      return;
    }
    if (M.t > 1.2) { for (const f of F) setMode(f, 'heap'); stop(api); }
  },
  lone(api, f, M, R, ps, dt) { // nobody has asked it to dance. It has all the time in the world
    const s = api.state, move = (to, v) => { const d = dist(f, to), m = Math.min(d, v * dt); if (d > 1e-3) { f.x += (to.x - f.x) / d * m; f.z += (to.z - f.z) / d * m; turn(f, yawTo(f, to), 5, dt); } return d - m; };
    const heat = p => M.m[p.pid] || 0, hot = ps.filter(p => heat(p) > 0.4).sort((x, y) => heat(y) - heat(x))[0], T = s.players[f.tgt];
    if (f.mode === 'take' || f.mode === 'bow') { if (f.modeT > (f.mode === 'take' ? 1.1 : 2.1)) { setMode(f, f.mode === 'take' ? 'bow' : 'waltz'); f.tgt = null; f._to = null; } return; }
    if (f.mode === 'ask') {
      if (!T || T.st !== 'ok' || !inside(R, T, 0.6) || heat(T) <= 0) { f.tgt = null; setMode(f, 'notice'); f._look = 1.4; return; } // you stopped in time. It is almost sure it saw something
      if (move(T, G.ask) < G.reach) { setMode(f, 'take'); M.m[T.pid] = -1.5; const first = !knows(s, 'guests'); api.emit({ t: 'scare', k: 'hit', to: T.pid, x: f.x, y: f.y + 1, z: f.z }); knock(api, T, { x: f.x + Math.cos(f.yaw) * 0.8, z: f.z - Math.sin(f.yaw) * 0.8 }, 6.5, 3, 1); api.sfx('scare_coats', T.x, 1.2, T.z); api.sfx('gasp', T.x, 1.4, T.z); M.n = (M.n || 0) + 1; if (!first) M.take = { x: T.x, y: T.y, z: T.z }; }
      return;
    }
    if (hot && heat(hot) >= 1) { f.tgt = hot.pid; setMode(f, 'ask'); api.sfx('swoosh', f.x, 1.2, f.z); return; }
    if (f.mode === 'notice') { const o = hot || T; if (o) turn(f, yawTo(f, o), 4, dt); f._look -= dt; if (f._look <= 0) { f._seen = f.tgt; f.tgt = null; f._to = null; setMode(f, 'waltz'); } return; }
    if (hot) { f.tgt = hot.pid; f._look = G.look * 0.6; setMode(f, 'notice'); api.sfx('cloth', f.x, 1.2, f.z); return; }
    // it goes from one to the next, comes much too close, leans in, and is disappointed
    if (!f._to || f._tt > 9) { const c = ps.filter(p => p.pid !== f._seen || ps.length < 2), p = c[Math.floor(api.rng() * c.length)], w = p && (ps.length > 1 || api.rng() < 0.6); f._tt = 0; f._to = w ? { p: p.pid } : (q => ({ x: q.x, z: q.z }))(floor(api, R, 0.6)[Math.floor(api.rng() * floor(api, R, 0.6).length)] || f); }
    f._tt += dt; const o = f._to.p ? s.players[f._to.p] : f._to; if (!o || f._to.p && !inside(R, o, 0.6)) { f._to = null; return; } const d = dist(f, o); if (d < (f._to.p ? 1.15 : 0.3)) { if (f._to.p) { f.tgt = f._to.p; f._look = G.look; setMode(f, 'notice'); api.sfx('breath', f.x, 1.5, f.z, { to: f._to.p }); } f._to = null; return; }
    move(o, G.wander); f.yaw = wrap(f.yaw + Math.sin(api.t * 1.8) * 0.9 * dt);
  },
  event(api, ev) { if (ev.t === 'wipe') stop(api, true); },
};
