// The house remembers last night's party. state.settings.last = { home, chars: ['milo', ...] } on every night after the first; nothing here shows before that, except the empty nail.
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { inWorld } from './grounds_kit.js';
import { print } from './grounds_life.js';
import { ringFrame, mul, OLD } from './entry_kit.js';
const T = WORLD_TEXT.again;
/** Who came last night: [] on a first night. */
export const lastParty = S => { const l = S.state.settings?.last; return l ? (l.chars?.length ? l.chars : ['milo']).slice(0, 4) : []; };
export const RIBBONS = { milo: [1.0, 0.66, 0.08], sage: [0.2, 0.55, 0.3], dex: [0.9, 0.1, 0.12], ivy: [0.5, 0.26, 0.95] }; // the same colours the ballroom mirrors use

/** A pale patch and a nail on your first night. After that, the photograph: your party on the stairs, under sheets, and somebody tall behind them. */
function lastnight(P) {
  const { B, w, h } = P, D = 0.02;
  const patch = P.paint('an_patch', 96, 80, (g, W, H) => { const r = g.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, W * 0.62); r.addColorStop(0, 'rgba(200,160,140,.26)'); r.addColorStop(0.8, 'rgba(200,160,140,.2)'); r.addColorStop(1, 'rgba(226,190,170,0)'); g.fillStyle = r; g.fillRect(3, 3, W - 6, H - 6); });
  B.card('decal', patch, 0, h / 2, D - 0.006, w * 0.94, h * 0.94); B.at({ y: h - 0.06, z: D, rx: -80 }, () => B.lathe('iron', 0, 0, 0, [[0.006, 0], [0.006, 0.035], [0.013, 0.036], [0, 0.041]], 7, { color: [0.6, 0.5, 0.42] }));
  const pic = P.paint('an_photo', 200, 160, (g, W, H) => {
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#54412e'); q.addColorStop(0.62, '#96795a'); q.addColorStop(1, '#c4a67a'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(24,16,10,.75)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 34 + i * 13); g.lineTo(W, 30 + i * 13.4); g.stroke(); } g.lineWidth = 4; for (let i = 0; i < 15; i++) { g.beginPath(); g.moveTo(8 + i * 13.4, 0); g.lineTo(7 + i * 13.6, 32); g.stroke(); }
    const v = g.createRadialGradient(W / 2, H * 0.6, 30, W / 2, H * 0.6, W * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,12,7,.7)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    write(g, T.photo, W / 2, H - 13, 12, { align: 'center', width: 1.7, wobble: 0.25, color: '#2a1a0e' });
  });
  const ghost = P.paint('an_ghost', 72, 128, (g, W, H) => { // one sheeted sitter
    g.fillStyle = '#d9c9a6'; g.beginPath(); g.moveTo(W * 0.3, 34); g.bezierCurveTo(W * 0.24, -4, W * 0.76, -4, W * 0.7, 34); g.bezierCurveTo(W * 0.74, 62, W * 0.95, 88, W * 0.97, H - 3); for (let i = 0; i < 5; i++) g.quadraticCurveTo(W * (0.97 - (i + 0.5) * 0.188), H - 13 * (i % 2 + 0.4), W * (0.97 - (i + 1) * 0.188), H - 3); g.bezierCurveTo(W * 0.05, 88, W * 0.26, 62, W * 0.3, 34); g.fill();
    g.strokeStyle = 'rgba(70,48,28,.55)'; g.lineWidth = 2; for (const [a, b] of [[0.36, 0.2], [0.46, 0.42], [0.57, 0.62], [0.64, 0.82]]) { g.beginPath(); g.moveTo(W * a, 48); g.quadraticCurveTo(W * (a + b) / 2, 84, W * b, H - 10); g.stroke(); }
    g.fillStyle = '#0a0604'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + s * 7.5, 25, 4.2, 6.2, 0, 0, 7); g.fill(); }
  });
  const sash = P.paint('an_sash', 40, 26, (g, W, H) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(3, 3); g.quadraticCurveTo(W / 2, 11, W - 3, 3); g.lineTo(W - 4, 9); g.quadraticCurveTo(W / 2 + 5, 14, W / 2 + 3, 13); g.lineTo(W / 2 + 8, H - 2); g.lineTo(W / 2 + 1, H - 6); g.lineTo(W / 2 - 6, H - 2); g.lineTo(W / 2 - 3, 13); g.quadraticCurveTo(W / 2 - 6, 13, 4, 9); g.fill(); });
  const all = P.part('photo', [0, h / 2, D - 0.02], b => { ringFrame(b, 'wood', w - 0.08, h - 0.08, [[-0.01, -0.012], [0.02, -0.03], [0.05, -0.022], [0.06, 0]], { color: mul(OLD, 0.6) }); b.card('paint', pic, 0, 0, -0.008, w - 0.09, h - 0.09, { color: [0.8, 0.8, 0.8] }); b.card('decal', ghost, 0.02, 0.055, -0.0095, 0.17, 0.36, { color: [0.62, 0.6, 0.58] }); }, { hidden: true, rz: 2.5 });
  const kids = [0, 1, 2, 3].map(i => P.part('kid' + i, [0, h / 2, D - 0.02], b => b.card('decal', ghost, 0, 0, -0.011 - i * 0.0004, 0.12, 0.215), { hidden: true })), ties = kids.map((_, i) => P.part('tie' + i, [0, h / 2, D - 0.02], b => b.card('decal', sash, 0, 0, -0.0135 - i * 0.0004, 0.066, 0.043), { hidden: true }));
  P.when(S => lastParty(S).join(), who => { const L = who ? who.split(',') : [], n = L.length; all.visible = n > 0; kids.forEach((k, i) => { k.visible = ties[i].visible = i < n; if (i >= n) return; const x = -(i - (n - 1) / 2) * 0.128, y = h / 2 - 0.055 + (i % 2) * 0.012; k.position.x = x; k.position.y = y; ties[i].position.x = x; ties[i].position.y = y + 0.036; ties[i].tint(...(RIBBONS[L[i]] || RIBBONS.milo)); }); });
}

