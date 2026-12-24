// The guest room: one good bed for a doctor who never came, and the small beds the Hush carried down from the nursery, one at a time.
// The caught wake here (anchors gu_bed_0 to 3). There is always one bed more made up than there are of you: the smallest, gu_bed_4.
import { ANCHORS } from '../anchors.js';
export default {
  guestroom({ put, N, S, W, E }) {
    const bed = (i, o) => { const a = ANCHORS['gu_bed_' + i]; put('guestcot', a.x, a.z, a.ry, { id: a.id, i, ...o }); };
    for (let i = 0; i < 4; i++) bed(i); bed(4, { w: 0.72, d: 1.25, h: 0.27 });
    put('doctorbed', 8.25, 12.24, 180, { id: 'gu_doctor' }); put('nightlight', 9.4, 13.3, 150, { id: 'n_foyer' }); // in the middle of the floor, where every bed can see it, and so can the hall
    E('bedveil', 13.43, { id: 'gu_veil' }); N('guestchalk', 10.6, { id: 'gu_chalk', y: 0.36 });
    S('washstand', 9.45, { id: 'gu_wash' });
  },
};
