// Every player-facing word for puzzles, items, hints, secrets and gags, by id. script.js (story thread) wins on a clash.
// Lines: who is the speaker key, or null for a caption. {name} is filled in from vars.
import { register } from './index.js';
export const LINES = {
  // Notes and clues, readable again in the casebook
  note_portrait: { who: null, title: 'Family portrait', text: 'Brass plaque: "Supper. Father at the head, beneath the mantel clock. Mother facing him. Pip at Mother\'s right hand. Nanny across from Pip."' },
  note_sheet: { who: null, title: 'Torn sheet music', text: 'Left page: moon, star, bird. Right page: star, door. In the margin: "Left page first. The star comes twice."' },
  note_fusebox: { who: null, title: 'Fuse box lid', text: '"Copper for Kitchen. Glass for Great Hall. Iron for Upstairs. Steam before spark."' },
  note_board: { who: null, title: 'Kitchen chalkboard', text: '"Every plate: hot, then plated, then put away."' },
  note_cert: { who: null, title: 'Kitchen inspection, 1926', text: 'Grade: F. Note: cook has a pot on his head.' },
  note_post: { who: null, title: 'Height marks', text: 'Forty marks on the post. Every one says "Pip, 8". Every one is the same height.' },
  note_diary: { who: null, title: 'Nanny\'s diary', text: '"Seven past. Pip is in her own bed at last. I sit in the nursery doorway and I will not blink."' },
  note_order: { who: null, title: 'Cook\'s slip', text: '"Tray for the Mistress, her own room. Honey for the throat."' },
  note_photo: { who: null, title: 'Photograph', text: 'A man bent over tiny gears. Caption: "A.V. at his bench."' },
  note_watch: { who: null, title: 'Stopped watch', text: 'Inside the lid: "Stopped 3:07. Behind the face."' },
  note_stars: { who: null, title: 'Stars over Pip\'s bed', text: 'Glow stars in five little shapes, seen from the pillow: moon, star, bird, star, door.' },
  note_garden: { who: null, title: 'Thorne\'s notebook', text: '"She only opens for the moon. Red glass looks at gold. Gold looks at blue. Blue looks at her. Mind your feet on the bulbs."' },
  note_riddle: { who: null, title: 'The library riddle', text: '"Who winds goes first. Who sings stands right after him. Who sleeps stands last. Who watches stands just before her."' },
  note_gallery: { who: null, title: 'Note on the gallery wall', text: '"Papa stopped the clocks. I remember when things were. P." Four brass plates: "Breakfast, eight sharp." "Lessons at noon." "Tea at four." "Bed by seven."' },
  note_mirror: { who: null, title: 'The bedroom mirror', text: 'Two words, only there when your light is on them: GO HOME.' },
  note_flyer: { who: null, title: 'Flyer in the van', text: 'TONY\'S PIZZA. Dial 8-4-3. "Thirty minutes or it\'s free."' },
  note_grave_pip: { who: null, title: 'A small stone', text: 'PHILIPPA VANE, 1918 to. Nothing after the word "to".' },
  note_grave_biscuit: { who: null, title: 'A smaller stone', text: 'BISCUIT, 1931. GOOD BOY.' },

  note_book: { who: null, title: 'The guest book', text: 'Two columns: ARRIVED and DEPARTED. A hundred years of arrivals. Your names are the last ones, and the ink is wet.' },
  note_case_suet: { who: null, title: 'Pip\'s supper tray', text: 'Still steaming. Crayon on the back of the menu: "Not hungry, Cook. It isn\'t your cooking. P." He never turned it over.' },
  note_case_nettle: { who: null, title: 'The night book', text: '"Eleven, asleep. Twelve, asleep. One, asleep. Two, asleep. Six past three, only resting my eyes." Nothing after that.' },
  note_case_thorne: { who: null, title: 'The doctor\'s bag', text: 'Peppermints, and a note: "Road closed at the Vane gate. Turned back at ten to three. Home safe."' },
  note_case_latch: { who: null, title: 'The guest list', text: 'Two hundred names, every one ticked, except the last. "Miss Pip."' },

  // Puzzle feedback
  need_tuning: { who: null, text: 'Every key goes "thunk". It needs tuning before it can sing.' },
  need_sheets: { who: null, text: 'Two halves of one song. You only have one.' },
  cards_done: { who: null, text: 'Four candles. Something clicks under the table.' },
  piano_wrong: { who: null, text: 'The piano shuts its lid. It is being polite about it.' },
  door_jam: { who: null, text: 'The key is stuck.' },
  fuse_wrong: { who: null, text: 'BANG. All three fuses shoot across the cellar.' },
  need_steam: { who: null, text: 'The lever will not move. No steam.' },
  power_on: { who: null, text: 'Every chandelier in the house comes on at once.' },
  dolls_wrong: { who: null, text: 'The dolls fall over, one after another, very slowly.' },
  wardrobe_wait: { who: 'pip', text: 'Not while she\'s looking.' },
  front_iced: { who: null, text: 'Ice, as thick as your arm, on the inside of the door.' },
  flower_open: { who: null, text: 'The frost cracks. A white flower opens, and lets go of a key.' },
  sundial_key: { who: null, text: 'A brass key hangs where the shadow should be.' },
  clocks_done: { who: null, text: 'All four clocks agree. Then all four spin to 3:07.' },
  film_stop: { who: null, text: 'The picture sags and stops. Keep cranking.' },
  letgo_early: { who: null, text: 'Someone let go too soon. The hand drags back.' },
  letgo_late: { who: null, text: 'Someone is still holding on. All together this time.' },
  goodnight_count: { who: null, text: '{n} of {of} have said goodnight.' },
  straggler: { who: null, text: 'The house gets tired of waiting for {name}.' },

  // The heckling portrait over the shelf
  heckle_1: { who: 'portrait', text: 'Bold. Wrong, but bold.' },
  heckle_2: { who: 'portrait', text: 'My nephew guessed that. He\'s a ghost now.' },
  heckle_3: { who: 'portrait', text: 'I\'ve been dead ninety years and that hurt.' },
  heckle_4: { who: 'portrait', text: 'You could ask the dog. The dog knows.' },
  heckle_right: { who: 'portrait', text: 'Finally. I was aging.' },
  book_joke_1: { who: null, text: '"So You\'re Dead: What Now?" Not it. Tempting, though.' },
  book_joke_2: { who: null, text: '"1,001 Soups for One." Somebody has underlined every page.' },

  // Biscuit
  dog_key: { who: null, text: 'Biscuit has the key. Biscuit knows he has the key.' },
  dog_key_tip: { who: null, text: 'He\'ll drop it if everybody SITS. Or you could chase him. He would love that.' },
  dog_drop: { who: null, text: 'Biscuit drops the key. It is extremely wet.' },
  dog_pet: { who: null, text: 'Biscuit leans his whole weight on your leg.' },
  dog_fed: { who: null, text: 'Biscuit has never been this happy, and he is dead.' },
  dog_boot: { who: null, text: 'Biscuit has brought in one red boot from the snow. He is very proud of it.' },
  dog_wait: { who: null, text: 'Biscuit tilts his head. He thinks you\'ve nearly got it.' },
  bell_pip: { who: null, text: 'A bell rings behind you, all by itself. The label says PIP.' },

  // Gags
  g_cert: { who: 'suet', text: 'It was ONE visit.' },
  g_shade_hush: { who: null, text: 'She lifts the lampshade. She looks at you. She puts it back.' },
  g_shade_voice: { who: 'voice', text: 'Is that my lampshade? No, no. It suits you.' },
  g_colander: { who: 'suet', text: 'That\'s for PASTA.' },
  g_stockpot: { who: 'suet', text: 'Oh. Oh, that\'s a lovely hat.' },
  g_wig: { who: 'nettle', text: 'We do not wear Grandmother.' },
  g_bucket: { who: 'thorne', text: 'That\'s for slugs.' },
  g_duck: { who: 'suet', text: 'Gerald?' },
  g_hold: { who: 'voice', text: 'Your scream is important to us. Please hold.' },
  g_hold_2: { who: 'voice', text: 'You are number four in the queue. All four of you.' },
  g_tube_1: { who: 'voice', text: 'Yes? No, I can\'t see you from there. I can see you from here.' },
  g_tube_2: { who: 'voice', text: 'Kindly don\'t breathe into the tube, dear.' },
  g_tube_3: { who: 'voice', text: 'Is everyone there quite awake? Do count. I do.' },
  g_strike: { who: null, text: 'STRIKE' },
  g_tumble: { who: null, text: '{name} has left the stairs.' },
  g_seat: { who: null, text: 'Chalk under the seat: HA HA. P. 1926.' },
  g_cushion: { who: 'latch', text: 'I beg your pardon. That was the chair.' },
  g_dance: { who: 'latch', text: 'I shall wait until you have finished.' },
  g_petboss: { who: 'suet', text: 'No dogs in the kitchen.' },
  g_flush: { who: null, text: 'The toilet flushes. Loudly. On its own.' },
  g_toilet: { who: null, text: 'The toilet accepts your apology. It flushes anyway.' },
  g_mirror: { who: null, text: 'Your reflection does not scream. It looks embarrassed for you.' },
  g_armour: { who: 'armour', text: 'AAAAAAH!' },
  g_armour_ok: { who: null, text: 'You didn\'t see anything. The armour is very grateful.' },
  g_armour_2: { who: null, text: 'There is a suit of armour behind that curtain. The curtain stops at its waist.' },
  g_armour_3: { who: null, text: 'There is a suit of armour behind that fern. It is a very small fern.' },
  g_armour_4: { who: 'armour', text: 'I am a coat stand.' },
  g_armour_5: { who: 'armour', text: 'They asked me to dance. ME.' },
  g_bigduck: { who: null, text: 'Something enormous squeaks downstairs.' },
  g_bigsqueak: { who: null, text: 'SQUEEEEEEEEAK.' },
  g_poke: { who: null, text: 'A giant finger you cannot see knocks {name} flat.' },
  g_shake: { who: null, text: 'Dust falls from every ceiling in the house. Somebody shook the dollhouse.' },

  // The telephone
  ph_none: { who: 'phone', text: 'The number you have dialled has been dead since 1931.' },
  ph_843: { who: 'phone', text: 'Tony\'s. Thirty minutes or it\'s free. What time is it there? Oh. Oh no.' },
  ph_843b: { who: 'phone', text: 'Kid, it\'s still 3:07. He\'s still driving.' },
  ph_1926: { who: 'phone', text: 'The Vane residence. We are not at home. We are never not at home.' },
  ph_1931: { who: 'phone', text: 'Woof.' },
  ph_8: { who: 'pip', text: 'Is it morning yet? No? Okay. I\'ll wait.' },
  ph_307: { who: 'phone', text: 'It rings. Somewhere upstairs, it rings. Somebody picks up, and it\'s you.' },
  ph_3825: { who: 'phone', text: 'Quack.' },
  ph_911: { who: 'voice', text: 'Emergency? No, no. Nobody\'s dying here. That\'s rather the point.' },
  ph_411: { who: 'voice', text: 'Directory. You\'d like help? How sensible. One moment.' },

  // Kindnesses: bringing a keepsake back to the one who lost it
  kind_wren: { who: 'wren', text: 'You went BACK for it? It\'s one boot. Give it here. Thank you.' },
  kind_suet: { who: 'suet', text: 'My spoon. I looked for that for ninety years. It was behind the oven, wasn\'t it.' },
  kind_nettle: { who: 'nettle', text: 'My other eye. How thoughtful. I shall use it only for reading.' },
  kind_pip: { who: 'pip', text: 'YELLOW! I can do the sun now. I nearly forgot which one it was.' },
  kind_latch: { who: 'latch', text: 'A pair again. One does feel dressed.' },
  kind_biscuit: { who: null, text: 'The tag clicks back on. Biscuit walks in a circle so everyone can hear it.' },
  kind_odette: { who: 'odette', text: 'Honey. He used to bring it up himself, you know. Before.' },
  kind_guest: { who: null, text: 'You set the GUEST card at the empty place. The candle lights by itself.' },
  kind_thorne: { who: 'thorne', text: 'You watered her. Nobody waters her but me. Well. Nobody but us.' },

  kind_gerald: { who: null, text: 'Gerald holds the duck for a long time. Then he squeaks it, very quietly.' },
  kind_gerald_big: { who: null, text: 'Gerald has seen the giant one. He says it is the best thing anyone has ever done.' },
  kind_plate: { who: null, text: 'You leave it beside a plate, where they\'ll find it.' },

  // The pets
  cat_pet_1: { who: null, text: 'Willow allows it.' },
  cat_pet_2: { who: null, text: 'Willow allows it. Once more than she had planned to.' },
  cat_pet_3: { who: null, text: 'Two. The number was two.' },
  cat_shelf: { who: null, text: 'Willow looks at you. Willow looks at the plate on the shelf. Willow puts one paw on it.' },
  cat_crash: { who: null, text: 'Willow has no regrets.' },
  cat_saved: { who: null, text: 'Willow takes her paw off the plate. This time.' },
  cat_wall: { who: null, text: 'Willow is staring at a blank wall. She does not blink. Something behind it is trying not to giggle.' },
  roadie_up: { who: null, text: 'Roadie weighs nothing. He is a ghost, and also a chihuahua.' },
  roadie_down: { who: null, text: 'Roadie would like it known that he was not finished being carried.' },
  roadie_howl: { who: null, text: 'You scream. Roadie screams too. He is much better at it.' },
  roadie_shake: { who: null, text: 'Roadie is shaking. Something is close.' },
  roadie_charge: { who: null, text: 'Roadie does not stop. Roadie has decided he is a wolf.' },
  g_armour_dog: { who: 'armour', text: 'NOT THE BEAST!' },

  // Gerald's wall
  knock_wrong: { who: null, text: 'Silence. Then, from inside the wall, a small disappointed sigh.' },
  knock_right: { who: null, text: 'Knock, knock. From INSIDE the wall.' },
  lift_works: { who: null, text: 'Down in the kitchen, the dumbwaiter goes ding.' },
  lift_stuck: { who: null, text: 'The dumbwaiter is stuck. Someone upstairs is holding the rope.' },
  lift_closed: { who: null, text: 'The rope is slack. Nobody is holding it now.' },
  extra_plate: { who: null, text: 'Cook has laid one plate more than there are of you.' },

  // Ending: breakfast is laid in the dining room, and nobody is there. Clean plates show who was.
  end_0: { who: null, text: 'Ten places laid for breakfast. Ten full plates. Nobody came down.' },
  end_some: { who: null, text: 'Ten places laid for breakfast. {n} of the plates are clean, and the tea is still warm.' },
  end_all: { who: null, text: 'Ten clean plates, stacked. Beside them, in yellow chalk: GOOD MORNING.' },
  end_pizza: { who: null, text: 'A very old man is standing on the porch with a pizza. "Thirty minutes," he says. "So that\'s free."' },
  end_minute: { who: null, text: '3:07. It is always going to be 3:07.' },
};

