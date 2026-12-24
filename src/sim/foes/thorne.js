// THORNE THE GARDENER and his haunted hedges. He reads footprints in the snow: they fade in 40 s, walking in a friend's prints
// leaves none, and crossing your own trail confuses him. Lit lanterns slow him and calm the hedge.
import { pulled } from './pull.js';
import { THORNE as T, BRIAR } from '../../shared/foes.js';
import { EARS } from '../../shared/hearing.js';
import { MAZE } from '../../shared/mapdata.js';
import { tearLoose, caseOf, released, release, list, upright, near, dist, clamp, clear, spawn, drop, dropAll, setMode, go, tryReach, trail, caught, blow, by, yawTo, turn, suspect, sees, gagged, later, canCatch, size, stepTo, wrap, knows, learn, teach, meet } from './util.js';

const STEPS = ['a4_lamps', 'a4_sundial', 'a4_chase'], out = p => p.z < -34 && p.y < 3, LAMPS = ['mz_lamp_1', 'mz_lamp_2', 'mz_lamp_3', 'mz_lamp_4'];
const THORNE_READ = 2.5; // how fast he reads, bent over
const isLit = (api, i) => { const l = api.state.puz.lamps?.lit; return !!l && !!l[i]; };
const lampNear = (api, o, r = T.lampR) => LAMPS.some((id, i) => isLit(api, i) && dist(api.anchors[id], o) < r);

