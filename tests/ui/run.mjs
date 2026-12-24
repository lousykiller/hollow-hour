// node tests/ui/run.mjs [size-filter]   Layout of every state at every size, then touch behaviour. Failing states land in .shots/ui.
import { build } from 'esbuild'; import { mkdirSync, rmSync } from 'node:fs'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const root = fileURLToPath(new URL('../../', import.meta.url)), shots = root + '.shots/ui/', only = process.argv[2]; rmSync(shots, { recursive: true, force: true }); mkdirSync(shots, { recursive: true });
const js = (await build({ entryPoints: [root + 'src/render/dev/ui.js'], bundle: true, format: 'iife', write: false, logLevel: 'error' })).outputFiles[0].text;
import { createStage } from '../../src/front/stage.js';
const T0 = Date.now(), browser = await pw.chromium.launch(), rows = [], errors = []; let fails = 0;
// name, w, h, [left, top, right, bottom] insets
const SIZES = [['667x320', 667, 320], ['667x375', 667, 375], ['844x390', 844, 390, [47, 0, 47, 21]], ['932x430', 932, 430, [59, 0, 59, 21]], ['390x844', 390, 844, [0, 47, 0, 34]], ['1280x800', 1280, 800], ['375x667', 375, 667], ['360x740', 360, 740], ['844x340', 844, 340, [47, 0, 47, 0]]].filter(s => !only || s[0] === only);

async function open(w, h, ins, still) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 1000 }), p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(e.stack));
  await p.route('http://t.local/', q => q.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><body></body>' }));
  await p.route('http://t.local/front/*', q => q.fulfill({ path: 'public' + new URL(q.request().url()).pathname }));
  await p.goto('http://t.local/'); await p.evaluate(i => { window.INSETS = i; window.DEAF = []; for (const k of ['pointerup', 'pointercancel', 'touchend', 'touchcancel']) addEventListener(k, e => { if (window.DEAF.includes(k)) e.stopImmediatePropagation(); }, true); }, ins || [0, 0, 0, 0]);
  await p.addScriptTag({ content: js }); await p.waitForFunction('window.READY===true');
  if (still) await p.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}' });
  await p.evaluate(() => { window.PAUSED = true; }); return p;
}

function audit({ name, ins }) {
  const bad = [], R = document.querySelector('.hh'), W = innerWidth, H = innerHeight, [L, T, Ri, B] = ins;
  const seen = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !e.closest('.hh-live');
  const over = R.querySelector('.hh-over:not([hidden])'), wheel = R.querySelector('.hh-wheel:not([hidden])'), black = R.querySelector('.hh-black.on'), card = R.querySelector('.hh-card.on'), page = R.querySelector('.hh-screens:not([hidden])');
  const scopes = over || wheel || black || card || (R.classList.contains('on-screen') ? page : null), inScope = e => scopes ? scopes.contains(e) : !e.closest('.hh-screens');
  const tag = e => (e.className?.baseVal ?? e.className ?? e.tagName).toString().split(' ').slice(0, 2).join('.') + (e.textContent ? '"' + e.textContent.trim().slice(0, 16) + '"' : '');
  const items = [];
  for (const e of R.querySelectorAll('*')) {
    if (!inScope(e) || e.closest('svg') || !seen(e)) continue;
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()), hitbox = e.matches('button,input'), solid = e.hasAttribute('data-solid');
    if (e.closest('.hh-sub p') && e.closest('.hh-sub p') !== e) continue;
    if (!own && !hitbox && !solid) continue;
    const cs = getComputedStyle(e); if (!e.matches('input') && (cs.userSelect || cs.webkitUserSelect) !== 'none') bad.push(`a long press selects ${tag(e)}`);
    let r = e.getBoundingClientRect(); const logo = !!e.closest('.hh-logo'); if (own && !hitbox && !solid && !logo) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); }
    if (r.width < 1 || r.height < 1) continue;
    const scroller = e.closest('[data-scroll]'); let box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    if (scroller) { const s = scroller.getBoundingClientRect(); if (r.left < s.left - 1 || r.right > s.right + 1) bad.push('sideways ' + tag(e)); box = { l: Math.max(r.left, s.left), r: Math.min(r.right, s.right), t: Math.max(r.top, s.top), b: Math.min(r.bottom, s.bottom) }; if (box.b - box.t < 1) continue; }
    if (hitbox && (e.offsetWidth < 48 || e.offsetHeight < 48)) bad.push(`small ${tag(e)} ${e.offsetWidth}x${e.offsetHeight}`);
    if (!e.matches('.fr-wake') && (box.l < L - 1 || box.t < T - 1 || box.r > W - Ri + 1 || box.b > H - B + 1)) bad.push(`off ${tag(e)} ${[box.l, box.t, box.r, box.b].map(Math.round)}`);
    if (own && getComputedStyle(e).overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 1) bad.push('cut ' + tag(e));
    for (let a = e.parentElement; own && a && a !== R; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowY === 'hidden' && !a.matches('[data-scroll]')) { const c = a.getBoundingClientRect(); if (r.top < c.top - 1 || r.bottom > c.bottom + 1 || r.left < c.left - 1 || r.right > c.right + 1) bad.push(`clipped ${tag(e)} by ${tag(a)}`); break; } }
    items.push({ e, ...box, logo });
  }
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j]; if (a.e.contains(b.e) || b.e.contains(a.e) || (a.logo && b.logo)) continue;
    const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (x > 2 && y > 2) bad.push(`overlap ${tag(a.e)} / ${tag(b.e)} ${x | 0}x${y | 0}`);
  }
  if (/[\u2013\u2014]|\p{Extended_Pictographic}/u.test(R.textContent)) bad.push('dash or emoji in text');
  const want = view.prompts.filter(p => !['brace', 'slam', 'vault'].includes(p.icon) && p.id !== 'grab:knock').filter((p, i) => !i || p.pri >= 2).length, got = [...R.querySelectorAll('.hh-prompt')].filter(seen).length;
  if (!scopes && !/asleep|scene|panel/.test(name) && got !== want) bad.push(`prompts ${got} of ${want}`);
  return [...new Set(bad)];
}

