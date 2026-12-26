// Cutscenes as data: how long each one runs, and when each line and sound lands. Pure data; the only imports are how long the recordings are, and how long a pan goes round.
import { LINE_S } from './line_s.js';
import { PAN } from './panspin.js';
// The sim reads `dur` (api.scene takes its length from here), the picture is in render/cine/stage/<id>.js, the words are in script.js.
// cues: [seconds, kind, key, options]
//   say    a line from script.js. options.who: a friend's id, for lines whose speaker is 'party'. options.radio: heard over the walkie. options.over: seconds it may talk over the line before.
//          options.p: which friend says it (0 is the first), for their mouth. options.keep: whoever is still being heard goes on. options.quiet: only the caption
//   voice  a line from script.js that is only heard: no caption, and it stops nobody else
//   sfx    a sound. options {at:[x,y,z], vol, rate}
//   music  a recorded piece (audio/score.js), until the scene ends (then the game's own music comes back). '' is silence. options {fade: seconds, g: volume}.
//          The build pieces climb and stop dead: leave a second or two of nothing after them, before the hit
//   cue    a one-off from public/music (audio.cue). options like sfx
//   loop   a sound that goes on until the scene ends or the next loop cue. '' stops it
//   shake  camera shake, key is the strength
// free: the players keep their hands and feet. The scene plays in the room around them, and the camera is their own.
//   if     options.if: the line belongs to one telling only (holds, below): 'shut' a friend nobody plays was left outside the gate, 'ger' Gerald was found, 'noger' he was not, 'solo' one player, 'group' more than one, 'dex' somebody plays Dex, 'nodex' nobody does
/** Whether a cue's `if` is true tonight. q: { shut, ger, cast } */
export const holds = (w, q) => !w || !!{ shut: q.shut, ger: q.ger, noger: !q.ger, solo: q.cast.length < 2, group: q.cast.length > 1, dex: q.cast.includes('dex'), nodex: !q.cast.includes('dex') }[w];
const TW = [0, 2, -5]; // the middle of the workshop
/** When the film has run out: first who is still counting on it, and why. BETTER seconds. Then her shadow, her, his voice, his hand, and Wren. */
export const BETTER = 8.8;
const after = (s, t = s + BETTER) => [
  [s + 0.9, 'say', 'om_pip_better'],
  [t + 1.7, 'sfx', 'sting_soft'], [t + 3.2, 'loop', ''], [t + 3.3, 'music', 'build-3', { fade: 0.1, g: 0.9 }], // his voice comes in under the climb, which is over at t + 13.1
  [t + 5.6, 'say', 'a6_voice_ask_1'], [t + 9.0, 'say', 'a6_voice_ask_2'], [t + 14.0, 'say', 'a6_wren_move'], [t + 14.45, 'sfx', 'brass_punch', { at: TW }], [t + 14.45, 'shake', 1], [t + 14.5, 'sfx', 'sting_big'],
  [t + 15.7, 'say', 'a6_wren_shotgun', { if: 'nodex' }], [t + 15.7, 'say', 'a6_wren_shotgun_dex', { if: 'dex' }], [t + 21.4, 'sfx', 'floor_flip', { at: TW, vol: 1.6 }], [t + 21.4, 'shake', 0.8],
];
/** Her voice, back after a century. g: seconds made for Gerald, when he is there to hear it. */
const NAME = 2.6; // she has said Pip's name. The picture waits, and gives her back her own
const her = g => [
  [0, 'music', '', { fade: 0.4 }], [0.5, 'cue', 'silk'], [1.7, 'cue', 'needle'], [2.7, 'cue', 'string_taut'], [3.55, 'cue', 'string_fall'], [3.95, 'cue', 'inhale'], [5.0, 'say', 'a6_hush_pip', { who: 'odette' }],
  [6.4, 'music', 'odette', { g: 0.5, fade: 1.5 }], [6.7 + NAME, 'say', 'a6_hush_sorry_1'], [9.5 + NAME, 'say', 'a6_hush_sorry_2'], ...(g ? [[12.1 + NAME, 'say', 'ge_odette']] : []),
  [12.1 + NAME + g, 'say', 'a6_hush_door'], [14.6 + NAME + g, 'music', '', { fade: 1 }], [15.9 + NAME + g, 'sfx', 'house_groan'], [16.1 + NAME + g, 'shake', 0.35],
];
/** Gold: 1926, for a few seconds, where it happened. */
const gold = (dur, ...cues) => ({ dur, free: true, cues: [[0, 'music', 'theme-hum', { fade: 1.2, g: 0.55 }], ...cues] });
/** The van, on an ordinary morning. t: when the walkie has gone quiet, and the two tellings part. */
const van = (dur, ...cues) => ({ dur, skip: true, cues: [
  [0, 'music', 'dawn', { fade: 1.5, g: 0.5 }], [5.6, 'say', 'ep_lights_1', { if: 'shut' }], [7.5, 'say', 'ep_lights_2', { if: 'shut' }],
  [9.0, 'sfx', 'meow', { at: [3.4, 3, 41.4], vol: 0.5 }], [9.4, 'say', 'ep_van_pets_1'], [14.45, 'sfx', 'bark', { at: [2, 1.6, 41], vol: 0.35, rate: 1.5 }], [20.4, 'say', 'ep_van_pets_2'],
  [24.3, 'sfx', 'radio_on'], [24.7, 'say', 'ep_walkie', { radio: 1 }], ...cues,
] });
/** The Years: seconds before the rush begins, how long the rush is (the sky in render/world/timerace.js runs on it), and when a hand touches her sleeve. */
export const STORM = 5.4, LEAD = STORM + 9.5, RUSH = 28.4, // STORM: time moves, and the thunder from the first room gets here at last
   FOUND = LEAD + 26.6;