export default {
  id: 'thorne',
  step(api, dt) {
    const s = api.state, st = s.step; let f = s.foes.thorne;
    if (!STEPS.includes(st)) { if (f && f.mode === 'rest' && /^a4_/.test(st || '')) return; if (f) { drop(s, 'thorne'); dropAll(s, 'beast_'); dropAll(s, 'briar_'); drop(s, 'shears'); s.tracks = []; for (const p of list(s)) p.snag = 0; } if (s.chase?.id === 'c5') s.chase = null; if (s.boss?.id === 'thorne') s.boss = null; return; }
    if (s.flags.thorne_rest) return;
    if (!f) { f = spawn(s, 'thorne', 'thorne', api.anchors.mz_thorne, 'track', { sniff: 0, _wait: 6 + Math.min(9, 4 * (s.flags.maze_soft || 0)) }); [1, 2].forEach(i => spawn(s, 'beast_' + i, 'beast', api.anchors['mz_beast_' + i], 'still', { variant: i - 1, pose: 0 })); }
    if (s.flags.thorne_calm) { // he stands at the sundial, still looking, until somebody tells him the truth
      if (s.boss?.id === 'thorne') { s.boss = null; s.chase = null; dropAll(s, 'briar_'); drop(s, 'shears'); f._see = null; f._rch = null; f._path = null; for (const p of list(s)) { p.snag = 0; if (p.st === 'asleep') api.wake(p.pid); } api.music('calm'); }
      const a = api.anchors.mz_sundial, q = { x: a.x + 1.5, y: 0, z: a.z + 1 }; if (!f._at) { if (dist(f, q) > 22) Object.assign(f, { x: a.x + 3.2, z: a.z + 1 }); const r = go(api, f, q, 1.9, dt); setMode(f, 'walk'); if (r === 'there' || r === 'stuck') f._at = 1; if (!caseOf(s, 'thorne')) f._at = 1; return; }
      if (!released(s, 'thorne', 1)) { setMode(f, 'listen'); const p = upright(s).filter(out).sort((x, y) => dist(x, f) - dist(y, f))[0]; if (p) turn(f, yawTo(f, p), 1.5, dt); return; }
      const k = caseOf(s, 'thorne'); if (k && f._rel > 14.5 || !k) setMode(f, 'rest'); else setMode(f, 'listen'); if (release(api, f, dt, k ? [[15, 'a4_thorne_rest_1', 'thorne'], [19.5, 'a4_thorne_rest_2', 'thorne']] : [[0, 'a4_thorne_rest_1', 'thorne'], [4.5, 'a4_thorne_rest_2', 'thorne']], k ? 22 : 0)) s.flags.thorne_rest = 1; return;
    }
    f._at = 0;
    // all four burning: the maze is safe for as long as the key lies on the sundial. He keeps away from that much light, and they can hear him at the far end.
    if (st === 'a4_sundial' && knows(s, 'thorne')) { if (s.boss?.id === 'thorne') { s.boss = null; dropAll(s, 'briar_'); for (const p of list(s)) p.snag = 0; f._see = null; f._rch = null; f._path = null; f.tgt = null; f._far = null; api.music('calm'); }
      this.away(api, f, api.anchors.mz_sundial, dt); return; }
    if (s.boss?.id !== 'thorne') s.boss = { id: 'thorne', ph: 1, t: 0, prog: 0, goal: 4, lamps: [0, 0, 0, 0] };
    const B = s.boss, ps = upright(s).filter(out), hot = st === 'a4_chase'; B.t += dt; B.lamps = [0, 1, 2, 3].map(i => +isLit(api, i)); B.prog = B.lamps.reduce((a, b) => a + b, 0); B.ph = hot ? 2 : 1;
    if (!knows(s, 'thorne')) { if (hot) learn(s, 'thorne'); else { this.prints(api, ps); this.lesson(api, f, ps, dt); return; } }
    if (B.won) { const a = api.anchors.mz_sundial, d = dist(f, a); if (d > 5.5 && d < 60 && !B.pull && B.t < (B.wonT ??= B.t) + 6) { go(api, f, a, d > 16 ? 9 : 3.4, dt); setMode(f, 'walk'); return; } setMode(f, 'puzzled'); if (ps[0]) turn(f, yawTo(f, a), 2, dt); if (pulled(api, f, dt)) s.flags.thorne_calm = 1; return; } // he has walked into the light, and it shows what he is hanging from
    this.prints(api, ps); this.briars(api, ps, dt); this.beasts(api, f, ps, dt); if (s.boss !== B) return; this.trim(api, f, ps, dt); trail(f, api.t);
    if (hot) {
      if (!s.chase) { s.chase = { id: 'c5', ph: 'dread', t: 0, leg: 0, gap: 20, heat: 0.4, prog: 0 }; B.t = 0; api.say('c5_thorne_start', { who: 'thorne', now: 1 }); api.music('chase'); f._wait = s.flags.c5_soft ? 6 : by(s, T.head); f._see = null; setMode(f, 'listen'); f._rch = null;
        // taken once already: he is found by a lamp that burns, as far as can be from the ones still dark. He is never between you and the last flame.
        if (s.flags.c5_soft) { const on = LAMPS.filter((_, i) => isLit(api, i)), off = LAMPS.filter((_, i) => !isLit(api, i)), A = api.anchors, d = q => Math.min(...off.map(o => dist(A[o], A[q]))), q = off.length && on.sort((a, b) => d(b) - d(a))[0]; if (q && ps.every(p => dist(p, A[q]) > 14)) { f.x = A[q].x; f.y = A[q].y; f.z = A[q].z; f._path = null; go(api, f, api.anchors.mz_thorne, 1.5, 0.6); } } }
      // a small party gets help: Wren has one flame going already, and lights another each time he has taken them twice. The last one is always theirs.
      const L = s.puz.lamps, few = size(s) <= 2 ? 1 + Math.floor((s.flags.c5_soft || 0) / (size(s) === 1 ? 1 : 1.4)) : size(s) === 3 ? Math.min(2, Math.ceil(s.flags.c5_soft || 0)) : 0, late = Math.floor(s.chase.t / by(s, T.help)); // and nobody runs in there for ever
      if (L && (s.flags.c5_wren || 0) < Math.max(few, late) && ps.length && s.chase.t > 1) { s.flags.c5_wren = (s.flags.c5_wren || 0) + 1; const dark = [0, 1, 2, 3].filter(i => !L.lit[i]).sort((a, b) => dist(api.anchors[LAMPS[b]], ps[0]) - dist(api.anchors[LAMPS[a]], ps[0])); if (dark.length > 1) { const i = dark[0], q = api.anchors[LAMPS[i]]; L.lit[i] = 1; L.prog[i] = 1; B.lamps[i] = 1; B.prog++; api.sfx('lantern', q.x, q.y + 1, q.z); } }
      const c = s.chase; c.t += dt; c.prog = B.prog / 4; if (B.prog > 0 && !c.said) { c.said = 1; api.say('c5_wren_lamp', { who: 'wren' }); }
      if (c.lit === undefined) c.lit = B.prog; if (B.prog > c.lit && B.prog < 4) { f._wait = by(s, T.dazzle) / ease(s); f._see = null; f._rch = null; setMode(f, 'puzzled'); api.sfx('thorne_dazzled', f.x, f.y + 2, f.z); api.emit({ t: 'fx', k: 'lens_burst', x: f.x, y: 2, z: f.z }); } c.lit = B.prog; // a flame blinds him for a while
      // all four burn, and now he comes for the last thing left in the dark: whoever is not standing in the middle. Everybody still up has to run for the sundial.
      if (B.prog >= 4 && c.t > 5) { const H = T.home, a = api.anchors.mz_sundial, in1 = ps.filter(p => dist(p, a) < H.r).length; if (c.home === undefined) { c.home = c.run = 0; f._wait = by(s, H.wait); f._see = null; f._rch = null; setMode(f, 'puzzled'); api.sfx('thorne_dazzled', f.x, f.y + 2, f.z); api.sfx('beam', a.x, 1.5, a.z); }
        c.run += dt; if (f._wait > 0 && f._wait < 1 && c.run < H.past && ps.some(p => dist(p, a) > Math.max(H.r, dist(f, a) - 1))) f._wait = 1; // never waiting for you in front of the way out: he stands there seeing nothing until you have got by him
        if (in1) c.home += dt; if (in1 && in1 === ps.length || c.home > H.late || c.run > H.max) { B.won = 1; s.chase = null; f._see = null; f._ball = null; f._rch = null; f._path = null; dropAll(s, 'briar_'); drop(s, 'shears'); for (const p of list(s)) p.snag = 0; api.sfx('thorne_dazzled', f.x, f.y + 2, f.z); return; } }
    }
    if (f.mode === 'grab') { if (f.modeT > 1.7) { f._wait = 3; setMode(f, 'puzzled'); } return; }
    // two flames burning: he draws off for a while. The breath in the middle of the maze.
    if (!hot && B.prog >= 2 && !s.flags.maze_breath) { s.flags.maze_breath = 1; f._brk = T.breath; f._far = null; f._see = null; f._rch = null; f._path = null; f.tgt = null; api.music('calm'); api.sfx('thorne_dazzled', f.x, 2, f.z); }
    if (f._brk > 0) { f._brk -= dt; B.rest = +(f._brk > 0); this.away(api, f, ps[0] || api.anchors.mz_sundial, dt); if (!B.rest) { f._path = null; api.music('tension'); } return; }
    if (gagged(api, f, dt, ['lampshade', 'bucket'])) { setMode(f, 'puzzled'); return; }
    if (f._wait > 0) { if (!hot || ps.length) f._wait -= dt; return; } if (hot) s.chase.ph = 'run'; // the head start counts from the maze gate
    if (!ps.length) { setMode(f, 'track'); go(api, f, api.anchors.mz_thorne, T.walk, dt); return; }
    const slow = (lampNear(api, f) ? T.lampSlow : 1) * ease(s, hot ? 'c5_soft' : 'maze_soft'), got = tryReach(api, f, ps, T.reach, hot ? T.reachT : T.mazeT, dt); if (got && tearLoose(api, f, got, 'thorne')) return; if (got) { const c5 = s.chase; const k5 = hot ? 'c5_soft' : 'maze_soft'; s.flags[k5] = (s.flags[k5] || 0) + 1 / Math.sqrt(size(s)); if (!hot) s.chase = null; caught(api, f, got, 'thorne'); return c5; }
    // he sees only a little way: his lantern is his face
    const eye = ps.filter(p => dist(p, f) < T.see * (p.sneak && !p.torch ? 0.6 : 1) && clear(api, f, p, 2, 1.1)).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (eye) { if (!f._see) { api.sfx('thorne_roar', f.x, f.y + 2, f.z); if (!hot) api.say('a4_thorne_track', { who: 'thorne' }); } f._see = { pid: eye.pid, t: 0, x: eye.x, y: eye.y, z: eye.z }; }
    if (f._see) { const v = f._see, p = s.players[v.pid]; v.t += dt; if (p && p.st === 'ok' && v.t < 1.2) { v.x = p.x; v.y = p.y; v.z = p.z; }
      if (v.t > T.lose || !p || p.st !== 'ok') { f._see = null; f._wait = hot ? 0.4 : 1.2; setMode(f, 'puzzled'); return; }
      f.tgt = v.pid; f.sniff = 0; if (hot) { s.chase.gap = dist(f, p); s.chase.heat = clamp(1.05 - s.chase.gap / 18, 0.45, 1); }
      if (dist(f, v) > 0.6) go(api, f, v, (hot ? by(s, T.c5)[1] : T.chase) * slow * (dist(f, v) < 2 ? 0.92 : 1), dt, { every: 0.25 }); setMode(f, f._rch ? 'lunge' : 'chase'); return; }
    if (hot) { // no print to read in the dark: he storms toward whoever is nearest, faster the further away he is
      const p = ps.reduce((a, q) => !a || dist(q, f) < dist(a, f) ? q : a, null), d = dist(p, f); f.tgt = p.pid; s.chase.gap = d; s.chase.heat = clamp(1.05 - d / 22, 0.4, 1); go(api, f, p, (d > 18 ? by(s, T.c5)[2] : by(s, T.c5)[0]) * slow, dt); setMode(f, 'chase'); return; }
    this.read(api, f, ps, slow, dt);
  },
  // The lesson. Small footprints come round the corner, past whoever is standing there, and stop. A minute behind them comes somebody very tall, bent double,
  // reading them one at a time. He goes by close enough to touch and does not look up. Where they stop, he stops. Then something rings a long way off.
  lesson(api, f, ps, dt) {
    const s = api.state, L = f._les ||= { ph: 0, t: 0 }; L.t += dt;
    if (L.ph === 0) {
      const p = s.stepT > 19 && !s.scene && ps.find(p => p.z < -38); f.vis = 0; // after the chapter card and the first two lines
      if (!p || meet(api, 'thorne')) return; const way = api.world.path(p, api.anchors.mz_sundial, s), P = [{ x: p.x, z: p.z }]; if (!way?.length) return learn(s, 'thorne'), void (f.vis = 1);
      let left = 15; for (const q of way) { const a = P[P.length - 1], d = dist(a, q); if (d < 0.05) continue; const k = Math.min(1, left / d); P.push({ x: a.x + (q.x - a.x) * k, z: a.z + (q.z - a.z) * k }); left -= d * k; if (left <= 0) break; }
      const gate = api.anchors.mz_in, b = dist(gate, p) || 1, back = Math.min(3.2, b); P.unshift({ x: p.x + (gate.x - p.x) / b * back, z: p.z + (gate.z - p.z) / b * back }); P.reverse();
      const T0 = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i], d = dist(a, c), n = Math.max(1, Math.round(d / 0.55)); for (let j = 0; j < n; j++) T0.push([a.x + (c.x - a.x) * j / n, a.z + (c.z - a.z) * j / n, Math.atan2(a.x - c.x, a.z - c.z)]); }
      for (const q of T0) { const dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz); if (d < 2.4) { const nx = Math.cos(q[2]), nz = -Math.sin(q[2]), k = 0.95 * (1 - (d / 2.4) ** 2); q[0] += nx * k; q[1] += nz * k; } } // round the player, not through them
      L.p = T0.map(q => [+q[0].toFixed(2), +q[1].toFixed(2), +q[2].toFixed(2)]); s.tracks = [...(s.tracks || []), ...L.p.map((q, i) => [q[0], q[1], +(api.t - 6 + i * 0.05).toFixed(2), 'old', q[2]])].sort((a, b) => a[2] - b[2]); L.i = 0; L.ph = 1; L.t = 0; Object.assign(f, { x: L.p[0][0], y: 0, z: L.p[0][1], yaw: L.p[0][2], _path: null }); return;
    }
    const at = L.p[L.i]; if (L.ph === 1) { if (L.t < 1.6) return; f.vis = 1; if (L.t - dt < 1.6) api.sfx('thorne_sniff', f.x, 0.5, f.z); f.sniff = 1; f.tgt = null; setMode(f, 'track'); let m = THORNE_READ * dt; while (m > 0 && L.i < L.p.length) { const q = { x: L.p[L.i][0], y: 0, z: L.p[L.i][1] }, r = stepTo(api, f, q, m, dt, { ghost: 1, turn: 4 }); m -= r.m; if (dist(q, f) < 0.05) { if (++L.i % 7 === 0) api.sfx('thorne_sniff', f.x, 0.5, f.z); } else break; } if (L.i >= L.p.length) { L.ph = 2; L.t = 0; f.sniff = 0; } return; }
    if (L.ph === 2) { setMode(f, L.t < 0.5 ? 'track' : 'puzzled'); if (L.t > 0.9) teach(api, 'new_tracks', 'pip'); if (L.t > 4.6) { L.ph = 3; L.t = 0; L.i = L.p.length - 1; api.sfx('lantern', L.p[0][0], 1, L.p[0][1]); api.sfx('hedge_rustle', L.p[0][0], 1, L.p[0][1]); } return; }
    if (L.ph === 3) { setMode(f, 'listen'); turn(f, wrap(L.p[Math.max(0, L.i - 1)][2] + Math.PI), 3, dt); if (L.t > 1.1) { L.ph = 4; L.t = 0; } return; }
    let m = 4.4 * dt; setMode(f, 'walk'); while (m > 0 && L.i >= 0) { const q = { x: L.p[L.i][0], y: 0, z: L.p[L.i][1] }; m -= stepTo(api, f, q, m, dt, { ghost: 1, turn: 6 }).m; if (dist(q, f) < 0.05) L.i--; else break; }
    if (L.i < 0 && (L.t > 9 || !ps.some(p => dist(p, f) < 30 && clear(api, p, f, 1.5, 2)))) { learn(s, 'thorne'); s.tracks = (s.tracks || []).filter(k => k[3] !== 'old'); const h = api.anchors.mz_thorne; Object.assign(f, { x: h.x, y: h.y, z: h.z, _les: null, _path: null, _wait: 4, vis: 1 }); setMode(f, 'track'); }
  },
  // follow the trail: nearest fresh print, then the next one by the same feet
  read(api, f, ps, slow, dt) {
    const s = api.state, tr = s.tracks || []; f._cc = Math.max(0, (f._cc || 0) - dt);
    if (f._conf > 0) { f._conf -= dt; setMode(f, 'puzzled'); return; }
    const { heard: n } = suspect(api, f, dt); if (n && dist(n, f) > EARS.thorne.from) f._go = { x: n.x, y: 0, z: n.z, t: api.t };
    if (!f._on) { let b = null; for (const k of tr) if (Math.hypot(k[0] - f.x, k[1] - f.z) < 3.2 && (!b || k[2] > b[2])) b = k; if (b) { f._on = { pid: b[3], t: b[2] }; api.sfx('thorne_sniff', f.x, 0.5, f.z); } }
    if (f._on) {
      const k = tr.find(q => q[3] === f._on.pid && q[2] > f._on.t + 0.01); f.sniff = 1;
      if (!k) { f._on = null; f.sniff = 0; f._pause = 1.5; setMode(f, 'listen'); return; }
      if (!f._cc && tr.some(q => q[3] === k[3] && Math.abs(q[2] - k[2]) > 5 && Math.hypot(q[0] - k[0], q[1] - k[1]) < 0.7)) { f._cc = T.confuseCd; f._conf = T.confuse; f._on = null; f.sniff = 0; api.say('a4_thorne_confused', { who: 'thorne' }); return; }
      f.tgt = k[3]; const r = go(api, f, { x: k[0], y: 0, z: k[1] }, T.track * slow, dt); setMode(f, 'track'); if (r === 'there' || r === 'stuck' || Math.hypot(k[0] - f.x, k[1] - f.z) < 0.5) f._on.t = k[2]; return;
    }
    if (f._pause > 0) { f._pause -= dt; setMode(f, 'listen'); return; }
    if (!f._go || api.t - f._go.t > 25) { const p = ps[Math.floor(api.rng() * ps.length)], i = clamp(Math.floor((p.x + 34) / 3) + Math.floor(api.rng() * 5) - 2, 0, 12), j = clamp(Math.floor((p.z + 73) / 3) + Math.floor(api.rng() * 5) - 2, 0, 12); f._go = { ...MAZE.cell(i, j), y: 0, t: api.t }; if (api.rng() < 0.35) api.say('a4_thorne_mutter', { who: 'thorne' }); }
    const r = go(api, f, f._go, T.walk * slow, dt); setMode(f, 'walk'); if (r === 'there' || r === 'stuck') { f._go = null; f._pause = 1 + api.rng() * 2; }
  },
  away(api, f, from, dt) { // to the far end of the maze from there, on foot
    f._far ||= Object.values(api.anchors).filter(a => /^mz_(thorne|lamp|beast)/.test(a.id)).sort((a, b) => dist(b, from) - dist(a, from))[0]; trail(f, api.t);
    if (f._far && go(api, f, f._far, 1.9, dt) === 'go') setMode(f, 'walk'); else { turn(f, yawTo(f, from), 1.5, dt); setMode(f, 'puzzled'); }
  },
  prints(api, ps) {
    const s = api.state, tr = s.tracks ||= []; while (tr.length && (api.t - tr[0][2] > T.life || tr.length > 260)) tr.shift(); const last = s.lastStep ||= {};
    for (const p of ps) { const l = last[p.pid]; if (l && Math.hypot(l[0] - p.x, l[1] - p.z) < T.stepLen) continue; const yaw = l ? Math.atan2(l[0] - p.x, l[1] - p.z) : p.yaw; last[p.pid] = [p.x, p.z]; if (p.y > 0.3 || tr.some(q => q[3] !== p.pid && Math.hypot(q[0] - p.x, q[1] - p.z) < 0.5)) continue; tr.push([+p.x.toFixed(2), +p.z.toFixed(2), +api.t.toFixed(2), p.pid, +yaw.toFixed(2)]); }
  },
  // hands of briar. One second of warning, then they snag. A snag holds you, never kills.
  briars(api, ps, dt) {
    const s = api.state, B = s.boss, ev = BRIAR.every[s.step];
    for (const p of list(s)) if (p.snag > 0) { p.snag -= dt / BRIAR.auto; if (p.snag <= 0 || p.st !== 'ok') this.free(api, p.pid); }
    B.bcd = (B.bcd ?? ev[0]) - dt;
    if (B.bcd <= 0 && ps.length) { B.bcd = (ev[0] + api.rng() * (ev[1] - ev[0])) / ease(s) ** 2 / (1 + 0.15 * (size(s) - 1)); const p = ps[Math.floor(api.rng() * ps.length)], v = B.pv?.[p.pid] || [0, 0], x = p.x + v[0] * BRIAR.tell, z = p.z + v[1] * BRIAR.tell, h = hedgeNear(x, z);
      if (h && h.d < 1.5 && !lampNear(api, { x, z }, 5) && !(p.snag > 0)) { B.bn = ((B.bn || 0) + 1) % 6; spawn(s, 'briar_' + B.bn, 'briar', { x: h.x, y: 0, z: h.z }, 'tell', { yaw: Math.atan2(h.x - x, h.z - z) }); api.sfx('hedge_rustle', h.x, 1, h.z); if (!s.chase) this.voices(api, ps, p); } }
    B.pv = {}; const was = B.pp || {}; B.pp = {}; for (const p of ps) { B.pp[p.pid] = [p.x, p.z, ...(was[p.pid] ? [0.8 * (was[p.pid][2] || 0) + 0.2 * (p.x - was[p.pid][0]) / dt, 0.8 * (was[p.pid][3] || 0) + 0.2 * (p.z - was[p.pid][1]) / dt] : [0, 0])]; B.pv[p.pid] = [B.pp[p.pid][2], B.pp[p.pid][3]]; }
    for (const [id, h] of Object.entries(s.foes)) if (h.kind === 'briar') {
      if (h.mode === 'tell' && h.modeT > BRIAR.tell) { setMode(h, 'grab'); api.sfx('briar_snap', h.x, 1, h.z); const tx = h.x - Math.sin(h.yaw) * 0.7, tz = h.z - Math.cos(h.yaw) * 0.7, p = ps.find(q => Math.hypot(q.x - tx, q.z - tz) < BRIAR.reach && !(q.snag > 0) && canCatch(api, q)); if (p) { p.snag = 1; p.hold = null; h.tgt = p.pid; api.emit({ t: 'scare', k: 'snag', to: p.pid, x: h.x, y: 0.4, z: h.z }); api.stat(p.pid, 'snags'); if (!B.snagged) { B.snagged = 1; api.say('a4_snag', { who: p.pid }); } } }
      else if (h.mode === 'grab' && h.modeT > 0.3) setMode(h, h.tgt && s.players[h.tgt]?.snag > 0 ? 'hold' : 'retract');
      else if (h.mode === 'hold' && !(s.players[h.tgt]?.snag > 0)) setMode(h, 'retract');
      else if (h.mode === 'retract' && h.modeT > 0.7) delete s.foes[id]; }
  },
  // the hedge talks. Once, to one player only, it uses Wren's voice.
  voices(api, ps, p) { const s = api.state, B = s.boss; if (!s.flags.hedge_mimic && B.t > 50 && s.npcs.wren) { s.flags.hedge_mimic = 1; api.say('a4_hedge_mimic', { to: p.pid }); later(api, 3.5, 'a4_wren_mimic', 'wren'); } else if (api.rng() < 0.4) api.say('a4_hedge_whisper', { to: p.pid }); },
  free(api, pid) { const p = api.state.players[pid]; if (!p) return; p.snag = 0; api.emit({ t: 'scare', k: 'snag_free', to: pid, x: p.x, y: p.y, z: p.z }); api.sfx('briar_tear', p.x, p.y + 0.4, p.z); },
  // He corrects you. Stand still by a hedge too long and his shears slide out of it, slowly, and take something harmless. Snip.
  trim(api, f, ps, dt) {
    const s = api.state, B = s.boss, S = B.still ||= {}, h = s.foes.shears; B.tcd = (B.tcd ?? 20) - dt;
    if (h) { const p = s.players[h.tgt]; if (h.mode === 'emerge') { if (h.modeT < T.trim.tell) return; setMode(h, 'snip'); api.sfx('shears_snip', h.x, 1.5, h.z); if (p && Math.hypot(p.x - h.x, p.z - h.z) < 1.7) { p.trims = (p.trims || 0) + 1; api.emit({ t: 'scare', k: 'snip', to: p.pid, n: p.trims, x: h.x, y: 1.5, z: h.z }); api.say('case_thorne_snip', { who: 'thorne' }); later(api, 2.5, 'case_thorne_snipped', p.pid); } } else if (h.mode === 'snip' ? h.modeT > 0.7 : h.modeT > 0.8) { if (h.mode === 'snip') setMode(h, 'retract'); else drop(s, 'shears'); } return; }
    for (const p of ps) { const q = S[p.pid] ||= { x: p.x, z: p.z, t: 0 }; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.6 || p.snag > 0) { q.x = p.x; q.z = p.z; q.t = 0; continue; } q.t += dt; if (q.t < T.trim.still || B.tcd > 0 || s.chase || dist(f, p) < 9) continue; const e = hedgeNear(p.x, p.z); if (!e || e.d > 2) continue;
      q.t = 0; B.tcd = T.trim.every; spawn(s, 'shears', 'shears', { x: e.x, y: 0, z: e.z }, 'emerge', { yaw: yawTo(e, p), tgt: p.pid }); api.sfx('hedge_rustle', e.x, 1.4, e.z); return; }
    // four small shapes at the centre. Each time somebody passes, they look a little more like your party
    const a = api.anchors.mz_sundial, n = ps.some(p => dist(p, a) < 6); if (n && !B.nearC && (B.topT ?? -99) < api.t - 20) { s.flags.topiary = Math.min(3, (s.flags.topiary || 0) + 1); B.topT = api.t; if (s.flags.topiary === 2) api.say('case_thorne_topiary', { who: ps[0].pid }); } B.nearC = n;
  },
  // topiary: ornamental until he is near and nobody is looking. They bowl you over; they do not catch.
  beasts(api, f, ps, dt) {
    const s = api.state; for (const [id, b] of Object.entries(s.foes)) if (b.kind === 'beast') {
      const p = ps.reduce((a, q) => !a || dist(q, b) < dist(a, b) ? q : a, null), on = p && dist(f, b) < T.beastR && dist(p, b) < 14 && !lampNear(api, b, 4), seen = ps.some(q => sees(api, q, b, 0.6, 18));
      if (b.mode === 'pounce') { if (b.modeT > 0.9) { setMode(b, 'still'); b._cd = 12; } continue; } b._cd = Math.max(0, (b._cd || 0) - dt);
      if (!on || seen || b._cd) { if (b.mode !== 'still') { setMode(b, 'still'); b.pose = (b.pose + 1) % 3; api.sfx('hedge_rustle', b.x, 1, b.z); } continue; }
      if (dist(p, b) < 1.2) { setMode(b, 'pounce'); b.yaw = yawTo(b, p); blow(api, p, b, 'thorne', 5); api.emit({ t: 'scare', k: 'beast_turn', to: p.pid, x: b.x, y: 0, z: b.z }); continue; } go(api, b, p, T.beast, dt); setMode(b, 'creep'); }
  },
  prompts(api, pid, o) {
    const s = api.state, me = s.players[pid]; if (!s.boss || s.boss.id !== 'thorne') return; if (me.snag > 0) { o.length = 0; o.push({ id: 'thorne:tear', x: me.x, y: me.y + 0.9, z: me.z, label: 'Tear free!', icon: 'mash', hold: 0, always: 1, pri: 9 }); return; }
    for (const [id, p] of Object.entries(s.players)) if (id !== pid && p.snag > 0 && dist(p, me) < 2.4) o.push({ id: 'thorne:pull:' + id, x: p.x, y: p.y + 1, z: p.z, label: 'Pull them free', icon: 'pull', hold: 0.7, pri: 3 });
  },
  use(api, pid, id) { const s = api.state; if (id === 'thorne:tear') { const p = s.players[pid]; p.snag -= 1 / BRIAR.mash; if (p.snag <= 0.001) this.free(api, pid); } else if (id.startsWith('thorne:pull:')) { this.free(api, id.slice(12)); api.stat(pid, 'pulls'); api.say('a4_snag_free', { who: pid }); } },
  event(api, ev) { const s = api.state; if (ev.t === 'wipe' && s.foes.thorne && !s.flags.thorne_rest) { drop(s, 'thorne'); dropAll(s, 'beast_'); dropAll(s, 'briar_'); s.tracks = []; for (const p of list(s)) p.snag = 0; if (s.chase?.id === 'c5') s.chase = null; if (s.boss?.id === 'thorne') s.boss = null; } },
};
// each time he takes somebody in the last run he tires a little, so nobody is stuck here for the night
function ease(s, k5 = 'c5_soft') { const [k, min] = size(s) === 1 ? T.easeSolo : [T.ease, T.easeMin]; return Math.max(min, k ** (s.flags[k5] || 0)); } // alone, faster and further
function hedgeNear(x, z) { let b = null; for (const [x0, z0, x1, z1] of MAZE.hedges) { const cx = clamp(x, x0, x1), cz = clamp(z, z0, z1), d = Math.hypot(x - cx, z - cz); if (d > 0.36 && (!b || d < b.d)) { const k = 0.35 / d; b = { d, x: cx + (x - cx) * k, z: cz + (z - cz) * k }; } } return b; }
