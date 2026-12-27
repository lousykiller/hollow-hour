// node tools/build.mjs [--dev]  -> dist/ (static site)
import { build } from 'esbuild'; import { cpSync, mkdirSync, existsSync, writeFileSync, readFileSync, statSync, rmSync, readdirSync, renameSync } from 'node:fs'; import { createHash } from 'node:crypto';
import { lines } from './lines.mjs'; import { lean } from './lean.mjs'; lines();
const dev = process.argv.includes('--dev');
mkdirSync('dist', { recursive: true });
rmSync('dist/models', { recursive: true, force: true }); if (existsSync('public')) cpSync('public', 'dist', { recursive: true });
// the models live in a folder named after what is in them: a version somebody is still playing (tools/deploy.sh) keeps its own faces
const sum = createHash('sha256'); for (const f of readdirSync('public/models').sort()) sum.update(f).update(readFileSync('public/models/' + f)); const models = 'models/' + sum.digest('hex').slice(0, 8) + '/';
renameSync('dist/models', 'dist/_m'); mkdirSync('dist/models'); renameSync('dist/_m', 'dist/' + models);
const id = Date.now().toString(36);
await build({ entryPoints: ['src/main.js'], bundle: true, format: 'esm', target: ['safari15', 'chrome100'], outfile: 'dist/game.js', minify: !dev, sourcemap: dev, define: { __BUILD__: JSON.stringify(id), __MODELS__: JSON.stringify(models) }, logLevel: 'warning', plugins: [lean] });
writeFileSync('dist/style.css', ['src/style.css', 'src/front/front.css'].map(f => readFileSync(f, 'utf8')).join('\n'));
// the iPhone's home screen icon sits inside the page: iOS 27.2 betas do not fetch it from its own address and show a plain letter instead
const icon = 'data:image/png;base64,' + readFileSync('public/icon-180.png').toString('base64');
writeFileSync('dist/index.html', readFileSync('src/index.html', 'utf8').replaceAll('__BUILD__', id).replace('__ICON__', icon));
writeFileSync('dist/.nojekyll', '');
console.log('built', id, 'game.js', (statSync('dist/game.js').size / 1024).toFixed(0) + ' KB');
