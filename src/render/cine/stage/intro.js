// The intro: a dare on a phone, a dead van, a walkie, and a gate. Five long shots with four cuts between them; everything else is the camera moving.
// Times are in OPEN, shared/scenes.js. Friends nobody is playing are left outside when the gate shuts.
import * as THREE from 'three';
import { SCENES, START } from '../../../shared/scenes.js';
import { bend } from '../../style.js';
import { clamp, mix, mix3, pathAt, smooth } from '../kit.js';
import { figure, walkie } from './shapes.js';

const A = SCENES.intro.at, NAMES = ['milo', 'sage', 'dex', 'ivy'], END = SCENES.intro.dur, AGAIN = SCENES.intro.again;
export const GATE = 36;
const WIN = [4.2, 7.35, 16]; // the one window that never goes dark
/** A move that starts and stops without anybody noticing when. */
const go = (a, b, T) => { const x = clamp((T - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
/** A camera on rails: [t, [x, y, z]] in, one curve through all of them out, the speed never jumping. */
function rail(keys) {
  const N = keys.length, tan = keys.map(([t, p], i) => p.map((v, k) => i === 0 || i === N - 1 ? 0 : (keys[i + 1][1][k] - keys[i - 1][1][k]) / (keys[i + 1][0] - keys[i - 1][0])));
  return T => { if (T <= keys[0][0]) return [...keys[0][1]]; if (T >= keys[N - 1][0]) return [...keys[N - 1][1]]; let i = 0; while (keys[i + 1][0] <= T) i++; const [a, p] = keys[i], [b, q] = keys[i + 1], h = b - a, u = (T - a) / h, u2 = u * u, u3 = u2 * u; return p.map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * tan[i][k] + (3 * u2 - 2 * u3) * q[k] + (u3 - u2) * h * tan[i + 1][k]); };
}
// ---- Wren's phone. She films them, swings it round to herself with the house behind her, turns and walks with it, swings it round again, and runs at the door
const WREN = [[0, 0, 35.1], [A.walk + 0.1, 0, 35.1], [A.walk + 0.8, 0.05, 34.7], [A.round + 0.6, 0.1, 31.9]], spun = T => Math.PI * (1 - go(A.walk - 0.6, A.walk + 0.95, T)); // she turns on the spot, and is walking before she has finished
const SPIN = 0.62; // seconds a swing of the phone takes
function take(T) {
  const w = pathAt(WREN, T), y = spun(T - 0.1), f = [-Math.sin(y), -Math.cos(y)], step = Math.sin(T * 9.5) * 0.018 * smooth(A.walk + 0.4, A.walk + 1.1, T);
  const face = [w.x, 1.345, w.z], arm = [w.x + f[0] * 0.72 + f[1] * -0.1, 1.55 + step, w.z + f[1] * 0.72 + f[0] * 0.1];
  const a = go(A.self - 0.1, A.self - 0.1 + SPIN, T), b = go(A.round, A.round + SPIN, T), run = smooth(A.round + 0.25, A.ajar + 1.3, T), late = go(A.ajar + 0.6, A.tear, T);
  const them = [mix(0.05, arm[0], a), mix(1.45, arm[1], a), mix(36.5 - 0.1 * Math.min(T, 3), arm[2], a)], jog = Math.sin(Math.PI * clamp((T - A.round - 0.4) / (A.ajar + 0.9 - A.round - 0.4))), t = T - A.round;
  const pos = b ? mix3(arm, [0.02, 1.5, mix(mix(arm[2], 19.6, run), 17.5, late)], b) : them; if (b) { pos[1] += jog * (0.055 * Math.sin(t * 7.4) ** 2 + 0.28 * Math.exp(-(((pos[2] - 30.6) / 0.8) ** 2))); pos[0] += jog * 0.05 * Math.sin(t * 7.4); } // over the snow, and over a fallen branch
  // where it points: an angle, so that a swing is a swing
  const to = (p, q) => { const dx = q[0] - p[0], dz = q[2] - p[2]; return [Math.atan2(dx, dz), Math.atan2(q[1] - p[1], Math.hypot(dx, dz))]; };
  const back = to(pos, [0.0, 1.28, 39.2]), me = to(pos, face), door = to(pos, [0, mix(mix(5.2, 2.0, smooth(A.round + 0.7, A.ajar + 0.6, T)), 1.72, late), 14]), wrap = (x, ref) => ref + Math.atan2(Math.sin(x - ref), Math.cos(x - ref));
  let yaw, up; if (!b) { const m = me[0] < -0.5 ? me[0] + 2 * Math.PI : me[0]; yaw = mix(back[0], m, a); up = mix(back[1], me[1], a); } else { yaw = mix(wrap(me[0], 0), wrap(door[0], -Math.PI), b); up = mix(me[1], door[1], b); } // to herself over one shoulder, to the house over the other
  const c = Math.cos(up); return { pos, look: [pos[0] + Math.sin(yaw) * c * 4, pos[1] + Math.sin(up) * 4, pos[2] + Math.cos(yaw) * c * 4], fov: mix(mix(50, 60, a), mix(64, 56, late), b), swing: Math.max(a * (1 - a), b * (1 - b)) * 4 };
}
export default function intro(c) {
  let again = false; const { group } = c, S = c.party, keep = o => c.keep(o);
  // ---- props: the shape in the window, the walkie, the phone
  const lean = bend([WIN[0], WIN[1], 16.2], [0, 0.07]); // the front of the house is not quite straight
  const pane = keep(new THREE.PlaneGeometry(1, 1));
  const shape = figure(); keep(shape.tex); const fig = new THREE.Mesh(pane, keep(new THREE.MeshBasicMaterial({ map: shape.tex, transparent: true, depthWrite: false }))); fig.renderOrder = 4; group.add(fig);
  const black = keep(new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.5 })), glow = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.95, 1.4) }));
  const radio = walkie(c);
  const phone = new THREE.Group(); phone.add(new THREE.Mesh(keep(new THREE.BoxGeometry(0.085, 0.17, 0.012)), black)); { const s = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.075, 0.155)), glow); s.position.z = 0.0075; phone.add(s); }
  group.add(radio, phone);
  { const still = c.render.scene.getObjectByName('stillsnow'); if (still) { still.visible = false; keep({ dispose() { still.visible = true; } }); } } // the frozen flakes by the porch: on camera they read as snow that forgot to fall

  // ---- the cast. Everyone is here, whoever is playing. Extra players who picked the same friend stand in too.
  const ring = { sage: [-1.55, 38.0, -58], milo: [-0.72, 38.75, -34], dex: [0.1, 38.35, 8], ivy: [1.05, 38.5, 14] }; // round the walkie. Ivy a step off, and facing the house
  const film = { dex: [-0.62, 38.8, -6], milo: [0.42, 39.2, 4], sage: [-1.55, 39.7, -14], ivy: [1.25, 39.8, 16] };
  const home = p => START.x(p.slot); // where the game puts them down
  const cast = {}, runners = S.map(p => p.char), slotOf = k => S.findIndex(p => p.char === k), order = NAMES.filter(k => k !== 'dex' && c.playedBy(k)); if (c.playedBy('dex')) order.unshift('dex');
  const across = runners.filter((k, i) => runners.indexOf(k) === i).sort((a, b) => ring[a][0] - ring[b][0]), abreast = k => (across.indexOf(k) - (across.length - 1) / 2) * 1.05 + (across.length < 4 ? 0.95 : 0); // they go in side by side, as they stood, so nobody walks through anybody. The game wants them in the order they joined: they change places while the camera is on the house
  const LINE = 33.9, CUT = A.van - 0.3, HOME = A.title + 0.8; // LINE: how far in they are when it shuts
  for (const k of NAMES) {
    const p = c.playedBy(k), out = !p, r = ring[k], lane = out ? 0 : abreast(k), i = NAMES.indexOf(k), q = Math.max(0, order.indexOf(k)), start = A.go + q * 0.22, late = k === 'dex' ? 0 : 0.15 + i * 0.12, x1 = Math.min(-0.35, abreast(across[0]) - 0.95) - c.out.indexOf(k) * 0.8; // the ones nobody plays run too, and the gate shuts in their faces. Dex would have been first. They end up on one side of the gate, and whoever is in on the other, so that nobody stands in front of a face
    const path = [[0, ...film[k]], [CUT, ...film[k]], [CUT, ...r]];
    if (out) path.push([A.go + 0.9 + late, ...r], [A.gate - 0.2 + late, x1, 36.62, 0], [END, x1, 36.62, 0]);
    else path.push([start, ...r], [start + 0.55, mix(r[0], lane, 0.35), r[1] - 0.6], [A.gate - 0.5 + q * 0.08, lane, LINE + 0.1], [A.gate + 0.1, lane, LINE, 0], [A.gate + 0.7, lane, LINE, i % 2 ? 176 : -176], [A.turn + 0.5 + q * 0.28, lane, LINE, i % 2 ? 176 : -176], [A.turn + 1.45 + q * 0.28, lane, LINE, 0], [HOME, lane, LINE, 0], [HOME, home(p), START.z, 0], [END, home(p), START.z, 0]);
    const acts = [], look = (t, v, o = {}) => acts.push([t, { look: v, beam: 0, ...o }]), F = (face, anim) => ({ face, anim });
    // her film
    look(0, 'lens', F('smile')); // Dex has his arms folded: a hand stretched out at the lens would hide his mouth
    if (k === 'dex') { look(A.walk + 0.9, 'lens', F('smile', 'come')); }
    if (k === 'milo') { look(1.6, 'dex', F('smile')); look(2.7, 'lens', F('smile')); look(A.walk + 0.35, 'lens', F('smile', 'scream')); look(A.walk + 2.2, 'lens', F('smile', 'laugh')); }
    if (k === 'ivy') look(A.walk - 0.1, 'lens', F('smile', 'wave'));
    // the house goes dark in front of them
    const seen = A.dark[0] + 0.25 + i * 0.13; look(CUT, k === 'sage' ? 'phone' : 'up', F('neutral', { sage: 'phone', ivy: 'cold' }[k])); look(seen, 'up', F('scared', k === 'sage' ? 'phone' : undefined));
    // the walkie
    look(A.faces - 0.1, k === 'sage' ? 'phone' : k === 'dex' ? 'walkie' : k === 'milo' ? 'dex' : 'up', F('neutral', { sage: 'phone', dex: 'radio' }[k]));
    if (k === 'sage') { look(A.radio + 0.25, 'dex', F('neutral')); look(A.pretty + 1.6, 'walkie', F('neutral', 'cold')); }
    if (k === 'milo') { look(A.radio + 0.5, 'walkie', F('smile')); look(A.pretty + 2.3, 'dex', F('neutral')); look(A.bit + 0.3, 'dex', F('smile')); }
    if (k === 'dex') { look(A.radio + 0.6, 'walkie', F('smile', 'radio')); look(A.bit - 0.35, 'milo', F('smile', 'radio')); look(A.bit + 1.5, 'up', F('smile', 'radio')); }
    if (k === 'ivy') { look(A.pretty + 1.2, 'window', F('neutral')); look(A.bit - 0.4, 'window', F('scared')); }
    // the slam
    look(A.slam + 0.06 + i * 0.05, k === 'ivy' ? 'window' : 'door', F('scared', k === 'dex' ? 'radio' : undefined));
    if (k === 'ivy') { look(A.ivy - 0.2, 'window', F('scared', 'point')); look(A.gone, 'window', F('scared')); }
    if (k !== 'dex') look(A.sister - 0.1 + i * 0.12, 'dex', F('scared')); else { look(A.gone, 'window', F('scared', 'radio')); look(A.sister - 0.15, 'up', F('scared', 'radio')); look(A.sister + 1.0, 'up', F('scared', 'radio')); look(A.going - 0.25, 'door', F('neutral', 'radio')); }
    if (out) { look(A.torch, 'door', F('scared', k === 'dex' ? undefined : 'cold')); look(A.gate - 0.3 + late, 'cam', F('scared', 'interact')); look(A.gate + 0.5, 'cam', F('scared', k === c.out[0] ? 'scream' : 'scared')); look(A.gate + 2.2 + late, 'cam', F(k === c.out[0] ? 'brave' : 'scared', k === 'dex' ? 'interact' : 'wave')); } // hands on the bars
    else { look(A.torch + slotOf(k) * 0.32, 'door', { face: k === 'dex' ? 'grit' : 'scared', torch: 1 }); look(A.gate + 0.06 + q * 0.05, 'gate', { face: 'scared', torch: 1 }); look(A.turn + 0.45 + q * 0.28, 'up', { face: 'scared', torch: 1, beam: 1 }); }
    cast[k] = { path, acts: acts.sort((a, b) => a[0] - b[0]), variant: p?.variant || 0, wear: p?.wear };
  }
  S.forEach((p, i) => { if (runners.indexOf(p.char) === i) return; const x = 2.2 + i * 0.5, lane = home(p); cast['twin' + i] = { kind: p.char, variant: p.variant, wear: p.wear, path: [[0, x, 39.3, 10], [A.go + 0.5, x, 39.3, 10], [A.gate - 0.3, lane, LINE], [A.gate + 0.1, lane, LINE, 0], [A.gate + 0.7, lane, LINE, 180], [A.turn + 0.6, lane, LINE, 180], [A.turn + 1.6, lane, LINE, 0], [HOME, lane, LINE, 0], [HOME + 1.5, lane, START.z, 0]], acts: [[0, { look: 'up' }], [A.torch + i * 0.32, { look: 'door', face: 'scared', torch: 1 }]] }; });
  // half a second of somebody in the hall, just before the picture tears
  cast.tall = { kind: 'hush', from: A.tall, to: A.tear, path: [[0, 0.1, 12.2, 180]], acts: [[0, { mode: 'still', lit: 0.5, look: 'lens' }]] };
  cast.wren = { from: A.self - 0.1, to: A.round + SPIN * 0.6, path: WREN, yaw: spun, acts: [[0, { look: 'lens', face: 'talk', anim: 'selfie' }], [A.walk - 0.35, { look: 'lens', face: 'smile', anim: 'selfie' }]] }; // selfie: an arm out to the lens

  const H = id => c.head(id);
  // the reveal: up from behind the van to over their heads, while the house goes out
  const crane = rail([[A.van, [-3.7, 0.75, 45.9]], [A.dark[0], [-3.2, 1.35, 45.1]], [A.dark[3], [-2.1, 3.5, 43.9]], [A.faces + 0.6, [-1.4, 4.5, 43.0]]]);
  // along their faces, from the one with the phone to the one who is not listening
  const along = rail([[A.faces, [-1.6, 1.42, 36.15]], [A.radio + 1.0, [-1.35, 1.42, 36.18]], [A.pretty + 1.2, [-0.35, 1.42, 36.4]], [A.bit + 0.4, [0.35, 1.42, 36.5]], [A.slam + 0.1, [1.05, 1.44, 36.85]]]);
  const alook = rail([[A.faces, [-1.6, 1.38, 38.0]], [A.radio + 1.0, [-1.3, 1.36, 38.2]], [A.pretty + 1.2, [-0.25, 1.36, 38.45]], [A.bit + 0.4, [0.28, 1.36, 38.4]], [A.slam + 0.1, [1.0, 1.36, 38.5]]]);
  // in on the window, from between their shoulders
  const push = rail([[A.slam, [0.55, 1.62, 40.5]], [A.shut + 0.6, [0.6, 1.7, 39.6]], [A.ivy - 0.4, [1.25, 2.9, 34.8]], [A.shape, [2.7, 4.8, 29.6]], [A.gone + 0.7, [3.5, 6.0, 26.0]]]);
  const plook = rail([[A.slam, [0.2, 2.6, 16]], [A.shut + 0.4, [0.4, 3.0, 16]], [A.ivy, [3.0, 6.3, 16]], [A.shape - 0.4, [4.1, 7.2, 16]], [A.gone + 0.7, [4.2, 7.42, 16]]]);
  // from his face to theirs, in through the gate ahead of them, and when it has shut, up and round to what they are looking at
  const face0 = c.playedBy('dex') ? 0 : 0.1, lead = rail([[A.gone + 0.7, [0.2, 1.48, 36.75]], [A.going + 0.4, [0.16, 1.48, 37.0]], [A.go + 0.1, [0.1, 1.36, 35.9]], [A.gate - 0.6, [0.25, 1.3, 30.9]], [A.gate + 0.4, [0.2, 1.32, 29.9]], [A.turn, [-0.3, 1.5, 29.6]], [A.turn + 1.5, [-4.7, 3.6, 31.0]], [A.title - 0.6, [-3.4, 5.6, 34.8]], [A.title + 0.9, [-0.7, 5.6, 35.7]], [A.down, [0, 5.2, 35.4]], [END, [0.3, 2.3, 35.8]]]);
  const llook = rail([[A.gone + 0.7, [0.1 + face0, 1.52, 38.35]], [A.going + 0.4, [0.1 + face0, 1.5, 38.35]], [A.go + 0.3, [0.05, 1.3, 38.0]], [A.gate - 0.6, [0.05, 1.25, 35.4]], [A.turn, [0, 1.35, 35.0]], [A.turn + 1.3, [0.5, 1.6, 32.4]], [A.title - 0.6, [0.6, 7.2, 20]], [A.title + 0.7, [0, 9.6, 16]], [A.down, [0, 9.8, 16]], [END, [0, 2.0, 16]]]);
  const shots = [
    { t: A.rec, pos: (u, T) => take(T).pos, look: (u, T) => take(T).look, fov: (u, T) => take(T).fov, hand: 2.2, key: (u, T) => T < A.self + 0.3 ? [[0.1, 1.5, 36.3], [0, 1.2, 39]] : null },
    { t: A.van, pos: (u, T) => crane(T), look: (u, T) => { const k = go(A.dark[3] - 0.6, A.faces + 1.2, T); return [mix(0.3, 1.6, k), mix(mix(8.8, 9.6, go(A.van, A.dark[2], T)), 7.4, k), 16]; }, fov: (u, T) => mix(62, 44, go(A.dark[3] - 0.6, A.faces + 1.4, T)), hand: 0.4 },
    { t: A.faces, pos: (u, T) => along(T), look: (u, T) => alook(T), fov: (u, T) => mix(33, 27, go(A.bit, A.slam, T)), hand: 0.7, key: (u, T) => [[along(T)[0] - 2.2, 2.2, 35.2], [alook(T)[0], 1.35, 38.4]] },
    { t: A.slam, pos: (u, T) => push(T), look: (u, T) => plook(T), fov: (u, T) => mix(50, 15, go(A.slam + 1.2, A.gone + 0.5, T)), hand: 0.6 },
    { t: A.gone + 0.7, pos: (u, T) => lead(T), look: (u, T) => llook(T), fov: (u, T) => { const o = go(A.going + 0.9, A.go + 1.6, T); return mix(mix(mix(34, 28, go(A.gone + 0.7, A.going + 0.3, T)), mix(50, across.length < 3 ? 38 : 47, go(A.gate - 1.2, A.gate + 0.6, T)), o), mix(66, 60, go(A.down, END, T)), go(A.turn + 0.6, A.title + 0.6, T)); }, hand: 0.8, key: (u, T) => T < A.turn + 1.2 ? [[lead(T)[0] - 1.7, 2.1, lead(T)[2] - 0.6], [0, 1.2, llook(T)[2]], 0.55 * (1 - smooth(A.turn - 0.4, A.turn + 1.2, T))] : null },
  ];
  const cap = (id, t, d, sideOf) => { const p = NAMES.includes(id) ? c.playedBy(id) : null; return { id, t, d, side: sideOf, text: c.text('in_cap_' + id), you: !!p?.me, by: p && !p.me && p.name ? p.name : '' }; };
  const caps = [cap('wren', A.self + 0.55, 2.4, 'low'), cap('milo', A.walk + 0.9, 2.2, 'low'), cap('sage', A.faces + 0.05, 2.1), cap('dex', A.pretty + 1.9, 2.2, 'right'), cap('ivy', A.slam - 1.55, 1.5, 'right')];
  const inPhone = T => T >= A.rec && T < A.tear + 0.5;

  return {
    cast, shots, room: 'yard',
    speaker: id => id === 'in_gate' ? c.out[0] : null,
    state(T, V) { // the world as it was
      V.doors.d_front = { ...V.doors.d_front, open: T >= A.ajar && T < A.slam - 0.1 ? 1 : 0 }; V.flags = { ...V.flags, gate_shut: T > A.gate - 0.47 ? 1 : 0, sign_away: T > A.faces && T < A.gate ? 1 : 0 }; // the world's own gate: it takes half a second to slam
      V.lights.yard = T < A.tear + 0.5 ? 'on' : 'dim'; V.lights.foyer = 'dim';
    },
    tick(T, dt, cam, view) {
      c.T = T; again = !!view?.state.scene?.data.again; const s = cam.shot; on('lens', s.pos); on('cam', s.pos); on('door', [0, 1.6, 16]); on('up', [0, 5, 16]); on('gate', [0, 1.4, 37]); on('window', WIN); on('walkie', [0.3, 1.34, 37.3]); { const h = H('sage'); on('phone', [h[0] + 0.2, h[1] - 0.45, h[2] - 0.3]); }
      // the window. One of you sees her a second before Ivy says so.
      const back = smooth(A.title + 0.9, A.title + 1.8, T), early = c.party[(c.state.seed || 0) % (c.party.length || 1)]?.me && T > A.ivy - 0.9 && T < A.ivy + 0.1;
      fig.visible = early || (T > A.shape - 2.2 && T < A.gone) || back > 0; if (fig.visible) shape.draw(back > 0 ? 1 : smooth(A.shape - 0.3, A.shape + 1.4, T), back > 0); fig.position.set(WIN[0] + lean[0] + Math.sin(T * 1.3) * 0.02, WIN[1] + lean[1] - 0.05, 16.3 + lean[2]); fig.scale.set(1.75, 2.7, 1); { const off = back > 0 ? 0 : smooth(A.gone - 0.7, A.gone, T); fig.material.opacity = 1 - off; fig.position.x -= off * 0.55; } // she steps out of the light
      // hands
      hold('dex', radio, T >= A.van && T < A.torch + 0.1 ? [0, -0.02, -0.03] : null); hold('sage', phone, T >= A.van - 0.1 && T < A.radio + 0.25 ? [0, 0, -0.03] : null);
      // light: headlamps from the left of the picture until they die, the phone's glow, the lantern by the door
      if (T >= A.van) c.light(1.0, 1.1, 39.6, 0xffd9a0, T > A.gate ? 5 : 4, 7); if (T >= A.van && T < A.radio + 0.25) { const h = H('sage'); c.light(h[0] + 0.15, h[1] - 0.35, h[2] - 0.4, 0x9fc4ff, 1.4, 2); }
      if (T < A.tear) c.light(s.pos[0], s.pos[1] + 0.15, s.pos[2], 0xfff2dc, mix(mix(1.8, 0.55, smooth(A.self, A.self + 0.4, T)), 1.4, smooth(A.round, A.round + 0.4, T)), 6);
    },
    fade: T => again ? 1 - smooth(AGAIN, AGAIN + 0.6, T) : T < A.rec ? 1 : T > A.tear + 0.5 && T < A.van ? 1 : T >= A.van && T < A.van + 1.1 ? 1 - smooth(A.van, A.van + 1.1, T) : 0,
    handover: 1.2,
    /** Lit windows, in the order the front takes them: left wing, right wing, ground floor, upstairs, tower. The phone saw a house with its lights on. Now it goes out while they watch, and one stays. */
    windows: T => T < A.van - 0.1 ? undefined : [...A.dark.map(t => 1 - smooth(t, t + 0.12, T)), undefined],
    fear: T => T > A.shape - 0.3 && T < A.gone + 0.1 ? 0.5 : 0,
    grade: T => inPhone(T) ? 'contrast(1.18) saturate(.72) brightness(1.18)' : '',
    screen(T) {
      const cp = caps.find(q => T >= q.t && T < q.t + q.d);
      return { caption: cp && { who: cp.id, text: cp.text, you: cp.you, by: cp.by, side: cp.side, u: Math.min((T - cp.t) / 1.2, (cp.t + cp.d - T) / 1.0) }, rec: inPhone(T) ? { secs: T - A.rec, clock: T < A.tear - 0.9 ? '3:06' : '3:07', flip: T >= A.tear - 0.9 } : null, static: T >= A.tear && T < A.tear + 0.5, title: T > A.title && T < END ? { text: 'THE\nHOLLOW HOUR', t: T - A.title, out: T - (END - 1.5) } : null };
    },
  };
  function on(id, p) { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; }
  function hold(who, obj, off) { const a = off && c.anchor(who, 'hand'); obj.visible = !!a; if (!a) return; a.updateWorldMatrix(true, false); a.matrixWorld.decompose(obj.position, obj.quaternion, _s); obj.translateX(off[0]); obj.translateY(off[1]); obj.translateZ(off[2]); }
}
const _s = new THREE.Vector3();
