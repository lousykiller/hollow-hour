// Kitchen, Servant Stair, Cellar Stair, Cellar
const BELL = { w: 0.46, h: 0.6, d: 0.3 }; // three big ones, easy to see and to swing
const STEP = [5 / 22, 9 / 22], tread = i => ({ y: -STEP[0] * (i + 0.5), z: -17.5 + STEP[1] * (i + 0.5) }); // cellar stair
// things hung along a flight: up(z) and down(z) are the line of the steps, S their slope seen from each wall
const up = z => (z + 18) * 5 / 8.5, down = z => -(z + 17.5) * 5 / 9, US = 5 / 8.5, DS = 5 / 9;
export default {
  kitchen({ put, N, S, W, E }) {
    W('_range', -13.6, { id: 'ki_stove' }); put('_candelabra', -11.2, -8.45);
    put('island', -14, -13.4, 0, { id: 'ki_island' }); put('hangpots', -14, -13.4, 0, { y: 2.6, id: 'ki_pots' });
    E('dresser', -13, { id: 'ki_dresser' }); E('sink', -16.7, { id: 'ki_hide_2' }); W('pantry', -16.4, { id: 'ki_hide_1' }); N('butcher', -12.2); put('hamrail', -9.86, -16.8, 90, { y: 2.42 });
    N('coldroom', -14.85, { id: 'ki_cold', d: 0.6, col: true }); put('souptable', -10.6, -9.4, 0, { id: 'ki_soup', w: 1.1, d: 1.1 }); put('jarshelf', -9.77, -9.35, 90, { y: 1.38 }); // ki_tray stands on the ice room shelf
    put('servantbell', -18.7, -11.5, 270, { id: 'ki_bell_1', y: 1.72, ...BELL }); put('servantbell', -9.8, -14.7, 90, { id: 'ki_bell_2', y: 1.72, ...BELL }); put('servantbell', -13.42, -19.7, 180, { id: 'ki_bell_3', y: 1.72, ...BELL });
    E('catshelf', -11.35, { id: 'ki_catshelf', y: 1.95 }); // the gap between the china cats is Willow's (anchor ki_shelf), in view of the door
    put('bellboard', -16.05, -8.21, 0, { id: 'ki_bellboard', y: 2.35 }); put('wallclock', -10.35, -8.24, 0, { id: 'ki_clock', y: 1.3 }); put('chalkboard', -12.25, -8.18, 0, { id: 'ki_chalkboard', y: 1.1, w: 1.45, h: 1.0 }); put('certificate', -16.9, -8.19, 0, { id: 'ki_cert', y: 1.35 });
    put('dumbwaiter', -18.68, -10.2, 270, { id: 'ki_dumb', y: 0.35 }); put('tally', -18.82, -8.95, 270, { y: 0.92 }); put('sacks', -18.35, -8.65, 270); put('barrel', -10.08, -11.2, 0); put('saucer', -15.88, -19.71, 180, { y: 0.88 });
    put('loose', -16.1, -8.36, 0, { id: 'ki_places' }); put('stain', -16.6, -17.4, 60, { id: 'ki_drag' }); S('lv_peel', -11.5, { y: 2.5, w: 1.15, h: 1.7 }); E('lv_peel', -11.35, { y: 2.85, w: 1.0, h: 1.4 }); put('handprint', -18.82, -17.95, 270, { y: 0.9 });
  },
  servstair({ put, E, W }) {
    put('liftcage', -8.25, -20.95, 180, { id: 'ss_lift', col: [[-1.03, 0, 0.05, 2.0], [1.03, 0, 0.05, 2.0]] }); E('bootrack', -18.85, { w: 0.9 }); put('mousehole', -7.18, -19.75, 90); put('scratches', -7.17, -18.85, 90, { y: 0.98 });
    put('laundry', -8.25, -14.7, 0, { y: 4.35, kind: 'gown', w: 2.18, h: 1.3 }); put('laundry', -8.25, -11.7, 0, { y: 6.0, w: 2.18 });
    const Wa = (type, z, d, o = {}) => put(type, -9.35 + d / 2, z, 270, { ...o, d, y: up(z) + (o.up0 || 0), slope: US }), Ea = (type, z, d, o = {}) => put(type, -7.15 - d / 2, z, 90, { ...o, d, y: up(z) + (o.up0 || 0), slope: -US, flip: 1 });
    Wa('flightwall', -13.75, 0.06, { w: 8.5 }); Ea('flightwall', -13.75, 0.06, { w: 8.5 }); put('flightwall', -7.18, -19.92, 90, { y: 0, w: 3.84 });
    Wa('coatrow', -15.5, 0.22, { w: 2.7 }); Wa('stairjars', -12.4, 0.2, { w: 1.7 }); Ea('heightchart', -16.4, 0.06, { up0: 0.95, w: 0.78, h: 2.0 }); Ea('lowportrait', -14.3, 0.3, { awake: 1, id: 'ss_founder' }); Ea('bellrow', -13.9, 0.3, { w: 7.8, up: 2.62 });
    Wa('stairpaper', -13.75, 0.05, { w: 8.5 }); Ea('stairpaper', -13.75, 0.05, { w: 8.5 }); put('stairpaper', -7.175, -19.92, 90, { y: 0, w: 3.84 });
    Ea('slate', -11.4, 0.06, { up0: 1.75, w: 0.66, h: 0.62, text: 'rules' }); put('flightwall', -9.32, -18.05, 270, { y: 0, w: 0.12 });
    [[-16.6, 3.5, 'keys', 4], [-12.9, 3.3, 'shoes', 3]].forEach(([z, h, hang, n]) => put('stairtie', -8.25, z, 0, { y: up(z) + h, w: 2.2, hang, n })); put('coldspill', -8.25, -16, 0, { y: 4, i: 0.7, r: 5 }); put('coldspill', -8.25, -11, 0, { y: 6.6, i: 0.6, r: 4.5 });
  },
  cellarstair({ put }) {
    put('sacks', -21.4, -19.4, 0, { y: 0, w: 0.7, d: 0.6 }); put('buckets', -21.45, -18.35, 90, { y: 0 });
    put('stain', -20.0, -18.55, 48, { y: 0, w: 0.8, d: 2.3 }); put('stain', -20.6, -17.5, 0, { y: tread(0).y, w: 0.8, steps: [...STEP, 13] });
    put('landingtable', -20.5, -19.5, 180, { y: 0, id: 'cs_supper' }); // it needs a level floor, so it waits on the landing
    const W = (type, z, d, o = {}) => put(type, -21.85 + d / 2, z, 270, { ...o, d, y: down(z) + (o.up0 || 0), slope: -DS }), E = (type, z, d, o = {}) => put(type, -19.15 - d / 2, z, 90, { ...o, d, y: down(z) + (o.up0 || 0), slope: DS, flip: 1 });
    const paint = [0.34, 0.2, 0.17]; W('flightwall', -13, 0.06, { w: 9, paint }); E('flightwall', -13, 0.06, { w: 9, paint }); put('flightwall', -21.82, -18.68, 270, { y: 0, w: 2.34, paint }); put('flightwall', -20.5, -19.82, 180, { y: 0, w: 2.7, paint });
    put('stepsign', -21.82, -17.95, 270, { y: 1.62, text: 'stepsDown' }); W('bibrow', -15.6, 0.16, { w: 2.3 }); W('ratnook', -13.0, 0.2, { up0: 1.7, id: 'cs_rat', awake: 1 }); W('stairjars', -11.2, 0.2, { w: 1.7, set: 'downJars' });
    E('countdown', -13.2, 0.04, { w: 8.4 }); W('sagpipes', -13.0, 0.4, { w: 9 }); E('stepsign', -8.95, 0.05, { up0: 1.5, w: 0.46, h: 0.26, text: 'stepsUp', chalk: 1 });
    [[-14.6, 2.86, 'keys', 7], [-10.4, 2.84, 'hooks', 4]].forEach(([z, h, hang, n]) => put('stairtie', -20.5, z, 0, { y: down(z) + h, w: 2.7, hang, n }));
    put('slate', -21.82, -18.95, 270, { y: 1.72, text: 'supper' }); put('flightwall', -19.18, -17.8, 90, { y: 0, w: 0.6, paint }); put('dampcook', -20.5, -19.82, 180, { y: 0.9, w: 2.0, h: 2.45 }); put('coldspill', -20.5, -16.6, 0, { y: 3, i: 0.7, r: 5 }); put('coldspill', -20.5, -12.6, 0, { y: 0.6, i: 0.5, r: 5 });
  },
  cellar({ put, N, S, W, E }) {
    put('winerack', -16.2, 4.5, 0, { id: 'ce_rack_1', gap: [-4.6, 1.4], candle: 3.9 }); put('winerack', -13.8, 0.5, 0, { id: 'ce_rack_2', candle: 1.3 }); put('winerack', -14.75, -3.5, 0, { id: 'ce_rack_3', w: 8.6, candle: 1.2 }); // the furnace stands where its last two bays were
    put('furnace', -20.45, -3.5, 0, { id: 'ce_furnace', col: [[0, 0, 2.8, 1.1]] }); /* square in front of the stairs: its face is the first thing you see */ N('coalheap', -12.6, { w: 2.9, h: 1.25, d: 1.15 }); S('fusebox', -14, { id: 'ce_fusebox' }); E('valve', 2.5, { id: 'ce_valve' }); put('steampipe', -8.35, 5.35, 90);
    W('notice', 0.35, { id: 'ce_notice', y: -3.45 }); // which fuse goes where, when there is a friend to read it to: the far end from the box
    put('hidebarrel', -21.35, 2.2, 270, { id: 'ce_hide', w: 0.95, d: 0.95 }); put('crate', -15, -1.5, 90, { id: 'va_crate' }); S('preserves', -17.4); S('barrel', -19.4);
    E('heightpost', -2.2, { id: 'ce_heights' }); put('nook', -8.3, -3.4, 90, { y: -4.42 }); put('_candelabra', -18.9, -7.55); S('_candelabra', -10.4);
    put('tinytable', -21.35, 6.1, 270, { sign: true }); put('tinytable', -11.2, 0.5, 200, { y: -2.9 }); // the end of the maze, and the top of a wine rack
    E('countwall', -5.85, { id: 'ce_count' }); // where One More counts: it stands on the anchor ce_count_spot, face to the wall
    put('loose', -11.9, -5.75, 0, { id: 'ce_prints' }); put('mist', -15, 0);
    // a barrel with a front door, the arch at the end of the middle aisle, and the shelf that came down on top of the other shelf (overhead: people run under it)
    N('tun', -16.0, { id: 'ce_tun' }); put('brickarch', -21.77, -1.65, 270, { id: 'ce_arch' }); put('toprack', -13.8, 0.5, 0, { id: 'ce_toprack', y: -2.9, fallAt: -1.1 }); put('smashed', -13.8, 2.8, 12, { id: 'ce_smashed' }); put('rat', -15.5, -5.6, 0, { run: 7 }); put('drain', -11.9, -5.6);
  },
};
