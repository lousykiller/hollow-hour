# Modelling props

Every model is a small function in `src/render/world/props/<zone>.js`, keyed by furniture `type` (or by one prop's `id`, which wins). Where things stand is data in `src/shared/props/*.js`; sizes are in `src/shared/props/sizes.js`. Read `common.js` first: `sidetable` and `nightlight` are worked examples.

```js
export default {
  stool(P) { P.B.bevel('wood', -P.w/2, P.h - 0.05, -P.d/2, P.w/2, P.h, P.d/2, 0.015); P.B.legs('wood', P.w, P.d, 0, P.h - 0.05, 0.025, 'baluster'); },
};
```

## Space
You draw in the prop's own space, in metres. (0,0,0) is the middle of its footprint at its base. **The front faces -Z**, width runs along X. `P.w P.h P.d` are its size: the model must fill that box and not stick out of it more than a few centimetres, because the same box blocks people. `P.o` holds placement options, `P.rnd(a,b)` and `P.pick([...])` are seeded per prop, so copies differ and every phone agrees.

## Drawing: `P.B`
From `geo.js`: `quad box lathe tube surf`. From `shapes.js`: `bevel` (use it instead of box for anything seen close), `pillow` (cushions, sacks, stones, heads), `cut` (flat outline cut from board, carved shapes), `post`, `legs` (turned legs), `cloth` (drapes), `card`, `flatCard` (pictures). `B.at({x,y,z,rx,ry,rz,s}, () => {...})` moves and turns whatever is drawn inside, and nests. Everything takes `{color}`: `[r,g,b]` multiplied with the texture (may exceed 1), or a function of the point, good for dirt near the floor and fading.

Materials: `wood panel oak bark` · `brass copper iron` · `velvet linen leather carpet wicker` · `porcelain lacquer marble stone tile bone` · `parchment plaster brick flag soot snow` · `leaf snowleaf` · `glass` (see-through) · `mirror` · `glowA` (always lit, colour = brightness), `glowB` (follows candles), `glowE` (follows electric light), `glowPaint` (picture lit from inside) · `paint` (cards from the picture sheet) · `decal` (pictures with see-through edges laid 2 mm off another surface: stains, chalk, lace, cobweb).

`velvet leather lacquer linen porcelain` are pale, so tint them to any colour. Real things are not one flat colour: vary boards, darken undersides, add a worn edge.

## Pictures and writing
`P.paint(key, w, h, (g, w, h) => {...})` draws on the one shared 2048 sheet and returns a rect for `card`/`flatCard`. Budget: about 256x320 for a hero portrait, 128 for small things; reuse keys for copies. `import { write, specks } from '../paint.js'` gives stroke handwriting in `ink`, `chalk` or `crayon`. Never use system fonts for in-world handwriting. Words players read live in `src/shared/text/world.js` under your zone's key.

`P.fine(key, w, h, draw)` draws on a second, small sheet (1024x1280, full now) that belongs to the great clock, the one thing the opening film goes right up to. Its materials are `fine` (lit), `fineDecal` (lit, see-through) and `fineGlow` (its own light). Another hero close-up means growing that sheet: about 1 MB for every 200 rows.

## Light
`P.candle(x,y,z)`, `P.lamp(x,y,z,[r,g,b],strength,reach,channel)` (0 follows candles and moon, 1 electric), `P.flame`, `P.halo`. Lamps are baked, cost nothing per frame, and must stay where they are. Use few and mean it: every view wants cold moonlight plus one warm place to look. All `fixtures.js` functions accept `P` in place of `C`.

## Moving pieces
`P.part(name, [x,y,z], (b, node) => {...}, {hidden, rx, ry, rz})` makes a piece with its own pivot. Draw with `b` (or `P.B`, the same thing inside). It returns an Object3D: set `position`, `rotation`, `scale`, `visible`, or `node.tint(r,g,b)`. Parts nest. They are batched, so they are cheap, but only make a part when it moves, hides or changes colour.

`P.update(S => {...})` runs every frame while the room can be seen. `S` = `{ state, puz, flags, items, t, dt, snap, players, me, dist, near(m), light(room), glow, hint, emit, sfx, reduceFlash }`. `S.sfx(key, x, y, z, {vol, rate})` plays a sound of the prop's own on this phone only. `P.stage(mesh)` adds a mesh you built yourself, in world metres. `P.when(S => value, (value, instant) => {...})` runs only on change; jump straight to the end pose when `instant`. No `Math.random()` in anything two friends would compare; decoration may differ.

**Not while you watch.** `P.shift(n => {...}, {r, y})` runs when the house shifts this room (`state.shift[room]` goes up), but only once this player is not looking at the prop, so nobody sees it happen. Show version `n`: a doll with its head turned, one more coat on the hooks. `P.unseen(S => value, fn)` does the same for any value. Never move anything solid. Test with `setView(room, yaw, pitch, {shift:{foyer:2}})`.

**Strings.** `strings(P, [[x,y,z], ...], top)` from `props/strings.js` hangs a thing from fine threads.

The world never decides anything: it shows `state`. Decorative life (a rocking chair that stops when you look, a curtain, an eye that follows) is welcome and local. No strobing: nothing brighter or darker more than 3 times a second, and calmer when `S.reduceFlash`.

## Bar
- **Silhouette first.** Recognisable at arm's length on a phone, in the dark, by torchlight. Chunky, slightly crooked storybook shapes. No bare boxes.
- **Then one surprise up close.** Something only a curious kid notices.
- PG-14: creepy, sad and funny. Stains are fine, gore is not. No real brands, no copied characters.
- Budget: ordinary piece 200 to 900 triangles, hero piece up to 4,000, whole room's furniture under 25,000.

## Looking
`node tools/look.mjs .shots/a.png --rooms kitchen "near('ki_stove')" "near('ki_stove',{side:-60,torch:true,lights:'dim'})" "setView('kitchen',0.5,-0.05)"` then read the PNGs. `near(id,{dist,side,up,at,torch,lights,puz,flags,players})`. `W=800 python3 tools/sheet.py .shots/s.png 2 a.png b.png` makes a contact sheet. Look at every model you make from two sides, in `dim` with the torch and in `on`, and fix what is ugly. Then look at the room from its doors.

Before you hand over: `node tests/world/props.mjs`, `node tests/shared/map.mjs`, `node tools/build.mjs`, and zero console errors.

## A second night
`S.state.settings.last = { home, chars }` exists on every night after the host's first. `lastParty(S)` in `props/entry_again.js` gives the characters (`[]` on a first night). So far: the photograph in the foyer (`fo_again`; on a first night only a pale patch and a nail), last night's coats still on the hooks, and your own old footprints in the drive, with the tall ones that walked you out and went back in. Set it in the room viewer with `settings: { again: 1, last: { home: 1, chars: ['dex', 'ivy'] } }`.

## Walls the Hush can use
`wasdoor` marks where a door used to be: `fo_wall` and `eh_wall` are two sides of the same one (anchor `fo_brick`), `fo_wall_w` and `wh_wall` of the other. She may pass through a wall only there. `state.flags.wall_gone` stains the pair with `cold: 1` in her shape. Put any new one on both sides of its wall.

## Torn walls
`WOUNDS` in `src/render/world/ruin.js` lists, by room and wall, where the paper has come off, plaster has fallen to the laths and damp runs down. They are set by hand at eye height on walls people pass closely, one big one with whole paper round it, never on or behind a picture, clue, board, candle or hiding place. After hanging or moving anything on a wall in those rooms run `node tests/world/ruin.mjs` (it does not know about the candles).

## Mother's chair
Once `places_done` is set, the chair where Mother's card belongs squares itself to the table, and straightens whenever it was bumped and nobody is looking. `seatOf(S, k)` in `props/entry_dining.js` says whose seat is whose tonight; any of the four can be hers, and in the morning Pip has it.

## What is dealt

The answers change every game: who sits where, which fuse goes where, the order of the four books and the hours of the four gallery clocks. The sim deals them at the start (`src/sim/features/deal.js`, in `state.puz.deal`), so everybody in a party sees the same. Anything that shows one of these answers must read it, never a fixed copy: texts come from `src/shared/deal.js` (`told`, `hintsFor`, `lid`, `riddle`), and a painted surface uses `P.dealt(key, w, h, state => value, value => draw)`, which paints again when the value changes. Never put a dealt answer in a spoken line, because those are recorded.
