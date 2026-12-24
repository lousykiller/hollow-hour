// Extra spots for secrets, keepsakes and gags. Same format as anchors.js (y = floor, ry in degrees: 0 faces -Z, 90 faces -X).
// h = height of the thing above that floor, for the model and the prompt.
export const PUZZLE_ANCHORS = [
  // Clue surfaces and story spots
  { id: 'yd_flyer', room: 'yard', x: 2.6, y: 0, z: 40.4, ry: 0, type: 'flyer', h: 1.1 },
  { id: 'yd_out', room: 'yard', x: 0, y: 0, z: 24, ry: 180, type: 'zone' },
  { id: 'ki_board', room: 'kitchen', x: -12.25, y: 0, z: -8.3, ry: 0, type: 'clue', h: 1.6 },
  { id: 'ce_post', room: 'cellar', x: -8.6, y: -5, z: -2.2, ry: 90, type: 'clue', h: 1.2 },
  { id: 'ga_note', room: 'gallery', x: 10.6, y: 0, z: -2.2, ry: 90, type: 'clue', h: 1.5 },
  { id: 'pr_stars', room: 'piproom', x: -20.4, y: 5, z: -2.4, ry: 0, type: 'clue', h: 2 },
  { id: 'fo_plan', room: 'foyer', x: -4.32, y: 0, z: 4.0, ry: 270, type: 'pickup', h: 0.98 },   // on the newel post, on the way to the dining room
  { id: 'fo_phone', room: 'foyer', x: -3.3, y: 0, z: 15.4, ry: 0, type: 'telephone', h: 0.9 },
  // Speaking tubes (fo_tube is the first)
  { id: 'pa_tube', room: 'parlor', x: -7.4, y: 0, z: 12.6, ry: 90, type: 'speaking_tube', h: 1.4 },
  { id: 'wh_tube', room: 'westhall', x: -10.6, y: 5, z: 6, ry: 270, type: 'speaking_tube', h: 1.4 },
  { id: 'gh_tube', room: 'glasshouse', x: -13, y: 0, z: -20.6, ry: 180, type: 'speaking_tube', h: 1.4 },
  { id: 'li_tube', room: 'library', x: 7.5, y: 0, z: 6, ry: 270, type: 'speaking_tube', h: 1.4 },
  // Keepsakes
  { id: 'k_welly', room: 'yard', x: -2.6, y: 0, z: 27, ry: 20, type: 'keepsake', h: 0.2 },
  { id: 'k_welly_in', room: 'dining', x: -8.2, y: 0, z: 3.2, ry: 20, type: 'keepsake', h: 0.2 },
  { id: 'k_fork', room: 'parlor', x: -17.4, y: 0, z: 5, ry: 180, type: 'keepsake', h: 0.86 },
  { id: 'k_guest', room: 'dining', x: -9.6, y: 0, z: -7.45, ry: 180, type: 'keepsake', h: 0.29 },
  { id: 'di_guest', room: 'dining', x: -14.35, y: 0, z: 0, ry: 270, type: 'keepsake', h: 0.86 }, // the place that was always laid for one more
  { id: 'k_spoon', room: 'kitchen', x: -14.1, y: 0, z: -13.05, ry: 0, type: 'keepsake', h: 0.95 },
  { id: 'k_tag', room: 'cellar', x: -21.4, y: -5, z: -1.8, ry: 0, type: 'keepsake', h: 0.1 },
  { id: 'k_eye', room: 'nursery', x: -20.0, y: 5, z: 2.42, ry: 180, type: 'keepsake', h: 0.68 },
  { id: 'k_chalk', room: 'piproom', x: -14.5, y: 5, z: -7.5, ry: 0, type: 'keepsake', h: 0.05 },
  { id: 'k_glove', room: 'ballroom', x: 12.4, y: 0, z: -10.6, ry: 270, type: 'keepsake', h: 0.88 },
  { id: 'k_dance', room: 'ballroom', x: 25, y: 0, z: -19.4, ry: 180, type: 'keepsake', h: 0.9 },
  { id: 'k_candle', room: 'gallery', x: 10.5, y: 0, z: -17.35, ry: 90, type: 'keepsake', h: 0.88 },
  { id: 'yellow_1', room: 'library', x: 20.0, y: 0, z: 13.35, ry: 0, type: 'desk_drawer', h: 0.6 },
  // Wearable props
  { id: 'w_lampshade', room: 'parlor', x: -14, y: 0, z: 13.2, ry: 0, type: 'wear', h: 1.3 },
  { id: 'w_colander', room: 'kitchen', x: -14.92, y: 0, z: -13.2, ry: 0, type: 'wear', h: 0.96 },
  { id: 'w_stockpot', room: 'kitchen', x: -13.1, y: 0, z: -13.6, ry: 0, type: 'wear', h: 0.96 },
  { id: 'w_wig', room: 'westhall', x: -7.42, y: 5, z: 7.45, ry: 90, type: 'wear', h: 0.98 },
  { id: 'w_bucket', room: 'glasshouse', x: -18.4, y: 0, z: -32.6, ry: 0, type: 'wear', h: 0.2 },
  // Gags
  { id: 'ki_duck', room: 'kitchen', x: -14.6, y: 0, z: -16.6, ry: 40, type: 'duck', h: 0.05 },
  { id: 'ki_bones', room: 'kitchen', x: -15.95, y: 0, z: -19.7, ry: 180, type: 'dog_food', h: 0.88 },
  { id: 'fo_giant_duck', room: 'foyer', x: 2.6, y: 0, z: 9, ry: 200, type: 'giant_duck', h: 1.2 },
  { id: 'ar_2', room: 'parlor', x: -18, y: 0, z: 7.4, ry: 270, type: 'armour_curtain', h: 1.2 },
  { id: 'ar_3', room: 'westhall', x: -7.6, y: 5, z: 15.2, ry: 0, type: 'armour_plant', h: 1.2 },
  { id: 'ar_4', room: 'library', x: 17.6, y: 0, z: 15.4, ry: 0, type: 'armour_coats', h: 1.2 },
  { id: 'ar_5', room: 'ballroom', x: 14.4, y: 0, z: -16, ry: 200, type: 'armour_dancing', h: 1.2 },
  { id: 'ba_chair', room: 'ballroom', x: 27.7, y: 0, z: -10, ry: 90, type: 'gilt_chair', h: 0.6 },
  // Hidden ducks: eight of these fourteen are used each run
  ...[['cellar', -8.32, -5, -3.4, 0.58], ['foyer', 0.3, 5, 15.45, 0.01], ['parlor', -17.9, 0, 14.9, 1.8], ['dining', -13, 0, -1.2, 0.79], ['cellar', -20.8, -5, 4.68, 1.4], ['westhall', -7.3, 5, -7.8, 1.2], ['nursery', -20.35, 5, 2.4, 1.42],
    ['piproom', -14.4, 5, -8.4, 0.01], ['odette', 12.2, 5, 13.6, 0.01], ['library', 18.6, 0, 0.5, 1.92], ['gallery', 10.5, 0, -7.9, 2.0], ['ballroom', 20, 0, -10.8, 0.01], ['workshop', 6.4, 0, -5.6, 0.95], ['glasshouse', -13.6, 0, -30.2, 0.5]]
    .map(([room, x, y, z, h], i) => ({ id: 'dk_' + (i + 1), room, x, y, z, ry: 0, type: 'hidden_duck', h })),
];
PUZZLE_ANCHORS.push(
  // Gerald's trail: blank walls he hides behind, the dumbwaiter, and his den over the kitchen
  { id: 'ge_1', room: 'kitchen', x: -10, y: 0, z: -11.6, ry: 90, type: 'blank_wall', h: 1.1 },
  { id: 'ge_2', room: 'nursery', x: -22.6, y: 5, z: 2.6, ry: 270, type: 'blank_wall', h: 1.1 },
  { id: 'ge_3', room: 'library', x: 20.5, y: 0, z: 6, ry: 90, type: 'blank_wall', h: 1.1 },
  // The residents' cases: their truths, the coat check, the guest book
  { id: 'ki_tray', room: 'kitchen', x: -15, y: 0, z: -19.4, ry: 0, type: 'truth', h: 0.9 },
  { id: 'nu_rocker', room: 'nursery', x: -19.2, y: 5, z: 3.9, ry: 200, type: 'truth', h: 0.6 },
  { id: 'mz_bag', room: 'maze', x: -17.2, y: 0, z: -48.4, ry: 180, type: 'truth', h: 1.9 },
  { id: 'ba_list', room: 'ballroom', x: 23.9, y: 0, z: -19, ry: 0, type: 'truth', h: 1.5 },
  ...[22.2, 23.2, 24.6, 25.6].map((x, i) => ({ id: 'ba_hook_' + (i + 1), room: 'ballroom', x, y: 0, z: -18.9, ry: 0, type: 'coat_hook', h: 1.6 })),
  { id: 'fo_book', room: 'foyer', x: -2.1, y: 0, z: 15.4, ry: 180, type: 'guest_book', h: 1.2 },
  { id: 'ws_jars', room: 'workshop', x: 6.3, y: 0, z: -11.8, ry: 90, type: 'jars', h: 1.2 },
  // The serving hatch, from the dining room side, and the three clocks that wind the house
  { id: 'di_hatch', room: 'dining', x: -16.9, y: 0, z: -7.4, ry: 180, type: 'hatch', h: 1.3 },
  { id: 'wh_wind', room: 'westhall', x: -7.4, y: 5, z: 5.1, ry: 90, type: 'winder', h: 1.3 },
  { id: 'di_wind', room: 'dining', x: -11.55, y: 0, z: -7.0, ry: 180, type: 'winder', h: 1.75 },
  { id: 'li_wind', room: 'library', x: 20, y: 0, z: 8, ry: 90, type: 'winder', h: 1.75 },
  { id: 'nu_wind', room: 'nursery', x: -11.6, y: 5, z: 7.2, ry: 90, type: 'winder', h: 1.3 }, // these three take turns with the ones above (shared/deal.js)
  { id: 'ki_wind', room: 'kitchen', x: -10.35, y: 0, z: -8.6, ry: 0, type: 'winder', h: 1.75 },
  { id: 'od_wind', room: 'odette', x: 22.0, y: 5, z: 8, ry: 90, type: 'winder', h: 1.75 },
  { id: 'od_bed', room: 'odette', x: 19.4, y: 5, z: 2.6, ry: 0, type: 'bed', h: 0.7 },
  // Act 6: something for everybody. The great pendulum, and the two sides of the sheet
  { id: 'fo_pend', room: 'foyer', x: -1.4, y: 0, z: 1.3, ry: 180, type: 'puzzle', h: 1.6 },
  { id: 'ws_sheet_l', room: 'workshop', x: -2.2, y: 0, z: -11.9, ry: 180, type: 'puzzle', h: 1.5 },
  { id: 'ws_sheet_r', room: 'workshop', x: 2.2, y: 0, z: -11.9, ry: 180, type: 'puzzle', h: 1.5 },
);
// More places for things to lie, so that no two nights are laid out alike. Dealt in sim/features/deal.js
const LIE = {
  foyer: [['pc_7', 4.1, 8.25, 90, 0.5], ['pc_8', 3.42, 15.4, 0, 0.36], ['pc_9', 0.72, 15.5, 0, 0.5, 5]],
  parlor: [['pc_10', -16.35, 9.85, 0, 0.55], ['pc_11', -11.15, 6.45, 20, 0.66], ['pc_12', -10.6, 10.5, 324, 0.45], ['pa_sheet_a2', -15.6, 8.75, 205, 0.47], ['pa_sheet_a3', -9.65, 4.45, 180, 0.82]],
  dining: [['pc_13', -7.75, -5.2, 20, 0.48], ['pc_14', -16.7, -7.5, 180, 1.02], ['di_sheet_b2', -18.6, -6.8, 270, 0.82]],
  cellar: [['ce_fuse_6', -15.2, -1.5, 90, 0.8, -5], ['ce_fuse_7', -21.1, 6.1, 270, 0.33, -5], ['ce_fuse_8', -12.9, 2.6, 0, 0, -5], ['ce_fuse_9', -12.6, -6.3, 180, 0, -5]],
  nursery: [['nu_doll_7', -15.8, 11.3, 0, 0.3, 5]],
  piproom: [['pr_doll_8', -13.6, 1.45, 0, 0.6, 5], ['pr_doll_9', -15.35, -3.1, 270, 0.7, 5]],
  westhall: [['wh_doll_10', -7.4, 6.1, 90, 0.82, 5]],
  library: [['li_book_7', 15.35, 15.2, 0, 0.45], ['li_book_8', 20.2, 10.35, 90, 0.45], ['li_book_9', 18.4, 6.75, 215, 0.47]],
};
for (const [room, spots] of Object.entries(LIE)) for (const [id, x, z, ry, h, y = 0] of spots) PUZZLE_ANCHORS.push({ id, room, x, y, z, ry, type: 'pickup', h });
