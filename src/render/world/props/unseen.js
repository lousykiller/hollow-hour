// The house changes when nobody looks. Everything here follows state.shift[room]: small, quiet, never solid, never a clue. unseen(models) hangs these changes on finished models.
import { strings } from './strings.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { write } from '../paint.js';
import { TOYS } from './childhood_toys.js';
import { soupbowl } from './childhood_shared.js';
import { bowl, spoon } from './below_kit.js';
import { bushPerson } from './grounds_kit.js';
const TAU = Math.PI * 2, T = WORLD_TEXT.unseen, SHEET = [0.44, 0.45, 0.5], PALE = p => [1.9, 1.84, 1.7];

/** Like P.shift, for things that are not where their prop is. spots: [[x, y, z], ...] in the prop's space; all of them must be out of this player's view. */
export function away(P, spots, r, fn) {
  const a = P.ry * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), W = spots.map(([x, y, z]) => [P.pos[0] + x * c + z * s, P.pos[1] + y, P.pos[2] - x * s + z * c]); let last, first = true;
  P.update(S => { const v = S.shift; if (!first && v === last) return; if (!first && !S.snap && !S.fresh && W.some(p => S.sees(p[0], p[1], p[2], r))) return; fn(v); last = v; first = false; });
}
/** One thing that is not there until the house has shifted n times. */
const from = (P, n, at, r, draw, o = {}) => { const node = P.part('', at, draw, { ...o, hidden: true }); away(P, [at], r, v => { node.visible = v >= n; }); return node; };
/** A shoe print, toe toward -Z. The colour comes from the card. */
const shoe = P => P.paint('u_shoe', 28, 72, (g, W, H) => { g.fillStyle = '#fff'; for (const [y, a, b] of [[0.27, 0.34, 0.24], [0.48, 0.2, 0.16], [0.8, 0.25, 0.15]]) { g.beginPath(); g.ellipse(W / 2, H * y, W * a, H * b, 0, 0, 7); g.fill(); } g.clearRect(0, H * 0.615, W, H * 0.035); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { g.globalAlpha = 0.5; g.beginPath(); g.arc((i * 37) % W, (i * 53) % H, 1 + (i % 3), 0, 7); g.fill(); } });
/** Prints on the floor: list of [x, z, yaw, side, length]. Yaw 0 walks toward -Z. */
const prints = (P, b, list, color, y = 0.014) => { const r = shoe(P); for (const [x, z, yaw, side, L = 0.3] of list) b.at({ x: x + Math.cos(yaw) * side * L * 0.32, y, z: z - Math.sin(yaw) * side * L * 0.32, ry: yaw * 180 / Math.PI - side * 7 }, () => b.flatCard('decal', r, 0, 0, 0, L * 0.39, L, { color })); };
/** Threads that have been let go: they lie where they fell. ends: [[x, y, z], ...] */
const slack = (b, ends, floor) => ends.forEach(([x, y, z], i) => { const pts = Array.from({ length: 15 }, (_, k) => { const t = k / 14, a = i * 2.3 + t * 5.2, r = 0.1 + t * 0.42; return [x + Math.sin(a) * r * t, Math.max(floor(x + Math.sin(a) * r * t, z + Math.cos(a) * r * t), y * (1 - t * 3)) + 0.008, z + Math.cos(a) * r * t, 0.0032]; }); b.tube('linen', pts, 3, { color: PALE }); });

