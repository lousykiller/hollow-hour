// Library, Gallery, Ballroom, Workshop, Clock Tower
export default {
  library({ put, N, S, W, E }) {
    // the built-in shelves stand 0.35 m off the walls
    for (const [x0, x1, z0, z1] of [[10.2, 20.85, 0.15, 0.52], [7.15, 7.52, 3.2, 15.85], [7.52, 9.9, 15.48, 15.85], [12.1, 15.9, 15.48, 15.85], [18.1, 20.48, 15.48, 15.85], [20.48, 20.85, 0.15, 6.5], [20.48, 20.85, 9.5, 15.85]]) put('_block', (x0 + x1) / 2, (z0 + z1) / 2, 0, { w: x1 - x0, d: z1 - z0, h: 3.7 });
    E('_hearth', 8); for (const [x, z] of [[8.0, 5], [8.0, 12.6], [19.9, 1.1], [16.6, 0.95]]) put('_candelabra', x, z);
    put('nightlight', 8.2, 14.6, 0, { id: 'n_library' }); put('lectern', 12, 8, 270, { id: 'li_riddle' }); put('globe', 14.6, 8, 0, { id: 'li_globe' });
    put('stack', 17.4, 12.6, 0, { id: 'li_stack_1' }); put('stack', 11.6, 12.0, 0, { id: 'li_stack_2' }); put('stack', 17.2, 3.4, 0, { id: 'li_stack_3' });
    put('wingchair', 18.4, 6.75, 215); put('wingchair', 18.4, 9.3, 325); put('sidetable', 17.6, 8, 0, { id: 'li_side' }); put('readtable', 10.6, 5.2, 0, { id: 'li_table' }); put('hallchair', 10.6, 6.15, 0);
    put('catalogue', 7.8, 8.2, 270, { id: 'li_catalogue' }); put('screen', 19.7, 14.9, 45, { id: 'li_hide' });
  },
  gallery({ put, N, S, W, E }) {
    [-2.6, -8.5, -12.5, -19].forEach((z, i) => { put('wallclock', 7.25, z, 270, { id: 'ga_clock_' + (i + 1), y: 1.0 }); put('portrait', 7.2, z, 270, { id: 'ga_painting_' + (i + 1), y: 2.35 }); });
    put('portrait', 10.8, -10.5, 90, { id: 'ga_today', y: 1.1, w: 1.5, h: 1.9 }); E('ropes', -10.5, { d: 0.9, w: 1.8, col: false });
    put('bench', 9, -13.6, 90, { w: 1.5, d: 0.42 }); E('armour', -7.9, { id: 'ga_armour' }); E('armour', -13.2); E('bust', -1.6); W('bust', -6.0); W('bust', -15.0); E('bust', -18.6);
    for (const [z, s] of [[-3, 90], [-8.9, 90], [-12.1, 90], [-14.2, 90], [-17.9, 90]]) put('portrait', 10.8, z, s, { y: 1.9, w: 0.75, h: 1.0 });
  },
  ballroom({ put, N, S, W, E }) {
    for (const [x, z] of [[12.3, -18.9], [12.0, -1.0], [28.3, -13.1]]) put('_candelabra', x, z);
    put('fallenlight', 25.0, -9.2, 20, { id: 'ba_fallen' }); put('bandstand', 26.6, -17.4, 225, { id: 'ba_band' });
    S('caketable', 24.4, { id: 'ba_cake' }); E('coatcheck', -1.1, { id: 'ba_hide' }); put('stand', 20, -18.3, 180, { id: 'ba_tray' });
    for (const x of [14.6, 15.4, 16.2, 19.6, 20.4]) S('ballchair', x); for (const x of [14.9, 15.8]) N('ballchair', x); for (const z of [-8, -9, -12, -13]) W('ballchair', z);
    S('gildedbench', 18.0); N('coatcheck', 23.9, { h: 1.2, see: true }); put('balloons', 22, -3.5, 0, { y: 2.4 }); put('balloons', 13.5, -7, 0, { y: 3.0 });
  },
  workshop({ put, N, S, W, E }) {
    for (const [x, z] of [[-6.4, -13.3], [6.4, -13.3], [-6.4, -0.7]]) put('_candelabra', x, z);
    put('projector', 0, -6.5, 0, { id: 'ws_projector' }); N('filmscreen', 0, { id: 'ws_screen' }); put('nightlight', 6, -1.2, 0, { id: 'n_workshop' });
    E('workbench', -4.6, { id: 'ws_bench' }); W('cylrack', -5, { id: 'ws_blank' }); W('tubehub', -9.6, { id: 'ws_tubes' }); E('jars', -11.8, { id: 'ws_jars' }); N('clockworks', -4.2, { id: 'ws_clockworks', w: 3.3, h: 3.7, d: 0.95 }); N('clockworks', 4.1, { id: 'ws_clockworks_2', w: 3.1, h: 3.4, d: 0.95, mirror: 1 }); S('greatworks', 0, { id: 'ws_great' });
    put('stool', 4.9, -4.6, 90); W('trunk', -2.4); S('desk', -4.2, { id: 'ws_desk' });
  },
  tower({ put }) {
    for (const x of [-10.65, 10.65]) for (const z of [-29.65, -25.4, -12.6, -8.35]) put('_post', x, z, 0, { h: 14 });
    for (const x of [-7.2, 7.2]) for (const z of [-29.65, -8.35]) put('_post', x, z, 0, { h: 14 });
    put('towerlife', 0, -19, 0, { id: 'to_life' }); put('nightlight', 0, -9.2, 0, { id: 'n_tower' }); put('liftcage', -9.7, -21, 270, { id: 'to_lift', col: [[-1.03, 0, 0.05, 2.0], [1.03, 0, 0.05, 2.0], [0, 0.98, 2.0, 0.05]] });
    for (const [k, x, z, ry] of [['moon', -8, -27, 225], ['star', 8, -27, 135], ['bird', 8, -11, 45], ['door', -8, -11, 315]]) put('belltower', x, z, ry, { id: 'to_bell_' + k, sign: k, col: [[-0.78, 0, 0.15, 0.6], [0.78, 0, 0.15, 0.6]] });
    [[-6, -19, 270], [6, -19, 90], [0, -25, 180], [0, -13, 0]].forEach(([x, z, ry], i) => put('lens', x, z, ry, { id: 'to_lens_' + (i + 1), n: i }));
    put('settinghand', 0, -28.6, 180, { id: 'to_minute', col: [[0, 0.35, 0.5, 0.5]] });
    put('regulator', 4.5, -15, 45, { id: 'to_regulator' }); for (const s of [-1, 1]) put('weights', s * 10.0, -28.4, 0, { up: s });
  },
};
