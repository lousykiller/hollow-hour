// Every player-facing word for puzzles, items, hints, secrets and gags, by id. script.js (story thread) wins on a clash.
// Lines: who is the speaker key, or null for a caption. {name} is filled in from vars.
import { register } from './index.js';
export const LINES = {
  // Notes and clues, readable again in the casebook
  note_portrait: { who: null, title: 'Family portrait', text: 'Brass plaque: "Supper. Father at the head, beneath the mantel clock. Mother facing him. Pip at Mother\'s right hand. Nanny across from Pip."' },
  note_sheet: { who: null, title: 'Torn sheet music', text: 'Torn down the middle. In the margin, in pencil: "Left page first. The star comes twice."' },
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

  note_book: { who: null, title: 'The guest book', text: 'Two columns: ARRIVED and DEPARTED. A hundred years of arrivals. Your names are the last ones, and the ink is wet.' },
  note_case_suet: { who: null, title: 'Pip\'s supper tray', text: 'Still steaming. Crayon on the back of the menu: "Not hungry, Cook. It isn\'t your cooking. P." He never turned it over.' },
  note_case_nettle: { who: null, title: 'The night book', text: '"Eleven, asleep. Twelve, asleep. One, asleep. Two, asleep. Six past three, only resting my eyes." Nothing after that.' },
  note_case_thorne: { who: null, title: 'The doctor\'s bag', text: 'Peppermints, and a note: "Road closed at the Vane gate. Turned back at ten to three. Home safe."' },
  note_case_latch: { who: null, title: 'The guest list', text: 'Two hundred names, every one ticked, except the last. "Miss Pip."' },

  // Puzzle feedback
  need_tuning: { who: null, text: 'Every key goes "thunk". Nobody has played it for a very long time.' },
  need_sheets: { who: null, text: 'You only know half of the song.' },
  cards_done: { who: null, text: 'Four candles. Something clicks under the table.' },
  piano_wrong: { who: null, text: 'The piano shuts its lid. It is being polite about it.' },
  door_jam: { who: null, text: 'The key is stuck.' },
  fuse_wrong: { who: null, text: 'BANG. All three fuses shoot across the cellar.' },
  need_steam: { who: null, text: 'The lever will not move. The pipes are cold.' },
  power_on: { who: null, text: 'Every chandelier in the house comes on at once.' },
  dolls_wrong: { who: null, text: 'The dolls fall over, one after another, very slowly.' },
  wardrobe_wait: { who: 'pip', text: 'Not while she\'s looking.' },
  front_iced: { who: null, text: 'Ice, as thick as your arm, on the inside of the door.' },
  flower_open: { who: null, text: 'The frost cracks. A white flower opens, and lets go of a key.' },
  sundial_key: { who: null, text: 'A brass key hangs where the shadow should be.' },
  cards_wrong: { who: null, text: 'Four candles catch, gutter and go out. Somebody is in the wrong chair.' },
  clock_0: { who: 'pip', text: 'Eight. Mr. Suet does the eggs in little soldiers. I salute them first.' },
  clock_1: { who: 'pip', text: 'Noon is lessons. I know all of them now. I have had the same one for ages.' },
  clock_2: { who: 'pip', text: 'Tea at four. Mama does all the voices. Papa does the clocks.' },
  clock_3: { who: 'pip', text: 'Bed at seven. I am not tired. I have never once been tired.' },
  case_suet_tie: { who: 'suet', text: 'Two orders at one table? I only cook ONE.' },
  case_nettle_tie: { who: 'nettle', text: 'One says this, one says that. Somebody is telling stories.' },
  case_thorne_tie: { who: 'thorne', text: 'Two paths. You only get the one. Pick.' },
  case_latch_tie: { who: 'latch', text: 'One at a time, dear guests. One does not shout at a butler.' },
  case_nettle_slip: { who: 'nettle', text: 'You looked away.' },
  case_nettle_behind: { who: null, text: 'Something behind you says your name. It does not sound like Pip.' },
  case_thorne_dark: { who: 'thorne', text: 'Closer. Hold the light up. I can not make it out.' },
  case_thorne_read: { who: null, text: 'He kneels down, so you can reach.' },
  gb_suet_feast: { who: null, text: 'They asked for more. He was up all night.' },
  gb_suet_empty: { who: null, text: 'They cleared the plates. He laid them again.' },
  gb_nettle_dark: { who: null, text: 'They put her lamp out. She counted beds in the dark.' },
  gb_nettle_eye: { who: null, text: 'They gave her another eye. She thanked them with all of them.' },
  gb_thorne_shears: { who: null, text: 'They told him he was finished. He is never finished.' },
  gb_thorne_lost: { who: null, text: 'They told him they were lost. He was so pleased.' },
  gb_latch_door: { who: null, text: 'They thanked him and tried to go. Nobody goes.' },
  gb_latch_ticket: { who: null, text: 'They handed in a ticket. He took what it was for.' },
  clocks_done: { who: null, text: 'All four clocks agree. Then all four spin to 3:07.' },
  film_stop: { who: null, text: 'The picture sags and stops. Keep cranking.' },
  film_dark: { who: null, text: 'It turns. But the lamp inside will not wake.' },
  film_sheet: { who: null, text: 'The sheet will not hang straight. Somebody has hold of the other side.' },
  film_breath: { who: null, text: 'Somebody is standing behind the sheet. They are keeping very still.' },
  film_shadow: { who: null, text: 'There is one more shadow on the sheet than there are of you.' },
  give_still: { who: null, text: 'She leans away when anybody moves.' },
  clock_swing: { who: null, text: 'It has not swung for a hundred years, and it will not wait for you.' },
  supper_share: { who: null, text: 'It is a great deal of supper for one person.' },
  letgo_early: { who: null, text: 'Someone let go too soon. The hand drags back.' },
  letgo_late: { who: null, text: 'Someone is still holding on. All together this time.' },
  goodnight_count: { who: null, text: '{n} of {of} have said goodnight.' },
  straggler: { who: null, text: 'The house gets tired of waiting for {name}.' },

  // The heckling portrait over the shelf
  heckle_1: { who: 'portrait', text: 'Bold. Wrong, but bold.' },
  heckle_2: { who: 'portrait', text: 'My nephew guessed that. He\'s a ghost now.' },
  heckle_3: { who: 'portrait', text: 'I\'ve been dead ninety years and that hurt.' },
  heckle_4: { who: 'portrait', text: 'You could ask the wallpaper. The wallpaper knows.' },
  heckle_right: { who: 'portrait', text: 'Finally. I was aging.' },

  // Pip's animals, and the hint button
  boot_in: { who: null, text: 'There is one red boot in the dining room. It was out in the snow a minute ago.' },
  hint_wait: { who: null, text: 'Not yet. You have nearly got it.' },
  bell_pip: { who: null, text: 'A bell rings behind you, all by itself. The label says PIP.' },

  // Gags
  g_cert: { who: 'suet', text: 'It was ONE visit.' },
  g_duck: { who: 'suet', text: 'Gerald?' },
  g_strike: { who: null, text: 'STRIKE' },
  g_tumble: { who: null, text: '{name} has left the stairs.' },
  g_ghost_seat: { who: null, text: 'Nobody is sitting in Nanny\'s chair. Nobody just did THAT.' },
  valve_tap: { who: null, text: 'Something inside the pipe taps back. It taps your name.' },
  dh_windows: { who: null, text: 'Candles in the little windows. Somebody has to go there. Alone.' },
  dh_wait: { who: null, text: 'This is the room. Stand still. Do not turn around.' },
  dh_behind: { who: null, text: 'A candle lights itself behind you. Somebody small says thank you.' },
  dh_next: { who: null, text: '{name} was not alone in there. Now a different window.' },
  dh_call: { who: null, text: 'A candle, far off. Somebody at the dollhouse wants you over there.' },
  hatch_plate: { who: null, text: 'The hatch flies open. A plate of something grey. The hatch slams.' },
  hatch_again: { who: null, text: 'Seconds. The hatch slams.' },
  wind_read: { who: null, text: 'Three little keyholes in the great clock. A picture over each: a table, a bed, an open book.' },
  wind_1: { who: null, text: 'One clock is going, somewhere in the house. It is already slowing down.' },
  wind_2: { who: null, text: 'Two clocks are going. The great clock clears its throat.' },
  wind_stop: { who: null, text: 'One of the clocks has stopped.' },
  wind_none: { who: null, text: 'They have all stopped. The house was almost listening.' },
  dh_heard: { who: null, text: 'The candle leans toward your voice.' },
  g_giggle: { who: null, text: 'It was not the duck that gave you away. It was {name}, laughing.' },
  bowl_laugh: { who: null, text: 'Do not laugh. He is right behind you. Do NOT laugh.' },
  lamp_lonely: { who: null, text: 'One flame will not stay by itself. Light another, quickly.' },
  lamp_out: { who: null, text: 'The lantern goes out. Try two corners at the same time.' },
  clock_nohands: { who: null, text: 'No hands on these clocks. But something is striking in the library.' },
  clock_far: { who: null, text: '{h}. That was the {n} clock.' },
  film_frame_1: { who: null, text: 'One frame: Pip looks straight at you. Nobody else saw it.' },
  film_frame_2: { who: null, text: 'One frame: the back of your own head. Nobody else saw it.' },
  film_frame_3: { who: null, text: 'One frame: tonight. All of you, asleep. Nobody else saw it.' },
  film_frame_4: { who: null, text: 'One frame: a hand comes for the lens. Nobody else saw it.' },
  gb_again: { who: null, text: 'An older page, still warm' },
  gb_again_home: { who: null, text: 'Under it, in a small hand: "You came back. I moved some things. P."' },
  gb_again_morning: { who: null, text: 'Under it, in a small hand: "You left without somebody. He is still counting. P."' },
  g_hiccup: { who: null, text: '{name} hiccups. The jar hiccups too.' },
  g_jars_most: { who: null, text: '{name}\'s jar is beating the fastest. Everyone can see that.' },
  g_jar_gerald: { who: null, text: 'This label says GERALD, 1986. It is slow. It is still beating.' },
  g_jar_gerald_2: { who: null, text: 'GERALD, 1986. It is going like a drum. He knows the way out now.' },
  g_jar_edith: { who: null, text: 'EDITH, 1931. Quiet. Those are her mittens in the parlor.' },
  g_jar_tom: { who: null, text: 'TOM, 1938. Quiet. His gas mask is still down in the cellar.' },
  g_jar_wilf: { who: null, text: 'WILF, 1944. Quiet. The little train in Pip\'s room has his name on it.' },
  g_jar_rosa: { who: null, text: 'ROSA, 1952. Quiet. The red shoes in the ballroom were hers.' },
  g_jar_alan: { who: null, text: 'ALAN, 1959. Quiet. He built that hut of books in the library.' },
  g_jar_june: { who: null, text: 'JUNE, 1967. Quiet. The record player upstairs was hers.' },
  g_jar_dev: { who: null, text: 'DEV, 1974. Quiet. Mr. Suet still packs a lunch with this name on it.' },
  g_jar_mina: { who: null, text: 'MINA, 1998. Quiet. Her sleeping bag is in the nursery. It looked slept in.' },
  g_jar_cal: { who: null, text: 'CAL, 2009. Quiet. Nobody ever picked up that phone in the west hall.' },
  g_jar_all: { who: null, text: 'You read every name. For one second, all nine of them beat.' },
  g_dance: { who: 'latch', text: 'Oh. Dancing. I shall wait. Do say when it is over.' },
  g_flush: { who: null, text: 'The toilet flushes itself. Loudly. It has picked a side.' },
  g_mirror: { who: null, text: 'Your reflection does not scream. It looks embarrassed for you.' },
  g_armour: { who: 'armour', text: 'AAAAAAH!' },
  g_armour_2: { who: null, text: 'There is a suit of armour behind that curtain. The curtain stops at its waist.' },
  g_armour_3: { who: null, text: 'There is a suit of armour behind that fern. It is a very small fern.' },
  g_armour_4: { who: 'armour', text: 'I am a coat stand.' },
  g_armour_5: { who: 'armour', text: 'They asked me to dance. ME.' },
  g_bigduck: { who: null, text: 'Something enormous squeaks downstairs.' },
  g_bigsqueak: { who: null, text: 'SQUEEEEEEEEAK.' },
  g_finger: { who: null, text: 'Your finger is tired. So are they.' },
  porch_wait: { who: null, text: '{name} is on the porch. Is there anything left to give back?' },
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
  kind_odette: { who: 'odette', text: 'Honey. He used to bring it up himself, you know. Before.' },
  kind_guest: { who: null, text: 'You set the GUEST card at the empty place. The candle lights by itself.' },
  kind_thorne: { who: 'thorne', text: 'You watered her. Nobody waters her but me. Well. Nobody but us.' },

  kind_gerald: { who: null, text: 'Gerald holds the duck for a long time. Then he squeaks it, very quietly.' },
  kind_gerald_big: { who: null, text: 'Gerald has seen the giant one. He says it is the best thing anyone has ever done.' },
  kind_plate: { who: null, text: 'You leave it beside a plate, where they\'ll find it.' },

  // The pets

  // Gerald's wall
  knock_wrong: { who: null, text: 'Silence. Then, from inside the wall, a small disappointed sigh.' },
  knock_right: { who: null, text: 'Knock, knock. From INSIDE the wall.' },
  lift_works: { who: null, text: 'Down in the kitchen, the dumbwaiter goes ding.' },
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
  floor_plan: { name: 'Floor plan', icon: 'map' }, tuning_key: { name: 'Tuning key', icon: 'key' }, sheet_a: { name: 'Torn music, left half', icon: 'sheet' }, sheet_b: { name: 'Torn music, right half', icon: 'sheet' }, kitchen_key: { name: 'Kitchen key', icon: 'key' },
  fuse_copper: { name: 'Copper fuse', icon: 'fuse' }, fuse_glass: { name: 'Glass fuse', icon: 'fuse' }, fuse_iron: { name: 'Iron fuse', icon: 'fuse' },
  nursery_key: { name: 'Nursery key', icon: 'key' }, garden_key: { name: 'Garden key', icon: 'key' }, library_key: { name: 'Library key', icon: 'key' },
  doll_pip: { name: 'Pip doll', icon: 'doll' }, doll_nettle: { name: 'Nanny doll', icon: 'doll' }, doll_odette: { name: 'Mother doll', icon: 'doll' }, doll_alistair: { name: 'Father doll', icon: 'doll' },
  book_escapements: { name: 'On Escapements, by A. Vane', icon: 'book' }, book_songs: { name: 'Songs for a Small Hour, by O. Vane', icon: 'book' }, book_nurse: { name: 'The Watchful Nurse, by N. Nettle', icon: 'book' }, book_mornings: { name: 'My Book of Mornings, in crayon', icon: 'book' },
  cyl_1: { name: 'Voice cylinder: Supper', icon: 'cyl' }, cyl_2: { name: 'Voice cylinder: Lights out', icon: 'cyl' }, cyl_3: { name: 'Voice cylinder: Last dance', icon: 'cyl' }, cyl_blank: { name: 'Blank cylinder, labelled MORNING', icon: 'cyl' },
  chalk_yellow: { name: 'Yellow chalk', icon: 'chalk' }, watering_can: { name: 'Watering can', icon: 'can' }, duck: { name: 'Rubber duck', icon: 'duck' },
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
  k_tag: { name: 'Cat bell', text: 'On a ribbon. Somebody small took it off, so that she could sneak.' },
};

