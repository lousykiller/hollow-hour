// Decodes a sound at the rate it was recorded in. A phone's own context would stretch every file to 48 kHz first, which doubles the memory of a 24 kHz voice and adds nothing you can hear.
const by = {}; const Off = () => globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
export function decode(ac, bytes, rate = 24000) {
  if (by[rate] === undefined) try { by[rate] = new (Off())(1, 1, rate); } catch { by[rate] = null; }   // an old phone that refuses the rate gets the big ones
  return by[rate] ? by[rate].decodeAudioData(bytes.slice(0)).catch(() => ac.decodeAudioData(bytes)) : ac.decodeAudioData(bytes);
}
export const MUSIC_HZ = 32000;
