// node tests/play/voice.mjs : real voice in the built game, with Chromium's beeping stand-in microphone; then with permission refused.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { serveDist } from '../../tools/serve.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const s = await serveDist(); let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++; };
for (const allow of [true, false]) {
  const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream', ...(allow ? ['--use-fake-ui-for-media-stream'] : [])] }), c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => ok(false, e.stack.slice(0, 300)));
  await p.addInitScript(() => { const g = navigator.mediaDevices?.getUserMedia.bind(navigator.mediaDevices); window.__asked = 0; if (g) navigator.mediaDevices.getUserMedia = x => { window.__asked++; return g(x); }; });
  await p.goto(s.url + '?q=0&explore'); await p.getByText('Play solo').tap(); await p.locator('.start').tap(); await p.waitForFunction('__hh.mode==="play"', null, { timeout: 60000 }); await p.locator('.hh-cine .skip').tap({ timeout: 9000 }).catch(() => {}); await p.waitForTimeout(1500);
  ok(await p.evaluate('__asked === 0 && !document.querySelector(".hh").classList.contains("mic")'), 'nobody asks for the microphone until a player turns it on');
  await p.evaluate("__hh.ui.setSetting('realVoice', true)"); await p.waitForTimeout(1500);
  if (!allow) { ok(await p.evaluate('__asked === 1 && !__hh.ui.settings.realVoice && !document.querySelector(".hh").classList.contains("mic")'), 'refused: it switches itself off and the game goes on'); await b.close(); continue; }
  ok(await p.evaluate('document.querySelector(".hh").classList.contains("mic")'), 'the ear shows it is listening');
  const top = await p.evaluate(async () => { let m = 0; const t = performance.now(); while (performance.now() - t < 9000) { m = Math.max(m, Object.values(__hh.game.sim.state.players)[0].noise); await new Promise(r => setTimeout(r, 30)); } return m; }); ok(top > 4, 'a loud beep while standing still makes noise in the house: ' + top);
  await p.evaluate("__hh.ui.setSetting('realVoice', false)"); await p.waitForTimeout(1200); ok(await p.evaluate('Object.values(__hh.game.sim.state.players)[0].noise === 0 && !document.querySelector(".hh").classList.contains("mic")'), 'off means off'); await b.close();
}
s.close(); console.log(bad ? 'voice failed' : 'voice ok'); process.exit(bad ? 1 : 0);
