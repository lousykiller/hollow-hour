// Keeps floating things (prompts, bubbles, arrows) out from under thumbs and off each other.
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** Nearest free top-left for a w*h box wanted at x,y inside `area`, avoiding `solids`. Rects are {x,y,w,h}. Null when nothing fits. */
export function place(x, y, w, h, area, solids, gap = 6) {
  const cx = v => Math.max(area.x, Math.min(area.x + area.w - w, v)), cy = v => Math.max(area.y, Math.min(area.y + area.h - h, v));
  if (area.w < w || area.h < h) return null;
  x = cx(x); y = cy(y);
  const free = (px, py) => { const r = { x: px - gap + 0.5, y: py - gap + 0.5, w: w + gap * 2 - 1, h: h + gap * 2 - 1 }; for (const s of solids) if (hit(r, s)) return false; return true; };
  if (free(x, y)) return { x, y, moved: false };
  const xs = [x, area.x, area.x + area.w - w], ys = [y, area.y, area.y + area.h - h];
  for (const s of solids) { xs.push(s.x - w - gap, s.x + s.w + gap); ys.push(s.y - h - gap, s.y + s.h + gap); }
  let best = null, bd = 1e12;
  for (const ax of xs) { const px = cx(ax); if (px !== ax) continue; for (const ay of ys) { if (cy(ay) !== ay) continue; const d = (px - x) ** 2 + (ay - y) ** 2; if (d < bd && free(px, ay)) { bd = d; best = { x: px, y: ay, moved: true }; } } }
  return best;
}
export { hit };
