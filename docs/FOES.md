# Foes: contract between sim/foes and render/characters

Sim writes `state.foes[id]`, `state.boss`, `state.chase`, `state.catches`. Everything is plain JSON. Keys starting with `_` are host bookkeeping: never drawn, but they must travel to a new host.

## Foe record
`{kind, x,y,z,yaw, mode, modeT, tgt:pid|null, vis:0|1, ...}`. `mode` is one of the animation modes of that kind in render/characters. `vis:0` = not drawn, silent.

| id | kind | modes the sim uses | extra public fields |
|---|---|---|---|
| hush | hush | idle, glide, listen, chase, reach, flinch, carry, still, sing, grab, hold, reel | `aware` 0..1 (how sure she is of `tgt`; drives the heartbeat and eye icon), `hurry` 0/1 |
| suet | suet | sleep, idle, listen, walk, chase, charge, stunned, sit, unmasked, throw, shrug, bash, grab, hold, reel | `dx,dz` charge direction during the tell (mode listen with `tell` 0..1) |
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
- `{t:'scare', k, to?, x,y,z}`: k = catch_hush, catch_suet, catch_nettle, catch_latch, catch_thorne, catch_keeper, catch_arms, catch_face (first person, 1.5 s, that player only), hit, hush_spot, hush_balcony, fingers_door, cook_there, hand_shoulder, brass_hand, hush_behind, window_face, cold_door, wardrobe_pip, mirror_late, portrait_shut, waltz_stop, beast_turn, nettle_blink, snag, snag_free, suet_seat, toy_eyes (`n` toys awake), nettle_lean (quiet), shadow_taken, snip (`n`), faces_dark (the tower lamp gutters, the faces rush), near_miss (`by`: latch, face, arms, keeper; it closed on nothing, right beside `to`)
- `{t:'fx', k, x,y,z}`: slam_ring, door_burst, crash, steam, burst_floor, cleaver_stick, snow_puff, lens_burst
- `{t:'knock', to, vx,vy,vz, stun}`: the client applies it to its own body

## A resident from start to finish
1. **Welcome** (once, before the fight): Suet seats one player (`foes.suet.seat`), Nettle inspects the beds (`flags.beds` = cots in use), Latch takes shadows (`foes.latch.took`), Thorne's shears and the party cut in box (`flags.topiary` 0..3). Flags `suet_met`, `nettle_met`, `latch_met`.
2. **Fight.** Winning sets `suet_calm`, `nettle_calm`, `thorne_calm` or `latch_pinned`. The resident stands still, harmless, and waits.
3. **Truth and choice** belong to sim/features/cases.js (`puz.case[id]`). A wrong pick deletes the calm flag: only the last stage is fought again (under 45 s).
4. **Release** starts when `puz.case[id].done` is set. Foes play it, then set `suet_rest`, `nettle_rest`, `thorne_rest` or `latch_rest`. cases.js speaks the case lines, foes speak the `aN_*_rest_*` lines after them.
5. **Afterwards they stay** (sim/foes/home.js; tests home.mjs in foes and play). Once their own chapter is over, the cook, Nanny and the butler move from `state.foes` to `state.npcs` with `home: 1` and sit where they came to rest until the tower. They hunt nobody, and nothing that looks for hunters sees them. Players can give them their keepsake the whole time.
5. **Favour.** Each resident with `done` helps once against the Keeper (`flags.aided`).

