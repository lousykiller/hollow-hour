// node tests/shared/tidy.mjs : asking Safari for its big clean-up stops as soon as it came, gives up after a while, lets go of everything, and leaves other browsers alone.
import assert from 'node:assert/strict';
import { tidy, tidied } from '../../src/tidy.js';
const wait = () => Promise.resolve(), ref = n => class { deref() { return n-- > 0 ? {} : undefined; } }; let made = 0; const make = n => { assert.equal(n, 64 << 20); made++; return {}; };
assert.equal(await tidy({ apple: false, wait, Ref: ref(3), make }), false); assert.equal(made, 0, 'Chrome needs none of it');
assert.equal(await tidy({ apple: true, wait, Ref: null, make }), false); assert.equal(made, 0, 'too old to tell');
assert.equal(await tidy({ apple: true, wait, Ref: ref(0), make }), true); assert.equal(made, 0, 'it came by itself');
assert.equal(await tidy({ apple: true, wait, Ref: ref(5), make }), true); assert.equal(made, 5, 'stops when it came');
made = 0; assert.equal(await tidy({ apple: true, wait, Ref: ref(99), make }), false); assert.equal(made, 16, 'gives up');
assert.equal(await tidy({ apple: true, wait, Ref: ref(9), make: () => { throw new RangeError('no room'); } }), false);
made = 0; const a = tidy({ apple: true, wait, Ref: ref(2), make }), b = tidy({ apple: true, wait, Ref: ref(2), make }); assert.equal(a, b, 'one at a time'); await a; assert.equal(made, 2);
assert.deepEqual([tidied.asked, tidied.came], [5, 3]); console.log('tidy ok');