// ---- East Hall: each time, one figure fewer. What it stood on is still there, the same size, so the way past does not change.
const GONE = { easthall_sheeted_4: 1, easthall_sheeted_3: 2, easthall_sheeted_2: 3 };
function porter(b, w, h, d) { // a tall hooded hall chair, the kind a doorman sleeps in. Empty.
  const X = w / 2 - 0.04, Z = d / 2 - 0.05, OAK = p => { const k = 0.55 + 0.45 * Math.min(1, p[1] / 0.5); return [0.5 * k, 0.36 * k, 0.3 * k]; }, OX = p => { const k = 0.75 + 0.3 * Math.sin(p[0] * 31) * Math.sin(p[1] * 27); return [0.3 * k, 0.05 * k, 0.06 * k]; };
  for (const s of [-1, 1]) { b.tube('wood', [[s * (X - 0.05), 0, -Z + 0.03, 0.02], [s * (X - 0.02), 0.14, -Z + 0.05, 0.036], [s * (X - 0.05), 0.36, -Z + 0.06, 0.028]], 6, { color: OAK }); b.tube('wood', [[s * (X - 0.02), 0, Z, 0.024], [s * (X - 0.05), 0.36, Z - 0.04, 0.03]], 6, { color: OAK });
    b.at({ x: s * (X - 0.02), ry: 90 }, () => b.cut('wood', [[-Z, 0.34], [Z - 0.08, 0.34], [Z - 0.06, 0.62], [Z - 0.2, 0.7], [0.12, 0.66], [-0.06, h * 0.62], [0.16, h * 0.82], [0.1, h * 0.95], [-Z, h * 0.97]].map(([x, y]) => [x, y]), -0.02, 0.02, { color: OAK })); }
  b.bevel('wood', -X, 0.33, -Z, X, 0.4, Z, 0.015, { color: OAK }); b.pillow('velvet', 0, 0.44, -0.03, X * 1.85, 0.12, Z * 1.8, { e: 0.35, nu: 14, nv: 6, color: OX, f: p => [p[0], p[1] - 0.045 * Math.exp(-((p[0] / 0.16) ** 2) - (((p[2] + 0.04) / 0.16) ** 2)), p[2]] }); // still dented
  const arch = k => [[-X * k, 0.38], [X * k, 0.38], ...Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI; return [Math.cos(a) * X * k, h * (0.8 + 0.02 * (1 - k)) + Math.sin(a) * h * 0.18 * k]; })]; b.cut('wood', arch(1), Z - 0.035, Z, { color: OAK, round: true }); b.cut('velvet', arch(0.86), Z - 0.06, Z - 0.034, { color: OX, back: true });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3 - (r % 2); i++) b.lathe('brass', (i - (2 - (r % 2)) / 2) * 0.2, 0.68 + r * h * 0.13, Z - 0.062, [[0.012, -0.006], [0, 0.006]], 5, { color: [0.6, 0.5, 0.4] });
  b.surf('wood', (u, v) => { const a = u * Math.PI, q = 1 - v; return [Math.cos(a) * X, h * 0.8 + Math.sin(a) * h * 0.18, Z - 0.02 - q * 0.44 * (0.72 + 0.28 * Math.sin(a))]; }, 12, 2, { color: OAK }); b.surf('velvet', (u, v) => { const a = (1 - u) * Math.PI, q = 1 - v; return [Math.cos(a) * X * 0.95, h * 0.795 + Math.sin(a) * h * 0.17, Z - 0.02 - q * 0.43 * (0.72 + 0.28 * Math.sin(a))]; }, 12, 2, { color: OX }); // the hood
}
const puddle = (x, z) => { const a = Math.atan2(x, z), r = Math.hypot(x, z) / (0.62 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7)); if (r > 1) return 0.004; const f = Math.abs(Math.sin(a * 6 + r * 7)) * 0.05 + Math.abs(Math.sin(x * 17 + z * 9)) * 0.035; return 0.012 + (f + 0.13 * Math.exp(-r * r * 7)) * (1 - r ** 3); };
function sheetedUnseen(P) {
  const { h, w, d } = P, body = P.parts.body, like = P.o.like, n = GONE[P.id]; if (like === 'chair') return;
  const k = h / 1.75, bow = { bow: 0.17, reach: 0.02, child: 0.03 }[like] ?? 0.05, tilt = { bow: 0.1, reach: -0.03, child: 0.05 }[like] ?? 0.03, sh = (like === 'child' ? 0.27 : 0.28) * k * 0.82;
  const ties = [[tilt * k * 0.96, h - 0.005, -bow * k], [-sh, h * 0.775, 0], [sh, h * 0.775, 0]]; if (like === 'reach') ties[2] = [0.1, h * 0.74 + 0.03, -0.38];
  const held = strings(P, ties, 4.3, { name: 'threads' }); P.update(() => { if (!body.visible) return; held.rotation.y = body.rotation.y; held.position.copy(body.position); });
  if (!n) return;
  const seat = P.part('seat', [0, 0, 0], b => porter(b, w, h, d), { hidden: true }), fallen = P.part('fallen', [0.05, 0, -d / 2 - 0.2], b => {
    b.surf('linen', (u, v) => { const a = u * TAU, r = (1 - v) * (0.62 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7)), x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, v === 0 ? 0.006 : puddle(x, z), z]; }, 44, 9, { color: p => { const q = 0.55 + Math.min(0.42, p[1] * 5); return SHEET.map(c => c * q); } });
    slack(b, [[0, 0.16, 0], [-0.22, 0.09, 0.1], [0.2, 0.09, -0.12]], puddle);
  }, { hidden: true, ry: P.rnd(-40, 40) });
  P.shift(v => { const off = v >= n; body.visible = held.visible = !off; seat.visible = fallen.visible = off; }, { r: 1.25, y: h / 2 });
}