// Three hints a puzzle: something vague, something narrower, then the answer. The answer is only ever given to somebody who asks for it.
export const HINTS = {
  a1_plan: ['There is a paper nailed to the stairs.', 'The left stairs, at the bottom.', 'Walk to the bottom of the left stairs and press the button.'],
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
  case_latch_release: ['She\'s always under the cake.', 'She won\'t cross the floor alone.', 'Take Pip\'s hand under the cake table and walk her to him. She has two hands.'],
  case_suet_again: ['That was not what he needed.', 'He has to be stopped once more before he will listen.', 'Ring the cold room bell and keep away from it.'],
  case_nettle_again: ['One of her keys has run down.', 'Somebody stare. Somebody wind.', 'Wind the stopped key, then play moon, star, bird, star, door.'],
  case_thorne_again: ['He has put a lantern out.', 'There is one dark corner in the maze.', 'Light the dark lantern again, then go back to him.'],
  case_latch_again: ['He is hiding among the dancers again.', 'Which one has no reflection?', 'Everyone shines on the same dancer until he stops.'],
  case_thorne_release: ['He can\'t see the page.', 'One of you reads. One of you holds the light.', 'Stand by him and hold READ IT TO HIM. A friend holds the light.'],
  a1_door: ['There is only one door left on this side of the house.', 'It is past the dining room.', 'Hold the button at the kitchen door.'],
  a3_up: ['She is singing upstairs.', 'Up the big stairs, and west.', 'The nursery is at the end of the west hall.'],
  a4_maze: ['The flower was holding something.', 'There is an iron gate behind it.', 'Take the garden key from the flower and open the gate behind it.'],
  a4_sundial: ['The hedges lean the way he walks.', 'All of the paths turn the same way in the end.', 'The sundial is in the very middle of the maze.'],
  a4_chase: ['He won\'t cross lantern light.', 'He put them out. Light them again.', 'Split up. Hold each lantern until it catches, and run between them.'],
  a5_open: ['The key from the sundial has a book on it.', 'The library is off the great hall.', 'Hold the button at the library door.'],
  a6_clock: ['Three wax cylinders. One machine.', 'The arm keeps jumping out of the groove. Something is shaking it.', 'Hold the cylinders to the great clock. It goes faster if a friend holds the pendulum still.'],
  a7_p1: ['He strikes at whatever rings.', 'Never the same bell twice running.', 'Ring a bell, get clear, and he hits it himself. Jump the sweeping hand.'],
  a7_p2: ['The faces only move when nobody looks.', 'Somebody has to wind while the rest of you stare.', 'One holds the regulator. Everyone else keeps their eyes on the faces.'],
  a7_p3: ['He keeps closing those shutters.', 'The glass can\'t stand the light.', 'Stand close to a lens and shine on it until it breaks. Four lenses, one torch each. Jump the hand.'],
  a7_dawn: ['Everyone can be given something back.', 'Leave what you found beside the plates.', 'When you are ready, walk out of the front door together.'],
  a1_cards: ['This family had their picture painted.', 'The parlor painting shows who sits next to whom.', 'Father sits under the clock. Mother faces him. Pip is on Mother\'s right, the side nearest the foyer. Nanny is across from Pip.'],
  a1_piano: ['Somebody in this house was fond of music.', 'The page with the title comes first. And that piano sounds terrible.', 'The pages are in the parlor and the dining room. Tune the piano, then play moon, star, bird, star, door.'],
  a2_sneak: ['He can\'t see. He can hear.', 'Push the stick gently and you make no sound. And he always answers the hatch.', 'The cellar door is in the far left corner. Don\'t step on the duck.'],
  a2_fuses: ['Three fuses, three metals, somewhere in this cellar.', 'The first letters match the slots.', 'Copper in K, glass in G, iron in U.'],
  a2_valve: ['Steam before spark.', 'The steam dies as soon as nobody is holding it.', 'One holds the valve while another throws the lever. On your own? The steam lasts 14 seconds. Run.'],
  a2_boss: ['He cannot see a thing. He hears everything.', 'He wrote tonight\'s orders on the chalkboard.', 'Ring the stove, the dresser, then the cold room, and get clear each time. If he breaks out, put him back.'],
  a2_soup: ['He only wants one thing.', 'There\'s a bowl on the little table, and more than one spoon.', 'Hold the button at the little table until the soup is gone. It goes faster with everybody.'],
  a3_dolls: ['Four papers, four dolls.', 'The watch is about the big clock.', 'Pip in Pip\'s Room, Nanny in the Nursery, Mother in her own room upstairs. The little clock face opens. Papa goes inside. Candle in a window? One of you looks, one of you goes there alone.'],
  a3_nettle: ['You played this downstairs.', 'Look up from Pip\'s pillow.', 'Someone stares at Nanny. Everyone else winds. Then moon, star, bird, star, door.'],
  a4_panes: ['The moon comes in through the red glass.', 'Each glass passes the light to the next. Turn it until the beam lands.', 'Red looks at gold, gold looks at blue, blue looks at the flower.'],
  a4_lamps: ['It was not always this dark out here.', 'There is something in every corner of the maze.', 'Light the four lanterns. With friends, light two corners at the same time.'],
  a5_books: ['Read the riddle again, slowly.', 'Each line is a person. And somebody reads in bed.', 'One book is at Mama\'s bedside, upstairs. The order is Papa, Mama, Nanny, Pip.'],
  a5_clocks: ['Read the little brass plates.', 'No hands? Somebody listen in the library.', 'Eight, twelve, four, seven.'],
  a5_latch: ['Do not trust your eyes. Trust the mirrors.', 'Only one of them is really there. The light knows which.', 'The real one has no reflection. Everyone shines on him until he stops.'],
  a5_night: ['He promised a proper goodnight.', 'Nobody has ever said it back.', 'Everyone stand close and use the GOODNIGHT emote.'],
  a5_wind: ['Three keyholes, three pictures. Three places in this house.', 'They run down by themselves. It is a lot to ask of one person.', 'One clock is over the fire in the dining room, one is over the fire in the library, one hangs in the west hall upstairs. Take one each.'],
  a6_film: ['The projector has a crank.', 'It is an old lamp, and a loose sheet. Friends could see to both.', 'Hold the crank until the film ends. If the lamp will not wake, a friend can shine a flashlight into the projector. It goes faster if others pull the sheet straight.'],
  a6_give: ['She isn\'t moving. Neither should you.', 'There\'s one cylinder left, and nothing on it.', 'One of you holds out the blank cylinder to her. Everybody else stands still.'],
  a7_p4: ['You know this one by heart.', 'One bell each, one shape each.', 'Moon, star, bird, star, door.'],
  a7_letgo: ['Everyone holds the hand.', 'He is holding the other side. He won\'t go first.', 'When it says LET GO, everyone lifts their thumb together.'],
};

