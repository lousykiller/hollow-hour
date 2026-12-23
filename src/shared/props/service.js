// Kitchen, Servant Stair, Cellar Stair, Cellar
export default {
  kitchen({ put, N, S, W, E }) {
    W('_range', -13.6, { id: 'ki_stove' }); put('_candelabra', -12.3, -8.5);
    put('island', -14, -13.4, 0, { id: 'ki_island' }); put('hangpots', -14, -13.4, 0, { y: 2.6, id: 'ki_pots' });
    E('dresser', -13, { id: 'ki_dresser' }); E('cupboard', -16.7, { id: 'ki_hide_2', h: 1.0, w: 1.6, see: true }); W('cupboard', -16.4, { id: 'ki_hide_1' });
    N('coldroom', -14.5, { id: 'ki_cold' }); put('souptable', -10.6, -9.4, 0, { id: 'ki_soup' }); put('stool', -11.3, -9.4, 270);
    put('servantbell', -18.7, -11.5, 270, { id: 'ki_bell_1', y: 1.9 }); put('servantbell', -9.8, -14.7, 90, { id: 'ki_bell_2', y: 1.9 }); put('servantbell', -13.2, -19.7, 180, { id: 'ki_bell_3', y: 1.9 });
    put('bellboard', -11.6, -8.2, 0, { id: 'ki_bellboard', y: 2.3 }); put('chalkboard', -10.2, -8.2, 0, { id: 'ki_chalkboard', y: 1.2, w: 1.0 }); put('certificate', -17, -8.2, 0, { id: 'ki_cert', y: 1.35 });
    put('dumbwaiter', -18.68, -10.2, 270, { id: 'ki_dumb', y: 0.35 }); put('sacks', -18.35, -8.65, 270); put('barrel', -10.05, -10.4, 0); put('stain', -16.6, -17.4, 60, { id: 'ki_drag' });
  },
  servstair({ put, E, W }) {
    put('liftcage', -8.25, -20.95, 180, { id: 'ss_lift', col: [[-1.03, 0, 0.05, 2.0], [1.03, 0, 0.05, 2.0]] }); E('bootrack', -18.85, { w: 0.9 }); put('laundry', -8.25, -15, 90, { y: 5.6 }); put('mousehole', -7.18, -19.75, 90);
  },
  cellarstair({ put }) { put('sacks', -21.4, -19.4, 0, { w: 0.7, d: 0.6 }); },
  cellar({ put, N, S, W, E }) {
    put('winerack', -16.2, 4.5, 0, { id: 'ce_rack_1' }); put('winerack', -13.8, 0.5, 0, { id: 'ce_rack_2' }); put('winerack', -16.2, -3.5, 0, { id: 'ce_rack_3' });
    N('furnace', -13.4, { id: 'ce_furnace' }); N('coalheap', -11.2, { d: 1.0 }); S('fusebox', -14, { id: 'ce_fusebox' }); E('valve', 2.5, { id: 'ce_valve' });
    put('hidebarrel', -21.35, 2.2, 270, { id: 'ce_hide', w: 0.95, d: 0.95 }); put('crate', -15, -1.5, 90, { id: 'va_crate' }); S('preserves', -17.4); S('barrel', -19.4);
    E('heightpost', -2.2, { id: 'ce_heights' }); put('_candelabra', -18.9, -7.55); S('_candelabra', -10.4);
  },
};
