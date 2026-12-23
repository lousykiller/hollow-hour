// Every spoken or shown story line in the game. Pure data, no imports. Owned by the story thread.
// Canon and rules for each voice: docs/STORY.md. Checked by tests/shared/script.mjs.
//
//   id: { who, text: 'line' | ['variant', ...], dur?: seconds, tag?: 'bark' | 'chalk' | 'card' | 'mutter' }
//
// An array is a set of VARIANTS (pick one). Lines that follow each other are separate ids ending _1, _2, _3.
// {n} is a number word, {name} a player's name, {hat} a worn item. Pass them as vars.
// Barks: bark_<moment>_<speaker>. Say one at a time, by a player who is present and awake.
// Puzzle clues, hints, keepsakes, gags and awards live in shared/text/puzzles.js.

export const SPEAKERS = {
  voice: 'The Voice', wren: 'Wren', pip: 'Pip', suet: 'Mr. Suet', nettle: 'Nanny Nettle', thorne: 'Thorne',
  latch: 'Mr. Latch', odette: 'Odette', keeper: 'The Keeper',
  milo: 'Milo', sage: 'Sage', dex: 'Dex', ivy: 'Ivy', house: '',
  song: 'A woman singing', // Odette before the reveal. Her name must not show before act 6.
};

export const SCRIPT = {
  // ---------- Title: Wren's 9 second phone video ----------
  title_dare_1: { who: 'dex', text: 'Five bucks says you will not touch the door.' },
  title_dare_2: { who: 'wren', text: 'Five bucks says I go IN.' },
  title_dare_3: { who: 'milo', text: 'Bring us back a ghost!' },
  title_dare_4: { who: 'wren', text: 'You guys are coming too, right? Guys?' },

  // ---------- Act 0, The Gate ----------
  a0_wren_in_1: { who: 'wren', text: 'Okay, I am in. The door was already open, so you owe me five bucks and an apology.' },
  a0_wren_in_2: { who: 'wren', text: "Also there's music? It's kind of pretty." },
  a0_wren_shut: { who: 'wren', text: "Dex. The door just shut. I didn't shut it.", dur: 4 },
  a0_dex_going: { who: 'dex', text: "Wren, stay where you are. We're coming in." },
  a0_wren_cold: { who: 'wren', text: 'Hurry up. Not because I am scared. Because it is cold. And because I am scared.' },
  a0_snow: { who: 'house', text: 'The snow has stopped falling. It has not landed.', tag: 'card' },
  a0_title: { who: 'house', text: '3:07', dur: 4, tag: 'card' },

  // ---------- Act 1, Goodnight ----------
  a1_voice_hello_1: { who: 'voice', text: 'Guests! At this hour. How lovely.' },
  a1_voice_hello_2: { who: 'voice', text: '{n} of you? Do stay in the light.' },
  a1_voice_solo: { who: 'voice', text: 'Just the one of you? How brave. Do stay in the light.' },
  a1_voice_wren: { who: 'voice', text: 'Your friend is quite safe. She is upstairs, with the children.' },
  a1_sage_children: { who: 'sage', text: 'Did he say children? Plural?' },
  a1_voice_table: { who: 'voice', text: 'The table is laid all wrong. I cannot bear it. Would you?' },
  a1_voice_table_done: { who: 'voice', text: 'There. Everyone in their place. That is all I have ever wanted.' },
  a1_voice_balcony_1: { who: 'voice', text: "Ah. You saw her. She takes children, I'm afraid." },
  a1_voice_balcony_2: { who: 'voice', text: 'Are you all quite awake?' },
  a1_wren_kid: { who: 'wren', text: "There's a kid up here. She doesn't talk, she draws. She drew all of you. Creepy and correct." },
  a1_piano_done: { who: 'song', text: "Hush now, moon, you've had your say.", dur: 6 },
  a1_voice_song: { who: 'voice', text: 'We do not play that song in this house.', dur: 4 },
  c1_voice_run: { who: 'voice', text: 'Run, children! Not the front door. Never the front door.' },
  c1_safe: { who: 'voice', text: 'Safe in the kitchen. Do keep your voices down. Cook is a light sleeper.' },

  // ---------- Act 2, Supper ----------
  a2_voice_cook: { who: 'voice', text: 'Cook is no trouble if you are quiet. He only wants someone to finish their supper.' },
  a2_suet_mutter: { who: 'suet', tag: 'mutter', text: ['Elbows off the table.', 'It is getting cold. It is always getting cold.', 'Who has not had pudding?', 'Eat up. Eat up. Eat up.', 'I made plenty. I always make plenty.'] },
  a2_suet_hears: { who: 'suet', text: ['Who is there? Have you EATEN?', 'I heard a tummy.', 'Little feet. In MY kitchen.'] },
  a2_power_wren: { who: 'wren', text: 'The lights came on! Was that you? Pip is clapping.' },
  c2_suet_start: { who: 'suet', text: "Who's in my cellar? WASH YOUR HANDS.", dur: 3 },
  c2_suet_stuck: { who: 'suet', text: 'This door was BIGGER.' },
  a2_suet_stove: { who: 'suet', text: 'HOT! Hot, hot, hot.' },
  a2_suet_dresser: { who: 'suet', text: 'Not the good plates!' },
  a2_suet_cold: { who: 'suet', text: 'Who left this open? Everything will spoil.' },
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
  a3_nettle_wake: { who: 'nettle', text: 'I never take my eyes off her.', dur: 4 },
  a3_nettle_mutter: { who: 'nettle', tag: 'mutter', text: ['I see you.', 'Sit up straight.', 'Do not look away from me.', 'I have not blinked since supper.', 'Such tired little eyes.'] },
  a3_chalk_blink: { who: 'pip', tag: 'chalk', text: 'NANNY CANT BLINK. IT HURTS.' },
  a3_pip_blink: { who: 'pip', text: 'You can blink now, Nanny.', dur: 4 },
  a3_nettle_rest_1: { who: 'nettle', text: 'Is she asleep?', dur: 3 },
  a3_nettle_rest_2: { who: 'nettle', text: 'Then I may sit down.', dur: 4 },
  a3_cylinder: { who: 'song', text: 'Little bird, tuck in your head.', dur: 6 },
  a3_wren_found_1: { who: 'wren', text: 'Took you long enough. No hugging.' },
  a3_wren_found_2: { who: 'wren', text: 'Okay. One.', dur: 4 },
  a3_wren_pip: { who: 'wren', text: "This is Pip. She's eight. She's been eight for a while." },
  a3_dex_sorry: { who: 'dex', text: 'I should have gone in with you.' },
  a3_wren_sorry: { who: 'wren', text: 'Yeah. You should have. Help me up, my ankle is wrecked.' },
  a3_wren_stay: { who: 'wren', text: "I'm not leaving without her. Not up for a vote." },
  c3_wren_left: { who: 'wren', text: 'Left. LEFT. Your other left.' },
  c3_wren_down: { who: 'wren', text: 'Put me down and go.' },
  c3_carrier: { who: 'house', text: 'Not happening.' }, // spoken by whoever carries her: pass who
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
  a4_grave_dog: { who: 'house', tag: 'card', text: 'BISCUIT. 1931. GOOD BOY.' },
  a4_grave_dog_bark: { who: 'milo', text: 'Biscuit? Buddy? Did you know about this?' },
  a4_grave_pip: { who: 'house', tag: 'card', text: 'PHILIPPA VANE. 1918 to', dur: 5 },
  a4_pip_mine_1: { who: 'pip', text: "That one's mine.", dur: 3 },
  a4_pip_mine_2: { who: 'pip', text: "Papa wouldn't let them finish it.", dur: 5 },
  c5_thorne_start: { who: 'thorne', text: 'Dark. It is all gone DARK. Stay where you are, I will come and FIND YOU.' },
  c5_wren_lamp: { who: 'wren', text: 'He slows down by the lit ones! Somebody light the next one!' },
  a4_thorne_rest_1: { who: 'thorne', text: 'All four. Well, look at that.', dur: 4 },
  a4_thorne_rest_2: { who: 'thorne', text: "There. Path's clear. Mind how you go.", dur: 5 },
  a4_gate_back: { who: 'sage', text: 'We went out the gate. Why are we back in the house?', dur: 4 },

  // ---------- Act 5, The Last Dance ----------
  a5_voice_back: { who: 'voice', text: 'There you are. I counted, and counted. I do not like an empty house.' },
  a5_voice_further: { who: 'voice', text: 'You have been so helpful. Further in, now. Mr. Latch will see you settled.' },
  a5_voice_odette: { who: 'voice', text: 'Not that room. There is nothing in that room.' },
  a5_mirror: { who: 'house', tag: 'card', text: 'GO HOME' },
  a5_ivy_hand: { who: 'ivy', text: 'Neat handwriting. You do not write that neatly when you hate someone.' },
  a5_pip_morning: { who: 'pip', text: 'Papa says morning is when I go away. I think morning is just morning.', dur: 5 },
  a5_latch_mutter: { who: 'latch', tag: 'mutter', text: ['Leaving so soon?', 'Your coat, sir. Your coat. Your coat.', 'One more dance before the door.', 'We have not been properly introduced.', 'Nobody has said goodnight.'] },
  a5_latch_pinned: { who: 'latch', text: ['How rude. One does not POINT.', 'Kindly lower the lamp.'] },
  a5_latch_goodnight: { who: 'latch', text: ['Oh. Goodnight to you.', 'Goodnight. Mind the step.', 'And goodnight. Thank you for coming.'] },
  a5_latch_rest: { who: 'latch', text: 'Goodnight. I have held this door so long I forgot it opens.', dur: 6 },
  a5_cylinder: { who: 'song', text: 'One more star, then off to bed.', dur: 6 },

  // ---------- Act 6, The Truth ----------
  a6_clock_open: { who: 'voice', text: 'Come away from there. Please. That is only an old clock.', dur: 4 },
  a6_film_1: { who: 'house', tag: 'card', text: 'FOR PIP', dur: 4 },
  a6_film_2: { who: 'house', tag: 'card', text: 'SO THE NIGHT WILL KEEP YOU', dur: 5 },
  a6_voice_ask_1: { who: 'voice', text: 'I did ask you to stay in the light.', dur: 4 },
  a6_voice_ask_2: { who: 'voice', text: 'One more minute. It is all I have ever asked for.', dur: 5 },
  a6_wren_move: { who: 'wren', text: 'MOVE!', dur: 1.5 },
  a6_wren_shotgun: { who: 'wren', text: 'Tell Dex he owes me shotgun. Forever.', dur: 4 },
  a6_hush_pip: { who: 'odette', text: 'Pip?', dur: 4 },
  a6_hush_sorry_1: { who: 'odette', text: 'I was carrying you home.', dur: 4 },
  a6_hush_sorry_2: { who: 'odette', text: "I'm sorry I couldn't say.", dur: 4 },
  a6_hush_door: { who: 'odette', text: 'I could bring you to the door. I could never make it open.', dur: 5 },
  c4_voice_count: { who: 'voice', text: 'One. Two. Three. Do sit down.' },
  c4_odette_go: { who: 'odette', text: 'Go up. I have him.', dur: 4 },

  // ---------- Act 7, 3:08 ----------
  a7_keeper_start_1: { who: 'keeper', text: 'You could stay. No school. No growing old. No goodbyes.' },
  a7_keeper_start_2: { who: 'keeper', text: 'Do you know what I would give for that?' },
  a7_wren_no: { who: 'wren', text: 'He asked me too. I said no. There is only one bathroom and it hates us.' },
  a7_keeper_sound: { who: 'keeper', text: ['Quiet! She is sleeping!', 'Not the bells. Not the BELLS.'] },
  a7_keeper_sight: { who: 'keeper', text: ['I see every second of you.', 'Look at me when I am speaking.'] },
  a7_keeper_light: { who: 'keeper', text: ['Put out that light!', 'No sun. Not here. Not ever.'] },
  a7_keeper_break: { who: 'keeper', text: 'I promised her.', dur: 5 },
  a7_odette_sing_1: { who: 'odette', text: 'Close the door and let me go.', dur: 6 },
  a7_odette_sing_2: { who: 'odette', text: "Morning's coming. I love you so.", dur: 7 },
  a7_pip_sleepy: { who: 'pip', text: "Papa. I'm sleepy.", dur: 5 },
  a7_keeper_long: { who: 'keeper', text: 'Was it a long night?', dur: 4 },
  a7_pip_long: { who: 'pip', text: 'The longest. It was a good one.', dur: 5 },
  a7_keeper_goodnight: { who: 'keeper', text: 'Then goodnight, Pip.', dur: 6 },
  a7_odette_morning: { who: 'odette', text: 'Good morning, Pip.', dur: 7 },
  a7_time: { who: 'house', tag: 'card', text: '3:08', dur: 6 },

  // ---------- Epilogue ----------
  ep_wren_dare: { who: 'wren', text: 'So nobody is ever daring me to do anything again. Right?' },
  ep_dex: { who: 'dex', text: 'I owe you five bucks.' },
  ep_wren_five: { who: 'wren', text: 'You owe me SO much more than five bucks.' },
  ep_walkie: { who: 'pip', text: 'Good morning.', dur: 5 },

  // ---------- Waking up (say the line for the death count, plus one of wake_player) ----------
  wake_player: { who: 'house', tag: 'bark', text: ['Who tucked me in?', 'Why are my shoes off?', "Did I die? I feel like I'd know.", "Nope. Nope. Okay. I'm up.", 'Five more minutes.', 'I live in this bed now.'] },
  wake_chalk_4: { who: 'pip', tag: 'chalk', text: 'AGAIN?' },
  wake_voice_6: { who: 'voice', text: 'Do keep up. That is {n}.' },
  wake_odette: { who: 'odette', text: ['Up you get. Nearly morning.', 'There. No harm done. Again.', 'I have you. Go on.'] },

  // ---------- Barks ----------
  bark_enter_milo: { who: 'milo', tag: 'bark', text: ["Love the vibe. Very 'nobody has blinked since 1926'.", 'Four stars. Would not sleep here.'] },
  bark_enter_sage: { who: 'sage', tag: 'bark', text: ['Everybody stop touching things. Okay, touch that one thing.', 'Somebody dusts in here. Think about that.'] },
  bark_enter_dex: { who: 'dex', tag: 'bark', text: ["I'm not scared. I'm walking fast on purpose.", 'Wren? Say something annoying so I know it is you.'] },
  bark_enter_ivy: { who: 'ivy', tag: 'bark', text: ['These portraits are hung at kid height.', 'It is a sad room. It is trying not to be.'] },
  bark_dark_milo: { who: 'milo', tag: 'bark', text: ['Dex, you first. You have the bravest jacket.', 'I can see nothing, and I would like to see less.'] },
  bark_dark_sage: { who: 'sage', tag: 'bark', text: ['Statistically, one of us is standing next to something.', 'Lights. Lights, please. Lights now.'] },
  bark_dark_dex: { who: 'dex', tag: 'bark', text: ['Whoever is holding my sleeve, that is fine. Is somebody holding my sleeve?', 'For the record, that scream was the house.'] },
  bark_dark_ivy: { who: 'ivy', tag: 'bark', text: ["I'm fine. I'm just going to hold the dog for a second.", 'Listen. The dark stopped breathing.'] },
  bark_chase_milo: { who: 'milo', tag: 'bark', text: ['LEGS! USE THE LEGS!', 'I take back every joke!'] },
  bark_chase_sage: { who: 'sage', tag: 'bark', text: ['DOOR! Shut the DOOR!', 'Do not look back! I looked back!'] },
  bark_chase_dex: { who: 'dex', tag: 'bark', text: ['Go, go, go! I am right behind you!', 'This is why we do CARDIO!'] },
  bark_chase_ivy: { who: 'ivy', tag: 'bark', text: ['She is right there. She is RIGHT THERE.', 'Left! Left! Left!'] },
  bark_clock_sage: { who: 'sage', tag: 'bark', text: 'My phone says 3:07. It has said 3:07 for twenty minutes.' },
  // Fair-play clues to the twist. Each plays once, in this order, before act 6.
  bark_clue1_ivy: { who: 'ivy', tag: 'bark', text: "Look at her hands. That's how you reach for a toddler near a road." },
  bark_clue2_sage: { who: 'sage', tag: 'bark', text: 'Why does the scary one keep dropping us by the front door?' },
  bark_clue3_milo: { who: 'milo', tag: 'bark', text: 'Bad guys do not usually fold your socks.' },
  bark_clue4_sage: { who: 'sage', tag: 'bark', text: 'The helpful voice has never once mentioned an exit.' },
  bark_guilt_milo: { who: 'milo', tag: 'bark', text: 'I laughed when she went in. I keep hearing it.' },
  bark_guilt_sage: { who: 'sage', tag: 'bark', text: 'I knew it was a bad idea. I had a whole speech. I did not give it.' },
  bark_guilt_dex: { who: 'dex', tag: 'bark', text: "I dared her. That's the whole story. I dared her." },
  bark_guilt_ivy: { who: 'ivy', tag: 'bark', text: 'She looked back at us from the porch. I waved.' },
  bark_soup_milo: { who: 'milo', tag: 'bark', text: "He's making soup for ghosts. That's the nicest scary thing I've ever seen." },
  bark_dawn_ivy: { who: 'ivy', tag: 'bark', text: "That yellow. Morning yellow. I've never mixed it right." },
};
