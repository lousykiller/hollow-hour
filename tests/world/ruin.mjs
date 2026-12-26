// The torn places in the walls keep clear of doors, windows, pictures, clues, boards, hiding places and candles. node tests/world/ruin.mjs
import { build } from 'esbuild'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const dir = mkdtempSync(join(tmpdir(), 'ruin-')), out = join(dir, 'm.mjs');
await build({ stdin: { contents: "export { ROOMS, DOORS } from './src/shared/mapdata.js'; export { FURNITURE } from './src/shared/props.js'; export { WOUNDS } from './src/render/world/ruin.js'; export { roomWalls, sOf, WIN, STYLE } from './src/render/world/mansion.js';", resolveDir: process.cwd() }, bundle: true, format: 'esm', platform: 'node', outfile: out, define: { __BUILD__: '"dev"' }, logLevel: 'error' });
const { ROOMS, DOORS, FURNITURE, WOUNDS, roomWalls, sOf, WIN, STYLE } = await import(out); rmSync(dir, { recursive: true });
let bad = 0, n = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
for (const [id, W] of Object.entries(WOUNDS)) { const r = ROOMS[id], walls = roomWalls(r), st = STYLE[id] || STYLE[r.style]; for (const [side, L] of Object.entries(W)) { const F = walls[side], ax = side === 'N' || side === 'S', things = [];
  const plane = side === 'N' ? r.b[1] : side === 'S' ? r.b[3] : side === 'W' ? r.b[0] : r.b[2];
  for (const d of DOORS) if ((d.a === id || d.b === id) && (d.axis === 'x') === ax && Math.abs((ax ? d.z : d.x) - plane) < 0.4) { const s = sOf(F, d.x, d.z); things.push([d.id, s - d.w / 2 - 0.14, s + d.w / 2 + 0.14, 0, d.h + 0.26]); }
  for (const [c, w, y0, y1] of WIN[id]?.[side] || []) { const s = ax ? sOf(F, c, F.o[2]) : sOf(F, F.o[0], c); things.push(['window', s - w / 2, s + w / 2, y0, y1]); }
  for (const p of FURNITURE) { if (p.room !== id || /cobweb|slung/.test(p.id)) continue; const a = p.ry * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), hx = (c * p.w + s * p.d) / 2, hz = (s * p.w + c * p.d) / 2, off = (p.x - F.o[0]) * F.N[0] + (p.z - F.o[2]) * F.N[2] - (ax ? hz : hx); if (off > 0.12) continue; const m = sOf(F, p.x, p.z), h = ax ? hx : hz; things.push([p.id, m - h, m + h, p.y - walls.y, p.y - walls.y + p.h]); }
  L.forEach(([s, y, w, h], i) => { n++; const a = [s - w, s + w, y - h * 0.95, y + h * 0.95]; if (a[0] < 0.1 || a[1] > F.L - 0.1) fail(id, side, i, 'runs off the wall'); if (y - h * 0.8 < st.wains) fail(id, side, i, 'reaches into the panelling'); if (y + h > walls.H - 0.25) fail(id, side, i, 'reaches the cornice');
    for (const [name, b0, b1, y0, y1] of things) if (Math.min(a[1], b1) - Math.max(a[0], b0) > 0.06 && Math.min(a[3], y1) - Math.max(a[2], y0) > 0.06) fail(id, side, i, 'lies on', name, (Math.min(a[1], b1) - Math.max(a[0], b0)).toFixed(2));
    for (let j = i + 1; j < L.length; j++) if (Math.abs(L[j][0] - s) < w + L[j][2] + 1) fail(id, side, i, 'and', j, 'run into one'); }); } }
console.log(n, 'torn places,', bad ? bad + ' badly placed' : 'all clear'); process.exit(bad ? 1 : 0);
