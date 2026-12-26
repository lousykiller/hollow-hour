# The look: ink and puppet theatre

Approved (23 December 2026). Build everything to this page.

The house is a puppet stage, and four real kids have walked onto it. Everyone the house has kept is a hand-made puppet, lit like a real set and drawn like an old engraving. Creepy, handmade, a little funny, never cute and never clean plastic. Controls are Roblox-like. The look is not.

| | Do | Do not |
|---|---|---|
| **Shape** | Carved by hand: tapered, top-heavy, crooked. Thin legs, long necks, sagging lines | Boxes, perfect circles, even thickness, rounded toy blocks |
| **The four friends** | Real kids, halfway between lifelike and cartoon: real anatomy with a bigger head, eyes, hands and feet, bold brows, painted skin, hair in sculpted locks. One strong colour each. The only real people in the building. They stand in the same light, the same dark and the same ink shadows as the set (`hhInk`) | Puppet joints or strings on them, except in the One More Minute ending |
| **Everyone the house keeps** | Lanky puppets: residents, the Hush, the host, the Keeper. Peg joints, seams and strings show. Ghost children: head a quarter of the height, big hands and feet | Block bodies, smooth mannequins |
| **Faces** | Carved. Sunken sockets, glass eyes with small pupils, small mouth, paint worn off the cheeks | Stickers on a ball, big shiny cartoon eyes |
| **Monsters** | Taller and thinner than a doorway wants. One wrong thing each, tied to the broken promise, readable in silhouette | Gore, random spikes |
| **Surface** | Brush marks, stitches, chips, cracked glaze | Flat clean colour |
| **Shadow** | Ink lines in half shadow, crossed where darker, solid ink with a few pale scratches in real dark | Soft grey shading |
| **Line** | Dry pen line round shapes | Thick cartoon outline |
| **Colour** | Ink blue, bone, moss, ox-blood. One strong accent per room. One strong colour per kid, so friends are easy to find | Rainbow rooms |
| **Light** | Moon blue against one or two small warm lights | Even light |
| **Old gold** | Only for time and memories: the clocks, 1926, the replays, dawn | Gold as plain decoration in new work |
| **Movement** | Smooth, at the full frame rate, for everything that travels: players, monsters, the cast of a scene, cameras. The puppet shows in how things are made (joints, seams, strings, paint), in poses that are held, and in small ticks on a figure standing still | Stepped or dropped frames on anything that moves from place to place |
| **Where time is wrong** | The ink lines crawl | |

## Light tells the story

1. **Before the power is back** (acts 0 to 2) the house is moon blue and ink black. The flashlight is the main light. Hearths hold a red breath of coals, candles are out.
2. **Warm light means safe, or look here.** Only night-lights and things players are meant to find burn before the power: the night-lights, the dollhouse, Pip's fort. Outside, one upstairs window.
3. **The power coming back is a transformation.** Fires, gas and chandeliers wake, rolling out from where the switch was thrown. The front windows light up too.
4. **Time and memories** turn a room to old gold and let go. **Dawn** is the only light that comes in level through the windows.
5. **Outside, the moon stands behind the house** (`YARD_MOON`, `sky.js`). The open snow, the roofs and the branches are silver; the front and its long shadow on the drive are ink, with a thin light from the left that gives every sill and pillar one bright edge (two `sun` lamps at the end of `buildYard`, one with a `zone`). The only warm things are the porch lantern, one window, and the lanterns on the drive, which light themselves a pair at a time just ahead of the first player (`props/grounds_welcome.js`). A cutscene sets them with `view.lanterns`, 0 to 1; without it they stay dark in a scene.
6. Nothing strobes: at most two dips a second, three gentle swings a second, one slow sweep with reduced flashing.

### The dark (src/render/world/dark)

