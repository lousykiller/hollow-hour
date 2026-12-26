// THE QUIET CELLAR (Rama, 2026-12-26: "obstacles they have to avoid that if they run into them, they crash and make noise ... if it happens twice the cook should start coming down, slowly looking for them").
// Bottles, jars and pans stand stacked in the aisles between the wine racks, for as long as the fuses are being looked for. Walk or creep into a stack and it comes down.
//   The first crash: he hears it through the floor, comes to the top of the cellar stairs, and listens.
//   The second: he comes down. Slowly, blind, stopping to listen, first to where it fell and then along the aisles. Creep, stand still, hold your breath in the barrel. Every other sound brings him to it.
//   After CLUTTER.stay seconds of quiet he goes back up. From then on he is listening for you, and one more crash is enough.
// A friend who rings the serving hatch drowns out a crash, and calls him back up. A wrong set of fuses goes off with a bang, and that counts too.
// state.clutter = [{ i, k: 'bottles' | 'jars' | 'pans', x, z, a: which way it stands, or fell, d: 0 standing, else the time it came down }], drawn by render/scares/clutter.js. f.low: he is below, and hears nobody upstairs.
import { CLUTTER as C } from '../../shared/foes.js';
import { upright, awake, dist, by, clear, go, turn, yawTo, setMode, later, teach, heardYou } from './util.js';