// Second night: the same clues, rewritten since your last visit. Keys are the line or hint they replace.
export const AGAIN = {
  note_portrait: 'Brass plaque: "Supper. Mother at the head, beneath the mantel clock. Father facing her. Pip at Father\'s right hand. Nanny across from Pip." The paint is still wet.',
  note_fusebox: '"Iron for Kitchen. Copper for Great Hall. Glass for Upstairs. Steam before spark." Somebody has crossed out the old one.',
  note_gallery: '"Papa stopped the clocks. I moved the pictures. P." Four brass plates: "Bed by seven." "Breakfast, eight sharp." "Tea at four." "Lessons at noon."',
};
export const HINTS2 = {
  a1_cards: ['This family had their picture painted. It has changed.', 'The parlor painting shows who sits next to whom tonight.', 'Mother sits under the clock. Father faces her. Pip is on the side nearest the foyer. Nanny is across from Pip.'],
  a2_fuses: ['Three fuses, three metals, somewhere in this cellar.', 'Read the lid again. It has changed.', 'Iron in K, copper in G, glass in U.'],
  a5_clocks: ['Read the little brass plates. They have moved.', 'No hands? Somebody listen in the library.', 'Seven, eight, four, twelve.'],
};
// Goals say where to go and what is wrong there. Never what to use, and never the step that solves it. Only staying alive is said plainly.
export const OBJECTIVES = {
  case_suet_truth: 'Look in the cold room, at the back of the kitchen.', case_suet_replay: 'Show the cook what you found.', case_suet_choose: 'What does he need?', case_suet_choose2: 'That was not it. What does he need?', case_suet_release: 'Stay with the cook. Somebody has laid a place for you.', case_suet_again: 'That was not it. Stop him once more.', case_suet_rest: '',
  case_nettle_truth: 'Look around the nursery. What was she writing?', case_nettle_replay: 'Go back to where she wrote it.', case_nettle_choose: 'What does she need?', case_nettle_choose2: 'That was not it. What does she need?', case_nettle_release: 'Let Nanny rest. Somebody has to keep watch.', case_nettle_again: 'That was not it. Get past Nanny once more.', case_nettle_rest: '',
  case_thorne_truth: 'Look up. Something is caught in the hedge.', case_thorne_replay: 'Show him what you found, at the sundial.', case_thorne_choose: 'What does he need?', case_thorne_choose2: 'That was not it. What does he need?', case_thorne_release: 'Stay with him. It is very dark out here.', case_thorne_again: 'That was not it. It has gone dark again.', case_thorne_rest: '',
  case_latch_truth: 'Find out who he is still waiting for.', case_latch_replay: 'Go back to the door he holds.', case_latch_choose: 'What does he need?', case_latch_choose2: 'That was not it. What does he need?', case_latch_release: 'Find Pip. She does not like a crowd.', case_latch_again: 'That was not it. Find him again.', case_latch_rest: '',
  a1_hunt_back: 'Back to the dining room. She has not gone far.', a2_chase_back: 'Back down to the cellar. He is still hungry.', a3_carry_back: 'Go back for Wren.', a4_chase_back: 'Back into the maze. He is still trimming.', a6_fold_back: 'Back to the workshop. Then up, before it folds.',
  pull_strings: 'Somebody else has been moving them. Pull the strings down!',
  lesson_hide: 'Hide! Any cupboard or table.', hunted: 'She is after you! Hide, or run to a night-light.',
  a0_van: 'Find Wren. Follow the path to the front door.', a0_porch: 'Everyone onto the porch, by the front door.', a0_enter: '',
  a1_plan: 'Take the floor plan, at the foot of the left stairs.', a1_plan_got: 'Open the floor plan. Tap the map button.', a1_hide: 'Wait in the front hall. Listen.',
  a1_cards_go: 'Look in the dining room, past the left stairs.', a1_cards_find: 'Search the rooms nearby. {n} place cards are missing.', a1_cards_find_last: 'Search the rooms nearby. One place card is missing.', a1_cards: 'Set the table. Everyone in their own chair.',
  a1_piano_find: 'Search the parlor and dining room. Somebody tore up a song.', a1_piano_find_last: 'Search again. Half of the song is still missing.', a1_piano: 'Look around the parlor. This house misses its song.',
  a1_door: 'Get into the kitchen. Its door is at the far end of the dining room.', a1_hunt: 'RUN! Round to the kitchen door!', a1_hunt_door: 'Hold the key in the kitchen door!',
  a2_sneak: 'Sneak past the cook to the cellar door, far left corner.', a2_fuses: 'Search the cellar. {n} fuses are missing.', a2_fuses_last: 'Search the cellar. One fuse is still missing.', a2_fuses_set: 'Get the lights back on, down in the cellar.', a2_valve: 'Get the power on. Look around the cellar.',
  a2_chase: 'RUN! Up the cellar stairs!', a2_boss: 'Stop the cook. Stay out of his way.', a2_soup: 'Stay with the cook. Somebody has laid a place for you.',
  a3_up: 'Go up to the nursery. The stairs are off the kitchen.', a3_dolls_find: 'Search upstairs. {n} dolls are missing from the little house.', a3_dolls_find_last: 'Search upstairs. One doll is still missing.', a3_dolls: 'Look at the dollhouse. Where was everybody at 3:07?', a3_dolls_lit: 'Watch the dollhouse. Something has changed.', a3_nettle: 'Get past Nanny. Do not take your eyes off her.', a3_wren: 'Follow Wren\'s voice, into Pip\'s room.', a3_carry: 'RUN! Carry Wren down to the dining room!',
  a4_ice: 'Get out of this house. Try the front door.', a4_panes: 'Look around the glasshouse. The flower is frozen shut.', a4_maze: 'Get into the maze, behind the glasshouse.', a4_lamps: 'Bring light back to the maze.', a4_sundial: 'Go to the middle of the maze.', a4_chase: 'RUN! He will not cross the light!',
  a5_wind_go: 'Go back to the great clock, in the front hall.', a5_wind: 'Wake the great clock. It wants three others, all going at once.', a5_open: 'Go to the library, off the front hall.', a5_books_find: 'Search for the family\'s books. {n} are missing.', a5_books_find_last: 'Search again. One of the family\'s books is missing.', a5_books: 'Put the family\'s books in order, in the library.', a5_clocks: 'Look around the gallery. Four clocks, four wrong times.', a5_latch: 'Find the real Mr. Latch, in the ballroom.', a5_night: 'Stay with Mr. Latch. He is waiting for something.',
  a6_clock: 'Go back to the great clock, in the front hall.', a6_film: 'Look around. What was this room hiding?', a6_give: 'Stay where you are. What does she want?', a6_fold: 'RUN! Upstairs, then down to the lift!',
  a7_p1: 'Stop him. Stay out of his reach.', a7_p2: 'Stop him. Do not look away.', a7_p3: 'Stop him. What does he keep hiding?', a7_p4: 'Finish her song.', a7_letgo: 'Hold on. Then let go.', end_minute: '', a7_dawn: 'Give back what you found. Then walk out together.', end: '',
};

