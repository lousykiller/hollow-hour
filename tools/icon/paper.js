// The cut-paper icon: a crooked house with her face, the moon behind it. Drawn on a 1024 square.
export function paper(cv) {
  const S = 1024, c = cv || document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, TAU = 7;
  const poly = (pts, fill, sh = 0) => { g.save(); if (sh) { g.shadowColor = 'rgba(4,4,16,0.75)'; g.shadowBlur = sh; g.shadowOffsetX = sh * 0.5; g.shadowOffsetY = sh * 0.6; } g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.restore(); };
  const hatch = (pts, col, gap, w, ang = 0.9) => { g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip(); g.translate(512, 512); g.rotate(ang); g.strokeStyle = col; g.lineCap = 'round'; for (let y = -800; y < 800; y += gap) { let x = -800; while (x < 800) { const L = 60 + R() * 260; g.lineWidth = w * (0.5 + R()); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y + (R() - 0.5) * 9, x + L, y + (R() - 0.5) * 5); g.stroke(); x += L + 12 + R() * 40; } } g.restore(); };
  const all = [[0, 0], [S, 0], [S, S], [0, S]];
  let q = g.createRadialGradient(512, 430, 100, 512, 430, 760); q.addColorStop(0, '#ff8a2a'); q.addColorStop(0.55, '#d8461c'); q.addColorStop(1, '#5a1024'); g.fillStyle = q; g.fillRect(0, 0, S, S); hatch(all, 'rgba(70,8,28,0.33)', 21, 6);
  // the moon
  g.save(); g.shadowColor = 'rgba(255,214,130,0.9)'; g.shadowBlur = 90; g.fillStyle = '#ffe9b4'; g.beginPath(); g.arc(512, 400, 372, 0, TAU); g.fill(); g.restore();
  for (const [x, y, r] of [[255, 300, 44], [330, 180, 26], [770, 250, 52], [800, 430, 30], [215, 470, 28]]) { g.fillStyle = 'rgba(214,160,84,0.35)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  // trees like her hands
  const limb = (x, y, a, L, w, d) => { const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L, n = [Math.cos(a + 1.57), Math.sin(a + 1.57)]; g.beginPath(); g.moveTo(x - n[0] * w, y - n[1] * w); g.lineTo(x2 - n[0] * w * 0.62, y2 - n[1] * w * 0.62); g.lineTo(x2 + n[0] * w * 0.62, y2 + n[1] * w * 0.62); g.lineTo(x + n[0] * w, y + n[1] * w); g.fill(); g.beginPath(); g.arc(x2, y2, w * (d ? 0.78 : 0.62), 0, TAU); g.fill(); return [x2, y2]; };
  const claw = (x, y, a, bend, w, Ls) => { for (let i = 0; i < Ls.length; i++) { const last = i === Ls.length - 1; if (last) { const e = [x + Math.cos(a) * Ls[i], y + Math.sin(a) * Ls[i]], n = [Math.cos(a + 1.57) * w, Math.sin(a + 1.57) * w]; g.beginPath(); g.moveTo(x - n[0], y - n[1]); g.lineTo(...e); g.lineTo(x + n[0], y + n[1]); g.fill(); } else { [x, y] = limb(x, y, a, Ls[i], w, 1); w *= 0.66; a += bend; } } };
  for (const d of [-1, 1]) { g.save(); g.shadowColor = 'rgba(4,4,16,0.6)'; g.shadowBlur = 14; g.fillStyle = '#1a0f2c'; g.translate(512, 0); g.scale(d, 1); g.beginPath(); g.moveTo(430, 1024); g.quadraticCurveTo(420, 720, 452, 560); g.lineTo(520, 560); g.lineTo(530, 1024); g.fill(); g.beginPath(); g.ellipse(478, 520, 52, 80, 0, 0, TAU); g.fill();
    claw(450, 545, 3.5, 0.42, 19, [90, 70, 80]); claw(440, 475, 3.95, -0.45, 21, [120, 95, 100]); claw(462, 450, 4.35, -0.42, 21, [135, 105, 110]); claw(492, 450, 4.7, -0.3, 20, [130, 100, 100]); g.restore(); }
  // the house, leaning
  g.save(); g.translate(512, 900); g.scale(1.14, 1.08); g.rotate(-0.03); g.translate(-512, -900);
  const ink = '#150d2b', body = [[268, 900], [292, 520], [196, 548], [330, 330], [402, 380], [392, 250], [366, 256], [520, 60], [648, 262], [622, 262], [628, 372], [700, 318], [838, 540], [738, 520], [762, 900]];
  poly(body, ink, 40); hatch(body, 'rgba(120,96,210,0.5)', 17, 4.4, 0.75);
  for (const r of [[[180, 556], [330, 322], [404, 384], [396, 410], [334, 362], [210, 560]], [[850, 548], [700, 310], [622, 376], [630, 404], [696, 352], [820, 552]], [[352, 264], [520, 40], [664, 270], [628, 274], [520, 104], [392, 268]]]) poly(r, '#fff3dc', 10);
  poly([[706, 210], [764, 206], [768, 420], [712, 336]], ink, 10); poly([[696, 196], [776, 190], [778, 216], [698, 222]], '#fff3dc');
  // her eyes: two round windows, wide awake under a sagging brow
  const eye = (x, y, r, d) => { g.save(); g.shadowColor = '#ffb02e'; g.shadowBlur = 60; g.fillStyle = '#ffc23c'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#12081c'; g.beginPath(); g.arc(x + 3, y + 12, r * 0.33, 0, TAU); g.fill(); g.fillStyle = '#fff6df'; g.beginPath(); g.arc(x - 6, y + 4, r * 0.1, 0, TAU); g.fill();
    g.strokeStyle = ink; g.lineWidth = 9; for (const a of [0.4, 2.74, 1.57]) { g.beginPath(); g.moveTo(x + 3 + Math.cos(a) * r * 0.46, y + 12 + Math.sin(a) * r * 0.46); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
    poly([[x - d * (r + 24), y - r * 1.25], [x - d * (r + 24), y - r * 0.92], [x + d * (r + 14), y - r * 0.1], [x + d * (r + 14), y - r * 1.05]], ink); g.strokeStyle = '#fff3dc'; g.lineWidth = 14; g.beginPath(); g.moveTo(x - d * (r + 22), y - r * 0.92); g.lineTo(x + d * (r + 10), y - r * 0.12); g.stroke(); };
  eye(408, 522, 88, 1); eye(620, 516, 94, -1);
  // the attic clock at 3:07
  g.fillStyle = '#ffe9b4'; g.beginPath(); g.arc(516, 250, 62, 0, TAU); g.fill(); g.strokeStyle = '#d99a34'; g.lineWidth = 12; g.stroke(); g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = 12; for (const [a, L] of [[(3 + 7 / 60) / 12, 30], [7 / 60, 46]]) { g.beginPath(); g.moveTo(516, 250); g.lineTo(516 + Math.sin(a * 6.2832) * L, 250 - Math.cos(a * 6.2832) * L); g.stroke(); }
  // the mouth, sewn shut
  const my = x => 724 + 46 * (1 - ((x - 514) / 190) ** 2); g.save(); g.shadowColor = '#ff7a20'; g.shadowBlur = 34; g.strokeStyle = '#ffc23c'; g.lineWidth = 20; g.beginPath(); for (let x = 330; x <= 698; x += 8) x === 330 ? g.moveTo(x, my(x)) : g.lineTo(x, my(x)); g.stroke(); g.restore();
  g.strokeStyle = '#fff3dc'; g.lineWidth = 15; for (let i = 0; i < 6; i++) { const x = 366 + i * 59; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x - d * 21, my(x) - 36); g.lineTo(x + d * 21, my(x) + 36); g.stroke(); } }
  g.restore();
  // snow
  const hill = [[0, 1024], [0, 900]]; for (let x = 0; x <= S; x += 32) hill.push([x, 892 - 26 * Math.sin(x / 1024 * 3.14) + 8 * Math.sin(x / 70)]); hill.push([S, 1024]); poly(hill, '#eee6f6', 30); hatch(hill, 'rgba(90,76,170,0.22)', 24, 5, 0.12);
  return c;
}
