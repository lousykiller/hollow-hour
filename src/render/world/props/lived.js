// The lived-in layer: every type starts with lv_. Where things stand: shared/props/lived.js.
import odette from './lived_odette.js';
import pip from './lived_pip.js';
import halls from './lived_halls.js';
import years from './lived_years.js';
export default { ...odette, ...pip, ...halls, ...years };
