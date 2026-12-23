// Kitchen, servant stair, cellar stair, cellar, and the things other rooms borrow. Models live in below_*.js; ids beat types.
import kitchen from './below_kitchen.js';
import supper from './below_supper.js';
import shared from './below_shared.js';
import cellar from './below_cellar.js';
import stairs from './below_stairs.js';
export default { ...kitchen, ...supper, ...shared, ...cellar, ...stairs };
