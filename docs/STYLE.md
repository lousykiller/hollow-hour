# The look: ink and puppet theatre

The house is a stop-motion stage. Everyone in it is a hand-made puppet, lit like a real set and drawn like an old engraving. Creepy, handmade, a little funny, never cute and never clean plastic. Controls are Roblox-like. The look is not.

| | Do | Do not |
|---|---|---|
| **Shape** | Carved by hand: tapered, top-heavy, crooked. Thin legs, long necks, sagging lines | Boxes, perfect circles, even thickness, rounded toy blocks |
| **People** | Lanky puppets. Kids: head a quarter of the height, big hands and feet, thin neck, wrists and ankles. Peg joints and seams show | Block bodies, smooth mannequins |
| **Faces** | Carved. Sunken sockets, glass eyes with small pupils, small mouth, paint worn off the cheeks | Stickers on a ball, big shiny cartoon eyes |
| **Monsters** | Taller and thinner than a doorway wants. One wrong thing each, tied to the broken promise, readable in silhouette | Gore, random spikes |
| **Surface** | Brush marks, stitches, chips, cracked glaze | Flat clean colour |
| **Shadow** | Ink lines in half shadow, crossed where darker, solid ink with a few pale scratches in real dark | Soft grey shading |
| **Line** | Dry pen line round shapes | Thick cartoon outline |
| **Colour** | Ink blue, bone, moss, ox-blood. One strong accent per room. One strong colour per kid, so friends are easy to find | Rainbow rooms |
| **Light** | Moon blue against small warm lights | Even light |
| **Old gold** | Only for time and memories: the clocks, 1926, the replays, dawn | Gold as plain decoration in new work |
| **Movement** | Poses step 12 times a second for people, 8 for monsters. The body still travels smoothly, so controls stay sharp | Floaty tweening |
| **Where time is wrong** | The ink lines crawl | |

## How to use it in code

- `src/render/style.js`: `hhInk(lit, albedo, p, n, ndv, crawl)` runs last on the finished colour. Rooms pass world positions; anything that walks passes its own bind-pose positions, so lines stick to the body. Assign `INK_UNIFORMS` to the material's uniforms.
- `hhBend(p, room)`: the house leans more the higher you look and never at the floor, so nothing you stand on or bump into moves. Every shader that draws a piece of the house must apply it.
- `src/render/post.js` draws the pen line from the depth picture on medium and high quality. The low tier has the ink shading without the pen line.
- Text on screen: hand-lettered, bone on ink. No glossy buttons.
