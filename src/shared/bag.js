// What the little bar above the stick shows: only what can be used where the night is now. Everything else is in the satchel (tap the bar) and waits.
const ACT = [[/^(card|sheet)_|^tuning_key$/, s => s.act === 1], [/^fuse_/, s => s.act === 2], [/^doll_/, s => s.act === 3], [/^watering_can$/, s => s.act === 4], [/^book_/, s => s.act === 5], [/^cyl_/, s => s.act === 6],
  [/^duck$/, s => s.act === 2 || s.act === 3], [/^truth_/, s => !s.boss && !s.chase], [/^kitchen_key$/, s => s.act === 1], [/_key$/, (s, id) => Object.values(s.doors || {}).some(d => d.locked === id)]];
/** The things in the satchel that are of use now, in the order they were found. Something nobody told this list about is shown. */
export const useful = s => (s.satchel || []).filter(id => { const r = ACT.find(([q]) => q.test(id)); return !r || r[1](s, id); });
