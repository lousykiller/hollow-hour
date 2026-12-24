// The rhyme the lost children made up about the Hush, scratched on the inside of hiding places (docs/STORY.md, "The name: the Hush").
// by: whose hand it is in. The words are in script.js. A hiding place shows its line only to whoever is inside.
export const RHYMES = {
  di_hide: { id: 'hide_rhyme_1', by: 'small' }, fo_hide_3: { id: 'hide_rhyme_1', by: 'nail', after: 'ep_rhyme' }, // Pip writes her answer over this one
  ki_hide_1: { id: 'hide_rhyme_2', by: 'neat' }, wh_hide: { id: 'hide_rhyme_2', by: 'small' }, li_hide: { id: 'hide_rhyme_2', by: 'nail' },
};
/** The script line somebody inside this hiding place has in front of them now, or null. */
export function rhymeAt(state, hide) {
  const r = RHYMES[hide], f = state?.flags || {}; if (!r) return null; if (f.morning && r.after) return r.after;
  return f.lesson_hide && (r.id === 'hide_rhyme_1' || (state.act || 0) >= 2) ? r.id : null;
}
