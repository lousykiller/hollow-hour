// Where the story stands just before each scene, for the tests that play one in the built game.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
export const chrome = () => pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const gold = (id, step, spot, flag, dx, dz, yaw) => `a => { a.goto('${step}'); a.api.state.flags.${flag} = 1; const z = a.api.state.puz.case.${id}; z.truth = 1; z.replay = 0; a.at('${spot}', ${dx}, ${dz}, ${yaw}); setTimeout(() => a.use('cases:replay'), 4500); }`;
export const BEFORE = {
  truth: a => { const s = a.api.state, me = Object.keys(s.players)[0]; a.goto('a6_film'); a.at('ws_projector', 0, 1.2); s.catches.push({ pid: me, by: 'hush', room: 'foyer', x: 1.6, y: 0, z: 10.4, t: 300 }, { pid: me, by: 'hush', room: 'parlor', x: -13.4, y: 0, z: 10.2, t: 420 }); s.flags.film_done = 1; },
  truth_free: a => { const s = a.api.state; a.goto('a6_film'); a.at('ws_projector', 0, 1.2); s.catches.length = 0; s.flags.film_done = 1; }, // she never caught anybody
  'truth:hand': a => { a.goto('a6_film'); a.at('ws_projector', 0, 1.2); const h = a.api.anchors.nu_hide; a.api.scene('truth', undefined, { c: [{ pid: Object.keys(a.api.state.players)[0], by: 'longhand', room: 'nursery', x: h.x, y: h.y, z: h.z, t: 500 }] }); }, // the white glove is all there is
  odette: a => { const s = a.api.state; a.goto('a6_give'); a.at('ws_hush', 0, -1.6); s.flags.giver = Object.keys(s.players)[0]; s.flags.hush_voice = 1; },
  lift: a => { a.goto('a6_fold'); a.at('ws_hush', 0, -1.6); a.api.state.flags.fold_done = 1; },
  // in the room: the player stands about 3 m off, looking, and touches the thing
  replay_suet: gold('suet', 'a2_soup', 'ki_soup', 'suet_calm', -1.4, 0.6, 1.0), replay_nettle: gold('nettle', 'a3_nettle', 'nu_rocker', 'nettle_calm', 2.2, 0.4, 2.2),
  replay_thorne: gold('thorne', 'a4_chase', 'mz_sundial', 'thorne_calm', 0.6, 2.0, 0.4), replay_latch: gold('latch', 'a5_latch', 'ba_door', 'latch_pinned', 0.2, 2.6, 0),
  wren_found: "a => { a.goto('a3_wren'); a.at('pr_wardrobe', 2.0, 0, Math.PI / 2); setTimeout(() => a.use('wren:open'), 2500); }",
  years: a => { a.goto('a7_letgo'); a.at('to_hand', 0, 3); a.api.state.flags.dawn = 1; a.api.scene('years'); }, morning: a => { a.goto('a7_letgo'); a.at('to_hand', 0, 3); a.api.state.flags.dawn = 1; a.api.scene('morning'); },
  minute: a => { a.goto('a7_letgo'); a.at('to_hand', 0, 3); a.goto('end_minute'); },
  home: a => { const F = a.api.state.flags; F.gerald_found = F.morning = 1; a.api.state.npcs.gerald = { kind: 'gerald', x: 1, y: 0, z: 18, yaw: 0, mode: 'idle' }; a.api.lightsAll('dawn'); a.place('sp_foyer'); a.goto('end'); }, van: a => { const F = a.api.state.flags; F.morning = F.power_on = 1; delete F.gerald_found; for (const k of ['epilogue', 'credits', 'attic_out']) delete F[k]; for (const k of ['gerald', 'donna']) delete a.api.state.npcs[k]; a.api.lightsAll('dawn'); a.goto('end'); },
  title: a => { a.goto('a0_enter'); a.place('sp_foyer'); },
  over_cook_run: a => { a.api.state.flags.power_on = 1; a.goto('a2_chase'); a.at('c2_end', 0, 0); a.api.state.flags.cook_done = 1; },
  over_first: a => { a.goto('a1_hunt'); a.at('c1_end', 0, 0); a.api.state.flags.hunt1_done = a.api.state.flags.kitchen_open = 1; },
  over_carry: a => { a.api.state.flags.power_on = 1; a.goto('a3_carry'); a.at('c3_end', 0, 0); a.api.state.flags.carry_done = 1; },
  over_nettle: a => { a.api.state.flags.power_on = 1; a.goto('a3_nettle'); a.at('nu_rocker', 3, 2); setTimeout(() => { a.api.state.flags.nettle_calm = 1; }, 1500); },
  over_thorne: a => { a.api.state.flags.power_on = 1; a.api.state.puz.lamps.lit.fill(true); a.goto('a4_chase'); a.at('mz_sundial', 1, 2); setTimeout(() => { a.api.state.flags.thorne_calm = 1; }, 1500); },
  over_latch: a => { a.api.state.flags.power_on = 1; a.api.state.flags.meet_latch = 1; a.goto('a5_latch'); a.at('ba_latch', -2, 3); setTimeout(() => { a.api.state.flags.latch_pinned = 1; }, 1500); },
  meet_nettle: a => { a.api.state.flags.power_on = 1; for (const k of ['meet_nettle', 'nettle_met', 'lesson_nettle']) delete a.api.state.flags[k]; a.goto('a3_nettle'); a.at('nu_rocker', 3, 2); setTimeout(() => { const B = a.api.state.boss; if (B) B.t = 8; }, 2000); },
  meet_thorne: a => { a.api.state.flags.power_on = 1; for (const k of ['meet_thorne', 'lesson_thorne']) delete a.api.state.flags[k]; a.goto('a4_lamps'); a.at('mz_sundial', 1, 2); a.api.state.stepT = 12; },
  meet_latch: a => { a.api.state.flags.power_on = 1; for (const k of ['meet_latch', 'latch_met', 'lesson_latch']) delete a.api.state.flags[k]; a.goto('a5_latch'); a.at('ba_latch', -6, 3); },
  cook_again: a => { a.api.state.flags.power_on = a.api.state.flags.cook_done = 1; a.api.lightsAll('on'); a.api.light('kitchen', 'dim'); a.goto('a2_boss'); a.at('ki_pat_1', 0, 0, 0); /* being in the kitchen is what starts it (sim/foes/suet.js) */ },
  over_cook: a => { a.api.state.flags.power_on = a.api.state.flags.cook_done = 1; a.api.lightsAll('on'); a.api.light('kitchen', 'dim'); a.goto('a2_boss'); a.at('ki_cold', 0, 3, 0); setTimeout(() => { a.api.state.flags.suet_calm = 1; }, 1500); },
  power: a => { a.lights(); const z = a.api.state.puz.fuses; z.K = 'copper'; z.G = 'glass'; z.U = 'iron'; a.goto('a2_valve'); a.at('ce_fusebox', 0, -1.6); a.api.state.flags.power_on = 1; a.api.lightsAll('on'); },
};
