// Pictures of a cutscene without playing it.
// node tools/cine.mjs intro .shots/intro.png --every 3        a contact sheet, one picture every 3 seconds
// node tools/cine.mjs intro .shots/a.png --at 5.4,20,54       just those moments, full size (a-5.4.png ...)
// node tools/cine.mjs intro /path/intro.mp4 --fps 15             the whole scene as a video with its sound (needs ffmpeg); a name ending in .wav gives only the sound
// node tools/cine.mjs intro motion                               how smooth it is: the biggest jumps in speed between two frames at 60 a second
//   --size 844x390  --q 1  --party dex:Rama,milo  --me 0  --cols 4  --from 0 --to 75  --calm 1  --rooms yard,foyer  (builds only those rooms: fast)  --flags gerald_found  --data '{"c":[{"pid":"p0","by":"longhand","x":-18.4,"y":0,"z":-2.8}]}'
import { build } from 'esbuild'; import { mkdirSync, readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync, copyFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { dirname } from 'node:path'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { sceneOf } from '../src/shared/scenes.js';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const [scene, out, ...rest] = process.argv.slice(2), opt = { size: '844x390', q: '1', party: 'dex:,milo:', me: '0', cols: '4', every: '3', from: '0', rooms: 'yard,foyer' }; for (let i = 0; i < rest.length; i += 2) opt[rest[i].slice(2)] = rest[i + 1];
const r = await build({ entryPoints: ['src/render/dev/cine.js'], bundle: true, format: 'iife', write: false, outdir: 'x', define: { __BUILD__: '"dev"' }, external: ['fonts/*'], logLevel: 'error' }), js = r.outputFiles.find(f => f.path.endsWith('.js')).text; let css = r.outputFiles.find(f => f.path.endsWith('.css'))?.text || '';
css = css.replace(/url\("?(fonts\/[^")]+)"?\)/g, (m, f) => { for (const d of ['public/', 'src/', 'dist/']) if (existsSync(d + f)) return `url(data:font/woff2;base64,${readFileSync(d + f).toString('base64')})`; return m; });
const [w, h] = opt.size.split('x').map(Number); mkdirSync(dirname(out), { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(opt.dpr || 1) }); let errs = 0;
await ready(p);
const party = opt.party.split(',').map(x => x.split(':').concat('').slice(0, 2)), tale = sceneOf(scene, { cast: party.map(x => x[0]) }), end = +(opt.to ?? tale.dur), times = opt.at ? opt.at.split(',').map(Number) : Array.from({ length: Math.ceil((end - opt.from) / opt.every) }, (_, i) => +(+opt.from + (i + 0.5) * opt.every).toFixed(2));
if (/\.(mp4|wav)$/.test(out)) { if (out.endsWith('.wav')) { opt.sound = 1; opt.workers = 1; } await film(); }
if (out === 'motion') { const r = await p.evaluate(([k, o, f]) => window.motion(k, o, f), [scene, { party, data: opt.data && JSON.parse(opt.data), trace: opt.trace && opt.trace.split(',').map((v, i) => (i < 2 ? +v : v)) }, +(opt.fps || 60)]); for (const n in r) console.log(`${n.padEnd(5)} typical ${r[n].typical?.toFixed(3)}  worst ${r[n].top.map(e => `${e[0].toFixed(2)} at ${e[1].toFixed(2)}${e[2] ? ' ' + e[2] : ''}`).join(', ')}`); await b.close(); process.exit(errs ? 1 : 0); }
const cells = []; let worst = 0, tris = 0;
for (const T of times) { const v = await p.evaluate(([k, t, o]) => window.at(k, t, o), [scene, T, { party, me: +opt.me, calm: !!opt.calm, flags: opt.flags?.split(','), data: opt.data && JSON.parse(opt.data) }]).catch(e => { errs++; console.log(T, String(e).slice(0, 400)); return null; }); if (v) { worst = Math.max(worst, v.draws); tris = Math.max(tris, v.triangles); if (!v.free) console.log(T, 'camera inside something or outside every room'); } const f = opt.at ? out.replace(/\.png$/, `-${T}.png`) : undefined, buf = await p.screenshot({ path: f, timeout: 60000 }); if (!opt.at) cells.push([T, buf.toString('base64')]); }
if (cells.length) { const cw = w > h ? 422 : 195, ch = Math.round(cw * h / w), cols = +opt.cols, rows = Math.ceil(cells.length / cols), s = await b.newPage({ viewport: { width: cw * cols, height: ch * rows } }); await s.setContent(`<style>body{margin:0;background:#000;display:grid;grid-template-columns:repeat(${cols},${cw}px)}div{position:relative;height:${ch}px}img{width:100%;height:100%}b{position:absolute;left:4px;top:2px;font:700 13px sans-serif;color:#6f6;text-shadow:0 0 3px #000}</style>` + cells.map(([t, d]) => `<div><img src="data:image/png;base64,${d}"><b>${t}</b></div>`).join('')); await s.screenshot({ path: out }); }
await b.close(); console.log(`${times.length} pictures, most draws ${worst}, most triangles ${tris}, ${errs} errors`); process.exit(errs ? 1 : 0);

