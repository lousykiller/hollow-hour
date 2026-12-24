// node tests/play/chapters.mjs [a0,a3,...] : the chapter list on the real page. Picks each chapter, goes in, checks the place, the act card and the save. Screenshots in .shots/ch-*.png
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { serveDist } from '../../tools/serve.mjs'; import { CHAPTERS } from '../../src/sim/chapters.js';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
mkdirSync('.shots', { recursive: true }); const s = await serveDist(), b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(), errs = []; p.setDefaultTimeout(40000); p.on('pageerror', e => errs.push(e.stack?.slice(0, 400))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
const want = process.argv[2]?.split(',') || CHAPTERS.map(c => c.k); let fail = null, first = true;
try {
  await p.goto(s.url + '?q=0'); await p.waitForFunction('window.__hh'); await p.evaluate(() => localStorage.setItem('hh.save.v1', 'mine')); // whatever was saved must still be there afterwards
  for (const k of want) {
    const c = CHAPTERS.find(c => c.k === k);
    if (first) await p.locator('.fr-test').tap(); else { await p.evaluate(() => __hh.ui.show('pause', { solo: true })); await p.locator('.pause .hh-btn', { hasText: 'Chapters' }).tap(); } first = false; // the title, then from inside a game
    await p.locator('.chapter').nth(c.act).tap(); await p.locator('.char').first().tap({ timeout: 90000 }); await p.locator('.start:enabled').waitFor(); await p.waitForTimeout(300); const t0 = Date.now(); await p.locator('.start').tap(); await p.waitForFunction('__hh.mode==="play" && !__hh.game.state.lobby'); await p.waitForTimeout(1500);
    const over = await p.evaluate(() => { const c = document.querySelector('.hh-card'), r = c.closest('.hh'); return c.classList.contains('on') && !r.classList.contains('chasing') && +getComputedStyle(c).opacity > 0.95 ? ['.hh-toasts', '.hh-objective', '.hh-prompt', '.hh-topr'].filter(q => { const e = document.querySelector(q); return e && +getComputedStyle(e).opacity > 0.1; }) : []; }); if (over.length) throw new Error(`${k}: drawn over the title card: ${over}`);
    const card = await p.evaluate(() => document.querySelector('.hh-card')?.textContent), S = await p.evaluate(() => { const g = __hh.game, S = g.state, m = S.players[g.session.pid]; return { step: S.step, act: S.act, room: m.room, items: S.satchel, st: m.st, goal: S.objective?.text }; }); await p.waitForTimeout(4500); await p.screenshot({ path: `.shots/ch-${k}.png` });
    console.log(k, ((Date.now() - t0) / 1000).toFixed(1) + ' s', S.step, S.room, S.st, '|', S.goal, '|', card, '|', S.items.join(' ')); if (S.step !== c.step) throw new Error(`${k} began at ${S.step}`);
  }
  if (await p.evaluate(() => localStorage.getItem('hh.save.v1')) !== 'mine') throw new Error('a chapter game wrote over the save');
} catch (e) { fail = e; await p.screenshot({ path: '.shots/ch-fail.png' }); }
await b.close(); s.close(); if (fail || errs.length) { console.log('FAIL', fail?.message || '', errs.slice(0, 5).join('\n')); process.exit(1); } console.log('chapters ok');
