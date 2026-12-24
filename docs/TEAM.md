# Team contract

The lead (thread "Build haunted mansion co-op game") owns everything not listed here, and merges. Read TECH.md, then REVIEW_SYSTEMS.md section 7. Where TECH.md and this file differ, this file wins.

## Who owns what
| Thread | Files |
|---|---|
| Lead | src/shared/{world,mapdata}.js, src/sim/{index,state,players,doors,api}.js, src/net, src/audio, src/ui (except panels), src/render/{index,camera,post}.js, src/main.js, tools, tests/{shared,net,sim,play} |
| Mansion 3D | src/render/world/** except the two rows below, src/render/style.js, src/shared/{props,anchors}.js, src/shared/props/*, src/render/dev/{rooms,world*}.js, docs/STYLE.md. Judges style and budget (130k triangles, 90 draws a view) for all three |
| Lighting | src/render/world/{lights,sky,fx,tower_light}.js (falling snow is storm.js and light under doors is doorlight.js, both Mansion 3D), src/render/world/dark/**, the light parts of materials.js, the ambient table at the top of bake.js |
| Lived-in rooms | src/shared/props/lived.js, src/render/world/props/lived_*.js, the `lived` block in src/shared/text/world.js |
| Monsters | src/sim/foes/**, src/render/characters/** (everyone but the four players), src/render/scares/**, src/shared/foes.js, src/render/dev/chars.js, tests/foes |
| Player characters | src/render/characters/kids/** (Milo, Sage, Dex, Ivy), first person hands in src/render/characters/eyes.js; the ghost guide: src/render/characters/host.js, src/sim/features/host.js, tests/features/host.mjs |
| Puzzles and comedy | src/sim/features/**, src/sim/quest.js, src/ui/panels/**, tests/features |
| Character powers | src/shared/powers.js, src/sim/features/powers.js, src/render/powers.js, tests/features/powers.mjs, tests/play/powers.mjs |
| Sound indicator and hearing | src/shared/hearing.js, src/ui/ear.js, src/sim/features/ears.js, tests/foes/earshot.mjs, tests/features/ears.mjs, tests/play/ear.mjs |
| Menu and character select | src/front/** (title, join, host, line-up, loading, the live stage behind them), src/render/dev/front.js |
| Story | docs/STORY.md (the one story canon), src/shared/script.js (every spoken or shown line) |
Need a change in someone else's file? Message the owning thread; tiny additions at the end of anchors.js are fine by anyone.

## Git
Work on your own branch, small PRs into main, rebase before opening. Every PR must build (`node tools/build.mjs`) and pass the tests in the folders it touches. The lead merges, usually within minutes. main is always playable.

## Everything in the sim is a feature
```
export default { id, init(api), step(api,dt), prompts(api,pid,out), use(api,pid,promptId), hold(api,pid,promptId,t), puz(api,pid,a), event(api,ev) }   // all but id optional
```
src/sim/index.js loops over FEATURES (src/sim/features/index.js) then FOES (src/sim/foes/index.js), in fixed order. Modules hold NO state of their own; everything is plain JSON in `state`, so a host change costs nothing. Clients call `getPrompts(state,world,pid)`, so `prompts` must be pure: read api.state only.

`api` (src/sim/api.js):
```
state, world, anchors, t                       // t = state.t seconds
rng()                                          // 0..1 from state.rng, the only randomness
emit(ev)                                       // ev.to = pid for one player only
say(id, {to, who, vars})                       // id is a key in shared/script.js; falls back to showing the id
sfx(k, x,y,z), shake(a), music(k), toast(id)
give(item) take(item) has(item)
unlock(doorId) lock(doorId, why) openDoor(id) closeDoor(id)
light(room, mode), lightsAll(mode)
noise(x,y,z,radius,pid)                        // heard by foes this tick: api.noises
present()                                      // pids that count for "everyone" gates: st ok and pose under 3 s old
all(gateId, fn)                                // the present rule plus 20 s straggler timeout
near(pid, anchorId, r)
tp(pid, x,y,z,yaw)                             // the only way to move a player
setSt(pid, st, data), down(pid, by), wake(pid), wipe(by)
checkpoint(nightlightId)
goto(stepId), step()                           // quest.js owns the table
scene(k, dur, data)                            // state.scene; players st 'scene' until it ends
badge(k, pid), stat(pid, key, add)
```

## State additions to TECH.md
`epoch, deaths, chase:{id,leg,gap,t}|null, boss:{...}|null, scene:{k,t0,dur,data}|null, catches:[{pid,by,room,x,y,z,t}]` (max 60), and per player `wear, stam, tpN, rtt, carry, seen (state.t of last pose)`. st adds `'away'`.
`voice:{id,at,end,was?}` is the last line the Voice said to everybody, written by `api.say`. `npcs.host` is the ghost guide, there only while his lamp is lit; to have him seen saying a line, add its id to BEAT in src/sim/features/host.js, and a new place to stand to SPOTS.

## Players and movement (lead)
Client moves itself; host reads poses. `p.noise` is a radius in metres, `p.sneak`, `p.stam` 0..1. Slam and brace are doors.js: intents slam/brace; foes ask `api.world.doorBlocks(state, id)` and call `api.pound(id, dt)`, which returns true when it bursts.

## Rendering
main builds `view = {state, me, prompts, hostT, quality, input, fear, reduceMotion, reduceFlash, gentle}`; other players and foes in view.state are already smoothed.
- World: `createWorldView({renderer,scene,quality,map}) -> {group, ready, onProgress, update(view,dt,camera), visible:Set, solids, prop(id), socket(anchorId), stats()}`. Reads lights, doors, flags, puz from state itself.
- Actors: `createActors(scene,{quality}) -> {update(view,dt,camera,visible), playScare(k,opts), stats()}` from src/render/characters/index.js.
- Shared light hook for every material: `makeLit(material, opts)` from src/render/world/materials.js.
- Budgets per view: world 90 draws and 130k triangles, actors 60 draws and 80k.
- Panels: `createPanels(root, {send}) -> {open(id), close(), update(view)}`.

## New ground since the reviews
The Glasshouse and a 39 m hedge maze (mapdata MAZE, fixed layout) north of the kitchen: a new act 4 between Wren's rescue and the library, now act 5. See the "Fresh air" section below. Acts: 0 gate, 1 goodnight, 2 supper, 3 lights out, 4 fresh air, 5 last dance, 6 truth, 7 3:08.

### Act 4, Fresh air (story thread may rewrite; the shape is fixed)
They have Wren and try to leave. The front door is iced shut. The Voice, warm: "The garden gate, then. If you must. Do mind Thorne." In the glasshouse, turn three coloured panes so moonlight reaches the frozen moonflower; it opens and drops the garden key.
THORNE the gardener promised: "I will see the paths clear, so no one is ever lost." He is hedge and briar in a man's coat with a lantern for a face and shears for hands. He hunts by FOOTPRINTS in the snow: tracks fade in 40 s, walking in a friend's prints leaves none, crossing your own trail confuses him. Topiary beasts move when he is near.
Goal: relight the four path lanterns (hold 4 s each). At the centre: a sundial and one small gravestone. PHILIPPA VANE, 1918 to, and nothing after. Pip: "That one's mine. Papa wouldn't let them finish it."
Chase c5, the big one: the lanterns go out, the hedges close, 60 to 75 s to the way out, which is lit one lantern at a time by whoever stays brave. He is put to rest when all four lanterns burn and he can see his own path home. "There. Path's clear. Mind how you go." The gate leads only back to the house. The library key hangs on the sundial.

## Rulings on the reviews
- Chases run 25 to 75 s including gates. c4 goes foyer, west stair, west hall, nursery, Pip's Room, west hall, servant stair, lift (the hall floor has fallen in).
- Names from a fixed list plus the character name; no free text.
- The clock door is not sealed in c4; the Keeper caves in the dining side.
