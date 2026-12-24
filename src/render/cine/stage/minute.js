// One More Minute. Somebody did not let go. Everyone is in their place at the long table, and the threads go up into the dark. Then, a long time later, somebody else's dare.
import * as THREE from 'three';
import { cueAt, SCENES } from '../../../shared/scenes.js';
import { mix, smooth } from '../kit.js';

export default function minute(c) {
  const at = id => cueAt('minute', id), PLACE = at('end_stay_2'), TURN = PLACE + 1.9, CARD1 = 9.0, CARD2 = 11.3, KID = at('end_stay_kid'), HALL = KID - 0.75, HIM = at('end_stay_voice'), SHUT = at('door_slam'), n = c.party.length, S = 0.17;
  const SEAT = [[-14.12, -0.78, 270], [-11.88, -0.78, 90], [-14.12, -2, 270], [-11.88, -2, 90]], cast = {};
  const AGAIN = at('om_again') - 0.35, TOY = [-14.12, 0]; // the place that was always laid for it
  // their faces are happy, and all of them turn to you at once
  const stare = (i, first) => [[0, { look: first, face: 'smile', anim: 'sit' }], [TURN, { look: 'lens', face: 'smile', anim: 'sit' }]];
  const sit = (x, z, yaw, more, y = S) => ({ y, to: HALL, path: [[0, x, z, yaw]], ...more });
  c.party.forEach((p, i) => { const [x, z, yaw] = SEAT[i]; cast['p' + i] = sit(x, z, yaw, { kind: p.char, variant: p.variant, wear: p.wear, acts: stare(i, i % 2 ? 'left' : 'right') }); });
  cast.wren = sit(-14.12, -3.22, 270, { acts: stare(4, 'right') }); cast.pip = sit(-11.88, -3.22, 90, { acts: [[0, { look: 'plate', face: 'sad', anim: 'sit', lit: 0.35 }]] }); // Pip is the only one who does not look up
  cast.onemore = sit(...TOY, 270, { acts: [[0, { anim: 'sitcount', face: 'neutral', strings: 1 }]] });
  cast.pa = { kind: 'alistair', voice: 'keeper', to: HALL, path: [[0, -13, -5.55, 180]], acts: [[0, { look: 'table', face: 'neutral' }], [TURN, { look: 'lens', face: 'smile' }]] };
  cast.host = { kind: 'alistair', voice: 'voice', from: HIM - 0.6, path: [[0, 0.1, 6.6, 180]], acts: [[0, { look: 'door', face: 'smile' }]] };

  const mat = c.keep(new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0.42, depthWrite: false })), geo = c.keep(new THREE.CylinderGeometry(0.003, 0.003, 4, 4)), threads = [];
  for (const [id, a] of Object.entries(cast)) if (id !== 'pa' && id !== 'host' && id !== 'onemore') for (const [side, fwd, up] of [[-0.24, 0.3, 0.78], [0.24, 0.3, 0.78], [0, 0, 1.2]]) { const [, x, z, yaw] = a.path[0], r = yaw * Math.PI / 180, m = new THREE.Mesh(geo, mat); m.position.set(x + side * Math.cos(r) - fwd * Math.sin(r), S + up + 2, z - side * Math.sin(r) - fwd * Math.cos(r)); c.group.add(m); threads.push(m); }

  const shots = [
    { t: 0, pos: [[-13, 1.75, 2.9], [-13, 1.6, 1.5]], look: [[-13, 0.95, -3.4], [-13, 1.0, -3.6]], fov: [54, 50], ease: 'line' }, // down the table, slowly
    { t: PLACE - 0.2, pos: [[-13, 2.05, 0.9], [-13, 1.95, 0.3]], look: [[-13, 0.85, -2.9], [-13, 0.9, -3.1]], fov: [60, 54], ease: 'line' }, // everyone
    { t: CARD1 - 0.35, pos: [[-13, 2.5, 3.0], [-13, 2.6, 3.2]], look: [[-13, 0.7, -2.6], [-13, 0.7, -2.6]], fov: 56, ease: 'line' }, // and the years go by, and nobody moves
    { t: AGAIN, pos: [[-12.7, 1.3, 0.5], [-12.95, 1.28, 0.36]], look: [[-14.12, 1.1, 0], [-14.12, 1.12, 0]], fov: [40, 34], hand: 0.3, ease: 'line' }, // and it starts again
    { t: HALL, room: 'foyer', pos: [[0.9, 1.35, 5.2], [0.7, 1.35, 6.2]], look: [[0, 1.35, 16], [0, 1.4, 16]], fov: [54, 50], hand: 0.3, key: (u, T) => [[mix(0.5, 0.05, u), 1.35, mix(19.5, 16.2, u)], [Math.sin(T * 1.3) * 1.6, 0.9 + 0.3 * Math.sin(T * 0.9), 8]] }, // the front door, open, and somebody's flashlight
    { t: HIM - 0.6, room: 'foyer', pos: [[0.15, 1.45, 14.2], [0.12, 1.45, 13.3]], look: [[0.1, 1.45, 6.6], [0.1, 1.6, 6.6]], fov: [44, 30], hand: 1.6, key: (u, T) => [[0.5, 1.3, 14.4], [mix(-2.4, 0.1, smooth(HIM - 0.6, HIM - 0.05, T)), mix(0.6, 1.4, smooth(HIM - 0.6, HIM - 0.05, T)), 6.6]] }, // and somebody to meet them
  ];
  return {
    cast, shots, room: 'dining', lips: id => id === 'end_stay_voice' ? 'host' : id === 'end_stay_kid' ? 'nobody' : 'pa',
    state(T, V) { V.lights.dining = 'off'; V.lights.foyer = 'off'; V.doors.d_front = { ...V.doors.d_front, open: 1 }; },
    tick(T, dt, cam) {
      const m = (id, x, y, z) => { const q = c.marks[id] ||= [0, 0, 0]; q[0] = x; q[1] = y; q[2] = z; }, p = cam.shot.pos;
      m('lens', ...p); m('table', -13, 1, -1); m('plate', -12.5, 0.75, -3.2); m('left', -14.1, 1.1, -1.6); m('right', -11.9, 1.1, -1.6); m('door', 0, 1.5, 15);
      const old = smooth(CARD1, CARD2 + 1, T); if (T < HALL) { const f = 1 + 0.06 * Math.sin(T * 7) * Math.sin(T * 3.1); c.light(-13, 1.75, -2.2, old < 0.5 ? 0xffb765 : 0x9fb6e6, mix(3.4, 0.9, Math.min(1, old * 2)) * f, 7); }
      else if (T < HIM - 0.6) c.light(Math.sin(T * 1.3) * 1.3, 0.7, mix(14.5, 9, smooth(HALL, HIM, T)), 0xfff0d0, 3.2, 4.5); else c.light(0.6, 1.7, 8.6, 0xfff0d0, 3.0 * smooth(HIM - 0.6, HIM - 0.05, T), 4.5); // the beam of whoever has come in
      threads.forEach((q, i) => { q.rotation.z = 0.012 * Math.sin(T * 0.8 + i * 1.7); q.visible = T < HALL; }); mat.opacity = mix(0.42, 0.7, old);
    },
    screen: T => ({ title: T >= CARD1 && T < CARD2 - 0.15 ? { text: c.text('end_stay_card_1').replace(': ', ':\n'), t: T - CARD1, slam: 1, card: 1 } : T >= CARD2 && T < AGAIN - 0.1 ? { text: c.text('end_stay_card_2').replace(': ', ':\n'), t: T - CARD2, slam: 1, card: 1 } : null }),
    fade: T => T > SHUT ? 1 : Math.max(1 - smooth(0, 0.8, T), smooth(AGAIN + 1.6, HALL - 0.1, T) * (1 - smooth(HALL, HALL + 0.3, T))), fear: T => T > HIM - 0.1 ? 0.5 : 0.1,
    grade: T => { const k = smooth(CARD1, CARD2 + 1, T) * (T < HALL ? 1 : 0); return k > 0.01 ? `saturate(${(1 - 0.7 * k).toFixed(3)})` : ''; },
  };
}