export const ITEMS = {
  truth_suet: { name: 'Pip\'s supper tray', icon: 'soup' }, truth_nettle: { name: 'The night book', icon: 'book' }, truth_thorne: { name: 'The doctor\'s bag', icon: 'bag' }, truth_latch: { name: 'The guest list', icon: 'sheet' },
  card_alistair: { name: 'Place card: Father', icon: 'card' }, card_odette: { name: 'Place card: Mother', icon: 'card' }, card_pip: { name: 'Place card: Pip', icon: 'card' }, card_nettle: { name: 'Place card: Nanny', icon: 'card' },
  tuning_key: { name: 'Tuning key', icon: 'key' }, sheet_a: { name: 'Torn music, left half', icon: 'sheet' }, sheet_b: { name: 'Torn music, right half', icon: 'sheet' }, kitchen_key: { name: 'Kitchen key', icon: 'key' },
  fuse_copper: { name: 'Copper fuse', icon: 'fuse' }, fuse_glass: { name: 'Glass fuse', icon: 'fuse' }, fuse_iron: { name: 'Iron fuse', icon: 'fuse' },
  nursery_key: { name: 'Nursery key', icon: 'key' }, garden_key: { name: 'Garden key', icon: 'key' }, library_key: { name: 'Library key', icon: 'key' },
  doll_pip: { name: 'Pip doll', icon: 'doll' }, doll_nettle: { name: 'Nanny doll', icon: 'doll' }, doll_odette: { name: 'Mother doll', icon: 'doll' }, doll_alistair: { name: 'Father doll', icon: 'doll' },
  book_escapements: { name: 'On Escapements, by A. Vane', icon: 'book' }, book_songs: { name: 'Songs for a Small Hour, by O. Vane', icon: 'book' }, book_nurse: { name: 'The Watchful Nurse, by N. Nettle', icon: 'book' }, book_mornings: { name: 'My Book of Mornings, in crayon', icon: 'book' },
  cyl_1: { name: 'Voice cylinder: Supper', icon: 'cyl' }, cyl_2: { name: 'Voice cylinder: Lights out', icon: 'cyl' }, cyl_3: { name: 'Voice cylinder: Last dance', icon: 'cyl' }, cyl_blank: { name: 'Blank cylinder, labelled MORNING', icon: 'cyl' },
  bones: { name: 'Ghost biscuits', icon: 'bone' }, chalk_yellow: { name: 'Yellow chalk', icon: 'chalk' }, watering_can: { name: 'Watering can', icon: 'can' }, cushion: { name: 'Suspicious cushion', icon: 'cushion' }, duck: { name: 'Rubber duck', icon: 'duck' },
};

