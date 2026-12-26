// Do two versions of the code draw the same pictures? For clean-ups that must change nothing.
// Chance is a fixed number here: one more object made anywhere would otherwise shift every blink and sway after it.
// node tools/same.mjs <folder of the other checkout> [--out .shots/same] [--only foyer,kids] : draws the same views with both and compares them point by point. Exit 1 when anything differs by more than --allow (default 2 of 255).
import { build } from 'esbuild'; import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const pw = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const other = process.argv[2], out = arg('out', '.shots/same'), only = arg('only', '')?.split(',').filter(Boolean), allow = +arg('allow', 2); mkdirSync(out, { recursive: true });
const R = (room, yaw, o = {}) => [room + '-' + (o.lights === 'moon' ? 'moon' : 'on') + (o.torch === false ? '-dark' : ''), `setView('${room}', ${yaw}, ${o.pitch ?? -0.05}, ${JSON.stringify({ torch: true, zoom: 0, ...o })})`];
const VIEWS = [R('foyer', 0, { lights: 'moon' }), R('foyer', 2.4, { torch: false, open: true }), R('kitchen', 0.6), R('kitchen', 3.6, { lights: 'moon' }), R('dining', 1.6), R('library', 0.4), R('nursery', 2.1), R('ballroom', Math.PI), R('odette', 0.8), R('cellar', 1.2, { lights: 'moon' }), R('tower', 0.3), R('yard', 0.1, { lights: 'moon' }), R('maze', 0.5, { lights: 'moon' }), R('glasshouse', 0.2, { lights: 'moon' }), R('workshop', 2.6),
  ['kids', `real().then(() => { const P = (c, x, st = {}) => ({ x, y: 0, z: 4, yaw: Math.PI, pitch: 0, room: 'foyer', st: 'ok', torch: false, char: c, ...st }); return setView('foyer', 0, -0.08, { x: 0, z: 6.4, lights: 'on', torch: true, players: { a: P('milo', -1.2), b: P('sage', -0.4), c: P('dex', 0.4), d: P('ivy', 1.2) } }); })`]].filter(v => !only.length || only.some(o => v[0].startsWith(o)));
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function shoot(dir) {
  const r = await build({ entryPoints: [dir + '/src/render/dev/rooms.js'], bundle: true, format: 'iife', write: false, define: { __BUILD__: '"dev"' }, logLevel: 'error' }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), got = {}; p.on('pageerror', e => console.log(dir, '[pageerror]', e.message)); p.setDefaultTimeout(120000);
  await p.route('http://models.local/**', q => q.fulfill({ path: dir + '/public/models/' + new URL(q.request().url()).pathname.slice(1), headers: { 'access-control-allow-origin': '*' } }));
  await p.setContent('<!doctype html><meta charset=utf8><style>html,body{margin:0;background:#000;height:100%;overflow:hidden}canvas{display:block}</style><body></body>'); await p.evaluate("globalThis.HH_MODELS = 'http://models.local/'; window.QUALITY = 1; Math.random = () => 0.37;");
  await p.addScriptTag({ content: r.outputFiles[0].text }); await p.waitForFunction('window.READY===true');
  for (const [name, js] of VIEWS) { await p.evaluate(js); const url = await p.evaluate(() => { const cv = document.querySelector('canvas'); step(null, 1, 0.05); return cv.toDataURL('image/png'); }); got[name] = url; } // read in the same turn it was drawn in
  await p.close(); return got;
}
const [A, B] = await Promise.all([shoot(other), shoot('.')]), q = await b.newPage(); let bad = 0;
for (const [name] of VIEWS) {
  const d = await q.evaluate(async ([a, b]) => { const px = async u => { const m = await createImageBitmap(await (await fetch(u)).blob()), c = new OffscreenCanvas(m.width, m.height), g = c.getContext('2d'); g.drawImage(m, 0, 0); return g.getImageData(0, 0, m.width, m.height).data; }, x = await px(a), y = await px(b); let max = 0, n = 0, sum = 0; for (let i = 0; i < x.length; i++) { const e = Math.abs(x[i] - y[i]); if (e) { n++; sum += e; if (e > max) max = e; } } let light = 0; for (let i = 0; i < x.length; i += 4) light += x[i] + x[i + 1] + x[i + 2]; return { max, share: n / x.length, mean: sum / x.length, light: light / x.length * 4 / 3 }; }, [A[name], B[name]]);
  const ok = d.max <= allow; if (!ok) bad++; console.log(ok ? 'same  ' : 'DIFFER', name.padEnd(18), 'largest', d.max, ' average', d.mean.toFixed(4), ' touched', (d.share * 100).toFixed(2) + '%', ' brightness', d.light.toFixed(0)); for (const [k, u] of [['before', A[name]], ['after', B[name]]]) writeFileSync(`${out}/${name}-${k}.png`, Buffer.from(u.split(',')[1], 'base64'));
}
await b.close(); console.log(bad ? bad + ' views differ' : 'all the same'); process.exit(bad ? 1 : 0);
