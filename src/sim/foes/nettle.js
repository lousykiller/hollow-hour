// NANNY NETTLE. She moves only when nobody is looking. Someone must watch while others wind three keys and play the song.
import { NETTLE } from '../../shared/foes.js';
import { upright, dist, clamp, clear, spawn, drop, setMode, go, caught, by, sees, yawTo, turn, size, gagged, near, later, canCatch } from './util.js';
export default {
  id: 'nettle',
  step(api, dt) {
    const s = api.state; let f = s.foes.nettle;
    if (s.step !== 'a3_nettle') { if (f && f.mode !== 'rest') drop(s, 'nettle'); if (s.boss?.id === 'nettle') s.boss = null; if (f && !/^a3_/.test(s.step || '')) drop(s, 'nettle'); return; }
    if (!f) f = spawn(s, 'nettle', 'nettle', api.anchors.nu_nettle, 'idle', { crack: 0, pose: 0, _wait: 5 });
    if (s.boss?.id !== 'nettle') { s.boss = { id: 'nettle', ph: 1, t: 0, prog: 0, goal: 3, dog: 0 }; api.music('nettle'); }
    const B = s.boss, box = s.puz.musicbox || {}; B.t += dt; B.prog = box.wound || 0; if (B.prog >= 3) B.ph = 2;
    if (s.flags.nettle_rest) return;
    if (box.ok) { setMode(f, 'curtsy'); if (!f._end) { f._end = 1; f._endT = 0; api.say('a3_pip_blink', { who: 'pip' }); api.music('calm'); s.flags.biscuit_busy = 0; } f._endT += dt; if (f._endT > 2.6) { setMode(f, 'rest'); api.say('a3_nettle_rest_1', { who: 'nettle' }); later(api, 3, 'a3_nettle_rest_2', 'nettle'); s.flags.nettle_rest = 1; s.boss = null; } return; }
    if (f.mode === 'grab') { if (f.modeT > 1.6) { const h = api.anchors.nu_nettle; Object.assign(f, { x: h.x, y: h.y, z: h.z, _path: null, _wait: 4 }); setMode(f, 'watched'); } return; }
    if (f._wait > 0) { f._wait -= dt; return; }
    const ps = upright(s); let seen = ps.some(p => sees(api, p, f, NETTLE.view, NETTLE.viewR));
    if (size(s) === 1) { // solo: Biscuit stares for you in short windows
      const T = NETTLE.dogOn + NETTLE.dogOff, k = B.t % T, on = k < NETTLE.dogOn, d = s.npcs.biscuit; s.flags.biscuit_busy = 1; if (on !== !!B.dog) { B.dog = on ? 1 : 0; api.sfx(on ? 'dog_growl' : 'dog_whine', -15, 5, 11); }
      if (d) { const a = api.anchors.nu_biscuit; d.x = a.x; d.y = a.y; d.z = a.z; d.yaw = yawTo(d, f); d.mode = on ? 'point' : 'shake'; } if (on) seen = true; }
    f._bl = (f._bl ?? NETTLE.blinkMin) - dt; let blink = false; // the lamps gutter: for a third of a second nobody is looking
    if (f._bl < 0) { if (f._bl > -NETTLE.blinkT) blink = true; else f._bl = NETTLE.blinkMin + api.rng() * 6 - B.prog * 1.5; if (blink && !f._bk) { f._bk = 1; api.emit({ t: 'scare', k: 'nettle_blink', x: f.x, y: f.y, z: f.z }); api.light('nursery', 'flicker'); } } else if (f._bk) { f._bk = 0; api.light('nursery', 'dim'); }
    if (seen && !blink) { if (f.mode !== 'watched') { f.pose = (f.pose + 1 + Math.floor(api.rng() * 5)) % 7; f.crack = clamp(f.crack + 0.045, 0, 1); setMode(f, 'watched'); api.sfx('nettle_stop', f.x, f.y + 1.5, f.z); const g = s.flags.gag; if (g?.k === 'dance' && api.t - g.t < 4) f.pose = 6; } f._creak = 0; return; }
    const prey = ps.filter(p => canCatch(api, p) && p.x < -10.8 && p.y > 3).reduce((a, p) => !a || dist(p, f) < dist(a, f) ? p : a, null); if (!prey) { setMode(f, 'watched'); return; } f.tgt = prey.pid;
    if (dist(prey, f) < NETTLE.reach + 0.15 && clear(api, f, prey, 1.3, 1)) { if (!f._creak) api.sfx('nettle_creak', f.x, f.y + 1.5, f.z); f._creak = (f._creak || 0) + dt; turn(f, yawTo(f, prey), 12, dt); if (f._creak > NETTLE.creak) { f._creak = 0; caught(api, f, prey, 'nettle'); } return; }
    f._creak = 0; const v = by(s, NETTLE.speed) * (blink ? 3 : 1) * (1 + B.prog * 0.08); if (dist(prey, f) > 0.7) go(api, f, prey, v, dt, { every: 0.25 }); setMode(f, 'scuttle');
  },
  event(api, ev) { const s = api.state; if (ev.t === 'wipe' && s.boss?.id === 'nettle') { drop(s, 'nettle'); s.boss = null; } },
};
