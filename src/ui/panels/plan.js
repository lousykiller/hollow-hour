// The floor plan: every room on one sheet of old paper, one floor at a time. You, your friends, what is locked, and where to go next. Never the monster.
import { h, svg, setText, setCls } from '../dom.js';
import { icon } from '../icons.js';
import { portrait } from '../portraits.js';
import { nameOf, colourOf } from '../hud.js';
import { PLAN, ITEMS } from '../../shared/text/puzzles.js';
import { ROOMS, DOORS } from '../../shared/mapdata.js';
import { ANCHORS } from '../../shared/anchors.js';
import { guideOf } from '../../sim/features/plan.js';
import { box, hatch, pen, seed, INK, FLAME } from './ink.js';

// b = what the sheet covers in metres, x0 z0 x1 z1. North is up.
export const FLOORS = {
  up: { b: [-24, -13, 24, 17], rooms: { westhall: 0, nursery: 0, piproom: 0, easthall: 0, odette: 0, den: 0, foyer: [-7, 13, 7, 16], servstair: [-9.5, -12.4, -7, -9] } },
  ground: { b: [-23, -23, 30, 17], rooms: { foyer: 0, parlor: 0, dining: 0, kitchen: 0, servstair: 0, cellarstair: 0, library: 0, guestroom: 0, gallery: 0, ballroom: 0, workshop: 0 } },
  down: { b: [-26, -21, -4, 9], rooms: { cellar: 0, cellarstair: 0 } },
  out: { b: [-35, -74, 6, -19], rooms: { glasshouse: 0, maze: 0 } },
};
const LABEL = { servstair: '', cellarstair: '', foyer: 'Front Hall', maze: 'The Maze', glasshouse: 'Glasshouse' };
export const floorOf = (room, y) => (room === 'glasshouse' || room === 'maze' ? 'out' : y > 2.5 ? 'up' : y < -2.5 ? 'down' : 'ground');
const rect = (f, id) => FLOORS[f].rooms[id] || ROOMS[id].b;
const shown = (s, id) => !(id in PLAN.secret) || !!s.puz.plan.rooms[id];
const doorsOn = (s, f) => DOORS.filter(d => d.kind !== 'arch' && Math.abs(d.y - { up: 5, ground: 0, down: -5, out: 0 }[f]) < 1 && d.a in FLOORS[f].rooms | d.b in FLOORS[f].rooms && shown(s, d.a) && shown(s, d.b) && !(d.kind === 'bookcase' && !s.puz.plan.rooms.gallery));