export const KEEPSAKES = {
  k_welly: { name: 'One red welly', text: 'She only owns the one now. She says it\'s a look.' },
  k_fork: { name: 'Tuning fork', text: 'It still hums if you hold it near the stairs.' },
  k_guest: { name: 'Fifth place card', text: 'It says GUEST. Someone always hoped.' },
  k_spoon: { name: 'Wooden spoon', text: 'Worn flat on one side.' },
  k_honey: { name: 'Jar of honey', text: 'For the throat. Never opened.' },
  k_chalk: { name: 'Blue chalk stub', text: 'Blue is for night. She has no yellow left.' },
  k_eye: { name: 'Glass eye', text: 'Nanny\'s spare.' },
  k_glove: { name: 'White glove', text: 'Folded for a guest who is leaving. Still folded.' },
  k_dance: { name: 'Dance card', text: 'Every line reads: Pip.' },
  k_candle: { name: 'Birthday candle', text: 'The eighth. Never the ninth.' },
  k_blank: { name: 'Blank cylinder', text: 'Labelled MORNING. Nothing on it yet.' },
  k_tag: { name: 'Dog tag', text: 'BISCUIT. If found, he was not lost.' },
};

// Three hints a puzzle: where to look, how to read it, the answer.
export const HINTS = {
  case_suet_truth: ['The ice has cracked open behind him.', 'Something in there is still steaming.', 'Take Pip\'s tray from the cold room, at the back of the kitchen.'],
  case_suet_replay: ['The tray belongs on a table.', 'The little one, where he always lays it.', 'Bring it to the little table by the door.'],
  case_suet_choose: ['The tally says SERVED, thousands. EATEN, none.', 'He never turned the note over.', 'Serve Pip\'s own tray, and read him the note.'],
  case_suet_choose2: ['The tally says SERVED, thousands. EATEN, none.', 'He never turned the note over.', 'Serve Pip\'s own tray, and read him the note.'],
  case_suet_release: ['Somebody has to eat it.', 'Every last bite.', 'Sit at the little table and hold until the plate is clean.'],
  case_nettle_truth: ['She wrote it all down.', 'The rocking chair has a lumpy cushion.', 'Look under the cushion of the rocking chair, in the nursery.'],
  case_nettle_replay: ['The book stops at six past three.', 'She was sitting down when she wrote it.', 'Read the last page at the rocking chair.'],
  case_nettle_choose: ['She can\'t stop, because then nobody would be watching.', 'What if somebody else was?', 'Take the watch for her.'],
  case_nettle_choose2: ['She can\'t stop, because then nobody would be watching.', 'What if somebody else was?', 'Take the watch for her.'],
  case_nettle_release: ['Pip has come to the door to see.', 'Somebody has to sit in the chair.', 'Hold on the rocking chair, and look at Pip.'],
  case_thorne_truth: ['Something is stuck in the hedge near the middle.', 'It\'s high up. It\'s a bag.', 'The doctor\'s bag hangs in the hedge just outside the middle of the maze.'],
  case_thorne_replay: ['There\'s a note in the bag.', 'He\'s waiting at the sundial.', 'Open the bag at the sundial.'],
  case_thorne_choose: ['Who does he think is still lost?', 'The note says HOME SAFE.', 'Read him the doctor\'s note.'],
  case_thorne_choose2: ['Who does he think is still lost?', 'The note says HOME SAFE.', 'Read him the doctor\'s note.'],
  case_latch_truth: ['A butler always has a list.', 'Coats and lists live in the same place.', 'The guest list is pinned up in the coat check, at the far end of the ballroom.'],
  case_latch_replay: ['One name isn\'t ticked.', 'He holds one door open, all night.', 'Read the last name at the door he holds.'],
  case_latch_choose: ['He said there was one more guest.', 'Whose name isn\'t ticked?', 'Bring him Pip.'],
  case_latch_choose2: ['He said there was one more guest.', 'Whose name isn\'t ticked?', 'Bring him Pip.'],
  case_latch_release: ['She\'s always under the cake.', 'She won\'t cross the floor alone.', 'Take Pip\'s hand under the cake table and walk her to him.'],
  a1_cards: ['The painting in the parlor shows the table.', 'Father sits under the clock. Mother faces him.', 'Pip is on Mother\'s right, the side nearest the foyer. Nanny is across from Pip.'],
  a1_piano: ['There are two torn pages, one in each room.', 'The page with the title is first.', 'Moon, star, bird, then star again, then door.'],
  a2_sneak: ['He can\'t see. He can hear.', 'Push the stick gently and you make no sound.', 'The cellar door is in the far left corner. Don\'t step on the duck.'],
  a2_fuses: ['Three fuses, three metals, somewhere in this cellar.', 'The first letters match the slots.', 'Copper in K, glass in G, iron in U.'],
  a2_valve: ['Steam before spark.', 'Someone holds the valve while someone pulls the lever.', 'On your own? The steam lasts 14 seconds after you let go. Run.'],
  a2_boss: ['He runs at whatever rings.', 'Read the chalkboard.', 'Stove, dresser, cold room.'],
  a2_soup: ['He only wants one thing.', 'There\'s a bowl on the little table.', 'Sit down and eat the soup.'],
  a3_dolls: ['Four papers, four dolls.', 'The watch is about the big clock.', 'Pip in Pip\'s Room, Nanny in the Nursery, Mother in her own room upstairs. The little clock face opens. Papa goes inside.'],
  a3_nettle: ['You played this downstairs.', 'Look up from Pip\'s pillow.', 'Someone stares at Nanny. Everyone else winds. Then moon, star, bird, star, door.'],
  a4_panes: ['The moon comes in through the red glass.', 'Each glass passes the light to the next. Turn it until the beam lands.', 'Red looks at gold, gold looks at blue, blue looks at the flower.'],
  a4_lamps: ['Four lanterns, one in each corner of the maze.', 'He follows footprints. Walk in each other\'s.', 'Biscuit will take you to the nearest dark one.'],
  a5_books: ['One book is not in the library. Try her bedside.', 'Each line of the riddle is a person.', 'Papa, Mama, Nanny, Pip.'],
  a5_clocks: ['Read the little brass plates.', 'Each clock belongs to the painting above it.', 'Eight, twelve, four, seven.'],
  a5_latch: ['One of these dancers has no reflection.', 'Your light burns the false ones away.', 'Everyone shines on the same dancer until he stops.'],
  a5_night: ['He promised a proper goodnight.', 'Nobody has ever said it back.', 'Everyone stand close and use the GOODNIGHT emote.'],
  a6_film: ['The projector has a crank.', 'It stops if you stop.', 'Hold the crank until the film ends. Take turns.'],
  a6_give: ['She isn\'t moving. Neither should you.', 'There\'s one cylinder left, and nothing on it.', 'Hold out the blank cylinder to her.'],
  a7_p4: ['You know this one by heart.', 'One bell each, one shape each.', 'Moon, star, bird, star, door.'],
  a7_letgo: ['Everyone holds the hand.', 'He is holding the other side. He won\'t go first.', 'When it says LET GO, everyone lifts their thumb together.'],
};

