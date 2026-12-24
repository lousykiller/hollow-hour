// HITTING BACK. Every boss leaves one opening, and anybody can use it: one tap on the big thumb button, which is only there while the opening is.
// It buys a few seconds and never wins the fight by itself. Dex does the same thing harder. docs/FOES.md, "Hitting back".
//   Suet    he has knocked himself silly: hit him with a pan, and he forgets one of the charges he was about to make
//   Nettle  while somebody watches her, walk up and turn her round. She has to creak all the way back
//   Thorne  he has seen you: a snowball in the lamp, and he has lost you again
//   Latch   he bows before he comes for you. Bow back, and manners hold him to it: he will not slip while they last. Once a round: he learns
//   Keeper  kick the hand while it is stuck in the floor; push a clock face over while it stands still
import { HIT } from '../../shared/foes.js';
import { aimed, readAim } from '../../shared/powers.js';
import { list, dist, knows, setMode, clamp, sees } from './util.js';

const OPEN = {
  suet(s, B, f) { return f.mode === 'stunned' && !f._out2 && !f._bonk && f._stun >= 1.6 && f.modeT > 0.4 && f.modeT < f._stun - 0.5 && !s.flags.suet_calm ? { k: 'bonk', f: 'suet' } : null; },
  nettle(s, B, f) { return f.mode === 'watched' && knows(s, 'nettle') && !B.insp && !(f._wait > 0) && !(f._spin > 0) && f._key === undefined && !s.puz.musicbox?.ok && B.t > (B.hitAt ?? -99) + HIT.spinCd ? { k: 'spin', f: 'nettle' } : null; },
  thorne(s, B, f, api) { const p = f._see && s.players[f._see.pid]; return p && sees(api, p, f, 0.6, HIT.snowR) && !f._ball && knows(s, 'thorne') && !(f._wait > 0) && !(f._brk > 0) && ['chase', 'lunge'].includes(f.mode) && dist(p, f) > 1.6 && dist(p, f) < HIT.snowR && B.t > (B.hitAt ?? -99) + (s.chase ? HIT.snowCd[1] : HIT.snowCd[0]) ? { k: 'snow', f: 'thorne', to: f._see.pid } : null; },
  latch(s, B, f) { return f._tap && f._tap.t > HIT.bowFrom && f.mode === 'bow' && B.bowed !== B.pins && knows(s, 'latch') ? { k: 'bow', f: 'latch', to: f._tap.pid } : null; },
  keeper(s, B, f) {
    if (B.ow > 0 || B.t < (B.hitAt ?? -99) + HIT.kickCd) return null; if ((B.ph === 1 || B.ph === 3) && B.fist && !(B.jam > 0)) return { k: 'kick', x: B.fist.x, y: f.y, z: B.fist.z };
    if (B.ph === 2) { let b = null, d = HIT.pushR; for (const [id, q] of Object.entries(s.foes)) if (q.kind === 'face' && q.mode === 'still' && !(q._down > 0)) for (const p of list(s)) if (p.st === 'ok' && dist(p, q) < d) { d = dist(p, q); b = id; } return b ? { k: 'push', f: b } : null; } return null;
  },
};
const DO = {
  bonk(api, s, B, f, k) { f._bonk = 1; f._stun += HIT.stun * k; f._fury = Math.max(0, (f._fury || 0) - 1); B.clang = { t: 0.16 }; },
  spin(api, s, B, f, k) { f._spin = HIT.spin * k; f._sy = f.yaw + Math.PI; f._creak = 0; B.hitAt = B.t + f._spin; api.sfx('nettle_creak', f.x, f.y + 1.5, f.z); api.sfx('winddown', f.x, f.y + 1.2, f.z); },
  snow(api, s, B, f, k, p) { const T = 0.18 + dist(p, f) / 16; f._ball = { t: T, k }; B.hitAt = B.t; api.sfx('cloth', p.x, p.y + 1.3, p.z); return { T }; },
  bow(api, s, B, f, k) { B.bowed = B.pins; f._tap = null; f._cour = HIT.bow * k; f.light = clamp((f.light || 0) + HIT.light * k, 0, 0.9); setMode(f, 'bow'); f.modeT = 0; api.sfx('latch_ahem', f.x, 1.8, f.z); },
  kick(api, s, B, f, k) { B.hitAt = B.t; B.fist = null; if (B.ph === 1) B.ow = HIT.ow * k; else { B.jam = HIT.jam * k; B.rcd = (B.rcd || 0) + B.jam; B.jcd = (B.jcd || 0) + B.jam / 2; } setMode(f, 'struck'); api.sfx('brass_hit', f.x, f.y + 1, f.z); api.sfx('gears_break', f.x, f.y + 2, f.z); api.shake(0.35); },
  push(api, s, B, f, k) { B.hitAt = B.t; f._cd = f._down = HIT.down * k; f.flat = 1; setMode(f, 'still'); api.sfx('winddown', f.x, f.y + 1, f.z); api.sfx('body_thud', f.x, f.y + 0.3, f.z); },
};
const LABEL = { bonk: 'Bonk him', spin: 'Spin her', snow: 'Throw snow', bow: 'Bow back', kick: 'Kick it', push: 'Push it' }, NEAR = { bonk: HIT.reach, spin: 1.8, snow: 99, bow: 99, kick: 2.6, push: HIT.pushR };
const spot = (s, h) => h.f ? s.foes[h.f] : h;

