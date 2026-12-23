// How long every line takes to say, from the recordings, as src/shared/line_s.js. The sim waits for one line before it starts the next (sim/api.js say).
// Run by tools/build.mjs. Lines with several takes count as the longest. Lines nobody speaks count as long as they take to read.
import fs from 'node:fs'; import { SCRIPT } from '../src/shared/script.js'; import { LINES } from '../src/shared/text/puzzles.js';
export function lines(root = new URL('..', import.meta.url).pathname) {
  const at = {}; for (const [k, [, s]] of Object.entries(JSON.parse(fs.readFileSync(root + 'public/vo/index.json')).lines)) { const id = k.split('.')[0]; at[id] = Math.max(at[id] || 0, s); }
  for (const [id, l] of Object.entries({ ...LINES, ...SCRIPT })) at[id] ??= Math.max(1.8, 1 + 0.053 * Math.max(...[l.text ?? ''].flat().map(t => String(t).length)));
  const js = '// Written by tools/lines.mjs from the recordings. Do not edit.\nexport const LINE_S = {\n' + Object.keys(at).sort().map(id => `  ${/^\w+$/.test(id) ? id : JSON.stringify(id)}: ${+at[id].toFixed(1)},`).join('\n') + '\n};\n';
  const f = root + 'src/shared/line_s.js'; if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== js) fs.writeFileSync(f, js); return at;
}
if (process.argv[1]?.endsWith('lines.mjs')) console.log(Object.keys(lines()).length, 'lines');