// What a solved puzzle gave them. Never what it is for. The story line above it is won_<id>.
export const GAINS = {
  plan: { icon: 'map', got: 'You have a map. Tap its button any time.' }, cards: { icon: 'key', got: 'You have a tuning key.' }, song: { icon: 'key', got: 'You have the kitchen key.' }, kitchen: { icon: 'candle', got: 'A new night-light is burning in here.' },
  power: { icon: 'fuse', got: 'The lights are back.' }, suet: { icon: 'key', got: 'You have the nursery key, and a wax cylinder.' }, dolls: { icon: 'note', got: 'You have found the music box.' }, nettle: { icon: 'cylinder', got: 'You have a second cylinder. Nanny has stopped watching.' },
  wren: { icon: 'star', got: 'Wren is with you.' }, flower: { icon: 'key', got: 'The flower has let go of a key.' }, thorne: { icon: 'key', got: 'You have the library key.' }, books: { icon: 'door', got: 'There is a door behind the books.' },
  clocks: { icon: 'door', got: 'The ballroom doors are open.' }, latch: { icon: 'cylinder', got: 'You have all three cylinders.' }, wind: { icon: 'clock', got: 'The great clock is awake.' }, machine: { icon: 'door', got: 'There is a room behind the clock.' }, voice: { icon: 'note', got: 'She is on your side.' }, gerald: { icon: 'star', got: 'Gerald is coming home too.' },
};

