// The intro: a dare on a phone, a dead van, a walkie, and a gate.
// Times follow the cues in shared/scenes.js. Friends nobody is playing are left outside when the gate shuts.
import * as THREE from 'three';
import { cueAt, SCENES } from '../../../shared/scenes.js';
import { clamp, mix, mix3, smooth } from '../kit.js';

const at = id => cueAt('intro', id), NAMES = ['milo', 'sage', 'dex', 'ivy'];
export const GATE = 36, END = SCENES.intro.dur;
// The picture hangs on the sounds: move a cue in shared/scenes.js and its shot moves too.
const SHUT = at('gate_slam'), SLAM = at('door_slam'), TITLE = at('clock_strike'), DARK = at('sting_soft') + 2.1; // DARK: the lit window goes out
const W = { phone: 0.6, self: at('title_dare_2') - 0.1, back: at('title_dare_3') - 0.05, door: at('title_dare_4') - 0.05, tear: at('phone_glitch'), van: at('phone_glitch') + 0.65, walkie: at('radio_on') }, GO = SHUT - 2.3;
const VANL = [1.1, 0.95, 41.6];

export default function intro(c) {
  const { group } = c, S = c.party, keep = o => c.keep(o);
  // ---- props: our own closing gate, a black pane for each window that goes out, the shape in the window, the note, the walkie, the phone
  const iron = keep(c.render.makeLit(new THREE.MeshStandardMaterial({ color: 0x24262e, roughness: 0.55, metalness: 0.4 }), { snow: 0.3 }));
  const bar = keep(new THREE.CylinderGeometry(0.03, 0.03, 1, 6)), tip = keep(new THREE.ConeGeometry(0.055, 0.22, 5)), rail = keep(new THREE.BoxGeometry(1, 0.07, 0.06));
  const leaves = [-1, 1].map(sg => {
    const pivot = new THREE.Group(); pivot.position.set(sg * 5.7, 0, GATE); group.add(pivot);
    const n = 20, L = 5.62, bars = new THREE.InstancedMesh(bar, iron, n), tips = new THREE.InstancedMesh(tip, iron, n), rails = new THREE.InstancedMesh(rail, iron, 3), m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const x = -sg * (0.1 + i * (L - 0.14) / (n - 1)), h = 2.15 + Math.sin(i / (n - 1) * Math.PI * 0.5) * 0.75; bars.setMatrixAt(i, m.makeScale(1, h, 1).setPosition(x, h / 2 + 0.1, 0)); tips.setMatrixAt(i, m.makeTranslation(x, h + 0.2, 0)); }
    [0.4, 1.2, 2.0].forEach((y, i) => rails.setMatrixAt(i, m.makeScale(L, 1, 1).setPosition(-sg * L / 2, y, 0)));
    for (const o of [bars, tips, rails]) { o.frustumCulled = false; keep(o); pivot.add(o); } return { pivot, sg };
  });
  const paper = keep(textCard()), note = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.42, 0.3)), keep(new THREE.MeshBasicMaterial({ map: paper, color: 0x9a927e }))); note.position.set(0.62, 1.42, -0.05); note.rotation.set(0, Math.PI, 0.07); leaves[0].pivot.add(note); note.position.set(4.35, 1.05, -0.05);
  // windows, in the order they go out: [x, y, w, h, when]
  const T0 = SCENES.intro.cues.filter(q => q[2] === 'lights_pop').map(q => q[0]), WIN = [[-6.2, 6.6, 1.5, 2.9, T0[2]], [-4.2, 7.35, 1.55, 2.9, T0[2]], [4.2, 7.35, 1.55, 2.9, T0[1]], [-4.4, 2.3, 1.5, 3, T0[3]], [4.4, 2.3, 1.5, 3, T0[3]]];
  for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) { const x = (sg < 0 ? -21 : 8.6) + 1.7 + i * 3; WIN.push([x, 2.25, 1.5, 2.9, sg < 0 ? T0[0] : T0[1]], [x, 6.7, 1.5, 2.8, sg < 0 ? T0[0] : T0[1]]); }
  const dark = keep(new THREE.MeshBasicMaterial({ color: 0x05070f })), pane = keep(new THREE.PlaneGeometry(1, 1)), panes = WIN.map(([x, y, w, h, t]) => { const m = new THREE.Mesh(pane, dark); m.scale.set(w, h, 1); m.position.set(x, y, 16.27); group.add(m); return { m, t }; });
  const shape = figure(); keep(shape.tex); const fig = new THREE.Mesh(pane, keep(new THREE.MeshBasicMaterial({ map: shape.tex, transparent: true, depthWrite: false }))); fig.renderOrder = 4; group.add(fig);
  const big = new THREE.Mesh(keep(new THREE.CircleGeometry(1.12, 20)), dark), bigLow = new THREE.Mesh(pane, dark); big.position.set(0, 8.1, 16.3); bigLow.position.set(0, 7.02, 16.3); bigLow.scale.set(2.24, 2.16, 1); group.add(big, bigLow);
  const black = keep(new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.5 })), glow = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.95, 1.4) })), red = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.3, 0.15) }));
  const walkie = new THREE.Group(); walkie.add(new THREE.Mesh(keep(new THREE.BoxGeometry(0.075, 0.16, 0.045)), black)); { const a = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.007, 0.01, 0.15, 6)), black); a.position.set(0.024, 0.15, 0); const l = new THREE.Mesh(keep(new THREE.SphereGeometry(0.009, 8, 6)), red); l.position.set(-0.02, 0.085, -0.02); walkie.add(a, l); }
  const phone = new THREE.Group(); phone.add(new THREE.Mesh(keep(new THREE.BoxGeometry(0.085, 0.17, 0.012)), black)); { const s = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.075, 0.155)), glow); s.position.z = 0.0075; phone.add(s); }
  group.add(walkie, phone);

  // ---- the cast. Everyone is here, whoever is playing. Extra players who picked the same friend stand in too.
  const spot = { sage: [-1.9, 38.7], milo: [-0.75, 39.1], dex: [0.35, 38.75], ivy: [1.35, 39.15] };
  const ring = { dex: [0.05, 38.3, -20], milo: [-0.95, 38.85, -60], sage: [-1.25, 37.75, -110], ivy: [1.0, 38.1, 60] };
  const film = { dex: [-0.62, 38.8, -6], milo: [0.42, 39.2, 4], sage: [-1.55, 39.7, -14], ivy: [1.25, 39.8, 16] };
  const cast = {}, runners = S.map(p => p.char), slotOf = k => S.findIndex(p => p.char === k);
  for (const k of NAMES) {
    const p = c.playedBy(k), out = !p, [x, z] = spot[k], r = ring[k], lane = out ? 0 : (slotOf(k) - (S.length - 1) / 2) * 1.15, i = NAMES.indexOf(k), go = GO + i * 0.1, turn = (i - 1.5) * -6;
    const path = [[0, ...film[k]], [W.van - 0.1, ...film[k]], [W.van - 0.1, x, z, turn], [W.walkie, x, z, turn], [W.walkie, ...r], [go - 0.3, ...r]];
    if (out) path.push([SHUT - 0.4 + i * 0.1, r[0], r[1]], [SHUT + 0.6 + i * 0.1, (i - 1.5) * 0.8, 36.62, 0], [END, (i - 1.5) * 0.8, 36.62, 0]);
    else path.push([go, lane, 37.6, 0], [go + 3.4, lane * 1.05, 23.5]);
    const acts = [], look = (t, v, o = {}) => acts.push([t, { look: v, beam: 0, ...o }]), F = (face, anim) => ({ face, anim });
    const say = { ivy: at('in_ivy_window'), sis: at('in_dex_sister'), go: at('a0_dex_going'), bit: at('in_dex_laugh') };
    look(0, 'lens', F('smile', k === 'dex' ? 'point' : undefined));
    if (k === 'dex') look(W.self, 'lens', F('smile'));
    if (k === 'milo') { look(1.6, 'dex', F('smile')); look(4, 'lens', F('smile')); look(W.back, 'lens', F('smile', 'scream')); look(W.door, 'lens', F('smile')); }
    if (k === 'ivy') { look(W.back, 'lens', F('smile', 'wave')); look(W.door, 'lens', F('smile')); }
    look(W.van - 0.1, k === 'sage' ? 'phone' : [0, 7, 16], F(k === 'sage' ? 'tired' : 'neutral', { sage: 'phone', ivy: 'cold' }[k])); if (k === 'sage') look(W.van + 3.1, 'milo', F('tired', 'phone'));
    look(W.walkie, k === 'dex' ? 'walkie' : 'dex', F(k === 'sage' ? 'neutral' : 'smile', { dex: 'radio', ivy: 'cold' }[k]));
    if (k === 'dex') { look(say.bit - 0.2, 'milo', F('smile', 'radio')); look(SLAM + 0.1, 'door', F('smile', 'radio')); look(SLAM + 2, 'walkie', F('neutral', 'radio')); look(say.ivy + 0.8, 'window', F('scared')); look(say.sis - 0.2, 'door', F('sad')); look(say.go - 0.1, 'door', F('grit', 'radio')); }
    if (k === 'milo') { look(SLAM + 0.1, 'door', F('smile')); look(SLAM + 2.6, 'door', F('scared')); look(say.ivy + 1, 'window', F('scared')); look(say.sis, 'dex', F('sad')); }
    if (k === 'sage') { look(SLAM + 0.1, 'door', F('scared')); look(say.ivy + 0.9, 'window', F('scared')); look(say.sis, 'dex', F('neutral')); }
    if (k === 'ivy') { look(SLAM + 0.1, 'door', F('scared')); look(say.ivy - 0.6, 'window', F('scared')); look(say.ivy + 0.5, 'window', F('scared', 'point')); look(DARK, 'window', F('scared')); }
    if (out) { look(GO - 0.4, 'door', F('scared')); look(SHUT + 0.3, 'dex_run', F('scared')); look(SHUT + 0.7, 'dex_run', F('scared', 'scream')); look(SHUT + 2, 'dex_run', F('scared', 'wave')); }
    else { look(say.go + 0.3 + slotOf(k) * 0.25, 'door', { face: 'grit', torch: 1 }); look(SHUT + 1.3, 'door', { face: 'grit', torch: 1, beam: 1 }); }
    cast[k] = { path, acts: acts.sort((a, b) => a[0] - b[0]), variant: p?.variant || 0, wear: p?.wear };
  }
  S.forEach((p, i) => { if (runners.indexOf(p.char) === i) return; const x = 2.2 + i * 0.5, lane = (i - (S.length - 1) / 2) * 1.15; cast['twin' + i] = { kind: p.char, variant: p.variant, wear: p.wear, path: [[0, x, 39.3, 10], [GO, x, 39.3, 10], [GO + 0.5, lane, 37.6], [GO + 3.9, lane, 23.5]], acts: [[0, { look: [0, 7, 16] }], [at('a0_dex_going') + 0.3 + i * 0.25, { look: 'door', face: 'grit', torch: 1 }]] }; });
  // four frames of somebody in the hall, just before the picture tears
  cast.tall = { kind: 'hush', from: W.tear - 0.4, to: W.tear, path: [[0, 0.15, 12.6, 180]], acts: [[0, { mode: 'still', lit: 0.5, look: 'lens' }]] };
  // Wren films them, films herself, films the door
  cast.wren = { from: W.self, to: W.back, path: [[0, 0, 32, 180], [W.self, 0, 32, 180], [W.back, 0.05, 30, 180]], acts: [[0, { look: 'lens', face: 'smile' }]] };

  const H = id => c.head(id), side = (id, dx, dy, dz) => { const h = H(id); return [h[0] + dx, h[1] + dy, h[2] + dz]; };
  const near = (id, d) => () => side(id, ...d), win = [0, 7.5, 16], cam3 = (x, y, z) => [x, y, z];
  const shots = [
    // Wren's phone, held upright. The camera is in her hand.
    { t: W.phone, pos: [[0.05, 1.42, 36.5], [0.0, 1.44, 36.2]], look: () => [mix(H('dex')[0], H('milo')[0], 0.42), 1.2, 39], fov: 50, hand: 4.5, ease: 'line', key: () => [[0.1, 1.5, 36.3], [0, 1.2, 39]] },
    { t: W.self, pos: (u, T) => { const h = H('wren'); return [h[0] + 0.24, h[1] + 0.16 + Math.sin(T * 9) * 0.014, h[2] + 0.95]; }, look: () => side('wren', 0.02, -0.06, 0), fov: 62, hand: 5 },
    { t: W.back, pos: [[0.1, 1.5, 32.4], [0, 1.45, 30.6]], look: u => mix3([-0.05, 1.25, 39], [0, 1.6, 16], smooth(0.74, 0.98, u)), fov: 44, hand: 5, ease: 'line' }, // back at them, then round to the door
    { t: W.door, pos: [[0, 1.45, 22.2], [0, 1.42, 19.2]], look: [[0, 1.7, 16], [0.05, 1.75, 15]], fov: 58, hand: 5, ease: 'line' },
    // the dead van, the gate, the house
    { t: W.van, pos: [[-3.4, 1.0, 45.4], [-2.8, 1.35, 44.5]], look: [[0.2, 3.6, 16], [0, 4.6, 16]], fov: [56, 52], hand: 0.5, ease: 'line' },
    { t: W.van + 2.5, pos: near('sage', [0.5, -0.34, -1.85]), look: near('sage', [0.36, -0.1, 0]), fov: [38, 35], hand: 1, key: () => [[-3.6, 2.2, 35.6], H('sage')] },
    // the walkie
    { t: W.walkie, pos: [[1.5, 1.05, 35.9], [1.0, 1.08, 35.9]], look: [[-0.1, 1.2, 38.3], [-0.2, 1.22, 38.3]], fov: [50, 47], hand: 1, key: () => [[-2.6, 2.4, 35.2], [0, 1.1, 38.4]] },
    { t: W.walkie + 1.9, pos: [[0.6, 1.5, 36.4], [0.4, 1.5, 34.6]], look: [[0, 2.4, 16], [0, 1.9, 16]], fov: [30, 22], hand: 0.7 }, // where the voice is
    { t: at('in_dex_laugh') - 0.15, pos: near('dex', [-0.55, -0.02, -1.55]), look: near('dex', [-0.36, -0.1, 0]), fov: [37, 34], hand: 1, key: () => [[2.2, 2.2, 35.6], H('dex')] },
    { t: SLAM - 0.1, pos: [[0.2, 1.3, 33.4], [0.1, 1.4, 32.9]], look: [[0, 3.0, 16], [0, 3.4, 16]], fov: [50, 53], hand: 1.4 }, // the door, then the windows
    { t: at('in_ivy_window') - 0.15, pos: near('ivy', [0.5, -0.05, -1.55]), look: near('ivy', [0.36, -0.1, 0]), fov: [36, 31], hand: 1.4, key: () => [[3.2, 2.2, 35.0], H('ivy')] },
    { t: at('sting_soft') - 0.2, pos: [[0.5, 4.6, 34.5], [0.2, 5.6, 32.5]], look: [[0, 7.45, 16], [0, 7.62, 16]], fov: [17, 11.5], hand: 0.8, ease: 'line' }, // that is not Wren
    { t: at('in_dex_sister') - 0.1, pos: () => { const h = H('dex'), k = smooth(at('in_dex_sister'), at('a0_dex_going'), c.T); return [h[0] + 0.1, h[1] - 0.03, h[2] - mix(1.5, 1.0, k)]; }, look: near('dex', [0.06, -0.05, 0]), fov: 32, hand: 1, key: () => [[-1.6, 2.0, 35.4], H('dex')] },
    { t: at('a0_dex_going') - 0.05, pos: [[1.9, 0.6, 35.0], [1.6, 0.7, 35.0]], look: [[-0.1, 1.15, 38.3], [0, 1.1, 37.8]], fov: [50, 53], hand: 2 }, // lights on, go
    { t: GO + 0.4, pos: [[-1.9, 0.5, 31.4], [-1.5, 0.85, 31.6]], look: [[0, 1.2, 37], [0.1, 1.25, 36.4]], fov: [54, 33], hand: 2.4, key: () => [[0.9, 2.4, 29.5], [0, 1.1, 36.5]] }, // from inside: they pass, the gate shuts
    { t: TITLE - 0.3, pos: u => [mix(0.6, 0, u), mix(1.6, 9.5, u), mix(35.0, 33.2, u)], look: u => [0, mix(2.4, 5.2, u), 16], fov: [54, 48], hand: 0.5 },
  ];
  const cap = (id, t, d, sideOf) => { const p = NAMES.includes(id) ? c.playedBy(id) : null; return { id, t, d, side: sideOf, text: c.text('in_cap_' + id), you: !!p?.me, by: p && !p.me && p.name ? p.name : '' }; };
  const caps = [cap('wren', W.self + 0.2, 2.2, 'low'), cap('milo', W.back + 0.1, 1.9, 'low'), cap('sage', W.van + 2.6, W.walkie - W.van - 2.65, 'right'), cap('dex', at('in_dex_laugh') - 0.1, 1.9), cap('ivy', at('in_ivy_window'), 1.75, 'right')];
  const inPhone = T => T >= W.phone && T < W.tear + 0.5;

  return {
    cast, shots, room: 'yard',
    speaker: id => id === 'in_gate' ? c.out[0] : null,
    state(T, V) { // the world as it was
      V.doors.d_front = { ...V.doors.d_front, open: T >= W.door + 0.2 && T < SLAM ? 1 : 0 }; V.flags = { ...V.flags, gate_shut: 0 };
      V.lights.yard = T < SLAM ? 'on' : 'dim'; V.lights.foyer = 'dim';
    },
    tick(T, dt, cam, view) {
      c.T = T; const s = cam.shot; on('lens', s.pos); on('cam', s.pos); on('door', [0, 1.6, 16]); on('window', win); on('walkie', [0.1, 1.05, 38]); on('phone', side('sage', 0.2, -0.45, -0.3)); on('dex_run', [0, 1.4, 26]);
      // gate
      const k = T < SHUT ? 1 - smooth(SHUT - 0.8, SHUT, T) : Math.max(0, Math.sin((T - SHUT) * 16) * 0.05 * Math.exp(-(T - SHUT) * 5)); for (const l of leaves) { l.pivot.rotation.y = l.sg * 1.22 * k * 1; l.pivot.visible = T > GO + 0.3; }
      // windows
      for (const p of panes) p.m.visible = T >= p.t && T < END; const lit = T < DARK; big.visible = bigLow.visible = !lit;
      const back = smooth(TITLE + 1.2, TITLE + 2.1, T); fig.visible = (T > DARK - 3.6 && T < DARK) || back > 0; const sway = Math.sin(T * 1.3) * 0.02, arms = back > 0 ? 1 : smooth(DARK - 1.7, DARK - 0.2, T); if (fig.visible) shape.draw(arms, back > 0); fig.position.set(sway, 7.45, 16.36); fig.scale.set(2.2, 2.9, 1);
      if (back > 0) { big.visible = bigLow.visible = false; }
      // hands
      hold('dex', walkie, T >= W.walkie && T < GO ? [0, -0.02, -0.03] : null); hold('sage', phone, T >= W.van - 0.1 && T < W.walkie ? [0, 0, -0.03] : null);
      // light: headlamps from the left of the picture, the hazard blink, the phone's glow, the lantern by the door
      if (T >= W.van) c.light(1.0, 1.1, 39.6, 0xffd9a0, T > SHUT ? 5 : 4, 7); if (T >= W.van && T < W.walkie) { const h = H('sage'); c.light(h[0] + 0.15, h[1] - 0.35, h[2] - 0.4, 0x9fc4ff, 1.4, 2); }
      if (T < W.tear) c.light(s.pos[0], s.pos[1] + 0.15, s.pos[2], 0xfff2dc, T < W.self ? 2.2 : T < W.back ? 0.55 : 1.4, 6);
    },
    fade: T => T < W.phone ? 1 : T > W.tear + 0.5 && T < W.van ? 1 : T >= W.van && T < W.van + 0.6 ? 1 - (T - W.van) / 0.6 : T > END - 0.7 ? 1 - (END - T) / 0.7 : 0,
    fear: T => T > DARK - 2.3 && T < DARK + 0.1 ? 0.5 : 0,
    grade: T => inPhone(T) ? 'contrast(1.18) saturate(.72) brightness(1.18)' : '',
    screen(T) {
      const cp = caps.find(q => T >= q.t && T < q.t + q.d);
      return { caption: cp && { who: cp.id, text: cp.text, you: cp.you, by: cp.by, side: cp.side, u: Math.min((T - cp.t) / 1.2, (cp.t + cp.d - T) / 1.0) }, rec: inPhone(T) ? { secs: T - W.phone, clock: T < W.tear - 0.7 ? '3:06' : '3:07', flip: T >= W.tear - 0.7, upright: true } : null, static: T >= W.tear && T < W.tear + 0.5, title: T > TITLE + 0.1 && T < END ? { text: 'THE\nHOLLOW HOUR', t: T - TITLE - 0.1 } : null };
    },
  };
  function on(id, p) { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; }
  function hold(who, obj, off) { const a = off && c.anchor(who, 'hand'); obj.visible = !!a; if (!a) return; a.updateWorldMatrix(true, false); a.matrixWorld.decompose(obj.position, obj.quaternion, _s); obj.translateX(off[0]); obj.translateY(off[1]); obj.translateZ(off[2]); }
}
const _s = new THREE.Vector3();

