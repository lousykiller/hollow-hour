// THE EAR. What the house can hear of you, and how close it is to doing something about it.
//   The bars beside it are how loud you are: none when you creep, two at a walk, four when it carries through the whole house. A sudden sound (a pan, a duck) makes them jump.
//   Its colour says whether anybody is near enough to hear that: pale when nobody is, amber when a hunter can.
//   The ring round it is suspicion. It fills while a hunter hears you and empties when you are quiet. Full: it has heard you, and is coming.
// Every number comes from shared/hearing.js, the rule the hunters themselves go by. It never says where anybody is.
import { h, clamp, setText, setCls, setVar } from './dom.js'; import { icon, ring } from './icons.js'; import { earshot } from '../shared/hearing.js';

const BARS = [[0.2, 3], [3.2, 5], [6, 10], [10.5, 14]], JUMP = 0.9, SAY = 1.9; // metres at which each bar begins and is full, seconds a sudden sound stays up, seconds the words stay
const WHO = { hush: 'She heard you', suet: 'He heard you', thorne: 'He heard you', house: 'The house heard that' };
export function createEar() {
  const bars = BARS.map(() => h('i')), dial = ring(), words = h('span', { 'data-solid': true }), el = h('div.hh-ear', { role: 'img', 'aria-label': 'How loud you are' }, h('div.at', dial, icon('ear')), h('div.bars', ...bars), words);
  let r = 0, sus = 0, was = null, sayT = 0, text = '', tone = '';
  const LEARN = kbm => ({ hum: '', say: 'How loud you are', try: kbm ? 'Hold SHIFT to sneak' : 'Hold SNEAK. Go quietly' });
  function update(state, me, meId, dt, { off = false, chase = false, kbm = false } = {}) {
    const st = me?.st, hid = st === 'hidden', t = state.t || 0, L = state.ears, shut = off || !me || chase && !hid; setCls(el, 'off', shut);
    const loud = me?.loud && t - me.loud.t < JUMP && t >= me.loud.t ? me.loud.r * (1 - 0.5 * (t - me.loud.t) / JUMP) : 0, now = shut ? 0 : Math.max(+me.noise || 0, loud), e = shut ? null : earshot(state, meId, now, me);
    r += (now - r) * Math.min(1, dt * (now > r ? 18 : 6)); if (r < 0.05) r = 0; bars.forEach((b, i) => setVar(b, '--k', clamp((r - BARS[i][0]) / (BARS[i][1] - BARS[i][0]), 0, 1).toFixed(2)));
    const H = me?.heard, k = H ? H.k + H.t : ''; if (was === null) was = k; else if (k !== was) { was = k; if (H && !shut && t - H.t < 1.5) { sayT = SAY; text = WHO[H.k] || ''; } } sayT = Math.max(0, sayT - dt); // not for something that happened before this phone was looking
    const want = sayT > 0 && !shut ? 1 : e?.sus || 0; sus += (want - sus) * Math.min(1, dt * 10); if (sus < 0.01) sus = 0; setVar(dial, '--p', sus.toFixed(2)); // full for as long as the words are there
    const n = sayT > 0 ? 'heard' : e?.near || sus > 0 ? 'near' : r > 0.2 ? 'loud' : me?.sneak && me.anim === 'sneak' ? 'soft' : ''; if (n !== tone) { if (tone) el.classList.remove(tone); if (n) el.classList.add(n); tone = n; }
    const done = L && (L.ok?.[meId] || 0) >= 1.6, learn = L && !shut ? done ? 'She cannot hear you' : LEARN(kbm)[L.ph] : ''; setCls(el, 'learn', !!learn); const say = sayT > 0 && !shut ? text : learn; if (say) setText(words, say); setCls(words, 'on', !!say);
  }
  return { el, update };
}
