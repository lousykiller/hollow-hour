// Four seats. A seat stays with its player key so a returning player gets the same slot and body.
export const MAX_PLAYERS = 4;

/** Seats `id`, returning the entry, or null when the room is full. */
export function seat(list, { id, key, name, char, tab = null }, isAlive, isQuiet = () => false) {
  let pid = key;
  let entry = list.find(e => e.id === id) ?? list.find(e => e.pid === pid);
  if (entry && entry.id !== id && entry.on && isAlive(entry.id) && !isQuiet(entry.id) && !(tab && entry.tab === tab)) {
    // Same stored key on a second live tab: a different player.
    pid = key + '~' + id.slice(0, 4);
    entry = null;
  }
  if (!entry) {
    let slot = [0, 1, 2, 3].find(s => !list.some(e => e.slot === s));
    if (slot === undefined) {
      const away = list.find(e => !e.on);
      if (!away) return null;
      list.splice(list.indexOf(away), 1);
      slot = away.slot;
    }
    entry = { pid, slot };
    list.push(entry);
    list.sort((a, b) => a.slot - b.slot);
  }
  return Object.assign(entry, { id, name, char, on: true, ...(tab ? { tab } : {}) });
}