// ---- Suet: no child goes hungry
function bellUnseen(P) { // bells for rooms where nobody is left to ring. They swing without a sound; the last is the name somebody scratched out.
  const order = [4, 6, 8]; let n = 0; P.shift(v => { n = v; }, { r: 1.1 }); P.update(S => { for (let i = 0; i < 3 && i < n; i++) P.parts['b' + order[i]].rotation.z += 0.42 * Math.sin(S.t * 2.5 + i * 1.3); });
}
function ki_places(P) { // supper laid along the skirting, for whoever is small enough
  for (let i = 0; i < 3; i++) from(P, i + 1, [(1 - i) * 0.42, 0, 0], 0.4, b => { bowl(b, 0, 0.004, 0, 0.085, [0.8, 0.77, 0.68], 11); spoon(b, 0.13, 0.004, 0.02, 8 - i * 9); b.flatCard('decal', P.paint('u_mat', 64, 44, (g, W, H) => { g.fillStyle = 'rgba(150,60,54,.85)'; g.fillRect(2, 2, W - 4, H - 4); g.strokeStyle = 'rgba(214,202,170,.8)'; g.lineWidth = 2; for (let x = 8; x < W; x += 10) { g.beginPath(); g.moveTo(x, 3); g.lineTo(x, H - 3); g.stroke(); } g.setLineDash([4, 3]); g.strokeRect(4, 4, W - 8, H - 8); }), 0.03, 0.006, 0, 0.36, 0.25); if (i === 2) b.lathe('leather', 0, 0.035, 0, [[0.07, 0], [0, 0.003]], 10, { color: [0.5, 0.2, 0.06] }); });
}
function ce_prints(P) { // out of the coal heap, one aisle further every time. They always stop with the feet together.
  const walk = (a, z0, len, seed) => b => { const n = Math.round(len / 0.44), out = []; for (let i = 0; i <= n; i++) { const x = a - i * 0.44; out.push([x, z0 + 0.1 * Math.sin(i * 0.9 + seed), Math.PI / 2 + 0.12 * Math.cos(i * 0.9 + seed), i % 2 ? 1 : -1, 0.4]); } prints(P, b, out, [0.2, 0.2, 0.215]); }, stop = (x, z) => b => prints(P, b, [[x, z, Math.PI / 2, 1, 0.4], [x, z, Math.PI / 2, -1, 0.4]], [0.3, 0.3, 0.32]);
  const legs = [[0, 2.2], [-2.64, 2.2], [-5.28, 1.76]]; legs.forEach(([x, len], i) => { const w = P.part('', [0, 0, 0], walk(x, 0, len, i), { hidden: true }), s = P.part('', [0, 0, 0], stop(x - len - 0.44, 0), { hidden: true }); away(P, [[x - len / 2, 0, 0]], 1.5, v => { w.visible = v > i; s.visible = v === i + 1 || (i === 2 && v > 2); }); });
}

