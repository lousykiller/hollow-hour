// Every id the sim says must have words, in script.js or in text/puzzles.js; and every word must follow the house style.
import { readFileSync, readdirSync } from 'node:fs'; import { SCRIPT } from '../../src/shared/script.js'; import * as X from '../../src/shared/text/puzzles.js';
export function checkText() {
  const bad = [], dir = new URL('../../src/sim/features/', import.meta.url), src = readdirSync(dir).map(f => readFileSync(new URL(f, dir), 'utf8')).join('\n') + readFileSync(new URL('../../src/sim/quest.js', import.meta.url), 'utf8');
  const ok = id => SCRIPT[id] || X.LINES[id]; for (const [, id] of src.matchAll(/say\('([a-z0-9_]+)'/g)) if (!id.endsWith('_') && !ok(id)) bad.push('no words for ' + id);
  for (const [, id] of src.matchAll(/\[[\d.]+, '([a-z0-9_]+)'/g)) if (!id.endsWith('_') && !ok(id)) bad.push('no words for ' + id);
  for (const [, k] of src.matchAll(/badge\('([a-z0-9_]+)'/g)) if (!X.BADGES[k]) bad.push('no badge ' + k); for (const k in X.BADGES) if (k !== 'second_helping' /* the client counts finished runs */ && !src.includes(`'${k}'`)) bad.push('badge never earned ' + k);
  const walk = (o, p) => { if (typeof o === 'string') { if (/[\u2013\u2014]/.test(o)) bad.push('dash in ' + p); if (/Odette/.test(o) && !/kind_odette/.test(p)) bad.push('name spoils the twist: ' + p); } else if (o) for (const k in o) walk(o[k], p + '.' + k); }; walk(X, 'text');
  for (const [k, l] of Object.entries(X.LINES)) { if (!l.title && l.text.length > 100) bad.push(`${k} is ${l.text.length} long`); if (l.who === 'voice' && /morning|exit|way out/i.test(l.text)) bad.push(k + ': the Voice never says that'); }
  return bad;
}