export const OBJECTIVES = {
  case_suet_truth: 'The cold room is open. Look inside.', case_suet_replay: 'Set the tray on the little table.', case_suet_choose: 'What does he need?', case_suet_choose2: 'Serve him Pip\'s own tray.', case_suet_release: 'Sit down. Finish it.', case_suet_rest: '',
  case_nettle_truth: 'What was she writing in her chair?', case_nettle_replay: 'Read the last page at her chair.', case_nettle_choose: 'What does she need?', case_nettle_choose2: 'Take the watch for her.', case_nettle_release: 'Sit in her chair. Watch Pip.', case_nettle_rest: '',
  case_thorne_truth: 'Something is caught in the hedge.', case_thorne_replay: 'Open the bag at the sundial.', case_thorne_choose: 'What does he need?', case_thorne_choose2: 'Read him the doctor\'s note.', case_thorne_rest: '',
  case_latch_truth: 'Find the guest list.', case_latch_replay: 'Read the last name at his door.', case_latch_choose: 'What does he need?', case_latch_choose2: 'Bring him Pip.', case_latch_release: 'Walk Pip across the floor.', case_latch_rest: '',
  a0_van: 'Find Wren. Follow the path.', a0_porch: 'Everyone to the porch.', a0_enter: '',
  a1_cards: 'Set the table as the portrait shows.', a1_piano: 'Mend the song and play it.', a1_door: 'Unlock the kitchen.', a1_hunt: 'RUN.',
  a2_sneak: 'Cross the kitchen. Quietly.', a2_fuses: 'Find three fuses.', a2_valve: 'Hold the valve. Throw the lever.', a2_chase: 'RUN.', a2_boss: 'Ring a bell. Don\'t be near it.', a2_soup: 'Sit down. Eat the soup.',
  a3_up: 'Find the nursery.', a3_dolls: 'Put the family where they were at 3:07.', a3_nettle: 'Don\'t blink. Wind three keys.', a3_wren: 'Find Wren.', a3_carry: 'Get Wren out.',
  a4_ice: 'Get out of this house.', a4_panes: 'Bring the moonlight to the flower.', a4_maze: 'Take the garden key. Open the gate.', a4_lamps: 'Relight the four lanterns.', a4_sundial: 'Find the middle of the maze.', a4_chase: 'Light the way home. RUN.',
  a5_open: 'Unlock the library.', a5_books: 'Shelve the books in the family\'s order.', a5_clocks: 'Set each clock by its portrait.', a5_latch: 'Find the dancer with no reflection.', a5_night: 'Say goodnight.',
  a6_clock: 'Take the cylinders to the great clock.', a6_film: 'Crank the projector.', a6_give: 'Hold out the last cylinder.', a6_fold: 'The lift. GO.',
  a7_p1: 'Ring a bell. Make him strike himself.', a7_p2: 'Watch the faces. Crank the regulator.', a7_p3: 'Burn the lenses.', a7_p4: 'Play her song on the bells.', a7_letgo: 'Hold on. Then let go.', end_minute: '', a7_dawn: 'Walk out.', end: '',
};

