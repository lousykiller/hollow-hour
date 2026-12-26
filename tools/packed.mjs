// How do packed pictures look on the characters? The same pose twice in the same page: with the pictures as painted, then with the packed ones.
// node tools/packed.mjs [--out .shots/packed] [--only hush,dex] : writes <kind>-<view>-before.png and -after.png and prints how far apart they are
import { build } from 'esbuild'; import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const pw = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, out = arg('out', '.shots/packed'), only = arg('only', '').split(',').filter(Boolean); mkdirSync(out, { recursive: true });
const KINDS = ['hush', 'nettle', 'suet', 'latch', 'thorne', 'pip', 'wren', 'milo', 'sage', 'dex', 'ivy'].filter(k => !only.length || only.includes(k));
const src = `import '/${process.cwd().slice(1)}/src/render/dev/chars.js'; import { createSlimmer } from '${process.cwd()}/src/render/world/pack.js'; import { loadHush } from '${process.cwd()}/src/render/characters/hush_cloth.js'; window.slimmer = () => window.slim ||= createSlimmer(window.renderer); window.hush = () => loadHush({ small: true });`;
const r = await build({ stdin: { contents: src, resolveDir: process.cwd() }, bundle: true, format: 'iife', write: false, define: { __BUILD__: '"dev"' }, logLevel: 'error' }), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 520, height: 520 }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.log('[pageerror]', e.message)); p.setDefaultTimeout(60000);
await p.route('http://models.local/**', q => q.fulfill({ path: 'public/models/' + new URL(q.request().url()).pathname.slice(1), headers: { 'access-control-allow-origin': '*' } }));
await p.setContent('<!doctype html><meta charset=utf8><style>html,body{margin:0;background:#000;height:100%;overflow:hidden}canvas{display:block}</style><body></body>'); await p.evaluate("globalThis.HH_MODELS = 'http://models.local/'; globalThis.HH_PACK = true; Math.random = () => 0.37;"); await p.addScriptTag({ content: r.outputFiles[0].text }); await p.waitForFunction('window.READY===true');
await p.evaluate("Promise.all([real('milo', 'sage', 'dex', 'ivy'), hush()])");
const view = (k, cy, fh) => `(() => { const h = createHeight('${k}'); show('${k}', 'idle', 1, 0.2, { quality: 1, bright: 1, fh: h * ${fh}, cy: h * ${cy} }); })()`;
for (const k of KINDS) {
  const res = await p.evaluate(async views => {
    const cv = document.querySelector('canvas'), px = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); return [g.getImageData(0, 0, c.width, c.height).data, c.toDataURL()]; }, out = [];
    try { for (const [, js] of views) eval(js); } catch (e) { return { err: e.message }; } // once for the pictures to arrive
    const before = views.map(([, js]) => { eval(js); return px(); }), s = slimmer(), n = s.left, t0 = performance.now(), had = s.stats.n; let quiet = 0; while (quiet < 6 && performance.now() - t0 < 25000) { s.step(); await new Promise(r => setTimeout(r, 25)); quiet = s.left || s.busy ? 0 : quiet + 1; }
    renderer.resetState(); views.forEach(([name, js], v) => { eval(js); const [a, A] = before[v], [c, C] = px(); let mx = 0, sum = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - c[i]); sum += d; if (d > mx) mx = d; } out.push({ name, A, C, mx, mean: sum / a.length }); });
    return { out, waiting: n, packed: s.stats.n - had, saved: s.stats.saved / 1048576, gl: renderer.getContext().getError() };
  }, [['whole', view(k, 0.52, 1.15)], ['face', view(k, 0.87, 0.26)]]); if (res.err) { console.log(k, res.err); continue; }
  console.log(k.padEnd(7), res.out.map(o => `${o.name}: largest ${o.mx} average ${o.mean.toFixed(3)}`).join('  '), ' packed', res.packed, 'of', res.waiting, ' saved so far', res.saved.toFixed(1), 'MB  gl', res.gl); for (const o of res.out) for (const [n, u] of [['before', o.A], ['after', o.C]]) writeFileSync(`${out}/${k}-${o.name}-${n}.png`, Buffer.from(u.split(',')[1], 'base64'));
}
await b.close(); process.exit(0);
