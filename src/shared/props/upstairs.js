// West Hall, Nursery, Pip's Room, East Hall, Odette's Room (all at y 5), and the Den above the nursery (y 10)
export default {
  westhall({ put, N, S, W, E }) {
    W('wardrobe', 15.1, { id: 'wh_hide', w: 1.2 }); E('closet', -1.5, { id: 'wh_toilet' }); put('nightlight', -7.5, 11.5, 90, { id: 'n_west' });
    E('console', 6.6, { w: 1.0, d: 0.36 }); W('bench', 3, { w: 1.3, d: 0.42 }); E('sidetable', -4, { id: 'wh_table' }); W('pram', -7.6);
    for (const z of [12.4, 6.4, 5.2, 1.2, -0.2, -1.6]) put('kidportrait', -10.8, z, 270, { y: 6.3 }); for (const z of [9.2, 4.0, 2.6, 1.2, -5.4, -6.8]) put('kidportrait', -7.2, z, 90, { y: 6.3 });
  },
  nursery({ put, N, S, W, E }) {
    put('dollhouse', -17, 9, 0, { id: 'nu_dollhouse' }); put('chest', -16, 6, 0, { id: 'va_chest' }); W('wardrobe', 6, { id: 'nu_hide' }); W('crib', 12.2, { id: 'nu_crib' });
    W('sidetable', 10.85, { id: 'nu_night' }); W('toyshelf', 4.0, { w: 1.1, h: 0.9 }); W('windtoy', 13.85, { id: 'nu_key_2' }); E('windtoy', 12.5, { id: 'nu_key_1' }); N('windtoy', -14.5, { id: 'nu_key_3' });
    S('console', -17.2, { id: 'nu_musicbox', w: 1.0, d: 0.5 }); put('rocker', -19.2, 3.9, 200, { id: 'nu_rocker' }); put('rockinghorse', -19.6, 13.2, 30, { id: 'nu_horse' });
    N('desk', -12.7, { id: 'nu_desk', w: 1.1, d: 0.5 }); N('toyshelf', -20.9); S('toyshelf', -12.3, { w: 1.1, h: 1.0 }); put('_candelabra', -22.5, 2.6);
  },
  piproom({ put, N, S, W, E }) {
    put('fort', -21.25, -6.4, 270, { id: 'pr_fort', col: [[0, 1.1, 2.4, 0.15], [-1.2, 0, 0.15, 2.2], [1.2, 0, 0.15, 2.2]] }); W('wardrobe', -3.4, { id: 'pr_wardrobe' });
    put('bed', -12.25, -0.35, 90, { id: 'pr_hide' }); E('sidetable', 0.75, { id: 'pr_bedside' }); S('desk', -20.2, { id: 'pr_desk' });
    put('chalkwall', -13.4, -8.8, 180, { id: 'pr_chalk' }); N('toyshelf', -19.2, { w: 0.9, h: 0.8, id: 'pr_shelf' }); S('chest', -13.6, { w: 1.0 }); put('_candelabra', -21.8, 1.5); N('sidetable', -11.6, { id: 'pr_corner' });
  },
  easthall({ put, N, S, W, E }) {
    // the line of sheeted shapes: like = what stands under the cloth
    W('sheeted', 2.6, { like: 'tall' }); W('sheeted', 5.4, { h: 1.3, like: 'child' }); W('sheeted', 8.6, { like: 'reach' }); W('sheeted', 11.2, { h: 1.9, like: 'bow' }); E('sheeted', 2.2, { h: 1.25, like: 'chair' }); E('console', 5.2, { d: 0.36 });
    put('portrait', 10.8, 13, 90, { id: 'eh_portrait', y: 6.2 }); put('footprints', 9, 11, 0, { id: 'eh_steps' });
    for (const [z, w, h, year, o] of [[12.15, 0.42, 0.56, 1], [10.75, 0.55, 0.7, 0], [6.55, 0.55, 0.72, 2, { peek: 1 }], [3.6, 0.6, 0.8, 3], [1.6, 0.45, 0.55, 4]]) put('turnedpic', 10.8, z, 90, { y: 6.35, w, h, year, ...o });
    for (const [z, w, h, year] of [[13.1, 0.55, 0.75, 5], [9.95, 0.5, 0.62, 6], [7.0, 0.62, 0.82, 7], [4.05, 0.44, 0.58, 8]]) put('turnedpic', 7.2, z, 270, { y: 6.4, w, h, year }); put('turnedpic', 10.62, 9.75, 78, { y: 5.02, w: 0.6, h: 0.8, year: 9, lean: 1 });
    put('cobweb', 7.95, 0.95, 180, { y: 8.0, w: 1.6, d: 1.6, h: 1.4 }); put('cobweb', 10.05, 0.95, 90, { y: 8.2, w: 1.6, d: 1.6, h: 1.2 }); put('cobweb', 10.15, 15.15, 0, { y: 8.1, w: 1.4, d: 1.4, h: 1.3 }); put('cobweb', 7.6, 4.0, 270, { y: 5.1, w: 2.0, h: 1.3, d: 0.5, sheet: 1 });
  },
  odette({ put, N, S, W, E }) {
    E('_hearth', 8); put('_candelabra', 22.5, 1.0); put('pearlrug', 17, 8, 0, { id: 'od_rug' });
    N('canopybed', 20.7, { id: 'od_bed' }); N('sidetable', 19.25, { id: 'od_bedside' }); N('trimirror', 13.3, { id: 'od_mirror' }); N('frozencurtain', 17, { id: 'od_window' });
    S('vanity', 17, { id: 'od_vanity' }); put('stool', 17, 14.6, 0); S('sidetable', 12.0, { id: 'od_tray' }); S('honeytray', 12.0, { id: 'od_honeytray', y: 5.685, d: 0.36 }); put('dressform', 21.7, 14.6, 45, { id: 'od_gown' }); put('chaise', 18.8, 9.6, 60);
    W('desk', 3.6, { id: 'od_desk' }); W('letterheap', 3.6, { id: 'od_letters', y: 5.8, d: 0.5 }); W('trunk', 12.2); put('birdcage', 21.9, 11.2, 0, { y: 7.2, id: 'od_cage' });
    S('bouquets', 15.3, { id: 'od_flowers_1' }); S('bouquets', 18.75, { id: 'od_flowers_2' }); W('bouquets', 5.0, { h: 0.5 }); put('poster', 11.2, 5.9, 270, { id: 'od_poster', y: 6.0 }); put('cobweb', 11.85, 15.15, 270, { y: 8.2, w: 1.4, d: 1.4, h: 1.2 });
  },
  den({ put, N, S, W, E }) {
    put('dumbwaiter', -13.32, 5, 90, { id: 'de_dumb', y: 10.35 }); put('nest', -19.35, 6.6, 270, { id: 'de_bed' }); put('tallywall', -16.5, 4.18, 180, { id: 'de_wall', y: 10.5 });
    put('milkcrate', -15, 13.45, 0, { id: 'de_radio' }); put('milkcrate', -14.4, 13.4, 20); put('milkcrate', -19.6, 8.3, 10, { id: 'de_crate' }); W('bowlstack', 11.3, { id: 'de_bowls' });
    put('bike', -13.7, 8.6, 90, { id: 'de_bike' }); put('comics', -17.4, 8.4, 25, { id: 'de_comics' }); put('drawnmap', -17.9, 13.8, 0, { id: 'de_map', y: 10.7 }); put('backpack', -18.7, 5.0, 200, { id: 'de_pack' }); put('stringlights', -17, 9, 0, { id: 'de_lights', y: 12.3 });
    E('trunk', 11.6, { id: 'de_trunk', w: 1.0 });
  },
};
