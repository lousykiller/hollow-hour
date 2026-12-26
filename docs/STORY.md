# The Hollow Hour: story canon

SPOILERS. This is the one source of truth for the story. It replaces the story parts of DESIGN.md and sections 1, 4, 7 and 8 of REVIEW_STORY.md. Exact lines are in `src/shared/script.js`. Puzzle solutions and gags are still in REVIEW_STORY.md sections 5, 6 and 9, with words in `src/shared/text/puzzles.js`.

## In one breath
Four friends dared a fifth to walk into a mansion where it has been 3:07 AM for a hundred years. They go in to get her back. The thing hunting them is trying to carry them home, and the kind voice helping them is what keeps the door shut.

## Theme: a promise kept past the point of kindness
Everyone in the house is stuck keeping the last promise they made. Nobody is a monster. Nobody is killed. Each is put to rest by being released from the promise, and each release should sting a little.

| Who | The promise | How they are released |
|---|---|---|
| Mr. Suet, cook | "No child goes hungry in my house." | Someone finishes the supper Pip could not |
| Nanny Nettle | "I will never take my eyes off her." | Someone else takes the watch, and Pip tells her she can blink |
| Thorne, gardener | "I will see the paths clear, so no one is ever lost." | He learns the doctor got home, and sees his own way |
| Mr. Latch, butler | "No guest leaves without a proper goodnight." | He gets to say goodnight to Pip |
| Odette, mother, the Hush | "I will sing until you sleep." | Her voice is given back |
| Alistair, father, the Voice and the Keeper | "I will not let you go." | Everyone lets go together |
| One More, the clockwork child | "I will count to a hundred, and then come and find you." | The clock moves, the count finishes, and Pip lets it find her |
| The four friends | The dare. Nobody promised Wren anything, and that is the point | They go in, and nobody gets left |

Each of the house's people is a case to solve across their wing: signs, a creepy welcome, the work, the truth, the release. The full design is in [CASES.md](CASES.md), and it wins for how each release works.

## What really happened
In 1926 Pip Vane, eight, was dying of a sleeping sickness. Alistair, a clockmaker, built a clock that stops the night, so the morning that would take her could never come. Odette's lullaby would have let Pip go to sleep for good, so he took her voice and used it to seal the clock. It has been 3:07 ever since.

Before she was ill he had already built her somebody to play with. On her last afternoon she told it to count to a hundred and come and find her. It is still counting. See One More, below.

## Decided with the owner
All of this is approved: the brass hand, Gerald, Pip's death as a release, the wrong choice, time racing forward at the end, Willow, Roadie and Benny, the haunted hedges, and One More: a fifth child who turns up in the party, and the figure in the cellar, as the same character.

## Rules of the house (the building must never break these)
1. The clock runs on the heartbeats of children who are AWAKE at 3:07. The Voice wants visitors awake and inside. That is why he asks "are you quite awake?" Fright keeps a child awake, so a frightened heart is worth more to him. The house learns what frightens each player and aims at it.
2. The Hush hunts awake children to put them to sleep and carry them to the front door. Asleep, they are no use to the clock. That is why you wake tucked in, shoes side by side, in the guest room next to the front door. See The guest room, below.
3. She can reach the front door. She can never open it. It opens only for morning.
4. She does not enter a room where someone is asleep. Light makes her hurry, never angrier.
5. She hums. She has no mouth and cannot explain.
6. The speaking tubes end at the glasshouse. Outside, nobody is guiding you, and the quiet should feel wrong.
7. Time runs at the same speed inside and out, but in the house nobody ages and nobody feels it go. Every clock and phone says 3:07. That is why Gerald's forty years felt like five hours, and why the players walk out on the same morning they went in.
8. The Hush can pass through a wall only where there used to be a door. Alistair bricked some up to keep her from Pip, and she still walks the house as it was in 1926. It never worked. Each place shows as a paler door shape in the wallpaper, so it can be spotted. She never does it during a chase, where doors must hold, and the front door was never bricked up, so rule 3 stands.

## The Voice: fair play
Warm, funny, and always right about puzzles. The one time he steers you away from something, the piano, it is because the song hurts him. Players should like him. He never lies outright. His tells: he never says "morning", never mentions an exit, counts the players, and always sends them further in. The script test enforces the first two. Odette's name never shows before act 6.

## The host: the guide who fades
The owner's idea after the first playtest: whoever talks to you at the start should be the guide, tell you enough of the story to care, and be needed less and less. So the Voice gets a body. He is the same man as the Keeper, which means the guide you trusted from the first minute is the twist.

**What you see.** A kind old gentleman made of lamplight, gold and slightly see-through, fading out below the knee. He is always near a lamp and never follows. The glare hides his face, so nobody can quite describe him. An open pocket watch hangs in his left hand. **His right hand is always behind his back.** Nobody comments on it. It is the brass one.

**What he does.** He says why and tells the story. The goal line says what and where. He never repeats the goal, and he gets one line per new thing. He speaks only in recorded lines, never in murmurs. Nobody has to stand still to listen. The lines he is seen saying are listed in `BEAT` in `src/sim/features/host.js`.

| When | He says | What it teaches |
|---|---|---|
| In the title scene, before anybody has seen him, over the clock | `host_clock_1`, `host_clock_2` | Time has stopped here |
| Still in the scene, whispering. His voice goes, a breath of nothing, and then her | `host_dont`, then her `hush_shh` | Be quiet in this house |
| **Her first visit**, below. He is only a whisper | `host_coming`, `host_hurry`, `host_still` | Hiding, before anything hunts you |
| She has gone. He lights up for the first time, by the left stairs, and bows as if nothing had happened | `host_wall`, `a1_voice_hello_1`, `a1_voice_balcony_1`, then `host_missed` if somebody did not hide, then `host_found` | Her name, and humming means hide |
| Straight after | `host_name`, `host_plan` | The action button and the map |
| The plan is taken, or 45 s have passed | `host_pip_1`, `host_pip_2` | The story, and her name: Pip, eight, who fell ill |
| Then the dining room | `a1_voice_wren`, `a1_sage_children`, `a1_voice_table`, and `a1_voice_table_done` when it is set | The first puzzle, see Mother's chair, below. "She is upstairs, with the children" lands harder now |
| Early, but never while she is coming: the cupboard bursts open and an armful of children's coats falls on whoever opened it, sleeves round their neck | `first_coats`, on screen. He says nothing, which is worse | The small early scare. First sign of the lost children |
| Act 2, just inside the kitchen, right after the first hunt | `new_benny` | Benny |
| Somebody has already started playing the piano, never before | `host_piano` | He does not want something. That is a first |
| Act 2 | `a2_voice_cook` only | One hint |
| Suet is released. He gutters, and for one frame there is brass | `a2_voice_after`, `host_fade_1` | Freeing people costs him |
| Act 3 | `a3_voice_up` only. He is an outline at the head of the back stairs, and goes out before anybody reaches him | |
| Nettle is released | `host_fade_2` | You can do this now |
| Act 4, the kitchen shelf, only his voice in the tube | `host_cat`, `host_cat_2` | Willow. Almost the last kind thing he says |
| The glasshouse | `a4_voice_last`, and his lamp goes out | The tubes end here. You are on your own |
| Act 5 | The `a5_voice_*` lines, with no body | He sends you further in |
| Act 6 | The gold goes out and his right hand comes round | |