/** Half filled with new snow: your party's prints, leaving. And the ones that walked you to the gate, and went back in. */
function yd_again(P) {
  const small = print(P), tall = print(P, 1);
  inWorld(P, () => {
    const lane = (name, x0, x1, a, z0, z1, step, rect, w, l, c) => P.part(name, [0, 0, 0], b => { for (let z = z0, i = 0; a ? z < z1 : z > z1; z += a ? step : -step, i++) { const t = (z - Math.min(z0, z1)) / Math.abs(z1 - z0), x = x0 + (x1 - x0) * t + 0.1 * Math.sin(z * 0.8 + x0); b.at({ x: x + (i & 1 ? 0.09 : -0.09), y: 0.006, z, ry: a + 5 * Math.sin(z * 2.1) }, () => b.flatCard('decal', rect, 0, 0, 0, w, l, { color: [c, c, c] })); } }, { hidden: true });
    const out = [0, 1, 2, 3].map(i => lane('out' + i, -0.55 - i * 0.42, -0.9 - i * 0.55, 180, 19.4 + i * 0.3, 37.5 - i * 0.7, 0.62, small, 0.12, 0.24, 0.7)), with_ = [lane('with', -2.55, -3.2, 180, 19.6, 36.6, 0.95, tall, 0.13, 0.36, 0.8), lane('back', -3.0, -2.3, 0, 36.2, 19.6, 0.95, tall, 0.13, 0.36, 1)];
    P.when(S => lastParty(S).length, n => { out.forEach((o, i) => { o.visible = i < n; }); for (const q of with_) q.visible = n > 0; });
  });
}
export default { lastnight, yd_again };