- **How far you see is the design.** The torch is a hard circle that reaches about 7 m. Outside it, moonlight reaches about 4 m and is weak, then solid ink: with the torch off a room is window shafts and silhouettes. Ceilings are the darkest surface. Outdoors the house is a black shape with one lit window until the beam finds it. Windows, night-lights and lamps still show from far off, and a long dark room keeps one far light to walk toward (`FAR` in sight.js).
- **A real choice.** Torch on: you see, and are seen. Torch off: over about four seconds your eyes open up and moonlight reaches further. Switching back on dazzles for a moment.
- **She carries the dark.** Bulbs, fires, windows and moonlight die around the Hush (`uGloom`) and creep back once she has gone. Night-lights never do. Before chase one the dark rolls out from where she stands, the torch sinks, and its light turns from warm to cold until the hunt is over, because warm means safe. Her long shadow lies on the floor ahead of her.
- **One warm light is the way.** A small flame with no candle (`dark/guide.js`) hangs over the place the puzzle belongs to, over the doorway that leads there, or at the last corner you can see. In a chase it follows the route. It shows the way, never the answer: a new step gets a light only by a line in `PLACE`, and never on a hidden thing. Strong in acts 0 and 1, faint in 2 and 3, gone after (`state.guide`, 3 to 0). So keep other warm light out of the first acts unless it marks something safe. Until the first hunt is over, eyes reach further indoors so nobody loses the door. `node tests/world/guide.mjs` walks every early step.
- **Scenes light a room with `state.mood`** = { room, cold: 0 to 1, warm: [[x, y, z], ...], lit: [x, y, z] or null }: the room goes cold and dim, the listed places stay warm, and one shaft of moon falls on `lit`. The flag `hides_lit` does the first two in the main hall by itself.
- **One shape per dark room.** Before the power is back, the stairs, piano, tablecloth, kitchen pots and dollhouse each stand in a faint pool of cold moon (`SHAPE` in dark/sight.js), so a room reads from its door with the torch off. It is part of the room shader, so it costs no lamp and never competes with the flame. It dies near the Hush. One shape per room, never warm.
- **Electric light is pools, not safety**: many bulbs are dead, some buzz, and between the pools the torch still has to open the corners. There is a soft warm floor, but nearly all of it is within a few metres of your own eyes, so what is close keeps its colour and the far side of a lit room does not. It is zero before the power and dies near the Hush. If a powered room reads warm and even, it is wrong. Three things stay findable: the way, the doors, and one hiding place per room, which stands in the pool of moon (`HIDE` in dark/sight.js). A friend within 4 m always keeps a face (`sight.friend`).
- **A freed resident's rooms are warm and safe for the rest of the night** (Rama, 2026-12-24). `src/shared/wings.js` says whose rooms are whose; `sight.home(room)` goes from 0 to 1 over a few seconds once they are at rest: half the dark, hardly a dead bulb, less moon, no cold pool, and a low lamplight of its own (`GLOW`). Over the maze the blizzard becomes a quiet snowfall and the four lanterns stay lit. The same list keeps hunts out, so warm never lies: if a written chase brings the Hush through, or the lights are out, the warmth sinks until she has gone. Everybody else's rooms stay as dark as they were.
- **Scratchboard.** Where it is solid ink, post.js draws the pen line pale instead of black, so frames, stairs and figures can just be made out. Whole strokes round big shapes only, never dashes on clutter, and hardly any once the room's power is on. The low quality tier has no pen line, so its moonlight reaches further.
- `view.dark` (0 to 1) sets how much of this applies. Cutscenes default to 0.4, the menu to 0, dawn rooms to 0. Puzzles you lean in to are always readable. Gentle and Settings > Brightness raise it all.
- New shaders in the house: spread `DARK` into the uniforms and use `hhGloom` from dark/glsl.js, or the thing will glow while the lights around it are dead. `node tests/world/dark.mjs` checks the flash rule.

### The house points the way (doorlight.js, storm.js)

