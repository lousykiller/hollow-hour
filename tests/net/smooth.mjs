// node tests/net/smooth.mjs   Is a foe's walk smooth on the glass? A walker at a steady 4 m/s with turns goes through the real
// smoothing, at 60 pictures a second, on the phone that hosts and on a phone at the end of a bad line. No frame may be held or jump.
const { createInterp } = await import(process.argv[2] || '../../src/net/interp.js');
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, V = 4, bad = [];
const path = t => { const r = 3, w = V / r, k = Math.floor(t * w / Math.PI), a = t * w - k * Math.PI; return { x: k * 2 * r + r - r * Math.cos(a), y: 0, z: (k % 2 ? -1 : 1) * r * Math.sin(a), yaw: (k % 2 ? -1 : 1) * (Math.PI / 2 - a) }; }; // half circles: always turning
function run(name, { every, late, frame = 1000 / 60, wobble = 0 }) {
  const it = createInterp(), sent = []; for (let t = 0, n = 0; t < 40000; t += every(n++)) { const T = Math.round(t / 50) * 50; sent.push([t + late(), T / 1000]); } sent.sort((a, b) => a[0] - b[0]);
  let i = 0, p = null, held = 0, n = 0, worst = 0, sum = 0, yaw = 0, last = -1;
  for (let t = 0; t < 40000; t += frame + (rnd() - 0.5) * wobble) {
    while (i < sent.length && sent[i][0] <= t) { const s = sent[i++][1]; if (s > last) { last = s; it.pushState({ t: s, foes: { hush: path(s) } }, t); } }
    const q = it.sample('foes:hush', t); if (t > 4000 && p && q) { const v = Math.hypot(q.x - p.x, q.z - p.z) / (t - p.t) * 1000, e = Math.abs(v / V - 1); n++; sum += e; worst = Math.max(worst, e); if (v < V * 0.4) held++; yaw = Math.max(yaw, Math.abs(Math.atan2(Math.sin(q.yaw - p.yaw), Math.cos(q.yaw - p.yaw)) / (t - p.t) * 1000)); }
    if (q) p = { ...q, t };
  }
  console.log(name.padEnd(34), `speed off by ${(sum / n * 100).toFixed(1)}% on average, ${(worst * 100).toFixed(0)}% at worst; held frames ${held}; delay ${it.delay?.toFixed(0) ?? 120} ms`);
  if (held || worst > (name.startsWith('host') ? 0.2 : 0.35)) bad.push(name);
}
run('host, its own game', { every: () => 50, late: () => rnd() * 25 });
run('host, busy phone', { every: () => 50, late: () => rnd() * 45, wobble: 14 });
run('friend, good line', { every: n => n % 3 ? 75 : 100, late: () => 40 + rnd() * 25 });
run('friend, bad line', { every: n => n % 3 ? 75 : 100, late: () => 90 + rnd() * 90 + (rnd() < 0.04 ? 80 : 0) });
if (bad.length) { console.log('FAIL not smooth: ' + bad.join(', ')); process.exit(1); } console.log('ok');
