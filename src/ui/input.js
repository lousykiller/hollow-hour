// Touch, mouse and keyboard to one `input` object.
//   mx, mz   move direction relative to the camera: +x right, -z forward (mz = -1 is "walk away from me").
//            Length 0.6 to 1 in the sneak band, 1 when walking.
//   yaw, pitch, zoom   main may write these (teleports); zoom 0 is first person.
//   aim      null, or { k, id, own } while you aim a throw. own: { yaw, pitch } when the aim is not simply where you look: your feet keep going the way they were
//   The button by the thumb is SNEAK while the house is quiet and SPRINT while something hunts (hunted() says which).
//   jump     true for exactly one update() after a press.   sprint, torch, sneak   booleans.
import { clamp } from './dom.js';

export const FEEL = {
  edge: 20,            // px of left edge left to the browser's back swipe
  stickZone: 0.45, dead: 0.14, walkIn: 0.58, walkOut: 0.46, // fractions of the stick radius
  lookX: Math.PI / 180, lookY: Math.PI / 180 * 0.66,        // radians per px, the Roblox touch rates
  mouseX: 0.0042, mouseY: 0.0032, lockX: 0.0024, lockY: 0.002,
  decay: 11, maxSpin: 7, pitchMax: 1.2,
  zoomMax: 6.5, zoomFP: 0.8, zoomDefault: 3.2,
  tapMs: 260,
  calm: 3.5,           // seconds without a hunter before SPRINT turns back into SNEAK
};
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ShiftLeft: 'run', ShiftRight: 'run', ControlLeft: 'sneak', ControlRight: 'sneak', KeyC: 'sneak' };

/** Stick vector to move values. dx,dy in px from the stick centre, r its radius. */
export function stickVector(dx, dy, r, wasWalking = false) {
  const len = Math.hypot(dx, dy), k = len / r;
  if (k < FEEL.dead) return { mx: 0, mz: 0, sneak: false, walking: false };
  const walking = k >= (wasWalking ? FEEL.walkOut : FEEL.walkIn);
  const m = walking ? 1 : 0.6 + 0.4 * clamp((k - FEEL.dead) / (FEEL.walkIn - FEEL.dead), 0, 1);
  return { mx: dx / len * m, mz: dy / len * m, sneak: !walking, walking };
}

