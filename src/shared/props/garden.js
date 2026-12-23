// Glasshouse and hedge maze. Hedges themselves come from mapdata MAZE.hedges (movement reads them there), so they are not listed here.
import { MAZE } from '../mapdata.js';
export default {
  glasshouse({ put, N, S, W, E }) {
    [[-21.5, -23, 270], [-11, -26.5, 90], [-21.5, -31, 270]].forEach(([x, z, ry], i) => put('pane', x, z, ry, { id: 'gh_glass_' + (i + 1), w: 0.8, d: 0.5 }));
    put('flowerbed', -16.2, -27, 0, { id: 'gh_flower' }); put('nightlight', -10.6, -21.4, 0, { id: 'n_glass' }); W('potcupboard', -33, { id: 'gh_hide' });
    N('pottingbench', -11.6, { id: 'gh_notes' }); W('planter', -27, { w: 3.4 }); E('planter', -30.4, { w: 2.6 }); E('fernwall', -23.6); W('fernwall', -20.95, { w: 1.2 }); put('bigpot', -19.6, -24.4, 0); put('bigpot', -13.2, -23.4, 0); put('bigpot', -20.6, -29, 0); put('basinpool', -13.6, -30.6, 0); N('fernwall', -18.4); put('tubes', -13, -20.3, 180, { id: 'gh_tube' }); put('loose', -16.25, -27, 0, { id: 'gh_hangings' }); put('loose', -20.6, -33.8, 180, { id: 'gh_hands' });
  },
  maze({ put }) {
    const c = MAZE.centre, at = (i, j) => MAZE.cell(i, j);
    put('sundial', c.x, c.z, 0, { id: 'mz_sundial' }); put('grave', c.x - 2.6, c.z - 3.2, 180, { id: 'mz_grave_pip' }); put('gardenbench', c.x + 2.6, c.z - 3.2, 180);
    put('mz_pair', c.x + 3.3, c.z + 3.3, 45, { id: 'mz_pair', col: [[0, 0, 1.2, 0.5]] });
    [[2, 9], [10, 10], [2, 2], [10, 2]].forEach(([i, j], k) => { const p = at(i, j); put('pathlantern', p.x + 0.75, p.z + 0.75, 0, { id: 'mz_lamp_' + (k + 1) }); });
    [[4, 11], [8, 1], [0, 4]].forEach(([i, j], k) => { const p = at(i, j); put('hollowhedge', p.x, p.z, 0, { id: 'mz_hide_' + (k + 1), col: false }); });
    // Thorne's guests: hedge people in real hats, each pointing somewhere else. Kept against the hedges, out of the plaza.
    [[6, 10, 0.72, 0, 0, 'bowler', 'lantern', 70], [4, 8, -0.72, 0.1, 270, 'top', 'glove', -60], [9, 7, 0.1, -0.72, 180, 'bonnet', 'lantern', 40], [3, 5, 0, 0.72, 0, 'boater', 'glove', 95], [8, 3, -0.72, 0, 270, 'cap', 'lantern', -35], [11, 4, 0.72, 0, 90, 'bowler', 'glove', 20], [1, 11, 0, -0.72, 180, 'top', 'lantern', -80]].forEach(([i, j, dx, dz, ry, hat, holds, point]) => { const p = at(i, j); put('topiary', p.x + dx, p.z + dz, ry, { kind: 'person', hat, holds, point, w: 0.55, d: 0.55 }); });
    // and three who are still in the hedge: [cell, the way out of the leaves, hat, where the arm lies]
    [[5, 9, 'cap', 86], [8, 8, 'bonnet', -86], [2, 6, 'bowler', 86]].forEach(([i, j, hat, point], k) => { const p = at(i, j), [dx, dz, ry] = [[-1, 0, 270], [1, 0, 90], [0, -1, 180], [0, 1, 0]].find(([x, z]) => !MAZE.isOpen(i, j, i + x, j + z)); put('loose', p.x + dx * 1.14, p.z + dz * 1.14, ry, { id: 'mz_guest_' + (k + 1), hat, point, h: 1.9 }); });
    for (const id of ['mz_hedges', 'mz_topiary', 'mz_haunts', 'mz_giants', 'mz_prints']) put('loose', c.x, c.z, 0, { id }); put('loose', -17.2, -48.4, 180, { id: 'mz_bag' });
  },
};
