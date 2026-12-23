# Foes: contract between sim/foes and render/characters

Sim writes `state.foes[id]`, `state.boss`, `state.chase`, `state.catches`. Everything is plain JSON. Keys starting with `_` are host bookkeeping: never drawn, but they must travel to a new host.

## Foe record
`{kind, x,y,z,yaw, mode, modeT, tgt:pid|null, vis:0|1, ...}`. `mode` is one of the animation modes of that kind in render/characters. `vis:0` = not drawn, silent.

| id | kind | modes the sim uses | extra public fields |
|---|---|---|---|
| hush | hush | idle, glide, listen, chase, reach, flinch, carry, still, sing, grab | `aware` 0..1 (how sure she is of `tgt`; drives the heartbeat and eye icon), `hurry` 0/1 |
| suet | suet | sleep, idle, listen, walk, chase, charge, stunned, sit, unmasked, throw, shrug, bash, grab | `dx,dz` charge direction during the tell (mode listen with `tell` 0..1) |
| cleaver_N | cleaver | fly, stuck | - |
| nettle | nettle | idle, watched, scuttle, curtsy, rest, grab | `crack` 0..1 (face split, grows every time you look back), `pose` |
| latch, dancer_N | latch | waltz, bow, lunge, pinned, burning, split, sit, grab | `light` 0..1 pin progress. Decoys are `fake:1`; when lit they go `split` for 1 s. The real one shows `pinned` |
| thorne | thorne | track, walk, chase, listen, puzzled, lunge, grab, rest | `sniff` 0..1 |
| beast_N | beast | still, creep, pounce | moves only when Thorne is within 12 m and nobody looks |
| arms | arm | (house folds) rise, slam, sweep | `front` = metres of route already fallen |
| arm_N | arm | rise, slam, stuck, retract | one brass arm bursting out at x,y,z toward yaw |
| keeper | keeper | idle, slam, struck, search, dark, reach, letgo, rest | `arm` 'L' or 'R' for slam |
| face_N | face | still, creep, grab | gear-faced things of phase 2 |

Humans use `player.anim`, plus these set from `player.st`: held, dragged, asleep, wakeGasp, hidden, thrown, carry (when `p.carry`). Wren is `state.npcs.wren`; when carried she has `on:pid`.

## state.boss
`{id:'suet'|'nettle'|'latch'|'thorne'|'keeper', ph, t, prog, goal}` plus:
- suet: `need` 'stove'|'dresser'|'cold', `cold` 0/1
- latch: `pins` 0..3, `beams` pids on him
- thorne: `lamps` [0..1 x4]
- keeper: `hand` (radians, sweeping minute hand from the tower centre), `slam` {x,z,t,dur} (ring on the floor; lands when t>=dur), `lens` [0..1 x4], `shut` 0/1 (shutters closed), `jets` [{x,z,t}] (1 s tell then steam), `reg` 0..1 (regulator), `hold` 0..1, `letgo` 0/1, `held` [pid]

## state.tracks (maze only)
`[[x,z,t,pid,yaw], ...]` newest last, 1 m apart, fade over 40 s.

## state.chase
`{id, ph:'armed'|'dread'|'run', t, leg, prog 0..1, gap, heat 0..1}`. `heat` drives music layers, heartbeat and the red edge.

## Events foes send
- `{t:'scare', k, to?, x,y,z}`: k = catch_hush, catch_suet, catch_nettle, catch_latch, catch_thorne, catch_keeper, catch_arms, catch_face (first person, 1.5 s, that player only), hit, hush_spot, hush_balcony, fingers_door, cook_there, hand_shoulder, brass_hand, hush_behind, window_face, cold_door, wardrobe_pip, mirror_late, portrait_shut, waltz_stop, beast_turn, nettle_blink
- `{t:'fx', k, x,y,z}`: slam_ring, door_burst, crash, steam, burst_floor, cleaver_stick, snow_puff, lens_burst
- `{t:'knock', to, vx,vy,vz, stun}`: the client applies it to its own body
