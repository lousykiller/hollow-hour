// Cutscenes as data: how long each one runs, and when each line and sound lands. Pure data, no imports.
// The sim reads `dur` (api.scene takes its length from here), the picture is in render/cine/stage/<id>.js, the words are in script.js.
// cues: [seconds, kind, key, options]
//   say    a line from script.js. options.who: a friend's id, for lines whose speaker is 'party'. options.radio: heard over the walkie.
//   sfx    a sound. options {at:[x,y,z], vol, rate}
//   music  a track, until the scene ends (then the game's own music comes back). '' is silence
//   shake  camera shake, key is the strength
//   if     options.if: 'shut' only when a friend nobody plays was left outside the gate
export const SCENES = {
  // The dare, the friends, and why they go in. Starts from black; ends as the players get control inside the gate.
  intro: {
    dur: 44.9, skip: true, wait: true, // wait: hold on black until every phone has loaded
    cues: [
      // Wren's phone, a few minutes ago. No music, only what the phone heard.
      [0, 'music', ''], [0.6, 'sfx', 'phone_rec'], [0.6, 'sfx', 'wind_gust'], [1.1, 'say', 'title_dare_1'], [4.9, 'say', 'title_dare_2'], [7.4, 'say', 'title_dare_3'],
      [9.7, 'sfx', 'lights_buzz', { at: [0, 3, 18] }], [9.8, 'say', 'title_dare_4'], [10.6, 'sfx', 'door_creak', { at: [0, 1, 16] }], [13.3, 'sfx', 'phone_glitch'], [13.3, 'music', 'tension'],
      // the dead van, and the walkie
      [14.0, 'sfx', 'engine_die', { at: [2, 1, 41.6], vol: 0.7 }], [14.4, 'say', 'in_van_1'], [18.1, 'sfx', 'radio_on'], [18.3, 'say', 'a0_wren_in_1', { radio: 1 }], [22.1, 'say', 'in_dex_laugh'],
      [24.0, 'sfx', 'door_slam', { at: [0, 1, 16] }], [24.0, 'shake', 0.5], [24.5, 'sfx', 'radio_on'], [24.7, 'say', 'a0_wren_shut', { radio: 1 }],
      [25.7, 'sfx', 'lights_pop', { at: [-14, 6, 17], vol: 0.35 }], [26.4, 'sfx', 'lights_pop', { at: [12, 6, 17], vol: 0.4 }], [27.1, 'sfx', 'lights_pop', { at: [-4, 6, 17], vol: 0.45 }], [27.8, 'sfx', 'lights_pop', { at: [4, 2, 17], vol: 0.5 }],
      [28.6, 'say', 'in_ivy_window'], [30.6, 'sfx', 'sting_soft'], [32.7, 'sfx', 'lights_pop', { at: [0, 7, 17], vol: 0.6 }],
      [33.0, 'say', 'in_dex_sister'], [35.6, 'say', 'a0_dex_going'], [35.9, 'sfx', 'torch_on'], [36.15, 'sfx', 'torch_on'], [36.4, 'sfx', 'torch_on'],
      // the gate
      [38.1, 'sfx', 'gate_creak', { at: [0, 1, 36] }], [38.9, 'sfx', 'gate_slam', { at: [0, 1, 36] }], [38.9, 'shake', 0.7], [39.4, 'say', 'in_gate', { if: 'shut' }],
      [41.8, 'sfx', 'clock_strike', { at: [0, 18, 9] }], [41.8, 'sfx', 'sting_mid'],
    ],
  },
};
/** Seconds a line is likely to take when no recording says otherwise. */
export const sayLen = text => 0.6 + text.length / 13;
export const cueAt = (k, id) => SCENES[k].cues.find(c => c[2] === id)?.[0];
