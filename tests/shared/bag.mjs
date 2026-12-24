// node tests/shared/bag.mjs : the bar above the stick shows what helps now, and nothing that has done its work.
import assert from 'node:assert/strict'; import { useful } from '../../src/shared/bag.js'; import { ITEMS } from '../../src/shared/text/puzzles.js';
const at = (act, satchel, more = {}) => useful({ act, satchel, doors: { d_library: { locked: 'library_key' }, d_piproom: { locked: 0 } }, ...more });
assert.deepEqual(at(1, ['tuning_key', 'card_pip', 'cyl_1']), ['tuning_key', 'card_pip']); assert.deepEqual(at(3, ['kitchen_key', 'nursery_key', 'cyl_1', 'cyl_2', 'doll_pip', 'library_key']), ['doll_pip', 'library_key']);
assert.deepEqual(at(7, ['kitchen_key', 'nursery_key', 'cyl_1', 'cyl_2'], { doors: {} }), [], 'nothing left over in the tower'); assert.deepEqual(at(6, ['cyl_1', 'cyl_blank', 'duck']), ['cyl_1', 'cyl_blank']);
assert.deepEqual(at(2, ['truth_suet']), ['truth_suet']); assert.deepEqual(at(2, ['truth_suet'], { chase: { id: 'c2' } }), []); assert.deepEqual(at(5, ['something_new']), ['something_new']);
for (const id of Object.keys(ITEMS)) if (!['floor_plan', 'chalk_yellow'].includes(id)) assert([1, 2, 3, 4, 5, 6].some(a => useful({ act: a, satchel: [id], doors: { d: { locked: id } } }).length), id + ' is never shown');
console.log('bag ok');
