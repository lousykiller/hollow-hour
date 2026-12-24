// What a cutscene draws over the picture: black, captions, the phone's camera screen, the title, the Skip button. Its own styles, so the rest of the interface never has to know.
import { h, setText, setCls, clamp } from './dom.js';
import { CHARS } from './text.js';

const CSS = `
.hh-cine{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.hh-cine .blk{position:absolute;inset:0;background:#000;opacity:0}
.hh-cine .wait{position:absolute;left:0;right:0;bottom:calc(var(--m-b) + 14%);text-align:center;font:400 17px/1.2 var(--display);color:var(--paper2);letter-spacing:.06em;opacity:0;transition:opacity .8s}.hh-cine .wait.on{opacity:.85}
.hh-cine .cap{position:absolute;left:calc(var(--m-l) + 4%);top:calc(var(--m-t) + 13%);max-width:46%;visibility:hidden;text-shadow:0 2px 14px rgba(0,0,0,.95),0 0 3px rgba(0,0,0,.9)}
.hh-cine .cap.on{visibility:visible}.hh-cine .cap.right{left:auto;right:calc(var(--m-r) + 4%);text-align:right}
.hh-cine .cap.low{top:auto;bottom:calc(var(--m-b) + 32%);left:calc(var(--m-l) + 8%);max-width:21%}
.hh-cine .cap b{display:block;font:400 clamp(34px,11vmin,64px)/.95 var(--display);color:var(--c);letter-spacing:.02em}
.hh-cine .cap b i{font-style:normal;color:var(--chalk);opacity:.85;margin-left:.18em}
.hh-cine .cap p{margin:5px 0 0;font:500 clamp(17px,4.6vmin,25px)/1.2 var(--text);color:var(--chalk)}
.hh-cine .cap em{display:inline-block;margin-top:8px;padding:3px 10px 4px;font:800 14px/1.1 var(--text);background:var(--c);color:var(--ink);border-radius:2px}
.hh-cine .rec{position:absolute;inset:0;visibility:hidden;font:500 15px/1 ui-monospace,Menlo,Consolas,monospace;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.8)}.hh-cine .rec.on{visibility:visible}
.hh-cine .rec::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.5)),repeating-linear-gradient(0deg,rgba(255,255,255,.028) 0 1px,transparent 1px 3px)}
.hh-cine .rec .k{position:absolute;width:30px;height:30px;border:solid rgba(255,255,255,.85);border-width:2px 0 0 2px}
.hh-cine .rec .k:nth-of-type(1){left:7%;top:13%}.hh-cine .rec .k:nth-of-type(2){right:7%;top:13%;rotate:90deg}.hh-cine .rec .k:nth-of-type(3){right:7%;bottom:13%;rotate:180deg}.hh-cine .rec .k:nth-of-type(4){left:7%;bottom:13%;rotate:270deg}
.hh-cine .rec .dot{position:absolute;left:calc(7% + 14px);top:calc(13% + 13px);display:flex;gap:8px;align-items:center}.hh-cine .rec .dot::before{content:"";width:11px;height:11px;border-radius:50%;background:#ff3b30;animation:hhrec 1.2s steps(2) infinite}@keyframes hhrec{50%{opacity:.15}}
.hh-cine .rec .clk{position:absolute;right:calc(7% + 14px);top:calc(13% + 9px);font-size:21px}.hh-cine .rec .clk.new{color:#ff6a5a}
.hh-cine .rec .bat{position:absolute;right:calc(7% + 14px);top:calc(13% + 38px);width:27px;height:13px;border:1.5px solid #fff;border-radius:3px;padding:1.5px}.hh-cine .rec .bat i{display:block;height:100%;width:22%;background:#ff3b30}
.hh-cine .film{position:absolute;inset:0;visibility:hidden;overflow:hidden}.hh-cine .film.on{visibility:visible}
.hh-cine .film::before{content:'';position:absolute;inset:3% 7%;border-radius:26px;box-shadow:0 0 0 60vmax #0b0705,inset 0 0 90px 30px rgba(20,8,2,.78)}
.hh-cine .film i{position:absolute;top:0;bottom:0;width:1px;background:rgba(255,238,205,.32)}.hh-cine .film i+i{width:2px;background:rgba(20,10,4,.4)}
.hh-cine .film b{position:absolute;width:7px;height:5px;border-radius:50% 40% 60% 50%;background:rgba(12,6,3,.75);box-shadow:120px 60px 0 -1px rgba(12,6,3,.6),-190px 130px 0 1px rgba(12,6,3,.55),260px -40px 0 -1px rgba(255,240,210,.5)}
.hh-cine .tear{position:absolute;inset:0;visibility:hidden;background:#0a0d12}.hh-cine .tear.on{visibility:visible}.hh-cine .tear canvas{width:100%;height:100%;image-rendering:pixelated}
.hh-cine .ttl{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;visibility:hidden;background:radial-gradient(ellipse at center,rgba(4,3,6,.55),rgba(4,3,6,0) 70%)}.hh-cine .ttl.on{visibility:visible}
.hh-cine .ttl b{font:400 clamp(44px,15.5vmin,132px)/.98 var(--display);color:var(--chalk);letter-spacing:.05em;text-shadow:0 0 34px rgba(242,169,59,.5),0 3px 18px #000}.hh-cine .ttl b span{display:inline-block;opacity:0}
.hh-cine .goal{position:absolute;left:0;right:0;top:34%;text-align:center;font:400 clamp(26px,8vmin,54px)/1.12 var(--display);color:var(--chalk);text-shadow:0 0 22px rgba(0,0,0,.95),0 2px 8px #000;opacity:0;padding:0 6%;letter-spacing:.03em}
.hh-cine .skip{position:absolute;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;right:calc(var(--m-r) + 6px);bottom:calc(var(--m-b) + 9% + 6px);pointer-events:auto;min-width:92px;height:48px;padding:0 16px;border:1.5px solid rgba(234,215,172,.55);border-radius:24px;background:rgba(10,7,5,.62);color:var(--chalk);font:800 16px/1 var(--text);opacity:0;visibility:hidden;transition:opacity .4s,visibility .4s}
.hh-cine .skip i{position:absolute;inset:0;background:var(--amber);opacity:.55;transform:scaleX(0);transform-origin:left}.hh-cine .skip.down i{transform:none;transition:transform .6s linear}.hh-cine .skip span{position:relative}
.hh-cine .skip.on{opacity:.88;visibility:visible}.hh-cine .skip.mine{background:var(--amber);color:var(--ink);opacity:1}
body .hh-cine .rec.up{left:calc(50% - 36vh);right:calc(50% - 36vh)}.hh-cine .rec b{display:none}.hh-cine .rec.up b{display:block;position:absolute;top:0;bottom:0;right:100%;width:50vw;background:rgba(3,3,6,.6);-webkit-backdrop-filter:blur(16px) saturate(.8);backdrop-filter:blur(16px) saturate(.8);box-shadow:inset 0 0 60px rgba(0,0,0,.6)}.hh-cine .rec.up b+b{right:auto;left:100%}.tall .hh-cine .rec b{display:none!important}.hh-cine .rec.up .k:nth-of-type(n){--in:5%}.tall .hh-cine .rec.up{left:0;right:0}
.tall .hh-cine .cap{top:calc(var(--m-t) + 12%);max-width:84%}.tall .hh-cine .cap.low{top:21%;bottom:auto;left:calc(7% + 14px)}.hh-cine .ttl .w{font-style:normal;display:inline-block;white-space:nowrap}
.tall .hh-cine .ttl b{font-size:13.2vmin}.hh-cine .ttl.slam{background:none;place-content:center end;padding-right:9%}body .hh-cine .ttl.slam b{font-size:clamp(84px,33vmin,240px);letter-spacing:.02em}.tall .hh-cine .ttl.slam{place-content:end center;padding:0 0 calc(var(--m-b) + 27.2%)}body .hh-cine .ttl.card{place-content:center;padding:0;text-align:center}body .hh-cine .ttl.card b{font-size:clamp(26px,11vmin,84px);line-height:1.25;letter-spacing:.08em}.tall .hh-cine .skip{bottom:calc(var(--m-b) + 10%)}
.hh-cine .ttl.name{background:none;place-content:end center;padding:0 0 calc(var(--m-b) + 37vh)}body .hh-cine .ttl.name b{font-size:clamp(60px,25vmin,190px);letter-spacing:.06em;line-height:.9}.tall .hh-cine .ttl.name{padding:0 0 calc(var(--m-b) + 41vh)}body.tall .hh-cine .ttl.name b,.tall .hh-cine .ttl.name b{font-size:17vmin;letter-spacing:.04em}
`;
const seed = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