- **Light under the doors.** A door you can open spills cool moonlight on the floor and through its keyhole, with a thread of it round the frame, so the door keeps its shape in a dark room. A locked door is dark. The door on the way forward is warm, brighter, and throws a long fan of light you can see from across the room. `view.way` or `state.guide.door` names it, one id or a list.
- **Names over the doors.** Doors people have to find carry a gilt board on the side they come from (`src/shared/props/boards.js`), which reads without the flashlight. The kitchen's swing door also has a round window with stove light behind it, above the height of the chairs.
- **One big shape per room reads in the dark.** In the hall it is the great clock: before the lamps are back its face and the case behind the pendulum hold a little old gold. Everything else may wait for the flashlight.
- **Calm ink.** Bare walls take fewer lines than things do (`calm` in `matnames.js`), and painted pictures take almost none, so the eye goes to the objects.
- **Feet.** Whoever stands behind a lit door blocks its light. It may be a friend. In a restless room (`state.shift` 2 or more) there are sometimes feet with nobody above them.
- The Hush takes this light like any other, so doors stop guiding you exactly when she is near.
- **The storm stops at the porch.** Snow falls hard everywhere outdoors, drawn as pen strokes along the way it moves. Inside 7.5 m of the front step it has stopped: large paper snowflakes hang in the air until dawn. Falling and stopped must never look alike.

## Through your own eyes

The game is built for first person and for third person, one tap apart. Eye height is 1.5 m, so what matters is what is at arm's length and what the torch circle lands on: door frames, handles, the edge of a table, the ceiling when you look up.

- Every room has one surprise up close, put where a torch will find it.
- **Not while you watch.** Things in the house change only when you are not looking at them, and a change never moves a collider. The sim (or the scare director) raises `state.shift[room]` by one, at any time. Each player's own game then waits until that thing is out of their view and shows its next version. So nobody ever sees it happen, even with four players, and nothing extra goes over the network.
- **Strings.** Everyone held by a promise hangs from fine pale threads that rise into the dark. They show only in torchlight. When the promise is let go they fall slack. Who has them (STORY.md): the residents, the Hush, Pip and the Keeper. Players only in the One More Minute ending. Gerald and the pets never. In the house they also hold the dolls, the sheeted figures and the great pendulum. Characters are the monsters thread's, the house is the world thread's.

## Screens: menu, HUD, puzzle panels, captions

The screen is the front of the same puppet theatre: paper, card, thread and ink, never glass or plastic.

| | Do | Do not |
|---|---|---|
| **Panels** | Cut card or old paper with a slightly crooked edge, one dry pen line round it, a cast shadow down and right as if it hangs on a thread | Rounded rectangles, blur, gradients, glow |
| **Colours** | Paper `#e9e1cc`, ink `#0b0f1c`, ink blue `#1c2947`, moss `#3d5140`, ox-blood `#7a2323`. Old gold `#d9a441` only for time, memories and saved progress | Pure white, pure black, gold buttons |
| **Buttons** | A bone or wax token with an ink drawing on it. Pressed: it sinks and its shadow closes. At least 48 px, 56 for actions | Glossy bevels, emoji |
| **Lettering** | Titles hand-lettered, uneven, bone on ink. Reading text in a plain, sturdy serif, 15 px or more, never tilted | Decorative type for anything that must be read in a hurry |
| **Movement** | 12 steps a second, small: a card drops in, swings once and hangs still. Press feedback is instant | Elastic easing, spinning, long fades |
| **Shadow** | The same diagonal ink lines, about 5 px apart, only at the edges of a panel | Lines behind text |
| **Players** | Each kid's one strong colour on their name, their marker and their hoodie | Colour alone: add their drawn face or initial |
| **Fear** | Ink creeps in from the corners | Red screen flash |

Captions sit on an ink strip with torn ends: speaker in their colour, line in paper white. Text always beats style: 4.5 to 1 contrast, checked in the lit foyer and in the dark yard.

## How to use it in code

- `src/render/style.js`: `hhInk(lit, albedo, p, n, ndv, crawl)` runs last on the finished colour. Rooms pass world positions; anything that walks passes its own bind-pose positions, so lines stick to the body. Assign `INK_UNIFORMS` to the material's uniforms.
- `hhBend(p, room)`: the house leans more the higher you look and never at the floor, so nothing you stand on or bump into moves. Every shader that draws a piece of the house must apply it.
- `src/render/post.js` draws the pen line from the depth picture on medium and high quality. The low tier has the ink shading without the pen line.
- Floors keep fewer lines near the player and where they are seen flat, so friends and small items stand out.
- `makeLit` in `src/render/world/materials.js` gives anything new the house light and the ink together. A placement can keep its warm light before the power with `o.awake`.
- Flashlight shadows skip floors, crumbs under 3 cm and anything far overhead (`thriftyShadow` in `mansion.js`).