// The animals, in the casebook. What each does is said plainly: it is how to use them, never what they have found.
export const PETS = {
  benny: { name: 'Benny', text: 'Whines when you are close to something important.' },
  roadie: { name: 'Roadie', text: 'Growls, then barks, when something is coming.' },
  willow: { name: 'Willow', text: 'Leads you to a hiding place when you are hunted.' },
  tip: 'One comes with you at a time. Tap to choose.', none: 'Nobody has come with you yet.', out: 'With you', rest: 'Let them rest',
};

// Words on the floor plan. need: what a locked door is waiting for.
export const PLAN = {
  floors: { up: 'Upstairs', ground: 'Ground floor', down: 'Cellar', out: 'Gardens' }, secret: { den: 'up', workshop: 'ground', tower: 'up' },
  here: 'You are here.', goal: 'Here: ', locked: 'Locked.', unseen: 'Nobody has been in yet.', lost: 'Something small is still lost in here.', quiet: 'You have been here.',
  need: { nursery_key: 'You do not have the key.', garden_key: 'You do not have the key.', library_key: 'You do not have the key.', story: 'It will not open yet.' },
  off: 'The plan does not go this high.',
};

// The choice at the end of each resident's case.
export const CASES = {
  suet: { ask: 'What does Mr. Suet need?', picks: { feast: 'Tell him it is delicious, and ask for more', empty: 'Clear the plates away, so he can stop', tray: 'Give him Pip\'s tray, and read him the note' } },
  nettle: { ask: 'What does Nanny Nettle need?', picks: { dark: 'Put out the lamp, so she can sleep', eye: 'Give her another eye, so she misses nothing', watch: 'Take the watch for her' } },
  thorne: { ask: 'What does Thorne need?', picks: { shears: 'Tell him the paths are finished, he can stop', lost: 'Tell him he has found us, we were lost', note: 'Read him the doctor\'s note' } },
  latch: { ask: 'What does Mr. Latch need?', picks: { door: 'Thank him, and let him see you out', ticket: 'Hand in your ticket and ask for your coat', pip: 'Bring him Pip' } },
};

