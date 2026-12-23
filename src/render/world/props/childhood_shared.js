// Furniture types used by several rooms: wardrobe, toyshelf, desk, chest, trunk, kidportrait, chalkwall, bowl.
import { write, specks } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { fit, small, TAU, ROSE, CREAM, DUSK, GOLD, mul, grime, dot, eyes, TOYS, STILL, block, looking, visits, watchers } from './childhood_toys.js';
const T = WORLD_TEXT.childhood;
/** Paint for each room's furniture: [body, trim, inside, material]. */
const LOOK = { nursery: [[0.5, 0.46, 0.39], ROSE, [0.42, 0.17, 0.18], 'lacquer'], piproom: [[0.2, 0.27, 0.5], [0.86, 0.72, 0.5], [0.07, 0.09, 0.2], 'lacquer'], den: [[1.1, 0.85, 0.65], [1.3, 1, 0.75], [0.4, 0.3, 0.25], 'wood'], other: [[0.78, 0.5, 0.38], [1.1, 0.75, 0.55], [0.3, 0.2, 0.16], 'wood'] };
export const look = P => LOOK[P.room] || LOOK.other;
/** Sheet of paper with writing, lying flat or pinned. */
export const paper = (P, key, w, h, text, size, o = {}) => P.paint(key, w, h, (g, W, H) => { g.fillStyle = o.bg || '#d9c9a0'; g.fillRect(0, 0, W, H); specks(g, W, H, 14, 'rgba(110,70,30,.18)', 1, 7, w); g.strokeStyle = 'rgba(90,60,30,.3)'; g.strokeRect(1.5, 1.5, W - 3, H - 3); write(g, text, o.x ?? W / 2, o.y ?? size * 1.9, size, { align: o.align || 'center', lead: o.lead || 1.75, color: o.color, style: o.style, width: o.width, wobble: o.wobble ?? 0.4 }); o.more?.(g, W, H); });

/** Fine painted portrait of a child who came here on a dare. The eyes are left white: the irises are a moving part. */
const KIDS = [ // coat, hair, skin, hair shape, background
  ['#4b3a28', '#3a2415', '#c99a78', 'cap', '#39422f'], ['#7d3038', '#6b3a18', '#d6a98a', 'plaits', '#3b3346'], ['#2c4a5e', '#8a5a26', '#d9b08c', 'side', '#4a3a2c'],
  ['#a35a22', '#1f1510', '#7f5238', 'band', '#2f4346'], ['#5a6b2e', '#24170e', '#5e3b27', 'round', '#4a2f33'], ['#6a4b86', '#b98a3e', '#dcb596', 'fringe', '#2e3d33']];
function kid(g, W, H, i) {
  const [coat, hair, skin, cut, bg] = KIDS[i % 6], x = W / 2, gr = g.createRadialGradient(x, H * 0.42, 6, x, H * 0.5, H * 0.7); gr.addColorStop(0, bg); gr.addColorStop(1, '#0d0c0e'); g.fillStyle = gr; g.fillRect(0, 0, W, H); if (i === 6) return;
  const oval = (cx, cy, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); };
  if (cut === 'round') oval(x, H * 0.36, W * 0.33, W * 0.34, hair); if (cut === 'plaits') { oval(x, H * 0.38, W * 0.25, W * 0.29, hair); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) oval(x + s * W * 0.25, H * (0.5 + k * 0.065), 5.5 - k * 0.5, 5, hair); } if (cut === 'band' || cut === 'fringe') oval(x, H * 0.44, W * 0.27, W * 0.38, hair);
  g.fillStyle = coat; g.beginPath(); g.moveTo(W * 0.08, H); g.quadraticCurveTo(W * 0.12, H * 0.72, x, H * 0.7); g.quadraticCurveTo(W * 0.88, H * 0.72, W * 0.92, H); g.fill(); g.fillStyle = '#d8cfbb'; g.beginPath(); g.moveTo(x - 12, H * 0.71); g.lineTo(x, H * 0.82); g.lineTo(x + 12, H * 0.71); g.fill();
  g.fillStyle = skin; g.fillRect(x - 6, H * 0.58, 12, H * 0.15); oval(x, H * 0.44, W * 0.2, W * 0.255, skin); g.fillStyle = 'rgba(20,8,10,.35)'; g.beginPath(); g.ellipse(x + W * 0.06, H * 0.45, W * 0.16, W * 0.25, 0, -1.4, 1.5); g.fill();
  for (const s of [-1, 1]) { oval(x + s * 8.5, H * 0.43, 6.6, 7, 'rgba(30,14,16,.45)'); oval(x + s * 8.5, H * 0.43, 5, 5.2, '#efe8da'); oval(x + s * 11, H * 0.52, 4, 2.6, 'rgba(190,70,60,.35)'); g.strokeStyle = hair; g.lineWidth = 1.6; g.beginPath(); g.arc(x + s * 8.5, H * 0.415, 6.4, 3.6, 5.8); g.stroke(); }
  g.strokeStyle = '#5b2a26'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x - 4, H * 0.565); g.lineTo(x + 4, H * 0.565); g.stroke(); g.strokeStyle = 'rgba(60,25,20,.5)'; g.beginPath(); g.moveTo(x, H * 0.47); g.lineTo(x - 1.5, H * 0.51); g.stroke();
  g.fillStyle = hair; g.beginPath(); if (cut === 'cap') { g.fillStyle = '#5a4a38'; g.ellipse(x, H * 0.29, W * 0.24, H * 0.085, 0, 0, 7); g.ellipse(x - 3, H * 0.325, W * 0.22, H * 0.035, 0, 0, 7); } else if (cut === 'side') { g.ellipse(x - 2, H * 0.29, W * 0.21, H * 0.085, -0.2, 0, 7); } else if (cut === 'fringe') { g.ellipse(x, H * 0.31, W * 0.21, H * 0.085, 0, 0, 7); } else g.ellipse(x, H * 0.28, W * 0.19, H * 0.065, 0, 0, 7); g.fill(); if (cut === 'band') { g.fillStyle = '#d9a23a'; g.fillRect(x - W * 0.2, H * 0.32, W * 0.4, 4); }
  g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 0.6; for (let k = 0; k < 16; k++) { g.beginPath(); let a = (k * 37) % W, b = (k * 53) % H; g.moveTo(a, b); for (let j = 0; j < 4; j++) g.lineTo(a += 5 - (k * j) % 9, b += 6); g.stroke(); }
}

