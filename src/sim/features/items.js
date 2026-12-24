// Pickups, notes, locks. state.puz.items = { itemId: anchorId } lists everything still lying in the world.
import { ITEMS, KEEPSAKES } from '../../shared/text/puzzles.js';
import { P, key, find, found, foeNear, gag, flag, cool, sayLater } from './lib.js';
import { plan } from './plan.js';
import { hide } from './deal.js';

// These always lie where the story or a clue says. Everything else is dealt: deal.js
const FIXED = { floor_plan: 'fo_plan', book_songs: 'od_songbook', cyl_blank: 'ws_blank', chalk_yellow: 'yellow_1', watering_can: 'gh_can', duck: 'ki_duck', k_honey: 'od_honey',
  k_welly: 'k_welly', k_fork: 'k_fork', k_guest: 'k_guest', k_spoon: 'k_spoon', k_tag: 'k_tag', k_eye: 'k_eye', k_chalk: 'k_chalk', k_glove: 'k_glove', k_dance: 'k_dance', k_candle: 'k_candle' };

export const items = {
  id: 'items',
  init(api) {
    const it = (api.state.puz.items = { ...FIXED }); api.state.puz.cool = {};
    hide(api, it);
  },
  prompts(api, pid, out) {
    const it = api.state.puz.items;
    for (const id in it) {
      if (id === 'cyl_blank' && !api.state.flags.film_done || id === 'floor_plan' && api.state.step === 'a1_hide' && api.state.visit?.ph !== 'gone') continue;   // nothing to read while they should be hiding
      const name = KEEPSAKES[id]?.name ?? ITEMS[id]?.name;
      P(api, pid, out, 'items', id, it[id], 'Take: ' + name, { icon: KEEPSAKES[id] ? 'star' : ITEMS[id].icon, pri: 2 });
    }
  },
  use(api, pid, pr) {
    const id = key('items', pr), it = api.state.puz.items; if (!id || !it[id]) return;
    const a = api.anchors[it[id]];
    delete it[id]; api.sfx('pickup', a.x, a.y + 1, a.z); api.stat(pid, 'items', 1); if (id === 'floor_plan') return plan.give(api, pid);   // a map for everybody, not a thing in the bag
    if (KEEPSAKES[id]) { find(api, pid, id); api.emit({ t: 'keepsake', k: id, pid }); }
    else { api.give(id); api.toast(id); if (id.startsWith('card_') && !api.state.flags.card_seen) { flag(api, 'card_seen'); sayLater(api, [1.5, 'host_cards_mother', null, 'a1_cards']); } if (id === 'cyl_blank') { find(api, pid, 'k_blank'); api.emit({ t: 'keepsake', k: 'k_blank', pid }); } }
    if (id === 'library_key') { flag(api, 'sundial_taken'); api.say('sundial_key'); }
    if (Object.keys(KEEPSAKES).every(k => found(api, k))) api.badge('keeper_of_things');
  },
};

export const NOTE_AT = { note_flyer: 'yd_flyer', note_portrait: 'pa_portrait', note_cert: 'ki_cert', note_board: 'ki_board', note_post: 'ce_post', note_diary: 'nu_diary', note_order: 'nu_order', note_watch: 'pr_watch', note_photo: 'pr_photo', note_stars: 'pr_stars',
  note_garden: 'gh_notes', note_grave_pip: 'mz_grave_pip', note_mirror: 'od_mirror', note_riddle: 'li_riddle', note_gallery: 'ga_note' };
export const notes = {
  id: 'notes',
  prompts(api, pid, out) { for (const id in NOTE_AT) P(api, pid, out, 'notes', id, NOTE_AT[id], id === 'note_stars' ? 'Look up' : 'Read', { icon: 'eye', ...(found(api, id) ? { r: 1.2, pri: -1 } : {}) }); },   // once read it is in the casebook
  use(api, pid, pr) {
    const id = key('notes', pr); if (!NOTE_AT[id]) return;
    find(api, pid, id); api.emit({ t: 'note', id, to: pid });
    if (id === 'note_mirror' && !api.state.flags.film_done) api.badge('she_tried', pid);
    if (id === 'note_cert' && !api.state.flags.suet_rest && foeNear(api, 'suet', 'ki_cert', 14) && cool(api, 'cert', 40)) { api.say('g_cert'); gag(api, 'certificate', pid); }
  },
};

// What each door needs. The core offers "Unlock" to anyone when the party holds the item; 'story' doors are opened by the quest.
export const LOCKS = { d_serv: 'nursery_key', d_servtop: 'nursery_key', d_westhall: 'nursery_key', d_maze: 'garden_key', d_library: 'library_key', d_easthall: 'library_key',
  d_kitchen: 'story', d_front: 'story', d_glass: 'story', d_bookcase: 'story', d_ball1: 'story', d_ball2: 'story', d_clock: 'story' };
export const locks = { id: 'locks', init(api) { for (const id in LOCKS) api.lock(id, LOCKS[id]); } };
