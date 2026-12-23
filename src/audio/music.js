// Generative score. Each track writes one bar at a time through `n(inst, midi, beat, vel, o)`.
// Everything is built from the lullaby: E G A G D over E minor, turning to G major at dawn.
const E4 = 64;
export const MOTIF = [64, 67, 69, 67, 62];
const CH = { Em: [40, 52, 55, 59], C: [36, 48, 52, 55], Am: [33, 45, 48, 52], B7: [35, 47, 51, 54], D: [38, 50, 54, 57], G: [43, 50, 55, 59], Cmaj: [36, 52, 55, 60], F: [41, 48, 53, 57], Bb: [34, 46, 50, 53] };
const at = (a, i) => a[((i % a.length) + a.length) % a.length];
const pad = (n, c, beats, vel, inst = 'strings') => { for (let i = 1; i < c.length; i++) n(inst, c[i], 0, vel, { dur: beats }); };
const motif = (n, inst, oct, start, gap, vel, count = 5, o) => { for (let i = 0; i < count; i++) n(inst, MOTIF[i] + oct, start + i * gap + (i === 4 ? gap * 0.5 : 0), vel * (i === 4 ? 0.85 : 1), o); };

function keeper(n, bar, T, r, lvl) {
  const c = at([CH.Em, CH.Em, CH.C, CH.B7], bar), beats = 4;
  for (let b = 0; b < beats; b++) n('tick', 60, b, 0.5);
  n('low', c[0] + 0, 0, 0.8, { dur: 4 });
  n('timp', c[0], 0, 0.9); n('timp', c[0], 2.5, 0.55);
  if (bar % 2 === 0) motif(n, 'brass', lvl > 2 ? 0 : -12, 0, lvl > 2 ? 1 : 1.25, 0.55);
  if (lvl >= 2) for (let i = 0; i < 8; i++) n('pizz', c[0] + 12 + at([0, 12, 7, 12, 1, 12, 7, 8], i), i * 0.5, 0.45);
  if (lvl >= 2) { n('snare', 60, 1, 0.45); n('snare', 60, 3, 0.55); }
  if (lvl >= 3) { pad(n, c.map(x => x + 12), 4, 0.6); for (const b of [1.5, 3.5, 3.75]) n('timp', c[0] + 7, b, 0.55); for (let i = 0; i < 8; i++) n('clank', 60, i * 0.5 + 0.25, 0.18); if (bar % 4 === 3) n('bigbell', 52, 0, 0.7); }
  if (T > 0.6) for (let i = 0; i < 16; i++) n('snare', 60, i * 0.25, 0.08 + i * 0.012);
}

// A chase is four stacked layers; the engine fades layers 2-4 in with closeness (0..1).
// kind: 1 the Hush hunts, 2 Suet upstairs, 3 carrying Wren, 4 the house folds.
function chase(kind) {
  return { bpm: [0, 148, 138, 156, 164][kind], beats: 4, layers: 4, bar(n, bar) {
    const root = at(kind === 2 ? [40, 40, 45, 39] : [40, 40, 41, 40, 40, 40, 43, 39], bar);
    const L = layer => (inst, midi, beat, vel, o) => n(inst, midi, beat, vel, { ...o, layer });
    const a = L(0), b = L(1), c = L(2), d = L(3);
    for (let i = 0; i < 8; i++) a('pizz', root + at([0, 0, 12, 0, 1, 0, 7, 6], i), i * 0.5, 0.8, { dur: 0.7 });
    for (const [at_, v] of [[0, 0.9], [1.5, 0.6], [2, 0.8]]) a('timp', root, at_, v, { dur: 1 }); a('low', root - 12, 0, 0.7, { dur: 4 });
    b('snare', 60, 1, 0.6); b('snare', 60, 3, 0.75); b('snare', 60, 3.5, 0.45); for (let i = 0; i < 8; i++) b('strings', root + 24 + (i % 2), i * 0.5, 0.3, { dur: 0.4 });
    if (bar % 4 === 2) { c('brass', 70, 0, 0.55, { dur: 3 }); c('brass', 64, 0, 0.55, { dur: 3 }); } else motif(c, 'brass', 0, 0, 0.5, 0.65, bar % 2 ? 5 : 3, { dur: 0.6 });
    d('strings', 88, 0, 0.55, { dur: 4 }); d('strings', 89, bar % 2 * 2, 0.5, { dur: 2 }); for (let i = 0; i < 8; i++) d('timp', root + 7, i * 0.5 + 0.25, 0.5, { dur: 0.5 }); for (let i = 0; i < 4; i++) d('clank', 60, i + 0.75, 0.3, { dur: 0.6 });
    if (kind === 1 && bar % 4 === 0) a('voice', 52, 0, 0.6, { dur: 4, cents: -40 });
    if (kind === 2) { a('brass', root, 0, 0.55, { dur: 0.6 }); b('clank', 60, 0.5, 0.45); b('clank', 60, 2.5, 0.45); }
    if (kind === 3) { a('timp', 33, 0.35, 0.55, { dur: 0.6 }); a('timp', 33, 2.35, 0.55, { dur: 0.6 }); if (bar % 4 === 1) motif(b, 'musicbox', 12, 0, 0.5, 0.45); }
    if (kind === 4) { if (bar % 2 === 0) a('bigbell', root + 12, 0, 0.55, { dur: 4 }); for (let i = 0; i < 4; i++) b('tick', 60, i + 0.5, 0.6); }
  } };
}

