// Cameo portraits, drawn to match the 3D cast. Constant markup only.
import { svg } from './dom.js';
let uid = 0;
const INK = '#1a120c';
const P = {
  milo: { skin: '#cf9468', sh: '#a96d45', hair: '#33201a', top: '#dca223', topD: '#a97410', eye: '#5a3418', brow: '#2c1a10', bg: '#6b4a1a' },
  sage: { skin: '#8d5c3d', sh: '#6a4028', hair: '#191011', top: '#3f7a55', topD: '#285239', eye: '#3b2012', brow: '#140b08', bg: '#24483a' },
  dex: { skin: '#e8b48c', sh: '#c2875f', hair: '#9a5a2c', top: '#b02a30', topD: '#7a1519', eye: '#3d6a8a', brow: '#6b3d1a', bg: '#5c1f1e' },
  ivy: { skin: '#f2cba9', sh: '#cf9c7b', hair: '#16121b', top: '#7549ab', topD: '#4d2b7a', eye: '#2e2030', brow: '#14101a', bg: '#3f2c5a' },
  wren: { skin: '#efbd98', sh: '#c98d68', hair: '#c4602c', top: '#f2c62a', topD: '#b88b12', eye: '#3e7048', brow: '#8a4420', bg: '#37585a' },
  pip: { skin: '#f7e6cf', sh: '#d6bfa4', hair: '#ecd7ae', top: '#fbf0da', topD: '#d3c19f', eye: '#3a5480', brow: '#8d9ab8', bg: '#4a5670' },
};
const eyes = (c, o, asleep) => [39.5, 60.5].map((x, i) => asleep
  ? `<path d="M${x - 6} 50q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`
  : `<ellipse cx="${x}" cy="50" rx="5.8" ry="6.6" fill="#fff8ea"/><circle cx="${x + .8}" cy="50.6" r="4.6" fill="${c.eye}"/><circle cx="${x + .8}" cy="50.6" r="2.6" fill="#0c0806"/><circle cx="${x + 2.3}" cy="48.6" r="1.5" fill="#fff"/><path d="M${x - 6.3} 48q5.5-6.5 12.6-.5" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>${o.lashes ? `<path d="M${i ? x + 5.5 : x - 5.5} 46.5l${i ? 3 : -3}-2.2" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` : ''}`).join('')
  + `<path d="M33.5 ${o.by ?? 40}q5.5-3.2 11-.6M66.5 ${o.by ?? 40}q-5.5-3.2-11-.6" fill="none" stroke="${c.brow}" stroke-width="${o.bw ?? 2.4}" stroke-linecap="round"/>`;

