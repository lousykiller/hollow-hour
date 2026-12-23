// tools/voices/acting.json must cover every spoken line in the script and keep its words exactly. Run: node tests/shared/acting.mjs
import fs from 'node:fs';
import { SCRIPT } from '../../src/shared/script.js';
const A = JSON.parse(fs.readFileSync(new URL('../../tools/voices/acting.json', import.meta.url)));
const SILENT = new Set(['card', 'chalk', 'note']), FRIENDS = ['milo', 'sage', 'dex', 'ivy'], bad = [], want = new Map();
for (const [id, l] of Object.entries(SCRIPT)) if (!SILENT.has(l.tag)) [].concat(l.text).forEach((t, i) =>
  l.who === 'party' ? FRIENDS.forEach(f => want.set(`${id}.${i}.${f}`, t)) : want.set(`${id}.${i}`, t));
const words = s => s.replace(/\[[^\]]*\]/g, ' ').replace(/3:07/g, 'three oh seven').replace(/1926/g, 'nineteen twenty six').toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/(^| )'|'(?= |$)/g, ' ').trim().split(/\s+/).join(' ');
for (const [k, t] of want) if (!(k in A)) bad.push(`missing ${k}`);
for (const [k, v] of Object.entries(A)) {
  const [s, st] = Array.isArray(v) ? v : [v, .5];
  if (!want.has(k)) { bad.push(`no such line ${k}`); continue; }
  if (words(s) !== words(want.get(k))) bad.push(`${k}\n  script: ${words(want.get(k))}\n  acting: ${words(s)}`);
  if ((s.match(/\[/g) || []).length !== (s.match(/\]/g) || []).length) bad.push(`${k}: unbalanced tag`);
  if ((s.match(/\[/g) || []).length > 3) bad.push(`${k}: more than three tags`);
  if (![0, .5, 1].includes(st)) bad.push(`${k}: stability ${st}`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`acting ok: ${want.size} takes, ${Object.values(A).reduce((n, v) => n + (Array.isArray(v) ? v[0] : v).length, 0)} characters with tags`);
