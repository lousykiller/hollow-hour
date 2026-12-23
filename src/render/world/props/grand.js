// The grand wing: east hall, Odette's room, library, gallery, ballroom, and the shared pieces they own.
import shared from './grand_shared.js';
import upstairs from './grand_upstairs.js';
import odette from './grand_odette.js';
import library from './grand_library.js';
import gallery from './grand_gallery.js';
import ballroom from './grand_ballroom.js';
export default { ...shared, ...upstairs, ...odette, ...library, ...gallery, ...ballroom };
