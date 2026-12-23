// The lived-in layer: what the family, a hundred empty years and other people's children left behind. Same format as the other files here.
// Every type and id starts with lv_. Models: render/world/props/lived_*.js. Words: `lived` in shared/text/world.js.
import { SIZES } from './sizes.js';
import { ANCHORS } from '../anchors.js';
const GAPS = Object.values(ANCHORS).filter(a => a.small);
Object.assign(SIZES, {
  // Odette
  lv_harp: [1.3, 2.3, 0.55, 'see'], lv_frontrow: [2.3, 0.95, 0.5, 'low see'], lv_gownrail: [2.0, 1.95, 0.55, 'see'], lv_hatboxes: [0.6, 1.3, 0.5, 'see'], lv_scarf: [1, 0.02, 1, 'ghost'], lv_knitting: [0.5, 0.35, 0.5, 'ghost'], lv_june: [0.6, 0.35, 0.6, 'ghost'],
  // Pip
  lv_sun: [1.9, 1.9, 0.3, 'ghost'], lv_winch: [0.6, 1.0, 0.36, 'see'], lv_class: [1.7, 0.95, 1.5, 'ghost'], lv_slate: [0.6, 1.15, 0.4, 'see'], lv_bottles: [2.4, 0.3, 0.3, 'ghost'], lv_bathchair: [0.62, 1.15, 0.95, 'see'], lv_wilf: [1.5, 0.12, 1.5, 'ghost'],
  // halls
  lv_abacus: [1.5, 2.0, 0.28, 'see'], lv_shoesout: [0.8, 0.2, 0.3, 'ghost'], lv_cal: [0.8, 0.25, 0.5, 'ghost'], lv_sampler: [0.4, 0.1, 0.3, 'ghost'], lv_nighties: [0.6, 0.55, 0.45, 'low see'], lv_tourtrunks: [1.0, 1.5, 0.6, 'see'],
  // workshop
  lv_orrery: [1.6, 2.1, 1.6, 'see'], lv_handbench: [2.1, 0.82, 0.75, 'low see'], lv_clockwall: [2.6, 2.15, 0.2, 'ghost'], lv_drawings: [1.7, 1.75, 0.08, 'ghost'],
  // kitchen and cellar
  lv_bowls: [0.9, 2.2, 0.36, 'see'], lv_dev: [0.42, 0.72, 0.42, 'low see'], lv_recipes: [0.8, 0.95, 0.05, 'ghost'], lv_potato: [0.3, 0.12, 0.3, 'ghost'], lv_lost: [2.0, 1.7, 0.75, 'see'], lv_tom: [0.24, 0.3, 0.2, 'ghost'], lv_mangle: [0.9, 1.3, 0.6, 'see'],
  // the other rooms
  lv_alan: [1.6, 1.25, 1.6], lv_easel: [1.1, 2.05, 0.8, 'see'], lv_scraped: [0.8, 0.85, 0.32, 'low see'], lv_honeymoon: [0.75, 0.6, 0.36, 'low see'], lv_rosa: [0.6, 0.12, 0.4, 'ghost'], lv_presents: [1.25, 1.0, 0.8, 'low see'], lv_mina: [0.9, 0.2, 1.8, 'ghost'], lv_boxtv: [0.95, 1.1, 0.55, 'see'], lv_cushions: [1.8, 0.2, 0.55, 'ghost'],
  lv_edith: [0.55, 1.1, 0.45, 'see'], lv_cards: [0.74, 0.66, 0.74, 'low see'], lv_council: [0.7, 1.5, 0.55, 'see'], lv_pizza: [0.5, 0.3, 0.5, 'ghost'], lv_letters: [1.6, 0.02, 1.0, 'ghost'], lv_boots: [1.0, 0.5, 0.36, 'low see'],
  lv_ledge: [0.6, 0.2, 0.32, 'ghost'], lv_bennybed: [1.7, 0.3, 1.0, 'low see'],
  // a gap at floor height that only the smallest of them fits through; same ids as their anchors
  lv_gap: [0.8, 0.8, 0.16, 'ghost'], lv_breadrack: [1.42, 1.0, 0.44, 'see'],
  // places to hide in the great hall; same ids as their anchors
  lv_curtain: [1.5, 3.05, 0.44, 'hide'], lv_slats: [1.4, 2.0, 0.12, 'ghost hide'], lv_gloves: [0.95, 2.2, 0.55, 'hide'],
  // a hundred years of nobody
  lv_peel: [0.9, 1.5, 0.12, 'ghost'], lv_plaster: [1.4, 0.2, 1.2, 'ghost'], lv_drip: [0.36, 0.34, 0.36, 'ghost'], lv_snowin: [1.6, 0.3, 0.9, 'ghost'],
});
export default {
  odette({ put, N, S, W, E }) {
    put('lv_harp', 15.3, 6.3, 14, { id: 'lv_harp' }); put('lv_frontrow', 14.6, 10.3, -3, { id: 'lv_frontrow', col: [[-0.78, 0, 0.44, 0.42], [0, 0, 0.36, 0.38], [0.78, 0, 0.44, 0.42]] });
    put('lv_scarf', 17, 8, 0, { id: 'lv_scarf_room', part: 'room' }); put('lv_knitting', 18.0, 10.95, 200, { id: 'lv_knitting' });
    W('lv_gownrail', 10.25, { id: 'lv_gowns' }); N('lv_hatboxes', 15.0, { id: 'lv_hatboxes' }); put('lv_june', 20.75, 5.3, 60, { id: 'lv_june' });
    W('lv_peel', 14.0, { y: 6.35, w: 1.1, h: 1.7 }); W('wardrobe', 12.45, { id: 'od_hide' }); put('trunk', 12.32, 12.45, 270, { id: 'pw_block_1', flag: 'pw_block_1', w: 1.25, h: 0.85, d: 0.62 }); /* too heavy for anyone but Dex, and in the way of the wardrobe */ put('trunk', 11.75, 14.55, 262, { id: 'pw_block_1b', on: 'pw_block_1', w: 1.25, h: 0.85, d: 0.62 }); /* where Dex shoves it to */ put('lv_plaster', 13.4, 2.9, 30, { id: 'lv_od_plaster' });
  },
  piproom({ put, N, S, W, E }) {
    E('lv_gap', -6.55, { id: 'gap_piproom' });
    put('lv_sun', -14.9, -2.6, 270, { id: 'lv_sun', y: 6.95 }); S('lv_winch', -15.1, { id: 'lv_winch' });
    put('lv_class', -13.2, -1.35, 0, { id: 'lv_class' }); put('lv_slate', -13.2, -0.2, 0, { id: 'lv_slate' }); put('lv_bottles', -20.0, -8.66, 180, { id: 'lv_bottles' });
    put('lv_bathchair', -18.8, 0.95, 24, { id: 'lv_bathchair' }); put('lv_wilf', -15.6, -4.2, 0, { id: 'lv_wilf', start: 5.2, via: [[-17.0, -6.6], [-15.9, -5.95], [-14.4, -5.7], [-13.1, -5.2], [-12.9, -3.9], [-13.9, -3.0], [-14.5, -1.7], [-15.9, -1.0], [-17.8, -1.1], [-19.0, -2.4], [-18.5, -3.8], [-17.0, -4.3], [-16.0, -5.1], [-16.6, -6.0]] });
  },
  westhall({ put, N, S, W, E }) {
    W('lv_gap', -6.55, { id: 'gap_westhall' });
    E('lv_abacus', 1.8, { id: 'lv_abacus' }); put('lv_shoesout', -10.6, 10.55, 270, { id: 'lv_shoes_1', n: 0 }); put('lv_shoesout', -10.6, -1.85, 270, { id: 'lv_shoes_2', n: 1 }); put('roadiebed', -10.62, -2.72, 286, { id: 'wh_roadiebed' }) /* he guards Pip's door */; put('lv_shoesout', -10.6, -5.5, 270, { id: 'lv_shoes_3', n: 2 });
    put('lv_cal', -10.5, 7.2, 262, { id: 'lv_cal' }); put('lv_sampler', -10.62, 2.75, 98, { id: 'lv_sampler', y: 5.5 }); W('lv_nighties', -8.35, { id: 'lv_nighties' });
    W('lv_peel', 13.6, { y: 6.35, w: 1.0, h: 1.9 }); E('lv_peel', -7.0, { y: 6.35, w: 0.8, h: 1.5 }); put('lv_plaster', -9.6, -6.4, 70, { id: 'lv_wh_plaster', w: 1.2, d: 1.0 });
  },
  easthall({ put, N, S, W, E }) {
    put('lv_scarf', 9, 8, 0, { id: 'lv_scarf_hall', part: 'hall' }); S('lv_tourtrunks', 10.3, { id: 'lv_tourtrunks' });
    E('lv_peel', 14.6, { y: 6.35, w: 1.0, h: 1.7 }); put('lv_snowin', 9, 0.6, 180, { id: 'lv_eh_snow' }); put('lv_plaster', 9.5, 5.2, 10, { id: 'lv_eh_plaster' });
  },
  workshop({ put, N, S, W, E }) { // the film is watched from z -3.5 and the way out runs down the middle, so the middle stays clear
    put('lv_orrery', 3.45, -11.0, 200, { id: 'lv_orrery' }); put('lv_handbench', 3.9, -8.6, 90, { id: 'lv_hands' }); W('lv_drawings', -7.3, { id: 'lv_drawings', y: 0.75 }); E('lv_clockwall', -8.3, { id: 'lv_clocks_1', y: 0.95 }); W('lv_clockwall', -2.3, { id: 'lv_clocks_2', y: 1.1, w: 2.3, h: 1.95 });
  },
  kitchen({ put, N, S, W, E }) {
    S('lv_gap', -12.4, { id: 'gap_kitchen' }); W('lv_breadrack', -11.53, { id: 'lv_breadrack' }); /* the space on it is Benny's (anchor ki_loaf) */
    W('lv_ledge', -15.3, { id: 'ki_catledge', y: 1.1 }); put('catcushion', -18.66, -15.3, 270, { id: 'ki_catcushion', y: 1.3 }); // Willow's place, in the warm beside the stove
    S('lv_bowls', -17.6, { id: 'lv_bowls' }); E('lv_dev', -15.2, { id: 'lv_dev' }); S('lv_recipes', -10.7, { id: 'lv_recipes', y: 1.62 }); put('lv_potato', -11.8, -19.6, 180, { id: 'lv_potato', y: 0.92 });
  },
  cellar({ put, N, S, W, E }) {
    N('lv_gap', -9.6, { id: 'gap_cellar' }); W('lv_gap', -5.0, { id: 'gap_pipe', pipe: true });
    S('lv_lost', -12.0, { id: 'lv_lost' }); put('lv_tom', -11.4, 6.55, 12, { id: 'lv_tom' }); S('lv_mangle', -15.55, { id: 'lv_mangle' }); put('lv_drip', -11.2, 2.0, 0, { c: 3.2 });
  },
  library({ put }) { put('lv_gap', 18.0, 0.57, 180, { id: 'gap_library' }); put('lv_alan', 14.6, 12.3, 0, { id: 'lv_alan' }); put('lv_drip', 16.4, 5.4, 0, { c: 4.4 }); put('lv_plaster', 16.2, 5.2, 0, { id: 'lv_li_plaster', c: 4.4 }); },
  gallery({ put, N, S, W, E }) { put('lv_easel', 7.75, -17.9, 215, { id: 'lv_easel' }); E('lv_scraped', -18.6, { id: 'lv_scraped' }); W('lv_honeymoon', -0.75, { id: 'lv_honeymoon' }); W('lv_peel', -16.6, { y: 1.3, w: 0.9, h: 1.8 }); put('lv_plaster', 9.6, -11.6, 40, { id: 'lv_ga_plaster', w: 1.1, d: 0.9 }); },
  ballroom({ put, N, S, W, E }) { S('lv_gap', 15.85, { id: 'gap_ballroom', d: 0.36 }); put('lv_rosa', 17.05, -0.75, 20, { id: 'lv_rosa' }); W('lv_presents', -2.95 - 0.1, { id: 'lv_presents' }); },
  nursery({ put, W, E }) { W('lv_gap', 7.3, { id: 'gap_nursery' }); put('lv_mina', -11.75, 6.5, 0, { id: 'lv_mina' }); },
  den({ put, N, S, W, E }) { S('lv_boxtv', -16.35, { id: 'lv_boxtv' }); put('lv_cushions', -16.35, 11.75, 180, { id: 'lv_cushions' }); },
  parlor({ put, N, S, W, E }) { E('lv_gap', 11.3, { id: 'gap_parlor' }); S('lv_edith', -10.7, { id: 'lv_edith' }); put('lv_cards', -11.3, 6.6, 20, { id: 'lv_cards' }); W('lv_peel', 13.3, { y: 1.35, w: 0.9, h: 1.8 }); },
  dining({ put, N, S, W, E }) { W('lv_council', -5.0, { id: 'lv_council' }); E('lv_peel', 0.2, { y: 1.35, w: 0.9, h: 1.8 }); },
  foyer({ put, S }) {
    put('lv_gap', -4.38, 7.75, 270, { id: 'gap_foyer' });
    S('lv_curtain', -4.2, { id: 'fo_hide_2' }); put('lv_slats', 4.4, 11.75, 90, { id: 'fo_hide_3' }); put('lv_gloves', -4.0, 6.5, 248, { id: 'fo_hide_4' }); // the middle of the floor and the way to each stay clear: she stops at 0, 8
    put('lv_letters', 0.1, 15.3, 0, { id: 'lv_letters' }); put('lv_pizza', -6.55, 12.7, 262, { id: 'lv_pizza' }); },
  glasshouse({ put, N, E }) { E('lv_boots', -28.2, { id: 'lv_boots' }); N('lv_bennybed', -17.35, { id: 'gh_benny' }); }, // somewhere Benny has been
  maze({ put }) { for (const g of GAPS) if (g.hedge) { const a = g.ry * Math.PI / 180; put('lv_gap', g.x + Math.sin(a) * 0.17, g.z + Math.cos(a) * 0.17, g.ry, { id: g.id, hedge: true }); } },
};
