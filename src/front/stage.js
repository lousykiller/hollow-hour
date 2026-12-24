// The live 3D picture behind the title and the lobby: the drive at night, seen from the dead van. It makes an ordinary `view`
// (state, input, shot), so the world and the actors draw it exactly as they draw the game. Knows nothing about the interface.
import { CHAR_IDS } from '../ui/text.js';

const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
// Where everyone stands in the headlights. The gap between the second and third belongs to Wren.
const LINE_Z = 37.6, SPOTS = { milo: -4.02, sage: -3.06, dex: -1.38, ivy: -0.42 };
export const BOOT = [-2.22, 37.8];
const wideOf = (w, h) => clamp01((w / h - 0.8) / 0.6);
/** Upright they stand closer together, around the empty place, so that each of them is bigger. */
const xOf = (x, w, h) => BOOT[0] + (x - BOOT[0]) * lerp(0.79, 1, wideOf(w, h));
const PANE = [4.3, 7.3, 16.4], CLOCK = [0, 19.8, 16]; // the lit window and the tower clock
/** Camera marks: [x, y, z] position, look-at, vertical fov. wide = landscape, tall = portrait. */
const MARK = {
  // tall is only a start: sky() turns and widens it so the tower clock hangs between the logo and the lit window
  title: { wide: { pos: [-4.2, 1.62, 44.4], look: [-5.6, 6.2, 16], fov: 44 }, tall: { pos: [-2.6, 1.62, 47], look: [0.6, 13.5, 16], fov: 74 } },
  intro: { pos: [-6, 1.6, 47], look: [0, 5, 16], fov: 50 },
};

/** Where a point in the world lands on the page, for a camera at a mark. No 3D library needed. */
function projector({ pos, look, fov }, w, h) {
  const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const f = n(look.map((v, i) => v - pos[i])), r = n(X(f, [0, 1, 0])), u = X(r, f), k = h / 2 / Math.tan(fov * Math.PI / 360);
  return (x, y, z) => { const d = [x - pos[0], y - pos[1], z - pos[2]], q = dot(d, f); return { x: w / 2 + dot(d, r) / q * k, y: h / 2 - dot(d, u) / q * k }; };
}

