// Engraver's icons on a 24 grid. S = stroked paths, F = filled.
import { svg } from './dom.js';
import { GLYPHS } from './panels/glyphs.js';
const I = {
  cell: 'M7 3h10v18H7zM10.5 18.4h3M10 5.4h4',
  menu: 'M4 6.5h16M4 12h16M4 17.5h16',
  up: 'M5 14l7-7 7 7M5 19.5l7-7 7 7',
  sprint: 'M13 8l-3 5 4 3-1 5M10 13l-2.3 4.4H4M13 8l-4-.6L6.5 10.5M13 8l2.6 3.2 3.2.2M2.5 7h3M2 13.5h3|c14.8 4.3 1.9',
  sneak: '|e8 7.4 2.7 4.1|e8.3 14.3 1.9 1.9|e16 11.4 2.7 4.1|e15.7 18.3 1.9 1.9',
  torch: 'M4.6 19.6l-1.2-1.2 8-8 2.2 2.2-8 8zM11 10l1.6-3.8 5.2 5.2L14 13M15.6 2.6l-.1 1.9M21.4 8.4l-1.9.1M20 4l-1.9 1.9',
  ear: 'M8 18.5c1 2.5 4.5 2.3 4.8-.6.2-2.2 3.7-3.3 3.7-7.4A5.7 5.7 0 0 0 5 10.2M8.3 11a2.6 2.6 0 0 1 5.2-.4c0 2-2.3 2-2.3 3.9',
  chat: 'M3.5 5h17v11h-8.7L7.2 20v-4H3.5zM7.5 9h9M7.5 12h5.5',
  paw: '|e12 16 4.6 3.9|e5.3 11.2 1.9 2.5|e9.3 6.9 1.9 2.6|e14.7 6.9 1.9 2.6|e18.7 11.2 1.9 2.5',
  door: 'M6.5 21V4h11v17M4 21h16M9 7h6v4H9zM9 14h6v4H9z|c15.9 12.5 .7',
  hand: 'M8 12.5V6.2a1.3 1.3 0 0 1 2.6 0V11 4.8a1.3 1.3 0 0 1 2.6 0V11 6a1.3 1.3 0 0 1 2.6 0v7.5c0 4-1.8 6.7-5 6.7-2.6 0-4-1.2-5.2-3.6L4.3 13.7c-.6-1.4 1.3-2.3 2.1-1.1L8 14.6z',
  key: 'M13.8 10.2L4.5 19.5M5.5 18.5l2.3 2.3M8.3 15.7l2.3 2.3M20 7.5a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 0 1 7.4 0z',
  eye: 'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z|c12 12 2.8',
  hidden: 'M2.5 10.5s3.5 5 9.5 5 9.5-5 9.5-5M5.5 13.8L4 16.5M9.5 15.3L8.8 18.5M14.5 15.3l.7 3.2M18.5 13.8l1.5 2.7',
  book: 'M12 6.5C9.5 4.5 6.5 4.3 3.5 5v13.5c3-.7 6-.5 8.5 1.5 2.5-2 5.5-2.2 8.5-1.5V5c-3-.7-6-.5-8.5 1.5zM12 6.5V20',
  music: 'M9 17.5V5l9.5-2v12.5|e6.7 17.7 2.6 2|e16.2 15.7 2.6 2',
  bell: 'M12 3v2M5 17c2-1.8 2-4.5 2-7a5 5 0 0 1 10 0c0 2.5 0 5.2 2 7zM10 19.8c.6 1.4 3.4 1.4 4 0',
  candle: 'M9 10.5h6V20H9zM6 20.5h12M12 10.5V8M12 8c-2-1.5-1-3.5.3-5 1.2 1.7 1.7 3.5-.3 5z',
  fuse: 'M8.5 7h7v10h-7zM10 7V3.5h4V7M10 17v3.5h4V17M12 8.5c-1.5 2 1.5 4 0 7',
  soup: 'M3 11.5h18c0 5-3.5 8-9 8s-9-3-9-8zM8 8.5c-1.2-1.5 1-2.5 0-4.3M12 8.5c-1.2-1.5 1-2.5 0-4.3M16 8.5c-1.2-1.5 1-2.5 0-4.3',
  doll: 'M12 9.5l-5 10.5h10zM8.7 12.5L5 11M15.3 12.5L19 11M10 20v1.5M14 20v1.5M15.3 6a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0z',
  cylinder: 'M5 7.5v9c0 1.5 1.3 2.5 3 2.5h8c1.7 0 3-1 3-2.5v-9C19 6 17.7 5 16 5H8C6.3 5 5 6 5 7.5zM8.5 5v14M11 5v14M13.5 5v14',
  lock: 'M5.5 11h13v9.5h-13zM8 11V7.5a4 4 0 0 1 8 0V11|c12 15.5 1.7',
  map: 'M3 6l6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5zM9 3.5V18M15 6v14.5|c12 11 1.3',
  sheet: 'M5.5 3h9.5l3.5 3.5V21h-13zM8 9h8M8 12h8M8 15h8|c10 12.9 1|c13.7 9.9 1',
  card: 'M3.5 7l17-1.5V17l-17 1.5zM7 11.2l9.5-.8M8.5 14l6.5-.6',
  hide: 'M5 3.5h14V20H5zM12 3.5V20M6.5 20v1.5M17.5 20v1.5|c10.3 12 .8|c13.7 12 .8',
  wake: 'M18.5 13.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0zM12 10v3.5l2.5 1.5M4 7.5L7.5 4M20 7.5L16.5 4M7.5 18.8L6 21M16.5 18.8L18 21',
  lift: 'M5 3.5h14v17H5zM8.5 10.5L12 7l3.5 3.5M8.5 14l3.5 3.5 3.5-3.5',
  vault: 'M8 20v-6h8v6M3.5 13c1.5-7 10.5-9.5 16-3M20 5.5V10h-4.5M3 20h18',
  heave: 'M8 9.5h8v5H8zM12 7V2.5M9.5 5L12 2.5 14.5 5M8 12H5.5l-1 4.5V21M16 12h2.5l1 4.5V21',
  throw: 'M3 20c1.5-7.5 5.5-11.5 10-11.5M10.5 5.5l3.5 3-3 3.5M16 6.5h5v5h-5zM18.5 14.5v2M21 14l1 1.5M16 14l-1 1.5',
  steps: '|e8.4 15.6 2.3 3.6|e8 8.9 1 1.2|e10.2 9.4 .8 1|e6 10 .7 .9|e15.6 11.6 2.3 3.6|e16 4.9 1 1.2|e13.8 5.4 .8 1|e18 6 .7 .9',
  crawl: 'M3.5 20.5V11a8.5 8.5 0 0 1 17 0v9.5M7 20.5v-6a5 5 0 0 1 10 0v6M10 18.5h5M13 16.5l2 2-2 2M2.5 20.5h2M19.5 20.5h2',
  brace: 'M13.5 3.5h6V20.5h-6zM3 9.5l4 1 4-2.5M3 15.5l4-1.5 4 1.5M11 6v4M11 13.5v4',
  pull: 'M12 2v9M8.5 13.5c0-2 1.5-2.5 3.5-2.5s3.5.5 3.5 2.5v3.5c0 2.5-1.5 4-3.5 4s-3.5-1.5-3.5-4zM8.5 15.5h7M4.5 5v8M2.5 10.5l2 2.5 2-2.5M19.5 5v8M17.5 10.5l2 2.5 2-2.5',
  hit: 'M12 3l1.8 5 4.7-2.5-2.5 4.7 5 1.8-5 1.8 2.5 4.7-4.7-2.5L12 21l-1.8-5-4.7 2.5 2.5-4.7L3 12l5-1.8-2.5-4.7L10.2 8z',
  slam: 'M10 3.5h8.5V20.5H10zM15.5 12v1.5M3 8l4 1.5M2.5 12.2h4M3 16.5L7 15',
  shears: 'M8.5 15L17 3.5M15.5 15L7 3.5M10 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  lantern: 'M8 8h8l1 10H7zM9.5 8c0-4 5-4 5 0M6.5 20.5h11M12 15.5c-1.5-1-.8-2.5 0-3.5.8 1 1.5 2.5 0 3.5z',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  share: 'M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5V20h14v-7.5',
  copy: 'M8 8h11.5v12.5H8zM16 8V3.5H4.5V16H8',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  check: 'M4.5 12.5l5 5.5L19.5 6',
  close: 'M5.5 5.5l13 13M18.5 5.5l-13 13',
  back: 'M10.5 5L4 12l6.5 7M4.5 12H20',
  gear: 'M15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0zM18.7 12a6.7 6.7 0 1 1-13.4 0 6.7 6.7 0 0 1 13.4 0zM12 2.3v3M12 18.7v3M2.3 12h3M18.7 12h3M5.1 5.1l2.2 2.2M16.7 16.7l2.2 2.2M5.1 18.9l2.2-2.2M16.7 7.3l2.2-2.2',
  users: 'M2.5 20c0-4 2.5-6 6-6s6 2 6 6M15 13.7c3.5-.5 6.5 1.5 6.5 5.8M11.7 8a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0zM18.7 8.5a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0z',
  away: 'M7.5 2.5h9v19h-9zM10.5 18.5h3M2.5 9v6M21.5 9v6',
  asleep: 'M17.5 15.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 8 10.5zM15 4h5l-5 5.5h5',
  crown: 'M4 18.5h16M4.5 15.5L3.5 7l5 3.5L12 4.5l3.5 6 5-3.5-1 8.5z',
  rotate: 'M4 9h10v12H4zM16 12.5h4.5V5H12M14.5 2.5L12 5l2.5 2.5',
  leave: 'M13 3.5H5v17h8M9.5 12H21M17 8l4 4-4 4',
  bag: 'M5 9h14l1 11.5H4zM8.5 9c0-6 7-6 7 0M9 13h6',
  warn: 'M12 3.5L2.5 20h19zM12 9.5v5|c12 17.3 1',
  find: 'M16.5 10.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM15 15l5.5 5.5M8 10.5a2.5 2.5 0 0 1 2.5-2.5',
  snow: 'M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.8 4.3L12 6.5l2.2-2.2M9.8 19.7L12 17.5l2.2 2.2',
  seal: 'M12 4.5l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z',
  wave: 'M8 13V7.5a1.3 1.3 0 0 1 2.6 0V12 5.8a1.3 1.3 0 0 1 2.6 0V12 7a1.3 1.3 0 0 1 2.6 0v7c0 4-1.8 6.7-5 6.7-2.6 0-4-1.2-5.2-3.6L4.3 14c-.6-1.4 1.3-2.3 2.1-1.1L8 15zM18 4c1.3.8 2 2 2.2 3.5M20 2c1.2 1 1.9 2 2.2 3.5',
  dance: 'M12 8.5l-1 6 3.5 2-1 5M11 14.5l-4.5 1L7 20M12 8.5L7.5 7 6 3M12 8.5l4 1.5 3-3.5M18.5 13v4.5|c13.3 4.7 1.9|e17.3 17.7 1.5 1.1',
  scream: 'M12 3c5 0 7.5 3.5 7.5 8S16 21 12 21s-7.5-5.5-7.5-10S7 3 12 3zM8 8.5l2 1M16 8.5l-2 1|e12 15 2.2 3.2',
  point: 'M3 10.5l8.5-.5V6.5L21 12l-9.5 1.5v2.7c0 1.7-1 2.8-3 2.8H3',
  sit: 'M9.5 8v6.5h6V20M9.5 14.5L8 20M5.5 9v11M9.5 11l4 .8|c9.5 4.7 1.9',
  come: 'M9.5 9L8 14.5l3 1.5-1 5M8 14.5L5 20M9.5 9l5-2.5M9.5 9l4 3.5 3-1M17 5c2.5.5 4 2 4.2 4.5M21.2 9.5l-2-1.5M21.2 9.5L22.5 7.5|c9 4.7 1.9',
  goodnight: 'M16 14.5A7 7 0 1 1 8.5 5a5.7 5.7 0 0 0 7.5 9.5zM18 3.5v4M16 5.5h4',
  breath: 'M3 9.5h10a2.7 2.7 0 1 0-2.7-2.7M3 13h15a2.7 2.7 0 1 1-2.7 2.7M3 16.5h7a2.2 2.2 0 1 1-2.2 2.2',
  sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15 9a4 4 0 0 1 0 6M17.5 6.5a8 8 0 0 1 0 11',
  hourglass: 'M6 3h12M6 21h12M7.5 3c0 5 4.5 6 4.5 9s-4.5 4-4.5 9M16.5 3c0 5-4.5 6-4.5 9s4.5 4 4.5 9M9.5 18.5h5',
  give: 'M3 14.5l4-2 4.5 2.5h3.5c1.5 0 1.5 2 0 2h-4M15.5 16l4.3-1.7c1.7-.7 2.2 1.2 1 1.9L14.5 20l-7-1.5L3 20M12 3v6.5M9.5 7L12 9.5 14.5 7',
  dot: '|c12 12 4',
};
I.use = I.hand; I.hold = I.hand; I.look = I.eye; I.clue = I.find; I.pickup = I.hand; I.pet = I.paw; I.read = I.sheet; I.crank = I.gear; I.dog = I.paw; I.badge = I.seal; I.hint = I.candle; I.save = I.candle; I.light = I.torch;
Object.assign(I, GLYPHS);