// ---- Nettle: I will never take my eyes off her
function pramUnseen(P) { const b = P.parts.baby, y = b.position.y, z = b.position.z; P.shift(v => { b.visible = v < 3; b.position.y = y + [0, 0.1, 0.13][Math.min(2, v)]; b.position.z = z - [0, 0.02, 0.24][Math.min(2, v)]; b.rotation.x = [0, 0.1, -0.12][Math.min(2, v)]; }); } // it sits up. It leans out. It gets down
function wh_doll(P) { const n = P.part('doll', [0, 0, 0], b => { b.at({ s: 1.05 }, () => TOYS.doll(b, [0.6, 0.55, 0.45])); }, { hidden: true, ry: -12 }), s = strings(P, [[0, 0.46, 0], [-0.1, 0.13, -0.05], [0.1, 0.13, -0.05]], 3.75); s.visible = false; P.shift(v => { n.visible = s.visible = v >= 3; }, { r: 0.6 }); }
function nu_puppet(P) { // on top of the toy shelf. The threads have the weight of her now
  const lift = [0, 0.035, 0.12, 0.24]; let n = 0; const d = P.part('doll', [0, 0, 0], b => { b.at({ s: 0.95 }, () => TOYS.doll(b, [0.2, 0.26, 0.4])); strings(P, [[0.012, 0.42, 0], [-0.1, 0.12, -0.05], [0.1, 0.12, -0.05]], 2.85, { r: 0.0022 }); });
  P.shift(v => { n = Math.min(3, v); d.position.y = lift[n]; d.rotation.x = n > 1 ? 0.12 : 0; }, { r: 0.7 }); P.update(S => { d.rotation.z = (S.dist < 1.6 ? 0.006 : 0.02) * n * Math.sin(S.t * 1.1); });
}
function bedUnseen(P) { const at = { 2: 1, 3: 2, 1: 3 }[P.o.i ?? 0], { made, used, lump } = P.parts; if (!at) return; let slept = false; P.shift(v => { slept = v >= at; }, { r: 1 }); P.update(() => { if (slept) { made.visible = lump.visible = false; used.visible = true; } }); } // one more slept in
const teaUnseen = P => { strings(P, [[0.16, 0.55, -0.62], [0.05, 0.24, -0.66], [0.27, 0.24, -0.66]], 4.3, { r: 0.0022 }); };

// ---- Pip: she wants it to be morning. The fleet has turned for the door.
function boatsUnseen(P) {
  const head = [78, 100, 92, 80, 88], door = [-0.4, 9.5], go = (i, v) => { const k = [0, 0.18, 0.5, 0.93][v], z = door[1] * k - i * 0.42 + 0.2 * (v === 1 ? 1 : 0) + (v === 3 ? 0 : 0.2), x = door[0] * k + 0.1 * Math.sin(i * 2.1 + v); return [x, z]; };
  for (let i = 0; i < 5; i++) { const n = P.parts['b' + i], x = n.position.x, z = n.position.z, spots = [[x, 0, z], ...[1, 2, 3].map(v => { const q = go(i, v); return [q[0], 0, q[1]]; })];
    away(P, spots, 0.3, v => { v = Math.min(3, v); if (!v) { n.position.x = x; n.position.z = z; n.rotation.y = 0; return; } const q = go(i, v); n.position.x = q[0]; n.position.z = q[1]; n.rotation.y = (-90 - head[i] + 9 * Math.sin(i * 3 + v)) * Math.PI / 180; }); }
}

// ---- Gerald: five hours, by his watch. Somebody keeps sending soup up.
function de_supper(P) { for (let i = 0; i < 3; i++) from(P, i + 1, [(i - 1) * 0.36, 0, (i % 2) * 0.1], 0.35, b => { soupbowl(b, 0, 0.004, 0, 1.25, true); b.lathe('leather', 0, 0.05, 0, [[0.1, 0], [0, 0.004]], 12, { color: [0.46, 0.2, 0.07] }); }, { ry: i * 50 }); }

