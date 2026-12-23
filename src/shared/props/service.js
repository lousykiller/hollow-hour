// Kitchen, Servant Stair, Cellar Stair, Cellar
const BELL = { w: 0.46, h: 0.6, d: 0.3 }; // three big ones, easy to see and to swing
const STEP = [5 / 22, 9 / 22], tread = i => ({ y: -STEP[0] * (i + 0.5), z: -17.5 + STEP[1] * (i + 0.5) }); // cellar stair
export default {
  kitchen({ put, N, S, W, E }) {
    W('_range', -13.6, { id: 'ki_stove' }); put('_candelabra', -11.2, -8.45);
    put('island', -14, -13.4, 0, { id: 'ki_island' }); put('hangpots', -14, -13.4, 0, { y: 2.6, id: 'ki_pots' });
    E('dresser', -13, { id: 'ki_dresser' }); E('sink', -16.7, { id: 'ki_hide_2' }); W('pantry', -16.4, { id: 'ki_hide_1' }); N('butcher', -12.2); put('hamrail', -9.86, -16.8, 90, { y: 2.42 });
    N('coldroom', -14.85, { id: 'ki_cold', d: 0.6, col: true }); put('souptable', -10.6, -9.4, 0, { id: 'ki_soup', w: 1.1, d: 1.1 }); put('jarshelf', -9.77, -9.35, 90, { y: 1.38 }); // ki_tray stands on the ice room shelf
    put('servantbell', -18.7, -11.5, 270, { id: 'ki_bell_1', y: 1.72, ...BELL }); put('servantbell', -9.8, -14.7, 90, { id: 'ki_bell_2', y: 1.72, ...BELL }); put('servantbell', -13.42, -19.7, 180, { id: 'ki_bell_3', y: 1.72, ...BELL });
    put('bellboard', -16.05, -8.21, 0, { id: 'ki_bellboard', y: 2.35 }); put('chalkboard', -12.25, -8.18, 0, { id: 'ki_chalkboard', y: 1.1, w: 1.45, h: 1.0 }); put('certificate', -16.9, -8.19, 0, { id: 'ki_cert', y: 1.35 });
    put('dumbwaiter', -18.68, -10.2, 270, { id: 'ki_dumb', y: 0.35 }); put('tally', -18.82, -8.95, 270, { y: 0.92 }); put('sacks', -18.35, -8.65, 270); put('barrel', -10.08, -11.2, 0); put('bonebowl', -15.88, -19.71, 180, { y: 0.88 });
    put('loose', -16.1, -8.36, 0, { id: 'ki_places' }); put('stain', -16.6, -17.4, 60, { id: 'ki_drag' }); put('handprint', -18.82, -17.95, 270, { y: 0.9 });
  },
  servstair({ put, E, W }) {
    put('liftcage', -8.25, -20.95, 180, { id: 'ss_lift', col: [[-1.03, 0, 0.05, 2.0], [1.03, 0, 0.05, 2.0]] }); E('bootrack', -18.85, { w: 0.9 }); put('mousehole', -7.18, -19.75, 90); put('scratches', -7.17, -18.85, 90, { y: 0.98 });
    put('laundry', -8.25, -14.7, 0, { y: 4.35, kind: 'gown', w: 2.18, h: 1.3 }); put('laundry', -8.25, -11.7, 0, { y: 6.0, w: 2.18 });
  },
  cellarstair({ put }) {
    put('sacks', -21.4, -19.4, 0, { y: 0, w: 0.7, d: 0.6 }); put('buckets', -21.45, -18.35, 90, { y: 0 });
    put('stain', -20.0, -18.55, 48, { y: 0, w: 0.9, d: 2.3 }); put('stain', -20.6, -17.5, 0, { y: tread(0).y, w: 0.85, steps: [...STEP, 13] });
    for (const [x, i] of [[-21.3, 8], [-19.7, 15]]) put('tinytable', x, tread(i).z, 180, { y: tread(i).y, stair: STEP });
  },
  cellar({ put, N, S, W, E }) {
    put('winerack', -16.2, 4.5, 0, { id: 'ce_rack_1', gap: [-4.6, 1.4], candle: 3.9 }); put('winerack', -13.8, 0.5, 0, { id: 'ce_rack_2', candle: -4.6 }); put('winerack', -16.2, -3.5, 0, { id: 'ce_rack_3', candle: 1.2 });
    N('furnace', -13.4, { id: 'ce_furnace' }); N('coalheap', -11.2, { d: 1.0 }); S('fusebox', -14, { id: 'ce_fusebox' }); E('valve', 2.5, { id: 'ce_valve' }); put('steampipe', -8.35, 5.35, 90);
    put('hidebarrel', -21.35, 2.2, 270, { id: 'ce_hide', w: 0.95, d: 0.95 }); put('crate', -15, -1.5, 90, { id: 'va_crate' }); S('preserves', -17.4); S('barrel', -19.4);
    E('heightpost', -2.2, { id: 'ce_heights' }); put('nook', -8.3, -3.4, 90, { y: -4.42 }); put('_candelabra', -18.9, -7.55); S('_candelabra', -10.4);
    put('tinytable', -21.35, 6.1, 270, { sign: true }); put('tinytable', -15.6, 0.5, 200, { y: -2.9 }); // the end of the maze, and the top of a wine rack
    put('loose', -11.9, -5.75, 0, { id: 'ce_prints' }); put('mist', -15, 0); put('rat', -15.5, -5.6, 0, { run: 7 }); put('drain', -11.9, -5.6);
  },
};
