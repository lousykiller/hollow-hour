// node tests/audio/bank.mjs : the sounds the game makes itself were all made beforehand, are up to date, and a night makes none on the phone.
import { readFileSync, existsSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs'; import { MADE_FROM, BANK } from '../../src/audio/bank.js'; import { sources, chromium } from '../../tools/sfx/bake.mjs';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
ok(MADE_FROM === sources(), 'the sounds changed: run node tools/sfx/bake.mjs');
for (const f of BANK.files) ok(existsSync('public/vo/' + f), 'missing ' + f);
const size = BANK.files.map(f => readFileSync('public/vo/' + f).length); for (const [k, [f, at, len]] of Object.entries(BANK.keys)) ok(at + (len + 1 >> 1) <= size[f], 'past the end ' + k);
const s = await serveDist('dist'), b = await chromium().launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await (await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true })).newPage(); p.setDefaultTimeout(90000);
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { const O = window.OfflineAudioContext; window.engines = 0; window.OfflineAudioContext = class extends O { constructor(...a) { super(...a); window.engines++; } }; });
await p.goto(s.url + '?q=0'); await p.getByText('Play solo').tap(); await p.locator('.char').first().tap(); await p.locator('.start').tap(); await p.waitForFunction('__hh.mode==="play"');
const st = () => p.evaluate(() => ({ ...__hh.audio.stats(), engines: window.engines })); await p.waitForTimeout(4000); const a = await st(); console.log('playing', a.engines, 'engines', a.rendered, 'made', a.last);
// every key, as the game asks for it, and the cook's fight with its music
await p.evaluate(() => { const g = __hh.game, api = g.sim.api, S = g.sim.state, id = g.session.pid; S.scene = S.lesson = S.visit = S.chase = null; for (const d of Object.values(S.doors)) d.locked = 0; Object.assign(S.flags, { suet_met: 1, lesson_suet: 1, power_on: 1 }); S.step = 'a2_boss'; S.act = 2; S.stepT = 30; api.light('kitchen', 'on'); api.tp(id, -14, 0, -11.5, 0); window.safe = setInterval(() => { S.players[id].safe = S.t + 5; }, 100); });
await p.waitForTimeout(12000); for (const k of ['suet_breath', 'thorne_breath', 'projector']) await p.evaluate(k => { __hh.audio.loop(k, 't:' + k, { vol: 0.01 }); }, k); await p.evaluate(() => { for (const i of [0, 1, 2, 3, 4]) { __hh.audio.note(i, 'piano', { vol: 0.01 }); __hh.audio.note(i, 'musicbox', { vol: 0.01 }); } for (const k of __hh.audio.keys || []) __hh.audio.sfx(k, { vol: 0.001 }); });
await p.waitForTimeout(3000); const z = await st(); console.log('after the cook', z.engines, 'engines', z.rendered, 'made', z.last); ok(z.music !== 'suet' || z.rendered === 0, 'generated music');
ok(z.rendered === 0, 'made on the phone: ' + z.rendered + ', the last ' + z.last); ok(z.engines <= 3, 'audio engines ' + z.engines); ok(z.errors === 0, 'errors ' + z.lastError); ok(!errs.length, errs[0]);
await b.close(); s.close(); console.log(`${n - bad}/${n} bank checks`); process.exit(bad ? 1 : 0);
