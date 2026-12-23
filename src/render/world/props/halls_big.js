// The one big shape that belongs to each hall and stair, so that a glance from the door tells you which one you are in.
// Service stair: the servants' bells on their springs. Cellar stair: a chalk countdown and the furnace's long pipes. West hall: the bath that came through the
// ceiling. East hall: an audience under dust sheets. Gallery: the picture of Pip at nine. Pieces on a flight follow P.o.slope, as in below_flight.js.
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { write, specks } from '../paint.js';
import { TAU, PEOPLE, clamp, mix, smooth, frame, facing, draped, person, whenAway, varnish } from './grand_kit.js';
import { strings } from './strings.js';
const F = WORLD_TEXT.below.flight, SHEET = [0.44, 0.45, 0.5], wob = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

/** Striped paper, hung for the staff in 1911 and never again: strips from the chair rail to a picture rail, some torn down to the plaster and hanging over themselves. */
function stairpaper(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, lo = 1.28, hi = 3.36, n = Math.round(w / 0.56), W = w / n, y = x => s * x, stripes = [[0.92, 0.66, 0.34], [0.42, 0.47, 0.36]];
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * W, torn = wob(i, 3 + Math.round(P.pos[0])) > 0.3, top = torn ? lo + (hi - lo) * (0.36 + 0.28 * Math.abs(wob(i, 5))) : hi, dirt = c => p => { const t = clamp((p[1] - y(p[0]) - lo) / (hi - lo)); return mul(c, (0.62 + 0.42 * Math.sin(t * Math.PI) ** 0.7) * (0.93 + 0.07 * wob(i, 9))); };
    stripes.forEach((c, k) => B.surf('parchment', (u, v) => { const X = x + W / 2 - W * (u + k) / 2, e = torn ? 0.13 * Math.sin((u + k) * 4.5 + i) * v ** 6 : 0; return [X, y(X) + lo + (top - lo) * v + e, K - 0.012 - (v === 1 && torn ? 0.03 : 0)]; }, 1, 4, { color: dirt(c) }));
    if (!torn) continue;
    B.surf('plaster', (u, v) => { const X = x + W / 2 - W * u; return [X, y(X) + top - 0.15 + (hi - top + 0.15) * v, K - 0.006]; }, 1, 3, { color: p => mul([0.7, 0.62, 0.52], 0.8 + 0.2 * Math.sin(p[1] * 9 + p[0] * 5)) });
    if (i % 2) for (let k = 0; k < 6; k++) B.box('wood', x - W * 0.34 + 0.05 * wob(k, i), y(x) + top + 0.3 + k * 0.085, K - 0.016, x + W * 0.32 + 0.05 * wob(k, i + 4), y(x) + top + 0.345 + k * 0.085, K - 0.004, { color: [0.62, 0.46, 0.36], skip: 'Z' });
    const L = (hi - top) * (0.75 + 0.2 * wob(i, 6)); // the tongue: up off the wall, over, and down to a curl
    B.surf('parchment', (u, v) => { const X = x + (0.5 - u) * W * (1 - 0.22 * v), q = clamp(v / 0.22), f = clamp((v - 0.22) / 0.78), curl = clamp((f - 0.78) / 0.22); return [X + 0.05 * f * wob(i, 2), y(x) + top + 0.09 * Math.sin(q * Math.PI) - f * L * (1 + 0.06 * Math.sin(u * 7)) + curl * 0.07, K - 0.03 - 0.075 * q - 0.12 * Math.sin(f * 2.2) - curl * 0.06]; }, 4, 12, { color: p => mul([0.52, 0.44, 0.33], 0.78 + 0.22 * Math.sin(p[0] * 23 + p[1] * 6)) });
  }
  for (const [a, b, t] of [[0, 0.05, 0.05], [0.05, 0.09, 0.075], [0.09, 0.13, 0.04]]) B.surf('wood', (u, v) => { const X = w / 2 - w * u; return [X, y(X) + hi - 0.02 + a + (b - a) * v, K - t + 0.02 * v]; }, Math.ceil(w / 0.6), 1, { color: [0.72, 0.52, 0.42] });
}

