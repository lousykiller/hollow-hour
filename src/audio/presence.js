// You hear them before you see them. Every foe has a sound it cannot help making, coming from where it really is:
// muffled through walls, floors and shut doors, so the house itself tells you which way not to go.
//   voice: a loop that rides on the foe.  step: [sound, metres between steps, volume].  still: quiet when it stands (Nanny never moves while watched).
const WHO = {
  hush: { step: ['hush_step', 1.15, 0.7] }, // her humming lives with the score
  suet: { voice: 'suet_breath', vol: 0.7, step: ['suet_step', 1.1, 1] },
  nettle: { step: ['nettle_step', 0.7, 0.8] },
  thorne: { voice: 'thorne_breath', vol: 0.7, step: ['thorne_step', 1.3, 1] },
  latch: { step: ['latch_step', 1.0, 0.7] },
};
// The empty house, settling. Rare, far off, from a real room you are not in, and different on every phone: ask your friends if they heard it.
const FAR = ['far_door', 'far_steps', 'far_scratch', 'far_ball', 'far_piano', 'far_drag', 'far_glass', 'far_knock', 'far_breath', 'far_rock'];
// and closer, for one phone only: something right behind you that is not there when you turn round
const NEAR = ['steps_after', 'dress_near', 'toy_steps', 'nails', 'knuckle'];
export function createPresence(audio, { muffled }) {
  let wait = 25, n = 0, bag = [];
  const live = new Map();
  return {
    update(V, pid, dt) {
      const seen = new Set();
      for (const [id, f] of Object.entries(V.foes)) {
        const w = WHO[f.kind || id]; if (!w || f.vis === 0 || f.vis === false || f.x === undefined) continue; seen.add(id);
        let e = live.get(id); if (!e) live.set(id, e = { x: f.x, z: f.z, d: 0, look: 0, occ: false, id });
        if ((e.look -= dt) <= 0) { e.look = 0.2; e.occ = muffled({ x: f.x, y: f.y + 1, z: f.z }); }
        const go = Math.hypot(f.x - e.x, f.z - e.z); e.x = f.x; e.z = f.z; const at = { x: f.x, y: f.y + 1.6, z: f.z, occluded: e.occ };
        if (w.voice && !V.scene) audio.loop(w.voice, 'foe:' + id, { ...at, vol: w.vol * (w.quiet?.[f.mode] ?? 1) }); else if (w.voice) audio.stopLoop('foe:' + id);
        if (go < 2 && (e.d += go) > w.step[1]) { e.d = 0; audio.sfx(w.step[0], { ...at, y: f.y, vol: w.step[2] }); }
      }
      for (const id of live.keys()) if (!seen.has(id)) { live.delete(id); audio.stopLoop('foe:' + id); }
    },
    /** Call while walking about. calm: nothing is hunting, talking or playing. at: where you stand. */
    house(dt, at, calm) {
      if (!calm) { wait = Math.max(wait, 9); return; } if ((wait -= dt) > 0) return; wait = 22 + Math.random() * 38;
      if (++n % 4 === 0) { const back = at.yaw + (Math.random() - 0.5) * 1.2; audio.cue?.(NEAR[Math.floor(Math.random() * NEAR.length)], { x: at.x + Math.sin(back) * 2.2, y: at.y + 0.8, z: at.z + Math.cos(back) * 2.2 }); return; }
      if (!bag.length) bag = [...FAR].sort(() => Math.random() - 0.5); const k = bag.pop(), a = Math.random() * Math.PI * 2, d = 7 + Math.random() * 5, up = k === 'far_steps' ? 4 : 0;
      audio.sfx(k, { x: at.x + Math.cos(a) * d, y: at.y + up, z: at.z + Math.sin(a) * d, occluded: true, vol: 1.6 });
    },
    clear() { for (const id of live.keys()) audio.stopLoop('foe:' + id); live.clear(); },
  };
}
