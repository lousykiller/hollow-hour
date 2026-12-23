# Quality bar (set before building)

Ship only when every HARD GATE passes and an independent reviewer who did not build it scores every category 8 or more out of 10, with evidence (screenshots, logs, a play-through). Builders never score their own work.

## Hard gates (automated)
| Gate | Pass |
|---|---|
| Finishable | Bots complete the whole story, 1, 2 and 4 players, 5 seeds each |
| No dead ends | Any player can leave or join at any act; host leaving moves the game on in under 6 s |
| Online | 4 browser clients play the same session over the real transport code; also with direct connections blocked |
| Clean | Zero console errors in a full run |
| Phone budget | Under 160 draw calls and 220k triangles in any view; under 6 MB to start playing (voices stream in after, an act at a time, under 3 MB each); under 300 MB JS heap |
| Phone layout | Nothing cut off or overlapping at 667x375, 844x390, 932x430, 390x844; tap targets 48 px or more |
| Join | Room code to standing beside a friend in under 12 s |
| Flash safety | The racing-time ending never swings brightness more than 3 times a second; with Reduce flashing it is one slow sweep |
| Length | First full run 55 to 75 minutes, estimated from bots at human pace |
| Recovery | Reload mid-game returns you to the same party; all-asleep costs under 60 s |

## Scored categories (each 8+)
1. First minute: would a 14-year-old keep going?
2. Looks: lighting, materials, detail, readable on a phone screen
3. World: every room has a story, something moving, something to touch
4. Characters: you can tell who they are, and care about Wren and Pip
5. Story: clear, fair twist, an ending that lands
6. Scares: varied, earned, not repeated
7. Puzzles: clues are fair, hints work, no pixel hunting
8. Bosses: distinct, readable tells, co-op matters, moving finish
9. Controls and feel: Roblox-familiar, camera never fights you
10. Playing together: reasons to talk, help, laugh, and show off

## What only a person can confirm
Real frame rate and heat on real phones, joining over mobile data, whether it scares an actual teenager. Listed as open until tested on real devices.

## Added by the owner
11. Chases (8+): at least four authored chases plus unscripted ones, each close enough to scream at, 25 to 75 seconds each, with a real cost for being caught and a checkpoint wake-up. Simulated average player is caught at least once in 25 to 60% of chases, and nobody repeats more than 90 s.
12. Comedy (8+): at least 12 jokes that work in play, most of them caused by the players.
13. Voices and sound (8+): each character is recognisable with eyes shut, lines land on time and under the subtitles, nothing talks over a clue, and the house itself is frightening to listen to.
14. Residents' cases (8+): each promise is creepy before it is explained, the truth is findable, a wrong choice is a scare and never a dead end.

## From the first real playtest (the owner and a teenage tester, on a phone, 22 Dec 2026)
They did not get far. The reasons are now rules for every act, not only the first rooms.

Five principles:
1. Players always know where to go and what kind of thing to do there. Finding the way is free. Solving the puzzle is theirs: no goal line, mark, light or guide ever names the step that solves it.
2. No threat appears before its rule has been taught.
3. Motion is smooth. The puppet look comes from how things are made and posed, never from dropped frames.
4. Guidance is strong in the first rooms and fades as players learn.
5. Nothing reaches the screen or the speaker that the game did not mean: no debug text, no placeholder voice, no browser selection.

### Hard gates added
| Gate | Pass |
|---|---|
| Never lost | At every quest step the objective names a place and the problem there, never the object to use or the step that solves it, and the place is marked on the map. In acts 0 to 2 something in the world (warm light, an opening door, the guide) also points at it within 10 s of the step starting. A test walks every step and checks all three exist |
| Map | One tap opens a map of the house: rooms found, you and your friends, locked doors and what they need, and the goal marked in acts 0 to 2 |
| Taught first | Every verb that can save you (run, hide, look behind, sneak, stay quiet) and every foe's rule gets a safe lesson before the first time it can cost you. The sim refuses to start a chase or a boss whose lesson flag is not set |
| First scare | One small scare within the first 2 minutes of control, before the first lesson, so players know what kind of game this is |
| Smooth | People, monsters and cameras move at the full frame rate. Other players and foes are eased between network updates, with no visible snapping at 150 ms of lag. Stepped stop-motion is allowed only on something standing still (a head tick, a blink), never on anything travelling |
| Controls never stick | Lifting, losing or cancelling a touch always stops movement, and so does leaving the page. No long press anywhere selects, highlights or opens a browser menu. A test cancels touches mid-move and checks the player stops |
| Clean screen | No readouts, debug text or placeholder audio unless the link asks for them. Every spoken line is a recorded voice or it is silent |
| Chapter jump | For testing, settings can start any act with the right items, flags and checkpoint |

### Scored category added
15. Guidance (8+): a first-time player who reads nothing outside the game gets through the first three rooms without asking where to go or what to do. One guide introduces the house and its rules, speaks less each act, and is almost silent by act 5. Hints arrive when a player stalls, not before, start vague, and only the last one a player asks for may give the answer.

### How scores are taken from now on
Stills cannot score controls, motion, sound or guidance. Those four need a person playing on a phone, or a recording with sound. A review that could not test them says so and leaves them unscored.

### Open until the same testers play again
The eight gates above, on a real phone, with at least two players.