/** The shape in the window: tall, veiled, arms a little out from the sides. Drawn on the lit glass, so it is only ever an outline. */
function figure() {
  const cv = document.createElement('canvas'); cv.width = 176; cv.height = 232; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; let was = -1;
  return { tex, draw(arms, near) {
    const key = Math.round(arms * 24) + (near ? 100 : 0); if (key === was) return; was = key; g.clearRect(0, 0, 176, 232); g.save(); g.filter = 'blur(1.6px)'; g.fillStyle = 'rgba(6,7,14,.97)'; g.strokeStyle = g.fillStyle; g.lineCap = 'round'; g.lineJoin = 'round'; const cx = 88;
    g.beginPath(); g.moveTo(cx, 34); g.bezierCurveTo(cx + 23, 34, cx + 21, 66, cx + 25, 88); g.bezierCurveTo(cx + 32, 120, cx + 34, 176, cx + 46, 232); g.lineTo(cx - 46, 232); g.bezierCurveTo(cx - 34, 176, cx - 32, 120, cx - 25, 88); g.bezierCurveTo(cx - 21, 66, cx - 23, 34, cx, 34); g.fill(); // veil and gown
    for (const s of [-1, 1]) { const ex = cx + s * (34 + arms * 20), ey = 128 - arms * 10, hx = cx + s * (38 + arms * 38), hy = 172 - arms * 62; g.lineWidth = 10; g.beginPath(); g.moveTo(cx + s * 18, 90); g.quadraticCurveTo(ex, ey - 14, ex, ey); g.stroke(); g.lineWidth = 6.5; g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.lineWidth = 2.6; for (let f = -2; f <= 2; f++) { const a = f * 0.26 + s * (0.5 + arms * 0.2), up = arms > 0.4 ? -1 : 1; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.sin(a) * 19, hy + up * Math.cos(a) * 21); g.stroke(); } } // long fingers
    g.restore(); tex.needsUpdate = true;
  } };
}
function textCard() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 184; const g = cv.getContext('2d'); g.fillStyle = '#d8cba4'; g.fillRect(0, 0, 256, 184); g.fillStyle = 'rgba(120,96,50,.25)'; for (let i = 0; i < 40; i++) g.fillRect((i * 67) % 256, (i * 41) % 184, 14, 2);
  g.fillStyle = 'rgba(210,205,190,.75)'; for (const [x, a] of [[4, -0.5], [206, 0.5]]) { g.save(); g.translate(x + 22, 14); g.rotate(a); g.fillRect(-30, -10, 60, 20); g.restore(); }
  g.fillStyle = '#1d2a52'; g.font = '700 34px "Comic Sans MS", "Bradley Hand", cursive'; g.textAlign = 'center'; g.fillText('STILL HERE,', 128, 78); g.fillText('GER.', 128, 116); g.font = '700 26px "Comic Sans MS", "Bradley Hand", cursive'; g.fillText('love, D.', 170, 158);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