// ---- Odette: the gown
function gownUnseen(P) {
  const g = P.parts.gown, H = P.h, s = strings(P, [[0, H * 0.985, 0], [-0.2, H * 0.875, 0], [0.2, H * 0.875, 0]], 4.3); s.visible = false; let n = 0;
  P.shift(v => { n = v; g.visible = v < 3; s.visible = v === 2; }, { r: 1.3 }); P.update(S => { if (n === 1) g.rotation.y = Math.PI * 0.86; if (n === 2) { g.position.y = 0.13; g.rotation.y = 0.04 * Math.sin(S.t * 0.7); } }); // her back to you; then clear of the stand; then not there
}
function od_laid(P) { // laid out on the couch, as you lay out a dress for somebody
  const c = p => { const k = 0.75 + 0.3 * Math.sin(p[0] * 34 + p[2] * 9); return [0.34 * k, 0.24 * k, 0.5 * k]; }, n = P.part('laid', [0, 0, 0], b => {
    b.surf('velvet', (u, v) => { const q = (u - 0.5) * 2, w = v > 0.62 ? 0.17 - 0.05 * Math.sin((v - 0.62) / 0.38 * Math.PI) : 0.13 + 0.24 * (1 - v / 0.62), x = 0.62 - v * 1.2; return [x, 0.05 * (1 - q * q) + 0.012 * Math.sin(q * 11) * (1 - v) + 0.006, q * w]; }, 18, 16, { color: c }); for (const s of [-1, 1]) b.surf('velvet', (u, v) => { const q = (u - 0.5) * 2; return [-0.5 + v * 0.34 + q * 0.05, 0.05 + 0.035 * (1 - q * q) - v * 0.03, s * (0.15 + v * 0.1 + 0.02 * Math.sin(v * 9)) + q * 0.03]; }, 6, 6, { color: [0.42, 0.32, 0.6], both: true });
    b.tube('lacquer', Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return [-0.5 + Math.cos(a) * 0.07, 0.07, Math.sin(a) * 0.09, 0.011]; }), 5, { color: [0.86, 0.8, 0.8] }); slack(b, [[-0.5, 0.09, 0]], () => 0.05); }, { hidden: true }); P.shift(v => { n.visible = v >= 3; }, { r: 0.9 });
}

// ---- Latch: no guest leaves without a proper goodnight. Somebody has been at the books on the reading table.
function li_spell(P) {
  const words = T.shelf, abc = [...new Set(words.join('').replace(/ /g, ''))], cell = 26, pic = P.paint('u_spines', cell * abc.length, 34, (g) => abc.forEach((c, i) => write(g, c, i * cell + cell / 2, 27, 21, { align: 'center', color: '#fff', width: 3, wobble: 0.2 }))), W = 0.064, base = [...words[0].replace(/ /g, '')], all = [...base, ...words[3].replace(/ /g, '').slice(base.length)];
  const pal = [[0.34, 0.06, 0.05], [0.07, 0.12, 0.26], [0.1, 0.2, 0.12], [0.4, 0.22, 0.07], [0.24, 0.05, 0.13], [0.2, 0.12, 0.07]], books = all.map((ch, i) => { const k = abc.indexOf(ch), h = 0.225 + 0.012 * ((i * 5) % 4), r = [pic[0] + (pic[2] - pic[0]) * k / abc.length, pic[1], pic[0] + (pic[2] - pic[0]) * (k + 1) / abc.length, pic[3]], c = i < base.length ? pal[(i * 5) % 6] : [0.5, 0.44, 0.32];
    return P.part('', [0, 0, 0], b => { b.bevel('leather', -W / 2 + 0.002, 0, -0.08, W / 2 - 0.002, h, 0.08, 0.006, { color: c }); b.box('parchment', -W / 2 + 0.008, h - 0.006, -0.078, W / 2 - 0.008, h + 0.001, 0.07, { color: [0.6, 0.53, 0.42], skip: 'xXyzZ' }); b.card('decal', r, 0, h - 0.055, 0.0815, 0.058, 0.076, { flip: true, color: [0.85, 0.72, 0.42] }); for (const y of [0.03, h * 0.46]) b.box('brass', -W / 2 + 0.002, y, 0.08, W / 2 - 0.002, y + 0.006, 0.0812, { color: [0.6, 0.5, 0.36], skip: 'xXyYz' }); }, { hidden: i >= base.length }); });
  P.shift(v => { const w = words[Math.min(3, v)], n = w.length, free = books.map((b, i) => i); let x = -(w.replace(/ /g, '').length * W + (w.match(/ /g) || []).length * 0.035) / 2; for (const b of books) b.visible = false; for (let i = 0; i < n; i++) { if (w[i] === ' ') { x += 0.035; continue; } const at = free.findIndex(q => all[q] === w[i]), b = books[free.splice(at, 1)[0]]; b.visible = true; b.position.x = x + W / 2; b.rotation.z = 0; x += W; } }, { r: 0.6, y: 0.12 });
}

