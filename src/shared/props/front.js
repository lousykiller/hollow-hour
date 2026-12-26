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
    put('log', 0, 31, 0, { id: 'yd_tree', w: 7.2 }); put('partysign', 2.95, 28.6, 168, { id: 'yd_sign' }); put('fountain', -8.6, 28, 270); put('mailbox', 7.6, 38, 90); put('sledge', -5.6, 21.6, 30); put('statue', 8.4, 23, 60);
    for (const s of [-1, 1]) { put('topiary', s * 6.2, 21, 0, { kind: 'spiral' }); put('topiary', s * 6.2, 25, s * 38, { kind: 'peacock' }); }
    put('loose', 0, 30, 0, { id: 'yd_prints' }); put('loose', 0, 36, 0, { id: 'yd_gate' }); put('_block', 0, 36, 0, { id: 'yd_gate_shut', w: 11.4, h: 3.4, d: 0.16, see: true, on: 'gate_shut' }); put('loose', 4.2, 17, 0, { id: 'yd_watcher' }); put('loose', -2.3, 43, 0, { id: 'yd_donna' });
    put('loose', 0, 24, 0, { id: 'yd_lanterns' }); put('loose', 0, 26, 0, { id: 'yd_crows' }); put('loose', -6, 28, 0, { id: 'yd_singers' }); put('loose', 1.55, 16.4, 0, { id: 'yd_milk' }); put('loose', 1.7, 30, 0, { id: 'yd_tracks' }); put('loose', 0, 17, 0, { id: 'yd_bays' }); put('loose', 0, 16.6, 0, { id: 'yd_doorway' }); put('loose', -1.8, 28, 0, { id: 'yd_again' });
  },
  foyer({ put, N, S, W, E }) {
    // the stairs themselves are solid in shared/world.js
    for (const s of [-1, 1]) { put('_post', s * 4.5, 13.24, 0, { h: 4.55 }); put('_post', s * 4.5, 3.95, 0, { w: 0.34, d: 0.34, h: 1.4 }); put('_candelabra', s * 4.35, 0.55); }
    put('grandclock', 0, 0.48, 180, { id: 'fo_clock', col: [[1.41, 0, 0.78, 0.66], [-1.41, 0, 0.78, 0.66]], see: false, contact: 0 }); put('loose', 0, 8, 0, { id: 'fo_drops' });
    N('console', -3.1, { id: 'fo_console', w: 1.0 }); put('tubes', -2.15, 0.28, 180, { id: 'fo_tubes' });
    N('armour', 5.5, { id: 'fo_armour' });
    S('coatcloset', 5.9, { id: 'fo_hide' }); S('coathooks', -5.75, { id: 'fo_hooks' }); S('luggage', 3.9);
    S('lectern', -2.1, { id: 'fo_guestbook' }); S('phonetable', -3.3, { id: 'fo_telephone' }); S('umbrellas', 1.75); N('phonotable', 2.65);
    put('portrait', -2.8, 0.18, 180, { y: 5.2, w: 1.1, h: 1.55, who: 'judge' }); put('portrait', 2.8, 0.18, 180, { y: 5.2, w: 1.1, h: 1.55, who: 'bride' });
    // along the stairs: guests from the book who never signed out, and a cupboard. `then` = who hangs there after each shift of the room
    put('portrait', -4.415, 11.6, 270, { y: 0.94, w: 0.86, h: 1.12, who: 'edith', plate: 'edith', then: ['gone'] }); put('portrait', -4.415, 10.15, 270, { y: 0.94, w: 0.86, h: 1.12, who: 'sister', plate: 'sister', then: ['sisters', 'empty', 'crowd'] });
    put('portrait', 4.415, 10.15, 90, { y: 0.94, w: 0.86, h: 1.12, who: 'lost', plate: 'lost', then: ['lost', 'empty'] }); put('stairdoor', -4.4, 8.72, 270, { id: 'fo_cupboard' });
    put('bench', 4.12, 8.6, 90); put('lastnight', 4.415, 8.72, 90, { id: 'fo_again', y: 1.1 }); put('sidetable', 4.1, 5.6, 90, { id: 'fo_sidetable' });
    put('wasdoor', 6.822, 7.9, 90, { id: 'fo_wall', y: 5, cold: 1 }); put('wasdoor', -6.822, 7.9, 270, { id: 'fo_wall_w', y: 5 }); // two doors that opened on a gallery that is gone. The Hush leaves by the east one
    S('bench', 0, { y: 5, w: 1.9 }); put('stand', 3.2, 15.4, 0, { y: 5, top: 'fern' }); put('stand', -3.2, 15.4, 0, { y: 5, top: 'globe' });
  },
  parlor({ put, N, S, W, E }) {
    W('_hearth', 10, { id: 'pa_hearth' }); put('_candelabra', -18.4, 4.8); put('tubes', -7.24, 12.6, 90, { id: 'pa_tubes', y: 0.2 }); put('familyportrait', -18.4, 10, 270, { id: 'pa_family', y: 1.98 });
    put('piano', -16.9, 6.5, 270, { id: 'pa_piano' }); put('stool', -15.3, 6.5, 90, { id: 'pa_stool', spin: true });
    put('wingchair', -15.6, 8.75, 205, { worn: true, tint: [0.3, 0.12, 0.07], turns: [0, 0, 31] }); put('wingchair', -15.6, 11.35, 335, { worn: false, tint: [0.1, 0.15, 0.27], turns: [-42, -85, -85], sat: true }); put('teatable', -16.1, 10.05, 0, { id: 'pa_tea' });
    put('sofa', -10.4, 10.6, 324, { id: 'va_sofa' });
    E('cabinet', 9.2, { id: 'pa_music' }); E('gramophone', 6.6, { id: 'pa_gramophone' }); N('console', -9.3, { id: 'pa_curio', w: 1.1 }); S('console', -13.1, { id: 'pa_console', w: 1.1 });
    put('screen', -17.9, 14.9, 315, { id: 'pa_hide' }); E('palm', 5.1);
    E('portrait', 8.2, { y: 1.75, who: 'aunt' }); E('portrait', 10.1, { y: 1.8, who: 'uncle' }); E('portrait', 5.6, { y: 1.7, w: 0.75, h: 0.95, who: 'boy' }); N('portrait', -11.4, { y: 1.65, who: 'empty', then: ['captain', 'captain', 'back'] }); N('portrait', -15.1, { y: 1.7, who: 'captain', then: ['empty'] }); S('portrait', -14.4, { y: 1.65, w: 0.8, h: 1.05, who: 'back' });
  },
  dining({ put, N, S, W, E }) {
    N('_hearth', -11.55, { id: 'di_hearth' });
    put('dintable', -13, -2, 0, { id: 'di_table' });
    put('diningchair', -13, -4.75, 180, { id: 'di_seat_1', arms: true }); put('diningchair', -13, 0.75, 0, { id: 'di_seat_2', arms: true });
    const tuck = { col: [[0, -0.09, 0.42, 0.34]] }; [-4, -3.22, -2, -0.78, 0].forEach((z, i) => { put('diningchair', -14.35, z, 270, i === 2 ? { id: 'di_seat_3' } : tuck); if (i) put('diningchair', -11.65, z, 90, i === 2 ? { id: 'di_seat_4', kid: true } : tuck); }); // twelve chairs, four that matter
    put('diningchair', -7.75, -5.2, 20); // the twelfth is pulled up to the night-light, so nothing stands between the hall door and the kitchen door
    put('mantelclock', -11.55, -7.5, 180, { id: 'di_clock', y: 1.6 }); put('coalbox', -9.6, -7.4, 180, { id: 'di_coal' });
    E('sideboard', -2.7, { id: 'di_sideboard' }); W('cupboard', -2.8, { id: 'di_hide' }); W('console', -7.1, { w: 0.9 }); W('console', 1.3, { h: 0.76 });
    S('chinacab', -17.3); put('nightlight', -8.2, -6.6, 0, { id: 'n_kitchen' });
    put('hatch', -16.9, -7.76, 180, { y: 0.95 }); put('servantbell', -16.0, -7.7, 180, { id: 'di_bell', y: 1.72, w: 0.46, h: 0.6, d: 0.3 }); // the cook answers this one
    put('portrait', -11.55, -7.4, 180, { y: 2.5, w: 1.25, h: 1.55, who: 'uncle' }); E('portrait', -2.7, { y: 1.9, w: 1.3, h: 1.05, who: 'twins' }); W('portrait', 3.3, { y: 1.75, w: 0.75, h: 1, who: 'bride' }); S('portrait', -10.75, { y: 1.8, w: 1.1, h: 1.4, who: 'judge' }); E('portrait', -6.4, { y: 1.8, w: 0.8, h: 1.05, who: 'empty' });
  },
};