/** A brass bell the size of a pudding on a curl of flat spring: coil round the nail, long arm, bell. Origin at the nail. */
function springBell(b, k) {
  const C = [0.95, 0.9, 0.85], pts = Array.from({ length: 19 }, (_, i) => { const t = i / 18, a = -t * TAU * 1.6, r = 0.022 + 0.095 * t; return [Math.sin(a) * r * k, Math.cos(a) * r, -0.07 - 0.03 * t, 0.012]; }); pts.push([0.17 * k, -0.02, -0.12, 0.013], [0.27 * k, -0.02, -0.14, 0.014], [0.3 * k, -0.09, -0.145, 0.016]);
  b.tube('iron', pts, 5, { color: C }); b.lathe('iron', 0, -0.03, -0.06, [[0.02, 0], [0.02, 0.06], [0, 0.065]], 6, { color: [0.5, 0.45, 0.45] });
  b.lathe('brass', 0.3 * k, -0.34, -0.145, [[0.125, 0], [0.118, 0.02], [0.088, 0.09], [0.072, 0.16], [0.05, 0.215], [0, 0.24]], 14, { color: [1.35, 1.12, 0.78] }); b.lathe('brass', 0.3 * k, -0.34, -0.145, [[0, 0.15], [0.07, 0.12], [0.118, 0.004]], 12, { color: [0.4, 0.3, 0.2] }); b.pillow('iron', 0.3 * k, -0.35, -0.145, 0.045, 0.06, 0.045, { e: 1, nu: 7, nv: 5, color: [0.4, 0.38, 0.4] });
}
/** The servants' bells, a room name under each, climbing with the stair. A bell jumps while one of your friends is in its room. NOBODY's has no room. */
function bellrow(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, up = P.o.up || 2.6, dir = P.o.flip ? -1 : 1, n = F.springs.length, at = i => dir * ((i + 0.5) / n - 0.5) * w, y = x => s * x + up;
  for (const [a, b, t0, t1] of [[-0.16, -0.13, 0.03, 0.05], [-0.13, 0.13, 0.05, 0.05], [0.13, 0.16, 0.05, 0.03]]) B.surf('wood', (u, v) => { const X = w / 2 - w * u; return [X, y(X) + a + (b - a) * v, K - mix(t0, t1, v)]; }, 10, 1, { color: [0.46, 0.2, 0.17] });
  const M = F.springs.map(([name], i) => { const x = at(i), Y = y(x); B.at({ x: x - 0.13 * dir, y: Y, z: K - 0.054, rz: Math.atan(s) * 57.3 }, () => { const q = P.paint('hb_' + name, 128, 34, (g, W, H) => { g.fillStyle = i === n - 1 ? '#8f8562' : '#cdbb8e'; g.fillRect(-3, -3, W + 6, H + 6); specks(g, W, H, 14, 'rgba(90,60,20,.2)', 1, 6, i + 4); write(g, name, W / 2, 25, Math.min(19, 150 / name.length), { align: 'center', color: '#1d120c', width: 3, wobble: 0.3, seed: i + 5 }); }); B.card('paint', q, 0, 0, 0, 0.5, 0.133); });
    return P.part('bell' + i, [x + dir * 0.18, Y + 0.02, K - 0.05], b => springBell(b, dir)); });
  P.update(S => { const now = {}, r = S.reduceFlash ? 0.5 : 1; for (const p of Object.values(S.players)) if (p !== S.me) now[p.room] = 1;
    M.forEach((m, i) => { const last = i === n - 1, on = !last && now[F.springs[i][1]], q = (S.t * (last ? 0.16 : 0.3) + i * 0.31) % 1, k = on ? Math.max(0, 1 - q * 2.2) : last ? Math.max(0, 1 - q * 6) * 0.7 : 0; m.rotation.z = r * (k * 0.32 * Math.sin(S.t * 15) + 0.012 * Math.sin(S.t * 1.1 + i)); }); });
}

