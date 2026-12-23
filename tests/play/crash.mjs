// node tests/play/crash.mjs : a phone whose page dies comes back lighter, into its own seat, and an old iPhone starts light.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { serveDist } from '../../tools/serve.mjs';
const pw = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright'), s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok  ' : 'FAIL', n, x); if (!v) bad++; };
const IOS = v => `Mozilla/5.0 (iPhone; CPU iPhone OS ${v} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${v.split('_')[0]}.0 Mobile/15E148 Safari/604.1`;
const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: 375, height: 553 }, screen: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...o }), p = await c.newPage(); p.on('pageerror', e => ok('no page error', false, e.message)); await p.goto(s.url + '?q='); await p.waitForFunction('window.__hh'); return p; };
const light = p => p.evaluate('__hh.guard.light');
{ const p = await open({ userAgent: IOS('16_7_8') }); ok('an iPhone that stopped at iOS 16 starts light', await light(p) === 1); await p.context().close(); }
{ const p = await open({ userAgent: IOS('18_6'), screen: { width: 375, height: 667 } }); ok('so does a small iPhone', await light(p) === 1); await p.context().close(); }
const p = await open({ userAgent: IOS('18_6') }); ok('a newer one does not', await light(p) === 0);
await p.reload(); await p.waitForFunction('window.__hh'); ok('nor after a normal reload', await light(p) === 0);
await p.getByText('Play solo').tap(); await p.waitForFunction('__hh.render', null, { timeout: 30000 }); ok('the house is being built', await p.evaluate('!!JSON.parse(localStorage["hh.guard"]).open'));
const c = p.context(), die = async q => { await q.goto('chrome://crash').catch(() => {}); const n = await c.newPage(); await n.goto(s.url + '?q='); await n.waitForFunction('window.__hh'); return n; };
const p2 = await die(p); ok('after a crash the house is light', await light(p2) === 1); await p2.getByText('Play solo').tap(); await p2.waitForFunction('__hh.ready', null, { timeout: 60000 }); ok('with small pictures', await p2.evaluate('__hh.render.quality') === 0);
await p2.evaluate(() => { const g = document.getElementById('view').getContext('webgl2'); g.getExtension('WEBGL_lose_context').loseContext(); }); await p2.waitForTimeout(1500); await p2.waitForFunction('window.__hh'); ok('a lost picture opens the page again, lighter still', await light(p2) === 2);
// carry on: a chapter opened for testing, then the page dies
await p2.evaluate(() => { localStorage.clear(); }); await p2.goto(s.url + '?q=0'); await p2.waitForFunction('window.__hh');
await p2.locator('.fr-test').tap(); await p2.getByText('Alone', { exact: true }).tap().catch(() => {}); await p2.locator('.chapter').nth(3).tap(); await p2.waitForFunction('__hh.ready', null, { timeout: 60000 }); await p2.locator('.start').tap(); await p2.waitForFunction('__hh.mode==="play"', null, { timeout: 60000 }); await p2.waitForTimeout(6500);
const step = await p2.evaluate('__hh.game.state.step'), p3 = await die(p2); await p3.waitForFunction('__hh.mode==="play"', null, { timeout: 70000 }).catch(() => {}); ok('after a crash you are back where you were', await p3.evaluate('__hh.mode==="play" && __hh.game.state.step') === step, step);
ok('and the phone report says what it was doing', await p3.evaluate('__hh.guard.died.at(-1)').then(d => d?.includes(step) && / min in, light \d$/.test(d)), await p3.evaluate('__hh.guard.died'));
ok('still marked as a chapter', await p3.evaluate('__hh.game.state.settings.chapter') === 'a3');
await b.close(); s.close(); console.log(bad ? 'crash failed' : 'crash ok'); process.exit(bad ? 1 : 0);
