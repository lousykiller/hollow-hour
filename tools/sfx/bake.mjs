// node tools/sfx/bake.mjs : makes every sound that has no recording, once, here, with the game's own code, and packs them into two files in public/vo.
// The phone then only plays them. Run it after changing src/audio/sfx*.js, ambience.js, inst.js or synth.js (tests/audio/bank.mjs says so if you forget).
import { build } from 'esbuild'; import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), OUT = root + 'src/audio/bank.js', VO = root + 'public/vo/';
const SOURCES = ['sfx.js', 'sfx_cine.js', 'sfx_comedy.js', 'sfx_intense.js', 'ambience.js', 'inst.js', 'synth.js', '../shared/panspin.js']; // panspin: when the pan's rim comes down
export const sources = () => createHash('sha256').update(SOURCES.map(f => readFileSync(root + 'src/audio/' + f, 'utf8')).join('\n')).digest('hex').slice(0, 12);
export const page = async code => { const r = await build({ stdin: { contents: code, resolveDir: root + 'src/audio', loader: 'js' }, bundle: true, format: 'iife', write: false, logLevel: 'error' }); return r.outputFiles[0].text; };
export const chromium = () => createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright').chromium;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fx = JSON.parse(readFileSync(VO + 'index.json')).fx, b = await chromium().launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.stack));
  await p.goto('about:blank'); await p.addScriptTag({ content: await page(`
    import { SFX } from './index.js'; import { AMB_SFX, ROOM_AMB } from './ambience.js'; import { INST, instKey } from './inst.js'; import { render, pack, unpack, midiHz, stats } from './synth.js';
    // Half the samples when nothing is lost by it: a low sound has next to nothing above 7 kHz.
    const M = 31, FIR = Float64Array.from({ length: 2 * M + 1 }, (_, i) => { const x = i - M, w = 0.42 + 0.5 * Math.cos(Math.PI * x / (M + 1)) + 0.08 * Math.cos(2 * Math.PI * x / (M + 1)), f = 0.452; return w * (x ? Math.sin(Math.PI * f * x) / (Math.PI * x) : f); });
    const half = (x, loop) => { const N = x.length, lo = new Float32Array(N); let e = 0, q = 0; for (let i = 0; i < N; i++) { let v = 0; for (let k = -M; k <= M; k++) { let j = i + k; if (loop) j = (j + N) % N; else if (j < 0 || j >= N) continue; v += x[j] * FIR[k + M]; } lo[i] = v; e += (x[i] - v) ** 2; q += x[i] ** 2; } return 10 * Math.log10(e / q) < -30 && !(loop && N % 2) ? lo.filter((_, i) => !(i & 1)) : null; };
    window.make = async have => {
      const direct = new Set(['heartbeat', ...Object.values(ROOM_AMB).flatMap(r => r.ev.map(e => e[0]))]), jobs = [], add = (key, d, l, f, loop) => jobs.push([key, d, l, f, loop]);
      for (const [k, s] of Object.entries(SFX)) if (!have.includes(k) || direct.has(k)) { for (let v = 0; v < s.v; v++) add('s:' + k + ':' + v, s.d, s.l, h => s.f(h, v)); if (LOOPS.includes(k)) add('s:' + k + ':0~loop', s.d, s.l, h => s.f(h, 0), true); }
      for (const [k, [d, l, f, n]] of Object.entries(AMB_SFX)) if (!SFX[k]) for (let v = 0; v < n; v++) add('s:' + k + ':' + v, d, l, h => f(h, v));
      for (const [inst, up] of [['piano', 0], ['musicbox', 12]]) for (const m0 of [62, 64, 67, 69]) { const { key, m, s } = instKey(inst, m0 + up); if (!jobs.some(j => j[0] === key)) add(key, s.d, s.l, h => s.f(h, midiHz(m))); }
      const out = [];
      for (const [key, d, l, f, loop] of jobs) {
        const buf = await render(key, d, l, f, { loop }); if (!buf) throw new Error(stats.lastError); let x = buf.getChannelData(0);
        if (!loop) { let n = x.length; while (n > 400 && Math.abs(x[n - 1]) < 4e-4) n--; x = x.slice(0, Math.min(x.length, n + 200)); }
        const tight = x => { const c = pack(x), y = unpack(c, 0, x.length); let e = 0, q = 0; for (let i = 0; i < x.length; i++) { e += (x[i] - y[i]) ** 2; q += x[i] ** 2; } return [c, 10 * Math.log10(q / (e || 1e-12))]; };
        let two = 1, [c, db] = tight(x); const small = half(x, loop); if (small) { const t = tight(small); if (t[1] > 20 || t[1] > db - 1) { x = small; two = 2; [c, db] = t; } }
        let s = ''; for (let i = 0; i < c.length; i += 8192) s += String.fromCharCode(...c.subarray(i, i + 8192)); out.push([key, x.length, two, btoa(s), db]);
      } return out; };`.replaceAll('LOOPS', JSON.stringify(['suet_breath', 'thorne_breath', 'projector']))) });
  const made = await p.evaluate(have => window.make(have), Object.keys(fx)); await b.close();
  // the first file is what a menu and the first steps need, the second everything else
  const early = k => /^s:(ui_|heartbeat|torch|door_open|jump|land|step_snow|thunder|wind_gust|whisper)/.test(k), parts = [[], []], at = [0, 0], keys = {};
  for (const [key, n, two, s] of made) { const i = early(key) ? 0 : 1, c = Buffer.from(s, 'base64'); keys[key] = two > 1 ? [i, at[i], n, 2] : [i, at[i], n]; parts[i].push(c); at[i] += c.length; }
  for (const f of readdirSync(VO)) if (/^bank-.*\.bin$/.test(f)) unlinkSync(VO + f);
  const files = parts.map(l => { const c = Buffer.concat(l), f = 'bank-' + createHash('sha256').update(c).digest('hex').slice(0, 10) + '.bin'; writeFileSync(VO + f, c); return f; });
  writeFileSync(OUT, `// Written by tools/sfx/bake.mjs. key: [file, first byte, samples, 2 when it has half the usual rate]\nexport const MADE_FROM = '${sources()}';\nexport const BANK = ${JSON.stringify({ files, keys })};\n`);
  const worst = made.map(m => [m[0], Math.round(m[4])]).sort((a, b) => a[1] - b[1]).slice(0, 12); console.log(made.length, 'sounds,', made.filter(m => m[2] > 1).length, 'at half rate,', at.map(x => (x / 1e6).toFixed(2) + ' MB').join(' + '), 'noise below the sound, dB, worst first:', worst.join('  '));
}
