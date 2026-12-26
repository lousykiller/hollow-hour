// node tests/play/turn.mjs : character select while the phone is turned. Everybody must be on the page, under their own name, in the first moment after every turn
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
// [width, height, notch left, top, right, bottom]: Safari with its bars, a new iPhone, then the older and smaller ones
const TURNS = [[393, 659, 0, 0, 0, 0], [734, 343, 0, 0, 0, 21], [393, 659, 0, 0, 0, 0], [852, 393, 59, 0, 59, 21], [393, 852, 0, 59, 0, 34], [375, 553, 0, 0, 0, 0], [667, 331, 0, 0, 0, 0], [320, 454, 0, 0, 0, 0], [568, 320, 0, 0, 0, 0], [390, 664, 0, 0, 0, 0]];
const s = await serveDist('dist'), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0; mkdirSync('.shots', { recursive: true });
const c = await b.newContext({ viewport: { width: 393, height: 659 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', e.stack?.slice(0, 400)); });
await p.goto(s.url + '?q=0'); await p.waitForFunction('__hh.ready', null, { timeout: 90000 }); await p.waitForTimeout(800);
await p.evaluate(() => __hh.ui.show('lobby', { code: 'BRKT', isHost: true, char: 'milo', status: 'host', roster: ['milo', 'sage', 'dex', 'ivy'].map((k, i) => ({ id: k, me: !i, host: !i, char: k, name: k, slot: i })) })); await p.waitForTimeout(3500);
const look = () => p.evaluate(() => {
  const { render, ui } = __hh, st = ui.front.stage, cam = render.camera, V = cam.position.constructor, W = innerWidth, H = innerHeight, box = q => document.querySelector(q).getBoundingClientRect(), chars = document.querySelectorAll('.line .char'), out = [], post = box('.poster'), flat = W > H, bar = [...document.querySelectorAll('.fr-lobby header>*')].map(e => e.getBoundingClientRect());
  Object.keys(st.SPOTS).forEach((id, i) => { const x = st.x(id, W, H);
    const at = y => { const q = new V(x, y, st.LINE_Z).project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }, [X, top] = at(1.75), foot = at(0)[1], r = chars[i].getBoundingClientRect(), n = chars[i].querySelector(':scope>b').getBoundingClientRect(), off = Math.abs(X - r.x - r.width / 2);
    if (off > 26) out.push(`${id} is ${Math.round(off)} px from their name`); if (X < 12 || X > W - 12 || top < 0) out.push(`${id} is off the page`);
    if (flat ? X + 14 > post.left : Math.max(foot, n.bottom) > post.top + 3) out.push(`${id} is behind the poster`); if (bar.some(q => X > q.left && X < q.right && top < q.bottom - 4)) out.push(`${id} has a button over the face`); if (foot - top < 70) out.push(`${id} is only ${Math.round(foot - top)} px tall`);
  }); if (post.top < 0 || box('.start').bottom > H) out.push('the poster does not fit'); return out;
});
for (const [w, h, l, t, r, bt] of TURNS) {
  await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
  await p.evaluate(v => { const e = document.querySelector('.hh').style; ['--sl', '--st', '--sr', '--sb'].forEach((k, i) => e.setProperty(k, v[i] + 'px')); }, [l, t, r, bt]); // the notch arrives late, as it does on a phone
  for (const [when, wait] of [['at once', 350], ['later', 2500]]) { await p.waitForTimeout(wait); await p.evaluate(async () => { for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); }); /* a machine that draws slowly gets three pictures too */ const o = await look(); bad += o.length; console.log(o.length ? 'FAIL' : 'ok  ', `${w}x${h}`, when, o.join('; ')); }
  for (const i of [3, 2, 1, 0]) { await p.evaluate(i => document.querySelectorAll('.line .char')[i].click(), i); await p.waitForTimeout(350); const o = await p.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect(), a = b('.poster'); return [...document.querySelectorAll('.fr-lobby header>*')].map(e => e.getBoundingClientRect()).some(q => q.width && q.right > a.left && q.bottom > a.top + 6); }); if (o) { bad++; console.log('FAIL', `${w}x${h}`, 'poster', i, 'is under the buttons'); } }
  await p.screenshot({ path: `.shots/turn-${w}x${h}.png` });
}
console.log(bad ? `${bad} problems` : 'turning ok'); await b.close(); s.close(); process.exit(bad ? 1 : 0);
