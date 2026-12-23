// Shared check / wait / table helpers. Every wait has a hard limit.
export const rows = [];
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export function ok(cond, msg) { if (!cond) throw new Error(msg); }

export async function until(fn, limit, what) {
  const t0 = Date.now();
  for (;;) {
    if (await fn()) return Date.now() - t0;
    if (Date.now() - t0 > limit) throw new Error(`timeout ${limit} ms: ${what}`);
    await sleep(25);
  }
}

export function within(promise, limit, what) {
  let timer;
  const late = new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(`timeout ${limit} ms: ${what}`)), limit); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

export async function test(name, fn, limit = 45000) {
  const t0 = Date.now();
  try {
    const note = await within(fn(), limit, name);
    rows.push({ name, pass: true, ms: Date.now() - t0, note: note ?? '' });
  } catch (e) {
    rows.push({ name, pass: false, ms: Date.now() - t0, note: e.message.split('\n')[0] });
  }
}

export function table() {
  console.log('\nresult  total     test                                   measured');
  for (const r of rows) console.log(`${r.pass ? 'PASS  ' : 'FAIL  '}  ${String(r.ms).padStart(5)} ms  ${r.name.padEnd(38)} ${r.note}`);
  console.log(`${rows.filter(r => r.pass).length}/${rows.length} passed`);
  return rows.every(r => r.pass);
}
