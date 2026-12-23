// Room codes: no vowels (so no words) and no letters that read like another letter or a digit.
export const ROOM_ALPHABET = 'BCDFGHJKMNPRSTVWXZ';

export function genRoomCode(rand = Math.random) {
  let s = '';
  for (let i = 0; i < 4; i++) s += ROOM_ALPHABET[Math.floor(rand() * ROOM_ALPHABET.length)];
  return s;
}

/** Typed input to a valid code, or null. */
export function normalizeRoomCode(input) {
  const s = String(input ?? '').toUpperCase().replace(/[^A-Z]/g, '');
  return s.length === 4 && [...s].every(c => ROOM_ALPHABET.includes(c)) ? s : null;
}

export function randomId(n = 10) {
  const a = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(n)), b => a[b % a.length]).join('');
}

export function emitter() {
  const map = new Map();
  return {
    on(ev, fn) { if (!map.has(ev)) map.set(ev, new Set()); map.get(ev).add(fn); return () => map.get(ev).delete(fn); },
    emit(ev, ...args) { for (const fn of map.get(ev) ?? []) { try { fn(...args); } catch (e) { console.error(e); } } },
  };
}