/** The furnace's arms go all the way up the stairs. Two old pipes on straps, sagging between them, warmer the nearer they get to it. */
function sagpipes(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, n = 5, y = x => s * x, hot = p => { const t = clamp((p[0] + w / 2) / w); return [mix(0.6, 1.5, t * t), 0.5, mix(0.48, 0.36, t)]; };
  const run = (r, off, dz, sag, mat, seg) => { const pts = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 6; k++) { const t = (i + k / 6) / (n - 1), q = k / 6, x = -w / 2 + w * t; pts.push([x, y(x) + off - sag * (1 + 0.5 * wob(i, 2)) * 4 * q * (1 - q), K - dz - 0.05 * Math.sin(q * Math.PI), r]); } pts.push([w / 2, y(w / 2) + off, K - dz, r]); B.tube(mat, pts, seg, { color: hot }); };
  run(0.125, 2.2, 0.17, 0.2, 'iron', 9); run(0.05, 1.86, 0.1, 0.26, 'copper', 6);
  for (let i = 0; i < n; i++) { const q = clamp(-w / 2 + w * i / (n - 1), -w / 2 + 0.06, w / 2 - 0.06); B.at({ x: q, y: y(q) + 2.2, z: K - 0.17, rz: 90 + Math.atan(s) * 57.3 }, () => B.lathe('iron', 0, -0.05, 0, [[0.14, 0], [0.165, 0.015], [0.165, 0.085], [0.14, 0.1]], 10, { color: [0.95, 0.7, 0.56] })); B.box('iron', q - 0.025, y(q) + 1.72, K - 0.012, q + 0.025, y(q) + 2.5, K - 0.002, { color: [0.5, 0.45, 0.45], skip: 'Z' }); }
  let t = 0; const J = [1, 2, 3].map(i => -w / 2 + w * (i - 0.5) / (n - 1)), a = P.ry * Math.PI / 180; P.update(S => { if (S.t < t) return; t = S.t + 0.9; const x = J[Math.floor(S.t * 1.7) % 3], z = K - 0.17; S.emit(P.pos[0] + x * Math.cos(a) + z * Math.sin(a), P.pos[1] + y(x) + 1.88, P.pos[2] - x * Math.sin(a) + z * Math.cos(a), { vy: -0.12, life: 1.6, size: 0.05, grow: 0.16, alpha: 0.12, color: [0.8, 0.72, 0.66] }); });
}

/** Five, four, three, two, one, in chalk, down to the furnace. Coal hands go down with them, smaller and smaller. */
function countdown(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, dir = P.o.flip ? -1 : 1, n = F.count.length;
  const num = i => P.paint('hb_n' + F.count[i], 92, 120, (g, W, H) => { write(g, F.count[i], F.count[i] === '1' ? 34 : 16, H - 10, 98, { style: 'chalk', color: '#e6e0cc', width: 11, wobble: 0.35, seed: i + 21 }); g.globalCompositeOperation = 'destination-out'; specks(g, W, H, 60, 'rgba(0,0,0,.55)', 0.5, 2.4, i + 3); });
  const hand = P.paint('hb_hand', 64, 80, (g, W, H) => { g.strokeStyle = g.fillStyle = '#0b0a0c'; g.lineCap = 'round'; g.beginPath(); g.ellipse(32, 54, 15, 17, 0, 0, 7); g.fill(); [[-0.62, 21, 6.5], [-0.24, 30, 7], [0.06, 32, 7], [0.36, 28, 6.5]].forEach(([a, L, t]) => { g.lineWidth = t; g.beginPath(); g.moveTo(32 + Math.sin(a) * 15, 50 - Math.cos(a) * 12); g.lineTo(32 + Math.sin(a) * (15 + L), 48 - Math.cos(a) * (10 + L)); g.stroke(); }); g.lineWidth = 7.5; g.beginPath(); g.moveTo(43, 60); g.lineTo(57, 50); g.stroke(); g.globalCompositeOperation = 'destination-out'; specks(g, W, H, 34, 'rgba(0,0,0,.5)', 0.5, 3, 8); });
  for (let i = 0; i < n; i++) { const x = dir * (i / (n - 1) - 0.5) * (w - 0.9), k = 1 - i * 0.05; B.at({ x, y: s * x + 1.92 - i * 0.03, z: K - 0.02, rz: 5 * wob(i, 4) }, () => B.card('decal', num(i), 0, 0, 0, 0.78 * k, 1.02 * k, { color: [1.1, 1.08, 1] })); }
  for (let i = 0; i < 12; i++) { const gap = Math.floor(i / 3), t = (gap + 0.5 + 0.17 * (i % 3 - 1)) / (n - 1), x = dir * (t - 0.5) * (w - 0.9), k = 1.25 - t * 0.62; B.at({ x, y: s * x + mix(2.2, 1.45, t) + [0.2, -0.12, 0.12][i % 3], z: K - 0.018, rz: dir * -14 + 24 * wob(i, 8) }, () => B.card('decal', i & 1 ? hand : [hand[2], hand[1], hand[0], hand[3]], 0, 0, 0, 0.27 * k, 0.34 * k)); }
}

