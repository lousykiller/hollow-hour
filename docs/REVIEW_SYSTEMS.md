# Systems review: The Hollow Hour

Geometry was computed from `mapdata.js`. Clean: no room volumes clash, all 20 doors sit on shared walls with floor both sides, stairs slope 29.1 to 30.5 degrees, headroom is 4.4 m or more, no door is under a ramp.

## 1. Problems, ranked, with fixes

**Blockers**
1. **Tower is unreachable.** No door, ramp or lift reaches y 20. FIX: add `LIFTS=[{id:'ss_lift',from:'servstair',to:'tower',b:[-9.3,-22,-7.2,-20]}]`. The servant stair is under the tower footprint. Riding is a scene plus teleport.
2. **Chase routes are far too short for 40 to 90 s.** The longest sensible routes measure 61 to 96 m (section 4), which is 14 to 22 s of running. Workshop to a workshop lift is 7 m. FIX: durations come from gates (section 4); change the bar to "25 to 45 s including gates". 40 s is reachable only in c1; 90 s is not possible in this house without laps.
3. **No way for the host to move a player.** Players own their pose, yet catches, beds and lifts relocate them. FIX: event `{t:'tp',to,x,y,z,yaw,n}`; pose carries the last `n` applied; host drops poses with an older `n`, and all poses while `st!='ok'`.
4. **Everyone-must gates soft-lock on one idle phone** (porch, soup, goodnight, LET GO, lift). FIX: one rule everywhere: `present = st=='ok' && pose newer than 3 s`. Gate passes when all present players comply, or 20 s after the first does; stragglers are teleported. Every player-count threshold is recomputed each tick from `present`, never fixed at act start.
5. **Host migration splits the brain.** A backgrounded iOS tab freezes, then returns believing it is host; the heir's slow state is up to 2 s stale. FIX: `state.epoch` increments on takeover, highest epoch wins, then lowest slot; every client keeps a full merged state; host sends full state on `visibilitychange:hidden`; solo host saves state to localStorage every 5 s and on step change, restored on reload.
6. **Latency makes three bosses unfair** (130 to 300 ms). FIX: section 5 lag rule; Nettle is frozen client-side while on your screen; sweeping hazards are pure functions of synced `state.t` and each client judges its own hit.

**Major**
7. **`n_west` walls off the hall for the Hush.** Radius 2.5 in a 4 m hall leaves a 0.70 m gap. FIX: move to (-7.5, 5, 11.5), r 1.8.
8. **Sleeper exploit.** "She never enters while someone sleeps" lets one napping friend switch her off. FIX: applies only to the sleeper's room, and sleep ends at 20 s by the new dying rule.
9. **Flat battery soft-locks Latch and the lens phase.** FIX: battery never drops below 15 percent (dim, still counts as a beam); no drain in boss arenas.
10. **Load-time light bake will miss the 12 s join gate.** 150k vertices times lamps times shadow rays is seconds on a mid phone. FIX: bake the current room and its door neighbours first (budget 1.5 s), the rest in 8 ms idle slices; lamps affect own room and door neighbours only; occlusion from corner distance, not rays.
11. **Draw-call and fill budget.** Merging by material breaks the per-room light uniform. FIX: one mesh per room per shader (max 3), vertex attribute `aRoom`, uniform array `uRoomLight[20]`. Pixel ratio cap 1.0/1.5/2.0 by tier. Low tier: no shadow map, no post pass (grade in the material), 2 friend beams. The 160-call gate includes the shadow pass.
12. **iOS Safari.** (a) Create and resume audio inside the first tap; set `navigator.audioSession.type='playback'` or the mute switch kills sound; resume on `visibilitychange`. (b) No fullscreen on iPhone: the real landscape viewport is about 667x320; add it to the layout gate; use `100dvh`, safe-area insets, `viewport-fit=cover`. (c) No orientation lock: portrait must work. (d) `touch-action:none`, block `gesturestart`, ignore touches starting within 20 px of the left edge (back swipe). (e) Pinch only when both fingers start on the right half. (f) Handle `webglcontextlost`. (g) Wake lock. (h) Clamp sim catch-up to 0.25 s.
13. **Checkpoints are far from arenas** (cellar, ballroom have none). FIX: keep six; the step re-arms (section 5) and doors on the way back stay open.
14. **Third-person camera indoors.** FIX: spring arm from head (y+1.5), length 3.2 m, five rays via `world.ray` with 0.25 m padding, snap in, ease out at 4 m/s, clamp under ceiling by 0.3 m; below 0.8 m fade own body. Closed doors block the camera; players do not. Cull by the camera's room.
15. **Door swings and landings.** `d_bookcase` and `d_library` swing arcs overlap in the library corner; `p_servtop` and `p_cellbot` are 0.5 m deep. FIX: doors swing into room `b`, except `d_bookcase` (into gallery), `d_servtop` (into hall), `d_cellar` (into cellar). Open doors have no collision. Ramps are solid wedges to the floor.

