// Shapes drawn on lit glass: only ever an outline. Each has draw(...) and a texture for one flat pane.
import * as THREE from 'three';

/** The shape in the window: tall, veiled, arms a little out from the sides. Drawn on the lit glass, so it is only ever an outline. */
export function figure() {
  const cv = document.createElement('canvas'); cv.width = 176; cv.height = 232; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; let was = -1;
  return { tex, draw(arms, near) {
    const key = Math.round(arms * 24) + (near ? 100 : 0); if (key === was) return; was = key; g.clearRect(0, 0, 176, 232); g.save(); g.filter = 'blur(1.6px)'; g.fillStyle = 'rgba(6,7,14,.97)'; g.strokeStyle = g.fillStyle; g.lineCap = 'round'; g.lineJoin = 'round'; const cx = 88;
    g.beginPath(); g.moveTo(cx, 34); g.bezierCurveTo(cx + 23, 34, cx + 21, 66, cx + 25, 88); g.bezierCurveTo(cx + 32, 120, cx + 34, 176, cx + 46, 232); g.lineTo(cx - 46, 232); g.bezierCurveTo(cx - 34, 176, cx - 32, 120, cx - 25, 88); g.bezierCurveTo(cx - 21, 66, cx - 23, 34, cx, 34); g.fill(); // veil and gown
    for (const s of [-1, 1]) { const ex = cx + s * (34 + arms * 20), ey = 128 - arms * 10, hx = cx + s * (38 + arms * 38), hy = 172 - arms * 62; g.lineWidth = 10; g.beginPath(); g.moveTo(cx + s * 18, 90); g.quadraticCurveTo(ex, ey - 14, ex, ey); g.stroke(); g.lineWidth = 6.5; g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.lineWidth = 2.6; for (let f = -2; f <= 2; f++) { const a = f * 0.26 + s * (0.5 + arms * 0.2), up = arms > 0.4 ? -1 : 1; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.sin(a) * 19, hy + up * Math.cos(a) * 21); g.stroke(); } } // long fingers
    g.restore(); tex.needsUpdate = true;
  } };
}

/** Two children at a window: Wren waving with one arm up, and a small one beside her, clapping. beat counts drawings (a few a second); arms: 0 at their sides, 1 busy; turn: 1 when they have looked round. */
export function children() {
  const cv = document.createElement('canvas'); cv.width = 176; cv.height = 232; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; let was = '';
  const blob = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.fill(); }, limb = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }, ball = (x, y, a, b = a) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  return { tex, draw(beat, arms) {
    const key = beat % 4 + '|' + (arms > 0.5); if (key === was) return; was = key; g.clearRect(0, 0, 176, 232); g.save(); g.filter = 'blur(1.4px)'; g.fillStyle = g.strokeStyle = 'rgba(6,7,14,.96)'; g.lineCap = g.lineJoin = 'round'; const busy = arms > 0.5, w = [0, 7, 0, -7][beat % 4], cl = beat % 2 ? 3 : 13;
    // Wren: hood, two plaits that stick out, a raincoat like a bell
    ball(62, 104, 23, 25); blob(38, 98, 44, 66, 64, 70, 86, 70, 87, 104); limb(6, 44, 118, 30, 130, 26, 142); limb(6, 80, 118, 94, 130, 97, 142); blob(48, 130, 62, 122, 76, 130, 92, 170, 96, 232, 62, 232, 28, 232, 32, 170, 48, 130);
    if (busy) { limb(9, 46, 144, 24, 116, 20 + w, 84); ball(20 + w, 78, 7); } else limb(9, 46, 144, 32, 172, 30, 196); limb(9, 78, 144, 92, 170, 92, 194);
    // Pip: a bob with a bow, a nightgown
    ball(127, 146, 17, 19); blob(108, 160, 104, 122, 127, 124, 151, 122, 146, 160); blob(116, 126, 106, 112, 104, 124, 106, 130, 116, 126); blob(118, 126, 130, 112, 132, 124, 128, 130, 118, 126); blob(118, 164, 127, 160, 136, 164, 148, 200, 152, 232, 127, 232, 102, 232, 106, 200, 118, 164);
    if (busy) { limb(6, 117, 172, 108, 186, 127 - cl, 176); limb(6, 137, 172, 146, 186, 127 + cl, 176); } else { limb(6, 117, 172, 110, 200); limb(6, 137, 172, 144, 200); }
    g.restore(); tex.needsUpdate = true;
  } };
}

/** A row of n party guests seen as their coats: no faces, only shoulders, collars and hats. White on nothing, to be tinted. */
export function coats(n) {
  const cv = document.createElement('canvas'); cv.width = 128 * n; cv.height = 256; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  for (let i = 0; i < n; i++) {
    const x = i * 128 + 64, w = 25 + (i * 7) % 9, long = i % 2, top = 34 + (i * 11) % 18; g.fillStyle = 'rgba(255,255,255,.62)'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - 10, top + 34); g.bezierCurveTo(x - w - 6, top + 38, x - w - 8, top + 70, x - w - 9, top + 112); g.lineTo(x - w + 4, top + 112); g.lineTo(x - w - (long ? 14 : 4), 246); g.quadraticCurveTo(x, 252, x + w + (long ? 14 : 4), 246); g.lineTo(x + w - 4, top + 112); g.lineTo(x + w + 9, top + 112); g.bezierCurveTo(x + w + 8, top + 70, x + w + 6, top + 38, x + 10, top + 34); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(x, top + 18, 12, 15, 0, 0, 7); g.fill();
    if (long) { g.beginPath(); g.ellipse(x, top + 8, 25, 8, -0.12, 0, 7); g.fill(); g.stroke(); } else { g.fillRect(x - 13, top - 22, 26, 28); g.fillRect(x - 20, top + 4, 40, 4); }
    g.beginPath(); g.moveTo(x - 9, top + 36); g.lineTo(x, top + 70); g.lineTo(x + 9, top + 36); g.moveTo(x, top + 70); g.lineTo(x, 236); g.stroke();
  }
  return { tex };
}

/** The walkie-talkie, about the size of a hand. */
export function walkie(c) {
  const g = new THREE.Group(), black = c.keep(new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.5 })), red = c.keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.3, 0.15) }));
  const a = new THREE.Mesh(c.keep(new THREE.CylinderGeometry(0.007, 0.01, 0.15, 6)), black), l = new THREE.Mesh(c.keep(new THREE.SphereGeometry(0.009, 8, 6)), red); a.position.set(0.024, 0.15, 0); l.position.set(-0.02, 0.085, -0.02);
  g.add(new THREE.Mesh(c.keep(new THREE.BoxGeometry(0.075, 0.16, 0.045)), black), a, l); return g;
}