const wood = (P, x0, y0, z0, x1, y1, z1, r, c, m) => P.B.bevel(m || look(P)[3], x0, y0, z0, x1, y1, z1, r, { color: c });
const drawer = (P, x0, y0, x1, y1, z, c, knob = 1) => { wood(P, x0, y0, z - 0.014, x1, y1, z + 0.01, 0.007, c); if (knob === 2) for (const x of [x0 + (x1 - x0) * 0.25, x0 + (x1 - x0) * 0.75]) dotKnob(P, x, (y0 + y1) / 2, z - 0.014); else dotKnob(P, (x0 + x1) / 2, (y0 + y1) / 2, z - 0.014); };
const dotKnob = (P, x, y, z) => P.B.at({ x, y, z, rx: -90 }, () => P.B.lathe('brass', 0, 0, 0, [[0.008, 0], [0.008, 0.012], [0.016, 0.022], [0, 0.03]], 7));
const panelDoor = (b, m, x0, x1, y0, y1, z, c, trim) => { b.bevel(m, x0, y0, z, x1, y1, z + 0.03, 0.008, { color: c }); const p = 0.055, mid = y0 + (y1 - y0) * 0.42; for (const [a, d] of [[y0 + p, mid - p * 0.4], [mid + p * 0.6, y1 - p]]) b.bevel(m, x0 + p, a, z - 0.012, x1 - p, d, z + 0.005, 0.014, { color: trim }); };