const HUNT = /^a2_(sneak|fuses|valve)$/, TOP = { x: -17.7, y: 0, z: -18.8 }, FLOOR = -5, R2 = v => Math.round(v * 100) / 100;
/** The cellar and its stairs. */
export const LOW = o => o.y < -0.4 && o.x > -22.2 && o.x < -7.8 && o.z > -20 && o.z < 8.2;
const deal = s => C.at.map(([k, ...at], i) => { const h = Math.imul((s.seed | 0) ^ (i + 1) * 7919, 2654435761) >>> 0, [x, z] = at[h >>> 13 & 1]; return { i, k, x, z, a: R2((h >>> 16) % 628 / 100), d: 0 }; });
const SOUND = { bottles: ['lens_break', 'glass'], jars: ['plate_smash', 'jar_rattle'], pans: ['pot_clang', 'plate'] };
function fall(api, q, from) { q.d = R2(api.t) || 0.01; q.a = R2(Math.atan2(-(q.x - from.x), -(q.z - from.z))); for (const k of SOUND[q.k]) api.sfx(k, q.x, FLOOR + 0.4, q.z); api.emit({ t: 'fx', k: 'clutter', x: q.x, y: FLOOR + 0.4, z: q.z, what: q.k }); }
/** Something loud down there, by p. He hears it upstairs, unless a friend is ringing for him. */
function loud(api, f, p) {
  const s = api.state, F = s.flags; if (f.low || (s.puz.hatch?.until ?? 0) > api.t || api.t - (f._loud ?? -9) < C.same) return; f._loud = api.t; F.clatter = (F.clatter || 0) + 1; heardYou(api, 'suet', p.pid);
  if (F.clatter < 2) { f._go = { ph: 'hark', t: 0, card: 'cellar_once' }; }
  else { f._go = { ph: 'down', t: 0, at: { x: p.x, y: FLOOR, z: p.z }, been: [], card: 'cellar_comes' }; }
}
/** Once a step, before he listens. In the run out of the cellar (a2_chase) the stacks still fall, over everybody's feet and his, and mean nothing any more. */
export function clutter(api) {
  const s = api.state, on = HUNT.test(s.step || ''); if (!on && s.step !== 'a2_chase') { if (s.clutter) delete s.clutter; return; } if (!s.clutter) { if (!on) return; s.clutter = deal(s); }
  const f = s.foes.suet, near = (q, o, r) => Math.abs(o.y - FLOOR) < 0.7 && Math.hypot(o.x - q.x, o.z - q.z) < r, ps = upright(s).filter(LOW);
  if (on && !s.scene && ps.some(p => p.y < -4.5)) teach(api, 'cellar_in', 'house', 1);
  for (const q of s.clutter) { if (q.d) continue; const p = ps.find(p => near(q, p, C.r));
    if (p) { fall(api, q, p); if (on) { api.stat(p.pid, 'crashes', 1); if (f) loud(api, f, p); api.noise(q.x, FLOOR, q.z, C.noise, p.pid); } }
    else if (ps.some(p => near(q, p, C.r + 0.22))) { if (!(q._r > api.t)) { q._r = api.t + 1.6; api.sfx('jar_rattle', q.x, FLOOR + 0.5, q.z, { vol: 0.6 }); } } // too close: it sways, and clinks
    if (f && !q.d && near(q, f, C.r + 0.25)) { fall(api, q, f); if (on) f._oops = q.k; } }
  if (on && f) for (const n of api.noises) if (n.pid && n.r >= C.bang && n.y < -4 && s.players[n.pid]) loud(api, f, s.players[n.pid]);
}
const standing = s => (s.clutter || []).filter(q => !q.d).map(q => ({ x: q.x, y: FLOOR, z: q.z, r: 0.85 }));
// The first time down he does not know they are there. After that he walks round them, unless there is no way round for somebody his size.
const walk = (api, f, to, v, dt) => { let r = f._bump ? go(api, f, to, v, dt, { path: { avoid: standing(api.state) } }) : 'stuck'; if (r === 'stuck') r = go(api, f, to, v, dt); setMode(f, 'walk'); return r; };
/** He has heard somebody and cannot run straight at them: he hurries to where it was. */
export function hurry(f, n) { f._go = { ph: 'down', t: 0, at: { x: n.x, y: n.y, z: n.z }, fast: 1, been: [], said: 1 }; f._path = null; }
/** He has somebody: that is enough for one trip. */
export const enough = f => { if (f.low) f._go = { ph: 'up', t: 0 }; };
/** What the cellar has him do. true: that is all he does this step. */
export function below(api, f, dt) {
  const s = api.state, G = f._go; f.low = f.y < -0.5 ? 1 : 0; if (!G) { if (!f.low) return false; f._go = { ph: 'up', t: 0 }; return true; } G.t += dt;
  if (G.card && G.t > 1.2) { api.say(G.card, { who: 'house', now: 1 }); G.card = 0; } // the one thing they must know: it waits for nobody's sentence
  if (G.ph === 'hark') { // over their heads: his feet cross the kitchen, and stop
    if (dist(f, TOP) > 0.5 && !G.there) { if (walk(api, f, TOP, C.hurry, dt) !== 'stuck' && G.t < 12) return true; } if (!G.there) { G.there = 1; G.t = 0; api.sfx('suet_sniff', TOP.x, 1.8, TOP.z); later(api, 0.6, 'a2_suet_hears', 'suet'); }
    turn(f, yawTo(f, { x: -20.5, z: -18.6 }), 4, dt); setMode(f, 'listen'); if (G.t > C.hark) { f._go = null; f._path = null; f._lis = 6; } return true;
  }
  const down = awake(s).some(LOW); G.none = down ? 0 : (G.none || 0) + dt; if (G.none > 3 && G.ph !== 'up') { G.ph = 'up'; G.t = 0; } // nobody there any more
  if (f._oops) { const pan = f._oops === 'pans'; f._oops = 0; if (!f._bump) { f._bump = 1; G.oops = 2.6; setMode(f, 'shrug'); api.sfx('suet_grunt', f.x, f.y + 1.8, f.z); later(api, 0.5, pan ? 'teach_suet' : 'a2_suet_hears', 'suet'); } } // "Oh. It is only a pan. Sorry, pan.", or he asks a heap of bottles whether it has eaten
  if (G.oops > 0) { G.oops -= dt; return true; }
  if (f._spot) { if (f.low) { Object.assign(G, { ph: 'down', t: 0, at: f._spot, been: [], fast: 0, i: undefined, to: null }); f._path = null; } f._spot = null; } // half a sound, and then nothing: he goes and stands where it was
  if (G.ph === 'down') {
    if (f.low && !G.said) { G.said = 1; if (api.quiet()) api.say('a2_suet_mutter', { who: 'suet' }); }
    const r = walk(api, f, G.at, G.fast ? C.hurry : C.walk, dt); if (r === 'go' || r === 'door') return true; Object.assign(G, { ph: 'look', t: 0, fast: 0, i: undefined, to: null, wait: C.pause * 1.4 }); api.sfx('suet_sniff', f.x, f.y + 1.8, f.z); return true;
  }
  if (G.ph === 'look') {
    if (G.t > by(s, C.stay)) { G.ph = 'up'; G.t = 0; f._path = null; return true; }
    if (G.wait > 0) { G.wait -= dt; setMode(f, 'listen'); G.turn ??= f.yaw + (G.been.length % 2 ? 1.3 : -1.3); turn(f, G.turn, 1.4, dt); return true; } G.turn = undefined;
    if (!G.to) { // aisle by aisle, from where he stands, the way the racks make him walk
      const P = C.look.map(([x, z], i) => ({ i, x, y: FLOOR, z })), near = i => Math.abs(i - G.i) - i / 100; G.i ??= P.reduce((m, q) => (Math.hypot(q.x - f.x, 4 * (q.z - f.z)) < Math.hypot(m.x - f.x, 4 * (m.z - f.z)) ? q : m)).i;
      const left = P.filter(q => !G.been.includes(q.i)); if (!left.length) { G.been = []; return true; } G.to = left.sort((a, b) => near(a.i) - near(b.i))[0]; }
    const r = walk(api, f, G.to, C.walk, dt); if (r === 'go' || r === 'door') return true; G.i = G.to.i; G.been.push(G.i); G.to = null; G.wait = C.pause; api.sfx('suet_sniff', f.x, f.y + 1.8, f.z); if (G.been.length % 2 === 0 && api.quiet()) api.say('a2_suet_mutter', { who: 'suet' }); return true;
  }
  if (walk(api, f, api.anchors.ki_suet, C.up, dt) === 'go' && f.y < -0.3) return true; // and up again
  f.low = 0; f._go = null; f._path = null; f._lis = 3; s.flags.clatter = 1; if (down) later(api, 0.8, 'cellar_gone', 'house'); return true;
}
/** Can he run straight at n from here? Only on the flat, with nothing but air between. */
export const straight = (api, f, n) => f.y < FLOOR + 0.1 && n.y < FLOOR + 0.6 && dist(f, n) < 9 && clear(api, f, n, 0.9, 0.9);
