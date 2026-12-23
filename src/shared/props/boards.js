// A gilt board over the doors people have to find, on the side they come from. Derived from the door list, so a moved door keeps its board.
import { DOORS, ROOMS } from '../mapdata.js';
const SIGNED = [['d_parlor', 'foyer'], ['d_dining', 'foyer'], ['d_library', 'foyer'], ['d_westhall', 'foyer'], ['d_easthall', 'foyer'], ['d_kitchen', 'dining'], ['d_serv', 'kitchen'], ['d_cstair', 'kitchen'], ['d_glass', 'kitchen'], ['d_nursery', 'westhall'], ['d_odette', 'easthall']];
const file = {};
for (const [id, from] of SIGNED) {
  const d = DOORS.find(q => q.id === id), to = d.a === from ? d.b : d.a, b = ROOMS[from].b, before = file[from], x = d.axis === 'x', side = x ? Math.sign((b[1] + b[3]) / 2 - d.z) : Math.sign((b[0] + b[2]) / 2 - d.x);
  file[from] = P => { before?.(P); P.put('roomboard', d.x + (x ? 0 : side * 0.28), d.z + (x ? side * 0.28 : 0), x ? (side > 0 ? 180 : 0) : (side > 0 ? 270 : 90), { y: d.y + d.h + 0.22, text: to }); };
}
export default file;