export default {
  id: 'hit',
  step(api, dt) {
    const s = api.state, B = s.boss; if (!B) return; const f = s.foes[B.id]; if (B.fist && (B.fist.t -= dt) <= 0) B.fist = null; if (B.jam > 0) B.jam -= dt; if (B.clang && (B.clang.t -= dt) <= 0) { B.clang = null; if (f) { api.sfx('pot_clang', f.x, 2.4, f.z); api.sfx('suet_grunt', f.x, 2, f.z); api.shake(0.25); } } // the pan takes a moment to come down
    for (const id in s.foes) { const q = s.foes[id]; if (q._down > 0 && (q._down -= dt) <= 0.6) q.flat = 0; } if (f && B.id === 'suet' && f.mode !== 'stunned') f._bonk = 0;
    if (f?._ball && (f._ball.t -= dt) <= 0) { const { k } = f._ball; f._ball = null; if (f.mode !== 'grab') { f._wait = Math.max(f._wait || 0, HIT.snow[s.chase ? 1 : 0] * k); f._see = null; f._rch = null; f._path = null; f._on = null; f.sniff = 0; setMode(f, 'puzzled'); f.modeT = 0; api.sfx('thorne_dazzled', f.x, f.y + 2, f.z); } }
    const o = f && !B.rest && !B.pull && !B.won && !s.scene ? OPEN[B.id]?.(s, B, f, api) : null; B.hit = o || null;
  },
  prompts(api, pid, out) {
    const s = api.state, p = s.players[pid], h = s.boss?.hit; if (!h || h.to && h.to !== pid || p.carry || p.hold || p.snag > 0) return; const q = spot(s, h); if (!q) return;
    out.push({ id: 'hit:' + h.k, x: q.x, y: (q.y ?? p.y) + 1.2, z: q.z, label: LABEL[h.k], icon: 'hit', ...(h.k === 'snow' ? { aim: 'snow', at: { x: q.x, y: (q.y ?? p.y) + 1.2, z: q.z }, tap: 1 } : {}), hold: 0, r: NEAR[h.k], pri: 6, always: h.to ? 1 : 0 });
  },
  use(api, pid, id, aim) {
    const s = api.state, B = s.boss, h = B?.hit, p = s.players[pid]; if (!h || id !== 'hit:' + h.k || h.to && h.to !== pid) return; const f = h.f ? s.foes[h.f] : s.foes[B.id]; if (!f) return; const q = spot(s, h);
    B.hit = null; const A = h.k === 'snow' && readAim(aim); // aimed by hand: it can miss, and then the next one is only a moment away. With no aim it goes where he is
    if (A) { const fl = aimed(api.world, s, 'snow', p, A[0], A[1], { [h.f]: f }); if (!fl.hit) { B.hitAt = B.t - HIT.snowCd[s.chase ? 1 : 0] + HIT.snowMiss; api.sfx('cloth', p.x, p.y + 1.3, p.z); api.emit({ t: 'hit', k: 'snow', pid, x: q.x, y: q.y ?? p.y, z: q.z, miss: fl }); return; } }
    const more = DO[h.k](api, s, B, f, p.char === 'dex' ? HIT.dex : 1, p); api.stat(pid, 'hits', 1); api.emit({ t: 'hit', k: h.k, pid, x: q.x, y: q.y ?? p.y, z: q.z, ...(more || {}) });
  },
};