/** Nanny's bath, half way through the ceiling and held by its own pipes and some thread. It sways, and stops when you are under it. */
function falltub(P) {
  const { B } = P, white = [1.12, 1.12, 1.12], L = 0.92, W = 0.43, H = 0.62, rim = (a, k = 1) => { const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.75 * L * k, Math.sign(s) * Math.abs(s) ** 0.85 * W * k]; };
  const tub = P.part('tub', [0, 3.62, 0], b => b.at({ rz: 27, rx: -10 }, () => {
    const shell = (inside, k0) => (u, v) => { const a = (inside ? u : -u) * TAU, r = (0.62 + 0.38 * Math.sin(Math.min(1, v * 1.15) * Math.PI / 2) ** 0.8) * k0, [x, z] = rim(a, r), head = x > 0 ? 0.13 * (x / L) ** 2 * v : 0; return [x, -H / 2 + (inside ? 0.05 : 0) + H * v * (inside ? 0.93 : 1) + head, z]; };
    b.surf('porcelain', shell(false, 1), 26, 6, { color: p => mul(white, 0.62 + 0.4 * clamp((p[1] + H / 2) / H)) }); b.surf('porcelain', shell(true, 0.93), 22, 4, { color: [0.5, 0.52, 0.56] });
    b.surf('porcelain', (u, v) => { const [x, z] = rim(u * TAU, 0.62 * v); return [x, -H / 2 + 0.002, z]; }, 22, 1, { color: [0.6, 0.6, 0.62] });
    b.tube('porcelain', Array.from({ length: 27 }, (_, i) => [...shell(false, 1.03)(i / 26, 1), 0.042]), 7, { color: [1.3, 1.3, 1.28] });
    for (const [x, z] of [[-0.5, -0.27], [-0.5, 0.27], [0.5, 0.27]]) { b.tube('iron', [[x * 1.05, -H * 0.36, z * 1.05, 0.06], [x * 1.25, -H * 0.6, z * 1.35, 0.045], [x * 1.18, -H * 0.76, z * 1.28, 0.03]], 7, { color: [0.75, 0.68, 0.66] }); b.pillow('iron', x * 1.18, -H * 0.8, z * 1.28, 0.11, 0.1, 0.11, { e: 1, nu: 8, nv: 6, color: [0.8, 0.72, 0.68] }); } // one foot is missing
    for (const s of [-1, 1]) { b.tube('copper', [[L * 0.96, -0.1, s * 0.12, 0.03], [L * 1.06, 0.3, s * 0.12, 0.03], [L * 1.0, 0.44, s * 0.12, 0.028]], 6); b.lathe('brass', L * 1.0, 0.42, s * 0.12, [[0.05, 0], [0.055, 0.03], [0.02, 0.05], [0, 0.06]], 7); }
    const sign = P.paint('hb_bath', 120, 44, (g, w, h) => { g.fillStyle = '#cbbd94'; g.fillRect(-3, -3, w + 6, h + 6); specks(g, w, h, 12, 'rgba(80,50,20,.2)', 1, 7, 3); write(g, WORLD_TEXT.childhood.bath, w / 2, 29, 15, { align: 'center', color: '#3a1512', width: 2.6 }); });
    for (const f of [0, 1]) b.at({ z: f ? 0.455 : -0.455, y: 0.02, rz: f ? 4 : -4 }, () => b.card('paint', sign, -0.1, 0, f ? 0.012 : -0.012, 0.56, 0.205, { flip: !!f }));
  }));
  B.tube('copper', [[0.72, 5.6, 0.12, 0.034], [0.75, 4.75, 0.12, 0.034], [0.62, 4.45, 0.16, 0.034], [0.76, 4.3, 0.12, 0.03]], 6); B.tube('copper', [[0.86, 5.6, -0.12, 0.034], [0.98, 4.8, -0.2, 0.034], [0.78, 4.42, -0.12, 0.03]], 6);
  const held = strings(P, [[-0.72, 3.45, -0.35], [-0.78, 3.42, 0.3], [0.05, 3.85, -0.42], [0.05, 3.82, 0.42], [0.8, 4.25, 0]], 5.7, { name: 'threads', r: 0.005 });
  // a beam that let go at one end; its low end stays over everybody's head
  B.at({ x: 1.45, y: 3.35, z: 0.1, ry: 52, rz: 34 }, () => { B.bevel('wood', -1.5, -0.1, -0.09, 1.5, 0.1, 0.09, 0.02, { color: p => mul([0.72, 0.55, 0.46], 0.85 + 0.2 * Math.sin(p[0] * 7)) }); for (let k = 0; k < 4; k++) B.cut('wood', [[-1.5, -0.1 + k * 0.05], [-1.75 - 0.12 * Math.abs(wob(k)), -0.07 + k * 0.05], [-1.5, -0.04 + k * 0.05]], -0.07, 0.07, { color: [1.2, 0.95, 0.7] }); });
  B.lathe('lacquer', -0.75, 0.014, 0.05, [[0.5, 0], [0.3, 0.002], [0, 0.003]], 18, { color: [0.05, 0.075, 0.13] }); // where it drips
  const drop = P.part('drop', [-0.78, 3, 0], b => b.pillow('porcelain', 0, 0, 0, 0.03, 0.06, 0.03, { e: 1, nu: 6, nv: 4, color: [0.7, 0.9, 1.4] })); let still = 1, wait = 0;
  P.update(S => { const n = S.near(2.2); still += ((n ? 0 : 1) - still) * Math.min(1, S.dt * (n ? 8 : 0.6)); const r = 0.03 * still * Math.sin(S.t * 0.62); tub.rotation.z = r; tub.rotation.y = 0.05 * still * Math.sin(S.t * 0.41); held.rotation.z = r * 0.4;
    const t = S.t % 3.4, y = 2.95 - 4.9 * Math.max(0, t - 0.9) ** 2; drop.visible = y > 0.02; drop.position.y = y; drop.scale.setScalar(t < 0.9 ? 0.3 + t * 0.8 : 1);
    if (S.t > wait) { wait = S.t + 0.16; S.emit(P.pos[0] + 0.3 + 2.2 * (Math.random() - 0.5), P.pos[1] + 4.6, P.pos[2] + 2.0 * (Math.random() - 0.5), { vy: -0.55, vx: 0.05, vz: -0.06, life: 7, size: 0.022, grow: 0, alpha: 0.6, color: [0.8, 0.9, 1.2] }); } });
}
/** What came down with it: laths and lumps of ceiling, swept against the wall. */
function rubble(P) {
  const { B, w, d } = P; for (let i = 0; i < 26; i++) { const x = P.rnd(-0.5, 0.5) * w, z = P.rnd(-0.5, 0.5) * d * (0.4 + 0.6 * Math.abs(wob(i))), s = P.rnd(0.06, 0.2); B.at({ x, y: 0.02 + (i < 8 ? 0.06 : 0), z, ry: P.rnd(0, 360), rx: P.rnd(-20, 20), rz: P.rnd(-20, 20) }, () => i % 4 ? B.at({ rx: 90 }, () => B.cut('plaster', [[-s, -s * 0.5], [s * 0.4, -s * 0.8], [s, s * 0.1], [s * 0.2, s * 0.8], [-s * 0.8, s * 0.5]], -0.025, 0.025, { color: mul([0.95, 0.9, 0.82], P.rnd(0.7, 1.1)) })) : B.box('wood', -s * 2.4, -0.01, -0.025, s * 2.4, 0.01, 0.025, { color: [0.7, 0.55, 0.42] })); }
}

