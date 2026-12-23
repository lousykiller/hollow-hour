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
| briar_N | briar | tell, grab, hold, retract | hand of hedge; 1 s of tell |
| shears | shears | emerge, snip, retract | `tgt`; comes out of a hedge at somebody who stands still |
| aid_suet, aid_nettle, aid_thorne, aid_latch | that resident | their own | `ghost:1`: a released resident helping in the tower, 7 s |
| keeper | | | also `bound` 1 while Thorne holds his left arm |
| nettle | | inspect, lean | the bed inspection before her fight |

`player.snag` 0..1 = held by briar (frozen; a tap tears free). `player.noshadow` = Latch has their shadow. `player.trims` = times the shears got them.

Humans use `player.anim`, plus these set from `player.st`: held, dragged, asleep, wakeGasp, hidden, thrown, carry (when `p.carry`). Wren is `state.npcs.wren`; when carried she has `on:pid`.

## state.boss
`{id:'suet'|'nettle'|'latch'|'thorne'|'keeper', ph, t, prog, goal}` plus:
- suet: `need` 'stove'|'dresser'|'cold', `cold` 0/1
- latch: `pins` 0..3, `beams` pids on him
- thorne: `lamps` [0..1 x4]
- keeper: `hand` (radians, sweeping minute hand from the tower centre), `slam` {x,z,t,dur} (ring on the floor; lands when t>=dur; with `grab:1` and `pid` it is his hand reaching, follows that player until 0.65 s before it closes), `lens` [0..1 x4], `shut` 0/1 (shutters closed), `jets` [{x,z,t}] (1 s tell then steam), `reg` 0..1 (regulator), `hold` 0..1, `letgo` 0/1, `held` [pid]

## state.tracks (maze only)
`[[x,z,t,pid,yaw], ...]` newest last, 1 m apart, fade over 40 s.

## state.chase
`{id, ph:'armed'|'dread'|'run', t, leg, prog 0..1, gap, heat 0..1}`. `heat` drives music layers, heartbeat and the red edge.

## Events foes send
- `{t:'scare', k, to?, x,y,z}`: k = catch_hush, catch_suet, catch_nettle, catch_latch, catch_thorne, catch_keeper, catch_arms, catch_face (first person, 1.5 s, that player only), hit, hush_spot, hush_balcony, fingers_door, cook_there, hand_shoulder, brass_hand, hush_behind, window_face, cold_door, wardrobe_pip, mirror_late, portrait_shut, waltz_stop, beast_turn, nettle_blink, snag, snag_free, suet_seat, toy_eyes (`n` toys awake), nettle_lean (quiet), shadow_taken, snip (`n`), faces_dark (the tower lamp gutters, the faces rush)
- `{t:'fx', k, x,y,z}`: slam_ring, door_burst, crash, steam, burst_floor, cleaver_stick, snow_puff, lens_burst
- `{t:'knock', to, vx,vy,vz, stun}`: the client applies it to its own body

## A resident from start to finish
1. **Welcome** (once, before the fight): Suet seats one player (`foes.suet.seat`), Nettle inspects the beds (`flags.beds` = cots in use), Latch takes shadows (`foes.latch.took`), Thorne's shears and the party cut in box (`flags.topiary` 0..3). Flags `suet_met`, `nettle_met`, `latch_met`.
2. **Fight.** Winning sets `suet_calm`, `nettle_calm`, `thorne_calm` or `latch_pinned`. The resident stands still, harmless, and waits.
3. **Truth and choice** belong to sim/features/cases.js (`puz.case[id]`). A wrong pick deletes the calm flag: only the last stage is fought again (under 45 s).
4. **Release** starts when `puz.case[id].done` is set. Foes play it, then set `suet_rest`, `nettle_rest`, `thorne_rest` or `latch_rest`. cases.js speaks the case lines, foes speak the `aN_*_rest_*` lines after them.
5. **Favour.** Each resident with `done` helps once against the Keeper (`flags.aided`).

## Chases
Ids: c1 to c4 (set pieces), c5 (Thorne's last run; for one or two players Wren keeps one lantern lit and lights another as he keeps catching them, `flags.c5_wren`, never the last one), h1, h2... (roaming hunts). `chase.bars` lists doors jammed as `locked: 'stuck'` until somebody shoulders them (`chase:bar:<door>`). Tuning is in src/shared/foes.js; arrays are by party size.

## Hiding, breath and being learned
- **Hiding in a chase** does not end it. She comes to the place, listens 3.4 s, then opens it. Any noise from inside gives you away: `api.noises` entries with that player's pid. `p.quiet` (breath held) for the whole listen in a place she does not know fools her for 6 s. A place used before gets 1.4 s. Roaming: after the chase she looks in the last place that player hid; the third use of the same place is opened.
- **`state.habits`**: per player who opens doors first, who lags, looks behind, hides and where, keeps the light on. `habits.js` exports `taste(...)` so foes pick the player whose habit suits them, `knownHide`, `lastHide`. The Voice remarks on it (`vn_*`) only when it is true.
- **Soft blows**: `blow(..., soft)`: 1 hurts but never finishes anybody, 2 only throws.
- A chase beat may carry `lights: 'off'`; the room lights come back when the chase stops.

## The false friend (understudy.js)
`state.foes.understudy {kind, who, only:[pids], mode: stand|walk|beckon|hoist}`: a copy of a player who wandered off. Only the pids in `only` may be shown it, or hear it: its `say`, `chat` and line events carry `to`, `us: 1` and a position. Act 3 on, two players or more, three a night at most. Touched, stared at with a light, or when the real one returns, it is yanked up by its strings: scare `understudy_up`, sfx `strings_up`.

## The quiet hand (director.js)
- `state.shift[room]` goes up by one when a known room has stood empty for 22 s, at most once in 40 s, six times a room. The renderer shows the next version once its own player looks away (STYLE.md). Never a collider.
- `{t:'text', id:'tx_wren_N', to, from:'wren'}` with sfx `phone_buzz`: Wren's lost phone writes to one player. Four a night at most, one each, acts 3 to 5, and only when it is true.

## Strings (render/characters/strings.js)
Everybody bound by a promise hangs from threads seen only in torchlight; the table `HUNG` says who and where. When `*_rest` is set they fall. Players, Gerald and the pets have none.

## Testing
- `node tests/foes/habits.mjs`, `hiding.mjs`, `understudy.mjs`, `director.mjs`: a few seconds each
- `settings.nofoes` in createSim: an empty house, for puzzle tests.
- `node tests/foes/chases.mjs [seeds] [c1..c4] [-v players]`
- `node tests/foes/fights.mjs [seeds] [meal|suet|nettle|latch|thorne|keeper|hush|case_*] [-v players]`
- `tests/foes/brains.js`: how an average player fights each boss, `FIGHTS[step](g)` returns `(b, p) => input`.

What to aim for: a chase catches somebody in roughly half of all runs; hardly anybody needs more than three tries; every fight is won by average players in 1 to 4 minutes.
