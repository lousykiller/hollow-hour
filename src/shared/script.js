// Every spoken or shown story line in the game. Pure data, no imports. Owned by the story thread.
// Canon and rules for each voice: docs/STORY.md. Checked by tests/shared/script.mjs.
//
// Written to be SPOKEN. Lines tagged card, chalk or note are read on screen and must never be voiced. Nothing else has
// variables in it, so every other line can be recorded as it stands. Voice directions are in docs/STORY.md.
//
//   id: { who, text: 'line' | ['variant', ...], dur?: seconds, tag?: 'bark' | 'chalk' | 'card' | 'mutter' | 'note' | 'mimic' | 'memory' }
//
// An array is a set of VARIANTS (pick one). Lines that follow each other are separate ids ending _1, _2, _3.
// Barks: bark_<moment>_<speaker>. Say one at a time, by a player who is present and awake.
// Friends (milo, sage, dex, ivy) speak only if that character is in the party, so nothing the player MUST know may
// depend on them. who 'party' means any present player: pass the real pid as who.
// Puzzle clues, hints, keepsakes, gags and awards live in shared/text/puzzles.js.

export const SPEAKERS = {
  voice: 'The Voice', wren: 'Wren', pip: 'Pip', suet: 'Mr. Suet', nettle: 'Nanny Nettle', thorne: 'Thorne',
  latch: 'Mr. Latch', odette: 'Odette', keeper: 'The Keeper',
  gerald: 'Gerald', donna: 'Donna', stranger: 'Somebody', hedge: '', party: 'A friend',
  milo: 'Milo', sage: 'Sage', dex: 'Dex', ivy: 'Ivy', house: '',
  onemore: '', // the clockwork child. Nobody knows what to call it, so its captions have no name
  hush: '', // the "Shhhh" on the balcony. No name on the caption: the host is the one who tells players what she is called
  song: 'A woman singing', // Odette before the reveal. Her name must not show before act 6.
};

