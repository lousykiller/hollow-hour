// The lived-in layer: what the family, a hundred empty years and other people's children left behind. Same format as the other files here.
// Every type and id starts with lv_. Models: render/world/props/lived_*.js. Words: `lived` in shared/text/world.js.
import { SIZES } from './sizes.js';
Object.assign(SIZES, {
  // Odette
  lv_harp: [1.05, 1.85, 0.5, 'see'], lv_frontrow: [2.3, 0.95, 0.5, 'low see'], lv_gownrail: [2.0, 1.95, 0.55, 'see'], lv_hatboxes: [0.6, 1.3, 0.5, 'see'], lv_scarf: [1, 0.02, 1, 'ghost'], lv_knitting: [0.5, 0.35, 0.5, 'ghost'], lv_june: [0.6, 0.35, 0.6, 'ghost'],
  // Pip
  lv_sun: [1.9, 1.9, 0.3, 'ghost'], lv_winch: [0.6, 1.0, 0.36, 'see'], lv_class: [1.7, 0.95, 1.5, 'ghost'], lv_slate: [0.6, 1.15, 0.4, 'see'], lv_bottles: [2.4, 0.3, 0.3, 'ghost'], lv_bathchair: [0.62, 1.15, 0.95, 'see'], lv_wilf: [1.5, 0.12, 1.5, 'ghost'],
  // halls
  lv_abacus: [1.5, 2.0, 0.28, 'see'], lv_shoesout: [0.8, 0.2, 0.3, 'ghost'], lv_cal: [0.8, 0.25, 0.5, 'ghost'], lv_sampler: [0.4, 0.1, 0.3, 'ghost'], lv_nighties: [0.6, 0.55, 0.45, 'low see'], lv_tourtrunks: [1.0, 1.5, 0.6, 'see'],
  // a hundred years of nobody
  lv_peel: [0.9, 1.5, 0.12, 'ghost'], lv_plaster: [1.4, 0.2, 1.2, 'ghost'], lv_drip: [0.36, 0.34, 0.36, 'ghost'], lv_snowin: [1.6, 0.3, 0.9, 'ghost'],
});
export default {
  odette({ put, N, S, W, E }) {
    put('lv_harp', 15.3, 6.3, 14, { id: 'lv_harp' }); put('lv_frontrow', 14.6, 10.3, -3, { id: 'lv_frontrow', col: [[-0.78, 0, 0.44, 0.42], [0, 0, 0.36, 0.38], [0.78, 0, 0.44, 0.42]] });
    put('lv_scarf', 17, 8, 0, { id: 'lv_scarf_room', part: 'room' }); put('lv_knitting', 18.0, 10.95, 200, { id: 'lv_knitting' });
    W('lv_gownrail', 10.25, { id: 'lv_gowns' }); N('lv_hatboxes', 15.0, { id: 'lv_hatboxes' }); put('lv_june', 20.75, 5.3, 60, { id: 'lv_june' });
    W('lv_peel', 14.0, { y: 6.35, w: 1.1, h: 1.7 }); put('lv_plaster', 13.4, 2.9, 30, { id: 'lv_od_plaster' });
  },
  piproom({ put, N, S, W, E }) {
    put('lv_sun', -14.9, -2.6, 270, { id: 'lv_sun', y: 6.95 }); S('lv_winch', -15.1, { id: 'lv_winch' });
    put('lv_class', -13.2, -1.35, 0, { id: 'lv_class' }); put('lv_slate', -13.2, -0.2, 0, { id: 'lv_slate' }); put('lv_bottles', -17.3, -8.62, 180, { id: 'lv_bottles' });
    put('lv_bathchair', -18.8, 0.95, 24, { id: 'lv_bathchair' }); put('lv_wilf', -12.95, -6.5, 0, { id: 'lv_wilf' });
  },
  westhall({ put, N, S, W, E }) {
    E('lv_abacus', 1.8, { id: 'lv_abacus' }); put('lv_shoesout', -10.6, 10.55, 270, { id: 'lv_shoes_1', n: 0 }); put('lv_shoesout', -10.6, -2.6, 270, { id: 'lv_shoes_2', n: 1 }); put('lv_shoesout', -10.6, -5.5, 270, { id: 'lv_shoes_3', n: 2 });
    put('lv_cal', -10.5, 7.2, 262, { id: 'lv_cal' }); put('lv_sampler', -10.62, 2.75, 262, { id: 'lv_sampler', y: 5.5 }); W('lv_nighties', -8.35, { id: 'lv_nighties' });
    W('lv_peel', 13.6, { y: 6.35, w: 1.0, h: 1.9 }); E('lv_peel', -7.0, { y: 6.35, w: 0.8, h: 1.5 }); put('lv_plaster', -9.6, -6.4, 70, { id: 'lv_wh_plaster', w: 1.2, d: 1.0 });
  },
  easthall({ put, N, S, W, E }) {
    put('lv_scarf', 9, 8, 0, { id: 'lv_scarf_hall', part: 'hall' }); S('lv_tourtrunks', 10.3, { id: 'lv_tourtrunks' });
    W('lv_peel', 7.1, { y: 6.35, w: 0.9, h: 2.0 }); E('lv_peel', 14.6, { y: 6.35, w: 1.0, h: 1.7 }); put('lv_snowin', 9, 0.6, 180, { id: 'lv_eh_snow' }); put('lv_plaster', 9.5, 5.2, 10, { id: 'lv_eh_plaster' });
  },
};