// ---- The party: dust on the ballroom floor, and who danced in it
function ba_steps(P) {
  const ring = (R, n, ph) => b => { const L = []; for (let i = 0; i < n; i++) { const a = ph + i / n * TAU * 0.86, turn = a + Math.PI / 2 + 0.5 * Math.sin(i * 2.1); L.push([Math.sin(a) * R, Math.cos(a) * R, a - Math.PI / 2 + 0.3 * Math.sin(i * 1.7), i % 2 ? 1 : -1, 0.3], [Math.sin(a) * (R - 0.42), Math.cos(a) * (R - 0.42), turn, i % 2 ? -1 : 1, 0.23]); } prints(P, b, L, [0.27, 0.27, 0.3]); };
  from(P, 1, [0, 0, 0], 2, ring(1.5, 14, 0.4)); from(P, 2, [-1.3, 0, 3.6], 1.7, ring(1.15, 11, 2.2)); from(P, 3, [2.3, 0, 2.2], 0.5, b => prints(P, b, [[0, 0, 0.9, 1, 0.17], [0, 0, 0.9, -1, 0.17]], [0.34, 0.34, 0.37])); // small shoes, side by side. Nobody asked her to dance
}

// ---- Alistair: I will not let you go
function ws_hand(P) { // a spare hand, left on the stool
  const C = p => { const k = 0.6 + 0.4 * Math.abs(Math.sin(p[0] * 60 + p[2] * 40)); return [0.62 * k, 0.5 * k, 0.36 * k]; }, hand = curl => b => {
    b.pillow('brass', 0, 0.026, 0.02, 0.105, 0.04, 0.12, { e: 0.5, nu: 10, nv: 5, color: C }); b.lathe('brass', 0, 0, 0, [[0, 0]], 3); b.at({ y: 0.027, z: 0.08, rx: 90 }, () => { b.lathe('brass', 0, 0, 0, [[0.034, 0], [0.03, 0.03], [0.042, 0.045], [0.042, 0.06], [0.026, 0.066], [0.026, 0.11], [0, 0.11]], 10, { color: C }); }); for (let i = 0; i < 3; i++) b.tube('iron', [[(i - 1) * 0.012, 0.03, 0.18, 0.004], [(i - 1) * 0.03, 0.02, 0.23, 0.003], [(i - 1) * 0.045, 0.006, 0.25 + i * 0.01, 0.002]], 3, { color: [0.6, 0.55, 0.6] });
    for (let f = 0; f < 5; f++) { const th = f === 4, len = th ? [0.045, 0.036] : [0.048, 0.036, 0.026].map(q => q * [0.95, 1.08, 1, 0.8][f]); let a = -0.06, y = 0.03, z = th ? 0.02 : -0.035, x = th ? 0.055 : (f - 1.5) * -0.027; const pts = [[x, y, z, 0.012]]; len.forEach((l, j) => { a += curl * (th ? 0.9 : [1.0, 1.45, 1.1][j]) + 0.1; const fx = th ? 0.75 - curl * 0.9 : (f - 1.5) * -0.1 * (1 - curl); x += fx * l; y += Math.sin(a) * l; z -= Math.cos(a) * l; pts.push([x, y, z, j === len.length - 1 ? 0.007 : 0.0105]); }); b.tube('brass', pts, 5, { color: C }); for (const q of pts.slice(0, -1)) b.pillow('brass', q[0], q[1], q[2], 0.028, 0.028, 0.026, { e: 1, nu: 6, nv: 4, color: [0.5, 0.4, 0.3] }); }
  }, button = b => { b.at({ x: 0, y: 0.05, z: -0.005, rx: -8 }, () => { b.lathe('lacquer', 0, 0, 0, [[0.024, 0], [0.026, 0.006], [0.02, 0.009], [0, 0.006]], 12, { color: [0.95, 0.66, 0.1] }); for (const s of [-1, 1]) b.lathe('soot', s * 0.006, 0.0085, 0, [[0.003, 0], [0, 0.0005]], 5); }); };
  const pose = [[0, 0], [0.12, 0], [0.42, 1], [1, 1]].map(([c, by], i) => i ? P.part('', [0, 0, 0], b => { hand(c)(b); if (by) button(b); }, { hidden: true, ry: 28 }) : null); P.shift(v => { pose.forEach((n, i) => { if (n) n.visible = i === Math.min(3, v); }); }, { r: 0.5, y: 0 }); // open. Then a yellow button in the palm. Then closed
}

