// Small things. The default export adds the little stands and papers that never move (same format as the other files here).
// ITEMS_PLACED lists everything that comes and goes: pickups, hats, ducks, disguises. render/world/props/items.js shows each one where the state says it is.
import { ANCHORS } from '../anchors.js';
export default {
  yard({ put }) { put('flyer', 2.6, 40.62, 0, { id: 'it_flyer', y: 0.92 }); },
  foyer({ put }) { put('ball', -2.4, 9.6, 0, { id: 'fo_ball' }); },
  parlor({ put }) {
    put('floorlamp', -14, 13.2, 0, { id: 'pa_lamp' }); put('metronome', -17.4, 5, 180, { id: 'pa_metronome' });
    put('dogbasket', -17.9, 12.3, 300, { id: 'pa_basket' }); put('roadiebed', -13.3, 7.7, 200, { id: 'pa_roadiebed' }); put('catcushion', -11.3, 15.1, 20, { id: 'pa_catcushion' });
  },
  dining({ put }) { put('footstool', -9.6, -7.45, 180, { id: 'di_footstool' }); },
  kitchen({ put }) { put('biscuitshelf', -15.72, -19.66, 180, { id: 'ki_biscuitshelf' }); put('traystand', -15, -19.4, 180, { id: 'ki_traystand' }); },
  cellar({ put }) { put('dogrug', -21.4, -1.8, 285, { id: 'ce_dogrug' }); },
  nursery({ put }) { put('eyestand', -20.0, 2.42, 180, { id: 'nu_eyestand' }); put('diary', -22.5, 10.85, 270, { id: 'it_diary', y: 5.68 }); put('slip', -12.7, 2.5, 180, { id: 'it_slip', y: 5.8 }); },
  piproom({ put }) { put('watch', -20.2, 1.45, 0, { id: 'it_watch', y: 5.8 }); put('photo', -11.5, 0.75, 90, { id: 'it_photo', y: 5.68 }); },
  library({ put }) { put('chalkdesk', 20.14, 13.35, 90, { id: 'li_chalkdesk' }); },
  gallery({ put }) { put('wallnote', 10.84, -2.2, 90, { id: 'it_wallnote', y: 1.32 }); put('cakestand', 10.5, -17.35, 90, { id: 'ga_cakestand' }); },
  ballroom({ put }) { put('glovestand', 12.4, -10.6, 270, { id: 'ba_glovestand' }); put('dancestand', 25, -19.4, 180, { id: 'ba_dancestand' }); put('giltchair', 26.6, -10, 90, { id: 'ba_chair' }); },
  glasshouse({ put }) { put('notebook', -11.6, -33.4, 180, { id: 'it_notebook', y: 0.95 }); },
};

