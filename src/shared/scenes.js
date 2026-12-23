// Cutscenes as data: how long each one runs, and when each line and sound lands. Pure data, no imports.
// The sim reads `dur` (api.scene takes its length from here), the picture is in render/cine/stage/<id>.js, the words are in script.js.
// cues: [seconds, kind, key, options]
//   say    a line from script.js. options.who: a friend's id, for lines whose speaker is 'party'. options.radio: heard over the walkie. options.over: seconds it may talk over the line before.
//   sfx    a sound. options {at:[x,y,z], vol, rate}
//   music  a track, until the scene ends (then the game's own music comes back). '' is silence
//   shake  camera shake, key is the strength
//   if     options.if: 'shut' only when a friend nobody plays was left outside the gate
export const SCENES = {
  // The dare, the friends, and why they go in. Starts from black; ends as the players get control inside the gate.
  intro: {
    dur: 44.4, skip: true, wait: true, // wait: hold on black until every phone has loaded
    cues: [
      // Wren's phone, a few minutes ago. No music, only what the phone heard. Milo is still laughing while she films the door.
      [0, 'music', ''], [0.6, 'sfx', 'phone_rec'], [0.6, 'sfx', 'wind_gust'], [1.1, 'say', 'title_dare_1'], [3.25, 'say', 'title_dare_2'], [5.5, 'say', 'title_dare_3'],
      [8.3, 'sfx', 'lights_buzz', { at: [0, 3, 18] }], [8.6, 'say', 'title_dare_4', { over: 1.4 }], [9.4, 'sfx', 'door_creak', { at: [0, 1, 16] }], [12.4, 'sfx', 'phone_glitch'], [12.4, 'music', 'tension'],
      // the dead van, and the walkie
      [13.0, 'sfx', 'engine_die', { at: [2, 1, 41.6], vol: 0.7 }], [13.5, 'say', 'in_van_1'], [17.15, 'sfx', 'radio_on'], [17.4, 'say', 'a0_wren_in_1', { radio: 1 }], [20.3, 'say', 'in_dex_laugh'],
      [22.3, 'sfx', 'door_slam', { at: [0, 1, 16], vol: 5 }], [22.3, 'shake', 0.5], [22.9, 'sfx', 'radio_on'], [23.1, 'say', 'a0_wren_shut', { radio: 1 }],
      [24.1, 'sfx', 'lights_pop', { at: [-14, 6, 17], vol: 0.35 }], [24.8, 'sfx', 'lights_pop', { at: [12, 6, 17], vol: 0.4 }], [25.5, 'sfx', 'lights_pop', { at: [-4, 6, 17], vol: 0.45 }], [26.2, 'sfx', 'lights_pop', { at: [4, 2, 17], vol: 0.5 }],
      [27.7, 'say', 'in_ivy_window'], [29.9, 'sfx', 'sting_soft'],
      [32.8, 'say', 'in_dex_sister'], [34.6, 'say', 'a0_dex_going'], [34.8, 'sfx', 'torch_on'], [35.05, 'sfx', 'torch_on'], [35.3, 'sfx', 'torch_on'],
      // the gate
      [36.8, 'sfx', 'gate_creak', { at: [0, 1, 36] }], [37.6, 'sfx', 'gate_slam', { at: [0, 1, 36], vol: 2.2 }], [37.6, 'shake', 0.7], [38.1, 'say', 'in_gate', { if: 'shut' }],
      [40.7, 'sfx', 'clock_strike', { at: [0, 18, 9], vol: 2.5 }], [40.7, 'sfx', 'sting_mid'],
    ],
  },
  // Everyone is in. The front door slams, the lamps go out, and the great clock says what time it is.
  title: {
    dur: 7.6,
    cues: [
      [0, 'music', ''], [0.15, 'sfx', 'door_creak', { at: [0, 1.5, 16] }], [1.5, 'sfx', 'door_slam', { at: [0, 1.5, 16], vol: 6 }], [1.5, 'shake', 0.9], [1.8, 'sfx', 'gasp', { vol: 0.6 }],
      [2.3, 'sfx', 'lights_pop', { at: [-6, 6, 11], vol: 0.5 }], [2.7, 'sfx', 'lights_pop', { at: [6, 6, 8], vol: 0.6 }],
      [4.0, 'sfx', 'clock_strike', { at: [0, 7, 0.5] }], [4.0, 'sfx', 'sting_mid'], [4.0, 'shake', 0.4], [6.7, 'sfx', 'whisper', { at: [2, 6, 14] }],
    ],
  },
};
/** Where the intro leaves each player: far enough in that the camera behind them is inside the gate too. */
export const START = { x: slot => (slot % 4) * 1.1 - 1.65, z: 32.7 };
/** Seconds a line is likely to take when no recording says otherwise. */
export const sayLen = text => 0.6 + text.length / 13;
export const cueAt = (k, id) => SCENES[k].cues.find(c => c[2] === id)?.[0];