export function icon(name, cls = '') {
  const [d, ...dots] = (I[name] || I.dot).split('|');
  const f = dots.map(s => { const n = s.slice(1).split(' '); return s[0] === 'c' ? `<circle cx="${n[0]}" cy="${n[1]}" r="${n[2]}"/>` : `<ellipse cx="${n[0]}" cy="${n[1]}" rx="${n[2]}" ry="${n[3]}"/>`; }).join('');
  return svg(`<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d ? `<path d="${d}"/>` : ''}${f ? `<g class="fill">${f}</g>` : ''}</svg>`);
}
export const ICONS = Object.keys(I);

// A satchel item or prompt id we have never seen still gets a sensible picture.
const GUESS = [['key', /key/], ['card', /card|place|slip|order/], ['sheet', /sheet|page|note|diary|photo|letter|songbook/], ['fuse', /fuse/], ['doll', /doll/], ['cylinder', /cyl|blank|record/], ['book', /book|escap|songs|nurse|morning/], ['soup', /soup|bowl|honey|jar|plate/], ['candle', /candle|light/], ['music', /fork|music|piano/], ['bell', /bell/], ['lantern', /lantern/], ['paw', /tag|dog/], ['wake', /watch|clock/]];
export const iconFor = id => GUESS.find(g => g[1].test(String(id).toLowerCase()))?.[0] || 'bag';

/** A clock dial: ticks at the hours, used for every round control. */
export function dial(o = {}) {
  let t = '';
  for (let i = 0; i < 60; i += o.fine ? 1 : 5) { const a = i * Math.PI / 30, l = i % 15 === 0 ? 6 : i % 5 === 0 ? 4 : 1.8, r = 46; t += `M${(50 + Math.sin(a) * r).toFixed(1)} ${(50 - Math.cos(a) * r).toFixed(1)}L${(50 + Math.sin(a) * (r - l)).toFixed(1)} ${(50 - Math.cos(a) * (r - l)).toFixed(1)}`; }
  return svg(`<svg class="dial" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.5"/><path d="${t}"/>${o.hands ? '<path class="hand" d="M50 50L74 52.5"/><path class="hand min" d="M50 50L71 23"/>' : ''}</svg>`);
}
/** Progress ring, fill with --p 0..1. */
export const ring = (cls = '') => svg(`<svg class="ring ${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle class="t" cx="50" cy="50" r="45" pathLength="100"/><circle class="v" cx="50" cy="50" r="45" pathLength="100"/></svg>`);
