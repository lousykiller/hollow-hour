// The power comes on. Their faces at the fuse box, the whole front of the house waking, two children at a window, and then the cellar with the lights on.
import * as THREE from 'three';
import { cueAt, SCENES } from '../../../shared/scenes.js';
import { bend } from '../../style.js';
import { mix, smooth } from '../kit.js';
import { children, figure } from './shapes.js';

const at = id => cueAt('power', id), all = id => SCENES.power.cues.filter(q => q[2] === id).map(q => q[0]), END = SCENES.power.dur;
const HUM = at('lights_buzz'), FRONT = at('power') - 0.12, WAKE = [at('power') + 0.05, ...all('clunk').slice(1), at('clock_strain')], KIDS = 4.75, [B1, B2] = all('lights_pop'), DOWN = B1 - 0.35, GURGLE = at('stomach');
const HE = [-20.5, 6.2], WL = [-4.2, 7.35], WR = [4.2, 7.35]; // where he stands; the two windows upstairs

export default function power(c) {
  const { group } = c, S = c.party, n = S.length, keep = o => c.keep(o), cast = {};
  S.forEach((p, i) => {
    const k = i - (n - 1) / 2, x = -13.9 + k * 0.8, z = 6.1 - (i % 2) * 0.35, turn = 180 + k * 12, left = i % 2, x2 = -13.0 - (i > 1 ? 0.75 : 0), z2 = 6.15 + (left ? 1 : -1) * (i > 1 ? 1.05 : 0.62), pal = n > 1 ? 'p' + ((i ^ 1) < n ? i ^ 1 : 0) : 'bulb', out = 270 + (left ? 24 : -24);
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, y: -5, path: [[0, x, z, turn], [DOWN, x, z, turn], [DOWN, x2, z2, out], [GURGLE + 1.0 + i * 0.12, x2, z2, out], [GURGLE + 1.7 + i * 0.12, x2, z2, out + (left ? 100 : -100)]],
      acts: [[0, { look: 'box', face: 'neutral', torch: 1, beam: 0 }], [HUM + 0.35, { look: 'box', face: 'scared', torch: 1, beam: 0 }], [DOWN, { look: 'bulb', face: 'smile', anim: left ? 'wave' : 'scream' }], [B2 - 0.1 + i * 0.1, { look: pal, face: 'smile' }],
        [GURGLE + 0.35 + i * 0.06, { look: pal, face: 'neutral' }], [GURGLE + 0.8 + i * 0.07, { look: 'lens', face: 'scared' }], [GURGLE + 1.15 + i * 0.1, { look: 'him', face: 'scared' }]] }; // they laugh, they hear it, they look round
  });
  cast.him = { kind: 'suet', y: -5, from: DOWN, path: [[0, ...HE, 270]], acts: [[0, { mode: 'idle', look: 'mid', lit: 0.02 }], [B2 + 0.05, { mode: 'idle', look: 'mid', lit: 0.7 }]] };

  // two flat shapes on the lit glass
  const pane = keep(new THREE.PlaneGeometry(1, 1)), put = (s, w) => { const m = new THREE.Mesh(pane, keep(new THREE.MeshBasicMaterial({ map: keep(s.tex), transparent: true, depthWrite: false }))), l = bend([w[0], w[1], 16.2], [0, 0.07]); m.renderOrder = 4; m.position.set(w[0] + l[0], w[1] + l[1] - 0.05, 16.3 + l[2]); m.scale.set(1.75, 2.7, 1); m.userData.x = m.position.x; group.add(m); return m; };
  const kids = children(), her = figure(), kidsM = put(kids, WL), herR = put(her, WR), herL = put(her, WL); herL.renderOrder = 3;

  const shots = [
    { t: 0, pos: [[-13.75, -3.75, 7.75], [-13.75, -3.65, 7.45]], look: [[-13.95, -3.62, 5.4], [-13.95, -3.6, 5.4]], fov: n > 2 ? [58, 52] : [48, 42], hand: 0.8 }, // the fuse box looks back at them
    { t: FRONT, pos: [[0.6, 1.1, 34.2], [0.2, 2.0, 32.6]], look: [[0, 6.0, 16], [0, 6.6, 16]], fov: [58, 60], hand: 0.5, ease: 'line' },
    { t: KIDS, pos: [[-1.5, 5.2, 31.5], [-3.0, 5.6, 28.0]], look: (u, T) => { const k = smooth(KIDS + 0.5, DOWN - 0.2, T); return [mix(-0.4, -4.15, k), mix(6.9, 6.75, k), 16]; }, fov: (u, T) => mix(32, 13, smooth(KIDS + 0.4, DOWN - 0.2, T)), hand: 0.6 }, // two windows, then one
    { t: DOWN, pos: [[-8.9, -3.75, 6.2], [-9.3, -3.7, 6.2]], look: [[-14.5, -3.65, 6.2], [-14.5, -3.55, 6.2]], fov: [33, 28], hand: 1, ease: 'line' }, // over their shoulders, down the cellar
  ];
  return {
    cast, shots, handover: 0.55,
    get room() { return c.T < FRONT || c.T >= DOWN ? 'cellar' : 'yard'; },
    windows: T => [WAKE[1], WAKE[2], WAKE[0], WAKE[3], WAKE[4]].map(t => smooth(t, t + 0.35, T)),
    state(T, V) { const lit = T >= DOWN; for (const id in V.lights) V.lights[id] = T < FRONT ? 'dim' : 'on'; if (T < DOWN) V.lights.yard = T < WAKE[0] ? 'dim' : 'on'; V.lights.cellar = lit && T > B2 ? 'on' : 'off'; V.flags = { ...V.flags, power_on: T > HUM + 0.4 ? 1 : 0 }; },
    tick(T, dt, cam) {
      c.T = T; mark('box', [-14, -3.6, 7.6]); mark('him', [HE[0], -2.9, HE[1]]); mark('bulb', [-11.6, -2.3, 6.2]); mark('mid', [-13.5, -3.7, 5.6]); mark('lens', cam.shot.pos);
      if (T < FRONT) { const g = smooth(HUM, HUM + 1.1, T); c.light(-14, -3.5, 7.35, 0xffb15a, 0.5 + 5 * g, 6); c.light(-13.3, -4.2, 6.6, 0xffe2b8, 0.9 * (1 - g * 0.6), 3); }
      if (T >= DOWN) { c.light(-12.0, -2.2, 6.1, 0xffd49a, 0.6 + 6 * smooth(B1, B1 + 0.15, T), 7); c.light(HE[0] + 1.3, -1.8, HE[1] - 0.2, 0xffc27a, 7 * smooth(B2, B2 + 0.5, T), 5.5); }
      const beat = Math.floor(T * 5), stop = T > DOWN - 0.75;
      kidsM.visible = T > KIDS - 0.6 && T < DOWN; if (kidsM.visible) kids.draw(beat, stop ? 0 : 1);
      // she was in the other window. She is not there now. She is behind them
      const go = smooth(KIDS + 0.35, KIDS + 1.0, T), come = smooth(KIDS + 1.45, KIDS + 2.4, T); herR.visible = T > FRONT && go < 1; herL.visible = T < DOWN && come > 0; if (herR.visible || herL.visible) her.draw(0, false);
      herR.position.x = herR.userData.x - go * 1.0; herR.scale.x = 1.75 * (1 - go * 0.6); herR.material.opacity = 1 - go; herL.position.x = herL.userData.x + mix(0.75, 0.28, come); herL.material.opacity = come * 0.75;
    },
    fade: T => T < 0.2 ? 1 - T / 0.2 : 0,
    fear: T => T > GURGLE + 0.9 ? 0.8 : 0,
    screen: () => ({}),
  };
  function mark(id, p) { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; }
}