const HEAD = 'M50 21C69 21 79 32 79 47.5 79 62 67 72.5 50 72.5S21 62 21 47.5C21 32 31 21 50 21Z';
const DRAW = {
  milo: c => ({
    back: `<path d="M18 47c0-24 14-33 32-33s32 9 32 33" fill="none" stroke="#1c1f27" stroke-width="5"/>`,
    hair: `<path d="M22 43C18 27 29 14 44 16c4-4 12-4 15 0 13-1 23 11 19 27-2-6-5-9-8-10-2 3-7 4-10 1-3 3-8 3-11 0-3 4-9 4-12 1-4 1-12 3-15 8Z" fill="${c.hair}"/><path d="M34 22c4-3 8-3 11 0M50 20c4-2 9-2 12 1M65 25c4 1 6 4 7 7M28 31c2-3 4-5 7-6" fill="none" stroke="#6a4632" stroke-width="1.5" stroke-linecap="round"/>`,
    front: `<rect x="13.5" y="41" width="9.5" height="19" rx="4.5" fill="#23262e"/><rect x="77" y="41" width="9.5" height="19" rx="4.5" fill="#23262e"/><path d="M16 45v10M84 45v10" stroke="#7d8290" stroke-width="1.4"/><path d="M32 59h.1M35 61.5h.1M65 61.5h.1M68 59h.1" stroke="#8f5432" stroke-width="2" stroke-linecap="round"/>`,
    body: `<path d="M33 78q17 9 34 0l3 6q-20 11-40 0Z" fill="${c.topD}"/><path d="M42 84v11M58 84v11" stroke="#f3ead6" stroke-width="2.2" stroke-linecap="round"/>`, mouth: 'M43 63.5q8 5 14-1.5', o: {} }),
  sage: c => ({
    back: `<circle cx="22" cy="19" r="13" fill="${c.hair}"/><circle cx="78" cy="19" r="13" fill="${c.hair}"/><path d="M27 28l6-5M73 28l-6-5" stroke="#d9a93f" stroke-width="3"/>`,
    hair: `<path d="M20 47C18 27 32 16 50 16s32 11 30 31C78 36 66 31 50 31S22 36 20 47Z" fill="${c.hair}"/><path d="M50 17v13M31 27q8-8 19-9M69 27q-8-8-19-9" fill="none" stroke="#4a3130" stroke-width="1.3"/>`,
    front: `<g fill="none" stroke="#e3bb55" stroke-width="2.2"><circle cx="39.5" cy="50" r="9.3"/><circle cx="60.5" cy="50" r="9.3"/><path d="M48.7 48.5q1.3-1.2 2.6 0M30.2 48.5L21 46.5M69.8 48.5L79 46.5"/></g>`,
    body: `<path d="M36 77l14 16 14-16 5 8-14 15H45L31 85Z" fill="#efe4cb"/><path d="M50 92v8" stroke="#b9a57f" stroke-width="1.4"/>`, mouth: 'M43.5 64q6.5 3.5 12.5 0', lip: '#5e2529', o: { lashes: 1, by: 37 } }),
  dex: c => ({
    back: '', hair: `<path d="M21 46C17 29 24 20 34 17 40 7 63 6 76 15c5 6 6 19 3 31-1-8-4-12-8-14-10 1-22 0-30-4-7 3-14 9-20 18Z" fill="${c.hair}"/><path d="M37 24c8 4 20 6 32 5M38 18c9 4 20 6 33 5M44 13c8 2 16 4 26 5" fill="none" stroke="#c98a4c" stroke-width="1.5" stroke-linecap="round"/>`,
    front: '', body: `<path d="M34 78q16 8 32 0l2 5q-18 10-36 0Z" fill="#efe6d2"/><path d="M14 100c0-9 4-15 12-18l4 18ZM86 100c0-9-4-15-12-18l-4 18Z" fill="#efe6d2"/><path d="M50 86v14" stroke="#efe6d2" stroke-width="2"/><path d="M59 97v-8l3.5 4 3.5-4v8" fill="none" stroke="#efe6d2" stroke-width="2.2"/>`, mouth: 'M42.5 63q8 5 15-2', o: { bw: 3.2, by: 40.5 } }),
  ivy: c => ({
    back: `<path d="M13 70C9 38 20 13 50 13s41 25 37 57c-8 5-18 5-22 2H35c-4 3-14 3-22-2Z" fill="${c.hair}"/>`,
    hair: `<path d="M21 60C14 34 27 15 50 15s36 19 29 45c-3-7-6-16-7-24l-6 5-4-5-6 6-5-5-6 5-5-5-6 5-4-5c-2 8-6 17-9 23Z" fill="${c.hair}"/><path d="M33 22q8-5 17-5M24 34q2-6 6-9M76 34q-2-6-6-9" fill="none" stroke="#5a4c74" stroke-width="1.5" stroke-linecap="round"/>`,
    front: '', body: `<path d="M35 74q15 8 30 0l2 9q-17 9-34 0Z" fill="${c.topD}"/><path d="M27 92l8-4 2 4-8 4Z" fill="#f0b93f"/><path d="M69 88l5 6 3-2-4-6Z" fill="#6cc5a6"/>`, mouth: 'M44 64.5q6 2.5 11.5-.5', lip: '#9a4152', o: { lashes: 1, by: 42.5, bw: 1.8 } }),
  wren: c => ({
    back: `<path d="M10 62C8 28 26 8 50 8s42 20 40 54c-5 14-18 20-40 20S15 76 10 62Z" fill="${c.top}"/><path d="M10 62C8 28 26 8 50 8s42 20 40 54" fill="none" stroke="${c.topD}" stroke-width="2"/>`,
    hair: `<path d="M23 42C22 28 35 20 52 21c15 0 26 9 25 22-4-4-8-8-13-9l-5 5-6-6-6 5-6-4c-6 1-13 4-18 8Z" fill="${c.hair}"/>`,
    front: `<path d="M24 66q-5 8-1 16 3 6-1 12M76 66q5 8 1 16-3 6 1 12" fill="none" stroke="${c.hair}" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="3 5"/><path d="M31 58h.1M34 60.5h.1M66 60.5h.1M69 58h.1" stroke="#b56a40" stroke-width="2" stroke-linecap="round"/>`,
    body: `<path d="M50 82v18" stroke="${c.topD}" stroke-width="2.5"/>`, mouth: 'M42 62.5q8 6 16 0', o: { lashes: 1 } }),
  pip: c => ({
    back: `<path d="M19 92C10 60 14 14 50 14s40 46 31 78Z" fill="${c.hair}"/>`,
    hair: `<path d="M21 58C16 30 30 16 50 16s34 14 29 42c-3-10-5-17-9-23-10 1-30 1-40 0-4 6-7 13-9 23Z" fill="${c.hair}"/>`,
    front: '', body: `<path d="M36 78q14 9 28 0" fill="none" stroke="${c.topD}" stroke-width="3" stroke-dasharray="2 2"/>`, mouth: 'M45 63.5q5 2.5 10 0', o: { lashes: 1 } }),
};