function sheet(s, f, sel) {
  const { b: [x0, z0, x1, z1], rooms } = FLOORS[f], K = 10, W = (x1 - x0) * K, H = (z1 - z0) * K, X = x => (x - x0) * K, Z = z => (z - z0) * K; seed(41); let out = box(2, 2, W - 4, H - 4, '#c3b490', { k: 3, w: 3 }) + hatch(6, 6, W - 12, H - 12, { gap: 34, op: 0.09 });
  for (const id in rooms) {
    if (!shown(s, id)) continue; const [a, c, d, e] = rect(f, id), w = (d - a) * K, t = (e - c) * K, been = s.puz.plan.rooms[id];
    out += box(X(a), Z(c), w, t, id === sel ? '#f3e4b8' : been ? '#e2d4af' : '#b5a682', { k: 1.6, w: been ? 4 : 2.4, a: been ? '' : 'stroke-dasharray="9 7"' });
    if (been) out += hatch(X(a) + 3, Z(e) - Math.min(20, t * 0.2), w - 6, Math.min(18, t * 0.18), { gap: 7, op: 0.35 }); if (id === 'maze') for (let i = 1; i < 5; i++) out += pen([[X(a) + i * 26, Z(c) + i * 26], [X(d) - i * 26, Z(c) + i * 26], [X(d) - i * 26, Z(e) - i * 26], [X(a) + i * 26, Z(e) - i * 26 - 18]], { op: 0.35, w: 3 });
    const name = LABEL[id] ?? (f === 'up' && id === 'foyer' ? 'Balcony' : ROOMS[id].name), text = f === 'up' && id === 'foyer' ? 'Balcony' : name, tall = w < 60, L = tall ? [text] : text.split(' ').length > 1 && w < 135 ? text.split(' ') : [text], size = f === 'out' ? 27 : 19;
    out += L[0] ? `<text transform="translate(${X((a + d) / 2)} ${Z(tall || t < 60 ? (c + e) / 2 : c + Math.min(2.6, (e - c) * 0.24))})${tall ? ' rotate(-90)' : ''}" font-size="${size}" text-anchor="middle" fill="${INK}" opacity="${been ? 1 : 0.72}">${L.map((l, i) => `<tspan x="0" y="${((i - (L.length - 1) / 2) * 1.02 + 0.34) * size}">${l}</tspan>`).join('')}</text>` : pen(Array.from({ length: 9 }, (_, i) => [i % 2 ? X(d) - 4 : X(a) + 4, Z(c) + 8 + i * (t - 16) / 8]), { op: 0.5 });
  }
  for (const d of doorsOn(s, f)) { const x = X(d.x), z = Z(d.z), l = d.w * K * 0.6; out += d.axis === 'x' ? box(x - l, z - 3.5, l * 2, 7, s.doors[d.id]?.locked ? '#5d1a14' : '#f3e4b8', { w: 1.6, k: 0.6 }) : box(x - 3.5, z - l, 7, l * 2, s.doors[d.id]?.locked ? '#5d1a14' : '#f3e4b8', { w: 1.6, k: 0.6 }); }
  if (f === 'ground') out += box(X(-1.6), Z(16) - 3, 32, 8, '#5d1a14', { w: 1.6, k: 0.6 });
  return svg(`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>`);
}
// Rooms the party can walk into right now without a key.
function reach(s) {
  const seen = new Set(Object.values(s.players).map(p => p.room)), q = [...seen]; while (q.length) { const r = q.pop(); for (const d of DOORS) if (!s.doors[d.id]?.locked && (d.a === r || d.b === r)) { const o = d.a === r ? d.b : d.a; if (!seen.has(o)) { seen.add(o); q.push(o); } } } return seen;
}
/** May the plan show where the goal is? */
export const told = (s, me) => s.objective?.x !== undefined && (!!s.objective.mark || guideOf(s) > 0 || s.players[me]?.char === 'milo'); // Milo always knows which room is next
/** One plain line about a room. */
export function about(s, id, me) {
  const o = s.objective, z = s.puz.plan, who = Object.entries(s.players).filter(([k, p]) => k !== me && p.room === id && p.st !== 'away').map(([, p]) => nameOf(p)), out = [];
  const inHere = s.players[me]?.room === id;
  if (o && inHere && (s.lesson || s.chase)) out.push(o.text);   // the lesson or the danger is where you stand
  else if (o?.room === id && told(s, me)) out.push((inHere ? '' : PLAN.goal) + o.text); else if (!reach(s).has(id)) { const d = DOORS.find(q => (q.a === id || q.b === id) && s.doors[q.id]?.locked), k = d && s.doors[d.id].locked; out.push(PLAN.locked + ' ' + (s.satchel.includes(k) ? `You have the ${ITEMS[k].name.toLowerCase()}.` : PLAN.need[k] ?? PLAN.need.story)); }
  else if (!z.rooms[id]) out.push(PLAN.unseen); else if (Object.entries(s.puz.items).some(([k, a]) => k.startsWith('k_') && ANCHORS[a]?.room === id)) out.push(PLAN.lost); else out.push(s.players[me]?.room === id ? PLAN.here : PLAN.quiet);
  if (who.length) out.push(`${who.join(' and ')} ${who.length > 1 ? 'are' : 'is'} here.`); return out.join(' ');
}