export default {
  /** Wardrobe: crooked crown, two hinged doors that never quite shut, coats inside. Closes when somebody is hiding in it. */
  wardrobe(P) {
    const { B, w, h, d } = P, [c, tr, inn, m] = look(P), x = w / 2, z = d / 2, by = 0.13, top = h - 0.24, D = grime(c, 0, 1.2, 0.6);
    for (const s of [-1, 1]) { B.bevel(m, s < 0 ? -x : x - 0.045, by, -z + 0.03, s < 0 ? -x + 0.045 : x, top, z, 0.012, { color: D }); for (const k of [-1, 1]) B.post(m, s * (x - 0.08), 0, by, k * (z - 0.09), 0.06, 'bun', { color: tr }); }
    B.quad(m, [x, by, z - 0.02], [-w, 0, 0], [0, top - by, 0], { color: mul(inn, 0.6), cell: 0.8 }); B.bevel(m, -x, by, -z, x, by + 0.09, z, 0.014, { color: tr }); B.box(m, -x + 0.03, top - 0.03, -z + 0.03, x - 0.03, top, z, { color: mul(inn, 0.5) });
    B.bevel(m, -x - 0.03, top, -z - 0.03, x + 0.03, top + 0.06, z, 0.016, { color: tr }); const a = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 - 1; a.push([t * x, top + 0.06 + 0.17 * Math.cos(t * 1.45) ** 0.7 + (Math.abs(t) > 0.9 ? 0.03 : 0)]); } B.cut(m, [[-x, top + 0.05], ...a, [x, top + 0.05]], -z + 0.02, -z + 0.07, { color: c });
    B.at({ y: top + 0.14, z: -z + 0.018 }, () => { if (P.room === 'piproom') { for (const [sx, r] of [[0, 0.055], [-0.24, 0.03], [0.24, 0.03]]) B.cut('lacquer', Array.from({ length: 10 }, (_, i) => { const q = i / 10 * TAU, k = i % 2 ? r * 0.45 : r; return [sx + Math.sin(q) * k, Math.cos(q) * k]; }), -0.012, 0, { color: [0.9, 0.9, 0.95] }); } else { dot(B, 'brass', 0, 0, 0, 0.05, GOLD, 12, 0.012); dot(B, m, 0.018, 0.008, -0.013, 0.04, c, 10); } });
    B.tube('brass', [[-x + 0.05, top - 0.13, 0.05, 0.012], [x - 0.05, top - 0.13, 0.05, 0.012]], 5);
    const coats = [[0.05, 0.06, 0.1], [0.3, 0.05, 0.06], [0.1, 0.14, 0.08], [0.3, 0.24, 0.16]]; for (let i = 0; i < 4; i++) { const cx = -x + 0.2 + i * (w - 0.4) / 3, l = P.rnd(0.8, 1.15), y = top - 0.18; B.at({ x: cx, y, z: 0.06, ry: P.rnd(-14, 14) }, () => B.surf('velvet', (u, v) => { const q = u * TAU, k = 0.35 + 0.65 * Math.min(1, v * 5), f = 1 + 0.12 * Math.sin(q * 5) * v; return [Math.sin(q) * 0.1 * k * f, -l * v, Math.cos(q) * 0.19 * k * f]; }, 12, 5, { color: coats[(i + (P.w * 10 | 0)) % 4] })); }
    const hd = top - by - 0.1, hw = x - 0.05, door = s => P.part(s < 0 ? 'right' : 'left', [s * hw, by + 0.09, -z + 0.03], b => { const x0 = s > 0 ? -hw + 0.004 : 0, x1 = s > 0 ? 0 : hw - 0.004; panelDoor(b, m, x0, x1, 0.005, hd, -0.03, D, tr); b.at({ x: s > 0 ? x0 + 0.04 : x1 - 0.04, y: hd * 0.45, z: -0.032, rx: -90 }, () => b.lathe('brass', 0, 0, 0, [[0.012, 0], [0.01, 0.02], [0.022, 0.035], [0, 0.048]], 8)); if (P.id === 'pr_wardrobe' && s > 0) hem(b, x0 + 0.02); });
    const hem = (b, x0) => { b.surf('lacquer', (u, v) => [x0 - 0.02 + u * 0.09 + 0.02 * Math.sin(v * 5), 0.38 - v * 0.34, -0.036 - 0.03 * Math.sin(u * Math.PI) * (0.3 + v)], 4, 4, { color: [1.15, 0.72, 0.03] }); }; // a corner of yellow raincoat, caught in the door
    const L = door(1), R = door(-1), [X, , Z] = B.world(0, 0, 0); let open = 0, creak = 0.16; if (P.id === 'pr_wardrobe') P.lamp(0, 1.2, -z - 0.5, [1, 0.72, 0.4], 0.35, 2.2, 0);
    P.update(S => {
      const inside = Object.values(S.players).some(p => p.st === 'hidden' && Math.hypot(p.x - X, p.z - Z) < 1.3); let want;
      if (P.id === 'pr_wardrobe') { want = S.flags.wren_found ? 1.5 : 0.025; const q = S.t % 7; if (!S.flags.wren_found && q < 1.1 && !S.snap) want = 0.03 + 0.045 * Math.max(0, Math.sin(q * 17)) * (1.1 - q); } // knock, knock
      else { if (!looking(S, X, Z, 0.2)) creak = Math.min(0.62, creak + S.dt * 0.012); want = inside ? 0 : S.dist < 1.7 && !S.snap ? 0.1 : creak; } // opens a little more each time you turn your back
      open = S.snap ? want : open + (want - open) * Math.min(1, S.dt * (P.id === 'pr_wardrobe' && !S.flags.wren_found ? 30 : 3)); L.rotation.y = -open; R.rotation.y = open * 0.55;
    });
  },

  /** Toy shelves, packed. In the nursery nothing on them ever takes its eyes off the door, or, later, off you. */
  toyshelf(P) {
    const { B, w, h, d } = P, [c, tr, inn, m] = look(P), x = w / 2, z = d / 2, n = h > 1.2 ? 3 : 2, sh = (h - 0.07) / n, live = P.room === 'nursery', W = live ? watchers(P) : null;
    for (const s of [-1, 1]) B.at({ x: s * (x - 0.02) }, () => B.at({ ry: 90 }, () => B.cut(m, [[-z, 0], [-z + 0.06, 0], [0, 0.05], [z - 0.06, 0], [z, 0], [z, h], [-z, h]], -0.018, 0.018, { color: grime(c, 0, 0.6, 0.65) })));
    B.quad(m, [x, 0.05, z - 0.015], [-w, 0, 0], [0, h - 0.05, 0], { color: inn, cell: 0.7 }); for (let i = 0; i <= n; i++) B.bevel(m, -x, 0.05 + i * sh - 0.012, -z, x, 0.05 + i * sh + 0.012, z, 0.006, { color: c });
    const lip = Array.from({ length: 21 }, (_, i) => [x - 0.03 - i / 20 * (w - 0.06), h - 0.085 - 0.02 * Math.abs(Math.sin(i / 20 * Math.PI * Math.round(w * 5)))]); B.cut(m, [[-x + 0.03, h - 0.03], ...lip.reverse(), [x - 0.03, h - 0.03]], -z - 0.002, -z + 0.012, { color: tr });
    const seers = Object.keys(TOYS), quiet = Object.keys(STILL); let k = Math.floor(P.rnd(0, 6)), last = '';
    for (let r = 0; r < n; r++) { const y = 0.05 + r * sh + 0.012, tall = r === n - 1 ? sh - 0.1 : sh - 0.03, slots = Math.max(3, Math.round((w - 0.1) / 0.25)); for (let i = 0; i < slots; i++) { const px = -x + 0.05 + (i + 0.5) * (w - 0.1) / slots, see = (i + r) % 2 === 0; if (see) { const kind = seers[k++ % seers.length], s = Math.min(0.98, tall / 0.44) * P.rnd(0.9, 1.02), pz = -0.02; const tint = kind === 'doll' ? P.pick([ROSE, [0.2, 0.3, 0.42], [0.72, 0.6, 0.4]]) : undefined; if (W) W.add('t' + r + i, px, y, pz, b => small(() => TOYS[kind](b, tint, P)), s); else B.at({ x: px, y, z: pz, s, ry: P.rnd(-25, 25) }, () => small(() => TOYS[kind](B, tint, P))); } else { let kind = P.pick(quiet); if (kind === last) kind = quiet[(quiet.indexOf(kind) + 1) % quiet.length]; last = kind; B.at({ x: px, y, z: 0.02, s: Math.min(1, tall / 0.26), ry: kind === 'books' ? 0 : P.rnd(-30, 30) }, () => STILL[kind](B, undefined, P)); } } }
    const ty = 0.05 + n * sh + 0.013; B.at({ x: x - 0.17, y: ty, ry: 14 }, () => STILL.ark(B)); if (W) W.add('top', -x + 0.16, ty, 0, b => TOYS.owl(b), 0.9); else B.at({ x: -x + 0.16, y: ty, ry: -18 }, () => TOYS.rabbit(B));
  },

  /** Kneehole desk with leather top, drawers and whatever its owner left on it. */
  desk(P) {
    const { B, w, h, d } = P, [c, tr, inn, m] = look(P), x = w / 2, z = d / 2, pw = Math.min(0.36, w * 0.3);
    B.bevel(m, -x, h - 0.04, -z, x, h, z, 0.012, { color: tr }); B.surf('leather', (u, v) => [(u - 0.5) * (w - 0.14), h + 0.0015, (0.5 - v) * (d - 0.12)], 3, 2, { color: P.room === 'nursery' ? [0.42, 0.13, 0.14] : P.room === 'piproom' ? [0.1, 0.14, 0.34] : [0.06, 0.16, 0.11] });
    for (const s of [-1, 1]) { const a = s < 0 ? -x + 0.03 : x - pw - 0.03, b = a + pw; B.bevel(m, a, 0.1, -z + 0.03, b, h - 0.04, z - 0.02, 0.01, { color: grime(c, 0, 0.7, 0.6) }); for (let i = 0; i < 3; i++) { const y0 = 0.13 + i * (h - 0.2) / 3; drawer(P, a + 0.03, y0, b - 0.03, y0 + (h - 0.2) / 3 - 0.025, -z + 0.03, c); } for (const px of [a + 0.05, b - 0.05]) for (const pz of [-z + 0.08, z - 0.07]) B.post(m, px, 0, 0.1, pz, 0.035, 'bun', { color: tr }); }
    B.box(m, -x + pw, h - 0.13, z - 0.06, x - pw, h - 0.04, z - 0.03, { color: c }); drawer(P, -x + pw + 0.05, h - 0.125, x - pw - 0.05, h - 0.045, -z + 0.03, c);
    const scrap = P.paint('scrap', 56, 72, (g, W, H) => { g.fillStyle = '#d6c7a1'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(40,26,20,.7)'; g.lineWidth = 1.1; for (let i = 0; i < 9; i++) { g.beginPath(); for (let q = 7; q < (i === 8 ? 24 : 49); q += 2) g.lineTo(q, 11 + i * 6.6 + Math.sin(q * 1.9 + i * 3) * 1.4); g.stroke(); } });
    const kind = P.id === 'nu_desk' ? 'nanny' : P.id === 'pr_desk' ? 'pip' : 'any';
    if (kind !== 'pip') { for (const [px, pz, a] of [[-0.3, 0.05, 12], [-0.24, 0.0, -9], [0.3, -0.1, 24]]) B.at({ x: px * w, y: h, z: pz, ry: a }, () => B.flatCard('paint', scrap, 0, 0.004 + Math.abs(a) * 0.0001, 0, 0.17, 0.22)); B.lathe('glass', 0.36 * w, h, 0.12, [[0.035, 0], [0.04, 0.035], [0.018, 0.045], [0.02, 0.06]], 8, { color: [0.5, 0.6, 1] }); B.lathe('soot', 0.36 * w, h, 0.12, [[0.03, 0.002], [0.034, 0.028], [0, 0.028]], 8); B.tube('linen', [[0.36 * w, h + 0.03, 0.12, 0.003], [0.4 * w, h + 0.2, 0.15, 0.012], [0.42 * w, h + 0.28, 0.17, 0.002]], 4, { color: [1.6, 1.6, 1.6] }); }
    if (kind === 'any') { for (const [i, q] of [ROSE, [0.1, 0.2, 0.3], [0.32, 0.26, 0.1]].entries()) B.at({ x: -0.34 * w, y: h + i * 0.035, z: 0.13, ry: 10 - i * 13 }, () => { B.bevel('leather', -0.1, 0, -0.07, 0.1, 0.033, 0.07, 0.004, { color: q }); B.box('parchment', -0.097, 0.005, -0.072, 0.1, 0.028, 0.07, { color: [1.3, 1.25, 1.1] }); }); P.candle(0.27 * w, h, 0.18, { h: 0.12, lamp: 0.45, reach: 3.5 }); }
    if (kind === 'nanny') { // the count, the ruler, the cook's slip under a honey spoon
      B.flatCard('paint', paper(P, 'slip', 76, 92, T.slip, 9, { more: (g, W, H) => { const r = g.createRadialGradient(W * 0.72, H * 0.86, 1, W * 0.72, H * 0.86, 11); r.addColorStop(0, 'rgba(230,150,20,.95)'); r.addColorStop(1, 'rgba(180,90,10,.3)'); g.fillStyle = r; g.beginPath(); g.arc(W * 0.72, H * 0.86, 10, 0, 7); g.fill(); } }), 0, h + 0.006, -0.08, 0.2, 0.24);
      B.at({ x: -0.04, y: h, z: 0.13, ry: -5 }, () => { B.bevel('leather', -0.17, 0, -0.11, 0.17, 0.02, 0.11, 0.005, { color: [0.07, 0.07, 0.09] }); for (const s of [-1, 1]) B.at({ x: s * 0.082, y: 0.022, rz: s * -4 }, () => B.flatCard('paint', s < 0 ? paper(P, 'ledger', 72, 84, T.ledger, 8.5, { bg: '#e0d6bd' }) : scrap, 0, 0.008, 0, 0.155, 0.2)); });
      B.at({ x: 0.27, y: h + 0.004, z: -0.12, ry: 63 }, () => B.bevel('wood', -0.16, 0, -0.018, 0.16, 0.01, 0.018, 0.003, { color: [2.2, 1.7, 1] })); B.lathe('brass', -0.42, h, 0.1, [[0.05, 0], [0.012, 0.02], [0.03, 0.06], [0.042, 0.09], [0.012, 0.11], [0, 0.12]], 9);
    }
    if (kind === 'pip') { // stopped watch, the medicine tray, a boat half folded
      const face = P.paint('watch', 48, 48, (g, W) => { g.fillStyle = '#e9e0c6'; g.beginPath(); g.arc(24, 24, 23, 0, 7); g.fill(); g.strokeStyle = '#2a1c14'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.lineWidth = i % 3 ? 1 : 2.4; g.beginPath(); g.moveTo(24 + Math.sin(a) * 21, 24 - Math.cos(a) * 21); g.lineTo(24 + Math.sin(a) * 17, 24 - Math.cos(a) * 17); g.stroke(); } for (const [a, l, q] of [[3.117 / 12 * TAU, 10, 3], [7 / 60 * TAU, 16, 2]]) { g.lineWidth = q; g.beginPath(); g.moveTo(24, 24); g.lineTo(24 + Math.sin(a) * l, 24 - Math.cos(a) * l); g.stroke(); } });
      B.lathe('brass', 0, h, 0, [[0.055, 0], [0.062, 0.008], [0.058, 0.018]], 16); B.flatCard('paint', face, 0, h + 0.0195, 0, 0.104, 0.104); B.at({ x: 0, y: h + 0.02, z: 0.06, rx: -68 }, () => { B.lathe('brass', 0, -0.012, 0.055, [[0, 0], [0.06, 0], [0.062, 0.008], [0.045, 0.012], [0, 0.006]], 16); }); B.tube('brass', Array.from({ length: 9 }, (_, i) => [0.07 + i * 0.022, h + 0.004, -0.02 + Math.sin(i * 1.3) * 0.03, 0.004]), 4);
      B.at({ x: -0.4, y: h, z: 0.02, ry: 6 }, () => { B.bevel('brass', -0.19, 0, -0.14, 0.19, 0.012, 0.14, 0.006, { color: [0.75, 0.75, 0.8] }); T.medicine.forEach((t, i) => { const px = -0.12 + i * 0.115, q = [[0.24, 0.1, 0.03], [0.05, 0.15, 0.24], [0.16, 0.05, 0.2]][i], hh = [0.15, 0.12, 0.18][i]; B.lathe('lacquer', px, 0.012, 0.05, [[0.036, 0], [0.038, hh * 0.65], [0.014, hh * 0.8], [0.014, hh]], 9, { color: q }); B.lathe('wood', px, 0.012 + hh, 0.05, [[0.012, 0], [0.013, 0.02], [0, 0.021]], 6, { color: [2, 1.5, 1] }); B.card('paint', paper(P, 'med' + i, 36, 24, t, 9, { y: 16.5, color: '#5b1c1c' }), px, 0.055, 0.013, 0.055, 0.037); }); B.at({ x: 0.02, y: 0.016, z: -0.08, ry: 70 }, () => { B.pillow('brass', 0, 0.004, -0.06, 0.03, 0.01, 0.045, { nu: 7, nv: 4 }); B.tube('brass', [[0, 0.004, -0.04, 0.004], [0, 0.008, 0.08, 0.005]], 4); }); });
      boat(B, 0.42, h + 0.002, -0.08, 0.8, 40); B.at({ x: 0.4, y: h, z: 0.12 }, () => B.flatCard('paint', scrap, 0, 0.003, 0, 0.17, 0.22)); P.candle(0.25, h, 0.2, { h: 0.1, lamp: 0.5, reach: 3.5 });
    }
  },

  /** Round-topped toy chest. The lid of the nursery one lifts by itself, a little, until you come close. */
  chest(P) {
    const { B, w, h, d } = P, [c, tr, inn, m] = look(P), x = w / 2, z = d / 2, y = h * 0.62, mine = P.room === 'piproom', body = grime(c, 0, 0.4, 0.55);
    for (const [a, b, e, f] of [[-x, -z, x, -z + 0.035], [-x, z - 0.035, x, z], [-x, -z, -x + 0.035, z], [x - 0.035, -z, x, z]]) for (let i = 0; i < 2; i++) B.bevel(m, a, 0.04 + i * (y - 0.04) / 2, b, e, 0.036 + (i + 1) * (y - 0.04) / 2, f, 0.007, { color: i ? body : mul(c, 0.7) });
    B.box(m, -x + 0.03, 0.05, -z + 0.03, x - 0.03, 0.07, z - 0.03, { color: mul(inn, 0.5) }); B.bevel(m, -x - 0.015, 0, -z - 0.015, x + 0.015, 0.05, z + 0.015, 0.01, { color: tr }); for (const s of [-1, 1]) { B.bevel('brass', s * (x - 0.17) - 0.022, 0.05, -z - 0.008, s * (x - 0.17) + 0.022, y, -z + 0.004, 0.003, { color: mul(GOLD, 0.8) }); B.tube('brass', [[s * (x + 0.01), y * 0.62, -0.09, 0.01], [s * (x + 0.045), y * 0.5, 0, 0.012], [s * (x + 0.01), y * 0.62, 0.09, 0.01]], 5); }
    const arch = v => [Math.cos(v * Math.PI) * -z, Math.sin(v * Math.PI) ** 0.8 * (h - y)], lid = P.part('lid', [0, y, z], b => b.at({ z: -z }, () => { b.surf(m, (u, v) => { const [q, r] = arch(v); return [(u - 0.5) * 2 * (x + 0.012), r, q]; }, 1, 9, { color: p => mul(c, Math.floor((p[2] + z) / (d / 5)) % 2 ? 1 : 0.86) }); b.surf(m, (u, v) => { const [q, r] = arch(v); return [(0.5 - u) * 2 * x, r * 0.9, q * 0.94]; }, 1, 8, { color: mul(inn, 0.7) });
      for (const s of [-1, 1]) b.at({ x: s * (x + 0.004), ry: 90 }, () => b.cut(m, Array.from({ length: 10 }, (_, i) => arch(i / 9)), -0.01, 0.01, { color: tr }));
      for (const s of [-1, 1]) b.at({ x: s * (x - 0.17) }, () => b.surf('brass', (u, v) => { const [q, r] = arch(v); return [(u - 0.5) * 0.045, r * 1.012 + 0.003, q * 1.012]; }, 1, 9, { color: mul(GOLD, 0.8) })); }));
    if (mine) { lid.rotation.x = 1.75; B.card('decal', P.paint('pipname', 96, 40, g => write(g, T.toybox, 48, 33, 27, { style: 'chalk', align: 'center', color: '#cfe0ff', width: 3.5 })), 0, y * 0.55, -z - 0.003, 0.36, 0.15); B.at({ x: -0.25, y: y - 0.14, z: 0, ry: 160, rz: 10 }, () => TOYS.rabbit(B)); B.at({ x: 0.08, y: y - 0.1, z: -0.02, ry: 12 }, () => TOYS.bear(B)); B.at({ x: 0.3, y: y - 0.04, z: 0.03, ry: 40 }, () => STILL.ball(B)); B.at({ x: -0.05, y: y - 0.03, z: -0.17, ry: 75 }, () => STILL.train(B)); return; }
    B.bevel('brass', -0.05, y - 0.09, -z - 0.018, 0.05, y + 0.01, -z, 0.006, { color: GOLD }); dot(B, 'soot', 0, y - 0.045, -z - 0.02, 0.013, [0.3, 0.3, 0.3], 7);
    const peek = P.part('peek', [0.18, y + 0.02, -z + 0.12], b => eyes(b, 0, 0, 0, 0.04, 0.02, [0.3, 0.1, 0.02]), { hidden: true }); let o = 0;
    P.update(S => { const q = (S.t + 3) % 13, shy = S.dist < 2.6 || S.flags.nettle_rest, want = !shy && q < 5 ? 0.17 : 0; o += (want - o) * Math.min(1, S.dt * (want ? 1.2 : 14)); lid.rotation.x = o; peek.visible = o > 0.1; });
  },

  /** Steamer trunk with straps, brass corners and travel labels. */
  trunk(P) {
    const { B, w, h, d } = P, x = w / 2, z = d / 2, s0 = h * 0.62, c = P.pick([[0.24, 0.12, 0.07], [0.1, 0.16, 0.18], [0.22, 0.06, 0.07]]);
    B.bevel('leather', -x, 0.03, -z, x, s0, z, 0.02, { color: grime(c, 0, 0.4, 0.5) }); B.bevel('leather', -x - 0.005, s0 + 0.008, -z - 0.005, x + 0.005, h, z + 0.005, 0.035, { color: mul(c, 1.25) }); B.box('soot', -x + 0.01, s0 - 0.01, -z + 0.01, x - 0.01, s0 + 0.02, z - 0.01);
    for (const px of [-x * 0.55, x * 0.55]) { B.bevel('leather', px - 0.028, 0.02, -z - 0.012, px + 0.028, h + 0.008, z + 0.01, 0.006, { color: [0.4, 0.22, 0.1] }); B.bevel('brass', px - 0.036, s0 - 0.12, -z - 0.022, px + 0.036, s0 - 0.06, -z - 0.01, 0.005, { color: GOLD }); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const y of [0.05, h - 0.045]) B.pillow('brass', a * (x - 0.025), y, b * (z - 0.025), 0.085, 0.085, 0.085, { e: 0.4, nu: 8, nv: 4, color: mul(GOLD, 0.8) }); B.bevel('brass', -0.05, s0 - 0.05, -z - 0.02, 0.05, s0 + 0.05, -z, 0.006, { color: GOLD });
    const tags = P.paint('labels', 144, 48, g => [['#a83e2e', '#e8d9b0', 'S'], ['#2d5a6e', '#e0d4b4', 'N'], ['#c79a3a', '#3a2418', 'O']].forEach(([a, b, t], i) => { g.fillStyle = a; g.beginPath(); if (i === 1) g.arc(72, 24, 22, 0, 7); else g.rect(i * 48 + 3, 6, 42, 36); g.fill(); g.strokeStyle = b; g.lineWidth = 2; g.strokeRect(i * 48 + 10, 13, 28, 22); g.beginPath(); g.moveTo(i * 48 + 11, 33); g.lineTo(i * 48 + 20, 20); g.lineTo(i * 48 + 27, 29); g.lineTo(i * 48 + 32, 23); g.lineTo(i * 48 + 37, 33); g.stroke(); })); // mountains, everywhere they never went
    [[-0.32, 0.55, -9], [0.02, 0.35, 6], [0.3, 0.6, -4]].forEach(([u, v, a], i) => { const r = [tags[0] + (tags[2] - tags[0]) * i / 3, tags[1], tags[0] + (tags[2] - tags[0]) * (i + 1) / 3, tags[3]]; B.at({ x: u * w * 0.98, y: v * s0, z: -z - 0.003, rz: a }, () => B.card('decal', r, 0, 0, 0, 0.13, 0.13)); });
    B.pillow('velvet', -x * 0.1, h + 0.035, 0, w * 0.55, 0.075, d * 0.72, { e: 0.3, color: [0.32, 0.12, 0.12] }); B.pillow('velvet', -x * 0.08, h + 0.09, 0.01, w * 0.5, 0.06, d * 0.66, { e: 0.3, color: [0.14, 0.2, 0.22] });
  },

  /** A visitor's portrait, hung face to the wall. It turns round when nobody is watching, or when the tall lady passes. */
  kidportrait(P) {
    const { B, w, h } = P, no = /_(\d+)$/.exec(P.id), i = P.o.kid ?? (no ? (+no[1] * 5 + 1) % 7 : 1), gold = P.pick([[0.62, 0.46, 0.34], [0.42, 0.34, 0.3], [0.85, 0.72, 0.5]]);
    const face = P.paint('kid' + i, ...fit(0.84, 92, 118, (g, W, H) => kid(g, W, H, i))), tag = P.paint('kidyear' + i, 44, 18, (g, W, H) => { g.fillStyle = '#cbb98e'; g.fillRect(0, 0, W, H); write(g, T.kids[i], W / 2, 14, 11, { align: 'center' }); });
    B.tube('brass', [[0, h - 0.02, 0.028, 0.004], [0, h + 0.09, 0.028, 0.004]], 3); B.lathe('brass', 0, h + 0.09, 0.02, [[0, -0.014], [0.014, 0], [0, 0.014]], 6);
    const f = 0.055, pic = P.part('pic', [0, h / 2, 0.012], b => {
      const X = w / 2, Y = h / 2; for (const [a, c, e, g] of [[-X, Y - f, X, Y], [-X, -Y, X, -Y + f], [-X, -Y + f, -X + f, Y - f], [X - f, -Y + f, X, Y - f]]) b.bevel('wood', a, c, -0.022, e, g, 0.012, 0.012, { color: gold }); b.card('paint', face, 0, 0, -0.008, w - 2 * f + 0.01, h - 2 * f + 0.01);
      b.surf('parchment', (u, v) => [(u - 0.5) * (w - f), (v - 0.5) * (h - f), 0.008], 1, 1, { color: [0.62, 0.52, 0.4] }); b.card('paint', tag, 0.06, -0.12, 0.0105, 0.15, 0.062, { flip: true }); b.tube('brass', [[-X * 0.7, Y * 0.45, 0.014, 0.003], [0, Y * 0.72, 0.016, 0.003], [X * 0.7, Y * 0.45, 0.014, 0.003]], 3);
    });
    const kw = (w - 2 * f + 0.01) / 92, kh = (h - 2 * f + 0.01) / 118, iris = i === 6 ? null : (() => { const n = P.part('iris', [0, h / 2 + (0.5 - 0.43) * 118 * kh, 0], b => { for (const s of [-1, 1]) { dot(b, 'soot', s * 8.5 * kw, 0, 0, 2.9 * kw, [0.5, 0.42, 0.35], 8); dot(b, 'glowA', s * 8.5 * kw - 0.004, 0.005, -0.001, 0.0034, [0.6, 0.55, 0.45], 4); } }); return n; })();
    const trip = visits(), [X, , Z] = B.world(0, 0, 0), a = P.ry * Math.PI / 180, luck = P.rnd(); let out = false, near = false;
    P.update(S => {
      const v = trip(S), hush = S.state.foes?.hush, passed = hush && hush.x !== undefined && Math.hypot(hush.x - X, hush.z - Z) < 2.4, seen = looking(S, X, Z, 0.25); if (S.dist < 1.8) near = true;
      if (!out && (S.flags.twist || S.flags.morning || v.n > 0 || passed || (near && !seen && luck < 0.45 && S.dist > 2.2))) out = true;
      pic.rotation.y = out ? 0 : Math.PI; if (!iris) return; iris.visible = out; if (!out) return;
      const dx = S.me.x - X, dz = S.me.z - Z, side = dx * Math.cos(a) - dz * Math.sin(a), dist = Math.hypot(dx, dz) || 1; iris.position.set(Math.max(-1, Math.min(1, side / dist * 1.3)) * 2 * kw, h / 2 + 0.07 * 118 * kh - 0.004, -0.002);
    });
  },

  /** Pip's chalk wall. It gains a drawing each time something changes. Every picture has a sun and none is yellow, until somebody brings her the chalk. */
  chalkwall(P) {
    const { B, w, h } = P, key = P.id; let at = -1;
    const stage = S => { const f = S.flags, act = S.state.act || 0; return (f.wren_found ? 1 : 0) + (f.nettle_rest ? 2 : 0) + (act >= 5 || f.sundial_taken ? 4 : 0) + (f.latch_rest || act >= 6 ? 8 : 0) + (f.hush_voice ? 16 : 0) + (S.puz.kind?.pip ? 32 : 0); };
    const at0 = v => fit(0.84, 448, 252, g => chalk(g, v)), r = P.paint(key, ...at0(0));
    B.bevel('wood', -w / 2 - 0.03, -0.03, -0.036, w / 2 + 0.03, h + 0.03, 0.04, 0.012, { color: [0.75, 0.55, 0.42], skip: 'Z' }); B.surf('paint', (u, v) => [(0.5 - u) * w, v * h, -0.042], 1, 1, { uv: (u, v) => [r[0] + (r[2] - r[0]) * u, r[1] + (r[3] - r[1]) * v] });
    B.bevel('wood', -w / 2 - 0.03, -0.045, -0.1, w / 2 + 0.03, -0.02, -0.03, 0.008, { color: [1.2, 0.9, 0.7] }); for (const [px, q] of [[-0.7, [0.2, 0.35, 0.9]], [-0.55, [0.8, 0.2, 0.2]], [0.3, [0.25, 0.6, 0.3]], [0.42, [1, 1, 1]]]) B.at({ x: px, y: -0.008, z: -0.07, rz: 90, ry: 12 }, () => B.lathe('linen', 0, 0, 0, [[0, 0], [0.01, 0], [0.01, 0.07], [0, 0.07]], 6, { color: mul(q, 1.8) }));
    P.when(stage, v => { if (v !== at && (at >= 0 || v)) P.repaint(key, at0(v)[2]); at = v; });
  },

  /** Soup bowl with a blue rim, or a dog's bowl with a name on it (o.name). */
  bowl(P) {
    const { B, w, h } = P, r = w / 2, name = P.o.name || (P.id === 'di_bowl' ? T.bowlDog : null);
    if (!name) { soupbowl(B, 0, 0, 0, r / 0.1, true); return; }
    B.lathe('lacquer', 0, 0, 0, [[r, 0], [r * 0.98, 0.012], [r * 0.78, h * 0.94], [r * 0.7, h]], 18, { color: [0.62, 0.1, 0.08] }); B.lathe('lacquer', 0, 0, 0, [[r * 0.7, h], [r * 0.55, h * 0.4], [0, h * 0.35]], 18, { color: [0.85, 0.8, 0.7] });
    const t = P.paint('bowl' + name, 104, 24, g => write(g, name, 52, 19, 14, { align: 'center', color: '#efe3c4', width: 2.6, wobble: 0.25 })); B.surf('decal', (u, v) => { const a = Math.PI + (0.5 - u) * 1.9, k = r * (0.965 - 0.17 * v) + 0.003; return [Math.sin(a) * k, 0.02 + v * h * 0.7, Math.cos(a) * k]; }, 10, 1, { uv: (u, v) => [t[0] + (t[2] - t[0]) * u, t[1] + (t[3] - t[1]) * v] });
    for (let i = 0; i < 9; i++) { const a = P.rnd(0, TAU), q = P.rnd(0, r * 0.4); B.pillow('bone', Math.sin(a) * q, h * 0.45, Math.cos(a) * q, 0.035, 0.02, 0.022, { nu: 6, nv: 4, color: [0.75, 0.48, 0.22] }); }
  },
};
/** One soup bowl. s 1 = 20 cm across. */
export function soupbowl(B, x, y, z, s = 1, spoon = false) {
  B.lathe('lacquer', x, y, z, [[0.045 * s, 0], [0.05 * s, 0.012 * s], [0.088 * s, 0.045 * s], [0.1 * s, 0.062 * s]], 12, { color: [1, 0.96, 0.86] }); B.lathe('lacquer', x, y, z, [[0.1 * s, 0.062 * s], [0.095 * s, 0.062 * s]], 12, { color: [0.16, 0.26, 0.5] }); B.lathe('lacquer', x, y, z, [[0.095 * s, 0.062 * s], [0.05 * s, 0.02 * s], [0, 0.016 * s]], 12, { color: [0.8, 0.76, 0.68] });
  if (spoon) B.tube('brass', [[x + 0.02 * s, y + 0.03 * s, z, 0.006 * s], [x + 0.13 * s, y + 0.09 * s, z - 0.02 * s, 0.004 * s]], 5, { color: [0.9, 0.9, 0.95] });
}
/** Folded paper boat. */
export function boat(B, x, y, z, s = 1, ry = 0, color = [1.7, 1.6, 1.35]) {
  B.at({ x, y, z, ry, s }, () => { for (const k of [-1, 1]) { for (const f of [1, -1]) B.surf('parchment', (u, v) => { const q = (u - 0.5) * 2; return [k * f * q * (0.07 + 0.065 * v), 0.055 * v + 0.03 * v * q * q, k * 0.042 * (1 - q * q) * (0.35 + 0.65 * v)]; }, 6, 1, { color: mul(color, f > 0 ? 1 : 0.6) });
    B.surf('parchment', (u, v) => [k * (u - 0.5) * 0.13 * (1 - v * 0.98), 0.02 + 0.125 * v, k * 0.003], 2, 1, { color: mul(color, 0.9) }); } });
}

