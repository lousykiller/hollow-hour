// The Grand Clock: nine metres of it, stopped at 3:07 between the twin stairs. The camera boxes are in mansion.js grandClock().
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { TRY, strain, reach } from '../../../shared/clocktry.js';
import { TAU, GILT, mul, arc, twist, bend } from './entry_kit.js';
import { DIAL_Y, MOON_Y, DK, HI, INLAY, aged, smoked, discZ, pictures, head, waist, lintel, pointer, shadowOf, rod, dome } from './entry_clock_case.js';

const G2 = [1.0, 0.84, 0.56];
function grandclock(P) {
  const { B } = P, T = pictures(P, WORLD_TEXT.entry.motto), back = P.d / 2, box = (mat, x0, x1, y0, y1, d0, d1, color) => B.box(mat, Math.min(x0, x1), y0, -d1, Math.max(x0, x1), y1, -d0, { color, cell: 0.9, skip: 'Z' });
  const bar = (x0, x1, y0, y1, d, k = HI, mat = 'panel', r = 0.02) => B.bevel(mat, Math.min(x0, x1), y0, -d, Math.max(x0, x1), y1, 0, r, { color: k, skip: 'Z' });
  B.at({ z: back }, () => {
    // ---- the two pedestals either side of the workshop door
    for (const s of [-1, 1]) {
      bar(s * 1.03, s * 1.83, 0, 0.17, 0.66, DK, 'panel', 0.03); box('panel', s * 1.07, s * 1.77, 0.17, 0.72, 0, 0.56, HI); bar(s * 1.03, s * 1.82, 0.72, 0.8, 0.63, G2, 'brass');
      // carved: sun on one side, moon on the other
      if (s < 0) { discZ(B, 'brass', -1.42, 0.45, -0.56, [[0.12, 0], [0.11, 0.03], [0.05, 0.045], [0, 0.05]], 16, { color: G2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, L = i & 1 ? 0.2 : 0.25; B.cut('brass', [[Math.cos(a - 0.14) * 0.135, Math.sin(a - 0.14) * 0.135], [Math.cos(a) * L, Math.sin(a) * L], [Math.cos(a + 0.14) * 0.135, Math.sin(a + 0.14) * 0.135]].map(([x, y]) => [x - 1.42, y + 0.45]), -0.585, -0.56, { color: GILT }); } }
      else B.cut('brass', arc(14, t => { const a = 0.95 + t * 4.4; return [1.4 + Math.cos(a) * 0.2, 0.45 + Math.sin(a) * 0.2]; }).concat(arc(10, t => { const a = 5.1 - t * 3.95; return [1.47 + Math.cos(a) * 0.155, 0.45 + Math.sin(a) * 0.155]; })), -0.6, -0.56, { color: G2 });
      box('panel', s * 1.1, s * 1.74, 0.8, 3.02, 0, 0.42, DK);
      for (const x of [1.13, 1.71]) box('panel', s * (x - 0.03), s * (x + 0.03), 0.86, 2.96, 0.4, 0.47, HI);
      B.cut('panel', [[-0.2, 0], [0.2, 0], [0.2, 0.42], [0, 0.62], [-0.2, 0.42]].map(([x, y]) => [s * 1.42 + x, y + 2.24]), -0.455, -0.42, { color: INLAY }); B.cut('panel', [[-0.15, 0.05], [0.15, 0.05], [0.15, 0.39], [0, 0.54], [-0.15, 0.39]].map(([x, y]) => [s * 1.42 + x, y + 2.24]), -0.47, -0.45, { color: mul(DK, 0.5) });
      // ---- waist: barley-twist columns standing free of the case
      bar(s * 1.1, s * 1.8, 3.62, 3.8, 0.6, HI); box('panel', s * 1.1, s * 1.72, 3.8, 5.86, 0, 0.2, DK); B.lathe('brass', s * 1.45, 3.8, -0.38, [[0.2, 0], [0.21, 0.04], [0.15, 0.08], [0.18, 0.12], [0.13, 0.16]], 14, { color: G2 });
      twist(B, 'panel', s * 1.45, 3.95, 5.62, -0.38, 0.155, 3.2 * s, { color: INLAY, nu: 9, nv: 14 }); B.lathe('brass', s * 1.45, 5.6, -0.38, [[0.12, 0], [0.17, 0.05], [0.13, 0.09], [0.23, 0.2], [0.24, 0.26]], 14, { color: G2 });
      box('panel', s * 0.88, s * 1.12, 3.62, 5.9, 0, 0.42, smoked(DK.map(c => c * 0.6))); box('brass', s * 0.86, s * 0.9, 3.66, 5.3, 0.36, 0.44, aged(0.5));
    }
    // ---- lintel over the door, with its motto
    box('panel', -1.12, 1.12, 3.0, 3.12, 0, 0.44, HI); box('panel', -1.8, 1.8, 3.12, 3.5, 0, 0.52, DK); bar(-1.88, 1.88, 3.5, 3.62, 0.68, HI, 'panel', 0.03); bar(-1.86, 1.86, 3.05, 3.12, 0.58, G2, 'brass');
    lintel(B, T); for (const x of [-1.35, 1.35]) discZ(B, 'brass', x, 3.31, -0.52, [[0.12, 0], [0.115, 0.03], [0.06, 0.02], [0.03, 0.045], [0, 0.05]], 14, { color: G2 });
    waist(B, T); head(B, T);
    // ---- phonograph cradles for the three voices (sim: puz.cylinders)
    [1.05, 1.5, 1.95].forEach((y, i) => { const x = -1.39; B.bevel('brass', x - 0.19, y - 0.17, -0.47, x + 0.19, y + 0.17, -0.4, 0.02, { color: GILT }); discZ(B, 'soot', x, y, -0.472, [[0.112, 0.004], [0, 0.004]], 14, { color: [0.35, 0.3, 0.3] }); discZ(B, 'brass', x, y, -0.47, [[0.135, 0], [0.135, 0.03], [0.112, 0.03], [0.108, 0]], 16, { color: G2 }); discZ(B, 'brass', x, y, -0.47, [[0.03, 0], [0.028, 0.1], [0, 0.11]], 8, { color: G2 });
      B.tube('brass', [[x - 0.15, y + 0.13, -0.47, 0.012], [x - 0.15, y + 0.13, -0.56, 0.012], [x - 0.06, y + 0.1, -0.58, 0.01]], 5, { color: G2 }); });
  });
  // ---- moving pieces (parts: pivots in the prop's own space)
  const F = back - 0.4; // front of the hood
  let shape = null; P.part('hour', [0, DIAL_Y, F - 0.062], b => { shape = pointer(b, 0.62, 0.06); }, { rz: (3 + 7 / 60) * 30 }); const hourS = P.part('hourshade', [-0.028, DIAL_Y - 0.036, F - 0.052], b => shadowOf(b, T, shape), { rz: (3 + 7 / 60) * 30 });
  const min = P.part('minute', [0, DIAL_Y, F - 0.085], b => { shape = pointer(b, 0.96, 0.05); discZ(b, 'brass', 0, 0, 0, [[0.1, 0], [0.1, 0.014], [0.082, 0.024], [0.07, 0.018], [0.05, 0.034], [0, 0.04]], 18, { color: aged(1.2) }); }, { rz: 42 }), minS = P.part('minuteshade', [-0.036, DIAL_Y - 0.046, F - 0.053], b => shadowOf(b, T, shape), { rz: 42 });
  // the second hand, in three lengths, so that it can bow like a rod somebody is holding by the end. Pale, with a red glass drop: it has to read from the front door
  const REST = TRY.rest * 6, L1 = 0.34, L2 = 0.3, three = (name, at, a, b, c) => P.part(name, at, n => { a(n); P.part(name + '1', [0, L1, 0], q => { b(q); P.part(name + '2', [0, L2, 0], c); }); }, { rz: REST });
  const sec = three('second', [0, DIAL_Y, F - 0.12], b => { rod(b, T, -0.34, L1, 0.03, 0.023, 0, 0.4); const lune = arc(16, t => { const a = -0.9 + t * 5.0; return [Math.cos(a - 0.1) * 0.082, -0.3 + Math.sin(a - 0.1) * 0.082]; }).concat(arc(12, t => { const a = 3.9 - t * 4.6; return [Math.cos(a) * 0.055, -0.283 + Math.sin(a) * 0.055]; })); b.cut('fineGlow', lune, -0.012, 0, { color: [0.84, 0.8, 0.72], uv: (x, y) => [T.rod[0] + (T.rod[2] - T.rod[0]) * (0.38 + x), T.rod[1] + (T.rod[3] - T.rod[1]) * (0.5 + y * 0.3)] }); discZ(b, 'brass', 0, 0, 0, [[0.062, 0], [0.06, 0.018], [0.045, 0.03], [0.028, 0.026], [0.018, 0.045], [0, 0.05]], 16, { color: aged(1.4) }); },
    c => rod(c, T, 0, L2, 0.023, 0.018, 0.4, 0.7), d => { rod(d, T, 0, 0.36, 0.018, 0.004, 0.7, 1); dome(d, T.drop, 0.088, 0.03, 0.19, [1.25, 1.2, 1.1], 18); });
  const secS = three('secondshade', [-0.05, DIAL_Y - 0.064, F - 0.054], b => shadowOf(b, T, [[-0.026, -0.34], [0.026, -0.34], [0.02, L1], [-0.02, L1]]), c => shadowOf(c, T, [[-0.02, 0], [0.02, 0], [0.016, L2], [-0.016, L2]]), d => shadowOf(d, T, [[-0.015, 0], [0.015, 0], [0.014, 0.12]].concat(arc(12, t => { const a = -1.3 + t * 5.74; return [Math.cos(a) * 0.08, 0.19 + Math.sin(a) * 0.08]; }), [[-0.014, 0.12]])));
  const moon = P.part('moon', [0, 8.94, back - 0.485], () => { P.part('shut', [0, 0, 0], b => dome(b, T.shut, 0.285, 0.05, 0, [0.82, 0.8, 0.76])); P.part('open', [0, 0, -0.004], b => dome(b, T.open, 0.285, 0.05, 0, [1.05, 0.95, 0.85]), { hidden: true }); }); moon.children.forEach(n => n.updateMatrix());
  const pend = b => { b.box('soot', -0.05, -1.45, 0, 0.05, 0, 0.002, { color: [0.02, 0.01, 0.012], skip: 'xXyYZ' }); b.surf('soot', (u, v) => { const a = -u * TAU; return [Math.cos(a) * 0.36 * (1 - v), -1.6 + Math.sin(a) * -0.36 * (1 - v), 0]; }, 20, 1, { color: [0.02, 0.01, 0.012] }); };
  const shade = P.part('shade', [0, 5.78, back - 0.155], pend);
  const soft = P.paint('pendshade', 72, 176, (g, W, H) => { for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(2,2,8,.12)'; g.lineWidth = 5 + i * 2; g.beginPath(); g.moveTo(W / 2, 4); g.lineTo(W / 2, H - 50); g.stroke(); } const r = g.createRadialGradient(W / 2, H - 38, 4, W / 2, H - 38, 35); r.addColorStop(0, 'rgba(2,2,8,.8)'); r.addColorStop(0.62, 'rgba(2,2,8,.72)'); r.addColorStop(1, 'rgba(2,2,8,0)'); g.fillStyle = r; g.fillRect(0, H - 76, W, 76); });
  const long = P.part('floorshade', [0, 0.03, back - 0.3], b => b.surf('decal', (u, v) => [(0.5 - u) * 3.2 * (0.55 + 0.45 * (1 - v)), 0, -0.9 - 6.2 * (1 - v)], 2, 6, { uv: (u, v) => [soft[0] + (soft[2] - soft[0]) * (1 - u), soft[1] + (soft[3] - soft[1]) * v] }));
  // the great pendulum: threads hold it where it stopped until the house is wound. Then it swings, and a bell pull on the pedestal jerks with it, low enough to hold
  const SWING = 0.27, REST_BOB = 15 * Math.PI / 180, bob = P.part('bob', [0, 5.72, back - 0.24], b => {
      for (const x of [-0.13, -0.065, 0, 0.065, 0.13]) b.box('brass', x - 0.012, -1.42, -0.008, x + 0.012, -0.12, 0.008, { color: x % 0.13 ? [0.62, 0.62, 0.66] : aged(0.95), cell: 0.3 }); for (const y of [-0.12, -0.78, -1.42]) b.bevel('brass', -0.17, y - 0.03, -0.02, 0.17, y + 0.03, 0.02, 0.008, { color: aged(1) }); b.box('brass', -0.02, -0.12, -0.01, 0.02, 0.02, 0.01, { color: G2 });
      discZ(b, 'brass', 0, -1.55, 0.03, [[0, -0.03], [0.24, -0.02], [0.33, 0.02], [0.335, 0.045], [0.315, 0.062], [0.3, 0.056], [0.2, 0.084], [0.185, 0.078], [0.09, 0.1], [0.07, 0.094], [0, 0.112]], 32, { color: aged(1.35) }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; discZ(b, 'brass', Math.cos(a) * 0.285, -1.55 + Math.sin(a) * 0.285, -0.045, [[0.016, 0], [0, 0.014]], 5, { color: G2 }); }
      for (let i = 0; i < 16; i++) b.at({ y: -1.55, z: -0.052, rz: i / 16 * 360 }, () => b.surf('brass', (u, v) => { const q = 2 * u - 1, k = 0.024 * Math.sin(v * 2.9 + 0.12); return [-q * k, 0.1 + 0.15 * v, 0.018 * v - 0.012 * (1 - Math.abs(q))]; }, 2, 3, { color: aged(i & 1 ? 1.2 : 0.7, i) })); // a sun, chased into the bob
  }, { rz: 15 });
  const tied = P.part('tied', [0, 0, back], b => { const dot = P.paint('thread', 8, 8, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(-3, -3, W + 6, H + 6); }), uv = () => [(dot[0] + dot[2]) / 2, (dot[1] + dot[3]) / 2];
      for (const [x, y, X] of [[0.32, 4.53, 0.62], [0.5, 4.52, 0.78], [0.7, 4.32, 0.86], [0.12, 4.36, 0.4]]) { b.tube('decal', [0, 0.33, 0.66, 1].map(t => [x + (X - x) * t, y + (5.95 - y) * t, -0.335, 0.0055]), 3, { uv, color: [0.95, 0.92, 0.85] }); b.pillow('linen', x, y, -0.335, 0.03, 0.034, 0.02, { e: 1, nu: 5, nv: 3, color: [1.2, 1.12, 1] }); } });
  const cord = P.part('cord', [1.42, 3.05, back - 0.63], b => { b.tube('velvet', [[0, 0.5, 0, 0.016], [0.004, -0.4, 0, 0.018], [-0.004, -1.1, 0, 0.018], [0, -1.36, 0, 0.02]], 6, { color: [0.75, 0.1, 0.1] });
    b.tube('brass', arc(14, t => [Math.sin(t * TAU) * 0.085, -1.46 + Math.cos(t * TAU) * 0.1, 0, 0.017]), 5, { color: G2 }); b.lathe('brass', 0, -1.4, 0, [[0.02, 0], [0.036, 0.02], [0.03, 0.05], [0.018, 0.07]], 8, { color: G2 }); });
  let swing = 0;
  const wax = [1.05, 1.5, 1.95].map((y, i) => P.part('wax' + i, [-1.39, y, back - 0.5], b => { b.at({ rx: -90 }, () => { b.lathe('lacquer', 0, 0, 0, [[0.1, 0], [0.1, 0.17], [0.085, 0.18], [0.085, 0.16], [0, 0.16]], 16, { color: [[0.5, 0.2, 0.09], [0.12, 0.28, 0.34], [0.36, 0.12, 0.26]][i] }); for (let k = 0; k < 5; k++) b.lathe('lacquer', 0, 0.02 + k * 0.03, 0, [[0.102, 0], [0.102, 0.006]], 14, { color: [0.14, 0.06, 0.04] }); b.lathe('brass', 0, 0.16, 0, [[0.06, 0], [0.05, 0.014], [0, 0.02]], 10, { color: G2 }); }); }, { hidden: true }));
  // before the lamps come back the clock has a little old gold of its own: on the face, and in the case behind the stopped pendulum
  P.lamp(-1.3, 8.0, back - 1.9, [1.0, 0.78, 0.5], 0.9, 3.4, 0, { keep: 1 }); P.lamp(0.3, 4.9, back - 0.62, [1.0, 0.6, 0.3], 0.9, 2.0, 0, { keep: 1 });
  P.halo(0, DIAL_Y, back - 0.2, 5.2, 'base', 0.13); P.halo(0, 8.95, back - 0.8, 1.7, 'base', 0.12);
  P.lamp(0, 7.7, back - 2.9, [1.0, 0.74, 0.46], 2.0, 6.2, 0); P.lamp(0, 4.6, back - 1.7, [1.0, 0.62, 0.34], 1.7, 4.6, 0); P.lamp(0, 9.2, back - 1.5, [0.55, 0.7, 1.0], 1.0, 3, 0);
  // 3:07 until the children let go; then it runs, and in the morning it tells the right time
  let mins = 42; P.when(S => S.flags.morning ? 7 + 43 / 60 : S.flags.let_go ? 3 + 8 / 60 : 3 + 7 / 60, h => { P.parts.hour.rotation.z = hourS.rotation.z = h * Math.PI / 6; mins = Math.round(h % 1 * 360); });
  let eyes = null, tryN = null, tryT = 99, run = 0, dare = 1, shook = false; P.update(S => {
    const amp = S.reduceFlash ? 0.7 : 1, sw = Math.sin(S.t * Math.PI / 1.5); shade.rotation.z = sw * 0.3; long.rotation.y = -sw * 0.13;
    const wound = !!S.flags.house_wound, free = wound && !S.flags.cylinders_in, held = free && Object.values(S.players || {}).some(p => p.hold?.id === 'cylinders:pend'); // held still, or stopped by itself once the machine has its voices
    swing += ((free ? held ? 0.04 : 1 : 0) - swing) * (S.snap ? 1 : Math.min(1, S.dt * (held ? 5 : 0.9))); bob.rotation.z = wound ? sw * SWING * swing : REST_BOB; tied.visible = !wound; cord.position.y = 3.05 + sw * 0.1 * swing;
    min.rotation.z = minS.rotation.z = mins * Math.PI / 180;
    // the second hand. A scene may hold it (state.clocktry); otherwise the sim says when a try begins (state.second)
    const go = !!(S.flags.let_go || S.flags.morning), scene = S.state.clocktry, Q = S.state.second; if (Q && Q.n !== tryN) { tryN = Q.n; tryT = S.state.t - Q.t; if (!(tryT >= 0)) tryT = 0; } else tryT += S.dt; if (!Q) tryN = null; dare = Q?.shy ? Math.max(0, dare - S.dt * 5) : 1; if (!dare) tryT = 99; // she has come in: it lets go at once, but it does not jump
    const q = scene || (Q && !go ? strain(tryT) : STILL), deg = Math.PI / 180, brave = scene ? 1 : dare, k = (q.pull || 0) * brave, bow = go ? 0 : 11 * k, wob = (q.shake || 0) * brave * (S.reduceFlash ? 0.5 : 1), T = S.t; run = go ? run + S.dt : 0;
    sec.rotation.z = secS.rotation.z = (go ? run * 6 : REST + k * reach(S.flags) * 6 + bow + wob * 0.7 * Math.sin(T * 61)) * deg; P.parts.second1.rotation.z = P.parts.secondshade1.rotation.z = (-bow + wob * 0.9 * Math.sin(T * 83 + 1)) * deg; P.parts.second2.rotation.z = P.parts.secondshade2.rotation.z = (-bow + wob * 2.2 * Math.sin(T * 71 + 2)) * deg; // the end is held, so the middle gets ahead of it
    const sh = q === scene ? q.shiver || 0 : Q?.hard ? q.shiver * dare : 0; if (sh > 0) { if (!wound) bob.rotation.z = REST_BOB + sh * 0.02 * Math.sin(T * 57); cord.rotation.z = sh * 0.035 * Math.sin(T * 49); } else if (shook) cord.rotation.z = 0; shook = sh > 0;
    const awake = !!S.state.chase || !!S.flags.film_done && !S.flags.dawn; if (awake !== eyes) { eyes = awake; P.parts.open.visible = awake; P.parts.shut.visible = !awake; } moon.rotation.z = Math.sin(S.t * 0.4) * 0.07;
    const n = S.puz.cylinders?.in?.length || 0; wax.forEach((w, i) => { w.visible = i < n; if (i < n) { w.rotation.z += S.dt * 1.4; S.glow(P.pos[0] + 1.39, 1.05 + i * 0.45, P.pos[2] + 0.35, 0.42, 0.12, 0.07, 0.03); } });
  });
}
const STILL = { pull: 0, shake: 0, shiver: 0 };
const ease = (a, b, y) => { const t = Math.max(0, Math.min(1, (y - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far the head pokes out of the wall, as a multiple. */
const HUNCH = 1.6;
/** The clock hunches: a bowed waist, a head pushed forward over the hall, and its hat on crooked. */
const stoop = ([x, y, z]) => { const w = y > 3.2 && y < 6 ? Math.sin((y - 3.2) / 2.8 * Math.PI) : 0, back = 0.33; return [x * (1 - 0.13 * w) + 0.2 * w, y + x * 0.13 * ease(8.45, 9.1, y), back - (back - z) * (1 + (HUNCH - 1) * ease(4.4, 6, y))]; };
/** The crystal drops of the hall's chandelier (fixtures.js draws the rest). They hang loose, so they shiver when the clock tries its hardest. */
function drops(P) {
  const hang = P.part('hang', [0, 6.9, 0], B => { for (const [R, y, n, off] of [[1.45, 0, 10, 0], [1.45 * 0.55, 0.42, 6, 0.5]]) for (let i = 0; i < n; i++) { const p = k => { const a = (k + off) * TAU / n; return [Math.sin(a) * R, Math.cos(a) * R]; }, [x, z] = p(i), [X, Z] = p(i + 1); for (let k = 1; k < 4; k++) { const t = k / 4; B.lathe('glowE', x + (X - x) * t, y - 0.04 - Math.sin(t * Math.PI) * 0.16, z + (Z - z) * t, [[0, -0.022], [0.018, 0], [0, 0.022]], 4, { color: [0.55, 0.52, 0.55] }); } } });
  let n = null, u = 99; P.update(S => { const c = S.state.clocktry, Q = S.state.second; if (Q && Q.n !== n) { n = Q.n; u = Math.max(0, S.state.t - Q.t || 0); } else u += S.dt; const k = c ? c.shiver || 0 : Q?.hard && !Q.shy ? strain(u).shiver : 0; hang.rotation.x = k * 0.02 * Math.sin(S.t * 53); hang.rotation.z = k * 0.02 * Math.sin(S.t * 47 + 1); });
}
export default { grandclock: P => bend(P, stoop, () => grandclock(P)), fo_drops: drops };
