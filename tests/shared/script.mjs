// Checks the script data and the story's fair-play rules. Run: node tests/shared/script.mjs
import { SCRIPT, SPEAKERS } from '../../src/shared/script.js';
const bad = [], SILENT = new Set(['card', 'chalk', 'note']), BUBBLE = 100;
for (const [id, l] of Object.entries(SCRIPT)) {
  const lines = [].concat(l.text);
  if (!/^[a-z0-9_]+$/.test(id)) bad.push(`${id}: bad id`);
  if (!(l.who in SPEAKERS)) bad.push(`${id}: unknown speaker ${l.who}`);
  if (!lines.length || lines.some(t => typeof t !== 'string' || !t.trim())) bad.push(`${id}: empty text`);
  if (new Set(lines).size !== lines.length) bad.push(`${id}: repeated variant`);
  if (l.who === 'house' && !SILENT.has(l.tag)) bad.push(`${id}: house lines are silent, tag them`);
  if (l.dur !== undefined && !(l.dur > 0 && l.dur <= 10)) bad.push(`${id}: odd dur`);
  if (id.startsWith('bark_') && (l.tag !== 'bark' || !id.endsWith('_' + l.who))) bad.push(`${id}: bark naming`);
  if (l.who === 'odette' && !/^(a6|a7|c4|yr|end|wake)_/.test(id) && id !== 'ge_odette') bad.push(`${id}: Odette's name spoils the twist before act 6`);
  for (const t of lines) {
    if (t.length > BUBBLE) bad.push(`${id}: ${t.length} characters, too long for a phone bubble`);
    if (/[\u2013\u2014]/.test(t)) bad.push(`${id}: no long dashes`);
    if (/^(won|first)_/.test(id) && t.length > 70) bad.push(`${id}: ${t.length} characters, too long to read in play`);
    if (/[{}]/.test(t)) bad.push(`${id}: variables cannot be voiced`);
    if (/[A-Z]{2,} [A-Z]{2,} [A-Z]{2,} [A-Z]{2,} [A-Z]{2,}/.test(t) && !SILENT.has(l.tag)) bad.push(`${id}: all capitals but not marked silent`);
    if (l.who === 'voice' && /morning|exit|way out/i.test(t)) bad.push(`${id}: the Voice never says morning or mentions an exit`);
  }
}
for (const w of ['milo', 'sage', 'dex', 'ivy']) for (const m of ['enter', 'dark', 'chase', 'guilt'])
  if (!SCRIPT[`bark_${m}_${w}`]) bad.push(`missing bark_${m}_${w}`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`script ok: ${Object.keys(SCRIPT).length} ids, ${Object.values(SCRIPT).reduce((a, l) => a + [].concat(l.text).length, 0)} lines`);
