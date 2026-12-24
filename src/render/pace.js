// How sharp the picture is, from how fast this phone draws it. It changes rarely, and only when a change helps: a picture that keeps changing looks worse than a slow one.
// A phone in Low Power Mode shows 30 pictures a second whatever we do. So the pace of the empty page is asked first (idle), and a step down that gains nothing is taken back.
const N = 90, SHARP = [1.25, 1.75, 2];

/** Canvas pixels per screen point. */
export const sharpness = (tier, scale, dpr) => Math.min(dpr, SHARP[tier]) * scale;

export function createPace({ tier = 1, top = tier, idle = 16.7 } = {}) {
  const ms = new Float32Array(N), steps = []; for (let t = top; t >= 0; t--) steps.push([t, 1], [t, t ? 0.75 : 0.85]);
  let at = Math.max(0, steps.findIndex(s => s[0] === tier)), n = 0, bad = 0, good = 0, from = null, stuck = 0, ups = 2;
  const mid = () => [...ms].sort((a, b) => a - b)[N >> 1], to = i => { at = i; n = bad = good = 0; return true; };
  return {
    get tier() { return steps[at][0]; }, get scale() { return steps[at][1]; },
    /** dt in seconds; true when the picture should change */
    step(dt) {
      if (dt > 0.09) return false; ms[n++ % N] = dt * 1000; if (n < N * 2 || n % 30) return false;
      const m = mid(), slow = Math.max(24, idle * 1.3);
      if (from) { // a step down was taken: did it help?
        if (m < from.m * 0.9) from = null;
        else if (from.at + 2 > at && at < steps.length - 1) return to(at + 1);
        else { const f = from; from = null; stuck = f.m; return to(f.at); }
      }
      if (m > slow && !(stuck && m < stuck * 1.35)) { good = 0; if (++bad >= 3 && at < steps.length - 1) { from = { m, at }; return to(at + 1); } } else bad = 0;
      if (m < Math.max(17.8, idle * 1.07)) { if (++good >= 40 && at > 0 && ups > 0) { ups--; return to(at - 1); } } else good = 0;
      return false;
    },
  };
}