const late = (d, cues) => cues.map(([t, ...q]) => [+(t + d).toFixed(2), ...q]);
/** The title scene for whoever is playing (their characters, first friend first): who jokes, who asks who is still laughing, and so how long it takes. Times hang on the real length of each line. */
const TRIES = [4.1, 6.35, 9.0]; // when the second hand tries: the third is the hardest (shared/clocktry.js)
const MEET = 15.2, told = new Map(), S2 = x => Math.round(x * 100) / 100;
function tell(cast) {
  const c = cast?.length ? cast.slice(0, 4) : ['dex'], key = c.join(); if (told.has(key)) return told.get(key);
  const n = c.length, say = []; let t = MEET + 0.9;
  ['a', 'b', 'c'].slice(0, Math.max(1, Math.min(3, n === 3 ? 2 : n))).forEach((k, i) => { const id = `title_${k}_${c[i]}`; say.push([S2(t), 'say', id, { p: i }]); t += LINE_S[id] + 0.4; });
  // they crack up together, and stop one after another. Hers started underneath, and is still going. Then nothing; and while the camera looks for her on an empty balcony, once more, slower
  const laugh = S2(t), asks = n > 2 ? n - 1 : 0, who = S2(laugh + 3.95), rise = S2(who + (n > 1 ? LINE_S.title_who : LINE_S.title_alone) + 1.1), bolt = S2(rise + 7), dont = S2(bolt + 2.9), still = n > 1 ? 'host_dont' : 'host_dont_solo', shh = S2(dont + LINE_S[still] + 5.0 - LINE_S.host_dont); // he gets to the end of "Do not let her...", there is half a second of nothing, and then her
  const at = { meet: MEET, say: say.map(q => q[0]), laugh, stop: c.map((k, i) => S2(laugh + i * 0.22 + LINE_S['title_laugh_' + k])), who, asks, rise, bolt, dont, shh };
  const r = { skip: true, dur: S2(shh + 2.7), at, cues: [
    [0, 'music', ''], [0.15, 'sfx', 'door_creak', { at: [0, 1.5, 16] }], [1.5, 'sfx', 'door_slam', { at: [0, 1.5, 16], vol: 6 }], [1.5, 'shake', 0.9], [1.8, 'sfx', 'gasp', { vol: 0.6 }],
    [2.3, 'sfx', 'lights_pop', { at: [-6, 6, 11], vol: 0.5 }], [2.7, 'sfx', 'lights_pop', { at: [6, 6, 8], vol: 0.6 }],
    // the clock creaks and never ticks or strikes: the first tick of the night is in a5_wind
    [3.4, 'say', 'host_clock_1'], [4.1, 'music', 'clock', { fade: 0.05, g: 1.4 }], ...TRIES.map((x, i) => [x, 'sfx', 'clock_strain', { at: [0, 7, 0.5], vol: [0.6, 0.8, 1.3][i] }]), [10.6, 'cue', 'clock_lock'], [10.6, 'shake', 0.7],
    [11.7, 'say', 'host_clock_2'], [14.4, 'music', '', { fade: 0.6 }],
    ...say, ...c.map((k, i) => [S2(laugh + i * 0.22), 'voice', 'title_laugh_' + k, { p: i, vol: n > 1 ? 0.8 : 0.6 }]), [S2(laugh + 1.1), 'voice', 'hush_laugh', { vol: 1.3, wet: 0.2, dur: 2.95, fade: 0.15 }], [S2(laugh + 2.6), 'say', 'hush_laugh', { quiet: 1, tight: 1, secs: 1.4 }], [S2(rise + 3.3), 'voice', 'hush_laugh', { vol: 1.5, wet: 0.3, from: 2.95 }], [S2(rise + 3.4), 'say', 'hush_laugh', { quiet: 1, tight: 1, secs: 2.6 }],
    [who, 'say', n > 1 ? 'title_who' : 'title_alone', { who: c[asks], p: asks, keep: 1, over: 4 }],
    // the lightning stays in the glass, and the thunder does not come: it lands in The Years, at 3:08
    [rise, 'music', 'rise', { fade: 0.05, g: 1.4 }], [bolt, 'cue', 'bolt'], [bolt, 'shake', 0.5], [S2(bolt + 0.55), 'sfx', 'her_rush', { vol: 1.1 }], [S2(bolt + 2.35), 'shake', 0.35], [bolt, 'music', 'frozen', { fade: 0.05, g: 1.4 }],
    [dont, 'say', still], [shh, 'music', '', { fade: 0.05 }], [shh, 'say', 'hush_shh'],
  ].sort((a, b) => a[0] - b[0]) };
  told.set(key, r); return r;
}
/** Where the run from the cook leaves the party, by the night-light in the guest room: [x, z]. */
export const SAFE_AT = [[9.9, 12.6], [9.75, 15.0], [10.9, 13.0], [9.0, 14.7]];
/** Where Wren is put down there. */
export const WREN_AT = [10.5, 14.2];
/** In the kitchen, with the door shut on her. */
export const KITCHEN_AT = [[-15.0, -10.6], [-12.9, -10.7], [-15.7, -9.7], [-14.05, -9.3]];
/** And where they stand round the cook's table once he has sat down. */
export const TABLE_AT = [[-14.3, -10.9], [-14.0, -9.7], [-15.0, -10.1], [-15.1, -11.3]];
/** Where each fight leaves them: the one they beat, which way he or she looks (degrees), and the party. All [x, z]. */
export const AFTER = {
  nettle: { room: 'nursery', y: 5, foe: [-18.6, 6.4], yaw: 12, us: [[-15.6, 7.3], [-15.1, 8.6], [-14.6, 6.5], [-13.9, 7.7]] },
  thorne: { room: 'maze', y: 0, foe: [-13, -52.5], yaw: -60, us: [[-15.9, -51.7], [-14.6, -51.0], [-16.7, -52.9], [-13.4, -50.7]] },
  latch: { room: 'ballroom', y: 0, foe: [20, -18.4], yaw: 180, us: [[18.6, -9.3], [17.0, -10.4], [20.1, -8.6], [16.2, -11.8]] },
};
/** Where each of them is found the first time: [x, z]. */
export const MEET_AT = { nettle: [-21.5, 8], thorne: [-12.2, -55.1], suet: [-14, -16], latch: [20, -10] };
/** The first time the party meets a resident (render/cine/stage/meet.js): once a night (sim/foes/util.js, meet), then the game goes on where it was. */
const meet = (at, cues) => ({ skip: true, at, dur: at.end, cues: cues(at) });
/** The end of a run or a fight. us(t, n): the n-th friend, counted from the last, says they made it; a different friend and a different line every time. The last thing in every ending is a quiet shot of the friends, safe, for two seconds, with nobody talking (at.rest, or at.hold after the last line). */
/** Which of them somebody says when nobody else is playing: [after the run from the cook, alone; after the run with Wren, who is there to hear it]. */
const ALONE = { milo: [2, 0], sage: [1, 2], dex: [0, 1], ivy: [0, 1] };
const MADE = { milo: [3.5, 4.1, 4.3], sage: [2, 2.8, 2.4], dex: [3.5, 2.1, 4.5], ivy: [3.6, 1.9, 4.1] };
function over(at, cues) {
  const tell = cast => { const c = cast?.length ? cast.slice(0, 4) : ['dex'], us = (t, n) => { const i = (c.length * 4 - 1 - n) % c.length, k = c[i], r = c.length > 1 ? (n + i) % 3 : ALONE[k][n]; return [[S2(t), 'say', 'made_it_' + k, { p: i, r }]]; };
    const q = cues(at, us), end = q.reduce((m, [t, kind, id, o]) => kind === 'say' ? Math.max(m, t + (o?.secs ? o.secs : o?.r !== undefined ? MADE[c[o.p]][o.r] : LINE_S[id])) : m, 0); return { skip: true, at, cues: q, dur: S2(Math.max(end + (at.hold ?? 0.6), at.end || 0)) }; };
  return { tell, ...tell(['milo']) };
}
/** A scene as it is told tonight. Most are always the same; some depend on who is in the party (data.cast). */
export const sceneOf = (k, data) => SCENES[k]?.tell ? { ...SCENES[k], ...SCENES[k].tell(data?.cast) } : SCENES[k];
/** The party as a scene counts it: their characters, in the order they joined. */
export const castOf = players => Object.values(players).filter(p => p.st !== 'away').sort((a, b) => a.slot - b.slot).map(p => p.char);
/** The opening, moment by moment. Everything in it hangs on these: the sounds here, the picture in render/cine/stage/intro.js. */
const OPEN = {
  rec: 0.6, self: 3.0, walk: 5.1, round: 8.6, ajar: 11.3, tall: 13.75, tear: 14.2, // her phone: them, herself, off she goes, round to the house, the door, somebody in the hall
  van: 15.2, dark: [17.0, 17.9, 18.8, 19.9], signal: 20.7, // the windows
  faces: 23.4, radio: 24.2, pretty: 27.45, bit: 32.1, slam: 34.4, // along the friends
  shut: 35.25, ivy: 39.75, shape: 41.9, gone: 44.5, // in on the window
  sister: 46.2, going: 48.0, torch: 50.0, go: 50.4, gate: 53.6, turn: 55.0, title: 58.2, down: 61.3, end: 63.8, // one take, to the end
};
export const SCENES = {
  // The dare, the friends, and why they go in. Starts from black; ends as the players get control inside the gate.
  // Five long shots, and each one builds to something: the doorway, the last lit window, the slam, the shape behind the glass, the gate.
  intro: { skip: true, wait: true, at: OPEN, dur: OPEN.end, again: OPEN.gone + 0.7, /* everybody has watched it to the end before: begin on Dex */ // wait: hold on black until every phone has loaded
    cues: (at => [
      // Wren's phone, a few minutes ago, in one take. No music, only what the phone heard
      [0, 'music', ''], [at.rec, 'sfx', 'phone_rec'], [at.rec, 'sfx', 'wind_gust'], [at.rec + 0.35, 'say', 'title_dare_1'], [at.self + 0.35, 'say', 'title_dare_2'], [at.walk + 0.5, 'say', 'title_dare_3'],
      [at.walk + 0.6, 'cue', 'snow_steps', { vol: 0.7, rate: 1.1 }], [at.round + 0.5, 'cue', 'snow_steps', { vol: 0.9, rate: 1.35 }], [at.round + 1.0, 'say', 'title_dare_4', { over: 1.4 }], [at.ajar - 0.2, 'sfx', 'lights_buzz', { at: [0, 3, 18] }], [at.ajar, 'sfx', 'door_creak', { at: [0, 1, 16] }], [at.tear - 0.55, 'cue', 'inhale', { at: [0, 1.6, 13] }], [at.tear, 'sfx', 'phone_glitch'],
      // now. The headlamps die, and then the house, one row of windows after another, until there is one
      [at.van + 0.2, 'sfx', 'wind_gust'], [at.van + 0.5, 'sfx', 'engine_die', { at: [2, 1, 41.6], vol: 0.8 }], [at.van + 0.9, 'music', 'dread', { fade: 1.5, g: 0.8 }],
      ...at.dark.flatMap((t, i) => [[t, 'sfx', 'clunk', { at: [[-8, 5, 36], [8, 5, 36], [0, 2, 36], [0, 8, 36]][i], vol: 2 + i * 0.5, rate: 0.9 - i * 0.09 }], [t + 0.03, 'sfx', 'lights_pop', { at: [[-8, 5, 36], [8, 5, 36], [0, 2, 36], [0, 8, 36]][i], vol: 0.7 }]]), [at.dark[3] + 0.1, 'sfx', 'house_groan', { at: [0, 6, 36], vol: 1.4 }], [at.dark[3], 'shake', 0.3], // each one lower and closer than the last
      [at.signal, 'say', 'in_van_1'],
      // along their faces, while she talks. Dex finds it funny; Ivy is looking at something else
      [at.radio, 'sfx', 'radio_on'], [at.radio + 0.3, 'say', 'a0_wren_in_1', { radio: 1 }], [at.pretty - 0.4, 'music', 'theme-box', { fade: 1.6, g: 0.32 }], [at.pretty, 'say', 'a0_wren_in_2', { radio: 1 }], [at.bit, 'say', 'in_dex_laugh'], [at.slam - 0.7, 'music', '', { fade: 0.6 }],
      // the slam. One slow move from behind their backs to the one lit window; the climb is over as the shape in it moves, and then there is nothing
      [at.slam, 'sfx', 'door_slam', { at: [0, 1, 16], vol: 6 }], [at.slam, 'shake', 0.6], [at.slam + 0.75, 'sfx', 'radio_on'], [at.shut, 'say', 'a0_wren_shut', { radio: 1 }], [at.shape - 6.05, 'music', 'build-2', { fade: 0.1, g: 0.85 }],
      [at.ivy, 'say', 'in_ivy_window'], [at.shape, 'sfx', 'sting_soft'],
      // why they go in; the lights; the gate; and round behind them to the house, without a cut, into the players' own hands
      [at.sister - 1.0, 'music', 'theme-hum', { fade: 0.8, g: 0.6 }], [at.sister, 'say', 'in_dex_sister'], [at.going, 'say', 'a0_dex_going'], ...[0, 0.32, 0.64].map(d => [at.torch + d, 'sfx', 'torch_on']),
      [at.go + 0.3, 'cue', 'snow_steps', { at: [0, 0.3, 35], vol: 1.6, rate: 1.1 }], [at.gate - 1.6, 'music', '', { fade: 0.8 }], [at.gate - 0.85, 'sfx', 'gate_creak', { at: [0, 1, 36] }], [at.gate, 'sfx', 'gate_slam', { at: [0, 1, 36], vol: 2.4 }], [at.gate, 'cue', 'iron_gate', { at: [0, 1, 36], vol: 0.8 }], [at.gate, 'shake', 0.8], [at.gate + 0.45, 'say', 'in_gate', { if: 'shut', tight: 1 }],
      [at.turn + 0.7, 'sfx', 'wind_gust', { vol: 1.3 }], [at.title, 'cue', 'clock_lock'], [at.title, 'sfx', 'sting_mid'], [at.title, 'shake', 0.4], [at.title + 0.25, 'music', 'theme-house', { fade: 0.2 }],
    ].map(([t, ...q]) => [S2(t), ...q]).sort((a, b) => a[0] - b[0]))(OPEN),
  },
  // Everyone is in. The front door slams, the lamps go out, and the great clock says what time it is. Then the friends, one laugh too many, and her.
  title: { tries: TRIES, tell, ...tell(['sage', 'ivy', 'milo', 'dex']) }, // the longest telling. sceneOf() gives the one for tonight's party
  // It is over, and why (render/cine/stage/over.js). The run from the cook: nobody lets go of the door, and he goes back to his stove.
  over_cook_run: over({ slam: -2.25, hall: 2.4, goes: 4.9, safe: 7.1, hold: 2.1 }, (at, us) => [ // they have held the door against him themselves (sim/foes/chase.js), so it begins in the quiet after his last push
    [0, 'music', '', { fade: 0.3 }], [1.3, 'sfx', 'suet_sniff', { at: [5.8, 1.6, 14.1], vol: 0.6 }],
    [at.hall + 0.3, 'say', 'c2_suet_stuck'], [at.safe, 'music', 'safe', { fade: 0.8, g: 0.8 }], ...us(at.safe + 0.7, 0),
  ]),
  // The fight with him: no strings left. The lamps come up, he goes to his own table, and sits down. No jokes after this one: it is his moment
  over_cook: over({ up: 3.0, lamps: 3.3, sits: 8.2, rest: S2(12 + LINE_S.a2_suet_sit_2), hold: 2.6 }, at => [
    [0, 'music', '', { fade: 0.4 }], [0.35, 'cue', 'cleaver_steel', { at: [-13.6, 0.1, -17], vol: 0.8 }], [1.5, 'sfx', 'suet_grunt', { at: [-14.5, 1, -17.5], vol: 0.7 }], [at.lamps, 'sfx', 'lights_buzz', { at: [-14, 4, -14] }], [at.lamps + 0.5, 'music', 'safe', { fade: 1.2, g: 0.8 }],
    [at.sits + 0.5, 'say', 'a2_suet_sit_1'], [at.sits + 3.5, 'say', 'a2_suet_sit_2'],
  ]),
  // The first chase: the key turned, and the kitchen door swings to in front of her. Safe. But not alone in there: this is the cook's entrance too, so nothing else has to stop the game for him
  over_first: over({ slam: 1.9, quiet: 4.4, knife: 9.6, see: 10.9, hears: 12.2, him: 12.9, round: 15.1, end: 18.1 }, at => [
    [0, 'music', '', { fade: 0.2 }], [0.1, 'sfx', 'hush_glide', { at: [-14, 1.5, -4], vol: 1.4 }], [at.slam, 'sfx', 'door_slam', { at: [-14, 1.4, -8], vol: 3.5 }], [at.slam, 'shake', 0.5], [at.slam + 0.8, 'sfx', 'hush_hum', { at: [-14, 1.6, -6.5], vol: 0.9 }],
    [at.quiet, 'say', 'c1_safe'], ...[0, 0.75, 1.5, 2.2].map((d, i) => [S2(at.knife + d), 'sfx', 'cleaver_stick', { at: [-14, 1, -17], vol: [0.8, 0.6, 0.65, 0.7][i], rate: 1 - i * 0.03 }]), // and then he stops chopping
    [at.hears + 0.15, 'sfx', 'suet_sniff', { at: [-14, 2, -16] }], [at.him, 'say', 'a2_suet_hears', { r: 2, secs: 5.2 }],
  ]),
  // Nanny Nettle: nobody is looking at her, and she stays where she is. Then she turns to the empty chair
  over_nettle: over({ away: 2.8, back: 5.2, bow: 6.9, rest: 11.1, end: 13.5 }, at => [
    [0, 'music', '', { fade: 0.4 }], [0.3, 'cue', 'winding', { at: [-17.2, 6, 15], vol: 0.6 }], [at.away + 0.9, 'cue', 'neck_turn', { at: [-18.6, 6.4, 6.4], vol: 0.7 }], [at.bow, 'sfx', 'lights_buzz', { at: [-17, 9, 8] }], [at.bow + 0.2, 'cue', 'silk', { at: [-18.6, 5.8, 6.4], vol: 0.8 }], [at.bow + 0.4, 'music', 'safe', { fade: 1.2, g: 0.8 }], [at.bow + 2.6, 'cue', 'neck_turn', { at: [-18.6, 6.4, 6.4], vol: 0.6 }],
  ]),
  // The run with Wren. She does not pound on the door
  over_carry: over({ slam: 1.75, hall: 3.5, shh: 5.3, goes: 7.2, safe: 9.3, hold: 2.1 }, (at, us) => [
    [0, 'music', '', { fade: 0.3 }], [0.1, 'sfx', 'hush_glide', { at: [1, 1.5, 14], vol: 1.4 }], [at.slam, 'sfx', 'door_slam', { at: [7, 1.4, 14.1], vol: 4 }], [at.slam, 'shake', 0.6], [at.hall + 0.4, 'sfx', 'far_scratch', { at: [6.8, 1.4, 14.1], vol: 1.2 }], [at.shh, 'voice', 'hush_shh'], [at.goes + 0.3, 'sfx', 'hush_hum', { at: [4, 1.6, 12], vol: 0.9 }],
    [at.safe, 'music', 'safe', { fade: 0.8, g: 0.8 }], ...us(at.safe + 0.7, 1),
  ]),
  // Mr. Thorne: the light holds him, and he lets them be
  over_thorne: over({ drop: 0.8, goes: 3.2, rest: 9.4, end: 11.9 }, at => [
    [0, 'music', '', { fade: 0.4 }], [at.drop, 'cue', 'shears', { at: [-11.6, 0.6, -54.6], vol: 0.9 }], [at.goes, 'cue', 'snow_steps', { at: [-12.4, 0.2, -53.6], vol: 0.8 }], [at.goes + 0.6, 'cue', 'hedge_breath', { at: [-20, 1.5, -56], vol: 0.7 }], [at.goes + 1, 'music', 'safe', { fade: 1.2, g: 0.8 }],
  ]),
  // Mr. Latch: the waltz runs down, and he goes and waits at the door
  over_latch: over({ lamps: 2.8, goes: 5.0, rest: 12.2, end: 14.6 }, at => [
    [0, 'music', '', { fade: 1.4 }], [0.4, 'cue', 'winding', { at: [20, 2, -10], vol: 0.7 }], [1.8, 'cue', 'hangers', { at: [20, 1.5, -10], vol: 0.8 }], [at.lamps, 'sfx', 'lights_buzz', { at: [20, 6, -10] }], [at.lamps + 0.4, 'music', 'safe', { fade: 1.2, g: 0.8 }], [at.goes, 'cue', 'waltz_feet', { at: [20, 0.2, -13], vol: 0.7 }],
  ]),
  // Back to the cook, on tiptoe. A pan goes round on its rim for ages (shared/panspin.js), and stops, and he has not heard it over his own ladle. Then somebody's stomach
  cook_again: meet({ tread: 2.4, near: 2.95, faces: 5.0, still: 2.4 + PAN.dur, growl: 8.6, whose: 9.35, cook: 11.0, round: 11.2, say: 11.4, lamps: 13.7, end: 15.3 }, at => [
    [0, 'music', '', { fade: 0.4 }], [0.3, 'cue', 'ladle', { at: [-14, 1.4, -17], vol: 0.9 }], [at.tread, 'sfx', 'pan_spin', { at: [-13.7, 0.2, -9.7], vol: 1 }], [at.tread + 0.1, 'sfx', 'small_gasp', { vol: 0.7 }], [4.2, 'cue', 'ladle', { at: [-14, 1.4, -17], vol: 0.7 }],
    [at.growl, 'cue', 'stomach', { at: [-14.2, 1, -9.8], vol: 1.6 }], [at.say, 'say', 'a2_suet_hears', { r: 1, secs: 3.3 }], [at.lamps, 'sfx', 'lights_buzz', { at: [-14, 4, -14], vol: 0.8 }], // every lamp in the kitchen catches, and there they all stand
  ]),
  // Nanny Nettle, before "Stand by your beds"
  meet_nettle: meet({ pass: 2.9, turn: 3.3, back: 3.9, say: 4.6, end: 8.2 }, at => [
    [0, 'music', '', { fade: 0.6 }], [0.3, 'cue', 'winding', { at: [-21.5, 6, 8], vol: 0.6 }], [at.turn, 'cue', 'neck_turn', { at: [-21.5, 6.4, 8], vol: 1 }], [at.back + 0.4, 'sfx', 'nettle_stop', { at: [-21.5, 6.4, 8] }], [at.say, 'say', 'a3_nettle_wake'],
  ]),
  // Mr. Thorne, before he has found anybody
  meet_thorne: meet({ found: 2.6, stop: 3.3, say: 4.1, end: 8.3 }, at => [
    [0, 'music', '', { fade: 0.8 }], [0.1, 'cue', 'shears', { at: [-12.2, 1, -57], vol: 0.9 }], [1.2, 'sfx', 'thorne_sniff', { at: [-12.2, 0.5, -57] }], [2.5, 'sfx', 'thorne_sniff', { at: [-12.2, 0.5, -56.5] }], [at.stop, 'cue', 'lantern', { at: [-12.2, 2, -56], vol: 0.8 }], [at.say, 'say', 'a4_thorne_mutter', { r: 1, secs: 4.2 }],
  ]),
  // Mr. Latch, before he announces them
  meet_latch: meet({ stop: 3.5, turn: 4.0, say: 4.8, end: 8.2 }, at => [
    [0, 'music', 'waltz', { fade: 0.3, g: 0.8 }], [0.2, 'cue', 'waltz_feet', { at: [20, 0.2, -10], vol: 0.8 }], [at.stop, 'music', '', { fade: 0.05 }], [at.stop, 'cue', 'hangers', { at: [20, 1.5, -10], vol: 0.8 }], [at.turn + 0.1, 'sfx', 'latch_ahem', { at: [20, 1.8, -10] }], [at.say, 'say', 'a5_latch_mutter', { r: 3, secs: 3.0 }],
  ]),
  // The lever goes over and the house wakes, window by window. Somebody was standing in the dark with them.
  power: {
    dur: 11.9, skip: true,
    cues: [
      [0, 'music', '', { fade: 0.3 }], [0.1, 'sfx', 'clunk', { at: [-14, -3.6, 7.6] }], [0.7, 'sfx', 'lights_buzz', { at: [-14, -3.6, 7.6] }],
      [2.2, 'sfx', 'power', { at: [0, 4, 20] }], [2.2, 'shake', 0.35], [2.6, 'sfx', 'clunk', { at: [-12, 5, 18] }], [3.0, 'sfx', 'clunk', { at: [10, 5, 18], rate: 0.9 }], [3.4, 'sfx', 'clunk', { at: [0, 8, 18], rate: 0.8 }], [3.9, 'sfx', 'clock_strain', { at: [0, 18, 9], vol: 1.4 }],
      [3.7, 'sfx', 'radio_on'], [4.0, 'say', 'a2_power_wren', { radio: 1 }],
      [8.2, 'sfx', 'lights_pop', { at: [-14, -2, 6], vol: 0.3 }], [8.8, 'sfx', 'lights_pop', { at: [-17, -2, 6], vol: 0.3 }], [9.8, 'cue', 'stomach', { at: [-20.4, -3.4, 6.2] }], // and then nothing at all
    ],
  },
  // The film runs on into tonight. The first is for a party the Hush has caught, the second for one she never touched.
  odette: { dur: 17 + NAME, skip: true, cues: her(0) },
  odette_ger: { dur: 23 + NAME, skip: true, cues: her(6) },
  lift: { dur: 16.8, skip: true, cues: [
    [0, 'music', '', { fade: 0.5 }], [0.1, 'sfx', 'crank'], [0.7, 'sfx', 'gear_grind', { vol: 0.5 }], [2.2, 'sfx', 'gear_grind', { vol: 0.45, rate: 0.9 }], [3.5, 'sfx', 'clock_unlock'], [3.9, 'sfx', 'servant_bell'], [4.4, 'sfx', 'gate_creak', { vol: 0.6 }],
    [5.2, 'cue', 'pendulum'], [6.6, 'sfx', 'clock_strike', { vol: 0.8 }], [6.7, 'cue', 'strings_all'], [6.7, 'shake', 0.25], [7.7, 'say', 'a7_keeper_start_1'],
  ] },
  wren_found: { dur: 9.4, free: true, cues: [
    [0, 'music', '', { fade: 0.4 }], [0.1, 'sfx', 'door_creak', { at: [-22.4, 6, -3.4] }], [1.3, 'say', 'a3_wren_found_1'], [4.5, 'music', 'safe', { fade: 1, g: 0.6 }], [4.7, 'say', 'a3_wren_found_2'], [5.6, 'sfx', 'cloth', { at: [-21.4, 6, -3.4] }],
  ] },
  replay_suet: gold(10.5, [2.6, 'say', 'mem_suet']),
  replay_nettle: gold(16, [1.6, 'say', 'mem_nettle'], [10.0, 'sfx', 'small_gasp', { at: [-17.6, 6, 10], vol: 0.35 }]),
  replay_thorne: gold(12, [1.8, 'say', 'mem_thorne'], [6.6, 'sfx', 'engine_die', { at: [-14.5, 1, -44], vol: 0.3, rate: 1.2 }]),
  replay_latch: gold(14, [1.2, 'say', 'mem_latch']),
  // A hundred years come back at once. The sky does the counting (render/world/timerace.js): it lands on one still morning at 23.5 s. The music is the score's own.
  // Before it, in the quiet, somebody gets to a hundred; and when it has stopped, she is found.
  years: { dur: FOUND + 24, skip: true, cues: [
    [0.35, 'cue', 'thunder_late'], [1.9, 'shake', 0.3],
    ...late(STORM, [[1.65, 'say', 'om_hundred'], [4.4, 'sfx', 'small_gasp', { at: [-2.7, 21, -23] }], [7.1, 'say', 'om_ready']]),
    ...late(LEAD, [
    [0.7, 'say', 'yr_odette_hold'], [5.4, 'say', 'yr_wren_sun', { over: 0.7 }],
    [12.4, 'say', 'yr_gerald', { if: 'ger' }],
    ...[12.0, 13.6, 15.2, 16.8, 18.2].map(t => [t, 'sfx', 'knock', { if: 'noger', at: [-9, 17, -20], vol: 0.8 }]), [12.4, 'say', 'yr_knock_1', { if: 'noger' }], [19.4, 'say', 'yr_knock_2', { if: 'noger' }],
    [20.4, 'say', 'yr_pip_nine_1'], [24.3, 'say', 'yr_pip_nine_2'],
    ]),
    ...late(FOUND, [[1.2, 'say', 'om_found'], [3.7, 'say', 'om_pip_found'], [4.2, 'music', 'dawn', { fade: 2.5, g: 0.4 }], [9.5, 'say', 'a7_odette_laugh'], [12.6, 'say', 'om_pip_stop'], [15.4, 'cue', 'string_fall', { vol: 0.6 }], [18.6, 'say', 'a7_odette_onemore']]),
  ] },
  // Somebody held on. Everyone in their place, for ever; and then somebody else's dare.
  minute: { dur: 27.4, skip: true, cues: [
    [0.8, 'say', 'end_stay_1'], [4.8, 'say', 'end_stay_2'], [9.0, 'sfx', 'clock_strike', { vol: 0.5 }], [11.3, 'sfx', 'clock_strike', { vol: 0.7, rate: 0.8 }], [13.7, 'say', 'om_again'], [20.4, 'say', 'end_stay_kid', { radio: true }], [24.2, 'say', 'end_stay_voice'], [26.8, 'sfx', 'door_slam', { at: [0, 1.5, 15] }],
  ] },
  // She asked for it to be over, and he puts it down.
  morning: { dur: 65.6, skip: true, cues: [
    [0, 'music', 'dawn', { fade: 2.5, g: 0.5 }], [1.6, 'say', 'a7_pip_sleepy'], [7.6, 'say', 'a7_keeper_long'], [11.2, 'say', 'a7_pip_long'], [19.2, 'say', 'a7_keeper_sorry'], [26.2, 'say', 'a7_pip_minute'], [29.6, 'cue', 'string_fall', { vol: 0.7 }],
    [32.2, 'say', 'a7_pip_pets'], [44.2, 'say', 'a7_pip_wren'], [53.8, 'say', 'a7_keeper_goodnight'], [57.6, 'say', 'a7_odette_morning'],
  ] },
  // Two endings. Somebody has been waiting at that gate since 1986; or nobody found him, and there is one more light on.
  home: van(57.2, [28.4, 'music', 'dawn', { fade: 1, g: 0.35 }], [29.2, 'say', 'ep_donna_1'], [31.6, 'say', 'ep_donna_2'], [36.4, 'say', 'ep_donna_3'], [40.8, 'say', 'ep_donna_4'], [43.8, 'say', 'ep_donna_5'], [47.8, 'sfx', 'cloth', { at: [-0.9, 1.2, 43.6] }], [47.6, 'music', 'dawn', { fade: 1, g: 0.75 }], [52.0, 'say', 'ep_donna_6']),
  van: van(41.2, [27.6, 'music', '', { fade: 2 }], [29.6, 'say', 'ep_window'], [37.8, 'sfx', 'lights_pop', { at: [0, 12.4, 16], vol: 0.5 }]),
  truth: { dur: 50, skip: true, cues: [
    [0, 'music', '', { fade: 0.6 }], [0.5, 'loop', 'projector'], [0.7, 'sfx', 'drag'], [1.1, 'say', 'a6_replay_1'], [5.1, 'sfx', 'drag'], [5.4, 'say', 'a6_replay_2'], [10.6, 'sfx', 'drag'], [11.0, 'say', 'a6_replay_3'], ...after(16.2),
  ] },
  truth_free: { dur: 40.3, skip: true, cues: [
    [0, 'music', '', { fade: 0.6 }], [0.5, 'loop', 'projector'], [1.3, 'say', 'a6_replay_none', { if: 'group' }], [1.3, 'say', 'a6_replay_none_solo', { if: 'solo' }], [2.5, 'sfx', 'brass_punch', { vol: 0.5 }], ...after(6.5),
  ] },
};
/** Where the intro leaves each player: far enough in that the camera behind them is inside the gate too. */
export const START = { x: slot => (slot % 4) * 1.1 - 1.65, z: 32.7 };
/** Where One More stands in the tower and counts, with its face to the east wall, until the night can move. */
export const ONE_MORE = { x: 9.7, y: 20, z: -24.4, yaw: -Math.PI / 2 };
/** Where the epilogue leaves everybody: in front of the van, in the order they joined. */
export const VAN_SPOT = [[-2.0, 40.5], [-2.75, 39.7], [-2.6, 41.4], [-3.4, 40.6]];
/** Seconds a line is likely to take when no recording says otherwise. */
export const sayLen = text => 0.6 + text.length / 13;
export const cueAt = (k, id) => SCENES[k].cues.find(c => c[2] === id)?.[0];