const layout = SIZES.map(async ([size, w, h, ins = [0, 0, 0, 0]]) => {
  const p = await open(w, h, ins, true), names = await p.evaluate('DEMOS'); let f = 0;
  for (const n of names) {
    await p.evaluate(x => demo(x), n); await p.evaluate(() => { step(0.1); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    if (n.startsWith('announce')) await p.evaluate(() => { const o = document.querySelector('.hh-objective'); o.setAttribute('style', 'animation-duration:3.1s!important'); for (const a of o.getAnimations()) { a.pause(); a.currentTime = 1200; } }); // caught at its biggest
    const bad = await p.evaluate(audit, { name: n, ins });
    if (n.startsWith('title') && n !== 'title_gate' && await p.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect(); return document.querySelector('.hh.tall') && b('.radio').bottom > b('.fr-title .menu').top; })) bad.push('the dashboard clock is on top of the menu');
    if (process.env.SHOW?.split(',').includes(n)) await p.screenshot({ path: `${shots}see-${size}-${n}.png` });
    if (bad.length) { f++; console.log(`FAIL ${size} ${n}\n     ` + bad.slice(0, 6).join('\n     ')); await p.screenshot({ path: `${shots}${size}-${n}.png` }); }
  }
  fails += f; rows.push([`layout ${size}`, `${names.length - f}/${names.length}`]); await p.context().close();
});

// ---- the menu's own stage: half an hour of waiting on the title and in the line-up, and no animal ever comes by (they are a surprise for later)
for (const m of ['title', 'line']) { const seen = new Set(), st = createStage({ seed: 5, onBeat: k => seen.add(k) }); st.set(m); for (let i = 0; i < 18000; i++) { const v = st.view(0.1); if (Object.keys(v.state.npcs).length) { fails++; console.log('FAIL a pet on the menu', m); break; } } for (const k of ['knock', 'windows', 'door', 'gate']) if (!seen.has(k)) { fails++; console.log('FAIL the menu never does', k, 'in', m); } }