const HOLD = 0.6; // seconds on the Skip button, so a stray thumb never costs anyone the scene
export function createCineUI(root, { onSkip } = {}) {
  if (!document.getElementById('hh-cine-css')) { const st = document.createElement('style'); st.id = 'hh-cine-css'; st.textContent = CSS; document.head.append(st); }
  const blk = h('div.blk'), wait = h('div.wait', 'Waiting for the others to arrive...'), capB = h('b'), capP = h('p'), capE = h('em'), cap = h('div.cap', capB, capP, capE);
  const clk = h('div.clk'), secs = h('span'), rec = h('div.rec', h('b'), h('b'), h('i.k'), h('i.k'), h('i.k'), h('i.k'), h('div.dot', secs), clk, h('div.bat', h('i')));
  const snow = document.createElement('canvas'); snow.width = 96; snow.height = 44; const tear = h('div.tear', snow);
  const film = h('div.film', h('i'), h('i'), h('b')); // an old picture: the gate, a scratch or two, dust
  const ttl = h('div.ttl', { role: 'status' }, h('b')), goal = h('div.goal', { role: 'status' });
  let mine = false; const skip = h('button.skip', { 'aria-label': 'Hold to skip this scene' }, h('i'), h('span')), word = skip.lastChild;
  let press = 0, held = 0; const vote = on => { mine = on; onSkip?.(on); paint(); }, up = () => { clearTimeout(press); press = 0; setCls(skip, 'down', false); };
  skip.addEventListener('pointerdown', e => { if (mine) return vote(false); up(); held = e.timeStamp; setCls(skip, 'down', true); const id = press = setTimeout(() => setTimeout(() => { if (press !== id) return; up(); vote(true); }, 30), HOLD * 1000); });
  for (const e of ['pointerup', 'pointercancel', 'pointerleave']) skip.addEventListener(e, ev => { const long = press && ev.type === 'pointerup' && ev.timeStamp - held >= HOLD * 1000; up(); if (long) vote(true); }); // a slow phone may hear the timer late: the finger's own clock decides
  skip.addEventListener('contextmenu', e => e.preventDefault());
  skip.addEventListener('click', e => { if (!e.detail) vote(!mine); }); // keyboard and screen readers: one press
  const el = h('div.hh-cine', rec, tear, cap, ttl, film, blk, wait, goal, skip); root.insertBefore(el, root.querySelector('.hh-sub'));
  let capKey = '', titleKey = '', goalT = 0, goalMax = 0, named = null, votes = 0, voters = 1, waitT = 0, snowT = 0;
  const paint = () => { setText(word, voters > 1 ? `Hold to skip ${votes}/${voters}` : 'Hold to skip'); setCls(skip, 'mine', mine && voters > 1); };
  const opacity = (e, v) => { v = Math.round(clamp(v, 0, 1) * 100) / 100; if (e._o !== v) { e._o = v; e.style.opacity = v; e.style.visibility = v ? 'visible' : 'hidden'; } };

  function fuzz(dt) { // television snow, twelve pictures a second, never brighter than grey
    if ((snowT -= dt) > 0) return; snowT = 0.083; const g = snow.getContext('2d'), d = g.createImageData(96, 44); for (let i = 0; i < d.data.length; i += 4) { const y = (i / 4 / 96) | 0, v = Math.random() * (y % 11 < 2 ? 130 : 82); d.data[i] = v; d.data[i + 1] = v * 1.02; d.data[i + 2] = v * 1.12; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  }
  const quiet = () => { opacity(blk, 0); setCls(cap, 'on', false); setCls(rec, 'on', false); setCls(tear, 'on', false); setCls(ttl, 'on', false); setCls(wait, 'on', false); setCls(skip, 'on', false); mine = false; capKey = titleKey = ''; waitT = 0; named = null; };
  /** t: { text, t: seconds it has been up, out: seconds it has been going, slam, card, name }. slam: it lands. card: words on the dark. name: a slam in the middle, low, for the two names */
  function title(t) {
    setCls(ttl, 'on', !!t); if (!t) return; setCls(ttl, 'slam', !!t.slam && !t.name); setCls(ttl, 'card', !!t.card); setCls(ttl, 'name', !!t.name);
    ttl.firstChild.style.opacity = 1 - clamp((t.out ?? -1) / 0.6, 0, 1);
    const b = ttl.firstChild; if (titleKey !== t.text) { titleKey = t.text; b.replaceChildren(...t.text.split(/(\s)/).map(w => w === '\n' ? h('br') : w === ' ' ? ' ' : h('i.w', ...[...w].map(x => h('span', x))))); b._l = [...b.querySelectorAll('span')]; }
    b._l.forEach((e, i) => { const k = t.slam ? clamp(t.t / 0.09, 0, 1) : clamp((t.t - 0.1 - seed(i + 3) * 1.1) / 0.5, 0, 1); e.style.opacity = k.toFixed(2); e.style.transform = t.slam ? `scale(${(1 + (1 - clamp(t.t / 0.16, 0, 1)) * 0.7).toFixed(2)})` : `translateY(${((1 - k) * 12).toFixed(1)}px)`; });
  }
  return {
    el,
    /** o: { black, waiting, caption:{who, text, you, by, side, u}, rec:{secs, clock, flip}, static, title:{text, t}, skip:{votes, voters, mine} } */
    show(o, dt = 0.016) {
      opacity(blk, o.black || 0); waitT = o.waiting ? waitT + dt : 0; setCls(wait, 'on', waitT > 1.5);
      const c = o.caption; setCls(cap, 'on', !!c);
      if (c) {
        if (capKey !== c.who + c.text) { // "DEX, 16. Made the dare." -> a big name, then the rest
          capKey = c.who + c.text; const m = /^([^,]+), (\d+)\. (.*)$/.exec(c.text) || [0, c.text, '', '']; capB.replaceChildren(m[1], m[2] ? h('i', m[2]) : ''); setText(capP, m[3]);
          cap.style.setProperty('--c', c.colour || CHARS[c.who]?.colour || '#ffdf5a'); setText(capE, c.you ? 'This is you' : c.by || ''); capE.hidden = !(c.you || c.by); setCls(cap, 'right', c.side === 'right'); setCls(cap, 'low', c.side === 'low');
        }
        cap.style.opacity = clamp(c.u * 4, 0, 1); cap.style.transform = `translate3d(${((1 - clamp(c.u * 3, 0, 1)) ** 2 * -26 * (c.side === 'right' ? -1 : 1)).toFixed(1)}px,0,0)`;
      }
      setCls(rec, 'on', !!o.rec); if (o.rec) { setCls(rec, 'up', !!o.rec.upright); const s = Math.max(0, o.rec.secs | 0); setText(secs, `REC 0:${String(s).padStart(2, '0')}`); setText(clk, o.rec.clock); setCls(clk, 'new', !!o.rec.flip); }
      setCls(tear, 'on', !!o.static); if (o.static) fuzz(dt);
      setCls(film, 'on', !!o.film); if (o.film) { const f = Math.floor(o.film.t * 12), [a, b, d] = film.children; film.style.transform = `translateY(${o.film.calm ? 0 : ((seed(f) - 0.5) * 2.4).toFixed(1)}px)`; a.style.left = (18 + seed(f >> 3) * 64).toFixed(1) + '%'; b.style.left = (12 + seed((f >> 2) + 9) * 76).toFixed(1) + '%'; d.style.left = (15 + seed(f + 4) * 70).toFixed(0) + '%'; d.style.top = (12 + seed(f + 7) * 70).toFixed(0) + '%'; d.style.visibility = f % 3 ? 'hidden' : ''; }
      title(o.title);
      const s = o.skip; setCls(skip, 'on', !!s); if (s) { votes = s.votes; voters = Math.max(1, s.voters); paint(); }
    },
    fade(v) { opacity(blk, v); },
    /** The scene is over. A few words stay up as the players take control. */
    end(text, soft) { quiet(); opacity(blk, soft ? 0 : 1); goalT = text ? 4.6 : 0; goalMax = goalT; setText(goal, text || ''); },
    /** The one name that is given in play, in the lettering of 3:07, while everybody can still move. */
    name(text, dur = 3) { named = text ? { text, t: 0, dur, slam: 1, name: 1 } : null; },
    idle(dt) { if (named) { named.t += dt; named.out = named.t - named.dur; if (named.out > 0.6) named = null; title(named); } if (goalT > 0) { goalT -= dt; opacity(goal, Math.min(1, goalT / 0.8, (goalMax - goalT) / 0.6)); } },
    clear() { quiet(); goalT = 0; opacity(goal, 0); },
  };
}