## Chases
Ids: c1 to c4 (set pieces), c5 (Thorne's last run; for one or two players Wren keeps one lantern lit, and for everybody another every `THORNE.help` seconds, `flags.c5_wren`, never the last one), h1, h2... (roaming hunts). `chase.bars` lists doors jammed as `locked: 'stuck'` until somebody shoulders them (`chase:bar:<door>`). Tuning is in src/shared/foes.js; arrays are by party size.

## Hiding, breath and being learned
- **Hiding in a chase** does not end it. She comes to the place, listens 3.4 s, then opens it. Any noise from inside gives you away: `api.noises` entries with that player's pid. `p.quiet` (breath held) for the whole listen in a place she does not know fools her for 6 s. A place used before gets 1.4 s. Roaming: after the chase she looks in the last place that player hid; the third use of the same place is opened.
- **`state.habits`**: per player who opens doors first, who lags, looks behind, hides and where, keeps the light on. `habits.js` exports `taste(...)` so foes pick the player whose habit suits them, `knownHide`, `lastHide`. The Voice remarks on it (`vn_*`) only when it is true.
- **Soft blows**: `blow(..., soft)`: 1 hurts but never finishes anybody, 2 only throws.
- A chase beat may carry `lights: 'off'`; the room lights come back when the chase stops.

## Being heard (shared/hearing.js)
Rama: how long is a player within hearing before the bad guy is triggered? It used to be one tick. Now suspicion fills: `suspect(api, f, dt, { keep })` in util.js, once a step while a foe is listening.
- Walking at 2.5 m: 2.0 s for the Hush, 0.9 s for the cook, and longer farther off. Running about 0.2 s. Creeping: never for the Hush, within 1.8 m for the cook. Quiet empties it in 3 to 4 s. `tests/foes/earshot.mjs` prints the table.
- `f.sus = { pid: 0..1 }`. From 0.4 (`NOTICE`) the foe stops and turns its head; the Hush stops humming. At 1 it goes for the sound, and `p.heard = { k, t }` is set (`heardYou`). Set it wherever a foe acts on a sound in some other way.
- `api.noise(x, y, z, r, pid)` is one sudden sound and counts for half a second. Always give the pid of whoever made it: the ear on their screen (src/ui/ear.js) jumps at it. A sound nobody made is heard at once.
- The ear reads the same rule, so change numbers only in `EARS`. The lesson is sim/features/ears.js, in act 1 after the floor plan: she hums behind a wall, `state.ears.she`, and nobody can be caught.

## At a hiding place (listen.js)
Rama's kids: "when you're hiding, the bad guys should check if there are any sounds and they should have to hold their breath." One rule for the Hush, Suet, her first visit and every chase: `listenAt(api, f, p, dt)` returns `come`, `taken` or `fooled`.
- While you breathe she creeps closer, a step at a time, with her head on one side. Too long and she opens it. `f.ear` = the pid she is listening to: it drives the breath button, the silence in the music and the red edge.
- Two seconds of held breath and she turns away and goes to look somewhere else (`LISTEN.hold`; each time you fool her in one chase the next hold is longer). Breath is short, so when you start is the skill.
- Seen climbing in: she walks up and takes you, whatever you do.

## The red edge (shared/peril.js)
`peril(state, pid, at)` 0..1, pure, worked out on each phone. Only for something that is truly after this player: never for a foe that is merely near. It drops to nothing when she vanishes and is back at once when she is behind you. Half as strong in Gentle, no pulse with "reduce flashing".

## The first time she catches you
Once per player and night (`p.tucked`): after the catch you see her draw the quilt up, hum, and close your eyes (`tuck` in render/scares/tuck.js, 6.4 s). No face, and no brass hand. `p.tuck` holds the wake-up back that long. A friend who wakes you cuts it short.

## Every boss ends with the strings (pull.js)
Beaten, he stands still, and the threads somebody else has been moving him by come down within reach. The party pulls them out of the dark, one each (three at least; alone you pull them in turn). `boss.won` is set, then `boss.pull = {t, n, q:[0..1], who:{pid: string}, end}`, and only when the last is down does the fight set its calm flag. There is no clock and no danger, and whoever is finished helps with the next, so an idle friend holds nobody up. The finer threads of his own promise stay until his case is solved. A new boss calls `pulled(api, f, dt)` each step once he is beaten and sets his flag when it returns true. `tests/foes/strings.mjs`.

## The Hush between set pieces (hush.js)
She never camps. She visits: about 40 to 60 s in the house, a few rooms, then gone for one and a half to two minutes. She leaves early if she has been near one player 15 s with nothing seen or heard. `_bye` is the walk away; `_rest` counts down to the next visit. Things players do bring her back sooner through `cue(api, at)`: any noise of 12 m or more, a step solved, the end of a dance that went wrong. `state.foes_near = {in, x, y, z}` is there for the last six seconds before she appears, for the pets and the dollhouse. While somebody watches the dollhouse she is out more. New modes `peer` and `count` belong to Ivy's gaps. A doorway or the space under the stairs is in no room at all: never treat "no room" as forbidden. `tests/foes/roaming.mjs` fails if she stays within 6 m of somebody hidden.

## Humming (audio/score.js)
Players are told: when you hear the Hush humming, hide; when the humming stops, do not breathe. So it hums only in the modes `glide`, `idle` and `carry`. Any other mode stops it dead. When she goes (`vis` 0 or no Hush at all) it fades into the distance over five seconds. After her first visit it goes on behind the wall from `state.visit.far`. Never give her a listening pose in a humming mode. In a hunt a friend shouts her name (`bark_hush_*`, at most every three minutes), and `hush_near` is whispered up to three times a night when she comes near unseen.

## Nobody stands about (chase.js)
A hunter that gets nowhere for two seconds leaves the route and comes for whoever it is after, wherever they are. After six seconds at a night-light the Hush gives up on it and backs off. After nine seconds of standing still for any other reason it gets you all the same, because somebody is stuck in the furniture and waking up is the way out. `tests/foes/standoff.mjs`.

## One More (onemore.js)
The clockwork child of docs/STORY.md. Playing, never hunting: it hurts nobody, blocks nothing, takes nothing. `state.foes.onemore`, one at a time, in one of four places (`_as`):
- `cellar`: in the hunt for the fuses, facing the wall at `ce_count_spot`. Look away and back, or come close, and it is gone, and only its red heel blinks at the far end (mode `heel`).
- `beside`: act 3 on, somebody hides and it counts beside them, 81 to 99, about 29 s. From the second time on the house can hear it (`api.noise`), so the Hush may come. Twice a night at most, once if its place at the table is set. The first time nothing is near enough to come. A friend in the open draws it away (`follow`), and coming out stops it.
- `bed`: once, when somebody wakes in the guest bedroom in acts 3 to 5, it is tucked in in `gu_bed_4`.
- `seat`: at its own place once the GUEST card is set (`flags.guest_set`).
`state.fifth` is the second in act 1 when the party list has a row too many. `f.by` lists who is near enough to see that row later. The name appears only after `flags.onemore_named` (act 5). The false friend is the same child in a borrowed face: its heel blinks too, and the face goes first when it is drawn up. Numbers: `MORE` in shared/foes.js. Trap: it is hidden by its materials in mode `heel`, never by `mesh.visible`, because the bones hang from the mesh.

## Her first visit (visit.js)
Runs in step `a1_hide`, the moment the title scene ends: she has just been seen on the balcony, so being seen is the reason to hide (docs/STORY.md). Do not time anything by `s.stepT` here, because it counts the scene. Her steps come off the balcony, down behind the wall, and stop at the dining room door. `s.lesson.at` gives every player one free place in the hall, and `s.mood.ids` names the glowing ones: on each phone the player's own place gets a pool of light and a slow pulse, and the others only a small glow. When she has gone he says `host_wall`, `a1_voice_hello_1`, `a1_voice_balcony_1` and then `host_found` or `host_missed`, each when the one before is over. The falling coats come after all this, out of a closet nobody hid in (`s.dir.used`).

The warning line is sent with `now: 1`, so it goes to the front of the speech queue, and she stays behind the door until it has been said (6.6 s). Any line that warns of something should do the same.

## The Guests (guests.js)
Acts 2 to 5, in the foyer, library and parlor, until Latch is released. Dance music starts by itself, or somebody plays the parlor piano; three couples of coats get up and waltz, and one coat has no partner. Whoever moves gets asked. Stand still and nothing happens. Being asked throws you, twice at most, and the noise brings the Hush. The first time is harmless (`flags.lesson_guests`). `state.guests = {ph: wind|rise|dance|fall, t, room, m: {pid: warmth}}`. Foes `guest_*`, kind `coat`, `variant` 0 to 4, `lone`. Numbers: `GUESTS` in shared/foes.js.

## The Long Hand (longhand.js)
Acts 3 to 5, only where the Hush roams, never in a gap. Somebody has been in one hiding place for 22 to 26 s with no hunter within 15 m: fingers drum under the floor for 4 s, a white glove comes up through the boards, and it feels about for the door for 5.5 s. Gone by then: it knocks three times (Gerald's knock is two) and leaves. Still inside: it takes you, and the Hush takes you off it. Running within 2.2 m of it gets you thrown; creeping is safe; a loud friend a few metres off buys time. The first time it only throws (`flags.lesson_longhand`). `state.hand = {ph: drum|up, t, hide, pid, at}`. Foe `longhand`, kind `longarm`, `reach`, `variant` is how worn the glove is; at 2 one fingertip is through. Catches are logged as `by: 'longhand'`.

## First lessons
Everything that can take you plays one safe beat first and sets `flags.lesson_<id>`. Until then `caught()` only throws. Everybody moves on every frame (`tests/foes/smooth.mjs`); nothing holds a pose.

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
- `node tests/foes/chases.mjs [seeds] [c1..c5] [-v players]`
- `node tests/foes/comings.mjs [-v]`: friends join, leave, drop out, come back or stand still in the middle of every chase, and lights, dancers, bells and pets come out right.
- `node tests/foes/smooth.mjs [foes]`: nobody jumps, and nobody who stands still is frozen (STILL: more than half of the joints move less than 1 cm in 3 s).
- `node tests/foes/fury.mjs`: the cook's repeated charges leave one player alone a way out from every spot in the kitchen.
- `node tests/foes/fights.mjs [seeds] [meal|suet|nettle|latch|thorne|keeper|hush|case_*] [-v players]`
- `tests/foes/brains.js`: how an average player fights each boss, `FIGHTS[step](g)` returns `(b, p) => input`.

What to aim for: a chase catches somebody in roughly half of all runs; hardly anybody needs more than three tries; every fight is won by average players in 1 to 4 minutes.

## The Understudy, and the end of the last chase
- `sim/foes/understudy.js`. With friends: a copy of whoever wandered off (`who` = their pid, `only` = who sees it). Playing alone: a friend you left outside the gate (`who` = `char` = 'milo' | 'sage' | 'dex' | 'ivy'), at most twice a night, act 3 on. It says `in_gate` and nothing else. Touch it, or keep your light on it, and it is drawn up into the dark.
- Chase c4: once everybody is at the lift gate, `foes.bar_hush` (mode `bar`) stands on the stairs with her back to `bar_arm0..2` and a hand on each wall, and says `c4_odette_go`. Nobody can be caught after that. They go away with the step.

## A second chance, and room to breathe
- **Tearing loose** (`tearLoose` in foes/util.js). With one or two players, the first catch in c4, c5 or a fight is not a catch (where something can hold you from behind it is the grab, below): `{t:'scare', k:'catch_*', slip: 0.62}` shows the face for half a second, the player is thrown clear and safe for 3 s, and the foe stands still for 2.4 s. Kept in `state.chase.loose` or `state.boss.loose`, so a new attempt has a new one. In the maze (c5) two players have one each. After it the hunter is 12% faster (`CHASE.stung`, not in c1, nor in c3 for one player, who is carrying Wren). A slip is not in `state.catches` and is never shown in the film.
- **`state.boss.rest`** is 1 while a fight has not begun or is taking a breath: before Nettle, before each of the Keeper's first three rounds, and once in every try at the maze: at the second flame, or at the next one if two were already burning when the party came back (flames stay lit). Suet mutters at his stove for 10 s before `state.boss` is set at all; a bell ends it at once. In `a4_sundial` Thorne keeps to the far end.
- **Relief** (`RELIEF`, `relief(s)` in foes/util.js, test relief.mjs): for 20 s after every fight and chase nothing new begins: no omen, no small scare, no visit, no Hush. Ask `relief(s)` before starting anything that a quest step does not demand.
- **Near misses** (`few`, `nearly` in foes/util.js, test near.mjs): one or two players are seldom caught in acts 5 to 7, so once a round something gets within a hand's breadth of one of them and costs nothing: Mr. Latch comes right through a light and vanishes, a fist or a hand closes where they were about to be, a face stops in front of them, an arm comes up beside the last runner. Three or four players never get one. With Mr. Latch it uses up their one tear loose, and `LATCH.again` seconds later he comes once more in that round, light or no light, and means it.
- **The Keeper and the camera** (`uNear` in characters/core.js, `open()` in actors.js): he stands in the middle of the tower and is solid (`to_life` in props/grand.js). Whatever of him is between a player and their own camera is cut away.
- **Half way through the cook's fight** (`SUET.puff`): after the second right bell he sits for 10 s and the music stops. Then he roars and is angrier than before.
- **Omens** (omens.js): in acts 2 to 6, after 50 to 80 s with nothing near anybody, one far-off sound that fits the act. Never over speech, never somebody who is at rest.
- **Hunts**: she gives up for good after `HUSH.chaseMax`, or after the second hunt of one visit.
- **Her first visit**: phase `near` takes her to about 3 m from every hiding place with somebody in it, one after another.
- **Routes**: c1 turns back through the parlor because the dining door stays jammed; c2 comes up through the parlor and ends inside the guest room (`c2_end`, `d_guest` stands open while it is on and the hall lamps fail, so it is the only warm door); c3 ends in the same room; c4 goes up the east stairs and across the balcony, and has a second stuck door (`d_servtop`). Extra stuck doors: `d_parlor` in c2, `d_dining` in c3, `d_clock` in c4.
- **How those two runs end** (`safe` in CHASES, `brace` in chase.js, test ends.mjs): when the last one is in the room the door is thrown shut and `state.chase.ph` is `'safe'` for 6 s. The cook does not give up at once (next point); the Hush stands there, scratches, and goes. Then `cook_done` / `carry_done`, and the door opens again. `over: 1` in CHASES skips it, for a scene that shows the same thing. `flags.over_suet` keeps him quiet while he sits down, because a scene has said it.
- **The guest room door** (`BRACE`, c2 has `brace: 1`, test brace.mjs): he throws himself at it at 3.2, 5.7, 8.2 and 9.1 s, with 0.8 s of warning each. `state.chase.brace` is `{t, k: blows so far, p: how far shut 0..1, jolt, in}` and the crack is `doors.d_guest.at`. Players hold `chase:brace`; taps between blows push it back. One or two players need one shoulder, three or four need two, and Dex counts as two. Nobody there, and he is in: the run starts again. After the last blow it is quiet for 1.4 s and the music has stopped; then the scene `over_cook_run`. `tests/play/brace.mjs` holds it with one thumb on a phone.
- **A phone lying on the sofa**: whoever has not touched the screen for a while when a run is lost sits the next try out, so the others are chased by their real number.
- **It is over, and this is why** (`over_*` in SCENES, stage/over.js): c1, c2, c3 and the beaten cook, nanny, gardener and butler each end in a 10 to 15 s scene, once a night (`flags.over_<id>`). It shows what stopped them, then what they do next, and only the friends who are playing are in it. Afterwards the players of a chase stand in the safe room with the door shut; after a boss everybody is left where they were and the boss is where the scene put them (`AFTER` in scenes.js). A new chase or boss needs one too. The last thing in each is a quiet shot of the friends for two seconds, with nobody talking (`at.rest`, or `at.hold` after the last line). `over_first` is the one that does not: it ends on the cook.
- **The first time you meet them** (`meet_nettle`, `meet_thorne`, `meet_latch` in SCENES, stage/meet.js; the cook's is the end of `over_first`): about 8 s, before anything of theirs begins. You hear them, the camera goes looking and finds them, it goes in once, and they say one line. Then the first meeting in play goes on exactly as before, with everybody where they stood. Once a night (`flags.meet_<id>`), never again after a lost attempt, and set for anybody who jumps to a later chapter. The hook is `if (meet(api, id)) return;` in foes/util.js. Nothing in an entrance may show how that resident is beaten.
- **Back into his kitchen** (`cook_again` in SCENES, stage/kitchen.js; the pan is shared/panspin.js, for the picture and the sound): 15 s, the first time anybody steps back in during `a2_boss`. They tiptoe in, somebody treads on a pan, it goes round on its rim for ages under the noise of his ladle, it stops, and in the silence a stomach growls. "I heard a tummy." Dex is the hungry one if Dex is playing, then Milo; alone, it is yours. It ends with everybody on `KITCHEN_AT` and him at his stove facing the door, and the fight begins there. Do not let him say `a2_suet_hears` again straight after. It shows that he hunts by sound, and nothing about how he is beaten.
- **The House Folds waits at a door too**: while a shoulder is on a stuck door in c4 the floor stops at your heels for `CHASE.fumble`, and no arm comes up.
- **The cook shows how he is beaten** (`flags.suet_shown`): twelve seconds into his fight a wrong bell rings by itself, he runs into the wall and lies there. That one charge catches nobody and counts for nothing. If nobody has rung a bell for 40 s it happens again. Which bell is right is left to the players.
- Targets, checked with `tests/play/run.mjs`: at most 2 wipes in a run for one or two players, no attempt at a chase over 75 s, no more than about 90 s of danger in a row.
- **Warnings** (`stepTells` in render/characters/actors.js): while Suet, Latch, Thorne or the Keeper winds up, a light swells in the head and is brightest just before the strike. It is read from `f.tell`, `modeT` in `bow` and `lunge`, and `state.boss.slam`. Latch now winds up for 1.2 s.
- **Second catches** (scares/again.js): Suet, Nettle, Latch, Thorne and the Keeper each have two, shown in turns on each phone. A slip counts as the first. Props for the second ones are in scares/again_props.js: the cook's cleaver, and `heroLocker`, the inside of Latch with the door shut.

- **After a bell he listens** (`stirs` in suet.js, test bell.mjs; Rama's kids, 2026-12-24): from half a second after the ring until the mark is on the floor, he goes for the ringer if they move at all, tiptoe included, and for any friend who makes a noise. Stand still and he goes for what rang. The first wrong step of the night only throws you over (`flags.suet_stir`), and the first bell waits longer while the host says so (`flags.suet_still`).
- **His warning is short on purpose** (`tell`, `bellTell`, `furyTell`: 0.6 to 0.8 s; Rama: "so his charge is genuinely scary"). Nobody needs sprint in the fights with the cook, the nanny, the butler or the Keeper: a player who sees the mark and walks aside within about half a second is clear from 3 m. The simulated players fight without it. Thorne's maze is the exception.
- **The quiet cellar** (Rama, 2026-12-26; `CLUTTER`, sim/foes/cellar.js, render/scares/clutter.js, tests foes/cellar.mjs and play/cellar.mjs): while the fuses are looked for, twelve towers of bottles, jars and pans stand in the aisles, `state.clutter` = `{ i, k, x, z, a, d }`, d 0 while it stands. Each has two places and the night picks one. They keep 1.6 m from everything a player has to stand at, `ce_notice` included, and there is always a way past; the test proves both, so move a tower only with the test. Within 0.7 m one sways and clinks, within 0.5 m it falls, on tiptoe or not. First crash: he crosses the kitchen and listens at the top of the stairs (`f._go.ph` hark). Second: he comes down (`down`, `look`, `up`), `f.low` is 1, and he hears whoever is in the cellar and nobody upstairs, by the rule in shared/hearing.js. Half a sound and he goes to stand where it was; a whole one and he runs at it, or hurries round if a rack is in between. Whoever stands still is only found if he bumps into them (0.6 m). After 30 to 38 s of quiet he goes back up, and from then on one crash is enough. Two crashes within 2.5 s are one. A friend ringing the hatch drowns out a crash and calls him back up. A wrong set of fuses counts as a crash. The first time down he walks into a tower himself. If the cellar is where he first catches somebody, they sit at his table and hear him come up the stairs. In the run out of the cellar the towers still fall, and mean nothing.
- **Coming back into the kitchen** (Rama, 2026-12-24; test mess.mjs): in the dining room the goal says to sneak, and whoever walks hears him sniff behind his door. The first one through it starts the scene `cook_again`, once a night (`flags.cook_again`, set by suet.js). When it ends he stands at `ki_suet`, says nothing for two seconds, and the fight is on, with no breath first.
- **What a crash leaves** (`MESS`, sim/foes/mess.js, render/scares/mess.js): `state.mess` = up to 24 of `{i, k: 'ice'|'pan'|'pot'|'dish', x, z, a}`, six a crash, never where somebody has to stand at a bell. A foot on one, on tiptoe or not, is a noise of 8 m with that player's name on it, and the piece slides on. It stays through a lost fight and is gone when he is at rest. One instanced mesh a kind.
- **The lamps** (`LAMPS`, modes `fail1` to `fail5` in render/world/lights.js): every lamp is on when the fight begins, they burn steady until the first crash, each crash makes them stutter and come back lower (after that they sag softly now and then), and after the third there is moonlight, never less. `flags.suet_dark` counts the crashes; after a lost fight it goes back to the bells already rung.
- **His ears** (shared/hearing.js): he uses the same rule as the ear on the screen, `suspect()`. Creeping past him is safe unless you brush him. Walking through the whole kitchen costs about two charges, because he stays `SUET.wary` of whoever he has just run at.
- **Suet, hurt** (`SUET.fury`): after the first and second right bell he makes two, then three charges in a row at whoever he hears, with a `furyTell` warning, and bells do not call him until he is done. Creeping and standing still make no noise.
- **Latch, hurt** (`LATCH.still`, `state.boss.still`): the music stops for 2.6 s, every dancer turns to the nearest player, then he changes places and it starts again. With friends he comes for somebody straight after. Each wipe gives 1.5 s more between his bows, three times at most.
- **Nettle, with friends** (`NETTLE.keyBlink`): each key that clicks home puts the lamps out for 0.7 s, for 0.42 s with two players, and she does not put them out herself for 5 s after it.
- **Thorne** reaches for 0.7 s in the maze (`mazeT`) and `reachT` (0.6 s) in c5; the lamp and the mouth swell open during it.
- **The cold edge** (`uStand` in characters/core.js, `stand()` in actors.js): without a torch everything in the house is a thin blue line. Whatever hunts you keeps a faint edge of its own within 9 m, strongest at 4 m, less for the Hush, none in a lit room. Not for the sheet, the guests or the topiary, which are meant to pass for furniture.

## The grab (sim/foes/grab.js, dials in `GRAB`, test grab.mjs)
In a chase, and in an ordinary hunt, the Hush and the cook do not catch you: they take you by both shoulders from behind.
- **The first one** (counted per player and chase in `state.chase.grabs`): tap, on TAP or anywhere on the glass. Six taps a second free you in about 1.5 s; no taps, and after 3.2 s it has you. It reels for `GRAB.stun` (2 s). In an ordinary hunt with one or two players she then only follows for a few seconds more, and not at full speed.
- **The second**: tapping only buys time (`second`: 2.6 to 4.5 s). A friend has to knock it off: `grab:knock` by hand, or something thrown (`struck`). Alone it is a catch, after 1.7 s.
- **Too late**: down where you stand (`st: 'asleep'` while there is a chase), and it goes for whoever is closest. A friend gets you up with `core:wake:<pid>`: four swipes on a beat (`BEAT` in shared/hands.js), and what was done stays done if they have to let go.
- **State**: `players[pid].st === 'grabbed'` with `grab {by, n, t, slip, eff, left, alone}`; foe modes `hold` (tgt) and `reel` (`rl` = its seconds); `flags.hush_struck` / `suet_struck` once a friend has hit it for somebody. Events: `{t:'grab', pid, foe, n}`, `{t:'free', pid, by}`, `{t:'hit', k:'shove', pid}`.
- **What you see**: the camera swings round in front of you both for as long as it holds you, and does the same for a friend who is hauling somebody up, so they see what comes up behind them (render/camera.js). The torch of whoever is held or down lies on the floor and shines up at them (render/world/index.js). Poses: kids/grab.js for the friends, `hold` and `reel` in hush.js and suet.js; her hands are put on the real shoulders (`onto`).
- **No glitches**: anything that swings with effort counts its own phase (never `sin(t * speed)` with a changing speed, the pose leaps late in a night); whoever holds you is cut away while the camera swings past (`uNear`, `open` in actors.js); the fallen torch travels between hand and floor (`swing` in world/index.js). smooth.mjs checks the first.
- `tearLoose` is still what the arms of c4, the maze and the bosses do.

## Rooms won back
- `src/shared/wings.js`: `freed(state, room)` names the resident a room was won back from, or null. It follows `suet_rest`, `nettle_rest`, `thorne_rest` and `latch_rest`; Pip's room also waits for `carry_done`.
- **Safe**: no hunt starts there. The Hush stops at the edge as she does at a night-light, looks in and leaves (`barred` and `edges` in hush.js), and goes round when she only wants to get past. The Long Hand, the Understudy and the scares stay out. Only c3 still runs through.
- **Warm**: the look belongs to the lighting (render/world/dark). Test: `node tests/foes/wings.mjs`.

## Losing a chase, and staying close
- **Everybody down** (chase.js): a chase is lost when nobody is left on their feet, whether they lie where they fell or are back in bed. A friend who has not moved for `GRAB.afk` seconds counts as nobody, so a phone on the sofa cannot keep the others in a lost chase.
- **Distance** (chase.js): a hunter who is far behind and out of sight hurries (`CHASE.far`), and settles to its own `pace` once close, so `pace` decides only how hard the last metres are. While somebody holds a stuck door it slows to `CHASE.savour`, so the wait is for the player to win or lose. Alone (and for a moment with two) it also stops at `CHASE.arm` and only watches for the first `CHASE.fumble` seconds at each door: a real thumb needs two or three seconds to find the button. `FUMBLE=2.5 node tests/foes/chases.mjs` plays with such thumbs; tune with it.
- **Off the mark** (`CHASE.away`, `awayT`): with three or four players the hunter starts slower and is at full pace after 7 s, so catches fall along the whole route and not at the first door.
- **Signs**: every route has `signs`. They stay on screen from the first try, in every act; in c5 the goal itself stays on screen. `tests/foes/signs.mjs` checks their order.
- **The cook's fourth bell** is in the cold room. He breaks out once (`door_burst`). His charge draws an ember lane on the floor (`lx, lz, lyaw, len` on the foe).
- **Latch's last round** is a duel (`LATCH.duel`): the other dancers leave and he comes more often.
- **Nettle, with friends**: once a fight she blinks to a wound key nobody is looking at and starts to undo it (`NETTLE.thief`). Look at her and she stops. She never does it once somebody has had the music box open (`puz.musicbox.open`). The further her face has come open (`crack`), the paler it glows. Winding a key takes longer with more players (`WIND_S` in features/act3.js).
- **The Keeper** stoops (`low`) in his first rounds, so his face is in the picture on an upright phone.

## Hitting back
- `sim/foes/hit.js`. Every boss leaves one opening and anybody can use it. `state.boss.hit` = `{k, f?, x?, z?, to?}` while it is there: `f` is the foe it is aimed at, `to` the only player who may use it. The prompt has the icon `hit`, so it is the big thumb button and nothing else is drawn. It buys seconds (`HIT` in shared/foes.js) and never a stage of the fight. Dex's lasts 1.6 times as long.

| Boss | `k` | When | What it does |
|---|---|---|---|
| Suet | `bonk` | he has charged into something and sits dazed | a pan on the head: 1.5 s longer, and one charge fewer in his rage |
| Nettle | `spin` | somebody is looking at her, and you are within 1.8 m | she faces the wall for 3.6 s, then the lamps go out sooner |
| Thorne | `snow` | he is after you, within 8.5 m, and you are looking at him | snow in the lamp: he loses you. Every 14 s, in c5 every 20 s |
| Latch | `bow` | he is bowing to you, before he lunges | manners hold him for 2.4 s, and he does not slip the beam while they last (after them he still does). Once in each round |
| Keeper | `kick`, `push` | his hand is stuck in the floor (rounds 1 and 3); a clock face stands still beside you (round 2) | he stops for 2 s, or the sweep does for 3; the face lies down for 8 s. A bell somebody has rung is kept: he falls on it as he comes round |

- **What it looks like**: `render/scares/blows.js` draws `{t:'hit', k, pid}` and every `{t:'fx', k:'crash'|'lens_burst'|'slam_ring'|'cleaver_stick'|'burst_floor'}`: china, sparks, ice, snow, dust, and the pan.
- Tests: `node tests/foes/hits.mjs [-v]`, and by touch in the built game `node tests/play/hits.mjs`.

- **The Keeper's first round**: from half way through it the fist comes down twice (`KEEPER.twice`, a shorter warning for the second). The hand sticks after the second one.
- **The last run to the sundial**: when all four lanterns burn in c5, `state.chase.home` is set, the goal reads "RUN. To the sundial!" and Thorne stands blinded (`THORNE.home`) until you are past him. It is won when everybody still up is within 4.5 m of the sundial, or 8 s after the first one is. Wren lights a lantern every `THORNE.help` seconds, never the last.

## Coming and going
- **Who is running** (`crew` in chase.js): `state.chase.np` counts the ones who were there at the start. Pace, stuck doors, the gate and the two-down rule go by it. Somebody who joins halfway, or comes back after the line dropped and finds the hunter already past, is in `chase.out`: nobody hunts them, and they are brought along at the end. When somebody leaves, the hunter pauses for 2.5 s and a small party gets its tear-loose back.
- **Standing still**: when everybody else is at the end and the hunter is more than 3 m past somebody for 4 s, that one is brought along too, so a phone on the sofa cannot keep a chase from ending. Not whoever carries Wren.
- **Help stays** (`n0` on `state.chase` and `state.boss`): the fewest players this chase or fight has had. A friend who drops in does not take away tearing loose or the pet who is holding her.
- **Trying again**: every try is exactly as hard as the first (Rama, 2026-12-24: "No, keep it the same"). Nothing slows down, waits longer, takes fewer shoves or lights more lamps because a party lost. If something is too hard, change the first try. What the players themselves have done in a boss fight stays done (bells, pins); the run to the sundial starts over the way it began (`flags.c5_lost`): the lanterns burn again, Thorne stands at the far end, and it goes dark when the first of them is back at the sundial. A chase shows its signs (`CHASES.*.signs`) from the first try in every act. `tests/foes/again.mjs` compares the first try with the fourth.
- **Lights**: Nettle, Latch and the Keeper put their room's light back when a round ends, when they are beaten and when the party is sent back.
- **The cook, raging**: a bell rung during his charges is kept, and he goes for it when he is done.
- **A lantern lit in c5** blinds Thorne for `THORNE.dazzle` seconds (by party size), and he can be walked past while it lasts. With one or two players Wren has one burning from the start.

## The twelfth sheet (sheet.js)
Once a night, in act 5, the first time somebody is in the East Hall with nothing hunting: `foes.sheet` (kind `sheet`, modes `stand`, `fall`) stands in front of the eleven figures on the stage. It moves only while nobody at all is looking (`sees`, 18 m), and stops 1.35 m from somebody. Walk into it, or turn round and find it there, and the sheet falls empty; 1.7 s later small feet run behind that player. Harmless, not solid, leaves for any chase, boss or the Hush. Test: `node tests/foes/sheet.mjs`.
