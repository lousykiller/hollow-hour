// node tests/foes/smooth.mjs : nobody may be animated in steps. Every joint is followed for two seconds at 60 and at 30 frames a second.
// held = share of frames in which nothing moved; jump = the biggest distance one joint travels in one frame, in metres (a body running at arm's length moves about 0.12).
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { build } from 'esbuild';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const page = `import * as THREE from 'three'; import { createCharacter } from './src/render/characters/index.js';
window.follow = (kind, mode, fps, speed) => { const c = createCharacter(kind, { quality: 0 }), dt = 1 / fps, v = new THREE.Vector3(), was = new Map(); const t0 = performance.now(); let z = 0, held = 0, jump = 0, who = '', n = 0; const steps = [];
  for (let i = 0; i < fps * 3.2; i++) { z -= speed * dt; c.update(dt, { x: 0, y: 0, z, yaw: 0, mode, anim: mode, speed, look: { x: 1, y: 1.5, z: z - 4 } }); c.root.updateMatrixWorld(true); let most = 0, name = '';
    c.root.traverse(o => { if (!o.isBone || o.name === 'drip') return; v.setFromMatrixPosition(o.matrixWorld); v.z -= z; const p = was.get(o); if (p) { const d = p.distanceTo(v); if (d > most) { most = d; name = o.name; } p.copy(v); } else was.set(o, v.clone()); });
    if (i > fps * 1.2) { n++; if (most < 1e-5) held++; steps.push(most); if (most > jump) { jump = most; who = name; } } }
  c.dispose(); steps.sort((a, b) => a - b); return { ms: (performance.now() - t0) / (fps * 3.2), held: held / n, jump, who, mid: steps[steps.length >> 1] }; }; window.READY = 1;`;
const js = await build({ stdin: { contents: page, resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife' });
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => { console.log('ERROR', e.message); process.exit(1); });
await p.setContent('<body></body>'); await p.addScriptTag({ content: js.outputFiles[0].text }); await p.waitForFunction('window.READY');
const LIST = [['hush', 'patrol', 1.8], ['hush', 'chase', 4.3], ['hush', 'listen', 0], ['hush', 'peer', 0], ['hush', 'count', 0], ['hush', 'bar', 0], ['hush', 'grab', 0], ['suet', 'walk', 1.6], ['suet', 'charge', 5], ['suet', 'grab', 0], ['nettle', 'scuttle', 3], ['nettle', 'inspect', 0], ['nettle', 'grab', 0], ['latch', 'waltz', 1.5], ['latch', 'bow', 0], ['latch', 'pinned', 0],
  ['thorne', 'walk', 1.8], ['thorne', 'chase', 3.6], ['keeper', 'idle', 0], ['keeper', 'slam', 0], ['arm', 'rise', 0], ['willow', 'walk', 1], ['roadie', 'run', 3], ['willow', 'sniff', 0.6], ['roadie', 'sniff', 0.6], ['benny', 'walk', 1.2], ['benny', 'trot', 3], ['benny', 'sniff', 0.6], ['coat', 'waltz', 0.8], ['coat', 'ask', 3.3], ['coat', 'notice', 0], ['longarm', 'rise', 0], ['longarm', 'feel', 0], ['longarm', 'knock', 0], ['longarm', 'retract', 0]];
// The grown-ups and children share puppet.js: ask for them by name.
const PEOPLE = [['pip', 'walk', 1.5], ['wren', 'walk', 1.5], ['odette', 'walk', 1.2], ['gerald', 'walk', 1.4], ['donna', 'walk', 1.4], ['alistair', 'walk', 1.2], ['milo', 'run', 4.2], ['sage', 'walk', 2.2]];
let bad = 0; // A hand that has gone back under the floor may lie still. The Keeper gets more room: he is nine metres tall and his fist comes down in a fifth of a second.
 const only = process.argv[2]?.split(',');
for (const [k, m, v] of only ? [...LIST, ...PEOPLE].filter(q => only.includes(q[0])) : LIST) { const r = []; for (const f of [60, 30]) r.push(await p.evaluate(a => window.follow(...a), [k, m, f, v]).catch(e => ({ err: e.message.split('\n')[0] })));
  if (r[0].err) { console.log(k.padEnd(9), m.padEnd(8), r[0].err); bad++; continue; } const big = k === 'keeper' ? 30 : k === 'arm' ? 4 : 1, ok = r[0].held < (m === 'retract' ? 0.1 : 0.02) && r[0].jump < 0.14 * big && r[1].jump < 0.28 * big; if (!ok) bad++;
  console.log((ok ? 'ok  ' : 'BAD ') + k.padEnd(9), m.padEnd(8), r.map(q => `held ${(q.held * 100).toFixed(0).padStart(3)}%  jump ${q.jump.toFixed(3)} (${q.who})  usual ${q.mid.toFixed(3)}  ${q.ms.toFixed(2)} ms`).join('   |   ')); }
await b.close(); console.log(bad ? bad + ' still move in steps' : 'smooth ok'); process.exit(bad ? 1 : 0);