export const SCRIPT = {
  // ---------- Title: Wren's 9 second phone video ----------
  title_dare_1: { who: 'dex', text: "Five bucks says you won't touch the door." },
  title_dare_2: { who: 'wren', text: 'Five bucks says I go IN.' },
  title_dare_3: { who: 'milo', text: 'Bring us back a ghost!' },
  title_dare_4: { who: 'wren', text: 'You guys are coming too, right? Guys?' },

  // ---------- Intro cutscene. All four friends are here; anyone nobody plays is shut outside the gate ----------
  in_van_1: { who: 'sage', text: "No signal. Nobody's coming till morning." },
  in_van_2: { who: 'milo', text: "That's the Vane house. My brother says nobody ever comes out. He also says he met Bigfoot." },
  in_milo_laugh: { who: 'milo', text: "Oh my gosh, she's actually doing it!" }, // in the dare video, as Wren heads for the door
  in_dex_laugh: { who: 'dex', text: "She's doing a bit." },
  in_sage_wrong: { who: 'sage', text: "Dex. That's not a bit." },
  in_ivy_window: { who: 'ivy', text: "There's somebody in the window. That's not Wren." },
  in_dex_sister: { who: 'dex', text: "That's my sister in there." }, // the first time he drops the "step"
  in_gate: { who: 'party', text: "Go! We'll keep the lights on!" }, // whoever is shut out. A promise, kept in ep_lights
  in_cap_wren: { who: 'house', tag: 'card', text: "WREN, 13. Dex's stepsister. Went in." },
  in_cap_dex: { who: 'house', tag: 'card', text: 'DEX, 16. Made the dare.' },
  in_cap_milo: { who: 'house', tag: 'card', text: 'MILO, 15. Laughed.' },
  in_cap_sage: { who: 'house', tag: 'card', text: 'SAGE, 16. Had a speech ready.' },
  in_cap_ivy: { who: 'house', tag: 'card', text: 'IVY, 15. Waved.' },
  in_goal: { who: 'house', tag: 'card', text: 'FIND WREN. BRING HER HOME.', dur: 4 },

  // ---------- Act 0, The Gate ----------
  a0_wren_in_1: { who: 'wren', text: "Okay, I'm in. The door was already open." },
  a0_wren_in_2: { who: 'wren', text: "Also there's music? It's kind of pretty." },
  a0_wren_shut: { who: 'wren', text: "Dex. The door just shut. I didn't shut it.", dur: 4 },
  a0_dex_going: { who: 'dex', text: "Wren, stay there. We're coming in." },
  a0_wren_cold: { who: 'wren', text: "Hurry up. Not because I'm scared. Because it's cold. And because I'm scared." },
  a0_snow: { who: 'house', text: 'The snow has stopped falling. It has not landed.', tag: 'card' },
  a0_title: { who: 'house', text: '3:07', dur: 4, tag: 'card' },

  // ---------- Act 1, Goodnight ----------
  // The great clock, in the title scene, before anybody has seen who is talking. docs/STORY.md, "The clock that tries"
  host_clock_1: { who: 'voice', text: 'Seven minutes past three. It has been for a hundred years.' }, // the camera is on the dial as the second hand strains
  host_clock_2: { who: 'voice', text: 'It does keep trying, poor thing.' }, // it has just been dragged back
  // After the clock: the friends, together, for the first time in this house. Who says what depends on how many they are. docs/STORY.md, "The friends, and one laugh too many"
  title_a_milo: { who: 'milo', text: 'Okay. So the door shut. Doors do that. That is a door thing.' }, // the first friend. True alone as well
  title_a_sage: { who: 'sage', text: 'It locked itself. From the outside. Who puts a lock on the outside?' },
  title_a_dex: { who: 'dex', text: "It's fine. It's an old door. I could totally break an old door." },
  title_a_ivy: { who: 'ivy', text: 'That clock just tried to move. I saw it. It really tried.' },
  title_b_milo: { who: 'milo', text: 'Cool. Cool, cool, cool. So we live here now.' }, // the second friend, whatever the first one said
  title_b_sage: { who: 'sage', text: "Nobody panic. I'm only panicking on the inside." },
  title_b_dex: { who: 'dex', text: 'Wren is going to laugh at us SO hard.' },
  title_b_ivy: { who: 'ivy', text: "It's kind of pretty. For a place we're going to die in." },
  title_c_milo: { who: 'milo', text: 'Group hug? No? Okay. Later.' }, // the third, only when there are four
  title_c_sage: { who: 'sage', text: 'Everybody breathe. That was an order.' },
  title_c_dex: { who: 'dex', text: 'Nobody tell my mom about this.' },
  title_c_ivy: { who: 'ivy', text: 'Look at my hands. Why are they doing that?' },
  title_laugh_milo: { who: 'milo', text: 'Ha ha ha.' }, // they all crack up, because they are scared. Together, and one after another they stop
  title_laugh_sage: { who: 'sage', text: 'Ha ha ha.' },
  title_laugh_dex: { who: 'dex', text: 'Ha ha ha.' },
  title_laugh_ivy: { who: 'ivy', text: 'Ha ha ha.' },
  hush_laugh: { who: 'hush', text: 'Hee hee hee hee hee.' }, // it starts under theirs and goes on after they have stopped. Mouth shut, warm, delighted. A mother who is pretending she cannot find somebody
  title_who: { who: 'party', text: "Who's still laughing?" }, // whoever has not spoken yet, else the first friend again
  title_alone: { who: 'party', text: "That wasn't me." }, // instead of title_who, for one player alone
  host_dont: { who: 'voice', text: 'Oh dear. Quite still, all of you. Do not let her...' }, // whispered, as the camera goes in on her. He does not finish: his voice goes, there is half a second of nothing, and then her Shhhhhhh
  host_dont_solo: { who: 'voice', text: 'Oh dear. Quite still, now. Do not let her...' }, // the same, to one player alone
  hush_shh: { who: 'hush', text: 'Shhhhhhh.' }, // from the balcony, one long finger up. Breath, not a word. On a first night she is hushing them. In truth she is hushing him
  a1_voice_hello_1: { who: 'voice', text: 'Guests! At this hour. How lovely.' },
  // The host: the Voice as a kind ghost, for as long as he can keep it up. When each line plays is in docs/STORY.md.
  host_name: { who: 'voice', text: 'I am your host. I keep the time here.' },
  host_plan: { who: 'voice', text: 'Do take the plan. The house is larger than it looks.' },
  host_pip_1: { who: 'voice', text: 'A hundred years ago, a little girl lived in this house. Her name was Pip. She was eight.' },
  host_pip_2: { who: 'voice', text: 'One winter she fell very ill. Everyone who loved her made her a promise. We are keeping them still.' },
  // The first sight of the Hush, in the foyer. She cannot catch anyone here.
  host_coming: { who: 'voice', text: 'She has seen you. Hide! The cupboard, the curtain, wherever it glows. Quickly!' }, // whispered, the moment players have their hands back. About 6 s before she comes in
  host_hurry: { who: 'voice', text: 'Out of sight, please. Now.' }, // somebody is still standing in the open
  host_still: { who: 'voice', text: 'Not a sound.' }, // as she comes in. Then he is silent until she has gone
  host_missed: { who: 'voice', text: 'The Hush saw you, and she let you be. She will not do that twice.' }, // after, if anybody was left in the open. host_found still follows it
  name_hush: { who: 'house', tag: 'card', text: 'THE HUSH', dur: 3 }, // on screen once, big, the moment he says her name in a1_voice_balcony_1 (about 4 s in). Same lettering as 3:07
  host_wall: { who: 'voice', text: ['There used to be a door there. Nobody has told her.', 'I do wish she would use the stairs.'] }, // after she goes through the wall
  host_found: { who: 'voice', text: 'When you hear the Hush humming, hide. When the humming stops, do not breathe.' }, // THE rule, for everybody, last thing before his welcome. Her humming fades as she leaves, and stops dead when she is listening
  host_gone: { who: 'voice', text: 'The Hush has gone to look somewhere else. She always comes back.' }, // once, the first time she gives up after a hunt
  // The table puzzle, straight after a1_voice_table
  host_ears: { who: 'voice', text: 'Listen. Just behind that wall. The Hush hears your feet long before she sees your face.' }, // act 1, after the plan: she hums behind the wall, and it stops dead when anybody walks. Nobody can be caught here
  host_ears_done: { who: 'voice', text: 'Much better. She has gone to listen somewhere else.' }, // only if they did creep. If the time ran out, he says nothing: he never lies
  host_cards: { who: 'voice', text: 'They each had their own chair. The place cards have wandered off. Do find them.' },
  host_cards_mother: { who: 'voice', text: 'Pip knew never to sit in her mother\'s. Her mother was very particular about her space.' }, // when the first card is picked up
  host_cards_wrong: { who: 'voice', text: 'Oh dear, no. Nobody sits there but her mother.' }, // any other card set at Mother's chair, once
  host_guestroom: { who: 'voice', text: 'The guest room. It was made up for a doctor, who never came. Do not get too comfortable.' }, // act 1, once, the first time anybody walks into the guest room awake
  host_piano: { who: 'voice', text: 'I would leave the piano alone, if I were you.' }, // ONLY once somebody has started playing. He hates the song
  host_stuck_cards: { who: 'voice', text: 'The painting in the parlor remembers where everyone sits.' }, // only if the party is stuck at the table, once
  host_cat: { who: 'voice', text: 'That is only Willow. She was there first.' }, // act 4, passing the kitchen shelf on the way to the glasshouse: the middle one of three china cats opens its eyes
  host_cat_2: { who: 'voice', text: 'Nobody has ever found her when she did not wish it.' }, // straight after: she knows where to hide
  new_benny: { who: 'voice', text: 'Count the loaves again. One of them is Benny. He only whines about things that matter.' }, // act 2, just inside the kitchen, right after the first hunt: a loaf on the bread shelf has ears
  host_fade_1: { who: 'voice', text: 'Forgive me. I am not quite myself this evening.' }, // after Suet is released
  host_fade_2: { who: 'voice', text: 'You hardly need me now, do you?' }, // after Nettle is released
  a1_voice_wren: { who: 'voice', text: 'Your friend is quite safe. She is upstairs, with the children.' },
  a1_sage_children: { who: 'sage', text: 'Did he say children? Plural?' },
  a1_voice_table: { who: 'voice', text: 'The table is laid all wrong. I cannot bear it. Would you?' },
  a1_voice_table_done: { who: 'voice', text: 'There. Everyone in their place. That is all I have ever wanted.' },
  a1_voice_balcony_1: { who: 'voice', text: "Ah. You saw her. We call her the Hush. She takes children, I'm afraid." }, // now after her first pass through the foyer. The balcony keeps only _2
  a1_voice_balcony_2: { who: 'voice', text: 'Are you all quite awake?' },
  // Pip, over Wren's walkie, while they look for the place cards and the song. When each talk plays is in sim/features/pip.js. docs/STORY.md, "Meeting Pip"
  a1_wren_girl: { who: 'wren', text: "Hey. I'm not alone up here. There's a little girl in the wardrobe. She won't say who she is." },
  a1_window: { who: 'party', text: "The window! That's who we saw in the window!" }, // in_ivy_window, answered. Ivy if she is here
  a1_wren_name: { who: 'wren', text: 'I can hear that voice up here too. It keeps saying Pip. Hey. Is that you? Are you Pip?' },
  a1_pip_yes: { who: 'pip', text: "Yes. I'm eight. Are you ill too?" }, // her first words in the game
  a1_hundred: { who: 'party', text: 'But that was a hundred YEARS ago.' }, // Sage if she is here
  a1_pip_night: { who: 'pip', text: "No it wasn't. It was tonight. It's always tonight." },
  a1_wren_what: { who: 'wren', text: 'Pip? What happened here?' },
  a1_pip_promise: { who: 'pip', text: "I was ill, so everybody promised me something. Cook, and Nanny, and everybody. Now they can't stop." },
  a1_wren_too: { who: 'wren', text: "Okay. New plan. You're coming home with us." },
  a1_pip_home: { who: 'pip', text: 'I am home.' }, // nobody has an answer to that
  a1_wren_hush: { who: 'wren', text: "She's drawing you now. Creepy AND correct. This one's the Hush. She used up the whole black crayon." },
  a1_pip_song: { who: 'pip', text: "That was Mama's song. She sang it every night. Then she stopped." }, // straight after the host says that they do not play it here
  a1_piano_done: { who: 'song', text: "Hush now, moon, you've had your say.", dur: 6 },
  a1_voice_song: { who: 'voice', text: 'We do not play that song in this house.', dur: 4 },
  c1_voice_run: { who: 'voice', text: 'Run, children! Not the front door. Never the front door.' },
  c1_safe: { who: 'voice', text: 'Safe in the kitchen. Do keep your voices down. Cook is a light sleeper.' },

  guest_chalk: { who: 'pip', tag: 'chalk', text: 'SHE DOES THE CORNERS PROPERLY' }, // low on the guest room wall, by the smallest bed. It appears after the first time anybody wakes there
  pet_chalk_willow: { who: 'pip', tag: 'chalk', text: 'WILLOW LOOKS AT WALLS. PAPA SAYS NOTHING IS IN THEM.' },
  pet_chalk_roadie: { who: 'pip', tag: 'chalk', text: 'ROADIE IS A WOLF. DO NOT TELL HIM.' },

  // ---------- Act 2, Supper ----------
  a2_voice_cook: { who: 'voice', text: 'Cook is no trouble if you are quiet. He only wants someone to finish their supper.' },
  a2_suet_mutter: { who: 'suet', tag: 'mutter', text: ['Elbows off the table.', 'It is getting cold. It is always getting cold.', 'Who has not had pudding?', 'Eat up. Eat up. Eat up.', 'I made plenty. I always make plenty.', 'Quiet now. The Hush is about.'] },
  a2_suet_hears: { who: 'suet', text: ['Who is there? Have you EATEN?', 'I heard a tummy.', 'Little feet. In MY kitchen.'] },
  a2_suet_bell: { who: 'suet', text: ['Coming! Coming! Sit DOWN, it is hot!', 'Who rang? Nobody ever RINGS any more.'] }, // somebody is holding the dining room bell cord
  a2_power_wren: { who: 'wren', text: 'The lights came on! Was that you? Pip is clapping.' },
  c2_suet_start: { who: 'suet', text: "Who's in my cellar? WASH YOUR HANDS.", dur: 3 },
  c2_suet_stuck: { who: 'suet', text: 'This door was BIGGER.' },
  a2_back_key: { who: 'wren', text: "Pip drew the cook. There's a key in his apron. It's the key to ME." }, // just after the run ends in the guest room: why anybody would go back in there
  a2_still: { who: 'voice', text: 'Do not move. Not until HE does.' }, // the first time somebody moves while he is listening for whoever rang. It costs nothing that once
  a2_suet_stove: { who: 'suet', text: 'HOT! Hot, hot, hot.' },
  a2_suet_dresser: { who: 'suet', text: 'Not the good plates!' },
  a2_suet_cold: { who: 'suet', text: 'Who left this open? Everything will spoil.' },
  a2_suet_wrong: { who: 'suet', text: ['THAT is not how we serve a plate!', 'Cold before hot? COLD before HOT?', 'Wrong bell! Were you raised in a barn?'] },
  a2_suet_sit_1: { who: 'suet', text: 'You sat down.' },
  a2_suet_sit_2: { who: 'suet', text: 'Nobody has sat down in such a long time.', dur: 4 },
  a2_suet_rest_1: { who: 'suet', text: 'Clean plate. Good.', dur: 4 },
  a2_suet_rest_2: { who: 'suet', text: "Kitchen's closed.", dur: 4 },
  a2_cylinder: { who: 'song', text: 'Hush now, star, be on your way.', dur: 6 },
  a2_voice_after: { who: 'voice', text: 'You let him stop. How kind. How very inconvenient.' },

  // ---------- Act 3, Lights Out ----------
  a3_voice_up: { who: 'voice', text: 'Up you go. Nanny will want to look at you.' },
  a3_wren_knock: { who: 'wren', text: 'I can hear you on the stairs. Dex walks like a wardrobe falling over.' },
  a3_doll_five: { who: 'milo', text: 'We placed four dolls. Why are there five?', dur: 4 },
  a3_watch_hide: { who: 'party', text: 'The Hush is coming your way. Hide.' }, // whoever is at the dollhouse, whispered to one friend
  a3_watch_clear: { who: 'party', text: "She's gone past. Go. Go now." },
  a3_nettle_wake: { who: 'nettle', text: 'I never take my eyes off her.', dur: 4 },
  a3_nettle_mutter: { who: 'nettle', tag: 'mutter', text: ['I see you.', 'Sit up straight.', 'Do not look away from me.', 'I have not blinked since supper.', 'Such tired little eyes.', 'Be good, or the Hush will come for you.'] },
  a3_chalk_blink: { who: 'pip', tag: 'chalk', text: 'NANNY CANT BLINK. IT HURTS.' },
  a3_pip_blink: { who: 'pip', text: 'You can blink now, Nanny.', dur: 4 },
  a3_nettle_rest_1: { who: 'nettle', text: 'Is she asleep?', dur: 3 },
  a3_nettle_rest_2: { who: 'nettle', text: 'Then I may sit down.', dur: 4 },
  a3_cylinder: { who: 'song', text: 'Little bird, tuck in your head.', dur: 6 },
  a3_wren_found_1: { who: 'wren', text: 'Took you long enough. No hugging.' },
  a3_wren_found_2: { who: 'wren', text: 'Okay. One.', dur: 4 },
  a3_wren_pip: { who: 'wren', text: "Everybody, this is Pip. Pip, everybody. She's been eight for a while." },
  a3_dex_sorry: { who: 'party', text: 'I should have gone in with you.' }, // Dex if he is in the party, otherwise any friend
  a3_wren_sorry: { who: 'wren', text: 'Yeah. You should have. Help me up, my ankle is wrecked.' },
  a3_wren_stay: { who: 'wren', text: "I'm not leaving without her. Not up for a vote." },
  c3_wren_left: { who: 'wren', text: 'Left. LEFT. Your other left.' },
  c3_wren_down: { who: 'wren', text: 'Put me down and go.' },
  c3_carrier: { who: 'party', text: 'Not happening.' }, // whoever carries her
  c3_wren_dog: { who: 'wren', text: 'She stopped. For the dog. She could have had us, and she stopped for the dog.' },

  // ---------- Act 4, Fresh Air ----------
  a4_door_iced: { who: 'wren', text: 'The front door is frozen. From the inside.' },
  a4_voice_gate: { who: 'voice', text: 'The garden gate, then. If you must. Do mind Thorne.' },
  a4_voice_last: { who: 'voice', text: 'My voice does not reach past the glass. You will come back in, won\'t you?', dur: 4 },
  a4_ivy_flower: { who: 'ivy', text: 'It only opens for moonlight. It has been waiting for somebody to move the glass.' },
  a4_pip_garden: { who: 'pip', text: "I'm not allowed in the garden. Papa says it's too near the end." },
  a4_sage_quiet: { who: 'sage', text: 'Nobody is telling us what to do out here. I hate how quiet that is.' },
  a4_thorne_mutter: { who: 'thorne', tag: 'mutter', text: ['Keep to the path.', 'Somebody has walked on my snow.', 'Small boots. Lost boots.', 'I will clear it. I will clear it all.', 'This way was open yesterday.'] },
  a4_thorne_track: { who: 'thorne', text: ['There you are. Wandering.', 'Fresh prints.', 'Stand still and be found.'] },
  a4_thorne_confused: { who: 'thorne', text: ['Round and round. Who walks like that?', 'You have met yourself. How did you manage it?'] },
  // Haunted hedges. 'mimic' lines go to ONE player and show the label of the person being copied, who is standing right there.
  a4_hedge_whisper: { who: 'hedge', tag: 'mutter', text: ['stay', 'lost, lost, lost', 'this way', 'we were children too tall to find', 'wipe your feet', 'he will not see you here'] },
  a4_hedge_mimic: { who: 'wren', tag: 'mimic', text: ['Hey. Over here.', "I'm stuck. Come and get me. Just you.", 'I found the way out! Quick, before the others hear.'] },
  a4_wren_mimic: { who: 'wren', text: "I didn't say anything. I've been standing NEXT to you." },
  a4_snag: { who: 'party', tag: 'bark', text: ['It has my foot! The BUSH has my FOOT!', 'Get it off, get it off, get it OFF!', "I'm being mugged by a hedge!"] },
  a4_snag_free: { who: 'party', tag: 'bark', text: ['Never speak of this.', 'Okay. We walk in the middle now.', "I felt fingers. Leaves don't have fingers."] },
  a4_wren_hedge: { who: 'wren', text: "Stay by the lit lanterns. They don't like it when we can see them." },
  a4_grave_pip: { who: 'house', tag: 'card', text: 'PHILIPPA VANE. 1918 to', dur: 5 },
  a4_pip_mine_1: { who: 'pip', text: "That one's mine.", dur: 3 },
  a4_pip_mine_2: { who: 'pip', text: "Papa wouldn't let them finish it.", dur: 5 },
  c5_thorne_start: { who: 'thorne', text: 'Dark. It is all gone DARK. Stay where you are, I will come and FIND YOU.' },
  c5_wren_lamp: { who: 'wren', text: 'He slows down by the lit ones! Somebody light the next one!' },
  a4_thorne_rest_1: { who: 'thorne', text: 'All four. Well, look at that.', dur: 4 },
  a4_thorne_rest_2: { who: 'thorne', text: "There. Path's clear. Mind how you go.", dur: 5 },
  a4_gate_back: { who: 'wren', text: 'We went out the gate. Why are we back in the house?', dur: 4 },

  // ---------- Act 5, The Last Dance ----------
  a5_voice_back: { who: 'voice', text: 'There you are. I counted, and counted. I do not like an empty house.' },
  a5_voice_further: { who: 'voice', text: 'You have been so helpful. Further in, now. Mr. Latch will see you settled.' },
  a5_voice_odette: { who: 'voice', text: 'Not that room. There is nothing in that room.' },
  a5_mirror: { who: 'house', tag: 'card', text: 'GO HOME' },
  a5_ivy_hand: { who: 'ivy', text: "Neat handwriting. You don't write that neatly when you hate someone." },
  a5_pip_morning: { who: 'pip', text: 'Papa says morning is when I go away. I think morning is just morning.', dur: 5 },
  // Winding the house (step a5_wind): three clocks in far rooms, all ticking at once. docs/STORY.md
  a5_wind_pip: { who: 'pip', text: 'We wound the house every Sunday. Papa liked to hear us all at once.' },
  a5_wind_tick: { who: 'party', text: "It's ticking. The hands aren't moving. But it's ticking." }, // the first clock, once
  a5_wind_down: { who: 'voice', text: 'There. It has stopped. Is that not better?' }, // the first time one runs down
  a5_wind_late: { who: 'voice', text: 'One of you was late. One of them always was.' }, // two caught and the third did not, once
  a5_wind_late_one: { who: 'voice', text: 'You cannot be in three rooms at once, dear. I have tried.' }, // the same, for one player alone
  a5_wind_all_1: { who: 'voice', text: 'No. Not all of them. Not together.' }, // all three catch
  a5_wind_all_2: { who: 'pip', text: "Oh. I'd forgotten that sound.", dur: 4 },
  a5_pip_chair: { who: 'pip', text: 'I sat in Mama\'s chair once. She was cross for one whole minute. Then she laughed.' },
  a5_pip_laugh: { who: 'pip', text: 'When Mama was looking for me, she laughed with her mouth shut. I always heard.' }, // act 5, after a5_pip_chair. The laugh on the balcony, explained by somebody who does not know it needs explaining
  a5_pip_willow: { who: 'pip', text: "Willow isn't scared of the tall lady. Willow is only scared of spoons." },
  a5_latch_mutter: { who: 'latch', tag: 'mutter', text: ['Leaving so soon?', 'Your coat, sir. Your coat. Your coat.', 'One more dance before the door.', 'We have not been properly introduced.', 'Nobody has said goodnight.', 'We do not use her name, sir. We say the Hush.'] },
  a5_latch_pinned: { who: 'latch', text: ['How rude. One does not POINT.', 'Kindly lower the lamp.'] },
  a5_latch_second: { who: 'latch', text: ['One lamp? How shabby. A gentleman is lit from both sides.', 'You will need a friend for that, I am afraid.'] },
  a5_latch_goodnight: { who: 'latch', text: ['Oh. Goodnight to you.', 'Goodnight. Mind the step.', 'And goodnight. Thank you for coming.'] },
  a5_latch_rest: { who: 'latch', text: 'Goodnight. I have held this door so long I forgot it opens.', dur: 6 },
  a5_cylinder: { who: 'song', text: 'One more star, then off to bed.', dur: 6 },

  // ---------- Act 6, The Truth ----------
  a6_clock_open: { who: 'voice', text: 'Come away from there. Please. That is only an old clock.', dur: 4 },
  a6_film_1: { who: 'house', tag: 'card', text: 'FOR PIP', dur: 4 },
  a6_film_2: { who: 'house', tag: 'card', text: 'SO THE NIGHT WILL KEEP YOU', dur: 5 },
  // The party's own Hush catches, replayed from outside: her in front, his brass hand coming through the floor.
  a6_replay_1: { who: 'wren', text: "That's us. That's tonight.", dur: 4 },
  a6_replay_2: { who: 'wren', text: 'She was in front. So whose hand is that?', dur: 5 },
  a6_replay_3: { who: 'wren', text: 'It was him. She was pulling us OUT.', dur: 5 },
  a6_replay_none: { who: 'wren', text: 'She never caught any of you. She was only ever trying to.', dur: 5 },
  a6_replay_none_solo: { who: 'wren', text: 'She never caught you. She was only ever trying to.', dur: 5 }, // one player alone
  a6_replay_threw: { who: 'wren', text: 'We threw things at her. We threw a LOT of things at her.', dur: 5 }, // after a6_replay_3, only if somebody knocked the Hush off a friend tonight
  a6_voice_ask_1: { who: 'voice', text: 'I did ask you to stay in the light.', dur: 4 },
  a6_voice_ask_2: { who: 'voice', text: 'One more minute. It is all I have ever asked for.', dur: 5 },
  a6_wren_move: { who: 'wren', text: 'MOVE!', dur: 1.5 },
  a6_wren_shotgun: { who: 'wren', text: 'Tell Dex he owes me shotgun. Forever.', dur: 4 }, // Dex is outside the gate
  a6_wren_shotgun_dex: { who: 'wren', text: 'Dex. You owe me shotgun. Forever.', dur: 4 }, // Dex is standing there
  name_odette: { who: 'house', tag: 'card', text: 'ODETTE', dur: 4 }, // the same card as name_hush, after she has said Pip's name: her own name, at last
  a6_hush_pip: { who: 'odette', text: 'Pip?', dur: 4 },
  a6_hush_sorry_1: { who: 'odette', text: 'I was carrying you home.', dur: 4 },
  a6_hush_sorry_2: { who: 'odette', text: "I'm sorry I couldn't say.", dur: 4 },
  a6_hush_door: { who: 'odette', text: 'I could bring you to the door. I could never make it open.', dur: 5 },
  c4_voice_count: { who: 'voice', text: 'One. Two. Three. Do sit down.' },
  c4_odette_shh: { who: 'odette', text: 'Shhhhhhh.' }, // to him, straight before c4_odette_go. The same breath as hush_shh, so players see who it was always for
  c4_odette_go: { who: 'odette', text: 'Go up. I have him.', dur: 4 },

  // ---------- Act 7, 3:08 ----------
  a7_keeper_start_1: { who: 'keeper', text: 'You could stay. No school. No growing old. No goodbyes.' },
  a7_keeper_start_2: { who: 'keeper', text: 'Do you know what I would give for that?' },
  a7_wren_no: { who: 'wren', text: "He asked me too. I said no. There's one bathroom and it hates us." },
  a7_keeper_sound: { who: 'keeper', text: ['Quiet! She is sleeping!', 'Not the bells. Not the BELLS.'] },
  a7_keeper_sight: { who: 'keeper', text: ['I see every second of you.', 'Look at me when I am speaking.'] },
  a7_keeper_light: { who: 'keeper', text: ['Put out that light!', 'No sun. Not here. Not ever.'] },
  a7_keeper_bitten: { who: 'keeper', text: ['OW! Is that a DOG?', 'Unhand me! Unmouth me!'] },
  a7_roadie: { who: 'wren', text: 'Did Roadie just BITE a CLOCK?' }, // these three: only the animal that is out, once, in the tower
  a7_willow: { who: 'wren', text: 'Is Willow having a STARING CONTEST with a CLOCK?' },
  a7_benny: { who: 'wren', text: 'Did Benny just HERD somebody? Good BOY!' },
  a7_keeper_break: { who: 'keeper', text: 'I promised her.', dur: 5 },
  a7_odette_sing_1: { who: 'odette', text: 'Close the door and let me go.', dur: 6 },
  a7_odette_sing_2: { who: 'odette', text: "Morning's coming. I love you so.", dur: 7 },
  // Holding the minute hand. The prompt has just changed to LET GO.
  a7_pip_ask: { who: 'pip', text: "I'm not scared, Papa. I'm just so tired of tonight.", dur: 6 },
  a7_odette_letgo: { who: 'odette', text: 'Together, now. Let go.', dur: 4 },
  a7_time: { who: 'house', tag: 'card', text: '3:08', dur: 4 },

  // ---------- The Years: about 25 s, a hundred years catching up. Prompt: HOLD ON ----------
  yr_odette_hold: { who: 'odette', text: 'Hold on to each other. It only takes what it is owed.', dur: 5 },
  yr_wren_sun: { who: 'wren', text: "That's the sun. That's the SUN. There it goes again!", dur: 4 },
  yr_pip_nine_1: { who: 'pip', text: "I'm nine!", dur: 3 },
  yr_pip_nine_2: { who: 'pip', text: "Mama, I'm NINE!", dur: 3 },
  yr_gerald: { who: 'gerald', text: "Don't let go of me. Please don't let go of me.", dur: 4 },
  yr_knock_1: { who: 'wren', text: 'Somebody is knocking. Down there, in the walls. Who is KNOCKING?', dur: 4 },
  yr_knock_2: { who: 'wren', text: 'It stopped.', dur: 4 },

  // ---------- Morning. The rush ends all at once. Nobody hurries this. ----------
  a7_pip_sleepy: { who: 'pip', text: "Papa. I'm sleepy.", dur: 5 },
  a7_keeper_long: { who: 'keeper', text: 'Was it a long night?', dur: 4 },
  a7_pip_long: { who: 'pip', text: "The longest. I'd like it to be over now.", dur: 6 },
  a7_keeper_sorry: { who: 'keeper', text: 'I only wanted one more minute.', dur: 5 },
  a7_pip_minute: { who: 'pip', text: 'I know, Papa. You can put it down.', dur: 6 },
  a7_pip_pets: { who: 'pip', text: "Willow. Roadie. Benny. You don't have to look after me any more. Go and pick somebody.", dur: 7 },
  a7_pip_wren: { who: 'pip', text: "It's so bright, Wren. You were right. It's just morning.", dur: 6 },
  a7_keeper_goodnight: { who: 'keeper', text: 'Goodnight, Pip.', dur: 6 },
  a7_odette_morning: { who: 'odette', text: 'Good morning, Pip.', dur: 7 },

  // ---------- Ending: One More Minute (somebody would not let go) ----------
  end_stay_1: { who: 'keeper', text: 'Oh. Oh, thank you.', dur: 4 },
  end_stay_2: { who: 'voice', text: 'There. Everyone in their place.', dur: 4 },
  end_stay_card_1: { who: 'house', tag: 'card', text: 'TIME PLAYED: ONE MINUTE', dur: 4 },
  end_stay_card_2: { who: 'house', tag: 'card', text: 'TIME PASSED: FORTY YEARS', dur: 5 },
  end_stay_kid: { who: 'stranger', text: 'Okay, I am in. The door was already open.', dur: 5 },
  end_stay_voice: { who: 'voice', text: 'Guests! How lovely.', dur: 4 },
  end_stay_retry: { who: 'odette', text: ['No. Not like this. Again, and let go.', 'Whichever of you that was, I am very fond of you. Let GO.'] },
  end_stay_wren: { who: 'wren', text: ['Who did that? Be honest.', 'AGAIN? Who keeps DOING that?'] },

  // ---------- Epilogue, both good endings ----------
  ep_latch_door: { who: 'latch', text: 'Good morning. Do watch the step.', dur: 5 },
  ep_wren_dare: { who: 'wren', text: 'So nobody is ever daring me to do anything again. Right?' },
  ep_dex: { who: 'dex', text: 'I owe you five bucks.' },
  ep_wren_five: { who: 'wren', text: 'You owe me SO much more than five bucks.' },
  // Only if a friend was shut outside the gate
  ep_lights_1: { who: 'wren', text: 'You kept the lights on.', dur: 4 },
  ep_lights_2: { who: 'party', text: 'Said we would.', dur: 4 },
  ep_van_pets_1: { who: 'wren', text: 'Why is there a cat on the van? And a tiny, angry dog? And a loaf of bread with ears?' },
  ep_van_pets_2: { who: 'wren', text: "Oh no. They've picked us." },
  ep_walkie: { who: 'pip', text: 'Good morning.', dur: 5 },
  // Morning: Gerald was not found
  ep_chair: { who: 'pip', tag: 'chalk', text: 'MAMA SAID I COULD' }, // under Mother's chair, in the epilogue dining room
  ep_rhyme: { who: 'pip', tag: 'chalk', text: 'MAMA IS HUMMING, SLEEP TIGHT. MAMA IS QUIET, GOODNIGHT.' }, // epilogue: inside the hall cupboard, beside the old rhyme and bigger
  ep_window: { who: 'wren', text: "There's a light on in the attic. Did we do the attic?", dur: 5 },
  // Everybody Home: Gerald was found. Donna is at the gate, with a thermos, as she is every year.
  ep_donna_1: { who: 'donna', text: 'Gerald?', dur: 5 },
  ep_donna_2: { who: 'gerald', text: 'Donna? You got tall.', dur: 5 },
  ep_donna_3: { who: 'donna', text: "I bet you wouldn't last five minutes in there.", dur: 5 },
  ep_donna_4: { who: 'gerald', text: 'So do I win?', dur: 4 },
  ep_donna_5: { who: 'donna', text: 'Yeah, Ger. You win.', dur: 6 },
  ep_donna_6: { who: 'gerald', text: 'Is that car from SPACE?', dur: 4 },

  // ---------- Gerald, 14, in the walls since 1986. Optional ----------
  ge_gate_note: { who: 'house', tag: 'note', text: 'Taped to the gate, new tape over old: STILL HERE, GER. LOVE, D.' },
  ge_knock_first: { who: 'party', tag: 'bark', text: ['The wall knocked back.', "Ghosts don't know that knock. PEOPLE know that knock."] },
  ge_voice_knock: { who: 'voice', text: 'Old houses knock. One does not knock back.' },
  ge_note_1: { who: 'gerald', tag: 'note', text: 'ARE YOU REAL? CHECK ONE. YES / NO / GHOST. FROM, G.' },
  ge_note_2: { who: 'gerald', tag: 'note', text: 'THE TALL LADY TAKES KIDS. STAY IN THE WALLS. ALSO DO YOU HAVE AA BATTERIES.' },
  ge_note_3: { who: 'gerald', tag: 'note', text: 'OK I TRUST YOU. USE THE DUMBWAITER. DO NOT BRING THE LADY. DO BRING SNACKS.' },
  ge_meet_1: { who: 'gerald', text: "Whoa. Okay. You're all dressed really weird. No offense." },
  ge_meet_2: { who: 'gerald', text: "My sister dared me. She's ten. She's going to be SO smug." },
  ge_meet_3: { who: 'gerald', text: "I've been in here, like, five hours. The soup is weirdly good." },
  ge_year_1: { who: 'wren', text: 'Gerald. What year is it?', dur: 4 },
  ge_year_2: { who: 'gerald', text: 'Eighty-six. Why?', dur: 4 },
  ge_year_3: { who: 'gerald', text: 'Why are you all looking at me like that?', dur: 6 },
  ge_bowls: { who: 'gerald', text: "I thought somebody was washing them. That's a lot of bowls, isn't it.", dur: 6 },
  ge_join: { who: 'gerald', text: "Can I come with you? I don't think I like it in here anymore.", dur: 5 },
  ge_chat: { who: 'gerald', tag: 'bark', text: ['What do you mean, the phone is also the camera?', "Did they make a second Ghostbusters? Don't tell me. Tell me.", 'So who won the Cold War? Was it us?', 'You can just LOOK UP any song? Any one?'] },
  ge_film: { who: 'gerald', text: 'She was trying to help. I hid from her. The whole time, I hid from her.', dur: 6 },
  ge_odette: { who: 'odette', text: 'You were very good at hiding. Come on, love. Home.', dur: 5 },

  // ========== The cases (docs/CASES.md): every resident is a process to solve ==========
  // Guest book. A page fills in as players learn it: _promise, _wrong, _need. Then the DEPARTED line.
  gb_first: { who: 'party', tag: 'bark', text: ["That's my name. The ink is still wet.", 'Two columns. Arrived and departed. Nobody ever departed.'] },
  gb_suet_promise: { who: 'house', tag: 'note', text: 'MR. SUET, COOK. "No child goes hungry in my house."' },
  gb_suet_wrong: { who: 'house', tag: 'note', text: "Pip's last supper came back untouched." },
  gb_suet_need: { who: 'house', tag: 'note', text: 'He needs somebody to finish the supper she could not.' },
  gb_nettle_promise: { who: 'house', tag: 'note', text: 'NANNY NETTLE. "I will never take my eyes off her."' },
  gb_nettle_wrong: { who: 'house', tag: 'note', text: 'She closed them once. For one minute.' },
  gb_nettle_need: { who: 'house', tag: 'note', text: 'She needs somebody else to take the watch.' },
  gb_thorne_promise: { who: 'house', tag: 'note', text: 'THORNE, GARDENER. "I will see the paths clear, so no one is ever lost."' },
  gb_thorne_wrong: { who: 'house', tag: 'note', text: 'The doctor never came. He thinks the man is still out there.' },
  gb_thorne_need: { who: 'house', tag: 'note', text: 'He needs to know that nobody was lost.' },
  gb_latch_promise: { who: 'house', tag: 'note', text: 'MR. LATCH, BUTLER. "No guest leaves without a proper goodnight."' },
  gb_latch_wrong: { who: 'house', tag: 'note', text: 'One guest went up without hers.' },
  gb_latch_need: { who: 'house', tag: 'note', text: 'He needs to say one more goodnight.' },
  gb_departed: { who: 'house', tag: 'card', text: 'DEPARTED, 3:07' },
  gb_signout: { who: 'house', tag: 'card', text: 'DEPARTED, 7:42 IN THE MORNING' },

  // The gold memories: 1926, seconds before 3:07. Tag 'memory' = the living person. No monster effects on the voice.
  mem_suet: { who: 'suet', tag: 'memory', text: "Not a bite? Never mind. I'll make it better tomorrow." },
  mem_nettle: { who: 'nettle', tag: 'memory', text: "Sleep, poppet. I'll just rest my eyes. Only a minute." },
  mem_thorne: { who: 'thorne', tag: 'memory', text: "He'll get through. I'll have it clear. He'll get through." },
  mem_latch: { who: 'latch', tag: 'memory', text: 'Goodnight, sir! Goodnight, madam! Mind the step. Goodnight, goodnight!' },
  // Suet
  case_suet_sit: { who: 'suet', text: ['A little one! Sit. SIT. You are skin and bone.', 'Napkin. Elbows. There we are.'] },
  case_suet_listen: { who: 'suet', tag: 'mutter', text: ['I cannot hear you chewing.', 'Is it nice? Is it too hot?', 'All of it, now. Down to the picture on the bottom.'] },
  case_suet_empty: { who: 'party', tag: 'bark', text: ["There's nothing IN this. Keep going, he's listening.", 'Mmm. Delicious. Somebody help me.'] },
  case_suet_seconds: { who: 'suet', text: 'SECONDS!' },
  case_suet_note: { who: 'pip', tag: 'note', text: "NOT HUNGRY, COOK. IT ISN'T YOUR COOKING. P." },
  case_suet_wrong_feast: { who: 'suet', text: 'You LIKE it! There is more. There is always MORE.' },
  case_suet_wrong_empty: { who: 'suet', text: 'You have not TOUCHED it. She never touched it.' },
  case_suet_read: { who: 'party', text: 'It says, not hungry, Cook. It isn\'t your cooking.', dur: 6 }, // read aloud to him: he cannot see it
  case_suet_pip: { who: 'pip', tag: 'chalk', text: 'IT WAS NEVER YOUR COOKING' }, // writes itself on the kitchen board: he cannot hear her on the walkie, and she is not in the room yet
  case_suet_turn: { who: 'suet', text: 'There was a note? I never turned it over.', dur: 6 },
  // Nettle
  case_nettle_beds: { who: 'nettle', text: 'Stand by your beds.', dur: 3 },
  case_nettle_inspect: { who: 'nettle', text: ['Hands.', 'Teeth.', 'Shoes. Whose are THOSE?', 'Stand up straight, child.', 'You have been crying. Or you will be.'] },
  case_nettle_count: { who: 'nettle', text: ['And one more. There is always one more.', 'All present. And you, dear, at the end.'] },
  case_nettle_extra: { who: 'party', tag: 'bark', text: ['Who is she tucking in? That bed is empty.', 'She counted one too many. Tell me she counted wrong.'] },
  case_nettle_book: { who: 'nettle', tag: 'note', text: 'TWO, ASLEEP. THREE, ASLEEP. SIX PAST, ONLY RESTING MY EYES.' },
  case_nettle_wrong_dark: { who: 'nettle', text: "I can't SEE her. I can't SEE HER." },
  case_nettle_wrong_eye: { who: 'nettle', text: 'Oh, how thoughtful. Now I can see you too.' },
  case_nettle_watch: { who: 'nettle', text: 'You will not look away? Not for one minute?', dur: 5 },
  case_nettle_promise: { who: 'party', text: "I've got her. I promise.", dur: 4 },
  // Thorne
  case_thorne_snip: { who: 'thorne', text: ['Untidy.', 'Hold still. Just a little off the edges.', 'You are growing in the wrong direction.'] },
  case_thorne_snipped: { who: 'party', tag: 'bark', text: ['Did something just cut my HAIR?', "That's not a branch. Branches don't click."] },
  case_thorne_topiary: { who: 'party', tag: 'bark', text: ['That bush is wearing my jacket.', "It's us. Somebody has been cutting US."] },
  case_thorne_note: { who: 'house', tag: 'note', text: 'ROAD CLOSED AT THE VANE GATE. TURNED BACK AT TEN TO THREE. HOME SAFE.' },
  case_thorne_note_2: { who: 'house', tag: 'note', text: 'THERE WAS NOTHING IN MY BAG THAT WOULD HAVE HELPED HER. I AM SORRY. DR. M.' },
  case_thorne_wrong_shears: { who: 'thorne', text: 'Then who will do the paths? Who will do the PATHS?' },
  case_thorne_wrong_lost: { who: 'thorne', text: 'Lost? Oh, good. Good. I will never let you out of my sight.' },
  case_thorne_home_1: { who: 'thorne', text: 'Home safe?', dur: 4 },
  case_thorne_home_2: { who: 'thorne', text: 'All this time. And he was home in bed.', dur: 6 },
  // Latch
  case_latch_announce: { who: 'latch', text: ['Announcing our newest guest!', 'And another! How well you all scream.'] },
  case_latch_coat: { who: 'latch', text: ['May I take your coat? No? Then I shall take something else.', 'Your ticket. Do not lose it. One gets so thin without one.'] },
  case_latch_shadow: { who: 'party', tag: 'bark', text: ["Where's my shadow? Guys. Where is my SHADOW?", "He hung it up. It's on a hanger. It's WAVING."] },
  case_latch_wrongshadow: { who: 'party', tag: 'bark', text: ["This one's not mine. It's better at dancing.", 'I took the wrong one. Why is it so tall?'] },
  case_latch_list: { who: 'house', tag: 'note', text: 'TWO HUNDRED NAMES, ALL TICKED BUT ONE. THE LAST LINE READS: MISS PIP.' },
  case_latch_onemore: { who: 'latch', text: 'Too kind. All too kind. But there is one more guest.', dur: 5 },
  case_latch_wrong_door: { who: 'latch', text: 'Leaving? But you have only just arrived. ANNOUNCING!' },
  case_latch_wrong_ticket: { who: 'latch', text: 'Checking it back in? Splendid.' },
  case_latch_other: { who: 'pip', text: "Can somebody have my other hand? It's a big floor." }, // walking to him. Only when somebody else is there to take it
  case_latch_pip_1: { who: 'latch', text: 'Miss Pip. I did not see you go up.', dur: 5 },
  case_latch_pip_2: { who: 'pip', text: "That's all right, Mr. Latch. You were busy with the coats.", dur: 5 },
  case_latch_pip_3: { who: 'latch', text: 'I was never too busy for you, miss. I only looked it. Goodnight.', dur: 6 },
  case_latch_pip_4: { who: 'pip', text: 'Goodnight, Mr. Latch.', dur: 4 },
  // Odette
  case_odette_bed: { who: 'party', tag: 'bark', text: ['Somebody just sat down next to me. Nobody sat down next to me.', 'The blanket moved. It moved UP.'] },
  case_odette_letters: { who: 'house', tag: 'note', text: 'FORTY LETTERS. EVERY ONE BEGINS: DEAR PIP. NOT ONE IS FINISHED.' },
  // The Voice remembers
  case_voice_suet: { who: 'voice', text: 'You were very good with the soup. I do notice these things.' },
  case_voice_nettle: { who: 'voice', text: 'Nanny has shut her eyes. Then I shall have to watch you all myself.' },
  case_voice_thorne: { who: 'voice', text: 'The garden has gone quiet. I did like to hear him clipping.' },
  case_voice_latch: { who: 'voice', text: 'That was the last of the staff. It is only family now.', dur: 5 },
  case_jars: { who: 'party', tag: 'bark', text: ['That jar has my name on it. It speeds up when I breathe.', "There's one for each of us. They're beating."] },

  // On screen only, never spoken. won_: the story half of the card after a solved puzzle. What was gained is in text/puzzles.js
  won_plan: { who: 'house', tag: 'card', text: 'An old plan of the house. Somebody has crossed out some of the doors.' },
  won_cards: { who: 'house', tag: 'card', text: 'The family is at the table again, for the first time since 1926.' },
  won_song: { who: 'house', tag: 'card', text: 'Somebody in this house cannot bear to hear that song.' },
  won_kitchen: { who: 'house', tag: 'card', text: 'The kitchen door holds. The humming goes away.' },
  won_power: { who: 'house', tag: 'card', text: 'Every light in the house comes on. Cook has noticed.' },
  won_away: { who: 'house', tag: 'card', text: 'He has lost you. He goes back to his stove, still hungry for company.' }, // the run out of the cellar is over
  won_cook: { who: 'house', tag: 'card', text: 'The strings are down. Without them he is only an old cook.' },
  won_suet: { who: 'house', tag: 'card', text: 'SERVED: thousands. EATEN: one.' }, // the tally on his wall
  won_dolls: { who: 'house', tag: 'card', text: 'The little house remembers the last minute anybody moved.' },
  won_nanny: { who: 'house', tag: 'card', text: 'The strings are down. Without them she is only very tired.' },
  won_nettle: { who: 'house', tag: 'card', text: 'She sat down. All over the room, the toys have closed their eyes.' },
  won_wren: { who: 'house', tag: 'card', text: 'Two girls were hiding in there. One has been eight for a long time.' },
  won_flower: { who: 'house', tag: 'card', text: 'It has waited years for somebody to move the glass.' },
  won_gardener: { who: 'house', tag: 'card', text: 'The strings are down. He puts the shears on the ground himself.' },
  won_thorne: { who: 'house', tag: 'card', text: 'The doctor got home. Nobody ever told him.' },
  won_books: { who: 'house', tag: 'card', text: 'Papa, Mama, Nanny, Pip. The shelf was waiting to be asked nicely.' },
  won_clocks: { who: 'house', tag: 'card', text: 'Breakfast, lessons, tea, bed. The last whole day she had.' },
  won_butler: { who: 'house', tag: 'card', text: 'The strings are down. The dancing coats are only coats again.' },
  won_latch: { who: 'house', tag: 'card', text: 'The last name on his list has a tick beside it.' },
  won_wind: { who: 'house', tag: 'card', text: 'Three clocks, all at once. The big one was listening.' },
  won_machine: { who: 'house', tag: 'card', text: 'Three pieces of one voice, back together.' }, // the cylinders are in the great clock
  won_voice: { who: 'house', tag: 'card', text: 'Her first word in a hundred years was a name.' }, // the Hush speaks
  won_gerald: { who: 'house', tag: 'card', text: 'Forty years in the walls, and he still thinks he can win the bet.' },
  // The quiet cellar (sim/foes/cellar.js): stacks of bottles in the aisles, and the cook upstairs
  cellar_in: { who: 'house', tag: 'card', text: 'Bottles, stacked in the dark. He would hear one fall.' },
  cellar_once: { who: 'house', tag: 'card', text: 'He heard that. Once more, and he comes down to look.' },
  cellar_comes: { who: 'house', tag: 'card', text: 'The cook is coming down. Creep, or hide.' },
  cellar_gone: { who: 'house', tag: 'card', text: 'He has gone back up. He is still listening.' },
  // first_: the first time a small thing turns up, once a night
  first_coats: { who: 'house', tag: 'card', text: 'Coats. All of them small. Nobody ever came back for one.' }, // the early small scare: they fall out of the cupboard
  first_count: { who: 'house', tag: 'card', text: 'Numbers, all over the wall. Not one of them is a hundred.' }, // act 2 cellar, where the child was standing
  first_guestroom: { who: 'house', tag: 'card', text: 'Every bed is turned down. Somebody was expecting you.' }, // the first time the party sees the guest room
  first_nightlight: { who: 'house', tag: 'card', text: 'A night-light. If you are caught, you wake up here.' },
  first_song: { who: 'house', tag: 'card', text: "A line of a song. It feels like there should be more." },
  first_cylinder: { who: 'house', tag: 'card', text: 'A wax cylinder. Somebody has cut a voice into it.' },
  first_note: { who: 'house', tag: 'card', text: 'It is in your casebook now, if you need to read it again.' },
  first_keepsake: { who: 'house', tag: 'card', text: 'Somebody left this behind. They might want it back.' },
  first_breath: { who: 'house', tag: 'card', text: 'Hold your breath while she listens.' },
  first_case: { who: 'house', tag: 'card', text: 'Everyone in this house is stuck keeping a promise. Find the promise.' },
  first_pets: { who: 'house', tag: 'card', text: 'One at a time, or they fight over you. Choose in the casebook.' }, // when Roadie joins, the second of the three
  // New ideas, spoken once, the first time they matter. After the host fades, Wren and Pip teach (docs/STORY.md, Teaching)
  new_case: { who: 'wren', text: "He's not mean. I think he's stuck. Like, a hundred years stuck." }, // Suet has stopped charging: the first case
  new_roadie: { who: 'wren', text: "Oh, THAT'S the monster? Hi, Roadie. He's been guarding our door all night." }, // act 3, once the huge shadow turns out to be a chihuahua
  new_roadie_2: { who: 'wren', text: "He barks when something's coming. He's never wrong. He's just rude about it." },
  new_blink: { who: 'wren', text: "Don't take your eyes off her. She only moves when you look away." }, // Nettle, through the wardrobe door
  new_tracks: { who: 'pip', text: "He isn't following you. He's following where you've been." }, // maze, before Thorne is close
  new_mirror: { who: 'pip', text: "I don't like the mirrors in there. Somebody is always missing." },
  new_goodnight: { who: 'pip', text: "Mr. Latch says goodnight to everyone. Nobody ever says it back." },
  teach_suet: { who: 'suet', text: 'Oh. It is only a pan. Sorry, pan.' }, // he has just charged a pan that fell, and flattened it
  teach_latch: { who: 'pip', text: 'He always bows first. That is when you should move.' }, // ballroom, the safe beat before the hunt
  teach_hand: { who: 'wren', text: 'Watch the floor! When it goes dark, MOVE!' }, // tower, the first time his hand comes down
  teach_coats: { who: 'voice', text: 'When they dance, stand quite still. If you move, they will think you said yes.' }, // the Guests, their safe first time
  coats_joke: { who: 'party', text: "Nobody's ever asked me to dance before. That does NOT count." }, // the music has stopped and the coats have dropped
  teach_longhand: { who: 'wren', text: "If something starts drumming under the floor, leave. And shut the door. Trust me." }, // the Long Hand, before its safe first time
  hand_joke: { who: 'party', text: "It KNOCKED. It hasn't got a face, and it's got manners." }, // it has pulled back
  new_bell: { who: 'wren', text: "He can hear EVERYTHING! He hates noise!" }, // tower 1
  new_faces: { who: 'wren', text: "Did that one just move? I looked away for ONE second!" }, // tower 2
  new_glass: { who: 'wren', text: "He keeps slamming those shutters! What's he so scared of?" }, // tower 3, the first time the shutters close
  // Each released resident helps once in the tower
  help_suet: { who: 'suet', text: 'ORDER UP!' },
  help_nettle: { who: 'nettle', text: 'Eyes front, all of you. I am looking.' },
  help_thorne: { who: 'thorne', text: 'Let me clear that for you.' },
  help_latch: { who: 'latch', text: 'After you.' },

  // ========== The house notices you. Every remark must be TRUE when it plays: the trigger is part of the line ==========
  // By name, spoken to everyone. At most one every few minutes, and never twice for the same habit.
  vn_hide_milo: { who: 'voice', text: "There you are, Milo. The same hiding place again. It suits you." }, // second use of the same hiding place
  vn_hide_sage: { who: 'voice', text: "There you are, Sage. The same hiding place again. It suits you." },
  vn_hide_dex: { who: 'voice', text: "There you are, Dex. The same hiding place again. It suits you." },
  vn_hide_ivy: { who: 'voice', text: "There you are, Ivy. The same hiding place again. It suits you." },
  vn_lag_milo: { who: 'voice', text: "You are falling behind, Milo. I do not mind. It gives us time." }, // over 10 m behind the others for 20 s
  vn_lag_sage: { who: 'voice', text: "You are falling behind, Sage. I do not mind. It gives us time." },
  vn_lag_dex: { who: 'voice', text: "You are falling behind, Dex. I do not mind. It gives us time." },
  vn_lag_ivy: { who: 'voice', text: "You are falling behind, Ivy. I do not mind. It gives us time." },
  vn_look_milo: { who: 'voice', text: "You keep looking over your shoulder, Milo. Quite right." }, // looked back five times
  vn_look_sage: { who: 'voice', text: "You keep looking over your shoulder, Sage. Quite right." },
  vn_look_dex: { who: 'voice', text: "You keep looking over your shoulder, Dex. Quite right." },
  vn_look_ivy: { who: 'voice', text: "You keep looking over your shoulder, Ivy. Quite right." },
  vn_first_milo: { who: 'voice', text: "Always first through the door, Milo. Somebody has to be." }, // first into the last three rooms
  vn_first_sage: { who: 'voice', text: "Always first through the door, Sage. Somebody has to be." },
  vn_first_dex: { who: 'voice', text: "Always first through the door, Dex. Somebody has to be." },
  vn_first_ivy: { who: 'voice', text: "Always first through the door, Ivy. Somebody has to be." },
  vn_pulse_milo: { who: 'voice', text: "Your heart is going like a little hammer, Milo. How lovely." }, // highest fear in the party
  vn_pulse_sage: { who: 'voice', text: "Your heart is going like a little hammer, Sage. How lovely." },
  vn_pulse_dex: { who: 'voice', text: "Your heart is going like a little hammer, Dex. How lovely." },
  vn_pulse_ivy: { who: 'voice', text: "Your heart is going like a little hammer, Ivy. How lovely." },
  // No name needed.
  vn_asleep: { who: 'voice', text: "You were asleep just now. Please do not make a habit of it." }, // after the first time anyone wakes tucked in. Also a clue: he needs them awake
  vn_apart: { who: 'voice', text: "One of you is not where the others are. I shall not say which." }, // somebody is alone in another room
  vn_dark: { who: 'voice', text: "You have put your lamp out. How trusting." }, // torch off for 10 s
  vn_still: { who: 'voice', text: "You have stopped moving. I can still hear you, you know." }, // standing still for 25 s
  vn_jump: { who: 'voice', text: "You jumped. No, no. I liked it." }, // just after a scare
  // Only you: played to ONE player (event `to`). Nobody else hears it, and it is never repeated or shown to the others.
  vp_private: { who: 'voice', text: "The others cannot hear me just now. I thought you would like to know that." },
  vp_behind: { who: 'voice', text: "Do not turn round. There is nothing there. I only wanted to see if you would." }, // ONLY when nothing is behind them
  vp_left: { who: 'voice', text: "They did not wait for you. I noticed that." }, // ONLY when the others have moved two rooms on
  vp_hear: { who: 'voice', text: "I can hear you best of all. You are so wonderfully awake." }, // highest fear in the party
  // Texts on ONE player's screen, from Wren's number, while Wren stands beside them. They are from the Hush, who picked up Wren's phone.
  // She has no mouth and learned to write in 1900: full stops, no slang, and she begins with Dear. See STORY.md. Never explained before act 6.
  tx_wren_1: { who: 'wren', tag: 'note', text: "Dear friend. Please go home." },
  tx_wren_2: { who: 'wren', tag: 'note', text: "Dear friend. Not that door." },
  tx_wren_3: { who: 'wren', tag: 'note', text: "Dear friend. I put your shoes by the bed." },
  tx_wren_4: { who: 'wren', tag: 'note', text: "Dear friend. He is counting you." },
  tx_wren_nophone: { who: 'wren', text: "I haven't got my phone. I dropped it when the door shut." }, // if the player who got a text is near Wren
  a6_odette_phone: { who: 'odette', text: "I believe this is yours. I hope I used it properly." }, // act 7, a quiet moment before the lift arrives, or in the tower
  // One More: the clockwork child, still counting to a hundred for Pip's last game. Also the false friend (us_, bark_strings_).
  // When each line plays is in docs/STORY.md, "One More". It counts from 81 so that players can hear how long is left.
  om_count_1: { who: 'onemore', tag: 'mutter', text: 'Eighty-one. Eighty-two. Eighty-three. Eighty-four.' },
  om_count_2: { who: 'onemore', tag: 'mutter', text: 'Eighty-five. Eighty-six. Eighty-seven. Eighty-eight.' },
  om_count_3: { who: 'onemore', tag: 'mutter', text: 'Eighty-nine. Ninety. Ninety-one. Ninety-two.' },
  om_count_4: { who: 'onemore', tag: 'mutter', text: 'Ninety-three. Ninety-four. Ninety-five. Ninety-six.' },
  om_count_5: { who: 'onemore', tag: 'mutter', text: 'Ninety-seven. Ninety-eight. Ninety-nine.' },
  om_again: { who: 'onemore', tag: 'mutter', text: 'One. Two. Three. Four.' }, // straight after ninety-nine in the cellar, and at the end of One More Minute
  om_saw: { who: 'party', text: ['There was a kid. Facing the wall. Tell me you saw the kid.', 'Somebody was counting. Did nobody else hear counting?'] }, // act 2 cellar, by whoever saw it, once it has gone
  om_never: { who: 'party', text: 'Ninety-nine, then one. It never says a hundred.' }, // act 3 on, after the second time anybody hears it finish. An observation, never explained
  om_clothes: { who: 'party', text: "Those are other kids' clothes. It's wearing a bit of everybody." }, // act 3 on, the first good look at it in a light
  teach_count: { who: 'wren', text: 'It thinks you\'re playing hide and seek. It stops at ninety-nine. It always stops.' }, // its first count beside somebody hidden, with nothing near enough to hear
  om_joke: { who: 'party', text: 'I was hidden! I was SO hidden! It just stood there COUNTING!' }, // once, after it has given somebody away and they are safe
  om_wake: { who: 'party', tag: 'bark', text: ["Who's in the other bed? What's wrong with its hands?", "There's somebody in that bed. It's got its shoes off too."] }, // once: you wake tucked in, and so does it
  om_faces: { who: 'party', text: ['That\'s MY face. Why is my face on a peg?', 'It\'s got my nose. Give me back my NOSE.'] }, // workshop, once: somebody looks at their own china face (prop ws_faces). Never during the film
  om_pip_hide: { who: 'pip', text: "Don't tell it where I am. It hasn't finished." }, // act 3 or 4, the first time it is near while Pip is with the party
  om_voice_rules: { who: 'voice', text: 'It is not allowed to look until it has finished. Pip was very strict about that.' }, // act 5, after somebody has heard it count
  om_pip_name: { who: 'pip', text: "That's One More. Papa made it, so I'd always have one more to play with." }, // act 5. From here the party list has a name for it
  om_pip_better: { who: 'pip', text: "I said count to a hundred. I thought I'd be better by then.", dur: 6 }, // act 6, after the film and the replays
  om_hundred: { who: 'onemore', text: 'One hundred.', dur: 4 }, // 3:08, once the snow has fallen. The first new word it has said since 1926
  om_ready: { who: 'onemore', text: 'Ready or not.', dur: 3 }, // it takes its hands down and turns round
  om_found: { who: 'onemore', text: 'Found you.', dur: 4 }, // the rush of years has stopped. It touches her sleeve
  om_pip_found: { who: 'pip', text: 'You found me! That took AGES.', dur: 4 },
  a7_odette_laugh: { who: 'odette', text: 'Hee hee hee hee hee.' }, // straight after: the laugh from the balcony, and this time nobody is afraid of it
  om_pip_stop: { who: 'pip', text: 'You can stop counting now.', dur: 5 },
  a7_odette_onemore: { who: 'odette', text: 'There. I never could get that one to sleep.', dur: 5 }, // its spring has run down, against Pip's shoulder
  a6_film_count: { who: 'house', tag: 'card', text: 'COUNT TO A HUNDRED', dur: 4 }, // the first card of the film, before FOR PIP
  ep_onemore: { who: 'pip', tag: 'chalk', text: 'ONE MORE' }, // epilogue, on the back of the GUEST card
  ge_note_five: { who: 'gerald', tag: 'note', text: "THERE'S FIVE OF YOU. FOUR CAME IN. COUNT AGAIN. G." }, // Gerald's first wall. ONLY with four players, and before Wren is found
  ge_note_more: { who: 'gerald', tag: 'note', text: "THERE'S ONE MORE OF YOU THAN THERE SHOULD BE. COUNT AGAIN. G." }, // any other time
  ge_onemore: { who: 'gerald', text: "That kid with the painted face? It walks past my wall every night, counting. I don't count back." }, // in the Den, if anybody has seen it
  gb_onemore_promise: { who: 'house', tag: 'note', text: 'ONE MORE. "I will count to a hundred, and then come and find you."' },
  gb_onemore_wrong: { who: 'house', tag: 'note', text: 'Nobody told it the game was over.' }, // after the film
  gb_onemore_need: { who: 'house', tag: 'note', text: 'It only needs one more number.' }, // after the film
  // It comes as a copy of whoever has wandered off, or of a friend shut outside the gate.
  us_voice_count: { who: 'voice', text: "How nice. I count one more of you than came in." }, // he never names it and never says it is one of them
  us_voice_toys: { who: 'voice', text: "I made a great many toys for her. Some of them are very good company." },
  bark_strings_milo: { who: 'milo', tag: 'bark', text: "That one has strings. Why does that one have STRINGS?" },
  bark_strings_sage: { who: 'sage', tag: 'bark', text: "No torch. No footsteps. And it has strings." },
  bark_strings_dex: { who: 'dex', tag: 'bark', text: "Everybody say something. Something NEW." }, // it can only repeat
  bark_strings_ivy: { who: 'ivy', tag: 'bark', text: "It's standing like us. It's not breathing like us." },
  us_outside: { who: 'party', tag: 'bark', text: "They're outside. We left them OUTSIDE." }, // when it copies a friend shut outside the gate
  // Strings.
  pip_strings: { who: 'pip', text: "That's just what they promised. It holds them up." }, // once, when a torch first finds the threads after act 3
  // Somebody who has finished before.
  vr_again: { who: 'voice', text: "You have been here before. I never forget a heartbeat." },
  vr_list: { who: 'voice', text: "I remember everyone who has left me. It is a very short list." },
  vr_letgo: { who: 'voice', text: "Last time you let go. I have been thinking about that." }, // only if they reached 3:08

  // ---------- Waking up (say the line for the death count, plus one of wake_player) ----------
  wake_player: { who: 'party', tag: 'bark', text: ['Who tucked me in?', 'Why are my shoes off?', "Did I die? I feel like I'd know.", "Nope. Nope. Okay. I'm up.", 'Five more minutes.', 'I live in this bed now.'] },
  wake_chalk_4: { who: 'pip', tag: 'chalk', text: 'AGAIN?' },
  wake_voice_6: { who: 'voice', text: 'I have lost count of you. I never lose count.' },
  wake_odette: { who: 'odette', text: ['Up you get. Nearly morning.', 'There. No harm done. Again.', 'I have you. Go on.'] },

  // ---------- Speaking tubes: tube_<step>_<room>, then _2 on the next press. Never heard twice. Something noticed or
  // remembered that belongs to the job in hand, never the step itself. docs/STORY.md, "The speaking tubes" ----------
  tube_a1_cards_foyer: { who: 'voice', text: 'Somebody in that family always sat where they could hear the clock.' },
  tube_a1_cards_foyer_2: { who: 'voice', text: 'It was the last supper they had all together. Nobody knew it, of course. One never does.' },
  tube_a1_cards_parlor: { who: 'voice', text: 'Do mind the painting in there. It is the only one with everybody in it.' },
  tube_a1_piano_parlor: { who: 'voice', text: 'That is a very quiet room. I have gone to a great deal of trouble to keep it quiet.' },
  tube_a1_piano_foyer: { who: 'voice', text: 'There was a song, every night at bedtime. Then one night there was not.' },
  tube_a1_door_foyer: { who: 'voice', text: 'Cook has had supper ready since 1926. He does so hate to be kept waiting.' },
  tube_a1_door_parlor: { who: 'voice', text: 'The kitchen door sticks. It only ever sticks when one is in a hurry.' }, // and it will
  tube_a2_sneak_foyer: { who: 'voice', text: "Cook's eyes are not what they were. His ears are better than ever." },
  tube_a2_sneak_parlor: { who: 'voice', text: 'He promised that no child would go hungry here. He has been very thorough.' },
  tube_a2_fuses_foyer: { who: 'voice', text: 'I labelled that fuse box myself. Labels are only dull if you do not read them.' },
  tube_a2_fuses_parlor: { who: 'voice', text: 'Pip was never allowed in the cellar. So of course she knew every inch of it.' },
  tube_a2_fuses_parlor_2: { who: 'voice', text: 'It is the best hiding place in the house. One could count for a very long time down there.' },
  tube_a3_dolls_westhall: { who: 'voice', text: 'That tube is low on the wall because it was hers. She used to tell it her dreams.' },
  tube_a3_dolls_westhall_2: { who: 'stranger', text: "Don't use these! He listens on these! Hang up. Hang UP." }, // Gerald, from inside the walls. Not if he has been found
  tube_a3_dolls_foyer: { who: 'voice', text: 'The little house upstairs is exact. Everybody in it has one place they would rather be.' },
  tube_a3_nettle_westhall: { who: 'voice', text: 'Nanny is very polite. She never moves while somebody is looking at her.' },
  tube_a3_nettle_westhall_2: { who: 'voice', text: 'She sat up with Pip every night. One night she was afraid to blink.' },
  tube_a3_wren_westhall: { who: 'voice', text: 'Your friend is with the children. I did tell you so.' },
  tube_a4_ice_foyer: { who: 'voice', text: 'By all means, try the front door. I always find that it settles people.' },
  tube_a4_panes_glasshouse: { who: 'voice', text: "Pip's mother chose the colours of that glass. She had an order for everything." },
  tube_a4_panes_glasshouse_2: { who: 'voice', text: 'This is the last of my tubes. After this there is only weather.' },
  tube_a4_lamps_glasshouse: { who: 'pip', text: "Papa can't hear this one. Thorne used to light the whole garden, so I'd never get lost." }, // the Voice does not reach past the glass, so somebody else answers
  tube_a4_lamps_glasshouse_2: { who: 'pip', text: "I'm not allowed out there. What does the snow feel like?" },
  tube_a5_open_foyer: { who: 'voice', text: 'Something in your pocket is rattling. I wondered when you would find that.' }, // the library key
  tube_a5_books_library: { who: 'voice', text: 'Somebody always took a book up to bed with them. I never did get it back.' },
  tube_a5_books_foyer: { who: 'voice', text: 'There was a story in that room every evening. We always stopped before the ending.' }, // "we" is a fair clue to who he is
  tube_a5_clocks_library: { who: 'voice', text: 'That is the best room in the house for listening. It always was.' },
  tube_a5_clocks_westhall: { who: 'voice', text: 'I have mended every clock in this house. I have never been able to let one run.' },
  tube_a5_night_library: { who: 'voice', text: 'Mr. Latch keeps a guest list. He has never once got to the end of it.' },
  tube_a5_night_library_2: { who: 'voice', text: 'Soon there will be nobody left to look after you but me.' },
  tube_a5_wind_foyer: { who: 'voice', text: 'Listen. Not one tick in the whole house. That is how I like it.' },
  tube_a5_wind_parlor: { who: 'voice', text: 'Somebody is still counting. I never had the heart to say that the game was over.' }, // One More
  tube_a5_wind_library: { who: 'voice', text: 'The big clock never did a thing by itself. It waits for the others.' },
  tube_a6_clock_foyer: { who: 'voice', text: 'That is my workshop. It is not for guests.' }, // act 6

  // ---------- What each friend can do. Once a night each. docs/STORY.md, "What each friend can do" ----------
  pw_ivy: { who: 'ivy', text: "I'd fit in there. I really wish I hadn't noticed that." }, // first time near a gap
  pw_dex: { who: 'dex', text: "Oh, I can lift that. Nobody talk to me. I'm having a moment." }, // first time near a heavy thing
  pw_milo: { who: 'milo', text: 'Little footprints. Bare feet. You all see those, right? ...Right?' }, // the first time they show
  pw_sage: { who: 'sage', text: "Something's off about this one. Hang on, I'm writing it down." }, // her first pencil note
  pw_ask_ivy: { who: 'party', text: 'That gap is Ivy sized. I am not Ivy sized.' }, // only with Ivy in the party, and never said by her
  pw_ask_dex: { who: 'party', text: "It won't budge. This is the one time I'd LIKE Dex to show off." }, // only with Dex in the party, and never said by him
  pw_milo_run: { who: 'milo', text: 'This way! The little feet are RUNNING!' }, // start of a long chase. Never c5: no footprints of hers outdoors
  pw_dex_throw: { who: 'dex', text: "It went after the noise. I'm a genius. Somebody tell Wren." }, // whispered: it is still close by
  pw_pip_milo: { who: 'pip', text: "You're the funny one. I walked slowly so you could keep up." }, // act 5, with Milo in the party: whose feet they were
  pw_pip_ivy: { who: 'pip', text: 'Those were my hiding places. Mama always pretended she couldn\'t find me.' }, // act 5, if Ivy has used a gap. A clue to the twist

  // ---------- Barks ----------
  bark_enter_milo: { who: 'milo', tag: 'bark', text: ["Love the vibe. Very 'nobody has blinked since 1926'.", "Four stars. Wouldn't sleep here."] },
  bark_enter_sage: { who: 'sage', tag: 'bark', text: ['Everybody stop touching things. Okay, touch that one thing.', 'Somebody dusts in here. Think about that.'] },
  bark_enter_dex: { who: 'dex', tag: 'bark', text: ["I'm not scared. I'm walking fast on purpose.", "Wren? Say something annoying so I know it's you."] },
  bark_enter_ivy: { who: 'ivy', tag: 'bark', text: ['These portraits are hung at kid height.', "It's a sad room. It's trying not to be."] },
  bark_dark_milo: { who: 'milo', tag: 'bark', text: ['Dex, you first. You have the bravest jacket.', "I can see nothing, and I'd like to see less."] },
  bark_dark_sage: { who: 'sage', tag: 'bark', text: ['Statistically, one of us is standing next to something.', 'Lights. Lights, please. Lights now.'] },
  bark_dark_dex: { who: 'dex', tag: 'bark', text: ["Whoever is holding my sleeve, that's fine. Is somebody holding my sleeve?", 'For the record, that scream was the house.'] },
  bark_dark_ivy: { who: 'ivy', tag: 'bark', text: ["I'm fine. I'm just going to hold somebody's sleeve for a second.", 'Listen. The dark stopped breathing.'] },
  bark_chase_milo: { who: 'milo', tag: 'bark', text: ['LEGS! USE THE LEGS!', 'I take back every joke!'] },
  bark_chase_sage: { who: 'sage', tag: 'bark', text: ['DOOR! Shut the DOOR!', "Don't look back! I looked back!"] },
  bark_chase_dex: { who: 'dex', tag: 'bark', text: ["Go, go, go! I'm right behind you!", 'This is why we do CARDIO!'] },
  bark_chase_ivy: { who: 'ivy', tag: 'bark', text: ["She's right there. She's RIGHT THERE.", 'Left! Left! Left!'] },
  // The moment the Hush starts to hunt somebody. They say her name, so that everybody learns it. Only for her: bark_chase_* is for anybody
  bark_hush_milo: { who: 'milo', tag: 'bark', text: "That's the Hush. That's the HUSH!" },
  bark_hush_sage: { who: 'sage', tag: 'bark', text: "It's the Hush. Move. MOVE!" },
  bark_hush_dex: { who: 'dex', tag: 'bark', text: 'HUSH! Behind us! GO!' },
  bark_hush_ivy: { who: 'ivy', tag: 'bark', text: 'The Hush. Right there. RIGHT THERE!' },
  hush_near: { who: 'party', tag: 'bark', text: ["Shh. It's the Hush.", 'Humming. Do you hear humming?'] }, // whispered, when her humming comes near and nobody is being hunted
  // ---------- The grab, in any chase. docs/STORY.md, "The grab". Shouted, and short: nobody listens to a sentence while running ----------
  grab_held_milo: { who: 'milo', tag: 'bark', text: 'Nope! Nope! NOPE!' }, // the first grab: tap to tear free
  grab_held_sage: { who: 'sage', tag: 'bark', text: 'Let GO of me!' },
  grab_held_dex: { who: 'dex', tag: 'bark', text: 'Get OFF! Get OFF!' },
  grab_held_ivy: { who: 'ivy', tag: 'bark', text: 'Not me, not me, not ME!' },
  grab_free_milo: { who: 'milo', tag: 'bark', text: 'Ha! Too SLIPPERY!' },
  grab_free_sage: { who: 'sage', tag: 'bark', text: "I'm loose! GO!" },
  grab_free_dex: { who: 'dex', tag: 'bark', text: "That all you've GOT?" },
  grab_free_ivy: { who: 'ivy', tag: 'bark', text: 'Run run run run!' },
  grab_stuck_milo: { who: 'milo', tag: 'bark', text: 'Little HELP here!' }, // the second grab, with friends about: they cannot get out alone
  grab_stuck_sage: { who: 'sage', tag: 'bark', text: "I can't get loose!" },
  grab_stuck_dex: { who: 'dex', tag: 'bark', text: 'Somebody! HELP!' },
  grab_stuck_ivy: { who: 'ivy', tag: 'bark', text: 'Anybody! ANYBODY!' },
  grab_got_milo: { who: 'party', tag: 'bark', text: "Milo's caught! Throw something!" }, // said by whoever sees it, never by the one who is held
  grab_got_sage: { who: 'party', tag: 'bark', text: "Sage's caught! Throw something!" },
  grab_got_dex: { who: 'party', tag: 'bark', text: "Dex's caught! Throw something!" },
  grab_got_ivy: { who: 'party', tag: 'bark', text: "Ivy's caught! Throw something!" },
  grab_down: { who: 'party', tag: 'bark', text: "I'm down! I'm DOWN!" }, // the second grab was not broken in time
  grab_up: { who: 'party', tag: 'bark', text: ['Up. Up. UP!', 'Come on. I got you.'] }, // whoever is helping, while it lasts
  host_grab: { who: 'voice', text: 'The first time, one can wriggle free. The second time, one needs a friend.' }, // once a night, when the first chase with a grab in it is over
  host_grab_alone: { who: 'voice', text: 'The first time, one can wriggle free. There is no second time.' }, // the same, for one player alone
  // The end of a chase or a fight: they made it. One friend says one of these, never two in a row
  made_it_milo: { who: 'milo', text: ['Am I alive? Somebody check me.', 'For the record, I screamed first.', 'Never again. Never, ever again.'] },
  made_it_sage: { who: 'sage', text: ['Is everyone here? Count off.', 'That was not in the plan.', 'Okay. Breathe. We made it.'] },
  made_it_dex: { who: 'dex', text: ['YES! Who else wants some?', 'Coach would be so proud.', 'Where are my legs? I lost my legs.'] },
  made_it_ivy: { who: 'ivy', text: ['Is it over? Is it really over?', 'I can hear my own heart.', 'We made it. We actually made it.'] },
  // The rhyme the lost children made up, scratched on the inside of hiding places, in different hands. Never in the first visit
  hide_rhyme_1: { who: 'house', tag: 'chalk', text: 'HUSH IS HUMMING, RUN AND HIDE' },
  hide_rhyme_2: { who: 'house', tag: 'chalk', text: "HUSH IS QUIET, SHE'S OUTSIDE" },
  hide_rhyme_say: { who: 'party', tag: 'bark', text: 'A kid made that rhyme up. A kid was in HERE.' }, // the first time somebody has read both halves
  bark_clock_sage: { who: 'sage', tag: 'bark', text: 'My phone says 3:07. It has said 3:07 for twenty minutes.' },
  // Fair-play clues to the twist. Each plays once, in this order, before act 6.
  bark_clue1_ivy: { who: 'ivy', tag: 'bark', text: "Look at her hands. That's how you reach for a toddler near a road." },
  bark_clue2_sage: { who: 'sage', tag: 'bark', text: 'There are bedrooms upstairs. Why does she always pick the one by the front door?' },
  bark_clue3_milo: { who: 'milo', tag: 'bark', text: "Bad guys don't usually fold your socks." },
  bark_clue4_sage: { who: 'sage', tag: 'bark', text: 'The helpful voice has never once mentioned an exit.' },
  clue_ankle: { who: 'party', tag: 'bark', text: 'She was in FRONT of me. So what had my ankle?' }, // once, after the second Hush catch
  bark_guilt_milo: { who: 'milo', tag: 'bark', text: 'I laughed when she went in. I keep hearing it.' },
  bark_guilt_sage: { who: 'sage', tag: 'bark', text: "I knew it was a bad idea. I had a whole speech. I didn't give it." },
  bark_guilt_dex: { who: 'dex', tag: 'bark', text: "I dared her. That's the whole story. I dared her." },
  bark_guilt_ivy: { who: 'ivy', tag: 'bark', text: 'She looked back at us from the porch. I waved.' },
  bark_soup_milo: { who: 'milo', tag: 'bark', text: "He's making soup for ghosts. That's the nicest scary thing I've ever seen." },
  bark_dawn_ivy: { who: 'ivy', tag: 'bark', text: "That yellow. Morning yellow. I've never mixed it right." },
};