const BLUE = '#7fa6e8', RED = '#d9786c', GREEN = '#7fb98a', WHITE = '#e9e6da', YELLOW = '#ffd23e';
function chalk(g, bits) {
  const W = 448, H = 252, C = T.chalk, has = n => bits & n, gold = has(32); let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#1f2a30'; g.beginPath(); g.moveTo(4, 8); for (let x = 4; x <= W - 4; x += 12) g.lineTo(x, 5 + R() * 5); for (let y = 6; y <= H; y += 14) g.lineTo(W - 3 - R() * 5, y); g.lineTo(W - 4, H); g.lineTo(3, H); for (let y = H; y > 6; y -= 14) g.lineTo(2 + R() * 5, y); g.fill();
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(200,210,215,${0.02 + R() * 0.035})`; g.lineWidth = 8 + R() * 16; g.beginPath(); const x = R() * W, y = 14 + R() * (H - 28); g.moveTo(x, y); g.lineTo(Math.min(W - 14, x + 30 + R() * 60), y + R() * 20 - 10); g.stroke(); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  const L = (c, w, ...p) => { for (let k = 0; k < 2; k++) { g.strokeStyle = c; g.globalAlpha = k ? 0.4 : 0.9; g.lineWidth = w * (k ? 1.7 : 1); g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x + R() - 0.5, y + R() - 0.5) : g.moveTo(x, y)); g.stroke(); } g.globalAlpha = 1; };
  const O = (c, w, x, y, rx, ry = rx) => L(c, w, ...Array.from({ length: 15 }, (_, i) => [x + Math.sin(i / 14 * TAU) * rx, y + Math.cos(i / 14 * TAU) * ry]));
  const say = (t, x, y, z = 7, c = WHITE, o = {}) => write(g, t, x, y, z, { style: 'chalk', color: c, align: 'center', width: 1.3, wobble: 0.55, ...o });
  const sun = (c, x, y, r, t) => { const q = gold ? YELLOW : c; O(q, 2.2, x, y, r); if (gold) { g.fillStyle = 'rgba(255,205,60,.55)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2; L(q, 2, [x + Math.sin(a) * r * 1.4, y + Math.cos(a) * r * 1.4], [x + Math.sin(a) * r * 2, y + Math.cos(a) * r * 2]); } if (t && !gold) say(t, x, y + r * 2 + 10, 5.6, c); };
  const man = (c, x, y, h, o = {}) => { O(c, 1.8, x, y - h, h * 0.17); L(c, 1.8, [x, y - h * 0.83], [x, y - h * 0.38], [x - h * 0.17, y]); L(c, 1.8, [x, y - h * 0.38], [x + h * 0.17, y]); L(c, 1.8, [x - h * 0.28, y - h * (o.up ? 0.85 : 0.5)], [x, y - h * 0.7], [x + h * 0.28, y - h * (o.up ? 0.85 : 0.5)]); if (o.dress) L(c, 1.8, [x, y - h * 0.62], [x - h * 0.25, y - h * 0.15], [x + h * 0.25, y - h * 0.15], [x, y - h * 0.62]); if (o.eyes) for (const q of [-1, 1]) O(WHITE, 1.4, x + q * h * 0.075, y - h * 1.01, h * 0.055); if (o.shut) for (const q of [-1, 1]) L(WHITE, 1.4, [x + q * h * 0.03, y - h], [x + q * h * 0.12, y - h]); if (o.name) say(o.name, x, y + 10, 6, c); };
  // the house and the family, always there
  L(WHITE, 2.2, [26, 150], [26, 88], [66, 58], [106, 88], [106, 150], [26, 150]); L(WHITE, 1.8, [52, 150], [52, 122], [68, 122], [68, 150]); O(BLUE, 1.8, 66, 88, 11); L(BLUE, 1.8, [66, 88], [73, 86]); L(BLUE, 1.6, [66, 88], [71, 80]); for (const x of [36, 84]) L(RED, 1.6, [x, 112], [x + 12, 112], [x + 12, 100], [x, 100], [x, 112]); say(C.title, 70, 172, 6.4); sun(BLUE, 34, 36, 9, C.sunBlue);
  man(BLUE, 146, 144, 50, { name: C.papa }); L(BLUE, 1.5, [137, 88], [137, 78], [155, 78], [155, 88]); man(WHITE, 178, 144, 54, { dress: 1, name: C.mama }); man(RED, 212, 144, 44, { dress: 1, eyes: !has(2), shut: has(2), name: C.nanny }); man(GREEN, 240, 144, 26, { dress: 1, name: C.me }); sun(RED, 180, 34, 10, C.sunRed); if (has(2)) say(C.shut, 212, 168, 4.8, RED);
  // the three animals
  O(RED, 1.7, 148, 212, 15, 8); O(RED, 1.7, 166, 203, 6); L(RED, 1.7, [161, 199], [160, 192], [165, 198]); for (const x of [139, 145, 153, 158]) L(RED, 1.6, [x, 218], [x, 225]); O(WHITE, 1.7, 200, 210, 9, 12); O(WHITE, 1.7, 200, 193, 6); L(WHITE, 1.6, [195, 189], [195, 182], [199, 187], [203, 182], [205, 189]); L(WHITE, 1.6, [208, 218], [218, 214], [216, 202]); O(BLUE, 1.6, 236, 217, 6, 4); O(BLUE, 1.6, 243, 211, 3.6); L(BLUE, 1.4, [241, 208], [238, 202], [244, 207], [248, 203], [246, 209]);
  // what the players bring
  if (has(1)) { man(GREEN, 296, 146, 36, {}); L(WHITE, 1.7, [283, 128], [296, 104], [309, 128], [283, 128]); L(RED, 3, [302, 146], [306, 146]); write(g, C.wren, 296, 160, 5.6, { style: 'chalk', align: 'center', width: 1.2, maxWidth: 70 }); }
  sun(GREEN, 292, 40, 10, C.sunGreen);
  if (has(4)) { L(WHITE, 1.9, [336, 146], [336, 116], [342, 108], [352, 108], [358, 116], [358, 146], [336, 146]); say(C.stone, 348, 160, 5.2); L(GREEN, 1.8, [326, 146], [330, 138], [333, 146], [366, 146], [369, 137], [372, 146]); L(BLUE, 1.6, [378, 112], [386, 100], [394, 112], [378, 112], [380, 126], [392, 126], [394, 112]); }
  if (has(8)) { for (let i = 0; i < 4; i++) man([BLUE, RED, GREEN, WHITE][i], 296 + i * 26, 222, 27, { up: 1, dress: i % 2 }); say(C.dance, 334, 236, 5.6); }
  if (has(16)) { man(WHITE, 420, 222, 66, { dress: 1, up: 1 }); L(RED, 2, [415, 160], [420, 163], [425, 160]); for (const [x, y] of [[396, 150], [404, 138], [390, 132]]) { O(BLUE, 1.6, x, y, 3, 2.4); L(BLUE, 1.6, [x + 3, y], [x + 3, y - 11]); } say(C.sing, 414, 236, 5.4); }
  sun(WHITE, 412, 44, 11, C.sunWhite);
  // the sum: one line for every time
  for (let i = 0; i < 38; i++) { const x = 18 + (i % 13) * 7 + Math.floor((i % 13) / 5) * 4, y = 190 + Math.floor(i / 13) * 17; L(WHITE, 1.3, [x, y], [x + 1, y + 11]); if (i % 13 % 5 === 4) L(WHITE, 1.3, [x - 31, y + 9], [x + 2, y + 2]); }
  if (gold) { say(C.thanks, 338, 88, 17, YELLOW, { width: 3 }); }
}
