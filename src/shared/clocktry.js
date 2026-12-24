// One try of the great clock’s second hand. The world thread is writing the real one, for the clock in play and for the title scene; theirs replaces this.
const s = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
export function strain(u) { const up = s(0, 0.9, u), back = s(1.5, 1.75, u); return { pull: up * (1 - back) - (u > 1.75 ? 0.12 * Math.sin((u - 1.75) * 14) * Math.exp(-(u - 1.75) * 9) : 0), shake: s(0.6, 1.0, u) * (1 - back), shiver: s(0.9, 1.2, u) * (1 - s(1.6, 3, u)) }; }