export const BADGES = {
  roll_call: ['Roll Call', 'Read every name on the old jars.'],
  bedside_manner: ['Bedside Manner', 'Give all four of them what they need, first time.'],
  stayed_in_the_light: ['Stayed in the Light', 'Finish the first hunt without being caught.'], clean_plate: ['Clean Plate', 'Eat the soup.'], didnt_blink: ['Didn\'t Blink', 'Stare Nanny down.'], proper_goodnight: ['Proper Goodnight', 'Say it back.'],
  perfect_pitch: ['Perfect Pitch', 'Play the song right the first time.'], light_sleeper: ['Light Sleeper', 'Finish without falling asleep once.'], most_naps: ['Most Naps', 'Fall asleep ten times.'], carried_home: ['Carried Home', 'Carry Wren out.'],
  good_dog: ['Good Dog', 'Stand still beside a dog.'], second_helping: ['Second Helping', 'Finish the house twice.'], nobody_left_behind: ['Nobody Left Behind', 'Wake five friends.'], she_tried: ['She Tried to Tell You', 'Read the mirror before the film.'], three_oh_eight: ['3:08', 'Let go.'], good_morning: ['Good Morning', 'Clear every plate at breakfast.'],
  ducks: ['All the Ducks', 'Find all eight ducks.'], found_gerald: ['Two Bits', 'Find the boy in the walls.'], one_more_minute: ['One More Minute', 'Stay.'], big_duck: ['What Have You Done', 'Put a duck in the dollhouse.'], pinfall: ['Pinfall', 'Knock a friend down the grand stairs.'], wrong_number: ['Wrong Number', 'Find four phone numbers.'], keeper_of_things: ['Keeper of Things', 'Find all twelve keepsakes.'],
};

