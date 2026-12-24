# The world: art direction and build plan
Owned by the world thread. Story facts come from DESIGN.md and REVIEW_STORY.md. Coordinates come from src/shared/mapdata.js. Numbers here are targets, checked in the viewer.

## 1. The picture we are after
A storybook drawn by someone who could not sleep. Chunky, slightly crooked, handmade shapes with bevelled edges (Roblox-friendly, readable on a five inch screen), lit like an expensive film.

1. **Two colours of light at war.** Cold moon blue (#5f86c4) owns the house. Small warm lights (#ffb35c) are safety. Every view has both, and the warm one is where we want you to look.
2. **One big shape per room.** Seen from the door, on a phone, you know the room from its silhouette: the clock, the piano, the long table, the pot rack, the coal furnace, the tall crib, the blanket fort, the turned-away mirror, the globe, the armour, the fallen chandelier, the projector.
3. **Deep darks, never mud.** Shadows go to blue-black (#070a14), not grey. Walkable floor always reads against the walls.
4. **Everything stopped at once.** 3:07 AM. Tea mid-pour, a dropped spoon still in the air, a page half turned, snow hanging by the porch. Dust lies on what people forgot, never on what they still use each night.
5. **Kept promises leave wear.** Nettle's path is worn into the nursery boards. Suet's one plate is spotless. Latch's door handle is polished to gold. Odette's side of the bed was never slept in.
6. **Eye level is 1.2 m and 1.6 m.** Pip's clues are low, adults' are high.

PG-14: dried stains, a drag mark from the kitchen to the cellar door, one handprint. Nothing grotesque.

## 2. How it is made
| Topic | Decision | Why |
|---|---|---|
| Geometry | Generated in code from small kits (bevelled box, lathe, sweep, cloth sheet, panel) | Contract: no model files |
| Textures | Drawn once at load by GPU shaders into two 512 px texture arrays (colour + height; normal + roughness + metal). 256 px on low tier | No download, and one material for the whole static house |
| Draw calls | Static room = one opaque mesh, plus at most one cut-out and one glow mesh. Layer index is per vertex | 3 to 5 rooms in view stay under 25 calls, leaving the rest for characters and effects |
| Light | Ray traced per vertex while the game loads, furniture included (under a second on a laptop) | Good enough already, and no baked files to go stale |
| Light states | Four separate light layers: MOON, FLAME (fires, candles, night-lights), LAMP (electric, after the fuses), DAWN. Each has a live colour and strength per room | off, dim, on, flicker, red and dawn are only uniforms. The power-on moment and the final sunrise cost nothing |
| Bumps under baked light | Each room passes its main lamp positions, so normal maps and polished floors respond to them | Baked light alone looks flat |
| Reflections | One small box-corrected cube map per shiny room, captured at load | Wet-looking marble and parquet. The ballroom mirrors use one captured in 1926 gold |
| Moving things | Lit by a probe lookup, `probe(x,y,z)`, plus the same flashlights | Characters sit in the scene |
| Visibility | Flood fill from the camera's room through open doors, clipped to each doorway | Hidden rooms cost nothing |
| Download | Baked light under 1.2 MB | Contract total is 6 MB |

If the build-time bake is ever stale or missing, the world falls back to per-room ambient plus ambient occlusion so nobody else is blocked.

**View budget for the world alone:** 90 draw calls, 150k triangles, 110 MB of textures on high, 35 MB on low.

## 3. State the world listens to
`state.lights[room]`, `state.doors[id]`, `state.flags`, `state.puz`. The world never decides anything; it shows it. Decorative motion (curtains, fire, dust, pendulum shadow) is local and seeded.

Flags wanted: `power`, `dawn`, `morning` (epilogue), `twist` (portraits turn), `deaths` (house notices), `dinnerSet`, `clockOpen`.

## 4. Room by room
Format: palette. **Big shape.** Props. *Story you can read without words.* Moves. Touch. Changes.

**The Drive.** Moon blue snow, black trees, one amber porch lamp. **The mansion front, 26 m wide, one window lit in the tower.** Crashed van with blinking hazards, fallen pine to jump, iron gates bent outward, dead fountain with a frozen child-and-fish statue, topiary, hedge walls as the boundary, sundial, sledge, mailbox stuffed with a hundred years of letters. *Four sets of small footprints lead in. Only a tall narrow set leads out, and it stops at the gate each time.* Blizzard, swaying lanterns, a curtain that drops when you look. Within 9 m of the porch snow hangs still and swirls away from your body. Touch: van horn, mailbox, sledge, one red welly.

**Foyer.** Black and cream marble, burgundy runner, dark oak. **Nine-metre clock, face at 3:07, between twin stairs.** Chandelier, armchairs, umbrella stand, coat hooks with many small coats from many decades, console with a guest book, brass speaking tubes, grandfather plant, the guest room's door under the balcony to the right of the front door. *The guest book has signatures from 1926 to last year and no departures.* The pendulum is still and its shadow swings. Changes: power, the clock face opens, dawn through the fanlight.

**Guest Room.** Night blue flowered paper, white panelling, yellow blankets. **A gauze hung over four small beds like somebody bending down, a sleeve for each.** Made up for a doctor who never came: a big bed never slept in, a card, a washstand, soap in its paper. The beds came down from the nursery, and there is always one more than there are of you. Everybody the Hush catches in the front of the house wakes here, facing the door. *Chalk low on the wall, once somebody has woken: SHE DOES THE CORNERS PROPERLY.* Changes: slept-in beds are made again, the hood sinks, the bedpost owls open their eyes, all while nobody looks. Morning: beds empty and made, the card gone.
It takes the library's front corner: `library.cut` in mapdata.js is that corner, and `guestroom` is listed before `library` because a place belongs to the first room that holds it. In `NIGHTLIGHTS`, `beds` are the anchors players wake in, one for each seat, and `ajar` is the door that stands open when they do. `n_foyer` kept its name so that old saves still load.

The great clock's second hand rests at 55 seconds and tries for the next one every 8 to 12 s (`src/shared/clocktry.js` is the shape of one try, `state.second` says when). It keeps still while the Hush is in the hall and moves first after she has gone. Each release (`suet_rest`, `nettle_rest`, `thorne_rest`, `latch_rest`) wins it one second. A scene holds the hand with `state.clocktry = { pull, shake, shiver }`. After `let_go` it runs.

**The first view (yard).** The third person camera stands about 3 m behind the four starting spots (x -1.65 to 1.65, z 32.7), so keep z 32 to 37 on the drive free of props. The fallen tree is bare 'wood', not 'bark', which takes snow on top and read as a drift nobody could pass. The van's knocked-out headlight rakes across it with low lamps. The party sign is away (`flags.sign_away`, set by the intro) while the film looks at the front door.

**Inside hiding places.** The lost children's rhyme about the Hush, in three hands (`src/shared/rhymes.js` says where, whose and when; `rhyme()` in props/lived_hides.js scratches it). Only the one inside sees it, and it never appears while somebody is in there. Keep words in the upper left: the breath button, the hands and Come out take the rest of a phone's screen.

**Parlor.** Moss green damask, walnut, brass. **Grand piano under a sheet of moonlight.** Family portrait over the fire, settee, two wing chairs turned toward each other, gramophone, tea table with tea hanging mid-pour, bay curtains, music cabinet. *One wing chair is worn through, the other new.* Moves: dying fire, curtains. Touch: piano, gramophone, portrait plaque.

**Dining Room.** Oxblood walls, white linen, silver. **Long table under a low twelve-candle fixture.** Mantel clock on the north side, place cards, sideboard, night-light by the kitchen door, serving hatch, twelve chairs of which four matter. *The smallest chair has a cushion and scuffed rungs.* Flames lean. Changes: chairs pulled out, candles light one by one.

**Kitchen.** Cream tile, copper, soot. **Copper pots hanging in a cloud over the island.** Iron range, dresser, cold room door with frost creeping out, servant bell board, chalkboard, sink with one drip hanging, little table with one spotless setting per player, F-grade certificate, colander, rubber duck. *Tally marks by the hatch: suppers served, none eaten.* Drag stain to the cellar door. Steam, swinging pots after impacts. Changes: dents in range, dresser and cold-room door during the fight.

**Servant Stair.** Torn striped paper, rope handrail. **The servants' bells on their springs, climbing with the steps.** One small window at the top of the well. Laundry line, buckets, boot rack, mouse hole with a tiny door. *Children's heights scratched low, a butler's note above: "I did not see this."*

**Cellar Stair and Cellar.** A brick vault over the steps, chalk numbers counting down, coal hands, two sagging pipes. **A furnace with a face, square in front of the arch, so it is what you walk down to.** Wine racks forming the dead end, fuse box, steam pipes and valve wheel, coal heap, barrels, preserves, drain. *The post with forty height marks, all "Pip, 8".* **At the dark east end of the north aisle, a wall of chalk numbers, one to ninety-nine, rubbed out and begun again, up to the ceiling. Never a hundred.** One More counts there (anchor `ce_count_spot`): a worn patch in the brick at a child's height, two clean soles in the dust. Ankle mist, drips, a rat that runs from light. Changes: power brings buzzing cage lamps.

**West Hall.** Faded blue paper, long runner. **A bath that came through the ceiling, hanging in the moonlight.** Row of children's portraits, faces to the wall. Night-light, wardrobe, toilet door ajar, lamp brackets shaped like hands, window seat. *Pale rectangles where portraits have been moved closer to the stairs.* Changes: portraits flip as she passes.

**Nursery.** Dusty rose, cream, too tidy. **A dollhouse as tall as a player, windows lit.** Tall crib, rocking chair in the doorway line, rocking horse, music box with three keys, toy shelves, alphabet blocks, paper moon mobile. *A groove worn in the boards from chair to bedroom door.* The dollhouse has live lights and dolls and holds its own dollhouse.

**Pip's Room.** Deep night blue, chalk everywhere, honey fairy lights. **A blanket fort like a circus tent.** Bed facing the window, wardrobe, chalk wall up to 1.3 m, glow stars spelling the tune, paper boats, medicine tray, calendar with one date crossed out again and again. *Every drawing has a sun. None of them is yellow, because she has none left.*

**East Hall.** Same house, untouched for longer. Cobweb silk, dust sheets. **An audience under dust sheets behind a drawn curtain, all facing Odette's door.** One set of clean footprints leading to Odette's door and stopping.

**Odette's Room.** Ash lilac, silver, pearl. **A tall three-part mirror.** Canopy bed made on one side, honey tray, songbook on the bedside table, dress form in a stage gown, wilted opera bouquets, open window with a frozen curtain. *Forty unsent letters: "Dear Pip."* Mirror words appear only in a flashlight circle.

**Library.** Bottle green, leather, brass ladder. **Two storeys of books around a glowing globe.** Lectern, reading lamps, card catalogue, bookcase door, heckling portrait, stacks to hide behind. *One shelf holds only sleep medicine, each book thrown and put back.* A few books breathe. Spines glow faintly in passing light.

**Gallery.** Charcoal walls, picture lights. **Five pointed arches, and at the end of them the biggest frame in the house: Pip at nine, without a face yet.** Her birthday portraits march toward it, always eight. Four clocks, suit of armour, velvet ropes, bench. *The frames get cheaper with the years.* Eyes follow. Today's portrait is painted from the real party.

**Ballroom.** Midnight blue, tarnished gold, moonlit parquet. **A fallen chandelier in the middle of a mirror-lined hall.** Tall arched windows, bandstand with waiting instruments, chairs along the walls, fallen garland, coat check, a cake a hundred years old. *Balloons still in the air.* Mirrors show 1926.

**Workshop.** Brass, lamp black, oilcloth. **The back of the great clock, gears three metres across, all stopped but one.** Projector and screen, workbench, speaking-tube hub, cylinder rack, jars labelled with children's names, lift cage. *A tiny pair of clockwork shoes, size for eight.* Over the bench, five china faces on pegs, each further on than the last: Sage, Ivy, Dex, Milo, and Wren, who is finished. Each time everybody looks away, one more has eyes. The gears tremble at a heartbeat. The jars glow and dim with it.

**Clock Tower.** Brass on storm sky. **Four glass clock faces, one per wall, with the blizzard behind them.** Bells, gear floor with a safe ring, minute hand, lenses, sofa-sized counterweights. Changes: lights die, then dawn through the east face, and the snow falls.

**Morning.** The same rooms with DAWN up and everything else down. Dust sheets off, portraits facing out, one door open.

## 5. Milestones and checks
1. **Shell.** Every room, stair, door and window built, textured, lit and visible through doorways.
2. **Furnished.** Every prop and collider above, all anchors, light bake over everything.
3. **Alive.** Weather, fire, dust, curtains, mirrors, state changes, morning.
4. **Wow pass.** Fable review from screenshots, then fixes, until Looks and World score 8 or more from someone who did not build it.

Each milestone ships with a screenshot sheet of every room at 844x390 in every light state, draw call and triangle counts from the worst view, zero console errors, and a collider check: every anchor reachable, every door passable, no prop in a door swing or chase lane (1.6 m clear on chase routes).

## 6. Agreements with the other threads
- Puzzle spots live in `src/shared/anchors.puzzles.js` (puzzles thread writes ids, the world thread may move positions). `src/shared/anchors.js` spreads them in. `type` names the prop to model there. Nobody hard-codes a position.
- Every player-facing word painted in the world (signs, plaques, room names) lives in `src/shared/text/world.js`, keyed by id.
- **The Den** (approved): above the nursery, floor y 10, reached by the dumbwaiter hatch on the kitchen's west wall at z -10.2. Narrow boards on every side, each side its own colour; the eaves are the dark end. A colander lamp over the rug and the fairy lights are lit whatever the power does.
- **The Hedge Maze** (`grounds_clipped.js`, `grounds_maze.js`): clipped walls gone round at the shoulders, rising in humps between domed corner posts (never below 2.4 m; arches 3.08 m clear for Thorne's hat), snow only in broken lengths, carved faces and worn gaps with eyes that shut when you look, in which about two lengths in three have gone wrong (belly, lean, uncut top, claws, somebody standing up inside). A clipped head faces the garden door with the first lantern burning behind its teeth; the mouth is a window, the way in is the arch on its left. Eleven shapes on the posts (teapot, key, moon, crow, boot, screw, balls, crown, fish, pawn, candle) and a pair of hares name the corners and turn their flat side to you. The three arches with a court behind them lead to the sundial.
- **Cases** (docs/CASES.md): the Signs of each resident are ours. Each truth object and gold replay needs a clear 4 by 4 m patch beside it.
- How to model: docs/PROPS.md.

## Memory

Safari closes a page that holds too much. The house gives its own copies back once the GPU has them: room and part geometry, pattern arrays and the paint sheet's canvas. So never read `geometry.attributes.*.array` of a room or part after `world.ready`; paint again with `P.repaint`, which sends only that picture. If the GPU context is lost, the page reloads. `node tools/memory.mjs` prints what the built game holds, chapter by chapter.