**If the party is stuck** at the table he speaks once: `host_stuck_cards`. He stays quiet at the piano. From act 2 it is Benny who helps, if he is with you (see below), and the written hints are only for players who ask.

### Meeting Pip
The owner's ask: the first area is where the stage is set, and players have to know who Pip is before they go upstairs. So the first act answers one question, a piece at a time, while hands are busy with the place cards and the song. Everything upstairs comes over Wren's walkie, so it is one set of recordings for any party.

| When | Who says what | What players now know |
|---|---|---|
| The welcome | The host: a little girl called Pip lived here. She was eight, she fell ill, and everyone who loved her promised her something | A name, and a sad old story |
| On the way to the place cards, after the hearing lesson | Wren has found a girl in the wardrobe who will not say who she is. A friend: "That's who we saw in the window!" (Ivy, if she is here) | The shape in the intro was real |
| Once the host has spoken of Pip and her mother's chair | Wren hears him in the pipes and asks. **"Are you Pip?" "Yes. I'm eight. Are you ill too?"** A friend: "But that was a hundred YEARS ago." (Sage, if she is here) "No it wasn't. It was tonight. It's always tonight." | It is the same girl, and time has stopped for her |
| At the piano | "Everybody promised me something. Now they can't stop." Wren: "You're coming home with us." Pip: "I am home." | Why the house is full of people like this, and somebody else to save |
| A little later | She draws them, and the Hush (`a1_wren_hush`) | |
| The song is played, and the host says they do not play it here | "That was Mama's song. She sang it every night. Then she stopped." | A question nobody asks out loud yet |

- **What she may know.** Pip says only what happened to her. She never says who the host is, who the Hush is, what morning would do, or that she is dead. She calls the host nothing at all in act 1. She first says "Papa" out loud in act 4.
- **"I am home"** is never answered. It is the first hint that taking her along is not how this ends.
- **Her voice** is heard before she is seen. She is plain and curious, never spooky. Over the walkie from act 1, in the room from act 3.
- **It never gets in the way.** One talk at a time, never while anybody is hunted, and nothing waits for it. A party that is very quick hears less. The order and the pauses are in `src/sim/features/pip.js`.

### The clock that tries
The owner's idea: the first room inside must make it plain that time has stopped. A thing that is already still reads as furniture, so what players see is something **trying to move and not being allowed to**. It is the great clock, facing the front door, and it now has a second hand.

1. **In the title scene.** The door slams and the lamps go. Silence. The camera goes up to the dial. The second hand strains toward the next mark, bending, trembling, and is dragged back. Then again. The third time is the hardest: everything hanging in the hall shivers with it. From nowhere, warm: `host_clock_1`. The music climbs with the hand. It is wrenched back, and 3:07 slams up with the biggest hit of the opening (the owner wants this moment dramatic). Then dead silence, and into it `host_clock_2`. Then she is seen, below.
2. **When he finally shows himself,** after her first visit, he says "Guests! At this hour." It is always this hour. Then: "I keep the time here." He means it. Nobody notices until act 6.
3. **It creaks. It never ticks.** The first tick of the night belongs to `a5_wind`, and until then no clock in the house strikes either. When the power comes on in act 2, the tower creaks: that clock tries too. After act 5 clocks may strike, so One More Minute keeps its two.
4. **It never stops trying,** whoever is or is not looking, and it needs no more words. When she is in the hall it does not dare. When she has gone through the wall, the hand is the first thing that moves.
5. **It gets a little further each time somebody is released:** one second after Suet, two after Nettle, three after Thorne, four after Latch. It stopped at fifty-five, so by then it strains to within a hair of sixty, as One More gets to ninety-nine. Then it is dragged back as always. Nobody mentions it. The minute hand stays on 3:07 until 3:08.

**Keep the opening short.** The lines are said during the scene. To pay for it, `a1_voice_count_*` is no longer said, and his welcome is folded into the end of her first visit, where he already had something to say. The clock does not strike in the scene: a clock that has stopped has nothing to strike with.

### Her first visit
The owner's scene, and the owner's "Shhhh". She sees you, you hide, and she comes through the hall. Nobody can be caught in it. It all runs on without a pause, so that being seen is the reason to hide.

**In the title scene, after the clock.** The first version went from the clock to her in seconds, and the owner found it jumpy: it needs the friends in it, and room. So the shots are few and long, about 40 s in all, and anybody can skip it.
1. **The friends, together.** One slow, warm shot of all who are playing, close enough to see faces. They are frightened, so they joke. Everybody has something to do, whoever is in the party:

| Playing | Who speaks |
|---|---|
| One | `title_a`, a small laugh at themselves (`title_laugh`), and after hers `title_alone`: "That wasn't me." |
| Two | `title_a`, `title_b`, both laugh, then the first friend: `title_who` |
| Three | `title_a`, `title_b`, all laugh, then the third: `title_who` |
| Four | `title_a`, `title_b`, `title_c`, all laugh, then the fourth: `title_who` |

2. **One laugh too many.** They crack up, all at once, because they are scared. One after another they stop. Somebody is still laughing. `hush_laugh` starts underneath theirs, so nobody can say when it began: a delighted giggle through closed teeth. "Who's still laughing?" Then nothing.
3. **Her.** Their faces come up, all of them. The camera pulls back over their heads and rises, past the stairs, to the dark balcony, where there is nothing to see, and the same giggle comes again, alone, slower and lower than a person should be able to. Lightning: the windows behind her go white, and she was standing there all along, much too tall. **The lightning does not go out.** It hangs in the glass for a long breath, like everything else here, and the thunder never comes.
4. **In on her.** Half a second to see that somebody is there, then the camera rushes at her, eight metres in two seconds, while the light in the window dies. Him, whispering, no longer cheerful: `host_dont`, "Oh dear. Quite still, all of you. Do not let her..." **His voice gives out before the end of the sentence.** Half a second of nothing. One long finger goes up. `hush_shh`, and the camera is drawn the last bit in.
5. **Straight to the players,** hands on, on her last breath. Nobody is on the balcony any more.

