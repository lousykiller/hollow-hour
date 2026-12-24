// node tests/foes/walk.mjs [milo,dex] : the four you can be are always on screen, so the way they go must hold up. For the sculpted and the simple ones, at every speed:
// slide = how fast a foot that carries them slips over the floor, as a share of their own speed.  sunk / float = the lower sole against the floor, in centimetres.
// jolt = the hardest kick any joint gets from one frame to the next while they set off, turn, climb, crouch, sprint and stop, in metres a frame.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { build } from 'esbuild';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const page = `import * as THREE from 'three'; import { createCharacter } from './src/render/characters/index.js'; import { loadKid } from './src/render/characters/kids/real.js';
window.load = () => Promise.all(['milo', 'sage', 'dex', 'ivy'].map(loadKid)); const v = new THREE.Vector3(), PI = Math.PI;
// what they are asked to do: seconds -> [speed, turning in radians a second, slope of the floor]
const TRIPS = { walk: () => [3.6, 0, 0], stroll: () => [1.9, 0, 0], run: () => [5.6, 0, 0], sneak: () => [1.6, 0, 0], up: () => [3.6, 0, 0.6], down: () => [3.6, 0, -0.6],
  all: t => [[0, 3.6, 5.6, 3.6, 0, 1.6, 3.6, 0][Math.floor(t / 0.8) % 8], t % 0.8 > 0.4 && t % 0.8 < 0.5 ? 15 * (t % 3.2 < 1.6 ? 1 : -1) : 0, t % 6 > 4 ? 0.55 : 0] };
window.follow = (kind, old, trip, torch, scared) => { const c = createCharacter(kind, { quality: 0, old }), fps = 60, dt = 1 / fps, B = c.rig.by, was = new Map(), ank = c.rig.bones && B.ftL ? null : 0; let x = 0, y = 0, z = 0, yaw = 0, sp = 0, slip = 0, n = 0, sunk = 0, flt = 0, jolt = 0, who = '', feet = {}, floor = 0;
  c.root.updateMatrixWorld(true); const A = {}; for (const S of ['L', 'R']) { const b = n => B[n + S].userData.base; A[S] = B.hips.userData.base.y + b('th').y + b('kn').y + b('ft').y; }
  const T = trip === 'all' ? 13 : 4; for (let i = 0; i < fps * T; i++) { const t = i * dt, [goal, turn, slope] = TRIPS[trip](t); sp += (goal - sp) * (1 - Math.exp(-14 * dt)); if (!goal && sp < 0.05) sp = 0; yaw += turn * dt; x -= Math.sin(yaw) * sp * dt; z -= Math.cos(yaw) * sp * dt; y += slope * sp * dt;
    const anim = sp < 0.3 ? 'idle' : goal === 1.6 && sp < 2 ? 'sneak' : sp > 4.4 ? 'run' : 'walk'; c.update(dt, { x, y, z, yaw, anim, mode: anim, speed: sp, torch, scared }); c.root.updateMatrixWorld(true); if (i < 40) continue;
    for (const b of c.rig.bones) { if (/^(eye|iris|lid|low|brow|torch|hair|fi|fj|tm|cloth|coat|collar|specs|phones)/.test(b.name)) continue; v.setFromMatrixPosition(b.matrixWorld); v.x -= x; v.y -= y; v.z -= z; let p = was.get(b); if (!p) was.set(b, p = { a: v.clone(), d: new THREE.Vector3(), n: 0 }); const d = v.clone().sub(p.a); if (p.n++ > 1) { const j = d.distanceTo(p.d); if (j > jolt) { jolt = j; who = b.name + '@' + t.toFixed(2); } } p.d.copy(d); p.a.copy(v); }
    if (trip === 'all') continue; let low = 9; const H = {}; for (const S of ['L', 'R']) { let h = 9, at; for (const q of [0.05, -0.11]) { v.set(0, -A[S], q).applyMatrix4(B['ft' + S].matrixWorld); const g = v.y - (y + slope * (z - v.z)); if (g < h) { h = g; at = v.clone(); at.q = q; } } H[S] = h; low = Math.min(low, h);
      const f = feet[S]; if (f && h < 0.012 && f.h < 0.012 && f.at.q === at.q) { slip += Math.hypot(at.x - f.at.x, at.z - f.at.z) / dt; n++; } feet[S] = { h, at }; } sunk = Math.max(sunk, -low); flt = Math.max(flt, low); }
  c.dispose(); return { slide: n ? slip / n / TRIPS[trip](0)[0] : 0, sunk: sunk * 100, flt: flt * 100, jolt, who }; }; window.READY = 1;`;
const js = await build({ stdin: { contents: page, resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife' });
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => { console.log('ERROR', e.message); process.exit(1); });
await p.route('http://models.local/**', r => r.fulfill({ path: 'public/models/' + new URL(r.request().url()).pathname.slice(1), headers: { 'access-control-allow-origin': '*' } }));
await p.setContent('<body></body>'); await p.evaluate("globalThis.HH_MODELS = 'http://models.local/'"); await p.addScriptTag({ content: js.outputFiles[0].text }); await p.waitForFunction('window.READY');
const MAX = { walk: 0.12, stroll: 0.15, run: 0.14, sneak: 0.2, up: 0.3, down: 0.3 }, only = process.argv[2]?.split(','); let bad = 0;
for (const old of [true, false]) for (const k of ['milo', 'sage', 'dex', 'ivy']) if (!only || only.includes(k)) { const out = []; if (!old) await p.evaluate(() => window.load()); // simple until their models are here
  for (const trip of ['stroll', 'walk', 'run', 'sneak', 'up', 'down', 'all']) { const r = await p.evaluate(a => window.follow(...a), [k, false, trip, trip !== 'run', false]), ok = trip === 'all' ? r.jolt < 0.12 : r.slide < MAX[trip] && r.sunk < 3; if (!ok) bad++;
    out.push((ok ? '' : 'BAD ') + trip + (trip === 'all' ? ` jolt ${r.jolt.toFixed(3)} ${r.who}` : ` ${(r.slide * 100).toFixed(0)}% ${r.sunk.toFixed(1)}/${r.flt.toFixed(1)} j${r.jolt.toFixed(3)} ${r.who}`)); }
  console.log(k.padEnd(5), old ? 'simple  ' : 'sculpted', out.join('  |  ')); }
await b.close(); console.log(bad ? bad + ' do not walk well' : 'walk ok'); process.exit(bad ? 1 : 0);
