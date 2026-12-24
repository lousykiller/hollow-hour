// node tests/play/down.mjs : nobody can look down inside their own collar. Every kid, sculpted and simple, standing, walking, running, sneaking and
// scared, on a phone held either way, from level to as far down as the view goes. Measured on the clothes themselves, not on a picture.
import { build } from 'esbuild'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const r = await build({ entryPoints: ['src/render/dev/chars.js'], bundle: true, format: 'iife', write: false, define: { __BUILD__: '"dev"' }, logLevel: 'error' }), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
const p = await b.newPage({ viewport: { width: 200, height: 200 } }); p.on('pageerror', e => errs.push(e.stack.slice(0, 400)));
await p.route('http://models.local/**', q => q.fulfill({ path: 'public/models/' + new URL(q.request().url()).pathname.slice(1), headers: { 'access-control-allow-origin': '*' } }));
await p.setContent('<!doctype html><body></body>'); await p.evaluate("globalThis.HH_MODELS = 'http://models.local/'"); await p.addScriptTag({ content: r.outputFiles[0].text }); await p.waitForFunction('window.READY===true', null, { timeout: 120000 });
for (const real of [false, true]) {
  if (real) await p.evaluate("real('milo', 'sage', 'dex', 'ivy')");
  for (const kind of ['milo', 'sage', 'dex', 'ivy']) {
    const bad = await p.evaluate(kind => { const out = []; let n = 0, worst = -9; for (const [aspect, fov] of [[2.16, 75], [0.46, 84]]) for (const anim of ['idle', 'walk', 'run', 'scared', 'sneak']) for (const pitch of [-0.4, -0.8, -1, -1.2]) { const y = window.neckline(kind, anim === 'sneak' ? 'idle' : anim, { pitch, aspect, fov, sneak: anim === 'sneak', eye: anim === 'sneak' ? 1.15 : 1.52 }); n++; if (y !== null) worst = Math.max(worst, y); if (y === null || y > -1) out.push([anim, aspect, pitch, y].join(' ')); } return { n, worst, out }; }, kind);
    console.log(bad.out.length ? 'FAIL' : 'ok  ', real ? 'sculpted' : 'simple  ', kind, `${bad.n - bad.out.length}/${bad.n}`, 'nearest', bad.worst, bad.out.slice(0, 6).join(' | ')); if (bad.out.length) errs.push(kind);
  }
}
await b.close(); console.log(errs.length ? 'down failed ' + errs.join(', ') : 'down ok'); process.exit(errs.length ? 1 : 0);
