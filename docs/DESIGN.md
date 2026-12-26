# THE HOLLOW HOUR: design

> REVIEW_STORY.md is adopted in full and WINS wherever it differs from this file (lullaby lines, deaths tucked in, puzzle clues and solutions, Wren's shove, the hold-then-release ending, Odette's Room). Carry Wren is hunted by the Hush. Exact lines come from its script.

One line: four friends walk into a mansion where it has been 3:07 AM for a hundred years, to get the fifth friend out.

Audience: teenagers on phones, 1 to 4 players online, 35 to 50 minutes first run. Fear level (owner's call): PG-14 and INTENSE. It must make them tense, jump and scream. Some blood and violence is fine (old stains, dragging marks, a bloody handprint, hits that land hard, violent grabs); nothing grotesque, no dismemberment, no torture, no cruelty lingered on, no harm shown to Pip. Full scares are properly loud and in your face. Fear comes from being hunted, sound, sightlines, timing and sudden violence. Original world, names and art.

## Theme: "Everyone in this house is keeping a promise."
In 1926 Pip Vane, eight, lay dying of a sleeping sickness. Her father Alistair, a clockmaker, built a clock that stops the night so morning could never take her. It worked. It has been 3:07 ever since. Everyone in the house is stuck keeping the last promise they made, long after it stopped being kind.
- Nanny Nettle promised: "I will never take my eyes off her."
- Cook Suet promised: "No child goes hungry in my house."
- Mr. Latch the butler promised: "No guest leaves without a proper goodnight."
- Odette, the mother, promised: "I will sing until you sleep." Alistair took her voice to power the clock, because the lullaby would have let Pip go. She is now THE HUSH.
- Alistair promised: "I will not let you go." He is THE KEEPER.
Bosses are never killed. Each is put to rest by being released from the promise. Players should feel a little sad each time.

## The twist
The Hush hunts you all game. She is tall, veiled, mouthless, and every time she catches you, you wake up nearer the front door. She was never attacking. She was carrying children OUT. The Keeper, whose kind voice on the intercom has been "helping" you, is the one who needs you to stay: the clock runs on heartbeats of children who are awake at 3:07.
Fair clues planted: caught players wake nearer the exit; the Hush never enters while someone is asleep; she turns children's portraits to the wall; her handwriting on the mirror "GO HOME"; the kind voice always sends you deeper; Pip draws the "bad man" with clock hands.

## Cast
Playable (each has one power nobody else has, never the only way to finish; rules in src/shared/powers.js and docs/STORY.md. Pick at lobby, duplicates allowed with alternate colours):
- MILO REYES, 15. Mustard hoodie, headphones. Jokes when scared. Power: finds the way. His flashlight shows small bare footprints that walk ahead of him to the next room.
- SAGE OKAFOR, 16. Green cardigan, round glasses, notebook. Power: reads clues. Unread notes and loose things flash for her from across the room, and she pencils one observation on every clue, never the answer.
- DEX MARLOW, 16. Red varsity jacket. Acts brave. Power: strong. Lifts and throws heavy things (the crash draws hunters), counts as two on a door, wakes friends fast, shoves the trunk in Odette's room aside.
- ANYBODY can pick up one of the small things that lie where the Hush walks (a book, a boot, a cup) and throw it at her, above all to free a friend she has hold of. A miss fools nobody: there is no throwing to distract.
- AIMING, for everything that is thrown (`AIM` in shared/powers.js): tap to aim and look with a free thumb, then tap to throw; or hold, slide, let go. An arc and a ring show where it lands, gold when it will hit somebody. Simple hands: one tap throws.
- IVY CHEN, 15. Purple oversized jumper, paint on hands. Quiet, notices things. Power: fits anywhere. Crawls into gaps nobody else fits, some with a second way out. Nothing can catch her inside.
Each also keeps a small edge: Milo's battery lasts longer, Sage sees glints from further away, Dex sprints longer, Ivy makes less noise.
They bark contextual one-liners, reacting to each other (who is present is taken into account).
- WREN CALLOWAY, 13. The fifth friend, Dex's step-sister, yellow raincoat, one red welly. Went in on a dare the other four made. Guilt drives the group. Talks on the walkie-talkie from minute one. Rescued in act 3, follows and helps, taken in act 5, saved at the end.
- PIP VANE, 8, a small warm glowing ghost in a nightgown. Speaks over the walkie in act 1, through chalk, then in person. She is not a prisoner's bait. She is tired. She wants it to be morning.
- BISCUIT, ghost corgi. Pettable by everyone at any time. He is the hint system: leads you to the current objective, growls before danger, wakes sleeping players in solo.

## Controls (Roblox feel)
Landscape first, portrait works. Dynamic thumbstick on left half; drag on right half turns the camera; pinch zooms, all the way in is first person. Round JUMP button bottom right, beside it one button that is SNEAK while the house is quiet and SPRINT for the whole of a chase (never in a boss fight; shared/peril.js `hunted`), FLASHLIGHT above. Proximity prompts float on objects: tap or hold with a ring. Hotbar bottom centre shows the shared satchel. Chat bubble button opens quick phrases and emotes (wave, dance, scream, point, sit, "come here"). No free text and no voice, so nobody can say anything nasty to a kid; friends call each other separately.
Stick pushed gently is a sneak (silent). Keyboard and mouse also work.

## Core loop
Explore, find a clue, solve, open an area, meet the thing that lives there, put it to rest, earn a voice cylinder, and hear one more line of the lullaby. The Hush patrols between beats.
- NOISE: sprinting, jumping, dropping things. A small ear icon pulses.
- LIGHT: flashlight battery drains slowly, recharges when off. The Hush flinches from light for 2 s, then is angrier.
- ASLEEP: when caught you fall asleep. A friend holds WAKE for 3 s. Alone after 25 s, you wake at the nearest night-light. All asleep: everyone wakes at the last night-light, puzzle progress kept. Never lose more than 60 s of progress.
- HIDING: wardrobes, under tables, curtains. While hidden, hold the breath button in a timing ring.
- SATCHEL: key items are shared by the party, so nobody can walk off with the key.

## Lullaby (memorise it; it is used five times)
Five notes: E G A G D, on instruments with symbols moon, star, bird, star, door. Words: "Hush, the moon, the star, the bird; close the door, not a word."
Used: parlor piano (learn), nursery music box (recall), servant bells, ballroom, finale.

## Map (metres, north is -Z, ground floor y 0, upstairs y 5, cellar y -5, tower y 20)
See src/shared/mapdata.js. Yard, Foyer (two storeys, nine-metre clock facing the door, twin stairs, balcony over the door), Parlor, Dining, Kitchen, Servant Stair, Cellar Stair, Cellar, Library, Gallery, Ballroom, West Hall, Nursery, Pip's Room, East Hall, Odette's Room, Workshop (behind the clock), Clock Tower.

## Acts
### 0. The Gate (3 min)
Blizzard, broken-down van, hazard lights. Tutorial by doing: move, look, jump a fallen tree, flashlight on for the snow-buried path. Wren on the walkie: "Guys? The door was open. There's... music." Porch lamp lights as they near. All on the porch: doors open by themselves. Inside, doors slam, lamp dies. Title card over the clock: 3:07.
### 1. Goodnight (7 min) Foyer, Parlor, Dining
Kind voice on the brass speaking tubes: "Guests! How lovely. Do stay in the light." Biscuit appears. 
- Puzzle PORTRAIT AND PLACES: the parlor family portrait shows who sits where. Four place cards are scattered. Set the dining table correctly; each correct place lights its candle. Reward: tuning key.
- Puzzle PIANO: sheet music torn in two halves (one in each room). Play moon star bird star door. Reward: kitchen key, first line of the lullaby.
- Scare: chairs at the dining table are all pulled out when you turn back. First Hush sighting: she crosses the balcony, soundless.
### 2. Supper (9 min) Kitchen, Cellar
Mini-boss COOK SUET: enormous, a copper stockpot jammed over his head. Blind, hunts by SOUND. Sneak. He serves plates to nobody. 
- Cellar: lights out. Find 3 fuses, two players needed for the steam valve (solo: the valve holds for 14 s). Restore power: every chandelier in the house comes on, the mansion transforms. 
- Boss: he wakes. Ring servant bells to make him charge into the stove, the dresser, then the cold room. Then someone sits at the little table and eats the soup. He takes off the pot, and he is just a tired man. "Clean plate. Good." He sleeps. Reward: voice cylinder 1.
### 3. Lights Out (9 min) West Hall, Nursery, Pip's Room
- DOLLHOUSE: an exact model of the mansion, with working tiny lights, and tiny dolls of the players in the room where they really are right now, moving live. Put the four family dolls where they were at 3:07 (clues: a diary page, a cook's order, a stopped watch, a photograph). As the last one goes in, a fifth doll, tall and veiled, is standing behind yours.
- Mini-boss NANNY NETTLE: porcelain, moves only when nobody is LOOKING. Keep her in someone's view while others wind three music-box keys and play the lullaby. Solo: Biscuit's stare holds her for short windows. Rest: Pip says "You can blink now, Nanny."
- Wren is behind the wardrobe in Pip's blanket fort, holding a small cold hand. Reward: cylinder 2, Wren joins.
### 4. The Last Dance (9 min) Library, Gallery, Ballroom
- LIBRARY: books that hum; a riddle by the family sets the order of four volumes; the bookcase swings.
- GALLERY: birthday portraits of Pip, 1926 onwards, always eight. The odd one out is dated today and shows the players. Order the hands on four clocks by the portraits. Eyes follow.
- Mini-boss MR. LATCH: a tailcoat of shadow among waltzing ghosts. Only LIGHT shows which one is real (he casts no reflection in the mirrors). Two beams on him pin him, three pins and the shadows burn off. Solo: one beam, longer. Rest: everyone says goodnight to him, literally, with the emote button, and he opens the door. Reward: cylinder 3.
### 5. The Truth (5 min) Foyer clock, Workshop
Three cylinders in the clock: Odette's voice rolls through the house and the clock opens. Workshop: hand-cranked projector shows the family film. The twist lands. The kind voice stops being kind. Wren is taken by a hand of brass. The Hush is standing behind you, and does nothing. Someone must hold out the cylinder to her. She takes it. The mouth comes back. She breathes in.
### 6. 3:08 (7 min) Clock Tower
THE KEEPER: half man, half clock, wearing the tower. Four phases that recall everything:
1. SOUND: ring the bells to draw his hammer arms into his own gears; jump the sweeping minute hand.
2. SIGHT: gear-faces creep when unseen.
3. LIGHT: burn the four lenses.
4. LULLABY: the lights die. The Hush sings; players play moon star bird star door on the great bells.
Then no fight at all. All living players hold LET GO together on the clock hand. It moves one minute. 3:08. Pip takes his hand. "Papa. I'm sleepy." Dawn comes through the glass.
### Epilogue
Walk out through the same rooms in morning light, dust and birdsong. The portrait has changed. Credits with party awards (Loudest, Bravest, Best Friend, Most Naps, Pet Biscuit the Most). Walkie crackles once more after the credits.

## Scares (12 authored, plus an ambient director)
Director tracks tension, never fires twice within 50 s, alternates loud and quiet, and prefers whoever is alone. PERSONAL HAUNTINGS are seen by one player only, so they shout and nobody believes them.
Slam, chairs, balcony crossing, face at the window in lightning, cold-room door, dollhouse fifth doll, mirror that is late copying you, portrait of you with eyes shut, wardrobe already occupied, waltzers all stop and look, brass hand, Hush behind you.
Settings: Scares Full or Gentle (no loud stings, no face pops), reduce flashing, volume.

## Replay
12 keepsakes with a short memory each; 14 badges; Nightmare mode after finishing; every game is dealt afresh (see below).

## Owner additions (Rama, required)
### Chases: long, loud, and you can die
At least four authored chases of 40 to 90 seconds with a hunter visibly gaining, plus unscripted Hush chases (15 to 30 s) any time she spots you. Heartbeat, music layers, red edge, doors you can slam behind you (hold to brace it with friends while it buckles), furniture to vault with JUMP, a stumble if you look back too long, one wrong turn that costs time. The hunter is slightly faster than a jog and slightly slower than a sprint, and stamina is finite, so every chase is close.
1. Act 1 end, THE FIRST HUNT: the lights die room by room towards you, then she comes. Dining, parlor, foyer, to the kitchen door.
2. Act 2, THE COOK UPSTAIRS: power comes back, he is standing right there. Cellar, up the stone stair, kitchen, into the boss fight.
3. Act 3, CARRY WREN: her ankle is hurt, one player carries her (slower), the others brace doors and distract. Pip's Room, west hall, servant stair.
4. Act 5, THE HOUSE FOLDS: the Keeper's brass arms punch through walls and floor behind you, workshop to the lift.
### Dying
Caught in normal play: you go down, a friend has 20 s to wake you. Not woken, caught in a chase alone, or everybody down: black, a held breath, and you WAKE at the last checkpoint, in bed sheets, gasping, back in the same situation (as in Hello Neighbor). The world keeps solved puzzles. Checkpoints are few: the six night-lights, about one an act. The house notices: small changes after each death (a chair moved, a tally on the wall, a new line).
### Laugh out loud
Horror and comedy alternate; a laugh resets the nerves for the next scare. Needed: at least 12 real jokes, most of them physical and player-caused. Seeds: Suet's kitchen has a terrible inspection certificate and he is hurt by it; a haunted toilet that flushes at tense moments; you can wear the stockpot, a lampshade, a colander, a wig, and foes comment; Biscuit steals the key and wants to be chased; the speaking tube politely puts you on hold with hold music mid-chase; a rubber duck that squeaks when stepped on during a stealth section; a portrait that heckles your puzzle guesses; ragdoll tumbles down stairs with bowling-pin sounds; fart cushion on the dining chairs, set by Pip a century ago, that Mr. Latch sits on; dance emote makes the waltzing ghosts copy you, and if all players dance the boss is briefly too embarrassed to attack; awards at the end that roast everyone.

### Intensity (Rama, 2026-12-23)
PG-14. Every act needs one moment that makes a group scream out loud, and a slow stretch of dread before it. Catches are violent and fast: a face fills the screen, a hand drags you backwards down the hall by the ankle, the phone view hits the floor, black. The tucked-in wake-up is eerie because of that contrast. Suet slams through doors and throws cleavers that stick in the wall; Nettle's face splits wider each time you look back; Latch pulls people into the floor by their shadow; the Keeper hits hard enough to throw players across the room. Blood: dried stains, drag marks to the cellar door, a handprint that is fresh the second time you pass. Gentle mode stays for anyone who wants it.

## Different places at the same time

Puzzles that want the party spread through the house. Every one of them can be finished by one player.

| Where | What the party does | Playing alone |
| --- | --- | --- |
| Act 2, the serving hatch | Three seconds on the bell rope in the dining room, and the cook goes to the hatch, faces it and hears little else for 18 s, whether or not anybody still holds the rope, so everybody can cross the kitchen. Then he hands out a plate, slams it, and rests for 6 s | He stays 26 s, long enough to walk round |
| Act 3, the dollhouse | One watches. Tap an empty room to light a candle there for everybody else; tap a friend while she is out to warn only that friend. A room flickers just before she steps into it | The candles are answered alone, as before |
| Act 5, winding the house | Three clocks in three parts of the house (dealt, see below), all ticking at once. The time a clock runs gets shorter with more players: 55, 26, 13, 13 s, and half as long again after each failure | 55 s is enough for the round trip, and it grows |

The dollhouse shows the Hush only where she really is. The pale doll beside somebody answering a candle is a scare and never the real one. She does not come into the kitchen or the nursery while the candles are lit.

## Something to do for everybody (Rama, 2026-12-24)

Every puzzle is set for the friends who are playing: with four, all four play a part, with three, all three. A job that somebody has already had says whose turn it is. The rules live in `src/sim/features/crew.js`.

- **Who counts:** every phone that is linked and in somebody's hands. After 75 s without a touch, or 8 s without a line, the puzzle closes up around the others, and opens again when that friend is back.
- **Nobody is ever stuck on a friend.** Two minutes after the first "your turn", anybody may do it.
- **Alone** every puzzle has its own way through, and no button ever mentions a friend.
- More friends than parts: the one left over gets a job of their own. More parts than friends: a fair share each.

| Where | With friends | Playing alone |
| --- | --- | --- |
| Act 1, the place cards | Four cards, shared out | All four |
| Act 1, the piano | Each reads another piece of the page, and tells the one who plays | The whole page |
| Act 2, the fuse box | One reads the notice on the far wall of the cellar, the others fit the fuses. Whoever read it cannot fit as well, and it never goes in the casebook | All of it: the notice is painted on the lid of the box, and the valve stays where it was turned |
| Act 2, Pip's supper | Everybody at the table eats a share, 4 s in all | 4 s |
| Act 3, the dollhouse | One watches, the others light candles in different rooms | The candles are answered alone |
| Act 3, Nanny's keys | A key each; whoever is left over looks at her | All three |
| Act 4, the coloured glass | A glass each; the fourth breathes on the frost | All of it |
| Act 4, the lanterns | Four lanterns, shared out | All four |
| Act 5, the library | Four books, shared out, and every phone shows other lines of the riddle | All four, the whole riddle |
| Act 5, the gallery | Four clocks, shared out | All four |
| Act 5, three clocks at once | A clock each; the fourth lifts the weight | 55 s, which is enough for the round trip |
| Act 5, Pip's hand | A little way across the floor she asks for a second hand | She does not ask |
| Act 6, the great clock | A voice each; the one left over holds the pendulum still | 3.2 s a voice, no pendulum |
| Act 6, the film | One cranks, the others hold the sheet straight. Without a hand on it the sheet sags and the film waits | 33 s with the crank |
| Act 6, the blank cylinder | One holds it out, and she only comes nearer while nobody in the room walks. After 25 s she stops minding | 2 s |
| Act 7, the great bells | Everybody has a bell of their own | All of them |

Left alone on purpose: the short walks between rooms, which are the quiet moments.

## What a big moment tells you (Rama, 2026-12-23)
1. **The idea, at the start, in plain words.** What this one does and what stops them: the cook is blind and charges at any noise. The goal line says it, and he shows it himself once.
2. **What to use and where it is, they find.** No goal line names a bell, a lantern, a lens or a crank before somebody has used one.
3. **"It works!" and how many are left**, the moment something helps. If it did not help, the line says that too.
4. **A card at the end** says what happened and what it means: you got away, you stopped him, he will not hurt you now.

The lines are in `OBJECTIVES` (`src/shared/text/puzzles.js`), chosen in `JOBS` (`src/sim/quest.js`). `tests/foes/goals.mjs -v` prints them for every fight.

## Dealt afresh every game

The host's game deals these from its seed, so a whole party has the same house and the next game has another. `src/sim/features/deal.js` deals, `src/shared/deal.js` words the clues.

| What | How many ways |
|---|---|
| Who sat where at supper, with the painting, the plates note, the hints and Mother's chair to match | 24 |
| Where the four place cards lie | 14 places; every one of the three rooms always has at least one |
| Which fuse goes where, with the fuse box lid or the notice on the wall | 6 |
| Where the fuses, dolls and library books lie | 9, 10 and 9 places |
| The order of the four books, with the riddle | 24 |
| Which hour hangs over which gallery clock | 24 |
| Where the torn music lies | 6 |
| The order of the song: the torn pages, the stars over Pip's bed, the music box, the great bells, and which line is heard first | 12 |
| Which way round the cook's plate goes, with the chalkboard. The cold room is always last | 2 |
| Where Mother and Nanny were at 3:07, for the dollhouse, with the slip on the tray and the diary | 6 |
| Which coloured glass comes first, with the gardener's notebook and the beams | 6 |
| Which three clocks wake the great one, with the pictures over its keyholes | 8 |

Her five lines are recorded once each, and each is about one sign, so the first four can come in any order and still rhyme. The door is always last: it is the line the father cut.

Kept the same on purpose: Pip in her own bed, Papa behind the clock and what each resident needs (they are the story), and the hedge maze (footprints, scares and hiding places are fitted to it).

## Tasks for the hands

The ring round the thumb shows the work done as the host counts it, never the seconds the thumb has been down: a full ring means it is done.

Rama, 2026-12-24: yes to turning the long button holds into tasks for the hands. Put your thumb on the button and it becomes the thing itself: turn, pull or swipe. No new buttons, and while a hand is busy the other prompts step aside. `src/shared/hands.js` lists every task and reads the thumb, `src/ui/grip.js` draws it, and `effort(api, pid)` in `features/lib.js` says how well it goes: 1 is a steady pace.

| Where | The hand | What can go a little wrong |
|---|---|---|
| Tuning the piano | Turn the tuning key | |
| Kitchen door, first chase | Twist the key | It sticks once, for less than a second, with her behind you. Never twice. What is turned stays turned, and alone it is shorter (1.8 s of turning, otherwise 2.4) |
| The serving hatch | Pull the bell rope | Two or three good pulls, then he comes by himself |
| The boiler valve | Turn the wheel, then hold it | |
| Pip's supper | Dip the spoon | |
| Nanny's toys | Twist the keys; two on one key are faster | |
| The lanterns | Strike the match | |
| The three clocks | Wind them round | |
| Pip's hand, ballroom | Hold it and walk with her | Let go and she stops and waits. Nobody can run with her. The ending uses the same gesture |
| The film | Crank in circles; it runs on for a moment by itself. Pull the sheet tight now and then | Too slow and it sags. The wrong way and it runs backwards, never past what has been said |

Rules: one clear thumb motion on the real thing, no score. An easy pace counts as full, and hurrying gives little. Never blocked: a hand that only rests on it works at half pace after 5 seconds. A plain hold does the same at full pace for the keyboard, for bots, and with the setting Simple hands. Left as plain holds on purpose, because keeping still is what they mean: the pendulum, the watch, the light for the doctor, holding out the cylinder, and the last minute.