export function planPanel(ctx) {
  const mine = () => ctx.state().players[ctx.me()], home = () => { const p = mine(); return floorOf(p.room, p.y); }; let f = home(), sel = null, drawn = '';
  const map = h('div.pl-map'), pins = h('div.pl-pins'), tabs = h('div.pl-tabs', { role: 'tablist' }), name = h('h3'), line = h('p'), info = h('div.pl-info', { 'aria-live': 'polite' }, name, line), tok = new Map(), goal = h('i.pl-goal', svg(FLAME));
  const hold = h('div.pl-hold', map, pins), at = (e, x, z) => { const [a, c, d, g] = FLOORS[f].b; e.style.left = (Math.max(a + 1, Math.min(d - 1, x)) - a) / (d - a) * 100 + '%'; e.style.top = (Math.max(c + 1, Math.min(g - 1, z)) - c) / (g - c) * 100 + '%'; };
  hold.addEventListener('click', e => { const r = hold.getBoundingClientRect(), [a, c, d, g] = FLOORS[f].b, x = a + (e.clientX - r.left) / r.width * (d - a), z = c + (e.clientY - r.top) / r.height * (g - c), s = ctx.state(); let best = null, bd = 2.5;
    for (const id in FLOORS[f].rooms) if (shown(s, id)) { const [p, q, u, v] = rect(f, id), k = Math.hypot(Math.max(p - x, 0, x - u), Math.max(q - z, 0, z - v)); if (k < bd) { bd = k; best = id; } } if (best) { sel = best; ctx.sfx('ui_tap'); p.draw(s); } });
  const goalOn = s => { const o = s.objective; return told(s, ctx.me()) && o.room in ROOMS && !['yard', 'tower'].includes(o.room) ? floorOf(o.room, o.y) : null; };
  const p = { title: 'Floor plan', at: null, hero: 1, cls: 'hp-plan', el: hold, side: h('div.hp-side.pl-side', tabs, info),
    sig: s => [f, sel, s.puz.plan.rooms, Object.values(s.doors).map(d => d.locked), s.objective?.text, s.objective?.room, s.objective?.mark, !!s.lesson, told(s, ctx.me()), Object.values(s.players).map(q => [q.room, q.st]), s.satchel.length],
    draw(s) {
      const o = s.objective, gf = goalOn(s), pick = sel ?? (gf === f && shown(s, o.room) ? o.room : mine().room in FLOORS[f].rooms ? mine().room : Object.keys(FLOORS[f].rooms)[0]), k = JSON.stringify([f, pick, s.puz.plan.rooms, Object.values(s.doors).map(d => d.locked)]);
      if (k !== drawn) { drawn = k; const [a, c, d, e] = FLOORS[f].b; hold.style.setProperty('--ar', (d - a) / (e - c)); map.replaceChildren(sheet(s, f, pick));
        for (const e2 of pins.querySelectorAll('.pl-lock')) e2.remove(); for (const q of doorsOn(s, f)) { const l = s.doors[q.id]?.locked; if (!l) continue; const e3 = h('i.pl-lock' + (s.satchel.includes(l) ? '.have' : ''), icon(l === 'story' ? 'lock' : 'key')); at(e3, q.x, q.z); pins.prepend(e3); } }
      tabs.replaceChildren(...Object.entries(PLAN.floors).map(([i, t]) => h(`button.hp-chip${i === f ? '.on' : ''}`, { role: 'tab', onclick: () => { f = i; sel = null; ctx.sfx('ui_tap'); p.draw(ctx.state()); p.live(ctx.state()); } }, t, gf === i && h('i.pl-dot', svg(FLAME)))));
      const n = pick === 'foyer' ? 'Front Hall' : ROOMS[pick].name; setText(name, n); setText(line, mine().room === 'tower' ? PLAN.off : about(s, pick, ctx.me()));
      if (gf === f) { pins.append(goal); const vague = o.find || guideOf(s) < 2; const [a, c, d, e] = o.room in FLOORS[f].rooms ? rect(f, o.room) : [o.x, o.z, o.x, o.z]; at(goal, vague ? (a + d) / 2 : o.x, vague ? c + (e - c) * 0.32 : o.z); } else goal.remove();
    },
    live(s) { // the people
      for (const [id, q] of Object.entries(s.players)) {
        if (q.st === 'away') { tok.get(id)?.el.remove(); tok.delete(id); continue; } let t = tok.get(id); const me = id === ctx.me(), z = q.st === 'asleep', k = q.char + z;
        if (!t) { t = { el: h('i.pl-who' + (me ? '.me' : ''), { style: `--c2:${colourOf(q)}` }, h('i.pl-nose'), h('i.pl-face')) }; tok.set(id, t); } if (t.k !== k) { t.k = k; t.el.lastChild.replaceChildren(portrait(q.char, { asleep: z })); }
        const here = floorOf(q.room, q.y) === f && q.room !== 'tower'; if (!here) { t.el.remove(); continue; } if (!t.el.parentNode) pins.append(t.el); at(t.el, q.x, q.z); setCls(t.el, 'z', z); if (me) t.el.firstChild.style.transform = `rotate(${(-q.yaw).toFixed(2)}rad)`;
      }
    } };
  return p;
}