// The choice at the end of each resident's case.
export const CASES = {
  suet: { ask: 'What does Mr. Suet need?', picks: { feast: 'Eat the enormous new supper he has just made', empty: 'Give him back an empty plate', tray: 'Serve Pip\'s own tray, and read him the note' } },
  nettle: { ask: 'What does Nanny Nettle need?', picks: { dark: 'Turn out the lamp, so she can rest', eye: 'Give her the spare glass eye', watch: 'Take the watch for her' } },
  thorne: { ask: 'What does Thorne need?', picks: { shears: 'Take his shears away', lost: 'Tell him you are the lost ones', note: 'Read him the doctor\'s note' } },
  latch: { ask: 'What does Mr. Latch need?', picks: { door: 'Walk out through the door he is holding', ticket: 'Give him back your ticket', pip: 'Bring him Pip' } },
};

export const BADGES = {
  small_wolf: ['Small Wolf', 'Let Roadie have a go at a boss.'], bedside_manner: ['Bedside Manner', 'Give all four of them what they need, first time.'],
  stayed_in_the_light: ['Stayed in the Light', 'Finish the first hunt without being caught.'], clean_plate: ['Clean Plate', 'Eat the soup.'], didnt_blink: ['Didn\'t Blink', 'Stare Nanny down.'], proper_goodnight: ['Proper Goodnight', 'Say it back.'],
  perfect_pitch: ['Perfect Pitch', 'Play the song right the first time.'], light_sleeper: ['Light Sleeper', 'Finish without falling asleep once.'], most_naps: ['Most Naps', 'Fall asleep ten times.'], carried_home: ['Carried Home', 'Carry Wren out.'],
  good_dog: ['Good Dog', 'Feed Biscuit.'], second_helping: ['Second Helping', 'Finish the house twice.'], nobody_left_behind: ['Nobody Left Behind', 'Wake five friends.'], she_tried: ['She Tried to Tell You', 'Read the mirror before the film.'], three_oh_eight: ['3:08', 'Let go.'], good_morning: ['Good Morning', 'Clear every plate at breakfast.'],
  ducks: ['All the Ducks', 'Find all eight ducks.'], found_gerald: ['Two Bits', 'Find the boy in the walls.'], one_more_minute: ['One More Minute', 'Stay.'], cat_scratch: ['The Number Was Two', 'Pet Willow a third time.'], chihuahua: ['The Beast', 'Frighten a suit of armour with a chihuahua.'], big_duck: ['What Have You Done', 'Put a duck in the dollhouse.'], pinfall: ['Pinfall', 'Knock a friend down the grand stairs.'], wrong_number: ['Wrong Number', 'Find four phone numbers.'], keeper_of_things: ['Keeper of Things', 'Find all twelve keepsakes.'],
};

