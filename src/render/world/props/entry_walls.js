// Where a door used to be. The Hush can pass through a wall only here, and once players have seen her do it they will look for these.
// Two doors once opened from the upstairs halls on to a gallery round the foyer: fo_wall / eh_wall on the east side (o.cold: she leaves through it), fo_wall_w / wh_wall on the west.
import { mul, OLD } from './entry_kit.js';

/** Paler paper in the shape of a door, bricks where the paper has come away. state.flags.wall_gone: she went through, and the cold stays. */
function wasdoor(P) {
  const { B, w, h } = P, D = P.d / 2 - 0.004;
  const pale = P.paint('wd_pale', 112, 216, (g, W, H) => {
    g.fillStyle = 'rgba(214,190,160,.30)'; g.beginPath(); g.moveTo(9, H - 2); g.lineTo(8, 16); g.quadraticCurveTo(W * 0.3, 7, W / 2, 9); g.quadraticCurveTo(W * 0.75, 6, W - 9, 15); g.lineTo(W - 8, H - 2); g.fill();
    g.lineCap = 'round'; for (const [c, a] of [['rgba(16,10,14,.62)', 3.4], ['rgba(232,212,184,.5)', 1.2]]) { g.strokeStyle = c; g.lineWidth = a; const o = a > 2 ? 0 : 3; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, y = H - 2 - t * (H - 20); g[i ? 'lineTo' : 'moveTo'](8 + o + Math.sin(i * 1.9) * 1.1, y); } for (let i = 0; i <= 20; i++) g.lineTo(8 + o + (W - 16 - 2 * o) * i / 20, 15 + o - Math.sin(i / 20 * Math.PI) * 7 + Math.sin(i * 2.3)); for (let i = 0; i <= 40; i++) g.lineTo(W - 8 - o + Math.sin(i * 2.7) * 1.1, 16 + (H - 18) * i / 40); g.stroke(); }
    g.fillStyle = 'rgba(20,12,16,.5)'; for (const y of [46, H - 52]) g.fillRect(9, y, 9, 19); // two hinges, papered over
    g.fillStyle = 'rgba(18,10,14,.7)'; g.beginPath(); g.arc(W - 21, H * 0.56, 3.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(W - 23, H * 0.56 + 1); g.lineTo(W - 19, H * 0.56 + 1); g.lineTo(W - 17.5, H * 0.56 + 11); g.lineTo(W - 24.5, H * 0.56 + 11); g.fill(); // the keyhole was never filled
    g.strokeStyle = 'rgba(236,222,198,.55)'; g.lineWidth = 1.3; for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) { const x = 34 + k * 11 + i * 2.3, y = H * 0.63 + k * 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y + 9, x - 1, y + 19 + (i % 2) * 4); g.stroke(); } // small fingernails, from this side
  });
  P.part('pale', [0, 0, 0], b => b.card('decal', pale, 0, h / 2, D, w, h)); // a part, so it is always drawn before the stain on it
  // the bottom corner has peeled: bricks and hard mortar
  const e = [[-w / 2 + 0.05, 0.02], [w * 0.12, 0.02], [w * 0.06, 0.14], [-w * 0.06, 0.24], [-w * 0.1, 0.46], [-w * 0.24, 0.58], [-w * 0.3, 0.8], [-w / 2 + 0.05, 0.93]];
  B.cut('soot', e, D - 0.004, D - 0.002, { sides: false, color: [0.7, 0.62, 0.6] });
  for (let r = 0; r < 9; r++) for (let c = -1; c < 5; c++) { const y = 0.03 + r * 0.098, x0 = Math.max(-w / 2 + 0.055, -w / 2 + 0.05 + c * 0.205 + (r % 2) * 0.1), lim = (y0 => { for (let i = 1; i < e.length - 1; i++) if (y0 >= e[i][1] && y0 <= e[i + 1][1]) { const t = (y0 - e[i][1]) / (e[i + 1][1] - e[i][1]); return e[i][0] + (e[i + 1][0] - e[i][0]) * t; } return -9; })(y + 0.06), x1 = Math.min(lim, -w / 2 + 0.05 + c * 0.205 + (r % 2) * 0.1 + 0.19); if (x1 - x0 > 0.03) B.bevel('stone', x0, y, D - 0.02 - P.rnd(0, 0.008), x1, y + 0.084, D - 0.003, 0.006, { color: mul([0.62, 0.3, 0.24], P.rnd(0.7, 1.15)) }); }
  B.surf('parchment', (u, v) => { const i = Math.min(4.999, u * 5), k = Math.floor(i) + 2, t = i - Math.floor(i), a = e[k], b = e[Math.min(7, k + 1)], x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, q = v * Math.PI * 1.25, r = 0.035 + 0.02 * Math.sin(u * 9); return [x + Math.sin(q) * r * 0.8, y + Math.sin(q) * r * 0.5, D - 0.004 - (1 - Math.cos(q)) * r]; }, 12, 5, { color: [0.62, 0.42, 0.38] }); // the curl of paper
  // what she leaves behind
  const cold = P.paint('wd_cold', 112, 216, (g, W, H) => { // her own shape, damp, in the paper: long neck, long hands spread flat, a gown that never reached the floor
    const c = W / 2, body = () => { g.beginPath(); g.moveTo(c - 4, 50); g.bezierCurveTo(c - 5, 58, c - 17, 60, c - 19, 70); g.bezierCurveTo(c - 16, 100, c - 15, 120, c - 27, H - 26); for (let i = 0; i < 7; i++) g.lineTo(c - 27 + (i + 1) * 7.7, H - (i % 2 ? 26 : 8 + (i * 5) % 9)); g.bezierCurveTo(c + 15, 120, c + 16, 100, c + 19, 70); g.bezierCurveTo(c + 17, 60, c + 5, 58, c + 4, 50); g.closePath(); g.fill(); g.beginPath(); g.ellipse(c, 35, 10, 16.5, 0.06, 0, 7); g.fill(); };
    const arms = () => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const s of [-1, 1]) { g.lineWidth = 6; g.beginPath(); g.moveTo(c + s * 16, 71); g.quadraticCurveTo(c + s * 31, 92, c + s * 35, 62); g.stroke(); g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(c + s * 35, 62); g.quadraticCurveTo(c + s * (32 + i * 4), 48, c + s * (27 + i * 6.4), 34 + Math.abs(i - 2) * 4); g.stroke(); } } };
    g.shadowColor = 'rgba(10,14,34,.9)'; g.shadowBlur = 9; g.fillStyle = g.strokeStyle = 'rgba(12,14,30,.80)'; body(); arms(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(12,14,30,.7)'; for (let i = 0; i < 6; i++) { const x = c + [-34, -21, -8, 6, 19, 35][i], y = [66, 172, 190, 186, 176, 66][i]; g.lineWidth = 1.6 + (i % 2) * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(i * 3) * 1.5, Math.min(H - 3, y + 24 + (i * 23) % 30)); g.stroke(); }
  });
  const stain = P.part('cold', [0, h * 0.5, D - 0.008], b => b.card('decal', cold, 0, 0, 0, w * 1.02, h * 0.98), { hidden: true });
  let k = 0, was = null; P.update(S => {
    const on = !!(P.o.cold && S.flags.wall_gone); if (was === null || S.snap || S.fresh) k = on ? 1 : 0;
    if (on && was === false && !S.snap) { const c = Math.cos(P.ry * Math.PI / 180), s = Math.sin(P.ry * Math.PI / 180); for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5) * w, y = ((i * 7) % 26) / 26 * h; S.emit(P.pos[0] + x * c - s * 0.12, P.pos[1] + y, P.pos[2] - x * s - c * 0.12, { vx: -s * (0.5 + (i % 5) * 0.16), vz: -c * (0.5 + (i % 5) * 0.16), vy: 0.1 - (i % 4) * 0.12, life: 1.6 + (i % 4) * 0.4, size: 0.12, grow: 0.5, alpha: 0.3, color: [0.6, 0.58, 0.56] }); } }
    was = on; k = Math.min(1, Math.max(0, k + (on ? 1 : -1) * S.dt / 3.5)); const q = k * (2 - k); stain.visible = k > 0.01; stain.scale.set(0.8 + 0.2 * q, 0.7 + 0.3 * q, 1);
  });
  // a restless house: one night somebody has screwed a handle to it
  const knob = P.part('knob', [w / 2 - 0.19, h * 0.44, D - 0.01], b => { b.box('brass', -0.035, -0.09, -0.008, 0.035, 0.09, 0.004, { color: mul(OLD, 0.9) }); b.tube('brass', [[0, 0.02, 0, 0.012], [0, 0.02, -0.04, 0.014], [0, 0.02, -0.055, 0.034], [0, 0.02, -0.08, 0.022]], 9); }, { hidden: true });
  P.shift(n => { knob.visible = n >= 2; }, { r: 1.6, y: h / 2 });
}
export default { wasdoor };