async function film() { // several pages draw a stretch each; the sound is rendered on its own and joined on
  const fps = +(opt.fps || 15), n = opt.sound ? 0 : Math.floor((end - opt.from) * fps), tmp = mkdtempSync(tmpdir() + '/cine-'), o = { party, me: +opt.me }, W = +(opt.workers || 3);
  // where one page stops and the next goes on has to be a cut: how somebody stands depends on what they did before, and no two pages agree on it
  const cuts = W > 1 ? await p.evaluate(([k, t, x]) => { window.at(k, t, x); return window.cinema().probe().cuts || []; }, [scene, +opt.from + 0.01, o]) : [], join = cuts.map(t => Math.ceil((t - opt.from) * fps - 1e-6)).filter(f => f > 0 && f < n), part = [...new Set([0, ...[...Array(W - 1).keys()].map(i => n * (i + 1) / W).map(x => join.reduce((b, f) => Math.abs(f - x) < Math.abs(b - x) ? f : b, 0)), n])].sort((a, b) => a - b);
  await Promise.all([...Array(part.length - 1).keys()].map(async i => {
    const bb = i ? await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }) : b, q = i ? await bb.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(opt.dpr || 1) }) : p; if (i) await ready(q);
    const a = part[i], z = part[i + 1], s0 = Math.max(0, a - Math.round(fps * 4)); // a run-up nobody sees: the first picture a page draws has no black bars yet, and the lamps are still fading
    for (let f = s0; f < z; f++) { await q.evaluate(([k, t, x]) => window.at(k, t, x), [scene, +opt.from + f / fps, { ...o, steps: f === s0 ? 12 : 1, once: f > s0, dt: 1 / fps }]); if (f >= a) await q.screenshot({ path: `${tmp}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
    if (i) await bb.close();
  }));
    writeFileSync(tmp + '/a.wav', Buffer.from(await p.evaluate(([k, x]) => window.sound(k, x), [scene, o]), 'base64'));
  if (opt.sound) { copyFileSync(tmp + '/a.wav', out); rmSync(tmp, { recursive: true }); console.log(out); process.exit(0); }
  execSync(`ffmpeg -y -loglevel error -framerate ${fps} -i ${tmp}/%05d.jpg -ss ${opt.from} -i ${tmp}/a.wav -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -c:a aac -b:a 160k -shortest -movflags +faststart ${JSON.stringify(out)}`); rmSync(tmp, { recursive: true });
  await b.close(); console.log(`${out}: ${n} pictures, ${errs} errors`); process.exit(errs ? 1 : 0);
}
async function ready(p) {
await p.route('http://vo.local/**', r => { const u = new URL(r.request().url()).pathname, f = u.startsWith('/music/') ? 'public' + u : 'public/vo' + u; return existsSync(f) ? r.fulfill({ body: readFileSync(f), headers: { 'access-control-allow-origin': '*' } }) : r.abort(); }); // the recordings
p.on('console', m => { if (m.type() === 'error') errs++; const t = m.text(); if (!/GPU stall|GL Driver/.test(t) && m.type() !== 'log') console.log('[' + m.type() + ']', t.slice(0, 2500)); }); p.on('pageerror', e => { errs++; console.log('[pageerror]', e.stack?.slice(0, 700)); });
await p.setContent('<!doctype html><meta charset=utf8><style>html,body{margin:0;background:#000;height:100%;overflow:hidden}</style><body></body>'); await p.addStyleTag({ content: css });
await p.route('http://models.local/**', r => r.fulfill({ path: 'public/models/' + new URL(r.request().url()).pathname.slice(1), headers: { 'access-control-allow-origin': '*' } }));
await p.addScriptTag({ content: `window.HH_MODELS='http://models.local/';window.QUALITY=${+opt.q};window.ONLY=${JSON.stringify(opt.rooms === 'all' ? null : opt.rooms.split(','))};` }); await p.addScriptTag({ content: js });
await p.waitForFunction('window.READY===true', null, { timeout: 120000 }).catch(() => { console.log('never became ready'); process.exit(1); });
}
