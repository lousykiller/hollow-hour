// West Hall, Nursery, Pip's Room, East Hall, Odette's Room (all at y 5), and the Den above the nursery (y 10)
export default {
  westhall({ put, N, S, W, E }) {
    W('wardrobe', 15.1, { id: 'wh_hide', w: 1.2 }); E('closet', -1.5, { id: 'wh_toilet' }); put('nightlight', -7.5, 11.5, 90, { id: 'n_west' }); // keep the middle of the end wall (z 15.4) flat: Roadie's wolf shadow falls round the window
    put('palm', -7.42, 15.6, 0, { w: 0.44, d: 0.44, h: 1.9 });
    E('console', 6.35, { w: 1.0, d: 0.36 }); E('wigform', 7.05, { id: 'wh_wig' }); put('wasdoor', -7.215, 7.9, 90, { id: 'wh_wall' }); put('tubes', -10.75, 6, 270, { id: 'wh_tubes', y: 5.62 }); W('bench', 3, { w: 1.3, d: 0.42 }); E('sidetable', -4, { id: 'wh_table' }); W('pram', -7.4, { id: 'wh_pram' });
    put('wallclock', -7.24, 5.1, 90, { id: 'wh_clock', y: 5.75 }); // hung low enough for a child to wind
    put('loose', -10.62, 3.3, 270, { id: 'wh_doll', y: 5.5 }); E('bracket', -7.8, { id: 'wh_bracket', y: 6.0 });
    for (const [z, kid] of [[12.9, 0], [11.9, 3], [5.0, 1], [4.1, 4], [1.2, 2], [0.2, 5], [-0.8, 0]]) put('kidportrait', -10.8, z, 270, { y: 6.3, kid }); for (const z of [3.05, 2.15, -1.8]) put('paleframe', -10.84, z, 270, { y: 6.3 });
    put('falltub', -9.35, 5.0, 0, { id: 'wh_tub' }); put('rubble', -10.45, 4.75, 270); // the bath from the floor above, half way through the ceiling
    put('kidportrait', -7.2, 4, 90, { id: 'wh_portrait', y: 6.3, kid: 6 }); for (const [z, kid] of [[10.4, 4], [8.9, 1], [3, 5], [0.6, 2], [-5.2, 3], [-6.3, 0]]) put('kidportrait', -7.2, z, 90, { y: 6.3, kid }); for (const z of [9.65, -0.3]) put('paleframe', -7.16, z, 90, { y: 6.3 });
  },
  nursery({ put, N, S, W, E }) {
    put('dollhouse', -17, 9, 0, { id: 'nu_dollhouse' }); put('chest', -16, 6, 0, { id: 'va_chest' }); W('wardrobe', 6, { id: 'nu_hide' }); W('crib', 12.2, { id: 'nu_crib' });
    W('sidetable', 10.85, { id: 'nu_night' }); W('toyshelf', 4.0, { w: 1.1, h: 0.9 }); W('windtoy', 13.85, { id: 'nu_key_2' }); E('windtoy', 12.5, { id: 'nu_key_1' }); N('windtoy', -14.5, { id: 'nu_key_3' });
    S('musicbox', -17.2, { id: 'nu_musicbox' }); put('rocker', -19.2, 3.9, 311, { id: 'nu_rocker' }); put('rockinghorse', -14.7, 14.1, 28, { id: 'nu_horse' });
    N('desk', -12.7, { id: 'nu_desk', w: 1.1, d: 0.5 }); N('toyshelf', -20.9); S('toyshelf', -12.3, { w: 1.1, h: 1.0 }); put('_candelabra', -11.5, 14.2);
    put('wallclock', -11.24, 7.2, 90, { id: 'nu_clock', y: 5.75 }); N('eyejar', -15.55, { id: 'nu_eyes' }); put('groove', -18.05, 2.95, 311, { id: 'nu_groove', d: 2.3 }); put('teaparty', -22.05, 15.0, 0, { id: 'nu_tea' }); put('crack', -22.84, 2.7, 270, { id: 'nu_crack', y: 6.13 }); put('floorblocks', -14.2, 7.3, 0, { id: 'nu_blocks' });
    [-19.4, -17.6, -15.8, -14, -12.4].forEach((x, i) => put('littlebed', x, 11.7, 0, { id: 'nu_bed_' + (i + 1), i })); // the inspection row: she walks along z 10.45, keep z 9.8 to 11 clear
    put('loose', -20.86, 2.36, 180, { id: 'nu_puppet', y: 6.402 }); put('chart', -11.17, 5.6, 90, { id: 'nu_chart', y: 6.35 }); put('skyladder', -20.6, 12.7, 90, { id: 'nu_ladder', y: 7.83 }); // out of the balloon painted on the ceiling
  },
  piproom({ put, N, S, W, E }) {
    // the fort stands in the moonlight by the big window, half open toward the hall door; the walk from door to bed (z -5 to -3.4) stays clear
    put('fort', -17.0, -6.85, 235, { id: 'pr_fort', w: 3.8, h: 3.4, d: 3.5, col: [[0, 1.6, 2.6, 0.15], [-1.55, 0.3, 0.15, 2.6], [1.55, 0.3, 0.15, 2.6]], mop: [-20.72, 7.55, -1.6], lines: [[[-20.72, 7.55, -1.6], 0.22], [[-11.2, 8.0, -7.6], 0.3]] });
    put('bigblocks', -15.35, -2.7, 270, { id: 'pr_blocks', s: 0.34 }); W('wardrobe', -3.4, { id: 'pr_wardrobe' });
    put('bed', -21.75, -0.95, 270, { id: 'pr_hide' }); W('sidetable', 0.05, { id: 'pr_bedside' }); S('desk', -20.2, { id: 'pr_desk' }); put('calendar', -20.2, 1.82, 0, { id: 'pr_calendar', y: 6.15 });
    put('chalkwall', -13.4, -8.8, 180, { id: 'pr_chalk' }); N('toyshelf', -21.7, { w: 0.9, h: 0.8, id: 'pr_shelf' }); S('chest', -13.6, { w: 1.0, id: 'pr_toybox' }); put('_candelabra', -11.5, 1.45); N('sidetable', -11.6, { id: 'pr_corner' });
    put('starsong', -19.6, -2.9, 0, { id: 'pr_song', y: 9.37 }); put('boats', -21.3, -6.6, 90, { id: 'pr_boats' }); put('chalkbox', -14.5, -7.5, 0, { id: 'pr_chalks' }); put('petbeds', -11.65, -0.6, 90, { id: 'pr_pets' });
  },
  easthall({ put, N, S, W, E }) {
    // the ones who could not get a place, like = what stands under the cloth; and the audience, still facing the singer's door
    W('sheeted', 5.6, { id: 'easthall_sheeted_2', h: 1.3, like: 'child' }); W('sheeted', 8.6, { id: 'easthall_sheeted_3', like: 'reach' }); W('sheeted', 11.2, { id: 'easthall_sheeted_4', h: 1.9, like: 'bow' });
    put('crowd', 9, 1.45, 180, { id: 'eh_crowd' }); put('sheetarch', 9, 3.15, 180, { id: 'eh_arch' }); put('slungsheet', 9, 11.2, 180, { id: 'eh_slung', y: 8.1 }); E('console', 5.2, { d: 0.36 });
    put('portrait', 10.8, 13, 90, { id: 'eh_portrait', y: 6.2 }); put('footprints', 9, 11, 0, { id: 'eh_steps' });
    put('wasdoor', 7.215, 7.9, 270, { id: 'eh_wall', cold: 1 }); // the other side of fo_wall
    for (const [z, w, h, year, o] of [[12.15, 0.42, 0.56, 1], [10.75, 0.55, 0.7, 0], [6.55, 0.55, 0.72, 2, { peek: 1 }], [4.3, 0.6, 0.8, 3]]) put('turnedpic', 10.8, z, 90, { y: 6.35, w, h, year, ...o });
    for (const [z, w, h, year] of [[13.1, 0.55, 0.75, 5], [9.95, 0.5, 0.62, 6], [7.0, 0.62, 0.82, 7], [4.2, 0.44, 0.58, 8]]) put('turnedpic', 7.2, z, 270, { y: 6.4, w, h, year }); put('turnedpic', 10.62, 9.75, 78, { y: 5.02, w: 0.6, h: 0.8, year: 9, lean: 1 });
    put('cobweb', 7.95, 0.95, 180, { y: 8.0, w: 1.6, d: 1.6, h: 1.4 }); put('cobweb', 10.05, 0.95, 90, { y: 8.2, w: 1.6, d: 1.6, h: 1.2 }); put('cobweb', 10.15, 15.15, 0, { y: 8.1, w: 1.4, d: 1.4, h: 1.3 }); put('cobweb', 7.6, 4.0, 270, { y: 5.1, w: 2.0, h: 1.3, d: 0.5, sheet: 1 });
  },
  odette({ put, N, S, W, E }) {
    E('_hearth', 8); put('mantelclock', 22.5, 8, 90, { id: 'od_clock', y: 6.6 }); put('_candelabra', 22.5, 1.0); put('pearlrug', 17, 8, 0, { id: 'od_rug' });
    N('canopybed', 20.7, { id: 'od_bed' }); N('sidetable', 19.25, { id: 'od_bedside' }); N('trimirror', 13.3, { id: 'od_mirror' }); N('frozencurtain', 17, { id: 'od_window' });
    S('vanity', 17, { id: 'od_vanity' }); put('stool', 17, 14.6, 0); S('sidetable', 12.0, { id: 'od_tray' }); S('honeytray', 12.0, { id: 'od_honeytray', y: 5.685, d: 0.36 }); put('dressform', 21.7, 14.6, 45, { id: 'od_gown' }); put('chaise', 18.8, 9.6, 60); put('redscreen', 18.5, 6.0, 105, { id: 'od_screen', col: [[-0.9, -0.2, 0.7, 0.35], [0, 0, 0.9, 0.2], [0.9, -0.2, 0.7, 0.35]] }); // her own stage, square to the door put('loose', 18.8, 9.6, 60, { id: 'od_laid', y: 5.46 });
    put('silklamp', 11.62, 2.35, 0, { id: 'od_lamp' }); put('loose', 13.4, 6.3, 0, { id: 'od_gowntrail' }); put('loose', 15.3, 6.3, 0, { id: 'od_music' });
    W('desk', 3.6, { id: 'od_desk' }); W('letterheap', 3.6, { id: 'od_letters', y: 5.8, d: 0.5 }); W('trunk', 14.1); put('birdcage', 21.9, 11.2, 0, { y: 7.2, id: 'od_cage' });
    S('bouquets', 15.3, { id: 'od_flowers_1' }); S('bouquets', 18.75, { id: 'od_flowers_2' }); put('showbill', 11.2, 5.9, 270, { id: 'od_poster', y: 6.0 }); put('cobweb', 11.85, 15.15, 270, { y: 8.2, w: 1.4, d: 1.4, h: 1.2 });
  },
  den({ put, N, S, W, E }) {
    put('dumbwaiter', -13.32, 5, 90, { id: 'de_dumb', y: 10.35 }); put('nest', -19.35, 6.6, 270, { id: 'de_bed', awake: 1 }); put('tallywall', -16.5, 4.18, 180, { id: 'de_wall', y: 10.4 });
    put('milkcrate', -15, 13.45, 0, { id: 'de_radio', awake: 1 }); put('milkcrate', -14.4, 13.4, 20); put('milkcrate', -19.6, 8.3, 10, { id: 'de_crate', awake: 1 }); W('bowlstack', 11.3, { id: 'de_bowls', awake: 1 });
    put('bike', -13.7, 8.6, 90, { id: 'de_bike' }); put('comics', -17.4, 8.4, 25, { id: 'de_comics' }); put('drawnmap', -17.9, 13.8, 0, { id: 'de_map', y: 10.7 }); put('backpack', -18.7, 5.0, 200, { id: 'de_pack' }); put('stringlights', -17, 9, 0, { id: 'de_lights', y: 12.3, awake: 1 });
    put('loose', -13.7, 6.3, 90, { id: 'de_supper' }); E('trunk', 11.6, { id: 'de_trunk', w: 1.0 }); put('poster', -20.83, 9.75, 270, { id: 'de_poster_1', y: 10.45, n: 0 }); put('poster', -19.55, 13.83, 0, { id: 'de_poster_2', y: 10.6, n: 1 }); put('poster', -13.17, 9.75, 90, { id: 'de_poster_3', y: 10.45, n: 2 }); put('keepout', -18.75, 4.18, 180, { id: 'de_rules', y: 10.85 }); put('growth', -14.35, 4.18, 180, { id: 'de_growth', y: 10.05 });
  },
};
