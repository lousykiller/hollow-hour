// Childhood: the West Hall, the Nursery, Pip's Room and the Den, plus the furniture types they share with the rest of the house.
import shared from './childhood_shared.js';
import hall from './childhood_hall.js';
import nursery from './childhood_nursery.js';
import dollhouse from './childhood_dollhouse.js';
import pip from './childhood_pip.js';
import den from './childhood_den.js';
export default { ...shared, ...hall, ...nursery, ...dollhouse, ...pip, ...den };