/** portrait('ivy', {asleep:true}) returns an <svg>. Unknown ids get Milo. */
let faces = {};
/** Photographs of the 3D cast, {milo: address, ...}. Once they exist every portrait is a photograph. */
export function setFaces(f) { faces = f || {}; }
export function portrait(id, { asleep = false } = {}) {
  if (faces[id]) { const i = new Image(); i.src = faces[id]; i.alt = ''; i.draggable = false; i.className = 'portrait photo' + (asleep ? ' z' : ''); return i; }
  if (!P[id]) id = 'milo';
  const c = P[id], d = DRAW[id](c), n = 'hp' + (++uid);
  return svg(`<svg class="portrait" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><clipPath id="${n}h"><path d="${HEAD}"/></clipPath><radialGradient id="${n}g" cx=".4" cy=".3"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="#120d09"/></radialGradient><pattern id="${n}l" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0h3" stroke="${INK}" stroke-width=".9"/></pattern></defs>
<rect width="100" height="100" fill="url(#${n}g)"/><path d="M0 12h100M0 18h100M0 24h100M0 30h100M0 36h100M0 42h100M0 48h100M0 54h100M0 60h100M0 66h100" stroke="#f0d9a8" stroke-opacity=".07"/>
${d.back}<path d="M14 100C15 84 30 77 50 77s35 7 36 23Z" fill="${c.top}" stroke="${INK}" stroke-width="1.5"/><path d="M42 66h16v14q-8 5-16 0Z" fill="${c.sh}"/>${d.body}
<circle cx="21" cy="50" r="5" fill="${c.sh}"/><circle cx="79" cy="50" r="5" fill="${c.sh}"/><path d="${HEAD}" fill="${c.skin}"/><g clip-path="url(#${n}h)"><path d="M62 20h20v56H48c14-6 20-30 14-56Z" fill="url(#${n}l)" opacity=".28"/><ellipse cx="32" cy="59" rx="6" ry="3.6" fill="#d8573f" opacity=".22"/><ellipse cx="68" cy="59" rx="6" ry="3.6" fill="#d8573f" opacity=".22"/></g>
${eyes(c, d.o, asleep)}<circle cx="50" cy="56.5" r="2.6" fill="${c.sh}" opacity=".8"/><path d="${asleep ? 'M47 65a3 3.5 0 1 0 6 0a3 3.5 0 1 0-6 0' : d.mouth}" fill="none" stroke="${d.lip || '#7a2f22'}" stroke-width="2.2" stroke-linecap="round"/>${d.hair}${d.front}</svg>`);
}