/** The audience. Everyone who ever came to hear Odette sing, under sheets, all facing her door. Look away for a moment and they are all facing you. */
const SEATS = [[-1.32, -0.92, 1.12, 'c'], [-0.5, -0.98, 1.34, 'c'], [0.42, -0.95, 1.05, 'c'], [1.24, -0.88, 1.4, 'c'], [-0.98, -0.28, 1.82], [0.0, -0.3, 1.7], [0.9, -0.25, 1.9], [-1.38, 0.4, 2.2], [1.36, 0.42, 2.12], [0.62, 0.5, 2.3], [-0.12, 0.72, 3.18, 'g']];
function crowd(P) {
  const { B } = P;
  const sheet = ph => p => { const a = Math.atan2(p[0], p[2]); return mul(SHEET, 1.6 * mix(0.6, 1.02, clamp(p[1] / 0.7)) * (1 - 0.34 * smooth(Math.sin(a * 8 + ph + 0.9 * Math.sin(a * 2 + ph)) * 0.9 - 0.1))); };
  const body = SEATS.map(([x, z, H, like], i) => { const ph = i * 1.7, g = like === 'g', c = like === 'c'; return P.part('s' + i, [x, 0, z], b => { b.at({ rz: 2.4 * wob(i, 5) }, () => draped(b, 'linen', H, { phase: ph, color: sheet(ph), k: g ? 1.3 : c ? H / 1.5 : 1.06, tilt: 0.05 * wob(i, 6), bow: g ? 0.2 : 0.04, head: c ? 0.16 : g ? 0.115 : 0.13, shoulder: 0.27, foot: g ? 0.5 : c ? 0.3 : 0.4, nu: 24, nv: 18 })); if (c) for (const s of [-1, 1]) b.pillow('leather', s * 0.07, 0.03, -0.29, 0.08, 0.06, 0.17, { color: i % 2 ? [0.5, 0.07, 0.06] : [0.05, 0.04, 0.04], nu: 7, nv: 4 }); }); });
  strings(P, SEATS.flatMap(([x, z, H, like]) => like === 'g' ? [[x, H - 0.01, z - 0.2], [x - 0.3, H * 0.77, z], [x + 0.3, H * 0.77, z]] : [[x, H - 0.01, z - 0.04]]), 4.35, { name: 'threads' });
  for (let i = 0; i < 5; i++) B.at({ x: (i - 2) * 0.66, z: -1.36, rz: 4 * wob(i, 2) }, () => { B.lathe('iron', 0, 0, 0, [[0.09, 0], [0.09, 0.02], [0.03, 0.04], [0.03, 0.1], [0, 0.1]], 8, { color: [0.4, 0.38, 0.42] }); B.surf('brass', (u, v) => { const a = (0.5 - u) * Math.PI, r = 0.17 * Math.sin(v * Math.PI * 0.62 + 0.35) * (1 + 0.07 * Math.cos(u * Math.PI * 14) * v); return [Math.sin(a) * r, 0.03 + 0.27 * v, -Math.cos(a) * r]; }, 14, 5, { color: [1.0, 0.8, 0.5] }); }); for (let i = 0; i < 5; i++) P.flame((i - 2) * 0.66, 0.13, -1.38, 0.09, 1); // footlights, like shells: a stage is a stage
  for (const x of [-0.9, 0.9]) P.lamp(x, 0.3, -1.75, [1, 0.72, 0.36], 1.9, 5, 0); P.lamp(0, 2.3, -2.6, [0.36, 0.5, 1], 1.7, 6, 0);
  const door = Math.atan2(-(11 - P.pos[0]), -(8 - P.pos[2])) - P.ry * Math.PI / 180, turn = v => body.forEach((m, i) => { m.rotation.y = v + 0.06 * wob(i, 8); }); turn(door);
  whenAway(P, 1.2, (n, S) => { const m = S.near(14); turn(n % 2 && m ? facing(P, m) : door); });
  P.update(S => { const k = S.dist < 2.6 ? 0 : 1; body.forEach((m, i) => { m.scale.z = 1 + 0.008 * k * Math.sin(S.t * 1.5 + i); }); if (S.light(P.room) !== 'on') S.hint(P.pos[0], P.pos[1] + 2.2, P.pos[2] + 3.2, 0x8fb2ff, 6, 6, true); }); // they breathe, until you are close
}
/** Dust sheets hung like a theatre curtain and drawn back to show them. */
function sheetarch(P) {
  const { B, w, h } = P, X = w / 2, col = p => mul(SHEET, (0.78 + 0.24 * Math.sin(p[0] * 21 + p[1] * 1.6)) * mix(0.62, 1.15, clamp(p[1] / 3)));
  for (const s of [-1, 1]) B.surf('velvet', (u, v) => { const t = 1 - v, tie = Math.exp(-((t - 0.66) ** 2) * 34), wd = mix(1.35, 0.5, smooth(t / 0.62)) * (1 - 0.45 * tie) + 0.2 * smooth((t - 0.7) / 0.3), uu = s > 0 ? 1 - u : u; return [s * (X - uu * wd), 0.02 + (h - 0.02) * v, 0.12 * Math.sin(uu * Math.PI * 5 + 1) * (1 - 0.5 * tie) + 0.05 * s]; }, 16, 12, { color: col });
  for (const s of [-1, 1]) B.tube('leather', Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [s * (X - 0.14) + Math.cos(a) * 0.17, h * 0.34 + 0.05 * Math.cos(a) * s, Math.sin(a) * 0.15, 0.028]; }), 5, { color: [0.36, 0.06, 0.07] }); // tied with a red cord, as in the opera house
  for (const [c, wd, dp, z] of [[-1.05, 1.62, 0.78, -0.06], [1.08, 1.55, 0.7, -0.06], [0.02, 1.5, 0.62, -0.12]]) B.surf('velvet', (u, v) => { const q = (0.5 - u) * 2, t = 1 - v, sag = 1 - q * q; return [c + q * wd / 2, h + 0.05 - t * (0.16 + dp * sag), z - 0.22 * Math.sin(t * Math.PI * 0.9) * sag - 0.04 * Math.abs(Math.sin(t * 13)) * sag]; }, 12, 9, { color: p => mul(SHEET, 1.02 - 0.3 * Math.abs(Math.sin((h - p[1]) * 14))) });
}
/** One more sheet, slung under the ceiling between two beams. Something long is lying in it. */
function slungsheet(P) {
  const { B, w, d } = P, bump = (x, c, r) => Math.exp(-(((x - c) / r) ** 2)), f = (x, z) => { const q = 1 - (2 * z / d) ** 2; return 1.22 - 0.3 * q - 0.65 * bump(z, 0, 0.55) * (0.62 + 0.2 * bump(x, 0.95, 0.3) + 0.14 * bump(x, -0.2, 0.5) + 0.12 * bump(x, -1.25, 0.2)) * smooth((1.7 - Math.abs(x)) / 0.5) - 0.02 * Math.sin(x * 14 + z * 3) * q; };
  B.surf('velvet', (u, v) => { const x = (u - 0.5) * w, z = (v - 0.5) * d; return [x, f(x, z), z]; }, 26, 18, { color: p => mul(SHEET, 0.66 + 0.2 * Math.sin(p[0] * 14 + p[2] * 3)) });
}