// ---- touch
async function touch() {
  const p = await open(844, 390), cdp = await p.context().newCDPSession(p), pts = new Map(); let ok = 0, n = 0;
  const check = (c, msg, got) => { n++; if (c) ok++; else { fails++; console.log('FAIL touch:', msg, got ?? ''); } };
  const send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts].map(([id, [x, y]]) => ({ x, y, id })) });
  const down = async (id, x, y) => { pts.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { pts.set(id, [x, y]); await send('touchMove'); }, up = async id => { const [x, y] = pts.get(id); pts.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x, y }] }); }, cancel = async () => { if (!pts.size) return; pts.clear(); await send('touchCancel'); };
  const slide = async (id, x, y, k = 6) => { const [a, b] = pts.get(id); for (let i = 1; i <= k; i++) await move(id, a + (x - a) * i / k, b + (y - b) * i / k); };
  const get = async (s = 0.05) => p.evaluate(t => { if (t) step(t); const { ...i } = ui.input; return i; }, s), ev = k => p.evaluate(x => EVENTS.filter(e => e[0] === x).map(e => e[1]), k), fresh = async (d = 'hud') => { pts.clear(); await p.evaluate(x => { demo(x); ui.setSetting('view', 'third'); EVENTS.length = 0; }, d); };
  const at = sel => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel), near = (a, b, e = 0.02) => Math.abs(a - b) < e;
  let i, a, b;
  // stick
  await fresh(); await down(1, 200, 250); i = await get(); check(i.mx === 0 && i.mz === 0, 'stick rests at zero', i);
  a = await at('.hh-stick.on .knob'); check(near(a[0], 200, 2) && near(a[1], 250, 2), 'stick appears under the thumb', a);
  await slide(1, 200, 232); i = await get(); check(i.sneak && i.mz < -0.5 && i.mz > -1 && near(i.mx, 0), 'light push sneaks forward', i);
  await slide(1, 200, 190); i = await get(); check(!i.sneak && near(i.mz, -1) && near(i.mx, 0), 'full push walks forward', i);
  await slide(1, 260, 250); i = await get(); check(near(i.mx, 1, 0.03) && near(i.mz, 0, 0.1), 'right is +x', i);
  await slide(1, 245, 295); i = await get(); check(near(Math.hypot(i.mx, i.mz), 1) && i.mx > 0.5 && i.mz > 0.5, 'diagonal is never faster', i);
  await slide(1, 228, 250); i = await get(); check(!i.sneak, 'walk holds through a small slack', i);
  await up(1); i = await get(); check(i.mx === 0 && i.mz === 0 && !i.sneak, 'lifting stops', i);
  await down(1, 10, 200); await slide(1, 90, 200); i = await get(); check(i.mx === 0 && i.yaw === 0, 'edge swipe ignored', i); await up(1);
  await down(1, 28, 300); await slide(1, 6, 300); i = await get(); check(i.mx < -0.95, 'hugging the edge can still go full left', i); await up(1);
  // look
  await fresh(); await down(2, 600, 200); await slide(2, 690, 200); i = await get(0); check(near(i.yaw, -Math.PI / 2, 0.02), '90 px is 90 degrees, right looks right', i.yaw);
  await slide(2, 690, 170); i = await get(0); check(near(i.pitch, -0.12 + 30 * Math.PI / 180 * 0.66, 0.02), 'drag up looks up', i.pitch);
  await slide(2, 690, 20); await slide(2, 690, 380); i = await get(0); check(i.pitch >= -1.2 && i.pitch < -1.1, 'pitch is limited', i.pitch); await p.waitForTimeout(140); await up(2); a = (await get(0)).yaw; b = (await get(0.5)).yaw; check(near(a, b, 0.001), 'no drift after a still finger', [a, b]);
  for (let k = 0; k < 4; k++) { await fresh(); await down(2, 700, 200); await slide(2, 600, 200, 4); a = (await get(0)).yaw; await up(2); b = (await get(0.6)).yaw; if (b > a) break; } // a slow machine can look like a still finger
  check(b - a > 0.02 && b - a < 0.6, 'a flick keeps a little momentum', b - a);
  // everything at once
  await fresh(); const J = await at('.jump'), SP = await at('.sprint'), TO = await at('.torch');
  await down(1, 180, 250); await slide(1, 180, 195); await down(2, 560, 150); await down(3, ...J); await slide(2, 590, 150);
  i = await get(0.05); check(near(i.mz, -1) && i.yaw < -0.4 && i.jump, 'move, look and jump together', i); i = await get(0.05); check(!i.jump, 'jump lasts one frame', i.jump); check(near(i.mz, -1), 'still walking');
  await up(3);
  // the button by the thumb: SNEAK while the house is quiet, SPRINT while something hunts, and it never changes under a thumb
  const hunt = on => p.evaluate(on => { const s = view.state; s.scene = s.boss = null; s.foes = on ? { hush: { kind: 'hush', x: 40, y: 0, z: 40, yaw: 0, mode: 'chase', tgt: 'nobody', vis: 1 } } : {}; s.chase = null; }, on), says = () => p.evaluate(() => document.querySelector('.hh-round.sprint b').textContent);
  await hunt(0); await get(4); check(await says() === 'SNEAK', 'quiet house: sneak', await says());
  await down(3, ...SP); i = await get(); check(i.sneak && !i.sprint && near(i.mz, -1), 'sneak while held', i); await hunt(1); i = await get(); check(i.sneak && await says() === 'SNEAK', 'no swap under a thumb', i); await p.waitForTimeout(320); await up(3); i = await get(); check(!i.sneak && await says() === 'SPRINT', 'sprint once the thumb is off', i);
  await hunt(0); await get(4); await down(3, ...SP); await up(3); i = await get(); check(i.sneak, 'a tapped sneak stays on', i); await p.waitForTimeout(400); { const c = await p.evaluate(() => getComputedStyle(document.querySelector('.hh-round.sprint')).backgroundColor); check(c === 'rgb(228, 217, 188)', 'and the button shows it', c); } await hunt(1); i = await get(); check(i.sneak && !i.sprint, 'a hunt does not make you loud', i);
  await down(3, ...SP); i = await get(); check(i.sprint, 'sprint while held', i); await hunt(0); i = await get(5); check(i.sprint && await says() === 'SPRINT', 'still sprinting under the thumb when it is over', i); await hunt(1); await get(); await p.waitForTimeout(320); await up(3); i = await get(); check(!i.sprint, 'held sprint ends on release', i);
  await down(3, ...SP); await up(3); i = await get(); check(i.sprint, 'tapped sprint stays on', i); await up(1); i = await get(); check(!i.sprint, 'and ends when you stop', i);
  { // BEHIND: never in third person, not even in a chase. In first person small, and clear of the door button
    const back = () => p.evaluate(() => { const r = q => { const e = document.querySelector(q), b = e.getBoundingClientRect(); return e.offsetWidth ? [b.x, b.y, b.right, b.bottom] : null; }; const d = document.querySelector('.hh-door'), was = d.className; d.classList.add('on'); const o = [r('.hh-round.back'), r('.hh-door')]; d.className = was; return o; });
    await p.evaluate(() => { ui.input.zoom = 3.2; view.chase = { id: 'c1' }; }); await get(); check(!(await back())[0], 'no BEHIND in third person', await back()); await p.evaluate(() => { view.chase = null; ui.input.zoom = 0; }); await get(); const [B, D] = await back(); check(B && B[2] - B[0] <= 46 && B[2] - B[0] >= 43, 'a small one in first person', B); check(B && D && B[1] - D[3] >= 24, 'well clear of the door button', [B, D]); await p.evaluate(() => { ui.input.zoom = 3.2; }); await get();
  }
  await down(3, ...TO); await up(3); i = await get(); check(i.torch, 'flashlight on'); await down(3, ...TO); await up(3); check(!(await get()).torch, 'flashlight off');
  a = (await get()).yaw; await up(2); await fresh(); await down(3, ...J); await slide(3, J[0] - 60, J[1] - 40); i = await get(); check(i.yaw > 0.3, 'a thumb on JUMP can still steer', i.yaw); await up(3);
  // cancel
  await fresh(); await down(1, 180, 250); await slide(1, 180, 190); await down(2, 600, 150); await cancel(); i = await get(); check(i.mx === 0 && i.mz === 0 && !(await p.evaluate(() => document.querySelector('.hh-stick.on'))), 'a cancelled touch lets go', i);
  await down(1, 180, 250); await slide(1, 180, 190); await p.evaluate(() => dispatchEvent(new Event('blur'))); check((await get()).mz === 0, 'losing focus lets go'); await cancel();
  // A phone can take a finger away without telling us. Whatever happens, the walk must end, and the next touch must steer again.
  const stopped = async msg => { const i = await get(); check(i.mx === 0 && i.mz === 0, msg + ': stops', i); check(!(await p.evaluate(() => document.querySelector('.hh-stick.on'))), msg + ': stick gone'); };
  const again = async msg => { await cancel(); await down(9, 180, 250); await slide(9, 180, 190); check(near((await get()).mz, -1), msg + ': the next touch walks'); await up(9); await stopped(msg + ', after'); };
  const walk = async () => { await fresh(); await down(1, 180, 250); await slide(1, 180, 190); check(near((await get()).mz, -1), 'walking'); };
  const POINTER = ['pointerup', 'pointercancel'], ALL = [...POINTER, 'touchend', 'touchcancel'], deaf = v => p.evaluate(x => { window.DEAF = x; }, v || []);
  await walk(); await p.evaluate(() => { const d = document.createElement('p'); d.id = 'sel'; d.textContent = 'some words'; d.style.cssText = 'user-select:text;-webkit-user-select:text'; document.body.append(d); getSelection().selectAllChildren(d); }); await p.waitForTimeout(60); await stopped('text got selected'); check(await p.evaluate(() => getSelection().isCollapsed), 'and the blue highlight is gone'); await again('text got selected');
  await walk(); await deaf(POINTER); await up(1); await stopped('no pointerup, only touchend'); await deaf(); await again('no pointerup');
  await walk(); await deaf(POINTER); await cancel(); await stopped('no pointercancel, only touchcancel'); await deaf(); await again('no pointercancel');
  await walk(); await deaf(ALL); await cancel(); await deaf(); check((await get()).mz < 0, 'the finger went and nobody said so'); await down(9, 180, 250); await slide(9, 180, 190); check(near((await get()).mz, -1), 'the next touch takes the stick over'); await up(9); await stopped('silence');
  await walk(); await down(2, 600, 150); await deaf(POINTER); await up(1); await stopped('the look finger stays down'); await deaf(); a = (await get(0)).yaw; await slide(2, 660, 150); check((await get(0)).yaw < a - 0.3, 'and still looks'); await up(2);
  for (const k of ['blur', 'pagehide']) { await walk(); await p.evaluate(n => dispatchEvent(new Event(n)), k); await stopped(k); await again(k); }
  await walk(); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await stopped('screen off'); await again('screen off');
  check(await p.evaluate(() => { const e = document.createElement('div'); e.textContent = 'x'; document.body.append(e); const ok = getComputedStyle(e).userSelect === 'none' && getComputedStyle(document.body).userSelect === 'none'; e.remove(); return ok; }), 'nothing outside the game can be selected either');
  // pinch
  await fresh(); await down(2, 560, 200); await down(3, 660, 200); await slide(3, 760, 200); i = await get(0); check(near(i.zoom, 1.6, 0.05) && i.yaw === 0, 'fingers apart zoom in, no turn', i); await slide(3, 830, 200); await slide(2, 420, 200); i = await get(0); check(i.zoom === 0, 'all the way in is first person', i.zoom);
  await slide(2, 600, 200); await slide(3, 640, 200); i = await get(0); check(i.zoom > 3.2 && i.zoom <= 6.5, 'and back out', i.zoom); await up(2); await up(3);
  await fresh(); await down(1, 200, 200); await down(2, 560, 200); await slide(2, 700, 200); i = await get(0); check(i.zoom === 3.2 && i.yaw < -2, 'one finger each side never pinches', i); await up(1); await up(2);
  // prompts
  await fresh('prompts'); let q = await p.evaluate(() => [...document.querySelectorAll('.hh-prompt')].map(e => { const r = e.getBoundingClientRect(); return [e.textContent, r.x + r.width / 2, r.y + r.height / 2]; })); const c = q.find(x => /card/.test(x[0])), v = q.find(x => /valve/.test(x[0]));
  await down(4, c[1], c[2]); await up(4); check((await ev('use')).map(x => x.id).join() === 'pc_1', 'tap uses', await ev('use'));
  await down(1, 180, 250); await slide(1, 180, 190); await down(4, v[1], v[2]); i = await get(2); check(near(i.mz, -1), 'walk while holding'); a = await p.evaluate(() => +document.querySelector('.hh-prompt.held .ring').style.getPropertyValue('--p')); check(near(a, 0.5, 0.05), 'ring fills with time', a); await up(4); a = await ev('hold'); check(a.length === 2 && a[0].on && !a[1].on, 'hold on, hold off', a);
  await down(4, v[1], v[2]); await p.evaluate(() => { view.prompts = []; step(0.1); }); a = await ev('hold'); check(a.length === 4 && !a[3].on, 'a vanished prompt lets go', a); await cancel();
  await fresh('brace'); const K = await at('.hh-door'); await down(4, ...K); await get(0.3); await up(4); await get(0.6); a = await ev('hold'); check(a.length === 2 && a[0].on && !a[1].on, 'brace holds and lets go', a);
  await fresh('mash'); for (let k = 0; k < 4; k++) { await down(4, ...K); await up(4); await get(0.1); } a = await ev('mash'); b = await ev('hold'); check(a.length === 4 && b.length === 1, 'mashing keeps the brace', [a.length, b]); await get(0.8); check((await ev('hold')).length === 2, 'until you stop');
  await fresh('slam'); await down(4, ...K); check((await ev('use')).length === 1, 'the plate slams'); await p.evaluate(() => { view.prompts = [{ id: 'd_parlor', x: 0, y: 1, z: 7, label: 'Brace', icon: 'brace', hold: 99, p: 0.1 }]; step(0.1); }); check((await ev('hold')).length === 0, 'another door does not take a resting thumb'); await up(4);
  // asleep, menus, left hand, keyboard
  await fresh('asleep'); await down(1, 180, 300); await slide(1, 180, 200); await down(2, 700, 60); await slide(2, 740, 60); i = await get(0); check(i.mz === 0 && i.yaw < -0.3, 'asleep can look but not walk', i); await cancel();
  await fresh('pause'); await down(1, 60, 370); i = await get(); check(i.mz === 0 && !(await p.evaluate(() => document.querySelector('.hh-stick.on'))), 'menu blocks the stick'); await cancel(); await p.tap('text=Keep playing'); check(await p.evaluate(() => ui.sheet === null), 'keep playing closes');
  for (const n of [undefined, 'lefty']) { await fresh(n); const g = await p.evaluate(() => { const r = document.querySelector('.hh-bag').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await down(1, ...g); await slide(1, g[0], g[1] - 60); check(near((await get()).mz, -1), 'a thumb on the satchel can walk ' + (n || '')); await up(1); check(await p.evaluate(() => ui.sheet === null), 'and does not open it');
    await down(1, ...g); await up(1); await p.waitForTimeout(60); check(await p.evaluate(() => ui.sheet) === 'satchel', 'a tap on the satchel opens it', await p.evaluate(() => String(ui.sheet))); }
  await fresh('lefty'); await down(1, 700, 250); await slide(1, 700, 190); check(near((await get()).mz, -1), 'left-handed stick is on the right'); await up(1);
  await fresh(); await hunt(1); await get(); await p.keyboard.down('KeyW'); await p.keyboard.down('KeyD'); await p.keyboard.down('ShiftLeft'); i = await get(); check(near(i.mx, 0.707) && near(i.mz, -0.707) && i.sprint, 'WASD and shift', i); await p.keyboard.up('ShiftLeft'); await p.keyboard.down('KeyC'); check((await get()).sneak, 'C sneaks'); for (const k of ['KeyC', 'KeyW', 'KeyD']) await p.keyboard.up(k);
  await p.keyboard.press('Space'); check((await get()).jump, 'space jumps'); await p.keyboard.press('KeyF'); check((await get()).torch, 'F lights'); await p.evaluate(() => { view.prompts = [{ id: 'x', x: 0, y: 1, z: 4, label: 'Use', icon: 'use', hold: 0 }]; step(0.1); }); await p.keyboard.press('KeyE'); check((await ev('use')).length === 1, 'E uses');
  await p.mouse.move(500, 200); await p.mouse.down({ button: 'right' }); await p.mouse.move(600, 200); await p.mouse.up({ button: 'right' }); check((await get(0)).yaw < -0.3, 'right drag looks'); await p.mouse.wheel(0, 400); check((await get(0)).zoom > 3.2, 'wheel zooms out'); await p.keyboard.press('Escape'); check(await p.evaluate(() => ui.sheet === 'pause'), 'Escape opens the menu');
  // peers cannot inject anything
  await p.evaluate(() => { demo('hud'); window.HACK = 0; const x = '<img src=x onerror="window.HACK=1">'; view.state.players.b.name = x; ui.say({ who: 'zz', name: x, text: x }); ui.toast(x); ui.bubble('b', { say: x }); step(1); ui.show('lobby', { code: 'BRKT', roster: [{ pid: 'b', slot: 1, char: x, name: x, on: true }] }); ui.show('credits', { awards: [{ name: x, title: x, line: x, char: x }] }); }); await p.waitForTimeout(80); check(await p.evaluate(() => window.HACK === 0 && !document.querySelector('.hh img[src="x"]')), 'names and lines are text only');
  // the first touch: the menu is out of reach until somebody has put a hand on the glass, then never again
  await fresh('title_gate'); check(await p.evaluate(() => document.querySelector('.fr-title .menu').inert && !!document.querySelector('.fr-wake')), 'the glass is shut at first'); await p.tap('.fr-wake'); await p.waitForSelector('.fr-wake', { state: 'detached', timeout: 4000 }); check(await p.evaluate(() => !document.querySelector('.fr-title .menu').inert), 'a touch opens the menu'); await p.evaluate(() => { ui.show('hud'); ui.show('title', { gate: true }); }); check(await p.evaluate(() => !document.querySelector('.fr-wake')), 'the glass opens once per visit');
  // join keypad and nickname list
  await fresh('title'); await p.tap('text=Join code'); for (const k of 'BRKT') await p.tap(`.keys button:text-is("${k}")`); await p.tap('text=Open the door'); check((await ev('join'))[0]?.code === 'BRKT', 'typed code joins', await ev('join'));
  await fresh('lobby'); await p.tap('.nick'); await p.tap('.char >> nth=2'); a = (await ev('pick')).pop(); check(a?.char === 'dex' && a.name === 'Brave Dex', 'pick sends character and name', a);
  await fresh('lobby_pick'); const L = () => p.evaluate(() => [document.querySelector('.start').disabled, document.querySelector('.start').innerText, document.querySelector('.miss').innerText, document.querySelectorAll('.line .mine').length, [...document.querySelectorAll('.tags i')].map(e => e.innerText).join()].join('|')); a = await L(); check(a === 'true|Pick someone|MISSING|0|Friend 2,Friend 4', 'nobody is picked at first', a);
  await p.tap('.char >> nth=1'); a = await L(); check(a.startsWith('true|Pick someone|TAKEN|0') && !(await ev('pick')).length, 'a friend who is taken cannot be picked', a); await p.tap('.char >> nth=2'); a = await L(); check(/^false\|Go inside\|MISSING\|1/.test(a), 'a free one can', a);
  await p.evaluate(() => { const r = ['dex', null].map((char, i) => ({ pid: 'x' + i, slot: i, char, on: true, host: !i, me: !!i })); ui.show('lobby', { roster: r, char: null }); }); a = await L(); check(a === 'true|Pick someone|TAKEN|0|Host', 'somebody was quicker', a);
  // typing pace follows the voice
  await fresh(); await p.evaluate(() => { ui.say('dex', 'I am not scared. I am walking fast on purpose.'); step(1); }); a = await p.evaluate(() => document.querySelectorAll('.hh-sub i.on').length / document.querySelectorAll('.hh-sub p i').length); check(a > 0.3 && a < 0.7, 'letters keep pace with the voice', a);
  rows.push(['touch, keys, mouse, safety', `${ok}/${n}`]); await p.context().close();
}
await Promise.all(layout); if (!only || only === 'touch') await touch(); // alone: flicks are timed, and a busy machine drops them
await browser.close(); for (const e of [...new Set(errors)].slice(0, 5)) console.log('console error:', e.slice(0, 300)); if (errors.length) fails++;
console.log(rows.sort().map(r => r[0].padEnd(30) + r[1]).join('\n') + `\nconsole errors: ${errors.length}   ${((Date.now() - T0) / 1000).toFixed(0)} s`); process.exit(fails ? 1 : 0);