**What pays off later.** The laugh is a mother's, playing hide and seek and pretending she cannot find anybody. In act 5 Pip explains it without knowing that she does (`a5_pip_laugh`: "she laughed with her mouth shut. I always heard."). In act 7, after "You found me!", the same laugh comes once more, close and dry, and it is the happiest sound in the game (`a7_odette_laugh`). And at 3:08, when all the stopped snow has landed, **the thunder from the first room finally arrives.** The music tells the same story: the clock's tune is always stopped on its fourth note, that note is the one that hangs with the frozen lightning, and the late thunder lets it fall to the fifth. The tune that stuck in the first room is finished when time moves.

**In play:**
1. Her steps, overhead and then down, toward the dining room door. All four hiding places in the hall glow, and nothing else does. Each player's own nearest free place glows brightest on their own phone, so four friends do not run for one cupboard. A whisper, from nowhere: `host_coming`. Anybody still in the open after about 8 s gets `host_hurry`. As she comes in, `host_still`. From here he is silent. **The glow is for this one time.** After it, players look for the places themselves.
2. She walks to the middle of the hall and stops. The humming stops with her. She looks round slowly, at every hiding place in turn, and comes close to each. For anyone in the open, she looks straight at them and lets them be.
3. She rises, and flies out through a wall, where the paper is paler in the shape of a door. The clock's hand is the first thing to move.
4. Two seconds of nothing. From nowhere, `host_wall`, one of the two. Then his lamp comes up, and there he is for the first time, bowing: "Guests! At this hour. How lovely." Then `a1_voice_balcony_1`, which **introduces her properly, by name: the Hush** (the owner's ask; until then nobody has said it and her caption has no name), then `host_missed` if somebody did not hide, and last, for everybody, the rule: `host_found`. The joke is that he behaves as if nothing had happened.
5. Then the welcome: `host_name`, `host_plan`, the plan, and the story of Pip.

**What it really was.** She was never hushing the children. She was hushing *him*. He is the one who was talking, and he is the one she has spent a hundred years trying to keep them from. The "Shhhh" is the only word she has until act 6 ("I'm sorry I couldn't say"). In act 6 she does it once more, straight to his face, just before "Go up. I have him" (`c4_odette_shh`), and this time it is plain who it is for. Until then nobody says so.

He, for his part, is hiding the players from the one person trying to get them out.

The balcony before the first hunt is now the second time she stands there, and only `a1_voice_balcony_2` plays.

### The name: the Hush
The owner likes this name, and wants players to know it and be afraid of it. So it is given once, properly, and then everybody uses it.
1. **Nobody says it before he does.** Her "Shhhhhhh" has a caption and no name. The goal line says "Hide".
2. **He says it like something he would rather not say.** "Ah. You saw her." His lamp sinks. "We call her the Hush." On her name the card `name_hush` comes up, THE HUSH, in the lettering of 3:07, over dead silence, and the lamp comes back with "She takes children, I'm afraid."
3. **The name comes with its rule.** `host_found`: "When you hear the Hush humming, hide. When the humming stops, do not breathe." So her sound must keep to it: when she leaves, the humming *fades away* into the distance. When she is listening for somebody, it *stops dead*. Never the other way round. They get to try it once in safety, on the way to the place cards (`host_ears`): she hums behind a wall, stops dead when anybody walks, and goes on when they creep. If they never creep she still leaves, and he says nothing, because `host_ears_done` would be a lie.
4. **The friends shout it.** `bark_hush_<who>`, when she starts to hunt. `hush_near`, whispered, when her humming comes near. `bark_chase_*` stays for everybody else who chases them.
5. **The house is afraid of her too.** Suet lowers his voice. Nanny uses her to frighten children into behaving. Wren reports that Pip drew her, and used up the whole black crayon (`a1_wren_hush`). Mr. Latch, who knows perfectly well who she is, says: "We do not use her name, sir. We say the Hush." That is a clue: she has one.
6. **The lost children made up a rhyme.** Scratched inside hiding places, half in one and half in another, in different hands, and only after her first visit: HUSH IS HUMMING, RUN AND HIDE. HUSH IS QUIET, SHE'S OUTSIDE. Once somebody has read both halves: `hide_rhyme_say`.
7. **And then it is taken back.** In act 6, when she has said "Pip?", the same card comes up in the same lettering: ODETTE. From there on nobody calls her the Hush. In the epilogue Pip has written her answer beside it, bigger, in chalk: MAMA IS HUMMING, SLEEP TIGHT. MAMA IS QUIET, GOODNIGHT.

### The guest room
The owner's call: being tucked in on the floor by the front door is odd, so the first area has one proper guest bedroom, and that is where you wake.

**Whose it is.** It was made up that night for the doctor, who was to sit with Pip until she was better. The road was closed and he turned back (Thorne's case). Nobody has ever slept in it. So the children are put to bed in the room that was meant for the man who might have saved her.
- **Why there.** It is the bedroom nearest the front door, and the front door is as far as the Hush can carry anybody. There are plenty of beds upstairs. She never uses them for this. It is a fair clue, and Sage says so (`bark_clue2_sage`).
- **What is in it.** One good bed with a card on the pillow, FOR THE DOCTOR, and beside it small beds carried down from the nursery one at a time, as children came. There is always one more made up than there are of you. Every corner is folded perfectly. The night-light is here, and so are your shoes, side by side.
- **The bed faces the door,** and with the door open you see the front door from the pillow. That is the first thing she wants you to see.
- **The first look,** in act 1: `first_guestroom`, and the host says `host_guestroom`. He would rather nobody lay down.
- **After the first catch,** low on the wall by the smallest bed: `guest_chalk`. Pip has been tucked in by her too.
- **Later in the night,** wherever a night-light has a real bed near it, she uses that one: the nursery beds from the west hall, this room again from the library. Nobody should wake on a bare floor.
- **In the epilogue** the beds are empty and made, and the doctor's card has gone.

### Mother's chair
The owner's detail. The family each had their own seat at supper, and Pip was never to sit in her mother's, because Odette was very particular about her space. It explains the first puzzle and pays off three times.
1. **Act 1, the table.** As they reach the dining room: `a1_voice_table`, then `host_cards`. On the first card found: `host_cards_mother`, which is also a clue. If any other card is set at Mother's chair: `host_cards_wrong`, once.
2. **When the candles light,** Mother's chair slides in by itself and squares up exactly to the table. From then on, if anybody knocks or sits in it, it is straight again when they look back. Nobody comments. She is in the house and she still minds.
3. **Act 5,** outside Odette's Room: `a5_pip_chair`. She was never a terrible woman. She was somebody's mother.
4. **Epilogue.** Pip's place card is at Mother's chair, with a cushion on the seat so that somebody small could reach the table. Chalk underneath: `ep_chair`. It mirrors the act 1 chalk under Nanny's chair, HA HA. P. 1926.

The seating is dealt afresh for every game, so the chair is wherever Mother's card belongs that night: either end or either side. The family painting in the parlor shows the same seating.

**Fair play.** Every word is true. Hiding from her really works. He wants you to hide because children she puts to sleep are no use to his clock.

## Teaching: who explains what
The owner's rule: a new idea is introduced by a voice, smaller things by words on the screen, and every solved puzzle ends by saying what it meant and what you gained.

**Never give away the answer.** Also the owner's rule, and it wins over the rest of this section. No line, card or goal says what to do with a thing. It says what somebody noticed, and players make the jump.
- **Say what you have, not what it is for.** "You have a tuning key." Not "A piano needs one."
- **A teacher shares an observation, not an instruction.** "He's following where you've been." Not "Walk in a circle."
- **Danger is the exception.** How not to be caught is never the puzzle, so hiding and not looking away are said plainly.
- **Being stuck earns a nudge.** Still a nudge. The plain answer is only for players who ask for it.

1. **Spoken, once, the first time it matters.** The teacher changes as the story does. If a teacher is not there, the goal line carries it alone.

| Act | Teacher | Ideas |
|---|---|---|
| 1 | The host | The map, hiding, how well she hears, the table, staying in the light |
| 2 | The host, less, and Wren on the walkie | Being quiet. `a2_back_key`: why anybody would go back into that kitchen, he has the key to Wren. `a2_still`: he listens for whoever rang. `new_case`: he is stuck, not mean |
| 3 | Wren, through the wardrobe door | `new_blink`: do not look away |
| 4 | Pip, and Wren | `new_tracks`: he follows where you have been. Lanterns and hedges (`c5_wren_lamp`, `a4_wren_hedge`) |
| 5 | Pip | `new_mirror`, `new_goodnight` |
| 7 | Wren, shouting | `new_bell`, `new_faces`, `new_glass`: the tower's three rules |

The host teaches rules that suit him. Wren and Pip notice things that set people free. Players should feel that change without being told.
**Every danger shows its rule once before it can hurt anybody.** One safe beat each, with one line:

| Who | What players see | Line |
|---|---|---|
| The Hush | Her first visit | `host_coming`, `host_found` |
| Suet | A pan falls across the kitchen. He charges it, flattens it, and stands there listening | `a2_voice_cook` before, `teach_suet` after |
| Nettle | A sound behind you. You look. She is closer | `new_blink` |
| Thorne | Through a gap in the hedge, he walks along old footprints one by one, past somebody standing off the trail, and stops where they stop | `new_tracks` |
| Latch | He bows to a dancer across the floor. A breath later the dancer is gone | `teach_latch` |
| The Guests | The coats in a hall get up and waltz past, and drop when the music stops | `teach_coats` |
| One More | Its first count beside somebody's hiding place comes when nothing is near enough to hear | `teach_count` |
| The Long Hand | It comes out, feels about, and knocks on the door they have just shut | `teach_longhand` |
| The Keeper | His hand comes down where its shadow has been growing | `teach_hand` |

Thorne does not hunt light. Lit lanterns slow and calm him, because they mean nobody is lost.

2. **On screen only** (`first_`): night-lights, song lines, cylinders, the casebook, keepsakes, holding your breath, and what a case is.
3. **After a puzzle** (`won_`): one card, two lines. The story line is in script.js and the plain gain is in text/puzzles.js. Never in a chase, a boss fight or a scene, and never after LET GO, where nothing should explain itself.

## Cast
- **Wren Calloway, 13.** Yellow raincoat, one red welly. Funny when frightened. Dex's step-sister. Once found, she refuses to leave without Pip. She is never a prize: in act 6 she is taken because she shoves a player clear.
- **Dex Marlow, 16.** Made the dare. Loud when scared, quiet when sorry.
- **Milo Reyes, 15.** Jokes as a shield. Laughed when she went in.
- **Sage Okafor, 16.** Notices the logic is off before anyone else. Had a speech ready and did not give it.
- **Ivy Chen, 15.** Notices people. First to see that the Hush's hands are gentle.
- **Pip Vane, 8.** Speaks over Wren's walkie in act 1, in chalk where nobody is with her, and in person from act 3. Not bait and not creepy. She is tired, she is curious, and she wants it to be morning.
- **Willow, Roadie and Benny.** Pip's animals. See below.
- **Gerald, 14, and Donna, his little sister, now 50.** See below.

## The lullaby
Hush now, moon, you've had your say. / Hush now, star, be on your way. / Little bird, tuck in your head. / One more star, then off to bed. / Close the door and let me go. Morning's coming. I love you so.
Notes: moon, star, bird, star, door. Lines are earned one at a time: piano, Suet, Nettle, Latch, Odette. The last is the one Alistair cut.

## The intro
Five long shots, and each one builds to something, the way the clock does inside (the owner's ask, 2026-12-26: it felt choppy, and it is where players decide whether they are excited). (1) Wren's phone, in one take: the dare, herself with the lit house behind her, off she goes, the open door, somebody in the hall. (2) Now: the headlamps die and the house goes dark in front of them, one row of windows after another, until there is one. (3) Along their faces while she talks on the walkie. There is music in there, and it is kind of pretty. Dex finds it funny; Ivy is looking at something else. The door slams. (4) From behind their backs in on the last lit window, and the shape in it. (5) Dex, and then in through the gate, which shuts behind them, and round to the house and its name, without a cut, into the players' hands. All its times are in OPEN, `src/shared/scenes.js`.

The iron gate swings shut behind them. Friends nobody is playing are shut outside the bars and shout that they will keep the lights on. They run for it too, and it shuts in their faces; when nobody plays Dex, Dex is the one who shouts through the bars, and who answers in the morning ("Said we would."). In the epilogue the headlights are still burning. It is the one promise in the story that is simply kept.

## The acts
| Act | Place | What changes in the story |
|---|---|---|
| 0 The Gate | Drive | Guilt. Wren jokes on the walkie until the door shuts behind her |
| 1 Goodnight | Foyer, Parlor, Dining | We meet a kind host and a terrible woman. First line of the song, and he does not like it. Chase c1 |
| 2 Supper | Kitchen, Cellar | The first monster turns out to be a tired man with nobody to feed. Chase c2 |
| 3 Lights Out | West Hall, Nursery, Pip's Room | Wren is found and will not leave without Pip. The Hush stops for a very small dog. Chase c3 |
| 4 Fresh Air | Glasshouse, Hedge Maze | They try to just leave. Pip shows them her own unfinished gravestone. The garden gate leads back into the house. Chase c5 |
| 5 The Last Dance | Library, Gallery, Odette's Room, Ballroom | The Hush's room says GO HOME. Doubt about the Voice. Latch opens the door |
| 6 The Truth | Clock, Workshop | The film. The twist. Wren is taken saving a player. Odette gets her voice back. Chase c4 |
| 7 3:08 | Clock Tower | Everyone lets go. A hundred years catch up at once. Pip is released. Morning |
| Epilogue | The same rooms, in daylight | Walk out through the front door. Awards |

Act 4's job is to break the plan of simply leaving, and to tell players before the twist what morning means for Pip.

## Clues to the twist, in order
Tucked in after every catch. She stops when the piano plays. She hurries in light instead of attacking. She stops for Roadie. She was in front of you, so what had your ankle? The Voice hates the song. "Too near the end." The gravestone. GO HOME in neat handwriting. Willow is not scared of her. She hides her eyes at Pip's old hiding places. She tucks in One More as well. The texts are warnings, and they are politely punctuated. The four clue barks play once each, in order, before act 6.

## The catch, and whose hand it is
Every Hush catch has two parts. Her veil fills the screen from the front. Something unseen drags you backwards by the ankle. Then her hands, a hum, black, and you wake tucked in. The dragging hand is the Keeper's, brass, up through the floor. She is tearing you free. The clue is fair: she was in front of you (`clue_ankle`, once, after the second catch). In act 6, after the film, up to three of the party's own catches replay from outside with the hand in plain sight. If nobody was ever caught, use `a6_replay_none`. Boss catches are the bosses' own and do not replay.

### The grab
The owner's design: the chase is the core of the game, and this is its angst. In one chase you can be grabbed twice.
1. **The first time** you tear yourself free, and whatever had you is stunned for a moment. `grab_held_<who>`, then `grab_free_<who>`.
2. **The second time** you cannot get out alone. You shout (`grab_stuck_<who>`), somebody sees it (`grab_got_<friend>`), and a friend has to knock it off you. If nobody does, you get the catch view and you are down.
3. **Down** (`grab_down`), and it goes for whoever is closest. Getting you up takes a friend a few seconds with their back to it (`grab_up`). When everybody is down, you all wake tucked in. Alone, the second grab is a catch.
4. The host explains it once, afterwards, never during: `host_grab`, or `host_grab_alone`.

**With the Hush** the second grab is the catch above: her in front, and the thing at your ankle. When you are left lying there, she has lost that tug of war for the moment, and hurries to the next child before he reaches that one too. So every teapot that hits her was thrown at the only one holding on. Wren says so in act 6, if it happened tonight: `a6_replay_threw`.

## Two more things that hunt
The owner asked for other bad guys who set off different situations, so that it is not always the Hush. Both have one safe first time, like everything else that can catch you.

**The Guests (acts 2 to 5).** The night of the party the storm came in and everybody wanted their coat at once. Some ran for their cars without one. Latch still ticked their names. The coats never got their last dance, so when dance music plays near a hall with grown-up coats in it they get up and waltz, empty.
- **How not to be caught:** stand still until the music stops (`teach_coats`). Move near them and one bows, takes you for a partner and spins you round, and the noise brings the Hush when it ends.
- **Never to Odette's song.** When the lullaby plays, on the piano or the music box, every coat hangs still and faces the music. It is the same clue as the Hush stopping for it.
- **Never the children's coats in the foyer.** Those hang still all night. That is the point of them.
- They foreshadow Latch, who bows before he lunges too. When he is released they go home: the hooks are empty.

**The Long Hand (acts 3 to 5).** Fingers drum under the floorboards, faster and faster. An arm with too many joints comes out of a fireplace or a floor grate and feels its way round the room on its fingertips.
- **How not to be caught:** leave and shut the door (`teach_longhand`). It pats the door, knocks three times, politely, and pulls back.
- **It is the Keeper's, and it wears a white glove.** Do not show brass. The brass hand belongs to the reveal in act 6. A white glove makes everybody suspect Latch, which is fair, because nobody says so. Each time it comes the glove is more worn. In act 5 one fingertip is through, and something underneath catches the light.
- **It drums. It never ticks.** The first ticking of the night belongs to `a5_wind`.
- **When it gets you** it drags you toward the grate, and it is the Hush who arrives and takes you off it. You wake tucked in, as always. It looks as if they are working together. In act 6 the replays show that she was saving you. There the glove comes off in her hands, and underneath it is brass.
- **What brings it:** staying shut in the same hiding place long after the Hush has gone, or hanging about in a room with nothing left to do. Never while the party is working on that room's puzzle, or stuck. Thinking is not a crime.
- Three knocks, always. Gerald knocks twice, and players must be able to tell.

## Haunted hedges (act 4)
The hedges are part of Thorne's promise gone wrong: briars that keep people on the path by holding on to them. They whisper. They turn toward you. In places, hands of briar come through, snag an ankle or a sleeve, and hold you while Thorne gets closer. Tell first: snow slides off that stretch about a second before. A snag never kills by itself. Lit lanterns calm the hedge near them. Now and then a hedge calls ONE player in Wren's voice while Wren is standing beside them. Creepy, never bleak: the gravestone is the one quiet, sad beat, and it stays quiet.

## Winding the house (act 5, step `a5_wind`)
After Latch's goodnight. *"It is only family now,"* he says, and this is the family's job. The door in the great clock opens only while three clocks in far rooms are all ticking.
- **Why three at once.** Every Sunday the family wound the house together, one of them at each clock, and Papa listened from the big one for the moment they all agreed. The great clock is built to wait for the others. Since that night nobody has been allowed to finish the job.
- **They tick, but the hands stay on 3:07.** This is the first ticking anybody has heard all night, so give it silence. It must not look as if time has started: that is for the tower.
- **What he does.** He never blocks them and never lies. He is glad when one runs down (`a5_wind_down`), and frightened when all three catch (`a5_wind_all_1`). Players should wonder why a man who loves clocks is afraid of a tick. Nobody answers that until the film.
- **Whose clocks.** The dining room one is the mantel clock from the family portrait. The west hall one is low enough for a child.
- **On your own** they run down slowly and it is a race between them.
- **Afterwards the great pendulum swings,** and still the hands stay on 3:07. Somebody has to hold it still while the voices go in, which is what he has been doing for a hundred years. When the machine takes them it stops by itself. The house must be silent again before the tower.

## The speaking tubes
The owner's rule: the tubes must not all say the same thing. What answers depends on **which tube it is and what the party is doing right now**. Lines are `tube_<step>_<room>`.
- **Every answer earns the press.** It is a subtle hint, a piece of the story, or both. It is something somebody noticed or remembered. It never says the step.
- **Two tubes, two answers.** At the same moment the foyer and the parlor say different things, so it is worth walking to another one.
- **Nothing repeats.** A tube with nothing new to say has no button.
- **It is his line, and it stays fair.** He answers whatever he is asked, truthfully, and gives away more about himself than he means to: the room he keeps quiet, the clocks he cannot let run, the story that always stopped before the ending.
- **It is not always him.** Upstairs, once, somebody in the walls whispers that he listens on these. In the glasshouse, once you have been outside, his voice does not reach, and it is Pip who answers.
- **As the acts go by he gets less charming.** Warm in act 1. By act 5 he sounds hurt, and at the great clock there is no warmth left.
- During a chase the tube still puts you on hold.

## Pip's animals
Three, all Pip's in 1926. The house stopped them along with the clock. They have no promise and no strings: nobody asked them to stay, they just would not leave her. Nothing of theirs is in the first rooms, not even the family portrait. None can be hurt. Never show one hurt. Never call them dead, and never put their names on a stone.

**The owner's design.** You collect them as you go, and **only one is out at a time**. Each has its own nature and its own way of helping. None before the first area is complete. The owner has approved Willow's job too.

| | Benny, corgi | Roadie, Chihuahua | Willow, Siamese cat |
|---|---|---|---|
| Nature | Hungry, hopeful, cannot keep a secret | Tiny, furious, sure he is a wolf | Aloof, silent, always there first |
| **Helps when** | **You are looking** | **You are not looking** | **You are hunted** |
| How | Whines when a player is close to something important | Barks when an enemy is near or on its way in | Slips to the nearest free hiding place and sits by it. In the dark you see two eyes |
| Joins | Act 2. The kitchen door has just slammed on the first hunt. Quiet, dark, everybody breathing. A shelf of loaves. One of them has ears. `new_benny` | Act 3. A terrible growl, and the shadow of a wolf fills the west hall. Then he steps out. `new_roadie`, `new_roadie_2` | Act 4, passing through the kitchen to the glasshouse. The three china cats on the shelf have been there since act 2. The middle one opens its eyes. `host_cat`, `host_cat_2` |
| Waits at | The bread shelf, in the gap | The top hat beside Pip's door | Her cushion by the kitchen stove |
| The moment in the tower | He nudges whoever is furthest off back to the others. `a7_benny` | He bites the Keeper's brass finger. `a7_keeper_bitten`, `a7_roadie` | She stares a gear-face still. `a7_willow` |

**Choosing.** The party shares one animal and swaps in the casebook. There is no button in the world, no prompt and no caption for any of them. A new one comes out as soon as it joins, so everybody sees what it does. When Roadie joins and there is a choice for the first time: `first_pets`. Stand still beside the one that is out and it leans on you, and that is the whole of petting it.

**Fair play for each.**
- **Willow** goes only to a hiding place that is free and that the hunter is not already standing over. Where there is nowhere to hide, she does nothing. She does not run in the big chases.
- **Benny** says near, never what or which. He does not point, lead or look back at you. He counts the thing the party needs next, secrets, and any wall with Gerald behind it. He goes quiet once it is found. He never whines at the answer to a puzzle, only at the room's part of it.
- **Roadie** never gives you away: nothing in the house hunts by his bark. Once you are hiding he only shivers, harder the nearer it is. He growls at One More, even when it looks like your friend. He does not spoil a staged jump scare.

**When a party is stuck** (the owner's idea). After about two minutes without progress, if Benny is not the one out, he can be heard whining once, a long way off, from his shelf. That is a nudge to swap, and nothing on screen says so.

**When a scene needs one,** it may appear whoever is out: Roadie plants himself between the party and the Hush in c3, and the Hush stops and strokes him with one finger (`c3_wren_dog`). When Willow has led somebody to a hiding place and the Hush comes close, she purrs. It is a fair clue. In the maze, if Benny is out, he tunnels up to you under the snow like a shark, once, and two very large ears come up.

**At the end.** All three come for the ending. Through The Years Wren is holding Willow and Roadie, with Benny sitting on her feet, so time does not take them. At dawn Pip lets them off (`a7_pip_pets`): go and pick somebody. In the epilogue they are sitting on the van. "Oh no. They've picked us."

## What each friend can do
The playtesters asked for bigger differences between the four. Each gift is who they already were. None adds a button, and nothing the party must do needs one particular friend. Lines are `pw_`, once a night each.

| | The gift | Why it is theirs | The story in it |
|---|---|---|---|
| Ivy | Crawls into gaps nobody else fits | She notices the places a child would notice | **They are Pip's old hiding places.** Pip chalked a P inside each one |
| Dex | Lifts, throws and holds what others cannot | Too loud, always trying to be useful | Making noise on purpose is the bravest thing he does. It brings the danger to where he threw, not to his friends |
| Milo | Sees small bare footprints going to the next room | He makes people laugh | **They are Pip's.** She is walking ahead of him right now. She has had nobody funny in a hundred years, so he is the one she lets see |
| Sage | Adds a pencil note in the margin of a clue | She sees when the logic is off | She says what is odd, never what to do. She had a speech once and kept quiet. She does not keep quiet now |

- **The Hush at a hiding place.** She kneels and puts her face to the gap. Then she covers her face with both long hands, waits about as long as counting to ten, gets up and walks away. It is horrible the first time. It is also a mother playing hide and seek: she always pretended she could not find Pip. Nobody explains it until `pw_pip_ivy`, and even that never says who she is.
- **Milo's footprints.** Bare, small, damp, and gone a few seconds after he has seen them. They go to a room, never to an answer, a hiding place or a secret. They never stop to wait where a player can catch them up, and nobody ever sees who makes them.
- **Not outdoors.** Pip is not allowed in the garden (`a4_pip_garden`), so her prints stop at the glasshouse door and Milo is as lost as everybody else. That quiet is on purpose. In the maze Milo sees Benny's paw prints in the snow instead, whether or not Benny is out, towards the others or the next lantern. Thorne does not follow paw prints.
- **Whose they are is not said before act 5.** `pw_pip_milo` tells him. In the tower Pip is beside him, so there are no footprints.

## Gerald (optional, found by curious parties)
Gerald, 14, went in on a dare in 1986. His sister Donna, ten, bet him he would not last five minutes. The Voice told him the tall lady takes children, so he has hidden from her inside the walls ever since, where she cannot reach. He thinks it has been about five hours. His heartbeat has kept the clock running for forty years. Suet has fed him: that is the extra plate, the rubber duck, and "Gerald?"
- **The trail.** A wall in the kitchen (act 2), the nursery (act 3) and the library (act 5) has somebody behind it. Benny whines at it, Willow stares at it, Roadie growls at it: whichever one is out. Knock "shave and a haircut". Two knocks come back. A note comes through the crack. After the third, the kitchen dumbwaiter runs up to the Den. The trail closes when act 6 begins.
- **The Den.** Funny first: comics, cassettes, Christmas lights, 1986 questions. Then Wren asks him what year it is. Let the silence run. Then he counts the soup bowls.
- **After.** He comes along. In act 6 he sees the film and learns he hid from the one person trying to save him. In the tower he holds on with everyone else.
- **He has seen One More.** He counts people through the walls. In act 2 his note says so (`ge_note_five`, `ge_note_more`), and in the Den he says it aloud (`ge_onemore`). He is warm and funny and never the scary one. One More is the scary one.
- **Found:** Donna, 50, is at the gate with a thermos, as she is every year. **Not found:** during The Years somebody is heard knocking in the walls, five knocks, and nobody answers. In the drive, the attic light goes out. Never explain it.

## The ending
1. **Hold.** All awake players hold the minute hand. The Keeper holds the other side and offers them the deal: stay, never grow up, never say goodbye.
2. **LET GO.** The prompt changes. Pip says she is tired of tonight. The hand moves when every thumb lifts, and his opens with theirs. An idle phone counts as letting go.
3. **3:08.** One tick. All the frozen snow falls at once, and the thunder that never came in the first room rolls in at last. In the quiet after it, somebody says `om_hundred`. See One More, below, for how its ending runs through the next two steps.
4. **The Years** (about 25 s). Time comes back for what it is owed. The sun rises and falls over the tower, one day at a time, then faster and faster, a hundred years of days and nights. Everyone HOLDS ON to each other, because the years only take what they are owed. Through the glass and down the stairs the house catches up: Suet hangs up his apron, Nettle closes her eyes, Thorne's lantern goes out at the end of a clear path, Latch opens the front door. Pip gets to be nine, for a moment. Safety rule: no strobing, at most 3 brightness swings a second, one slow sweep with reduced flashing on.
5. **Morning.** The rush stops dead on one still, gold, ordinary sunrise. Quiet. Pip dies here, and it is a release. She is not taken and she is not afraid. She has been trapped in one night for a hundred years and she asks for it to be over. Her father puts it down. She lets her animals go, tells Wren that it is just morning, and walks into the light with her family. Never soften this into a cure, and never make it cruel.

### Three endings
| Ending | When | What happens |
|---|---|---|
| One More Minute | A thumb is still on the button 20 s after LET GO | The Keeper thanks you. Everyone is seated at the long table. TIME PLAYED: ONE MINUTE. TIME PASSED: FORTY YEARS. A new kid's voice on the walkie. Then Odette brings you back to try again. Skippable the second time |
| Morning | Gerald not found | Pip is free. The attic light goes out |
| Everybody Home | Gerald found | Pip is free, and Donna gets her brother back |

## The house notices you
The owner asked to push the creep factor. These four ideas sit inside the rules above.
- **He remarks on your habits** (`vn_`). Every remark must be TRUE when it plays, so the trigger is part of the line. Fond, never mocking, and only about what the player did in the game. At most one every few minutes.
- **Only you** (`vp_`). Asides to one player that the others never hear. "There is nothing there" may only play when nothing is there. He still never lies.
- **The texts** (`tx_wren_`). One player gets a text from Wren's number while Wren is standing beside them, although nobody has signal. Wren dropped her phone when the door shut. The Hush picked it up. She has no mouth, so she writes: full stops, no slang, and "Dear friend", like the forty letters that begin *Dear Pip*. It reads as a threat and every text is a true, kind warning. Use "Not that door" only when that door really is a mistake. At most four in a run, from act 3 to act 5, one player each. This is the scary thing helping, again. In act 6 she gives the phone back (`a6_odette_phone`).
- **Coming back** (`vr_`). He remembers players who have finished. `vr_letgo` only for those who reached 3:08.

## Strings
Everyone bound by a promise hangs from fine threads that rise into the dark, visible in torchlight. They fall when that person is released. Suet, Nettle, Thorne, Latch, the Hush, One More and the Keeper all have them, his running up into his own clock, because he is caught in it too. Pip has one, and it goes at dawn. Willow, Roadie, Benny, Gerald and the players have none: nobody bound them with a promise. The exception is One More Minute, where everyone at the table has them. The Hush's threads are a fair clue, since something that hangs from threads is not the one in charge. Pip explains it once (`pip_strings`) and nobody else ever does.

## One More
The owner asked for a fifth person who turns up in the party, looks like another kid, is creepier than one, and has a purpose. They also liked a figure in the cellar. **Both are this character, and so is the false friend that used to be called the Understudy.** One puppet, one reason. The code still says `understudy`.

**Who it is.** A clockwork child. Alistair made it so Pip would always have one more to play with, and everybody in the house called it that. There was a bed for it, and a place at the table. He had Pip count into a horn, and gave it her voice on a wax cylinder, so it counts in Pip's voice. That was the first voice he ever put on a cylinder. It was a present.

**Its promise.** On her last afternoon, after tea, Pip said: count to a hundred, and then come and find me. Then she was too ill to play, and nobody told it that the game was over. The night does not move, so the count cannot finish. It gets to ninety-nine and starts again. It never hurts anybody. It is not hunting. **It is playing.**

**What it looks like.** A child as tall as the players, in 1926 party clothes. A china face with a careful painted smile. **The paint has worn away around the eyes, where its hands have covered them for a hundred years.** Strings, no flashlight, and no sound from its feet. Between counts it goes about with its hands over its eyes and its fingers slightly open. It cheats.
- **It wears what other children left behind,** so that the next ones might let it play: a scarf, a cap, a hair clip, one mitten on a string, each from a different year. On its feet are Cal's light-up trainers, 2009, which is why there are none with Cal's things. They make no sound, but **one heel blinks red in the dark.** That is its signature, and a fair warning.
- By act 5 one thing it wears is in a player's colour. Nobody saw it taken.

### Through the night
| When | What happens | Lines |
|---|---|---|
| Act 1, her first visit, everybody hiding | A fifth face in the party list for one second: hands over its eyes, no name. Somebody else is playing too. Nobody comments | None, on purpose |
| Act 2, the cellar, in the quiet of the fuse hunt | A voice, counting under its breath. A flashlight crosses a child standing with its face to the wall. Look away and back: gone, and one red blink further off. The wall where it stood is covered in numbers | `om_count_5`, `om_again`, then `om_saw`, `first_count` |
| Act 2 or later, Gerald's first wall | A note about how many of you there are | `ge_note_five` with exactly four players and Wren not yet found, otherwise `ge_note_more` |
| Act 3, Nettle's inspection | She counts one more, and tucks in an empty bed. She is not wrong. It was always counted | Already there: `case_nettle_count`, `case_nettle_extra` |
| Act 3 on | It stands with the group as if it belonged. If one of you has wandered off, it comes as that friend | `us_*`, `bark_strings_*` |
| Act 3 on, somebody hides near it | It thinks you are playing. It turns to the wall beside your hiding place and counts aloud | `teach_count` the first time, `om_count_1` to `_5` |
| After a catch, once, act 3 on | You wake tucked in. In the next bed somebody else is tucked in too, shoes side by side, hands over its eyes | `om_wake` |
| Act 3 to 5, once Pip is with you | Pip asks you not to tell. Then, in act 5, she says what it is called, and the party list has a name for it | `om_never`, `om_pip_hide`, `om_clothes`, `om_voice_rules`, `om_pip_name` |
| Act 6, the film | The film begins with Pip and her new toy. She puts its hands over its eyes for it, runs off laughing, and stops to cough. In the last shot, behind her father and the great clock, it is in the corner with its face to the wall | `a6_film_count`. After the replays the picture comes back by itself, and it is alone on the sheet, counting ninety-nine, one, two: `om_pip_better` |
| Act 7 | It is in the tower, facing the wall, very quiet | |

### When it counts beside you
- **The count is a signal.** It starts at eighty-one and always stops at ninety-nine, about half a minute later. Then it peeks, finds nobody, and wanders off. Players learn to read how long is left.
- **The Hush can hear it.** She comes to the counting. So you sit it out and hope, slip away to another hiding place, or have a friend walk past: it likes company more than it likes counting, and it goes with whoever is out in the open.
- **First time safe.** The first count of the night happens with nothing near enough to come. `teach_count` belongs there.
- **Once or twice a night, never more,** never in a chase, and never while somebody is stuck on a puzzle. Afterwards, once: `om_joke`.
- **Kindness.** If the party has set the GUEST card at the table, it now and then sits there with its candle lit, and that night it counts beside nobody a second time. Nobody explains why.

### When it comes as a friend
It takes the shape of whoever has wandered off, because a friend is what it wants to be, and it can only repeat something that person has already said tonight.
- **How to tell:** strings, no flashlight, no footsteps, a red blink at the heel, nothing new to say. Ask it something with a quick phrase and it repeats itself.
- **When it is seen through,** the borrowed face goes first. For one blink the china one is there with its hands over its eyes, as if you had caught it cheating. Then its strings take it up.
- **It can also be a friend shut outside the gate,** calling "We'll keep the lights on!" from a dark corridor. This is how it works for one player alone.
- **He does not lie about it.** The Voice never calls it by a player's name or says it is one of you. What he says is true: he counts one more than came in, and he made a great many toys.
- Over the workshop bench, five china faces on pegs, each further on than the last: Sage, Ivy, Dex, Milo, and Wren, who is finished. Each time everybody looks away, one more has eyes. `om_faces`, once, from somebody who has found their own. It comes before the picture runs, or while they look for something to give her afterwards.
- **The guest book** has a page for it once Pip has said its name, what it needs is written there after the film, and it signs out at 3:08, a minute after everybody else.

### Rules
- It never hurts, chases, blocks a door or takes anything while you watch. It never appears during a release, a boss, a chase, in the Den, or beside Pip's gravestone.
- **Following it sometimes pays.** Between counts it drifts to a place where Pip used to hide, or to something small that somebody lost. Once a night there is a keepsake there.
- **The party list never lies for long.** Its row shows only while it really is near that player. Before act 5 the row has no name.
- Roadie growls at it. Willow rubs round its ankles, as she does with the Hush. It is the same clue twice.
- Nobody says what it wants before the film. Players may say what they notice, which is that it never gets to a hundred.

### The end of the game
1. **3:08.** The snow falls. Then, from the corner, in Pip's voice: `om_hundred`. It has never said that before. Pip gasps, grins, and ducks behind her mother.
2. **The Years.** `om_ready`. It takes its hands down, and turns round. It has no heartbeat and owes no years, so while everybody else is holding on it simply walks through them, slowly, toward the one voice it knows. Pip shouting that she is nine does not help her hide.
3. **The rush stops.** It touches her sleeve. `om_found`. `om_pip_found`, and she is laughing. Her mother comes up behind her and laughs too, the laugh from the balcony (`a7_odette_laugh`). Then, kindly: `om_pip_stop`. Its strings fall slack, its spring runs down, and it sits on the floor against her, because standing it is a head taller than she is. `a7_odette_onemore`.
4. Then `a7_pip_sleepy`, and the rest of the morning as written. Being found is what lets her be tired. When the family walks into the light, Pip has it by the hand. The party list goes from five to four.
- **One More Minute.** At the long table there is a place for it. As the lights go down: `om_again`.
- **Epilogue.** The GUEST card is on the table, even if nobody found it in the night. Turned over, in chalk: `ep_onemore`.

## Voice directions
Lines tagged card, chalk or note are silent. Everything else can be spoken.
| Who | Direction |
|---|---|
| The Voice | Older man, warm, close to the microphone, amused, a host at the best party in town. Never sinister, even when he should be |
| The Keeper | The same man with the warmth cracked. Huge, then very small |
| Wren | 13, quick and dry. Jokes come faster the more scared she is |
| Milo | 15, talks to fill silence |
| Sage | 16, precise, even while panicking |
| Dex | 16, too loud. Goes quiet when it matters |
| Ivy | 15, soft, says the true thing without weight |
| Pip | 8, plain and matter-of-fact. Never spooky, never cute |
| One More | Pip's own voice, as an old recording on an old radio: thin, boxy, wavering. The owner asked for the radio and for no crackle, so nothing plays behind it. She was having fun when she recorded it, and the machine has worn the fun off. Even, patient, a little too slow. At the end the radio falls away: less of it on `om_hundred` and `om_ready`, and none on `om_found`, which is simply a child |
| Suet | Enormous, hurt, echoing inside a pot. A tired, gentle voice once it is off |
| Nettle | Thin, clipped, porcelain. Never breathes in |
| Thorne | Slow, dry, rustling. A kind man who has been outside too long |
| Latch | Immaculate, clipped, faintly offended |
| Odette | Low and tired, very gentle. A voice being used for the first time in a hundred years. Sings unaccompanied |
| Gerald | 14, fast, friendly, 1986 in every vowel. Slows right down for the bowls |
| Donna | 50, steady until she is not |
