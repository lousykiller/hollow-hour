// The Drive, Foyer, Parlor, Dining Room
export default {
  yard({ put }) {
    put('_block', 3.6, 41.6, 0, { id: 'yd_van', w: 4.7, h: 2.5, d: 2.0 });
    for (const s of [-1, 1]) {
      put('_post', s * 6.2, 36, 0, { w: 1.1, d: 1.1 }); put('_block', s * 10.4, 36, 0, { w: 7.2, h: 2.4, d: 0.15, see: true });      // piers, railings
      put('_block', s * 5.2, 33.2, 0, { w: 1.1, h: 2.6, d: 5.4, see: true, col: [[s * 0.3, 1.35, 0.5, 2.7], [-s * 0.22, -1.35, 0.5, 2.7]] }); // open gate leaves
      put('_block', s * 13.9, 31, 0, { w: 0.3, h: 2, d: 25 }); put('_post', s * 3.8, s < 0 ? 27 : 31, 0, { w: 0.2, d: 0.2, h: 3 });
      put('_post', s * 3.6, 18.66, 0, { w: 0.5, d: 0.5 }); put('_block', s * 9.4, 16.3, 0, { w: 10.4, h: 6, d: 0.7 });
    }
    for (const [x, z] of [[-10.5, 24], [11, 27], [-12, 33], [12.5, 39], [-9, 42]]) put('_post', x, z, 0, { w: 0.6, d: 0.6, h: 5 });
    put('log', 0, 31, 0, { id: 'yd_tree', w: 7.2 }); put('fountain', -8.6, 28, 270); put('mailbox', 7.6, 38, 90); put('sledge', -5.6, 21.6, 30); put('statue', 8.4, 23, 60);
    for (const s of [-1, 1]) { put('topiary', s * 6.2, 21, 0, { kind: 'spiral' }); put('topiary', s * 6.2, 25, s * 38, { kind: 'hound', toy: s > 0 }); }
    put('loose', 0, 30, 0, { id: 'yd_prints' }); put('loose', 0, 36, 0, { id: 'yd_gate' }); put('_block', 0, 36, 0, { id: 'yd_gate_shut', w: 11.4, h: 3.4, d: 0.16, see: true, on: 'gate_shut' }); put('loose', 4.2, 17, 0, { id: 'yd_watcher' }); put('loose', -2.3, 43, 0, { id: 'yd_donna' });
  },
  foyer({ put, N, S, W, E }) {
    // the stairs themselves are solid in shared/world.js
    for (const s of [-1, 1]) { put('_post', s * 4.5, 13.24, 0, { h: 4.55 }); put('_post', s * 4.5, 3.95, 0, { w: 0.34, d: 0.34, h: 1.4 }); put('_candelabra', s * 4.35, 0.55); }
    put('grandclock', 0, 0.48, 180, { id: 'fo_clock', col: [[1.41, 0, 0.78, 0.66], [-1.41, 0, 0.78, 0.66]], see: false, contact: 0 });
    N('console', -3.1, { id: 'fo_console', w: 1.0 }); put('tubes', -2.15, 0.28, 180, { id: 'fo_tubes' });
    N('armour', 5.5, { id: 'fo_armour' });
    S('coatcloset', 5.9, { id: 'fo_hide' }); S('luggage', 3.9); put('nightlight', 2.6, 14.6, 0, { id: 'n_foyer' });
    S('lectern', -2.1, { id: 'fo_guestbook' }); S('phonetable', -3.3, { id: 'fo_telephone' }); S('umbrellas', 1.75); S('hallchair', -4.25); N('phonotable', 2.65); put('giantduck', 2.6, 9, 200, { id: 'fo_duck' });
    put('portrait', -2.8, 0.18, 180, { y: 5.2, w: 1.1, h: 1.55, who: 'judge' }); put('portrait', 2.8, 0.18, 180, { y: 5.2, w: 1.1, h: 1.55, who: 'bride' });
    put('bench', 4.12, 8.6, 90); put('sidetable', 4.1, 5.6, 90, { id: 'fo_sidetable' }); put('palm', 4.1, 11.6, 0);
    S('bench', 0, { y: 5, w: 1.9 }); put('stand', 3.2, 15.4, 0, { y: 5, top: 'fern' }); put('stand', -3.2, 15.4, 0, { y: 5, top: 'globe' });
  },
  parlor({ put, N, S, W, E }) {
    W('_hearth', 10); put('_candelabra', -18.4, 4.8); put('familyportrait', -18.4, 10, 270, { id: 'pa_family', y: 1.98 });
    put('piano', -16.9, 6.5, 270, { id: 'pa_piano' }); put('stool', -15.3, 6.5, 90, { id: 'pa_stool', spin: true }); put('armour', -18.2, 7.4, 270, { id: 'ar_2' });
    put('wingchair', -15.6, 8.75, 205, { worn: true, tint: [0.3, 0.12, 0.07] }); put('wingchair', -15.6, 11.35, 335, { worn: false, tint: [0.1, 0.15, 0.27] }); put('teatable', -16.1, 10.05, 0, { id: 'pa_tea' });
    put('sofa', -10.4, 10.6, 324, { id: 'va_sofa' });
    E('cabinet', 9.2, { id: 'pa_music' }); E('gramophone', 6.6, { id: 'pa_gramophone' }); N('console', -9.3, { id: 'pa_curio', w: 1.1 }); S('console', -13.1, { id: 'pa_console', w: 1.1 });
    put('screen', -17.9, 14.9, 315, { id: 'pa_hide' }); E('palm', 5.1); put('floorlamp', -14, 13.2, 0, { h: 1.3, id: 'pa_lamp' }); put('stand', -17.4, 4.9, 0, { id: 'pa_stand', h: 0.9 });
    E('portrait', 8.2, { y: 1.75, who: 'aunt' }); E('portrait', 10.1, { y: 1.8, who: 'uncle' }); E('portrait', 5.6, { y: 1.7, w: 0.75, h: 0.95, who: 'boy' }); N('portrait', -11.4, { y: 1.65, who: 'empty' }); N('portrait', -15.1, { y: 1.7, who: 'captain' }); S('portrait', -14.4, { y: 1.65, w: 0.8, h: 1.05, who: 'back' });
  },
  dining({ put, N, S, W, E }) {
    N('_hearth', -11.55, { id: 'di_hearth' });
    put('dintable', -13, -2, 0, { id: 'di_table' });
    put('diningchair', -13, -4.75, 180, { id: 'di_seat_1' }); put('diningchair', -13, 0.75, 0, { id: 'di_seat_2' });
    [-3.4, -2, -0.6].forEach((z, i) => { put('diningchair', -14.35, z, 270, i === 1 ? { id: 'di_seat_3' } : {}); put('diningchair', -11.65, z, 90, i === 1 ? { id: 'di_seat_4' } : {}); });
    E('sideboard', -2.7, { id: 'di_sideboard' }); W('cupboard', -2.8, { id: 'di_hide' }); W('console', -7.1, { w: 0.9 }); W('console', 1.3, { h: 0.76 });
    S('chinacab', -17.3); for (const x of [-16, -9.9]) S('diningchair', x); put('nightlight', -8.2, -6.6, 0, { id: 'n_kitchen' });
    put('bowl', -9.0, 3.3, 0, { id: 'di_bowl' }); put('hatch', -16.9, -7.78, 180);
  },
};