// bpm, beats per bar, one-bar writer
export const TRACKS = {
  chase: chase(1), chase1: chase(1), chase2: chase(2), chase3: chase(3), chase4: chase(4),
  title: { bpm: 63, beats: 4, bar(n, bar, T) {
    const c = at([CH.Em, CH.C, CH.Am, CH.B7], bar); pad(n, c, 4.2, 0.5); n('low', c[0], 0, 0.6, { dur: 4 });
    if (bar % 4 === 0) motif(n, 'musicbox', 12, 0, 0.75, 0.75); else if (bar % 4 === 2) motif(n, 'piano', 0, 0.5, 0.75, 0.5);
    else { n('musicbox', c[3] + 24, 1.5, 0.25); n('musicbox', c[2] + 24, 3, 0.2); }
    if (bar % 8 === 4) n('bigbell', 40, 0, 0.45);
  } },
  explore1: { bpm: 56, beats: 4, bar(n, bar, T, r) {
    const c = at([CH.Em, CH.Em, CH.C, CH.Am, CH.Em, CH.F, CH.Am, CH.B7], bar);
    n('low', c[0], 0, 0.55, { dur: 4.4 }); if (bar % 2 === 0) n('strings', c[2], 0, 0.22, { dur: 7 });
    if (bar % 4 === 1) motif(n, 'piano', 0, 0.5, 1, 0.42, 2 + (bar % 3));
    if (bar % 4 === 3 && r() < 0.7) n('musicbox', at(MOTIF, bar) + 24, 2 + r(), 0.22);
    if (T > 0.3) { n('timp', 40, 0, 0.3 * T); n('timp', 40, 0.75, 0.2 * T); }
    if (T > 0.55) { n('strings', 76, 0, 0.3 * T, { dur: 4 }); n('strings', 77, 0, 0.22 * T, { dur: 4 }); }
    if (T > 0.8) for (let i = 0; i < 8; i++) n('pizz', 52, i * 0.5, 0.25);
  } },
  explore2: { bpm: 72, beats: 4, bar(n, bar, T, r) {
    const c = at([CH.Em, CH.Am, CH.C, CH.B7], bar >> 1);
    n('low', c[0], 0, 0.45, { dur: 4 }); [c[1], c[3], c[2], c[3]].forEach((m, i) => n('pizz', m, i + (i === 3 ? 0.5 : 0), 0.3));
    if (bar % 4 === 2) motif(n, 'bell', 12, 0, 1.5, 0.22); if (bar % 4 === 0) n('piano', c[2] + 12, 2.5, 0.35);
    if (bar % 8 === 6) motif(n, 'voice', 0, 0, 1.5, 0.2, 2, { dur: 2 });
    if (T > 0.3) pad(n, c.map(x => x + 12), 4, 0.25 * T); if (T > 0.6) for (let i = 0; i < 4; i++) n('timp', c[0], i, 0.3 * T);
  } },
  tension: { bpm: 68, beats: 4, bar(n, bar, T) {
    n('low', 28, 0, 0.9, { dur: 4.4 }); n('low', bar % 2 ? 35 : 29, 0.1, 0.5, { dur: 4 });
    n('timp', 33, 0, 0.45); n('timp', 33, 0.4, 0.3); n('timp', 33, 2, 0.4); n('timp', 33, 2.4, 0.25);
    if (bar % 2 === 1) { n('strings', 76, 0, 0.4, { dur: 4 }); n('strings', 77, 1, 0.34, { dur: 3 }); }
    if (bar % 4 === 2) { n('piano', 27, 1, 0.5); n('musicbox', 75, 3, 0.18); }
    if (T > 0.4) for (let i = 0; i < 8; i++) n('pizz', 40 + (i % 4 === 3 ? 1 : 0), i * 0.5, 0.3 * T);
    if (T > 0.7) { n('strings', 82, 0, 0.35, { dur: 4 }); n('strings', 83, 0, 0.3, { dur: 4 }); }
  } },
  suet: { bpm: 84, beats: 4, bar(n, bar, T) {
    const c = at([CH.Em, CH.Em, CH.Am, CH.B7], bar);
    n('brass', c[0], 0, 0.6, { dur: 0.7 }); n('brass', c[0] + 7, 2, 0.45, { dur: 0.7 }); n('timp', c[0], 0, 0.75); n('timp', c[0], 2, 0.5);
    n('clank', 60, 1, 0.5); n('clank', 60, 3, 0.4); n('clank', 60, 3.66, 0.2);
    if (bar % 2 === 0) motif(n, 'pizz', -12, 0.5, 0.66, 0.7); else { n('pizz', c[2], 1.66, 0.4); n('pizz', c[1], 2.66, 0.4); }
    if (bar % 4 === 3) n('low', 29, 0, 0.6, { dur: 4 });
    if (T > 0.5) for (let i = 0; i < 8; i++) n('pizz', c[0] + 12 + (i & 1), i * 0.5, 0.4);
  } },
  nettle: { bpm: 92, beats: 4, bar(n, bar, T, r) {
    // a music box with teeth missing
    for (let i = 0; i < 5; i++) if (!(bar % 3 === 2 && i > 2)) n('musicbox', MOTIF[i] + 12 + (bar % 4 === 3 && i === 2 ? -1 : 0), i * 0.75, 0.5, { cents: (r() - 0.5) * 45 });
    for (let i = 0; i < 4; i++) n('tick', 60, i, i ? 0.18 : 0.3);
    if (bar % 2 === 1) { n('pizz', 40, 2, 0.4); n('pizz', 46, 3, 0.3); }
    n('low', bar % 4 === 3 ? 34 : 40, 0, 0.35, { dur: 4 });
    if (T > 0.35) n('strings', 76 + (bar % 2), 0, 0.35 * T, { dur: 4 });
    if (T > 0.7) for (let i = 0; i < 8; i++) n('pizz', 64 + (i % 2 ? 6 : 0), i * 0.5, 0.25);
  } },
  waltz: { bpm: 162, beats: 3, bar(n, bar, T, r) {
    const c = at([CH.Em, CH.Em, CH.Am, CH.Am, CH.B7, CH.B7, CH.Em, CH.B7], bar), d = () => (r() - 0.5) * 36 - 8;
    n('pizz', c[0], 0, 0.75); for (const b of [1, 2]) for (let i = 1; i < 4; i++) n('pizz', c[i] + 12, b * 1.02, 0.28, { cents: d() });
    const mel = [[64, 0, 1], [67, 1, 2], [69, 0, 3], [67, 0, 1], [66, 1, 2], [62, 0, 3], [64, 0, 2], [71, 2, 1]];
    const [m, b, len] = at(mel, bar); n('strings', m + 12, b, 0.55, { dur: len + 0.4, cents: d() }); n('piano', m + 12, b, 0.35, { cents: d() * 1.6 });
    if (b > 0) n('strings', m + 11, 0, 0.3, { dur: 1, cents: d() });
    if (bar % 16 >= 8) motif(n, 'musicbox', 24, 0, 0.5, 0.18, 2, { cents: d() * 2 });
    if (T > 0.5) n('low', 28, 0, 0.5 * T, { dur: 3 }); if (T > 0.75) n('timp', 35, 0, 0.5);
  } },
  latch: { bpm: 104, beats: 4, bar(n, bar, T) {
    const c = at([CH.Em, CH.C, CH.Am, CH.B7], bar);
    [0, 1.5, 2, 3].forEach((b, i) => n('pizz', c[0] + (i === 2 ? 7 : 0), b, 0.65)); n('pizz', c[0] + 11, 3.5, 0.45);
    for (let i = 1; i < 4; i++) n('pizz', c[i] + 12, 3, 0.22);
    n('low', c[0], 0, 0.4, { dur: 4 });
    if (bar % 4 === 0) motif(n, 'strings', 0, 0, 0.75, 0.5, 5, { dur: 1 }); else if (bar % 4 === 2) { n('strings', c[3] + 12, 0, 0.45, { dur: 2 }); n('strings', c[3] + 11, 2, 0.45, { dur: 2 }); }
    n('tick', 60, 1, 0.35); n('tick', 60, 3, 0.35);
    if (T > 0.4) { n('snare', 60, 1, 0.3); n('snare', 60, 3, 0.4); } if (T > 0.7) n('timp', c[0], 0, 0.8);
  } },
  truth: { bpm: 52, beats: 4, bar(n, bar, T) {
    const c = at([CH.Em, CH.C, CH.Am, CH.B7], bar);
    n('piano', c[0], 0, 0.4); n('piano', c[2], 1, 0.28); n('piano', c[3], 2, 0.25); n('piano', c[2] + 12, 3, 0.2);
    if (bar % 2 === 0) motif(n, 'piano', 12, 0, 0.75, 0.6);
    if (bar % 4 >= 2) pad(n, c.map(x => x + 12), 4.4, 0.3);
    if (bar % 8 >= 4 && bar % 2 === 1) n('voice', c[3] + 12, 0, 0.35, { dur: 4 });
    if (T > 0.4) n('low', c[0], 0, 0.6 * T, { dur: 4 });
  } },
  keeper1: { bpm: 96, beats: 4, bar(n, b, T, r) { keeper(n, b, T, r, 1); } },
  keeper2: { bpm: 112, beats: 4, bar(n, b, T, r) { keeper(n, b, T, r, 2); } },
  keeper3: { bpm: 128, beats: 4, bar(n, b, T, r) { keeper(n, b, T, r, 3); } },
  keeper4: { bpm: 70, beats: 4, bar(n, bar, T) { // the lights die; the Hush sings over great bells
    const c = at([CH.Em, CH.C, CH.Am, CH.B7], bar);
    n('low', c[0], 0, 0.8, { dur: 4.4 }); n('timp', c[0], 0, 0.6); for (let i = 0; i < 4; i++) n('tick', 60, i, 0.45);
    if (bar % 2 === 0) motif(n, 'voice', 0, 0, 0.75, 0.75, 5, { dur: 1.2 }); else { pad(n, c.map(x => x + 12), 4, 0.5); n('bigbell', c[0] + 12, 0, 0.55); }
    if (T > 0.5) for (let i = 0; i < 8; i++) n('pizz', c[0] + 12, i * 0.5, 0.35);
  } },
  letgo: { bpm: 48, beats: 4, bar(n, bar) {
    const c = at([CH.Cmaj, CH.G, CH.Am, CH.D, CH.Cmaj, CH.D, CH.G, CH.G], bar);
    pad(n, c, 4.6, 0.45); n('low', c[0], 0, 0.45, { dur: 4 });
    if (bar % 4 < 2) motif(n, bar % 8 < 4 ? 'voice' : 'musicbox', bar % 8 < 4 ? 0 : 12, 0, 0.75, 0.6, 5, { dur: 1.3 });
    else { n('voice', at([67, 66, 67, 71], bar >> 1), 0, 0.5, { dur: 4 }); n('bell', c[3] + 24, 2, 0.12); }
  } },
  dawn: { bpm: 66, beats: 4, bar(n, bar) {
    const c = at([CH.G, CH.Cmaj, CH.Em, CH.D, CH.G, CH.Cmaj, CH.D, CH.G], bar);
    pad(n, c, 4.3, 0.35); n('piano', c[0], 0, 0.45); [c[1], c[2], c[3], c[2] + 12].forEach((m, i) => n('piano', m, i + 0.5, 0.24));
    if (bar % 2 === 0) motif(n, 'musicbox', 12, 0, 0.75, 0.6); else { n('musicbox', 79, 0, 0.6); n('musicbox', 83, 1.5, 0.35); n('musicbox', 86, 2, 0.25); }
  } },
  credits: { bpm: 92, beats: 4, bar(n, bar, T, r) {
    const c = at([CH.G, CH.D, CH.Em, CH.Cmaj, CH.G, CH.D, CH.Cmaj, CH.D], bar);
    n('pizz', c[0], 0, 0.6); n('pizz', c[0] + 7, 2, 0.45); [1, 2, 3, 2, 1, 2, 3, 2].forEach((k, i) => n('piano', c[k] + 12, i * 0.5, 0.22 + (i % 4 ? 0 : 0.1)));
    if (bar % 8 < 4) { if (bar % 2 === 0) motif(n, 'musicbox', 12, 0, 0.5, 0.55); else n('musicbox', at([79, 78, 83, 81], bar >> 1), 0, 0.5); }
    else pad(n, c.map(x => x + 12), 4, 0.4);
    if (bar >= 8) { n('tick', 60, 1, 0.2); n('tick', 60, 3, 0.2); n('timp', c[0], 0, 0.22); }
  } },
};