/** createStage({ audio }) -> { view(dt, {w,h}), mode(k), pick(char), roster(list), on(fn), beat(k) } */
export function createStage({ gentle = () => false, still = () => false, noflash = () => false, onBeat = () => {}, seed = 7 } = {}) {
  let gap = null, mode = 'title', t = 0, cam = null, free = null, sel = null, selT = 0, dip = 0, s = seed, next = 7, stage = 0, lastBeat = '', px = 0, py = 0, tx = 0, ty = 0, punch = 0, hushT = -1, hush = null, act = null, look = {}, scaredT = 0, idle = 0, no = null, noT = 0, lights = 'off', seenWren = false, drift = 0;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const yawTo = (x, z, X, Z) => Math.atan2(x - X, z - Z); // yaw 0 looks toward -z

  // ---- the house does something, then waits. She never comes past the gate.
  const NEAR = [[2.6, 0, 20.5], [1.6, 0, 28], [1.2, 0, 33.2]];
  const at = i => mode === 'line' ? [[-1.9, 0, 20.5], [-2.2, 0, 28], [-2.3, 0, 33.2]][i] : NEAR[i]; // in the line-up she stands in the empty place
  const BEATS = {
    windows() { act = { k: 'windows', t: 0, dur: 4.6 }; },
    lightning() { act = { k: 'lightning', t: 0, dur: 1.4 }; hush = at(stage); stage = Math.min(NEAR.length, stage + 1); },
    door() { act = { k: 'door', t: 0, dur: 5.2 }; },
    // somebody small knocks on the van. index.js puts the hand on the glass; in the line-up the headlights flinch
    knock() { act = { k: 'knock', t: 0, dur: 3 }; if (mode === 'line') dip = 0.7; },
    // once a night, if you wait: for one flash of lightning the empty place is not empty
    wren() { act = { k: 'wren', t: 0, dur: 1.6 }; seenWren = true; },
    // everyone has chosen. Upstairs, somebody comes to the window to look
    notice() { act = { k: 'notice', t: 0, dur: 4.5 }; },
    gate() { act = { k: 'gate', t: 0, dur: 5 }; hush = at(2); },
  };
  function beat(k) { lastBeat = k; BEATS[k](); onBeat(k, { stage }); }
  function choose() {
    if (mode === 'line' && !seenWren && t > 40) return 'wren';
    if (stage >= NEAR.length) { stage = 0; return gentle() ? 'knock' : 'gate'; }
    const bag = ['lightning', 'lightning', 'windows', 'door', 'knock'].filter(k => k !== lastBeat); return bag[Math.floor(rnd() * bag.length)];
  }

  // Two heights on the page, two things in the world: the great clock and the lit window. One tilt and one lens put both where they belong.
  function aim({ pos, look }, w, h) {
    const [y1, y2] = gap, d = pos[2] - 16, up = Y => Math.atan((Y - pos[1]) / d), c = up(20.6 * 0.96), l = up(7.3), R = (h / 2 - y1) / (y2 - y1); let lo = -0.2, hi = c;
    for (let i = 0; i < 24; i++) { const p = (lo + hi) / 2, a = Math.tan(c - p); a / (a - Math.tan(l - p)) > R ? lo = p : hi = p; } // the higher you look, the lower the clock hangs
    const p = lo, k = (y2 - y1) / (Math.tan(c - p) - Math.tan(l - p)), fov = Math.min(86, Math.max(48, Math.atan(h / 2 / k) * 360 / Math.PI)); const side = Math.max(24, w / 2 - 150) * d * Math.tan(fov * Math.PI / 360) / (h / 2); // and never behind the photograph
    return { pos, look: [Math.max(look[0], 4.4 - side), pos[1] + Math.tan(p) * d, 16], fov };
  }
  function mark(name, w, h) {
    if (name === 'line') { // all four and the gap, inside the part of the page nothing else covers
      const [l, r, feet, head = 0] = free || [0, w, h * 0.8], a = w / h, wide = wideOf(w, h), fit = lerp(3.95, 5.4, wide) * w / Math.max(120, r - l), W = Math.max(fit, 1.95 * w / Math.max(60, feet - head)), H = W / a, // as large as the room across allows, or the room up and down
        far = lerp(7.2, 5.4, wide);
      const mid = BOOT[0] + (0.5 - (l + r) / 2 / w) * W; return { pos: [mid - 0.3 * wide, 1.35, LINE_Z + far], look: [mid, (feet / h - 0.5) * H, LINE_Z], fov: Math.atan(H / 2 / far) * 360 / Math.PI };
    }
    const m = MARK[name] || MARK.title; if (m.pos) return m;
    const k = clamp01((w / h - 0.75) / 0.6), a = gap ? aim(m.tall, w, h) : m.tall, b = m.wide, mix = (p, q) => p.map((v, i) => lerp(v, q[i], k));
    return { pos: mix(a.pos, b.pos), look: mix(a.look, b.look), fov: lerp(a.fov, b.fov, k) };
  }

  function view(dt, { w = 844, h = 390 } = {}) {
    t += dt; idle += dt; selT += dt; scaredT = Math.max(0, scaredT - dt); noT = Math.max(0, noT - dt); punch = Math.max(0, punch - dt * 2.2);
    if (act) { act.t += dt; if (act.t > act.dur) { act = null; hush = null; next = 6 + rnd() * 7; } } else if (mode !== 'intro' && (next -= dt) < 0) beat(choose());
    // camera: springs towards its mark, breathes, and follows the finger a little
    const want = mark(mode, w, h), k = cam ? 1 - Math.exp(-dt * (mode === 'line' ? 4 : 2.6)) : 1, calm = still() ? 0 : 1; cam ||= { pos: [...want.pos], look: [...want.look], fov: want.fov };
    for (let i = 0; i < 3; i++) { cam.pos[i] = lerp(cam.pos[i], want.pos[i], k); cam.look[i] = lerp(cam.look[i], want.look[i], k); } cam.fov = lerp(cam.fov, want.fov, k);
    px += (tx - px) * Math.min(1, dt * 3); py += (ty - py) * Math.min(1, dt * 3);
    const far = mode === 'title' ? 1 : 0.25, pos = [cam.pos[0] + px * 0.22 * calm + Math.sin(t * 0.31) * 0.05 * calm, cam.pos[1] - py * 0.08 * calm + Math.sin(t * 0.47) * 0.02 * calm, cam.pos[2]];
    const lookAt = [cam.look[0] + px * 1.6 * far * calm + Math.sin(t * 0.23) * 0.3 * far * calm, cam.look[1] - py * 0.8 * far * calm + Math.sin(t * 0.37) * 0.12 * far * calm, cam.look[2]];

    if (punch > 0 && hush) { lookAt[0] = lerp(lookAt[0], hush[0], punch * 0.7); lookAt[1] = lerp(lookAt[1], 1.7, punch * 0.7); lookAt[2] = lerp(lookAt[2], hush[2], punch * 0.7); }
    // ---- light: one warm window is always on; the rest come and go
    lights = 'dim'; dip = Math.max(0, dip - dt); let base = 0.3, lamp = 0.92 + 0.08 * Math.sin(t * 7) * Math.sin(t * 3.1), figure = (t % 34) > 21 && (t % 34) < 31, all = 0;
    const doors = {}, foes = {}, npcs = {}, players = {}; let flash = false;
    if (act?.k === 'windows') { const u = act.t; all = u > 0.9 && u < 2.5 ? 1 : 0; lamp = u < 0.9 ? 1 : u < 2.5 ? 1.2 : u < 4.1 ? 0 : 1; figure = u > 0.9; base = all ? 0.4 : lamp ? 0.3 : 0.15; if (all) scaredT = Math.max(scaredT, 0.4); } // every window at once, then none
    if (act?.k === 'notice') { figure = act.t > 0.5; lamp = act.t < 0.5 ? (Math.sin(act.t * 50) > 0 ? 0.15 : 1.1) : 1.25; }
    if (act?.k === 'wren') { flash = act.t - dt <= 0.05 && act.t > 0.05; if (act.t < 0.45) players.gone = { char: 'wren', x: BOOT[0], y: 0, z: LINE_Z - 0.2, yaw: yawTo(BOOT[0], LINE_Z, pos[0], pos[2]), pitch: 0.2, st: 'ok', speed: 0, anim: 'idle', lit: 0.5, room: 'yard' }; }
    if (act?.k === 'door') doors.d_front = { open: act.t > 0.4 && act.t < 4.2 ? 1 : 0 };
    if (act?.k === 'gate') { lamp = act.t > 1.2 ? 0 : lamp; base = act.t > 1.2 ? 0.18 : base; }
    if (act?.k === 'lightning' || act?.k === 'gate') {
      flash = act.t - dt <= 0.05 && act.t > 0.05; if (flash) scaredT = 2.4;
      const on = act.k === 'gate' ? act.t < 4.2 : act.t < 0.62;
      if (hush && on) foes.hush = { kind: 'hush', x: hush[0], y: 0, z: hush[2], yaw: yawTo(hush[0], hush[2], pos[0], pos[2]), anim: act.k === 'gate' && act.t > 2.6 ? 'lunge' : 'idle', st: 'idle', vis: 1, room: 'yard' };
      if (act.k === 'gate' && act.t > 2.6 && act.t - dt <= 2.6) { punch = 1; flash = true; onBeat('lunge', {}); }
    }

    // ---- the four friends. Yours turns once so you can see the whole puppet. Leave it long enough and it is the one looking at the house
    if (mode !== 'title') for (const id of CHAR_IDS) {
      const mine = id === sel, x0 = xOf(SPOTS[id], w, h), fwd = mine ? ease(clamp01(selT / 0.5)) * 0.5 : 0, x = lerp(x0, lerp(x0, BOOT[0], 0.1), fwd), z = LINE_Z + fwd + (id === 'sage' || id === 'dex' ? 0.12 : -0.1);
      const l = look[id] ||= { until: 2 + rnd() * 5, back: false }; if ((l.until -= dt) < 0) { l.back = !l.back; l.until = l.back ? 1.4 + rnd() * 1.6 : 5 + rnd() * 7; }
      const face = yawTo(x, z, pos[0], pos[2]) + (no === id && noT > 0 ? Math.sin(noT * 17) * Math.min(0.42, noT * 0.9) : 0), turned = l.back && !mine && scaredT <= 0 && !(no === id && noT > 0);
      players['c_' + id] = { char: id, x, y: 0, z, yaw: turned ? face + (x0 < -2 ? -2.2 : 2.2) : mine ? face + ease(clamp01((selT - 2.6) / 5)) * 6.283 + ease(clamp01((selT - 24) / 3)) * 2.5 : face, pitch: 0, st: 'ok', speed: 0, anim: scaredT > 0 ? 'scared' : 'idle', emote: mine && selT < 2.1 ? { milo: 'dance', sage: 'point', dex: 'wave', ivy: 'wave' }[id] : null, torch: false, lit: mine ? 1 : 0.42 };
    }
    // headlights: two borrowed flashlights, low and behind the camera
    const hl = mode === 'title' || (dip > 0 && (noflash() ? dip > 0.35 : Math.sin(dip * 40) > 0)) || (act?.k === 'gate' && act.t > 1.2 && act.t < 2.6) ? 0 : 1;
    const beam = (x, z, X, Y, Z, y = -0.45) => ({ char: 'milo', x, y, z, yaw: yawTo(x, z, X, Z), pitch: Math.atan2(Y - (y + 1.25), Math.hypot(X - x, Z - z)), st: 'away', room: 'yard', torch: hl > 0 });
    players.me = beam(-3.5, 43.4, -3.3, 0.95, 37.6); if (hl) { players.h2 = beam(-0.9, 43.4, -1.3, 0.95, 37.6); }
    const input = { yaw: players.me.yaw, pitch: players.me.pitch, zoom: 0 };
    return { me: 'me', input, prompts: [], reduceMotion: still(), reduceFlash: noflash(), fear: act?.k === 'gate' && act.t > 1.2 ? 0.7 : 0, exposure: mode === 'title' ? 1.35 : 1.15, windows: all ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, -1], menu: { base, window: lamp, figure: figure || drift > 3, all, drift }, state: { t, players, foes, npcs, doors, lights: { yard: lights }, flags: {}, puz: {} }, shot: { pos, look: lookAt, fov: cam.fov * (1 - punch * 0.45) }, flash };
  }

  return {
    view, beat, get mode() { return mode; }, get act() { return act; }, get selected() { return sel; }, SPOTS, BOOT, LINE_Z,
    set(m) { if (m !== mode) { mode = m; idle = 0; if (m === 'title') sel = null; } },
    cut() { cam = null; },
    pick(id, again) { if (id !== sel || (again && selT > 8)) { sel = id; selT = 0; } },
    /** This one is somebody else's already, and shakes their head. */
    refuse(id) { no = id; noT = 1.1; },
    /** Where the lit window and the great clock are on the title, px, for the still picture and the hole in the ice. */
    marks(w, h) { const P = projector(mark('title', w, h), w, h); return [P(...PANE), P(...CLOCK)]; },
    /** The same for the ground under the first and the last friend. */
    ends(w, h) { const P = projector(mark('line', w, h), w, h); return [P(xOf(SPOTS.milo, w, h), 0, LINE_Z), P(xOf(SPOTS.ivy, w, h), 0, LINE_Z)]; },
    /** For tools/stills.mjs: a camera that sees all any page of this shape will ever show, and where the two marks fall in it. */
    still(name, shape, w, h) {
      const tall = shape === 'tall', W = tall ? 5.2 : 13, far = tall ? 7.2 : 5.4, X = BOOT[0] + (tall ? 0 : 1.6), m = MARK.title[shape];
      const shot = name === 'line' ? { pos: [X - (tall ? 0 : 0.3), 1.35, LINE_Z + far], look: [X, tall ? 1.1 : 1.3, LINE_Z], fov: Math.atan(W * h / w / 2 / far) * 360 / Math.PI } : { pos: m.pos, look: tall ? [1.2, 10.5, 16] : m.look, fov: tall ? 88 : 56 };
      const P = projector(shot, w, h), k = tall ? [400, 720] : [844, 390]; return { shot, at: name === 'line' ? [P(xOf(SPOTS.milo, ...k), 0, LINE_Z), P(xOf(SPOTS.ivy, ...k), 0, LINE_Z)] : [P(...PANE), P(...CLOCK)] };
    },
    x: (id, w, h) => xOf(SPOTS[id], w, h),
    /** Nobody was watching: a panel or the iced glass covered the house. One thing is different now, and nothing moved while it changed. */
    unwatched() { drift = Math.min(4, drift + 1); },
    pointer(x, y) { tx = x; ty = y; idle = 0; },
    get idle() { return idle; },
    /** The part of the page the line of people may use: [left, right, where the feet go, where the heads stop], px. */
    room(f) { free = f; },
    /** Upright title: the page heights, px, for the tower clock and the lit window. null = the wide picture. */
    sky(f) { gap = f; },
    /** Somebody arrived: the headlights dip. */
    jolt() { dip = 0.7; },
    /** Screen boxes for the people in the line, {x,y,w,h} in CSS px. While the camera glides in from the title, the names ride along. */
    spots(w, h) {
      const P = projector(cam && mode === 'line' ? cam : mark('line', w, h), w, h), out = {}, min = 52;
      const names = Object.keys(SPOTS).map(id => [id, xOf(SPOTS[id], w, h), LINE_Z, 1.86]).concat([['wren', BOOT[0], BOOT[1], 0.95]]).map(([id, x, z, tall]) => { const a = P(x, tall, z), b = P(x, -0.02, z); return { id, cx: a.x, top: a.y, bot: b.y }; }).sort((a, b) => a.cx - b.cx);
      names.forEach((n, i) => { const L = i ? (n.cx + names[i - 1].cx) / 2 : n.cx - (names[1].cx - n.cx) / 2, R = i < names.length - 1 ? (n.cx + names[i + 1].cx) / 2 : n.cx + (n.cx - names[i - 1].cx) / 2, W = Math.max(min, Math.min(2 * Math.min(n.cx - L, R - n.cx) - 4, (n.bot - n.top) * 0.95)); out[n.id] = { x: Math.round(n.cx - W / 2), y: Math.round(n.top), w: Math.round(W), h: Math.round(Math.max(min, n.bot - n.top)) }; });
      return out;
    },
  };
}