export function createInput({ pad, root, opts, onKey, onMode, radius = () => 54 }) {
  const input = { mx: 0, mz: 0, yaw: 0, pitch: -0.12, zoom: opts().view === 'first' ? 0 : FEEL.zoomDefault, back: false, aim: null, jump: false, sprint: false, torch: false, sneak: false };
  const ptr = new Map();        // pointerId -> {kind, ...}
  const keys = new Set();
  let enabled = false, lookOnly = false, jumpQ = false, latch = false, soft = false, job = 'sneak', calm = 9, still = true, walking = false, vx = 0, vy = 0, pinch = null, wantZoom = null, locked = false, kbm = false;
  const stick = { on: false, x: 0, y: 0, dx: 0, dy: 0 };
  const size = () => ({ w: root.clientWidth || innerWidth, h: root.clientHeight || innerHeight });
  const mode = k => { if (k !== kbm) { kbm = k; onMode?.(k); } };

  function turn(dx, dy, sx, sy) {
    const s = (opts().sensitivity ?? 1) * (input.aim ? 0.7 : 1), own = input.aim?.own; // a steadier hand while you aim
    if (own) { own.yaw -= dx * sx * s; own.pitch = clamp(own.pitch - dy * sy * s, -FEEL.pitchMax, FEEL.pitchMax); return; }
    input.yaw -= dx * sx * s; input.pitch = clamp(input.pitch - dy * sy * s, -FEEL.pitchMax, FEEL.pitchMax);
  }
  const looks = () => [...ptr.values()].filter(p => p.kind === 'look');
  function startPinch() {
    const l = looks().filter(p => p.right);
    if (l.length === 2) { pinch = { a: l[0], b: l[1], d: Math.max(24, Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y)), z: Math.max(input.zoom, FEEL.zoomFP * 0.9) }; vx = vy = 0; }
  }
  /** Swap between your own eyes and the camera behind you. */
  function setView(v) { input.zoom = v === 'first' ? 0 : FEEL.zoomDefault; }
  function setZoom(z) { input.zoom = z < FEEL.zoomFP ? 0 : Math.min(z, FEEL.zoomMax); }

  // A phone can take a finger away without a word: a long press that selects text, a call, a swipe from the edge.
  // So nothing here trusts "pointerup" alone. Every touch event says which fingers are really down, and any other finger we still hold is let go.
  const fingers = () => [...ptr].filter(([, p]) => p.touch);
  function toStick(p) {
    const { w, h } = size(), r = radius(); p.kind = 'stick';
    // Close to a screen edge there is less room to push, so less push is needed.
    p.room = { l: Math.min(r, p.x0 - 6), r: Math.min(r, w - p.x0 - 6), u: Math.min(r, p.y0 - 6), d: Math.min(r, h - p.y0 - 6) };
    stick.on = true; stick.x = p.x0; stick.y = p.y0; stick.dx = stick.dy = 0; walking = false;
  }
  const onFirst = e => { if (e.pointerType === 'touch' && e.isPrimary) for (const [id] of fingers()) drop(id, true); }; // the first finger down: there are no others
  function onTouches(e) {
    if (!ptr.size) return; const live = new Set([...e.touches].map(t => t.identifier));
    if (e.type === 'touchstart') for (const t of e.changedTouches) {
      const p = fingers().map(q => q[1]).filter(q => q.tid == null).sort((a, b) => Math.hypot(a.x0 - t.clientX, a.y0 - t.clientY) - Math.hypot(b.x0 - t.clientX, b.y0 - t.clientY))[0];
      if (p && Math.hypot(p.x0 - t.clientX, p.y0 - t.clientY) < 24) p.tid = t.identifier;
    }
    let lost = false;
    for (const [id, p] of fingers()) if (!live.size || (p.tid != null && !live.has(p.tid))) { lost ||= p.kind === 'stick'; drop(id, true); }
    if (lost && !lookOnly) { const p = fingers().map(q => q[1]).find(q => q.kind === 'look' && !q.right && performance.now() - q.t < 80); if (p) toStick(p); } // the thumb that just came back takes the stick
  }
  const field = n => /^(INPUT|TEXTAREA)$/.test((n?.nodeType === 3 ? n.parentElement : n)?.tagName || '');
  const onSelect = e => { if (!field(e.target)) e.preventDefault(); };
  const onSelection = () => { const s = document.getSelection?.(); if (s && !s.isCollapsed && !field(document.activeElement)) { s.removeAllRanges(); releaseAll(); } };

  function down(e) {
    if (!enabled) return;
    if (ptr.has(e.pointerId)) drop(e.pointerId, true);
    mode(e.pointerType === 'mouse');
    if (e.pointerType !== 'mouse' && e.clientX < FEEL.edge) return;
    if (e.cancelable) e.preventDefault();
    const { w } = size(), t = performance.now();
    if (e.pointerType === 'mouse') {
      ptr.set(e.pointerId, { kind: 'look', mouse: true, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t, btn: e.button, hist: [] });
      vx = vy = 0; return;
    }
    const left = opts().lefty ? e.clientX > w * (1 - FEEL.stickZone) : e.clientX < w * FEEL.stickZone;
    const p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t, hist: [], right: !left, touch: e.pointerType === 'touch' };
    if (left && !stick.on && !lookOnly) toStick(p); else { p.kind = 'look'; vx = vy = 0; }
    ptr.set(e.pointerId, p);
    if (p.kind === 'look') startPinch();
  }
  function move(e) {
    const p = ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (p.kind === 'stick') {
      const r = radius(); let ox = p.x - stick.x, oy = p.y - stick.y;
      const len = Math.hypot(ox, oy), far = r * 1.7;
      if (len > far) { stick.x += ox * (1 - far / len); stick.y += oy * (1 - far / len); ox = p.x - stick.x; oy = p.y - stick.y; } // the base trails a runaway thumb
      const rm = p.room; stick.dx = ox * r / Math.max(18, ox < 0 ? rm.l : rm.r); stick.dy = oy * r / Math.max(18, oy < 0 ? rm.u : rm.d);
      return;
    }
    if (p.kind === 'btn') { // a thumb resting on JUMP or SPRINT can still steer the camera
      if (!p.look && Math.hypot(p.x - p.x0, p.y - p.y0) < 14) return;
      if (!p.look) { p.look = true; return; }
    }
    if (pinch && (p === pinch.a || p === pinch.b)) { setZoom(pinch.z * pinch.d / Math.max(24, Math.hypot(pinch.a.x - pinch.b.x, pinch.a.y - pinch.b.y))); return; }
    if (p.mouse && locked) return;
    turn(dx, dy, p.mouse ? FEEL.mouseX : FEEL.lookX, p.mouse ? FEEL.mouseY : FEEL.lookY);
    if (p.kind === 'look') { const t = performance.now(); p.hist.push([t, dx, dy]); while (p.hist.length && t - p.hist[0][0] > 90) p.hist.shift(); }
  }
  function drop(id, cancelled) {
    const p = ptr.get(id); if (!p) return; ptr.delete(id);
    if (p.tap && !cancelled && performance.now() - p.t < 300 && Math.hypot(p.x - p.x0, p.y - p.y0) < 10) setTimeout(p.tap);
    if (p.kind === 'stick') { stick.on = false; stick.dx = stick.dy = 0; walking = false; latch = job === 'run' && api.sprint.held; }
    else if (p.kind === 'btn') p.up?.(cancelled, performance.now() - p.t);
    if (pinch && (p === pinch.a || p === pinch.b)) { pinch = null; for (const q of looks()) q.hist = []; return; }
    if (p.kind === 'look' && !cancelled && !looks().length) {
      const t = performance.now(), hs = p.hist.filter(q => t - q[0] < 90);
      if (p.mouse) { if (t - p.t < 220 && Math.hypot(p.x - p.x0, p.y - p.y0) < 5 && p.btn === 0) pad.requestPointerLock?.()?.catch?.(() => {}); return; }
      if (hs.length > 1) {
        const s = opts().sensitivity ?? 1, span = Math.max(24, t - hs[0][0]) / 1000;
        vx = clamp(hs.reduce((a, q) => a + q[1], 0) / span * FEEL.lookX * s * 0.4, -FEEL.maxSpin, FEEL.maxSpin);
        vy = clamp(hs.reduce((a, q) => a + q[2], 0) / span * FEEL.lookY * s * 0.3, -FEEL.maxSpin, FEEL.maxSpin);
        if (opts().reduceMotion) vx = vy = 0;
      }
    }
  }
  function releaseAll() { for (const id of [...ptr.keys()]) drop(id, true); keys.clear(); vx = vy = 0; pinch = null; latch = soft = false; jumpQ = false; }

  /** Bind an on-screen round button. press() on touch, release(cancelled, ms) after. */
  function button(el, { press, release, move: drag, steer = false }) {
    el.addEventListener('touchstart', stop, { passive: false }); // no long press, no text selection, no double tap zoom
    el.addEventListener('pointerdown', e => {
      if (!enabled || e.button > 0) return;
      e.preventDefault(); e.stopPropagation();
      if (ptr.has(e.pointerId)) drop(e.pointerId, true);
      mode(e.pointerType === 'mouse');
      if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.classList.add('down');
      ptr.set(e.pointerId, { kind: 'btn', touch: e.pointerType === 'touch', steer, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), drag, up: (c, ms) => { el.classList.remove('down'); release?.(c, ms); } });
      press?.(e);
    });
  }
  /** Something drawn where the walking thumb lands: a quick tap is for it, anything longer is for the stick or the camera. A mouse just clicks it. */
  function through(el, tap) {
    el.addEventListener('touchstart', stop, { passive: false });
    el.addEventListener('pointerdown', e => { if (!enabled || e.pointerType === 'mouse') return; e.stopPropagation(); down(e); const p = ptr.get(e.pointerId); if (p) p.tap = tap; });
  }
  const onMove = e => { const p = ptr.get(e.pointerId); if (p?.drag?.(e.clientX, e.clientY)) { p.x = e.clientX; p.y = e.clientY; return; } if (p && (p.kind !== 'btn' || p.steer || input.aim)) move(e); };
  const onUp = e => drop(e.pointerId, false), onCancel = e => drop(e.pointerId, true);
  const onMouse = e => { if (locked && enabled) turn(e.movementX, e.movementY, FEEL.lockX, FEEL.lockY); };
  const onLock = () => { locked = document.pointerLockElement === pad; root.classList.toggle('locked', locked); };
  const onWheel = e => { if (!enabled) return; e.preventDefault(); mode(true); const z = input.zoom || FEEL.zoomFP * 0.9; setZoom(z * Math.exp(clamp(e.deltaY, -120, 120) * 0.0022)); };
  const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '');
  const onKeyDown = e => {
    if (typing(e) && e.target.type !== 'range') return;
    if (enabled && !e.metaKey && !e.altKey) {
      const k = KEYS[e.code];
      if (k) { mode(true); keys.add(e.code); if (e.code !== 'ControlLeft' && e.code !== 'ControlRight') e.preventDefault(); return; }
      if (e.code === 'Space') { mode(true); e.preventDefault(); if (!e.repeat && !onKey?.(e.code, true, e)) jump(); return; }
      if (e.code === 'KeyF') { mode(true); if (!e.repeat) input.torch = !input.torch; return; }
    }
    if (onKey?.(e.code, true, e)) { e.preventDefault(); if (enabled) mode(true); }
  };
  const onKeyUp = e => { keys.delete(e.code); onKey?.(e.code, false, e); };
  const stop = e => { if (e.cancelable) e.preventDefault(); };
  const onHide = () => { if (document.hidden) releaseAll(); };
  const TOUCH = ['touchstart', 'touchmove', 'touchend', 'touchcancel'], quiet = { capture: true, passive: true };
  addEventListener('pointerdown', onFirst, true); for (const k of TOUCH) addEventListener(k, onTouches, quiet);
  document.addEventListener('selectstart', onSelect); document.addEventListener('selectionchange', onSelection); document.addEventListener('contextmenu', onSelect); addEventListener('pagehide', releaseAll);
  pad.addEventListener('pointerdown', down);
  pad.addEventListener('touchstart', stop, { passive: false }); pad.addEventListener('touchmove', stop, { passive: false });
  root.addEventListener('dblclick', stop);
  for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, stop, { passive: false });
  addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel);
  addEventListener('mousemove', onMouse); document.addEventListener('pointerlockchange', onLock); pad.addEventListener('wheel', onWheel, { passive: false });
  addEventListener('keydown', onKeyDown); addEventListener('keyup', onKeyUp); addEventListener('blur', releaseAll); document.addEventListener('visibilitychange', onHide);

  function jump() { if (enabled && !lookOnly) jumpQ = true; }
  const held = c => [...keys].some(k => KEYS[k] === c);
  const api = {
    input, stick, button, through, jump, releaseAll, setView,
    get kbm() { return kbm; }, get enabled() { return enabled; }, get pointers() { return ptr.size; },
    toggleTorch() { input.torch = !input.torch; },
    // One button, two jobs: SNEAK while the house is quiet, SPRINT while something is after you. Hold it, or tap once: a tapped sprint lasts until you stop,
    // a tapped sneak until you tap again. The job never changes under a thumb that is on it, and never changes how you are moving by itself.
    sprint: {
      press() { this.held = true; if (job === 'run') { soft = false; latch = !latch || !input.sprint; } else soft = !soft; },
      release(cancelled, ms) { this.held = false; if (cancelled || ms > FEEL.tapMs) latch = soft = false; }, held: false, get mode() { return job; },
    },
    /** Every frame from the game: is anything hunting? */
    hunted(on) { still = !on; },
    enable(on, look = false) {
      lookOnly = look; if (look && stick.on) for (const [id, p] of ptr) if (p.kind === 'stick') drop(id, true);
      if (on === enabled) return; enabled = on;
      if (!on) { releaseAll(); if (locked) document.exitPointerLock?.(); input.mx = input.mz = 0; input.jump = input.sprint = input.sneak = input.back = false; input.aim = null; }
    },
    update(dt, { winded = false } = {}) {
      input.jump = jumpQ; jumpQ = false;
      if (!enabled) return;
      const v = stickVector(stick.dx, stick.dy, radius(), walking); walking = v.walking;
      let { mx, mz, sneak } = v;
      if (!lookOnly) {
        const kx = held('r') - held('l'), kz = held('b') - held('f');
        if (kx || kz) { const n = Math.hypot(kx, kz); mx = kx / n; mz = kz / n; sneak = false; }
        if (held('sneak')) sneak = true;
      } else mx = mz = 0;
      const t = held('tl') - held('tr'); if (t) input.yaw += t * 2.4 * dt;
      input.mx = mx; input.mz = mz; const going = mx || mz;
      if (winded) latch = false;
      const thumb = api.sprint.held || held('run'); if (still) calm += dt; else calm = 0;
      if (!thumb && !(latch && going)) { if (!still) job = 'run'; else if (calm > FEEL.calm) { job = 'sneak'; latch = false; } }
      input.sprint = !!(going && !winded && job === 'run' && (latch || held('run')));
      if (soft || job === 'sneak' && held('run')) sneak = true;
      if (input.sprint) sneak = false;
      input.sneak = !!sneak;
      if (vx || vy) {
        input.yaw -= vx * dt; input.pitch = clamp(input.pitch - vy * dt, -FEEL.pitchMax, FEEL.pitchMax);
        const k = Math.exp(-FEEL.decay * dt); vx *= k; vy *= k; if (Math.abs(vx) + Math.abs(vy) < 0.02) vx = vy = 0;
      }
    },
    get latched() { return latch; }, get soft() { return soft; },
    dispose() {
      releaseAll(); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel); removeEventListener('mousemove', onMouse);
      document.removeEventListener('pointerlockchange', onLock); removeEventListener('keydown', onKeyDown); removeEventListener('keyup', onKeyUp); removeEventListener('blur', releaseAll); document.removeEventListener('visibilitychange', onHide);
      removeEventListener('pointerdown', onFirst, true); for (const k of TOUCH) removeEventListener(k, onTouches, quiet); removeEventListener('pagehide', releaseAll);
      document.removeEventListener('selectstart', onSelect); document.removeEventListener('selectionchange', onSelection); document.removeEventListener('contextmenu', onSelect);
      for (const g of ['gesturestart', 'gesturechange']) document.removeEventListener(g, stop);
    },
  };
  return api;
}