// ---- Thorne: so no one is ever lost
function hedgeGuest(P) { // somebody clipped into the hedge itself, a little further out each time. No collider: at most a forearm's length off the leaves
  const n = P.part('guest', [0, 0, 0.4], b => bushPerson(P, { h: 1.85, hat: P.o.hat, holds: null, point: P.o.point ?? 86, detail: 4 }), { hidden: true }); P.shift(v => { n.visible = v > 0; n.position.z = [0.4, 0.16, 0.0, -0.13][Math.min(3, v)]; n.rotation.y = [0, 0, 0.2, 0.45][Math.min(3, v)] * (P.o.point > 0 ? -1 : 1); }, { r: 1.5 });
}
function gh_hands(P) { // from outside. Breath, then a palm, then somebody looking in
  const DARK = 'rgba(10,16,34,.9)', mist = (g, W, H, y, k) => { const r = g.createRadialGradient(W / 2, H * y, 6, W / 2, H * y, W * 0.56); r.addColorStop(0, `rgba(196,212,240,${k})`); r.addColorStop(0.6, `rgba(180,200,234,${k * 0.6})`); r.addColorStop(1, 'rgba(170,190,230,0)'); g.fillStyle = r; g.fillRect(-3, -3, W + 6, H + 6); };
  const palm = P.paint('u_palm', 84, 104, (g, W, H) => { mist(g, W, H, 0.5, 0.75); g.lineCap = 'round'; g.fillStyle = g.strokeStyle = DARK; g.beginPath(); g.ellipse(W * 0.5, H * 0.62, 13, 15, 0.1, 0, 7); g.fill(); for (const [x0, y0, x1, y1, w] of [[33, 56, 23, 35, 6.5], [38, 52, 34, 24, 7.5], [44, 52, 47, 23, 7.5], [50, 56, 59, 33, 7], [51, 70, 67, 58, 7.5]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } g.lineWidth = 1.6; for (const [x, l] of [[33, 0.9], [41, 0.97], [49, 0.86]]) { g.beginPath(); g.moveTo(x, H * 0.7); g.lineTo(x - 1, H * l); g.stroke(); } });
  const face = P.paint('u_face', 104, 112, (g, W, H) => { mist(g, W, H, 0.55, 0.85); g.fillStyle = DARK; for (const [x, y, a, b, q] of [[38, 47, 9, 6, 0.15], [66, 46, 9, 6, -0.1], [52, 63, 4, 9, 0], [51, 83, 9, 4, 0.1], [52, 26, 16, 4, 0]]) { g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); g.fill(); } });
  const C = [0.7, 0.8, 1.0]; from(P, 1, [0.32, 1.2, 0], 0.5, b => { b.card('decal', palm, 0, 0, 0, 0.27, 0.36, { color: C }); }, { rz: 9 }); from(P, 2, [-0.3, 1.27, 0], 0.5, b => { b.at({ ry: 180 }, () => b.card('decal', palm, 0, 0, 0, 0.27, 0.36, { color: C, flip: true })); }, { rz: -7 }); from(P, 3, [0.02, 1.56, 0], 0.6, b => { b.card('decal', face, 0, 0, 0, 0.42, 0.45, { color: C }); });
}

const OWN = { ki_places, ce_prints, wh_doll, nu_puppet, de_supper, od_laid, li_spell, ba_steps, ws_hand, gh_hands, mz_guest_1: hedgeGuest, mz_guest_2: hedgeGuest, mz_guest_3: hedgeGuest };
const AFTER = { sheeted: sheetedUnseen, bellboard: bellUnseen, pram: pramUnseen, littlebed: bedUnseen, teaparty: teaUnseen, boats: boatsUnseen, dressform: gownUnseen };
export function unseen(models) { const out = { ...models, ...OWN }; for (const k in AFTER) { const m = models[k]; out[k] = Object.assign(P => { m(P); AFTER[k](P); }, m); } return out; }