**Minor**
16. Upper floor overhangs nothing (nursery 56 m2, Pip's room 41, Odette 32) and the tower floats 10.6 m above the roofs. Add an exterior shell.
17. Exploits: rails collide to y+3; no player-to-player collision; emotes 1 per 1.5 s; names from a fixed list (free text breaks the no-nasty-words promise); codes from consonants only; host can lock and kick; network input schema-checked.
18. Public brokers: signal on three, relay data on one at 6 Hz, packets under 1100 bytes.
19. Rulings needed: REVIEW_STORY seals the clock door in chase 4 (leaves 7 m); thumbs lifted within 1 s needs plus round trip; the cylinder offered to the Hush is the blank one (`ws_blank`).

## 2. Act state machines

`step; enter; exit; objective`. Solo in brackets. "all" uses the present rule (item 4).

**Act 0**
- `a0_van`; start; any player past `yd_tree`; Find Wren. Follow the path.
- `a0_porch`; prev; all in `yd_porch`; Get to the porch.
- `a0_enter`; prev; 8 s scene, cp `n_foyer`, `d_front` story-locked; none

**Act 1**
- `a1_cards`; prev; 4 cards on correct `di_seat`; Set the table as the portrait shows.
- `a1_piano`; prev, tuning key; both sheets held and 5 notes at `pa_piano`; Mend the song and play it.
- `a1_door`; prev, kitchen key; use `d_kitchen`; Unlock the kitchen.
- `a1_hunt`; prev; chase c1 ends, cp `n_kitchen`; RUN.

**Act 2**
- `a2_sneak`; prev; any player in cellar stair; Cross the kitchen. Quietly.
- `a2_fuses`; prev; 3 fuses in `ce_fusebox`; Find three fuses.
- `a2_valve`; prev; breaker pulled while valve held [solo: valve latches 14 s]; Hold the valve. Throw the breaker.
- `a2_chase`; prev; chase c2 ends; RUN.
- `a2_boss`; prev; 3 charges landed; Ring a bell. Do not be near it.
- `a2_soup`; prev; hold `ki_soup` 4 s, cylinder 1, nursery key; Sit down. Eat the soup.

**Act 3**
- `a3_up`; prev; any player in west hall, cp `n_west`; Find the nursery.
- `a3_dolls`; prev; 4 dolls correct in `nu_dollhouse`; Put the family where they were at 3:07.
- `a3_nettle`; prev; 3 keys wound and 5 notes at `nu_musicbox` [solo: Biscuit stares]; Do not blink. Wind three keys.
- `a3_wren`; prev; use `pr_wardrobe`; Find Wren.
- `a3_carry`; prev; chase c3 ends, cylinder 2, library key; Get Wren out.

**Act 4**
- `a4_books`; any player in library, cp `n_library`; 4 books in order at `li_shelf`; Shelve the humming books in the family's order.
- `a4_clocks`; prev; 4 `ga_clock` set; Set each clock by its portrait.
- `a4_latch`; all in ballroom; 3 pins; Find the dancer with no reflection. Light him together.
- `a4_night`; prev; all emote goodnight within 8 m, cylinder 3; Say goodnight.

**Act 5**
- `a5_clock`; prev; 3 cylinders at `fo_cyl`; Take the cylinders to the great clock.
- `a5_film`; prev, cp `n_workshop`; crank `ws_projector` 20 s total; Crank the projector.
- `a5_give`; twist scene ends; hold `ws_hush` 2 s with `ws_blank`; Hold out the last cylinder.
- `a5_fold`; prev; chase c4 ends; The lift. GO.

**Act 6**
- `a6_p1`; lift scene, cp `n_tower`; hammer hits own gears N times; Ring a bell. Make him strike himself.
- `a6_p2`; prev; regulator cranked 12 s while faces watched [solo: Biscuit]; Watch the faces. Crank the regulator.
- `a6_p3`; prev; 4 lenses burned; Burn the lenses.
- `a6_p4`; prev; song played 3 times; Play her song on the bells.
- `a6_letgo`; prev; all hold `to_hand` 4 s, then all release within 1 s; Hold on. Then let go.
- `a6_dawn`; prev; any player reaches `yd_porch`; Walk out.

Locks: `d_kitchen` kitchen key; `d_serv`, `d_servtop`, `d_westhall` nursery key; `d_library`, `d_easthall` library key; `d_bookcase`, `d_ball1/2`, `d_clock` by puzzle; `d_front` story.

## 3. Tuning

Player: walk 3.6, sneak 1.6, sprint 5.6, carrying 3.0 (no sprint or jump). Radius 0.35, height 1.7, jump 1.0, step-up 0.3. Stamina: 6 s of sprint (Dex 8), refills in 8 s; empty means 1.5 s winded. A runner averages 4.4 m/s. Battery 180 s (Milo 252), recharge 60 s. Noise radius: sneak 0, walk 5, sprint 14, landing 10 (Ivy times 0.6).

Foe | Speeds | Senses | Attack | Scaling n = 1/2/3/4
---|---|---|---|---
Hush | patrol 1.8, search 3.0, chase 4.6 | sight 12 m (16 if your torch is on), 70 degree cone; hears noise radius | 0.5 s reach, 1.0 m | rest between hunts 75/60/50/45 s; gives up after 12 s unseen; light stalls her 2 s, once per 10 s
Suet (stealth) | 1.6 | sound only | 1.2 s tell, charge 7.0 straight | listens 2 s every 8/7/6/6 s
Suet (boss) | same | same | charges the rung bell; 1.2 m lane; stunned 4 s | 3 charges at all counts; bell delay 2.5 s solo, else 1.2 s
Nettle | unseen 2.2/2.8/3.2/3.6 | seen: within 30 degrees of a camera, 16 m, clear line | touch 0.9 m after 0.4 s creak | key wind 6 s each, unwinds 1 s per s; solo Biscuit holds 6 s, rests 4 s
Latch | waltz 2.4 | none | tap at 1.0 m, 1 s bow tell | decoys 5/7/9/11; beams needed 1/2/2/2; pin time 3.0/2.0/2.0/2.0 s cumulative; swaps every 12/10/9/8 s; 3 pins
Keeper P1 | hand sweep 30 degrees per s | none | hammer 1.5 s tell; hand 0.6 m high | hits needed 2/3/3/4
Keeper P2 | faces 1.8 unseen | as Nettle | touch 0.9 m | faces 3/4/6/8
Keeper P3 | none | none | steam jets, 1 s tell | lens burn 3.0 s with one beam; shutters every 8 s
Keeper P4 | none | none | none | wrong note resets the round, no damage; a wrong note within 0.4 s of a right one is ignored

Hiding: she leaves a hiding place within 8 s. Night-lights repel only the Hush.

## 4. Chases

Hunter 4.6 m/s. Rubber band by path gap to the nearest runner: over 14 m 5.5; 6 to 14 m 4.6; under 3 m 4.0. Each death in the same chase slows the hunter 8 percent, floor 3.9. Authored hunters follow the route line and never shortcut. Looking back over 120 degrees for 1.5 s while sprinting: 0.6 s stumble. Vault: JUMP within 1 m, 0.5 s; hunter loses 1.2 s.

Door brace: slamming a door stalls the hunter 3 s alone. Each bracer holding adds 2 s, to a maximum of 9 s; then it bursts and bracers stumble. Solo: a slam holds 6 s with no hold. A door braces once.

Chase | Route (measured) | Start gap | Gates | Time | Solo change
---|---|---|---|---|---
c1 First Hunt | dining, parlor, foyer, west stair, balcony, east stair, dining: 96 m | 9.1 m | 8 s lights dying; `d_dining` locked until `c1_g` (wrong turn); brace `d_pardin`, `d_parlor`; sofa vault; key jams 4 s | 22 s run, about 40 s in all | none
c2 Cook Upstairs | cellar rack serpentine, stone stair, kitchen: 73 m | 3.5 m after a 2.5 s roar | he bursts each rack 1.5 s; brace `d_cellar`, `d_cstair`; crate vault | 17 s run, about 28 s | none
c3 Carry Wren | Pip's room, nursery, west hall, servant stair, kitchen: 66 m | 8.1 m | `d_piproom` slams shut; brace `d_nurpip`, `d_nursery`, `d_servtop`; ends inside `n_kitchen` light | 22 s run at 3.0, about 32 s | Wren limps beside you at 3.6; Pip braces each door 6 s
c4 House Folds | workshop, foyer, west stair, west hall, servant stair, lift: 61 m | 9.0 m | collapse front, not a body; `d_dining` caves in (wrong turn); 3 floor gaps to jump; lift gate hold 4 s | 14 s run, about 25 s | gate hold 2 s

Routes are the `c1_*` to `c4_*` waypoints in section 6, in order, measured in 3D. Solo valve to fusebox is 8.8 m. Three wine racks are required props: along z 4.5 and z -3.5 (x -22 to -10.5), along z 0.5 (x -19.5 to -8).

Targets, first attempt: someone caught in 60 percent of runs; wipe 35 percent solo, 25 percent with four; under 5 percent by the third try.

## 5. Dying, checkpoints, fairness

1. **Down.** Caught outside a chase: `st:'asleep'` for 20 s. A friend holds WAKE 3 s. Solo: Biscuit wakes you after 8 s, once per checkpoint.
2. **Wake at checkpoint** when the 20 s runs out, when caught alone in a chase, or when nobody is left standing. Black 2.5 s, then `tp` to `state.cp`, slots 0.9 m from the light toward the room centre, fanned 25 degrees. If others still stand, only you go back.
3. **Wipe** rewinds to the current step's start only. Kept: satchel, doors, solved puzzles, landed boss stages, cylinders. Reset: the current step's foes and timers, wound keys, pin progress, the current Keeper phase. A chase re-arms and starts when a player re-enters its start zone. `state.deaths` drives the house's small changes.
4. **Lag rule.** Host keeps 0.5 s of hunter positions. A catch counts only if the runner's latest pose is within 1.0 m of where the hunter was `rtt/2 + 120 ms` ago (cap 300 ms), with clear line and no closed door between, at both the start and end of the 0.5 s reach. Slams are predicted locally; host refuses only if the rewound hunter is already in the doorway.

## 6. Anchors

`ry` in degrees: 0 faces -Z, 90 faces -X. All 208 checked by script: inside room bounds by 0.3 m, off ramps, clear of door swings, 0.8 m apart (waypoints, foe marks and zones exempt).

```
{id:'sp_yard_0',room:'yard',x:-1.5,y:0,z:40,ry:0,type:'spawn'}
{id:'sp_yard_1',room:'yard',x:-0.5,y:0,z:40,ry:0,type:'spawn'}
{id:'sp_yard_2',room:'yard',x:0.5,y:0,z:40,ry:0,type:'spawn'}
{id:'sp_yard_3',room:'yard',x:1.5,y:0,z:40,ry:0,type:'spawn'}
{id:'yd_van',room:'yard',x:4.5,y:0,z:41.5,ry:200,type:'mark'}
{id:'yd_tree',room:'yard',x:0,y:0,z:31,ry:90,type:'vault'}
{id:'yd_porch',room:'yard',x:0,y:0,z:17.6,ry:0,type:'zone'}
{id:'yd_lamp',room:'yard',x:3.2,y:0,z:16.6,ry:180,type:'mark'}
{id:'sp_foyer_0',room:'foyer',x:-2.25,y:0,z:11,ry:0,type:'spawn'}
{id:'sp_foyer_1',room:'foyer',x:-0.75,y:0,z:11,ry:0,type:'spawn'}
{id:'sp_foyer_2',room:'foyer',x:0.75,y:0,z:11,ry:0,type:'spawn'}
{id:'sp_foyer_3',room:'foyer',x:2.25,y:0,z:11,ry:0,type:'spawn'}
{id:'fo_cyl',room:'foyer',x:2.4,y:0,z:0.5,ry:180,type:'puzzle'}
{id:'fo_tube',room:'foyer',x:-2.6,y:0,z:0.4,ry:180,type:'use'}
{id:'fo_biscuit',room:'foyer',x:0,y:0,z:8,ry:180,type:'npc'}
{id:'fo_hush_a',room:'foyer',x:-4.6,y:5,z:14.5,ry:270,type:'foe'}
{id:'fo_hush_b',room:'foyer',x:4.6,y:5,z:14.5,ry:270,type:'foe'}
{id:'fo_hide',room:'foyer',x:5.8,y:0,z:15.4,ry:0,type:'hide'}
{id:'fo_armour',room:'foyer',x:3.8,y:0,z:2.2,ry:180,type:'use'}
{id:'pc_1',room:'foyer',x:-3.5,y:0,z:1,ry:180,type:'pickup'}
{id:'pc_2',room:'foyer',x:3.8,y:0,z:6,ry:90,type:'pickup'}
{id:'pc_3',room:'parlor',x:-15,y:0,z:15.3,ry:0,type:'pickup'}
{id:'pc_4',room:'parlor',x:-9,y:0,z:6,ry:0,type:'pickup'}
{id:'pc_5',room:'dining',x:-18.2,y:0,z:-6.5,ry:270,type:'pickup'}
{id:'pc_6',room:'dining',x:-8.5,y:0,z:-2.5,ry:90,type:'pickup'}
{id:'pa_portrait',room:'parlor',x:-18.7,y:0,z:10,ry:270,type:'clue'}
{id:'pa_piano',room:'parlor',x:-16.5,y:0,z:7,ry:90,type:'puzzle'}
{id:'pa_sheet_a',room:'parlor',x:-10.5,y:0,z:12.5,ry:0,type:'pickup'}
{id:'pa_hide',room:'parlor',x:-18.3,y:0,z:15.2,ry:0,type:'hide'}
{id:'pa_window',room:'parlor',x:-12,y:0,z:15.7,ry:0,type:'mark'}
{id:'va_sofa',room:'parlor',x:-10.4,y:0,z:10.6,ry:300,type:'vault'}
{id:'di_sheet_b',room:'dining',x:-17.8,y:0,z:1.5,ry:270,type:'pickup'}
{id:'di_table',room:'dining',x:-13,y:0,z:-2,ry:0,type:'puzzle'}
{id:'di_seat_1',room:'dining',x:-13,y:0,z:-4.9,ry:180,type:'use'}
{id:'di_seat_2',room:'dining',x:-13,y:0,z:0.9,ry:0,type:'use'}
{id:'di_seat_3',room:'dining',x:-14.7,y:0,z:-2,ry:270,type:'use'}
{id:'di_seat_4',room:'dining',x:-11.3,y:0,z:-2,ry:90,type:'use'}
{id:'di_hide',room:'dining',x:-18.2,y:0,z:-3,ry:270,type:'hide'}
{id:'di_bowl',room:'dining',x:-9.2,y:0,z:2.9,ry:0,type:'use'}
{id:'ki_suet',room:'kitchen',x:-14,y:0,z:-14,ry:180,type:'foe'}
{id:'ki_pat_1',room:'kitchen',x:-16,y:0,z:-10.5,ry:0,type:'foe'}
{id:'ki_pat_2',room:'kitchen',x:-12,y:0,z:-10.5,ry:0,type:'foe'}
{id:'ki_pat_3',room:'kitchen',x:-12,y:0,z:-17,ry:0,type:'foe'}
{id:'ki_pat_4',room:'kitchen',x:-16,y:0,z:-17,ry:0,type:'foe'}
{id:'ki_stove',room:'kitchen',x:-18.2,y:0,z:-12,ry:270,type:'mark'}
{id:'ki_dresser',room:'kitchen',x:-10.3,y:0,z:-13,ry:90,type:'mark'}
{id:'ki_cold',room:'kitchen',x:-14.5,y:0,z:-19.3,ry:180,type:'mark'}
{id:'ki_bell_1',room:'kitchen',x:-18.5,y:0,z:-13.6,ry:270,type:'bell'}
{id:'ki_bell_2',room:'kitchen',x:-10,y:0,z:-14.6,ry:90,type:'bell'}
{id:'ki_bell_3',room:'kitchen',x:-12.8,y:0,z:-19.4,ry:180,type:'bell'}
{id:'ki_soup',room:'kitchen',x:-11,y:0,z:-9.5,ry:0,type:'hold'}
{id:'ki_cert',room:'kitchen',x:-17,y:0,z:-8.4,ry:0,type:'use'}
{id:'ki_hide_1',room:'kitchen',x:-18.4,y:0,z:-16.5,ry:270,type:'hide'}
{id:'ki_hide_2',room:'kitchen',x:-10.4,y:0,z:-17,ry:90,type:'hide'}
{id:'ss_lift',room:'servstair',x:-8.25,y:0,z:-21,ry:180,type:'use'}
{id:'ce_fuse_1',room:'cellar',x:-9,y:-5,z:-7,ry:0,type:'pickup'}
{id:'ce_fuse_2',room:'cellar',x:-8.6,y:-5,z:7,ry:0,type:'pickup'}
{id:'ce_fuse_3',room:'cellar',x:-21,y:-5,z:7,ry:0,type:'pickup'}
{id:'ce_fuse_4',room:'cellar',x:-15,y:-5,z:2.5,ry:0,type:'pickup'}
{id:'ce_fuse_5',room:'cellar',x:-17.5,y:-5,z:-6.8,ry:0,type:'pickup'}
{id:'ce_fusebox',room:'cellar',x:-14,y:-5,z:7.6,ry:0,type:'puzzle'}
{id:'ce_valve',room:'cellar',x:-8.4,y:-5,z:2.5,ry:90,type:'hold'}
{id:'ce_hide',room:'cellar',x:-21.2,y:-5,z:2.2,ry:270,type:'hide'}
{id:'va_crate',room:'cellar',x:-15,y:-5,z:-1.5,ry:90,type:'vault'}
{id:'wh_hush_1',room:'westhall',x:-9.4,y:5,z:13,ry:0,type:'foe'}
{id:'wh_hush_2',room:'westhall',x:-9.6,y:5,z:1,ry:0,type:'foe'}
{id:'wh_hush_3',room:'westhall',x:-9,y:5,z:-6.5,ry:0,type:'foe'}
{id:'wh_portrait',room:'westhall',x:-7.3,y:5,z:4,ry:90,type:'use'}
{id:'wh_hide',room:'westhall',x:-10.6,y:5,z:15.4,ry:0,type:'hide'}
{id:'wh_toilet',room:'westhall',x:-7.4,y:5,z:-1.5,ry:90,type:'use'}
{id:'nu_dollhouse',room:'nursery',x:-17,y:5,z:9,ry:0,type:'puzzle'}
{id:'nu_doll_1',room:'nursery',x:-22.2,y:5,z:15.2,ry:0,type:'pickup'}
{id:'nu_doll_2',room:'nursery',x:-12,y:5,z:15,ry:0,type:'pickup'}
{id:'nu_doll_3',room:'nursery',x:-22,y:5,z:4,ry:0,type:'pickup'}
{id:'pr_doll_4',room:'piproom',x:-22,y:5,z:-8,ry:0,type:'pickup'}
{id:'pr_doll_5',room:'piproom',x:-12.5,y:5,z:-7.5,ry:0,type:'pickup'}
{id:'wh_doll_6',room:'westhall',x:-7.6,y:5,z:-4,ry:0,type:'pickup'}
{id:'nu_diary',room:'nursery',x:-21.5,y:5,z:11.5,ry:270,type:'clue'}
{id:'nu_order',room:'nursery',x:-13,y:5,z:4.2,ry:0,type:'clue'}
{id:'pr_watch',room:'piproom',x:-20,y:5,z:-2,ry:0,type:'clue'}
{id:'pr_photo',room:'piproom',x:-14,y:5,z:0.8,ry:0,type:'clue'}
{id:'nu_nettle',room:'nursery',x:-21.5,y:5,z:8,ry:270,type:'foe'}
{id:'nu_key_1',room:'nursery',x:-12.2,y:5,z:12.5,ry:90,type:'hold'}
{id:'nu_key_2',room:'nursery',x:-21.8,y:5,z:13.5,ry:270,type:'hold'}
{id:'nu_key_3',room:'nursery',x:-14.5,y:5,z:3.2,ry:0,type:'hold'}
{id:'nu_musicbox',room:'nursery',x:-17,y:5,z:14.8,ry:0,type:'puzzle'}
{id:'nu_hide',room:'nursery',x:-22.4,y:5,z:6,ry:270,type:'hide'}
{id:'nu_biscuit',room:'nursery',x:-15,y:5,z:11,ry:0,type:'npc'}
{id:'va_chest',room:'nursery',x:-16,y:5,z:6,ry:0,type:'vault'}
{id:'pr_fort',room:'piproom',x:-21,y:5,z:-5.5,ry:270,type:'mark'}
{id:'pr_wardrobe',room:'piproom',x:-22.4,y:5,z:-3.5,ry:270,type:'use'}
{id:'pr_chalk',room:'piproom',x:-17,y:5,z:-8.7,ry:180,type:'clue'}
{id:'pr_hide',room:'piproom',x:-13.5,y:5,z:-5,ry:0,type:'hide'}
{id:'pr_pip',room:'piproom',x:-18,y:5,z:-4,ry:0,type:'npc'}
{id:'eh_hush_1',room:'easthall',x:9,y:5,z:4,ry:0,type:'foe'}
{id:'eh_hush_2',room:'easthall',x:9,y:5,z:12,ry:0,type:'foe'}
{id:'eh_portrait',room:'easthall',x:10.7,y:5,z:13,ry:90,type:'use'}
{id:'od_mirror',room:'odette',x:22.6,y:5,z:8,ry:90,type:'clue'}
{id:'od_vanity',room:'odette',x:17,y:5,z:15.5,ry:0,type:'use'}
{id:'od_songbook',room:'odette',x:17,y:5,z:0.6,ry:180,type:'clue'}
{id:'od_honey',room:'odette',x:13,y:5,z:15.3,ry:0,type:'pickup'}
{id:'li_book_1',room:'library',x:20.5,y:0,z:3,ry:270,type:'pickup'}
{id:'li_book_2',room:'library',x:20.5,y:0,z:12,ry:270,type:'pickup'}
{id:'li_book_3',room:'library',x:14,y:0,z:15.6,ry:0,type:'pickup'}
{id:'li_book_4',room:'library',x:8,y:0,z:10,ry:90,type:'pickup'}
{id:'li_book_5',room:'library',x:14,y:0,z:0.5,ry:180,type:'pickup'}
{id:'li_book_6',room:'library',x:17.5,y:0,z:8,ry:0,type:'pickup'}
{id:'li_shelf',room:'library',x:11.6,y:0,z:0.5,ry:180,type:'puzzle'}
{id:'li_riddle',room:'library',x:12,y:0,z:8,ry:0,type:'clue'}
{id:'li_hide',room:'library',x:20.4,y:0,z:15.4,ry:0,type:'hide'}
{id:'hu_library',room:'library',x:14,y:0,z:6,ry:0,type:'foe'}
{id:'ga_clock_1',room:'gallery',x:7.4,y:0,z:-2.6,ry:90,type:'puzzle'}
{id:'ga_clock_2',room:'gallery',x:7.4,y:0,z:-8.5,ry:90,type:'puzzle'}
{id:'ga_clock_3',room:'gallery',x:7.4,y:0,z:-12.5,ry:90,type:'puzzle'}
{id:'ga_clock_4',room:'gallery',x:7.4,y:0,z:-19,ry:90,type:'puzzle'}
{id:'ga_today',room:'gallery',x:10.6,y:0,z:-10.5,ry:90,type:'clue'}
{id:'ba_latch',room:'ballroom',x:20,y:0,z:-10,ry:180,type:'foe'}
{id:'ba_mirror_1',room:'ballroom',x:28.6,y:0,z:-5,ry:90,type:'mark'}
{id:'ba_mirror_2',room:'ballroom',x:28.6,y:0,z:-15,ry:90,type:'mark'}
{id:'sp_ball_0',room:'ballroom',x:13.8,y:0,z:-9,ry:270,type:'spawn'}
{id:'sp_ball_1',room:'ballroom',x:13.8,y:0,z:-10,ry:270,type:'spawn'}
{id:'sp_ball_2',room:'ballroom',x:13.8,y:0,z:-11,ry:270,type:'spawn'}
{id:'sp_ball_3',room:'ballroom',x:13.8,y:0,z:-12,ry:270,type:'spawn'}
{id:'ba_door',room:'ballroom',x:20,y:0,z:-19.6,ry:180,type:'mark'}
{id:'ba_tray',room:'ballroom',x:20,y:0,z:-18,ry:180,type:'pickup'}
{id:'ba_hide',room:'ballroom',x:28.4,y:0,z:-0.6,ry:0,type:'hide'}
{id:'ws_projector',room:'workshop',x:0,y:0,z:-6.5,ry:0,type:'hold'}
{id:'ws_screen',room:'workshop',x:0,y:0,z:-13.6,ry:180,type:'mark'}
{id:'ws_m_0',room:'workshop',x:-2.25,y:0,z:-3.5,ry:0,type:'mark'}
{id:'ws_m_1',room:'workshop',x:-0.75,y:0,z:-3.5,ry:0,type:'mark'}
{id:'ws_m_2',room:'workshop',x:0.75,y:0,z:-3.5,ry:0,type:'mark'}
{id:'ws_m_3',room:'workshop',x:2.25,y:0,z:-3.5,ry:0,type:'mark'}
{id:'ws_hush',room:'workshop',x:0,y:0,z:-2.4,ry:0,type:'hold'}
{id:'ws_blank',room:'workshop',x:-6.4,y:0,z:-5,ry:270,type:'pickup'}
{id:'ws_hand',room:'workshop',x:6.6,y:0,z:-9,ry:90,type:'mark'}
{id:'to_lift',room:'tower',x:-8.25,y:20,z:-21,ry:270,type:'mark'}
{id:'sp_tower_0',room:'tower',x:-6.4,y:20,z:-22,ry:270,type:'spawn'}
{id:'sp_tower_1',room:'tower',x:-6.4,y:20,z:-21,ry:270,type:'spawn'}
{id:'sp_tower_2',room:'tower',x:-6.4,y:20,z:-20,ry:270,type:'spawn'}
{id:'sp_tower_3',room:'tower',x:-5.4,y:20,z:-21,ry:270,type:'spawn'}
{id:'to_keeper',room:'tower',x:0,y:20,z:-19,ry:180,type:'foe'}
{id:'to_bell_moon',room:'tower',x:-8,y:20,z:-27,ry:0,type:'bell'}
{id:'to_bell_star',room:'tower',x:8,y:20,z:-27,ry:0,type:'bell'}
{id:'to_bell_bird',room:'tower',x:8,y:20,z:-11,ry:0,type:'bell'}
{id:'to_bell_door',room:'tower',x:-8,y:20,z:-11,ry:0,type:'bell'}
{id:'to_face_1',room:'tower',x:-10,y:20,z:-24.5,ry:270,type:'foe'}
{id:'to_face_2',room:'tower',x:10,y:20,z:-24,ry:90,type:'foe'}
{id:'to_face_3',room:'tower',x:-10,y:20,z:-14,ry:270,type:'foe'}
{id:'to_face_4',room:'tower',x:10,y:20,z:-14,ry:90,type:'foe'}
{id:'to_lens_1',room:'tower',x:-6,y:20,z:-19,ry:90,type:'puzzle'}
{id:'to_lens_2',room:'tower',x:6,y:20,z:-19,ry:270,type:'puzzle'}
{id:'to_lens_3',room:'tower',x:0,y:20,z:-25,ry:0,type:'puzzle'}
{id:'to_lens_4',room:'tower',x:0,y:20,z:-13,ry:180,type:'puzzle'}
{id:'to_regulator',room:'tower',x:4.5,y:20,z:-15,ry:0,type:'hold'}
{id:'to_hand',room:'tower',x:0,y:20,z:-27.5,ry:0,type:'hold'}
{id:'to_hush',room:'tower',x:5.5,y:20,z:-9.5,ry:0,type:'mark'}
{id:'to_pip',room:'tower',x:1.4,y:20,z:-26.5,ry:0,type:'npc'}
{id:'c1_s',room:'dining',x:-14,y:0,z:-5.8,ry:0,type:'wp'}
{id:'c1_hs',room:'dining',x:-8.5,y:0,z:1.5,ry:90,type:'foe'}
{id:'c1_1',room:'dining',x:-13,y:0,z:3.6,ry:0,type:'wp'}
{id:'c1_2',room:'parlor',x:-11.5,y:0,z:9,ry:0,type:'wp'}
{id:'c1_3',room:'parlor',x:-7.5,y:0,z:14.5,ry:0,type:'wp'}
{id:'c1_4',room:'foyer',x:-3.9,y:0,z:13.6,ry:0,type:'wp'}
{id:'c1_5',room:'foyer',x:-3.9,y:0,z:3.4,ry:0,type:'wp'}
{id:'c1_6',room:'foyer',x:-5.75,y:0,z:3.9,ry:0,type:'wp'}
{id:'c1_7',room:'foyer',x:-5.75,y:5,z:13.5,ry:0,type:'wp'}
{id:'c1_8',room:'foyer',x:5.75,y:5,z:13.5,ry:0,type:'wp'}
{id:'c1_g',room:'foyer',x:5.75,y:0,z:3.9,ry:0,type:'wp'}
{id:'c1_9',room:'foyer',x:-3.9,y:0,z:2.2,ry:0,type:'wp'}
{id:'c1_10',room:'dining',x:-7.5,y:0,z:2,ry:0,type:'wp'}
{id:'c1_end',room:'dining',x:-14,y:0,z:-7.6,ry:0,type:'zone'}
{id:'c2_s',room:'cellar',x:-14,y:-5,z:7,ry:0,type:'zone'}
{id:'c2_hs',room:'cellar',x:-17.5,y:-5,z:6.5,ry:270,type:'foe'}
{id:'c2_1',room:'cellar',x:-9.2,y:-5,z:6.2,ry:0,type:'wp'}
{id:'c2_2',room:'cellar',x:-9.2,y:-5,z:2.5,ry:0,type:'wp'}
{id:'c2_3',room:'cellar',x:-20.7,y:-5,z:2.5,ry:0,type:'wp'}
{id:'c2_4',room:'cellar',x:-20.7,y:-5,z:-1.5,ry:0,type:'wp'}
{id:'c2_5',room:'cellar',x:-9.2,y:-5,z:-1.5,ry:0,type:'wp'}
{id:'c2_6',room:'cellar',x:-9.2,y:-5,z:-5.5,ry:0,type:'wp'}
{id:'c2_7',room:'cellar',x:-20.5,y:-5,z:-5.8,ry:0,type:'wp'}
{id:'c2_8',room:'cellarstair',x:-20.5,y:-5,z:-8.4,ry:0,type:'wp'}
{id:'c2_9',room:'cellarstair',x:-20.5,y:0,z:-17.6,ry:0,type:'wp'}
{id:'c2_10',room:'cellarstair',x:-19.4,y:0,z:-19,ry:0,type:'wp'}
{id:'c2_end',room:'kitchen',x:-14,y:0,z:-14.5,ry:0,type:'zone'}
{id:'c3_s',room:'piproom',x:-20,y:5,z:-5,ry:0,type:'zone'}
{id:'c3_hs',room:'piproom',x:-12,y:5,z:-4,ry:90,type:'foe'}
{id:'c3_1',room:'piproom',x:-17,y:5,z:1.6,ry:0,type:'wp'}
{id:'c3_2',room:'nursery',x:-16,y:5,z:4.5,ry:0,type:'wp'}
{id:'c3_3',room:'nursery',x:-11.5,y:5,z:9,ry:0,type:'wp'}
{id:'c3_4',room:'westhall',x:-9,y:5,z:9,ry:0,type:'wp'}
{id:'c3_5',room:'westhall',x:-9,y:5,z:-7.8,ry:0,type:'wp'}
{id:'c3_6',room:'servstair',x:-8.25,y:5,z:-9.4,ry:0,type:'wp'}
{id:'c3_7',room:'servstair',x:-8.25,y:0,z:-18.1,ry:0,type:'wp'}
{id:'c3_8',room:'kitchen',x:-10.2,y:0,z:-19,ry:0,type:'wp'}
{id:'c3_9',room:'kitchen',x:-14,y:0,z:-8.5,ry:0,type:'wp'}
{id:'c3_end',room:'dining',x:-9.5,y:0,z:-6,ry:0,type:'zone'}
{id:'c4_s',room:'workshop',x:0,y:0,z:-4,ry:0,type:'zone'}
{id:'c4_hs',room:'workshop',x:0,y:0,z:-13,ry:0,type:'foe'}
{id:'c4_1',room:'foyer',x:0,y:0,z:0.5,ry:0,type:'wp'}
{id:'c4_2',room:'foyer',x:-3.9,y:0,z:2.6,ry:0,type:'wp'}
{id:'c4_3',room:'foyer',x:-5.75,y:0,z:3.9,ry:0,type:'wp'}
{id:'c4_4',room:'foyer',x:-5.75,y:5,z:13.5,ry:0,type:'wp'}
{id:'c4_5',room:'westhall',x:-7.5,y:5,z:14.5,ry:0,type:'wp'}
{id:'c4_6',room:'westhall',x:-9,y:5,z:13.5,ry:0,type:'wp'}
{id:'c4_7',room:'westhall',x:-9,y:5,z:-7.8,ry:0,type:'wp'}
{id:'c4_8',room:'servstair',x:-8.25,y:5,z:-9.4,ry:0,type:'wp'}
{id:'c4_9',room:'servstair',x:-8.25,y:0,z:-18.1,ry:0,type:'wp'}
{id:'c4_end',room:'servstair',x:-8.25,y:0,z:-20.6,ry:0,type:'zone'}
```

## 7. Add to TECH.md

1. Yaw in radians: forward is (-sin yaw, 0, -cos yaw). Player y is the feet.
2. `roomAt` picks by y (floor - 0.5 to floor + h). `groundAt` returns the highest floor at or below y + 0.3.
3. `path(from,to,doorsOpen,{radius,avoid:[{x,y,z,r}]})` on a 0.4 m grid; `doorsOpen` is `{doorId:true}`.
4. `doors[id].locked` is `0`, an item id, or `'story'`.
5. `view={state,me,prompts,hostT,quality}`; main interpolates others 120 ms behind.
6. Prompts: range 2.2 m, `hold` in seconds, at most 3 shown.
7. Every interactable anchor has a prop with the same id, placed by importing ANCHORS; nobody retypes coordinates.
8. Scenes live in state: `scene:{k,t0,dur}`; players are `st:'scene'`; late joiners spawn at `cp`.
9. Seeded layouts pick from numbered candidate anchors into `puz[id].layout`; solutions never move.
10. Random numbers: mulberry32 on `state.rng` only.
11. Add to state: `epoch`, `deaths`, `chase:{id,leg,gap}|null`, `players[pid].stam`, `.tpN`, `.rtt`, and `st:'away'`.
12. Intents added: `{t:'hit',k}`, `{t:'slam',id}`, `{t:'brace',id,on}`, `{t:'carry',on}`.
13. `pid` persists in localStorage, room code in the URL hash; absent players are kept 120 s.
