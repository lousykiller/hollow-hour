// Cutscenes as data: how long each one runs, and when each line and sound lands. Pure data, no imports.
// The sim reads `dur` (api.scene takes its length from here), the picture is in render/cine/stage/<id>.js, the words are in script.js.
// cues: [seconds, kind, key, options]
//   say    a line from script.js. options.who: a friend's id, for lines whose speaker is 'party'.
//   sfx    a sound. options {at:[x,y,z], vol, rate}
//   music  a track, until the scene ends (then the game's own music comes back)
//   shake  camera shake, key is the strength
//   if     options.if: 'shut' only when a friend nobody plays was left outside the gate
export const SCENES = {
  // The dare, the friends, and why they go in. Starts from black; ends as the players get control inside the gate.
  intro: {
    dur: 76.7, skip: true, wait: true, // wait: hold on black until every phone has loaded
    cues: [
      [0, 'music', 'explore1'], [0.3, 'sfx', 'wind_gust'], [0.9, 'sfx', 'engine_die', { at: [2, 1, 41.6] }],
      [2.6, 'say', 'in_van_1'], [7.8, 'say', 'in_van_2'], [14.2, 'sfx', 'step_snow', { at: [0.4, 0, 38] }],
      // Wren's phone, a few minutes ago
      [15.6, 'sfx', 'phone_rec'], [16.0, 'say', 'title_dare_1'], [20.0, 'say', 'title_dare_2'], [21.9, 'say', 'in_milo_laugh'], [25.3, 'say', 'title_dare_3'],
      [26.9, 'sfx', 'lights_buzz', { at: [0, 3, 18] }], [27.6, 'say', 'title_dare_4'], [28.6, 'sfx', 'door_creak', { at: [0, 1, 16] }], [30.6, 'sfx', 'phone_glitch'], [30.6, 'music', 'tension'],
      // the walkie
      [31.6, 'sfx', 'radio_on'], [31.9, 'say', 'a0_wren_in_1'], [39, 'say', 'a0_wren_in_2'], [42.9, 'say', 'in_dex_laugh'],
      [45.8, 'sfx', 'door_slam', { at: [0, 1, 16] }], [45.8, 'shake', 0.5], [46.5, 'sfx', 'radio_on'], [46.7, 'say', 'a0_wren_shut'],
      [48.1, 'sfx', 'lights_pop', { at: [-14, 6, 17], vol: 0.35 }], [48.9, 'sfx', 'lights_pop', { at: [12, 6, 17], vol: 0.4 }], [49.7, 'sfx', 'lights_pop', { at: [-4, 6, 17], vol: 0.45 }], [50.5, 'sfx', 'lights_pop', { at: [4, 2, 17], vol: 0.5 }],
      [50.9, 'say', 'in_sage_wrong'], [53.6, 'say', 'in_ivy_window'], [56, 'sfx', 'sting_soft'], [58.2, 'sfx', 'lights_pop', { at: [0, 7, 17], vol: 0.6 }],
      [58.8, 'say', 'in_dex_sister'], [61.7, 'say', 'a0_dex_going'], [62.7, 'sfx', 'torch_on'], [63.05, 'sfx', 'torch_on'], [63.4, 'sfx', 'torch_on'],
      // the gate
      [65.9, 'sfx', 'gate_creak', { at: [0, 1, 36] }], [66.7, 'sfx', 'gate_slam', { at: [0, 1, 36] }], [66.7, 'shake', 0.7], [67.7, 'say', 'in_gate', { if: 'shut' }],
      [71.7, 'sfx', 'clock_strike', { at: [0, 18, 9] }], [71.7, 'sfx', 'sting_mid'],
    ],
  },
};
/** Seconds a line is likely to take when no recording says otherwise. */
export const sayLen = text => 0.6 + text.length / 13;
export const cueAt = (k, id) => SCENES[k].cues.find(c => c[2] === id)?.[0];
