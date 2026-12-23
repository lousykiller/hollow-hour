// three.js keeps the moves of a face in full floats, in a picture as wide as the phone allows, and keeps its own copy for ever.
// Half floats are plenty for moves of a few millimetres, a narrow picture wastes no row, and the copy can go once the graphics side has it: 25 MB less for our four.
import { readFileSync } from 'node:fs';
const swap = [
  ['if ( width > capabilities.maxTextureSize ) {\n\n\t\t\t\theight = Math.ceil( width / capabilities.maxTextureSize );\n\t\t\t\twidth = capabilities.maxTextureSize;', 'if ( width > 1024 ) {\n\n\t\t\t\theight = Math.ceil( width / 1024 );\n\t\t\t\twidth = 1024;'],
  ['texture.type = FloatType;\n\t\t\ttexture.needsUpdate = true;', 'texture.type = HalfFloatType;'],
  ['\t\t\tentry = {\n\t\t\t\tcount: morphTargetsCount,', '\t\t\ttexture.image.data = Uint16Array.from( buffer, DataUtils.toHalfFloat );\n\t\t\ttexture.needsUpdate = true;\n\t\t\ttexture.onUpdate = () => { texture.image.data = null; texture.onUpdate = null; };\n\n\t\t\tentry = {\n\t\t\t\tcount: morphTargetsCount,'],
  ['import { Matrix3, Vector2,', 'import { DataUtils, Matrix3, Vector2,'],
];
export const lean = { name: 'lean', setup(b) {
  b.onLoad({ filter: /three\.module\.js$/ }, ({ path }) => { let s = readFileSync(path, 'utf8'); for (const [a, z] of swap) { if (s.split(a).length !== 2) throw new Error('lean: three.js has changed, look at tools/lean.mjs: ' + a.slice(0, 60)); s = s.replace(a, () => z); } return { contents: s, loader: 'js' }; });
} };