// Awards at the end. Everybody gets at least one.
export const AWARDS = {
  loudest: ['Loudest', 'Heard in three counties.'], naps: ['Most Naps', 'Tucked in more often than a toddler.'], brave: ['Bravest', 'Stood directly behind someone else.'], friend: ['Best Friend', 'Woke everybody up. Twice.'], pinfall: ['Pinfall Champion', 'The stairs have filed a complaint.'],
  dog: ['Dog\'s Favourite', 'Roadie has asked us to say this.'], brains: ['Actually Read the Notes', 'Unlike some people.'], wrong: ['Confidently Incorrect', 'So many guesses. So few of them right.'], dancer: ['Worst Dancer', 'The ghosts have asked you to stop.'], hands: ['Did All the Work', 'We saw. We all saw.'],
  finder: ['Sticky Fingers', 'Please put things back.'], poker: ['Menace', 'Knows what they did at the dollhouse.'], phone: ['On the Phone the Whole Time', 'Rang a ghost for pizza. Rang back to check on it.'], clown: ['Class Clown', 'The house did not laugh. We did.'], gravity: ['Gravity\'s Favourite', 'Found every floor, face first.'], dogsitter: ['Emotional Support Human', 'Roadie requests the same driver.'], kind: ['Raised Right', 'Gave everything back. Even the glass eye.'], sneak: ['Quiet One', 'We forgot you were here. Sorry.'], runner: ['First Through Every Door', 'Did not hold it open.'], tourist: ['Just Happy to Be Here', 'And we were happy to have you.'],
};

// The client looks lines, item toasts and badges up by id.
register(LINES);
register(Object.fromEntries(Object.entries(ITEMS).map(([k, v]) => [k, { who: null, text: v.name, icon: v.icon }])));
register(Object.fromEntries(Object.entries(BADGES).map(([k, v]) => ['badge_' + k, { who: null, text: v[0] }])));
