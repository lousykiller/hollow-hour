// Library, Gallery, Ballroom, Workshop, Clock Tower
import { MACHINE } from '../film.js';
export default {
  library({ put, N, S, W, E }) {
    // the built-in shelves stand 0.35 m off the walls
    for (const [x0, x1, z0, z1] of [[10.2, 20.85, 0.15, 0.52], [7.15, 7.52, 3.2, 10.48], [7.15, 13.15, 10.48, 10.85], [13.15, 13.52, 10.85, 15.85], [13.52, 15.9, 15.48, 15.85], [18.1, 20.48, 15.48, 15.85], [20.48, 20.85, 0.15, 6.5], [20.48, 20.85, 9.5, 15.85]]) put('_block', (x0 + x1) / 2, (z0 + z1) / 2, 0, { w: x1 - x0, d: z1 - z0, h: 3.7 });
    E('_hearth', 8); put('mantelclock', 20.5, 8, 90, { id: 'li_clock', y: 1.6 }); for (const [x, z] of [[8.0, 5], [9.1, 9.95], [19.9, 1.1], [16.6, 0.95]]) put('_candelabra', x, z);
    put('nightlight', 12.4, 9.9, 0, { id: 'n_library' }); put('lectern', 12, 8, 0, { id: 'li_riddle' }); put('globe', 14.6, 8, 0, { id: 'li_globe' });
    put('stack', 18.2, 12.6, 0, { id: 'li_stack_2' }); put('stack', 17.2, 3.4, 0, { id: 'li_stack_3' });
    put('wingchair', 18.4, 6.75, 215); put('wingchair', 18.4, 9.3, 325); put('sidetable', 17.6, 8, 0, { id: 'li_side' }); put('readtable', 10.6, 5.2, 0, { id: 'li_table' }); put('loose', 10.6, 5.22, 0, { id: 'li_spell', y: 0.803 }); put('hallchair', 10.6, 6.15, 0);
    put('catalogue', 7.8, 8.2, 270, { id: 'li_catalogue' }); put('screen', 19.7, 14.9, 45, { id: 'li_hide' });
    put('riddleshelf', 11.6, 0.62, 180, { id: 'li_shelf' }); put('ladder', 14.95, 1.84, 180, { id: 'li_ladder' }); put('coatstand', 16.75, 15.35, 0, { id: 'li_coats' });
    for (const [n, x, z, ry] of [[1, 20.36, 3, 90], [2, 20.36, 12, 90], [3, 14, 15.38, 0], [4, 7.64, 10, 270], [5, 14, 0.64, 180]]) put('bookledge', x, z, ry, { id: 'li_ledge_' + n, y: 1.13, spot: 'li_book_' + n }); put('bookledge', 17.6, 8, 0, { id: 'li_ledge_6', y: 0.68, spot: 'li_book_6', bare: 1 });
    put('blankwall', 20.44, 6, 90, { id: 'li_blank' }); put('tubes', 7.62, 6, 270, { id: 'li_tubes' });
    for (const [x, z, n] of [[13.3, 0.85, 9], [7.85, 9.25, 8], [18.85, 12.95, 6], [15.35, 15.2, 8], [20.2, 10.35, 7]]) put('bookpile', x, z, 0, { n }); put('cobweb', 20.0, 15.0, 0, { y: 3.85, w: 1.4, d: 1.4, h: 0.7 }); put('cobweb', 19.95, 0.95, 90, { y: 3.85, w: 1.4, d: 1.4, h: 0.7 });
    // the upper storey: walks in front of the top shelves, 2.1 m clear underneath. They stop short of both doors, the uncle, the windows and the hearth
    const walk = (id, x, z, ry, w, o) => put('bookwalk', x, z, ry, { id: 'li_walk_' + id, y: 2.5, w, contact: 0, ...o });
    walk('n', 16.55, 0.95, 180, 7.9, { ends: 'r', open: { l: 0.9 }, lamps: [2.2, -1.9] }); walk('e', 20.05, 3.92, 90, 5.05, { ends: 'l', reader: 1.25, awake: 1 }); walk('se', 20.05, 12.55, 90, 5.85, { ends: 'r', lamps: [0], step: 0.25 }); walk('w', 7.95, 6.65, 270, 6.7, { ends: 'l', lamps: [-1.6, 1.5], step: 0.27 });
  },
  gallery({ put, N, S, W, E }) {
    [-2.6, -8.5, -12.5, -19].forEach((z, i) => { put('wallclock', 7.25, z, 270, { id: 'ga_clock_' + (i + 1), y: 1.0 }); put('portrait', 7.2, z, 270, { id: 'ga_painting_' + (i + 1), y: 2.35 }); });
    put('portrait', 10.8, -10.5, 90, { id: 'ga_today', y: 1.1, w: 1.5, h: 1.9 }); E('ropes', -10.5, { d: 0.9, w: 1.8, col: false });
    put('bench', 9, -13.6, 90, { w: 1.5, d: 0.42 }); E('armour', -7.9, { id: 'ga_armour' }); E('armour', -13.2); E('bust', -1.5); W('bust', -6.0); W('bust', -15.0); put('kidnote', 10.82, -2.2, 90, { id: 'ga_plates', y: 1.8 });
    // Pip, eight, every few years for a hundred years. n = how far along; the frames get cheaper
    [[10.81, -3.3, 90], [7.19, -4.3, 270], [10.81, -6.75, 90], [7.19, -7.1, 270], [10.81, -9.0, 90], [7.19, -10.5, 270], [10.81, -12.15, 90], [10.81, -14.2, 90], [10.81, -17.75, 90], [10.81, -19.4, 90]].forEach(([x, z, ry], n) => put('birthday', x, z, ry, { id: 'ga_pip_' + (n + 1), y: 1.75, n }));
    put('pipnine', 9, -19.78, 180, { id: 'ga_nine', y: 0.5 });
    put('cobweb', 10.15, -19.15, 90, { y: 3.4, w: 1.4, d: 1.4, h: 1.1 });
  },
  ballroom({ put, N, S, W, E }) {
    for (const [x, z] of [[12.3, -18.9], [12.0, -1.0], [28.3, -13.1]]) put('_candelabra', x, z);
    put('fallenlight', 24.0, -10, 0, { id: 'ba_fallen', col: [[0, 0, 4.4, 2.8], [0, 0, 2.8, 4.4]] }); put('bandstand', 27.5, -15.3, 90, { id: 'ba_band', w: 3.8, d: 2.6 });
    // the coat check by the north windows: four hands that hold shadows (puz.coat.hooks) and one that holds the guest list
    [22.2, 23.2, 24.6, 25.6].forEach((x, i) => put('coathand', x, -19.02, 180, { id: 'ba_hand_' + (i + 1), hook: i })); put('coathand', 23.9, -19.08, 180, { id: 'ba_hand_list', list: 1 });
    S('caketable', 24.4, { id: 'ba_cake' }); E('coatcheck', -1.1, { id: 'ba_hide' }); put('stand', 20, -18.3, 180, { id: 'ba_tray' }); N('lastdoor', 20, { id: 'ba_door' });
    for (const [x, guest] of [[15.1, 0], [16.6, 1], [19.75, 2], [20.5, 3]]) S('ballchair', x, { guest }); for (const x of [15.4, 16.2]) N('ballchair', x); for (const z of [-7.6, -8.5, -12.4, -13.3]) W('ballchair', z); put('ballchair', 21.9, -6.3, 160, { guest: 4 });
    // when the light came down every chair went over but hers
    for (const [x, z, ry, how] of [[23.0, -5.4, 70, 'side'], [19.2, -4.6, 15, 'back'], [26.9, -6.1, 120, 'side'], [21.0, -14.6, 40, 'face']]) put('toppledchair', x, z, ry, { how, contact: 0 });
    for (const [id, x, z, ry] of [['ba_chalk', 17.0, -9.6, 270], ['ba_trail', 22, -8, 0], ['ba_shoe', 15.4, -7.3, 118]]) put('loose', x, z, ry, { id });
    S('gildedbench', 18.0); W('coatrail', -1.9, { w: 1.4 }); E('coatrail', -4.2, { w: 1.8 }); put('balloons', 22, -3.5, 0, { y: 2.4 }); put('balloons', 13.5, -7, 0, { y: 3.0 }); put('balloons', 18.2, -15.8, 0, { y: 2.1 });
    put('partyfloor', 17, -6, 0, { id: 'ba_confetti' }); put('loose', 18.6, -9.6, 0, { id: 'ba_steps' }); put('partyfloor', 22.5, -14.5, 40, { id: 'ba_confetti_2' }); S('garland', 24.4, { y: 3.0, d: 0.5 }); put('cobweb', 28.0, -19.0, 90, { y: 6.6, w: 2, d: 2, h: 1.6 }); put('cobweb', 12.0, -19.0, 180, { y: 6.6, w: 2, d: 2, h: 1.6 });
  },
  workshop({ put, N, S, W, E }) {
    for (const [x, z] of [[-6.4, -13.3], [6.4, -13.3], [-6.4, -0.7]]) put('_candelabra', x, z);
    put('projector', MACHINE.x, MACHINE.z, MACHINE.ry, { id: 'ws_projector' }); N('filmscreen', 0, { id: 'ws_screen' }); put('nightlight', 6, -1.2, 0, { id: 'n_workshop' });
    E('workbench', -4.6, { id: 'ws_bench' }); E('chinafaces', -4.6, { id: 'ws_faces', y: 1.54 }); W('cylrack', -5, { id: 'ws_blank' }); W('tubehub', -9.6, { id: 'ws_tubes' }); E('jars', -11.8, { id: 'ws_jars' }); N('clockworks', -4.2, { id: 'ws_clockworks', w: 3.3, h: 3.7, d: 0.95, hub: 2.05, bare: 1 }); N('clockworks', 4.2, { id: 'ws_clockworks_2', w: 3.3, h: 3.4, d: 0.95, hub: 1.9, mirror: 1 }); put('geartrain', 0, -13.1, 180, { id: 'ws_train', awake: 1 }); S('greatworks', 0, { id: 'ws_great' }); // the train is what you see first
    put('stool', 4.9, -4.6, 90); put('loose', 4.9, -4.6, 60, { id: 'ws_hand', y: 0.55 }); W('trunk', -2.4); S('desk', -4.2, { id: 'ws_desk' });
    // the heart of the house, to the left of the walk so the film and the way out stay clear, and the family he is making, over his bench
    put('heartclock', -4.1, -6.8, 180, { id: 'ws_heart', awake: 1 }); put('floordial', 0, -4.9, 0, { w: 5, id: 'ws_floordial' }); put('puppetrail', 3.75, -5.0, 180, { y: 4.2, w: 2.9 });
    for (const [who, x, z, ry, drop] of [['mama', 2.75, -5, 172, 1.98], ['papa', 3.75, -5, 184, 2.08], ['pip', 4.7, -5, 194, 1.92], ['blanks', -5.95, -5.55, 200, 1.95]]) put('marionette', x, z, ry, { id: 'ws_pup_' + who, who, drop, lit: { mama: 1.4, papa: 1.8 }[who] || 0, top: who === 'blanks' ? 4.5 : 4.2 });
  },
  tower({ put }) {
    for (const x of [-10.65, 10.65]) for (const z of [-29.65, -25.4, -12.6, -8.35]) put('_post', x, z, 0, { h: 14 });
    for (const x of [-7.2, 7.2]) for (const z of [-29.65, -8.35]) put('_post', x, z, 0, { h: 14 });
    put('towerlife', 0, -19, 0, { id: 'to_life', col: [[0, 0, 2.6, 1.5], [0, 0, 1.5, 2.6]] }); /* the Keeper stands here: nobody walks through him */ put('nightlight', 0, -9.2, 0, { id: 'n_tower' }); put('liftcage', -9.7, -21, 270, { id: 'to_lift', col: [[-1.03, 0, 0.05, 2.0], [1.03, 0, 0.05, 2.0], [0, 0.98, 2.0, 0.05]] });
    for (const [k, x, z, ry] of [['moon', -8, -27, 225], ['star', 8, -27, 135], ['bird', 8, -11, 45], ['door', -8, -11, 315]]) put('belltower', x, z, ry, { id: 'to_bell_' + k, sign: k, col: [[-0.78, 0, 0.15, 0.6], [0.78, 0, 0.15, 0.6]] });
    [[-6, -19, 270], [6, -19, 90], [0, -25, 180], [0, -13, 0]].forEach(([x, z, ry], i) => put('lens', x, z, ry, { id: 'to_lens_' + (i + 1), n: i }));
    put('settinghand', 0, -28.6, 180, { id: 'to_minute', col: [[0, 0.35, 0.5, 0.5]] });
    put('regulator', 4.5, -15, 45, { id: 'to_regulator' }); for (const s of [-1, 1]) put('weights', s * 10.0, -28.4, 0, { up: s });
  },
};
