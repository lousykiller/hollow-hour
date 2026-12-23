// Up. Light falling through the bars, a pointer reaching the last word on the dial, and then a tower that is mostly dark, until the dark opens its eye.
import { cueAt, SCENES } from '../../../shared/scenes.js';
import { mix, smooth, trail } from '../kit.js';

export default function lift(c) {
  const at = id => cueAt('lift', id), END = SCENES.lift.dur, STOP = at('clock_unlock'), GATE = at('gate_creak'), EYE = at('clock_strike'), SAY = at('a7_keeper_start_1'), PALM = SAY + 3.2, Y = 20, cast = {}, n = c.party.length;
  c.party.forEach((p, i) => { const x = -9.3 - (i >> 1) * 0.72, z = -21 + (n === 1 ? 0 : (i % 2 ? 0.42 : -0.42)), X = -6.5 + (i === 3 ? 0.7 : 0) - (i % 2) * 0.1, Z = [-22, -21, -20, -21.2][i];
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, y: Y, path: [[0, x, z, 270], [GATE + 0.7 + i * 0.12, x, z, 270], [GATE + 1.9 + i * 0.12, n === 1 ? -6.5 : X, n === 1 ? -21 : Z, 270], [END, n === 1 ? -6.5 : X, n === 1 ? -21 : Z, 270]],
      acts: [[0, { look: 'above', face: 'scared' }], [1.6 + i * 0.3, { look: i % 2 ? 'above' : 'mates', face: 'scared' }], [STOP + 0.1, { look: 'dial', face: 'scared' }], [GATE + 0.6, { look: 'ahead', face: 'scared' }], [EYE + 0.15, { look: 'keeper', face: 'scared', anim: 'scared' }], [EYE + 1.5, { look: 'keeper', face: 'scared' }], [PALM + 0.5, { look: 'wren', face: 'scared' }]] }; });
  cast.keeper = { kind: 'keeper', y: Y, path: [[0, 0.4, -19, 97]], acts: [[0, { mode: 'dark', lit: 0.05 }], [EYE, { mode: 'idle', lit: 0.8, look: 'p0' }], [PALM - 1.6, { mode: 'letgo', open: 0.75, lit: 0.95 }]] };
  cast.wren = { y: Y, from: PALM - 0.5, path: [[0, -3, -20, 90]], acts: [[0, { look: 'p0', face: 'scared', anim: 'sit', lit: 1.1 }], [PALM + 1.4, { look: 'p0', face: 'grit', anim: 'sit', lit: 1.1 }]] };
  const K = () => c.head('keeper'), W = () => c.pal || c.head('wren');
  const shots = [
    { t: 0, pos: [[-7.35, Y + 1.3, -20.75], [-7.55, Y + 1.3, -20.8]], look: [[-9.6, Y + 1.2, -21.05], [-9.6, Y + 1.22, -21.05]], fov: [50, 48], hand: 1.4, ease: 'line' }, // four faces and the bars going by
    { t: STOP - 0.7, pos: [[-7.45, Y + 1.75, -21.45], [-7.5, Y + 1.85, -21.4]], look: [[-8.75, Y + 2.62, -21], [-8.75, Y + 2.64, -21]], fov: 36, hand: 1 }, // TOWER
    { t: GATE + 0.35, pos: [[-10.3, Y + 1.75, -21.05], [-9.0, Y + 1.7, -21.1]], look: [[0, Y + 2.6, -19.3], [0, Y + 4.4, -19.1]], fov: [56, 56], hand: 0.9, ease: 'line' }, // out past their heads into nothing
    { t: EYE + 1.0, pos: () => { const h = K(), k = smooth(EYE + 1, PALM - 0.3, c.T); return [h[0] - mix(5.6, 4.4, k), h[1] - mix(2.6, 1.9, k), h[2] - 1.6]; }, look: () => { const h = K(); return [h[0], h[1] - 0.2, h[2]]; }, fov: 48, hand: 0.7 },
    { t: PALM, pos: () => { const w = W(); return [w[0] - 2.6, w[1] + 0.25, w[2] - 1.3]; }, look: () => { const w = W(); return [w[0] + 0.3, w[1] - 0.05, w[2]]; }, fov: [50, 44], hand: 1.2, key: () => [[-5.2, Y + 4, -22.5], W()] }, // what he is holding
    { t: PALM + 2.9, pos: [[-0.4, Y + 9.6, -23.6], [-0.2, Y + 9.9, -23.8]], look: [[-5.0, Y + 1.6, -21.2], [-5.2, Y + 1.4, -21.2]], fov: [52, 48], hand: 0.6, ease: 'line', key: () => [[-3, Y + 5, -18], [-6.4, Y + 1, -21]] }, // and how small they are from up there
  ];
  return {
    cast, shots, room: 'tower', handover: 0.9,
    state(T, V) { V.lights.tower = T < EYE ? 'off' : 'dim'; },
    tick(T, dt) {
      c.T = T; const m = (id, x, y, z) => { const q = c.marks[id] ||= [0, 0, 0]; q[0] = x; q[1] = y; q[2] = z; }; m('above', -8.4, Y + 3.2, -21); m('dial', -8.6, Y + 2.6, -21); m('mates', -9.6, Y + 1.1, -21); m('ahead', 0, Y + 2.5, -19);
      if (T < STOP + 0.3) { // floors going past: one slow band of light at a time, top to bottom
        const v = 1 - smooth(STOP - 0.9, STOP, T), u = (T * 0.8) % 1; c.light(-8.1, Y + 3.2 - u * 3.6, -21.4, 0xffc27a, 7 * Math.sin(Math.PI * u) ** 2 * v, 4.5);
      }
      c.light(-9.6, Y + 2.1, -21, 0xff9a4a, T < GATE ? 1.6 : 1.0, 3.2); if (T > GATE + 0.6) c.light(-7.2, Y + 2.6, -21, 0x9fb4ff, 1.4, 5);
      if (T > EYE) c.light(-3.5, Y + 6.5, -20, 0xffe0a0, 9 * smooth(EYE, EYE + 0.9, T), 14);
      const h = c.anchor('keeper', 'handR'), w = c.root('wren'); if (h && w && T > PALM - 0.5) { h.getWorldPosition(w.position); w.position.y += 0.12; if (T > PALM - 0.3) c.pal = trail(T < PALM - 0.05 ? null : c.pal, [w.position.x, w.position.y + 0.95, w.position.z], dt, 3); }
    },
    fear: T => T > EYE ? 0.55 : 0.2, grade: () => '',
  };
}
