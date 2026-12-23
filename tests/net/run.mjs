// node tests/net/run.mjs [unit|browser]
import { table } from './report.js';
import { runUnit } from './unit.js';

const only = process.argv[2];
if (only !== 'browser') await runUnit();
if (only !== 'unit') await (await import('./browser.js')).runBrowser();
process.exit(table() ? 0 : 1);