/** Pip at nine. Her father ordered the biggest frame in the house in 1926, and the painter has done everything but the face. In the morning it is there. */
const nine = done => (g, W, H) => {
  const r = g.createRadialGradient(W * 0.42, H * 0.36, 10, W / 2, H * 0.45, H * 0.72); r.addColorStop(0, '#6d6a86'); r.addColorStop(0.5, '#343a5c'); r.addColorStop(1, '#0d0f1c'); g.fillStyle = r; g.fillRect(-3, -3, W + 6, H + 6);
  const at = person(g, { ...PEOPLE.pip, top: '#c8b98e', trim: '#8c2a32' }, W * 0.5, H * 1.5, H * 1.36, { head: 1.28, hands: 'front', mouth: 0.8 }), [fx, fy, fw] = at.face, fh = fw * 1.65;
  if (!done) { g.save(); g.beginPath(); g.ellipse(fx, fy + fh * 0.04, fw * 0.98, fh * 0.92, 0, 0, 7); g.fillStyle = '#e4d9bc'; g.fill(); g.clip(); specks(g, W, H, 60, 'rgba(120,96,60,.12)', 1, 5, 5); g.strokeStyle = 'rgba(40,34,40,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(fx + 2, fy - fh); g.lineTo(fx - 2, fy + fh); g.moveTo(fx - fw, fy + 3); g.quadraticCurveTo(fx, fy + 9, fx + fw, fy + 1); g.moveTo(fx - fw * 0.4, fy + fh * 0.62); g.lineTo(fx + fw * 0.4, fy + fh * 0.6); g.stroke(); g.restore(); } // where the eyes would go, and the mouth
  varnish(g, W, H, 0.5, 21);
};
function pipnine(P) {
  const { B, w, h, d } = P, z = d / 2, fw = 0.3, pw = w - fw * 2, ph = h - fw * 2, gold = [1.0, 0.76, 0.46];
  B.at({ y: h / 2, rz: -1.2, z: -0.02 }, () => { B.card('paint', P.paint('hb_nine', 232, 264, nine(false)), 0, 0, z - 0.02, pw, ph); frame(B, 'brass', 0, 0, z, pw - 0.04, ph - 0.04, fw + 0.02, 0.2, { color: gold }); frame(B, 'brass', 0, 0, z - 0.03, pw - 0.06, ph - 0.06, 0.06, 0.06, { prof: 'thin', color: mul(gold, 1.25) });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let k = 0; k < 3; k++) B.pillow('brass', sx * (pw / 2 + 0.13 + 0.02 * k), sy * (ph / 2 + 0.13 + 0.02 * k), z - 0.2 - 0.02 * k, 0.42 - k * 0.12, 0.42 - k * 0.12, 0.1, { e: 0.9, nu: 10, nv: 5, color: mul(gold, 0.8 + k * 0.25) });
    for (const s of [-1, 1]) B.tube('brass', [[0, ph / 2 + 0.2, z - 0.2, 0.09], [s * 0.4, ph / 2 + 0.33, z - 0.2, 0.08], [s * 0.72, ph / 2 + 0.2, z - 0.18, 0.055], [s * 0.95, ph / 2 + 0.3, z - 0.16, 0.012]], 8, { color: gold });
    B.pillow('brass', 0, ph / 2 + 0.27, z - 0.22, 0.36, 0.3, 0.14, { e: 1, nu: 12, nv: 7, color: mul(gold, 1.2) });
    const q = P.paint('hb_nineplate', 120, 32, (g, W, H) => { g.fillStyle = '#b39a5c'; g.fillRect(-3, -3, W + 6, H + 6); specks(g, W, H, 20, 'rgba(30,20,10,.3)', 1, 5, 9); write(g, WORLD_TEXT.grand.nine, W / 2, 24, 20, { align: 'center', color: '#1c120c', width: 3 }); }); B.card('paint', q, 0, -ph / 2 - 0.14, z - 0.225, 0.84, 0.224); });
  P.lamp(0, h * 0.72, -1.5, [1, 0.8, 0.52], 2.4, 6.5, 0); P.lamp(0, h * 0.62, -1.7, [0.34, 0.48, 1], 1.5, 6, 0);
  P.when(S => !!S.flags.morning, m => { if (m) P.repaint('hb_nine', nine(true)); });
  P.update(S => { if (S.light(P.room) !== 'on') S.hint(P.pos[0], P.pos[1] + 2.4, P.pos[2] + 2.4, 0x9dbcff, 7, 6.5, true); });
}
export default { stairpaper, bellrow, sagpipes, countdown, falltub, rubble, crowd, sheetarch, slungsheet, pipnine };
