// The title engraving: the house in front of a moon that is really a clock, stuck at 3:07, snow hanging in the air.
import { svg } from './dom.js';

const win = (x, y, w, hh, c) => `<path class="${c}" d="M${x} ${y + hh}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + hh}z"/><path class="bar" d="M${x + w / 2} ${y}v${hh}M${x} ${y + hh * 0.55}h${w}"/>`;
export function mansion() {
  let ticks = '', snow = '', fence = '', wins = '', rnd = 7; const r = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, l = i % 5 ? 8 : 20; ticks += `M${(Math.sin(a) * 246).toFixed(1)} ${(-Math.cos(a) * 246).toFixed(1)}L${(Math.sin(a) * (246 - l)).toFixed(1)} ${(-Math.cos(a) * (246 - l)).toFixed(1)}`; }
  const num = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((t, i) => `<text transform="rotate(${i * 30}) translate(0 -196)">${t}</text>`).join('');
  for (let i = 0; i < 120; i++) { const d = r(); snow += `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * 860).toFixed(0)}" r="${(0.8 + d * d * 4).toFixed(1)}" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`; }
  for (let x = -20; x < 1640; x += 34) if (x < 560 || x > 1010) fence += `M${x} 900V792l5-14 5 14V900z`;
  const W = [[596, 470], [652, 470], [708, 470], [886, 470], [942, 470], [998, 470], [596, 590], [652, 590], [942, 590], [998, 590], [480, 520], [1112, 520], [480, 622], [1112, 622], [1168, 622]];
  W.forEach(([x, y], i) => { wins += win(x, y, 28, 52, i === 4 ? 'lit who' : [0, 2, 8, 11, 14].includes(i) ? 'lit' : 'dim'); });
  return svg(`<svg class="mansion" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><radialGradient id="mSky" cx=".52" cy=".34" r=".75"><stop offset="0" stop-color="#4a4030"/><stop offset=".4" stop-color="#241f1a"/><stop offset="1" stop-color="#0c0a08"/></radialGradient><radialGradient id="mMoon" cx=".42" cy=".38"><stop offset="0" stop-color="#fbeecb"/><stop offset=".75" stop-color="#e6cf98"/><stop offset="1" stop-color="#b9975c"/></radialGradient><linearGradient id="mGnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d8168"/><stop offset="1" stop-color="#231c15"/></linearGradient><pattern id="mHat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 0h7" stroke="#cdb27a" stroke-opacity=".13" stroke-width="1"/></pattern></defs>
<rect width="1600" height="900" fill="url(#mSky)"/><rect width="1600" height="900" fill="url(#mHat)"/>
<g transform="translate(830 330)"><circle r="330" fill="#f1cf85" opacity=".07"/><circle r="290" fill="#f1cf85" opacity=".09"/><circle r="262" fill="url(#mMoon)"/><circle r="252" fill="none" stroke="#5a4425" stroke-width="2"/><path d="${ticks}" stroke="#3b2a16" stroke-width="3"/><g class="num">${num}</g>
<path class="hr" d="M-7 14L-3-116 0-132 3-116 7 14z" transform="rotate(93.5)"/><g class="min"><path d="M-5 26L-2.5-186 0-206 2.5-186 5 26z"/></g><circle r="11" fill="#2a1d10"/></g>
<path d="M0 742C200 700 380 720 560 706h480c220 6 380-16 560 34v160H0z" fill="url(#mGnd)"/>
<g fill="#120d0a"><path d="M452 706V500l-14-8 88-118 88 106h372l88-106 88 118-14 8v206z"/><path d="M700 480V350l-12-6 112-96 112 96-12 6v130z"/><path d="M774 262V150l-12-4 38-116 38 116-12 4v112z"/><path d="M560 470v-66h26v50zM1014 470v-66h26v66zM650 470v-46h22v46zM926 470v-52h22v52z"/><path d="M700 706v-84l100-46 100 46v84z"/></g>
<path d="M438 492l88-118 88 106M986 480l88-106 88 118M688 344l112-96 112 96M762 146l38-116 38 116M700 622l100-46 100 46" fill="none" stroke="#e9d9b0" stroke-opacity=".55" stroke-width="3"/>
<g>${wins}</g><path class="lit big" d="M764 460v-60a36 36 0 0 1 72 0v60z"/><path class="bar" d="M800 364v96M764 412h72"/><path class="lit" d="M776 706v-62a24 24 0 0 1 48 0v62z"/><path d="M800 620v86" stroke="#120d0a" stroke-width="3"/><path d="M776 706L700 900h200L824 706z" fill="#f2b04a" opacity=".16"/>
<g class="lady"><path d="M956 522c-9-16-7-34 0-42 7 8 9 26 0 42z" fill="#0d0907"/></g>
<path d="${fence}" fill="#0c0907"/><path d="M-20 820h580M-20 868h580M1010 820h620M1010 868h620" stroke="#0c0907" stroke-width="7"/><path d="M548 900V738h34v162zM988 900V738h34v162z" fill="#0c0907"/><path d="M540 738l25-22 25 22zM980 738l25-22 25 22z" fill="#d9c9a0" opacity=".7"/>
<path d="M150 900c14-120-10-190-70-260M156 760c-8-60 26-110 70-140M120 700c-30-14-56-12-84 0M1440 900c-10-130 14-210 84-290M1452 740c-10-50-40-90-86-110M1486 680c30-10 50-8 76 6" fill="none" stroke="#0c0907" stroke-width="13" stroke-linecap="round"/>
<g fill="#f6ead0" class="snow">${snow}</g></svg>`);
}
/** The O in HOUR. */
export const clockO = () => svg('<svg class="o" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="11"/><path d="M50 50L73 52.5M50 50L69 29" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M50 16v6M50 78v6M16 50h6M78 50h6" stroke="currentColor" stroke-width="4"/></svg>');
/** A burn that ate one corner of the invitation. */
export const burn = () => svg('<svg class="burn" viewBox="0 0 120 120" preserveAspectRatio="none" aria-hidden="true"><path d="M120 0v112c-7-3-9-12-16-13-8-2-9 5-16 1-9-5-5-17-13-24-7-5-15 0-20-8-6-9 3-16-2-25-5-8-16-6-21-13-5-8 0-14-5-21-3-5-9-6-13-9z" fill="#6b3f17" opacity=".55"/><path d="M120 0v102c-6-3-8-10-14-12-7-2-10 3-15-1-7-5-3-15-10-22-7-6-14-1-19-8-5-8 3-15-1-24-4-8-14-6-19-13-4-7 0-12-4-17-3-3-5-4-8-5z" fill="#0f0a07"/><path d="M112 95c-7-5-12-1-18-4-8-5-4-16-11-22-7-6-15-2-19-9-5-8 2-15-2-24-4-8-13-6-18-13-3-6-1-11-4-16" fill="none" stroke="#ff8a2b" stroke-width="2" class="ember"/></svg>');
/** Red wax with a clock hand pressed into it. */
export const wax = () => svg('<svg class="waxseal" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4c12-3 17 6 27 9s17 9 16 20 6 17 2 28-14 12-18 22-17 9-27 13-18-5-28-7S9 76 7 66 1 49 7 39 7 22 17 16 38 7 50 4z" fill="#9b2219"/><path d="M50 4c12-3 17 6 27 9s17 9 16 20 6 17 2 28" fill="none" stroke="#d9634d" stroke-width="3" opacity=".7"/><circle cx="50" cy="50" r="30" fill="#83190f" stroke="#c4483a" stroke-width="2.5"/><path d="M50 50L68 52M50 50L64 33M50 24v5M50 71v5M24 50h5M71 50h5" stroke="#f0a48f" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>');