// The spots each thing may lie at, first one = where it shows when there is no game yet (title screen, dev pages). Mirrors sim/features/items.js.
const spots = (n, ids) => ids.map(i => n + i), PC = spots('pc_', [1, 2, 3, 4, 5, 6]), CE = spots('ce_fuse_', [1, 2, 3, 4, 5]), LI = spots('li_book_', [1, 2, 3, 4, 5, 6]), DO = ['nu_doll_1', 'nu_doll_2', 'nu_doll_3', 'pr_doll_4', 'pr_doll_5', 'wh_doll_6'];
export const HIDES = ['fo_armour', 'ar_2', 'ar_3', 'ar_4', 'ar_5'];
// One copy per room it can turn up in, so each is lit by the lamps of the room it lies in; the copy with the default spot has the plain id.
const out = [], add = (id, type, at, size, o = {}) => {
  const first = ANCHORS[at[o.start || 0]].room, rooms = [...new Set([first, ...at.map(a => a === 'bench' ? 'foyer' : ANCHORS[a].room)])];
  for (const room of rooms) { const mine = at.filter(a => (a === 'bench' ? 'foyer' : ANCHORS[a].room) === room), a = room === first ? ANCHORS[at[o.start || 0]] : ANCHORS[mine[0]] || { x: 0, y: 5.5, z: 15.5, ry: 0 };
    out.push({ id: room === first ? id : id + '_' + room, type, room, x: a.x, y: a.y + (a.h ?? 0), z: a.z, ry: a.ry, w: size[0], h: size[1], d: size[2], solid: false, dyn: true, at: mine, o: { ...o, home: at[o.start || 0] } }); }
};
['alistair', 'odette', 'pip', 'nettle'].forEach((w, i) => add('it_card_' + w, 'it_card', PC, [0.22, 0.14, 0.12], { item: 'card_' + w, who: w, start: i }));
['copper', 'glass', 'iron'].forEach((m, i) => add('it_fuse_' + m, 'it_fuse', CE, [0.3, 0.14, 0.24], { item: 'fuse_' + m, metal: m, start: i }));
['pip', 'nettle', 'odette', 'alistair'].forEach((w, i) => add('it_doll_' + w, 'it_doll', DO, [0.22, 0.34, 0.24], { item: 'doll_' + w, who: w, start: i }));
['escapements', 'nurse', 'mornings', '1', '2'].forEach((b, i) => add('it_book_' + b, 'it_book', LI, [0.08, 0.3, 0.22], { item: i > 2 ? 'joke_' + b : 'book_' + b, book: b, start: i }));
add('it_book_songs', 'it_book', ['od_songbook'], [0.08, 0.3, 0.22], { item: 'book_songs', book: 'songs' });
add('it_plan', 'it_plan', ['fo_plan'], [0.5, 0.36, 0.06], { item: 'floor_plan' }); add('it_sheet_a', 'it_sheet', ['pa_sheet_a'], [0.22, 0.3, 0.12], { item: 'sheet_a', half: 'a' }); add('it_sheet_b', 'it_sheet', ['di_sheet_b'], [0.22, 0.3, 0.12], { item: 'sheet_b', half: 'b' });
add('it_cyl_blank', 'it_cyl', ['ws_blank'], [0.24, 0.2, 0.12], { item: 'cyl_blank' }); add('it_bones', 'it_bones', ['ki_bones'], [0.24, 0.24, 0.2], { item: 'bones' });
add('it_chalk_yellow', 'it_chalk', ['yellow_1'], [0.16, 0.06, 0.08], { item: 'chalk_yellow', yellow: 1 }); add('it_watering_can', 'it_can', ['gh_can'], [0.3, 0.36, 0.5], { item: 'watering_can' });
add('it_duck', 'it_duck', ['ki_duck'], [0.2, 0.2, 0.24], { item: 'duck' });
for (const [k, bow, at] of [['garden_key', 'garden', 'gh_flower'], ['library_key', 'library', 'mz_sundial'], ['nursery_key', 'nursery', 'ki_soup'], ['kitchen_key', 'kitchen', 'di_table']]) add('it_' + k, 'it_key', [at], [0.12, 0.3, 0.04], { item: k, bow, never: bow === 'nursery' || bow === 'kitchen' }); // the last two are handed over; built in case a run ever drops them
for (const [k, s] of Object.entries({ welly: [0.16, 0.32, 0.3], fork: [0.12, 0.24, 0.12], guest: [0.22, 0.14, 0.12], spoon: [0.09, 0.06, 0.42], honey: [0.15, 0.2, 0.15], eye: [0.1, 0.1, 0.1], chalk: [0.12, 0.04, 0.06], glove: [0.16, 0.05, 0.24], dance: [0.16, 0.24, 0.1], candle: [0.06, 0.2, 0.06], tag: [0.12, 0.03, 0.14] }))
  add('it_k_' + k, k === 'guest' ? 'it_card' : k === 'chalk' ? 'it_chalk' : 'it_' + k, k === 'welly' ? ['k_welly', 'k_welly_in'] : [k === 'honey' ? 'od_honey' : 'k_' + k], s, { item: 'k_' + k, who: 'guest' });
for (const [h, s] of [['lampshade', [0.6, 0.4, 0.6]], ['colander', [0.62, 0.3, 0.5]], ['stockpot', [0.7, 0.42, 0.54]], ['wig', [0.44, 0.5, 0.44]], ['bucket', [0.36, 0.34, 0.36]]]) add('it_w_' + h, 'w_' + h, ['w_' + h], s, { wear: h });
for (let i = 1; i <= 14; i++) add('it_dk_' + i, 'it_hidduck', ['dk_' + i, 'bench'], [0.2, 0.24, 0.24], { duck: 'dk_' + i, n: i });
add('it_giant_duck', 'giantduck', ['fo_giant_duck'], [1.9, 2.3, 2.3], { big: 1 }); add('it_cushion', 'whoopee', ['di_seat_3', 'ba_chair'], [0.4, 0.1, 0.4], { cushion: 1 });
HIDES.forEach((a, i) => { if (!i) return; add('it_armour_' + i, 'armour', [a], [0.75, 2.0, 0.6], { armour: i }); add('it_disguise_' + i, 'disguise', [a], [1.0, 2.1, 0.8], { armour: i, kind: ['', 'curtain', 'plant', 'coats', 'dancing'][i] }); });
// What each resident could not let go of. Gone once somebody has taken it.
for (const [who, at, s] of [['suet', 'ki_tray', [0.5, 0.24, 0.36]], ['nettle', 'nu_rocker', [0.22, 0.06, 0.28]], ['thorne', 'mz_bag', [0.44, 0.34, 0.24]], ['latch', 'ba_list', [0.3, 0.5, 0.04]]]) add('it_truth_' + who, 'truth_' + who, [at], s, { truth: who });
export const ITEMS_PLACED = out;