// Awards at the end. Everybody gets at least one.
export const AWARDS = {
  loudest: ['Loudest', 'Heard in three counties.'], naps: ['Most Naps', 'Very well rested.'], brave: ['Bravest', 'Stood directly behind someone else.'], friend: ['Best Friend', 'Woke everybody up. Twice.'], pinfall: ['Pinfall Champion', 'The stairs have filed a complaint.'],
  dog: ['Dog\'s Favourite', 'The dog has asked us to say this.'], brains: ['Actually Read the Notes', 'Unlike some people.'], wrong: ['Confidently Incorrect', 'So many guesses. So few of them right.'], dancer: ['Worst Dancer', 'The ghosts have asked you to stop.'], hands: ['Did All the Work', 'We saw. We all saw.'],
  hat: ['Best Dressed', 'Wore cookware to a haunting.'], finder: ['Sticky Fingers', 'Please put things back.'], poker: ['Menace', 'Knows what they did at the dollhouse.'], phone: ['On the Phone the Whole Time', 'Typical.'], sneak: ['Quiet One', 'We forgot you were here. Sorry.'], runner: ['First Through Every Door', 'Did not hold it open.'], tourist: ['Just Happy to Be Here', 'And we were happy to have you.'],
};

// The client looks lines, item toasts and badges up by id.
register(LINES);
register(Object.fromEntries(Object.entries(ITEMS).map(([k, v]) => [k, { who: null, text: v.name, icon: v.icon }])));
register(Object.fromEntries(Object.entries(BADGES).map(([k, v]) => ['badge_' + k, { who: null, text: v[0] }])));
