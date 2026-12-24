// Every word painted into the world: plaques, labels, chalk, notes. Keyed by zone, then by thing. Story canon is docs/STORY.md; do not contradict it.
export const WORLD_TEXT = {
  lived: { // what people left behind. The children's names and years match the jars in the Workshop
    roles: ['QUEEN', 'THE MOON', 'A GHOST', 'WITCH', 'WIDOW'], seat: 'PIP', programme: 'TONIGHT\nONE SONG\nfor one\nguest', rows: 'ROW\n1,204,611', june: 'JUNE\n1967',
    winch: 'MORNING\nWIND HERE', slate: ['TODAY', 'TODAY IS', 'STILL', 'TODAY'], doses: ['AM', 'PM', 'AM?'], horse: 'HORSE', wilf: 'WILF 1944',
    gloves: 'GLOVES, ODD', count: ['ASLEEP', 'AWAKE'], again: 'COUNT AGAIN', shoes: ['Mina. Ada.', 'Rosa. Dev.', 'NEW'], cal: 'CAL 2009', sampler: ['I WILL', 'NOT', 'BLIN'], spare: 'ONE MORE',
    labels: ['VIENNA', 'WAIT', 'PARIS', 'HOLD', 'HOME', 'THIS SIDE UP'],
    hold: 'NOT YET', hands: ['TOO SOFT', 'TOO SLOW', 'TOO COLD', 'DROPS THINGS', 'LETS GO', 'BETTER', 'THIS ONE'], dada: ['DADA + ME', 'COME UP', 'LOOK, SUN', 'IS IT 8 YET'], clocks: 'QUIET. SHE IS SLEEPING',
    bowls: 'CLEAN. ALL CLEAN.', dev: 'DEV 1974', devnote: 'EAT IT WHILE\nIT IS HOT', recipe: ['SOUP', 'SALT', 'MORE SALT', 'LOVE', 'A BOOT', 'TIME', 'CARROT', 'THE CARPET', 'HOPE', 'STILL HUNGRY'], lost: 'LOST PROPERTY\nCALL ANY MORNING', claims: ['1926', '1949', 'MINE'], tom: 'TOM 1938',
    alan: 'ALAN 1959', camp: ['ALAN\'S CAMP', 'SHELF 9,041'], nine: 'PIP, 9?', wed: 'JUST MARRIED 1971', rosa: ['ROSA 1952', 'HIM', 'HIM', 'HIM AGAIN'], pip9: 'PIP IS 9\nOPEN IN THE\nMORNING', mina: 'MINA 1998\n5 MORE\nMINUTES',
    channels: ['SPACE DAD', 'THE NIGHT', 'PIP SHOW', 'YOU'], tv: 'G.TV', seats: ['ME', 'DONNA', 'YOU?'], edith: ['EDITH', '1931'], score: ['BISCUITS', 'SUET 1,204', 'LATCH 31', 'NETTLE 8', 'THORNE 0', 'GERALD -9'],
    council: ['SURVEY 2012', 'WALLS  YES', 'ROOF  MOST', 'ROOMS  20', 'ROOMS  21', 'ROOMS  23', 'STOP COUNTING'], pizza: 'HOT IN 30 MIN', bill: '2 LARGE\n1998\nNO TIP', post: ['FINAL BILL', 'TO PIP', 'HELLO?', 'LAST CHANCE'], boots: 'THEY WILL BE BACK',
  },
  entry: {
    motto: 'ONE MORE MINUTE',
    arrived: 'ARRIVED', departed: 'DEPARTED',
    guests: [['1926', 'Two hundred for the party'], ['1931', 'Carol singers (4)'], ['1938', 'A man about the drains'], ['1949', 'Edith, selling brushes'], ['1950', 'Edith\'s sister, for Edith'], ['1963', 'Boy, after a ball'], ['1963', 'The ball'], ['1971', 'Honeymooners. Lost'], ['1986', 'Gerald. For a dare'], ['1998', 'Pizza. Still warm'], ['2012', 'Man from the council']],
    wren: 'Wren Calloway',
    gone: { suet_rest: 'Mr. Suet', nettle_rest: 'Nanny Nettle', thorne_rest: 'Mr. Thorne', latch_rest: 'Mr. Latch', keeper_rest: 'Mr. Vane', morning: 'Miss Pip' },
    cards: { alistair: 'Father', odette: 'Mother', nettle: 'Nanny', pip: 'PIP' }, guest: 'GUEST', mama: 'MAMA SAID\nI COULD',
    song: 'For Pip, to sleep by',
    phone: 'DO NOT\nDIAL\n307', tag: 'WILL\nCALL\nBACK', luggage: 'ONE NIGHT\nONLY',
    supper: 'SUPPER, 1926',
    supper2: 'Father. Mother. Pip. Nanny.',
    palm: 'FERNANDO\n1919 - 1926\nmy fault. T.',
    backSoon: 'Back soon.\nDo not look.',
    plates: { edith: 'EDITH. BRUSHES.', sister: 'HER SISTER, LOOKING.', lost: 'STILL LOST, 1971' }, cupboard: 'nobody\nin here', cupboard2: 'still nobody. G.',
    milk: 'No milk\ntomorrow,\nthank you.', milkSign: 'Latch',
  },
  below: {
    menu: ['EVERY PLATE:', 'HOT, THEN PLATED,', 'THEN PUT AWAY.'], tonight: 'Tonight: soup. Tomorrow: soup.', never: ['IT WAS', 'NEVER', 'YOUR', 'COOKING'],
    served: 'SERVED', eaten: 'EATEN', none: 'none', total: '36,524',
    bells: { ki_bell_1: 'STOVE', ki_bell_2: 'DRESSER', ki_bell_3: 'COLD ROOM' },
    board: ['FRONT DOOR', 'PARLOR', 'LIBRARY', 'BALLROOM', 'NURSERY', 'MR. VANE', 'MRS. VANE', 'TOWER', '', 'PIP'], // the ninth name has been scratched out
    cert: ['KITCHEN', 'INSPECTION', '1926', 'F', 'Cook has a pot', 'on his head.'],
    bib: 'EAT', eatup: 'EAT UP', range: 'THE INSATIABLE No. 9', cold: 'COLD ROOM', shut: 'keep it shut', note: "Not hungry, Cook.\nIt isn't your cooking.\nP.", inuse: 'IN USE',
    jars: ['PEACHES', 'PEACHES?', 'NOT PEACHES', 'BEST NOT', 'SPARE LIDS', 'TUESDAY', 'MORE SALT', 'GERALD HAD SOME', 'THE LOUD ONE', 'EYES (POTATO)', 'HUM', 'LEFTOVERS 1931'],
    flour: ['FLOUR', 'MORE FLOUR', 'BONES'], thanks: 'more please. G.',
    lift: 'NO CHILDREN IN THE LIFT', liftAdd: 'who says',
    feed: 'FEED ME', pantry: 'PANTRY',
    fuse: ['Copper for Kitchen.', 'Glass for Great Hall.', 'Iron for Upstairs.', 'Steam before spark.'], slots: ['K', 'G', 'U'],
    pip8: 'Pip, 8', crate: ['THIS WAY UP', 'VANE & CO. CLOCKS'], vintage: ['1926', '1926', '1926', 'STILL 1926'], valve: 'HOLD ON', nothere: 'NOT THIS WAY EITHER',
    butler: 'I did not see this.', kids: ['Tom', 'Bea', 'Wilf', 'Ada', 'Pip'], mouse: 'M. OUSE', tube: 'SPEAK UP',
    flight: { // the two back stairs
      coats: ['SUET', 'LATCH', 'THORNE', 'NETTLE', 'NEW BOY'], kids: [['Edie', 1.17], ['Tom', 1.28], ['Bea', 1.4], ['Wilf', 1.52], ['Gerald', 1.66]], tall: 'NANNY', nanny: [['1926', 1.8], ['1931', 1.98], ['1944', 2.14], ['1959', 2.34], ['1986', 2.6]], over: '1998',
      moved: 'Moved, at the request\nof the family below.', mouse: 'THE FOUNDER', rat: 'M. OUSE, JNR',
      upJars: ['BUTTONS', 'CANDLE\nENDS', 'KEYS TO\nNOTHING', 'MILK\nTEETH', 'DUST\n(BEST)', 'LAST\nSUMMER'], downJars: ['BROTH', 'BROTH 2', 'STARES', 'DO NOT\nWAKE', 'HUNGRY', 'LOOSE'],
      // the servants' bells on their springs: [name, room]. One rings when somebody is in its room; the last has no room, and never quite hangs still
      springs: [['KITCHEN', 'kitchen'], ['PARLOR', 'parlor'], ['LIBRARY', 'library'], ['NURSERY', 'nursery'], ['MRS. VANE', 'odette'], ['BALLROOM', 'ballroom'], ['PIP', 'piproom'], ['NOBODY', '']],
      count: ['5', '4', '3', '2', '1'],
      bibs: ['TOM', 'BEA', 'WILF', 'ADA', 'YOU'], boards: { kitchen: 'KITCHEN', parlor: 'PARLOR', dining: 'DINING ROOM', library: 'LIBRARY', servstair: 'BACK STAIRS', cellarstair: 'CELLAR', glasshouse: 'GLASSHOUSE', nursery: 'NURSERY', odette: 'ODETTE', westhall: 'WEST HALL', easthall: 'EAST HALL' }, stepsDown: '22 STEPS.\nMIND THE LAST.', stepsUp: '23', sit: 'SIT. EAT.\nTHEN DOWN.',
      rules: ['ON THIS STAIR', '1 WE ARE QUICK', '2 WE ARE QUIET', '3 WE DO NOT COUNT', '4 IF IT KNOCKS', '  IT IS NOT STAFF'], supper: ['FOR SUPPER', '-TOM', '-BEA', '-WILF', '-ADA', 'FOUR MORE'] },
  },
  childhood: {
    // backs of the hall portraits: every one is a visitor. The boy from 1986 was never caught, so his frame is empty.
    kids: ['1931', '1947', '1958', '1969', '1977', '1994', '1986'],
    bath: 'BATH NIGHT', // Nanny's sign on the tub that came through the ceiling
    wc: 'ENGAGED', // the toilet door. It is not.
    beds: { spare: 'NEW', none: '' }, // name cards on the little beds; the spare one is always made up
    chart: ['HANDS', 'TEETH', 'SHOES', 'EYES SHUT'], // inspection. The last column has never had a star
    ledger: 'COUNT THEM\nONE\nTWO\nTHREE\nFOUR\nONE MORE', slip: 'TRAY FOR\nTHE MISTRESS\nHER OWN ROOM\nHONEY FOR\nTHE THROAT', diary: 'SEVEN PAST.\nPIP IS IN HER\nOWN BED AT\nLAST. I WILL\nNOT BLINK.', night: 'ELEVEN. ASLEEP\nTWELVE. ASLEEP\nONE. ASLEEP\nTWO. ASLEEP\nSIX PAST THREE',
    blocksFirst: 'ABC', blocksAfter: 'I SEE YOU', bigBlocks: ['STILL', '8'],
    // Pip's chalk wall. Four chalks: blue, red, green, white. No yellow.
    chalk: { title: 'MY HOUSE. BY PIP', papa: 'PAPA', mama: 'MAMA', nanny: 'NANNY', me: 'ME', sunBlue: 'SUN (BLUE ONE)', sunRed: 'SUN (TOO HOT)', sunGreen: 'SUN. SORRY', sunWhite: 'SUN (COLD)', wren: 'WREN. COAT IS YELLOW. PRETEND', shut: 'SHE CAN BLINK NOW', stone: 'MY STONE. NOT DONE', dance: 'EVERYBODY BUT ME', sing: 'SHE GOT IT BACK', thanks: 'YELLOW!' },
    fort: 'NO GROWN UPS', toybox: 'PIP', calendar: 'DECEMBER', pets: ['WILLOW', 'ROADIE'], medicine: ['SLEEP', 'WAKE', 'MORE'], photo: 'A.V.',
    den: { rules: 'CLUBHOUSE RULES\n1. NO TALL LADIES\n2. KNOCK RIGHT\n3. BRING SNACKS\n4. NO CRYING\n   (ONLY AT NIGHT)', tally: 'TIMES I CHECKED MY WATCH', tallySmall: 'IT IS PROBABLY JUST BROKEN',
      map: { title: 'THE HOUSE. BY GERALD. TOP SECRET', soup: 'SOUP', cook: 'POT HEAD GUY. NICE?', lady: 'TALL LADY WALKS HERE. DO NOT', doll: 'DOLL LADY. SO MANY EYES', me: 'ME', ball: 'GHOST DISCO', tick: 'TICKING. WEIRD', cold: 'COLD', out: 'DOOR (STUCK)', maze: 'HA HA NO' },
      height: ['86', '87', '88', '89', '90', '91', '92', '93', '94', '95'], heightNote: 'ANY DAY NOW',
      posters: [['THE WALL', 'KNOCKERS', 'LIVE. IN HERE. TONIGHT'], ['KARATE', 'LIBRARIAN 3', 'THIS TIME ITS OVERDUE'], ['GHOST', 'DEFENSE LEAGUE', 'MEMBERS: ME']],
      comics: ['CAPTAIN GRAVY', 'ROBOT DAD', 'SLIME COP'], bowls: 'SOUP. DAY 1', bowlsAsk: 'WHO WASHES THESE', pack: 'GERALD', watch: '3:07' },
  },
  grand: {
    riddle_head: 'THE RIDDLE', riddle_a: 'Who winds goes first. Who sings stands right after him.', riddle_b: 'Who sleeps stands last. Who watches stands just before her.',
    guest_in: 'IN', guest_out: 'OUT', coat_sign: 'COATS',
    back_name: 'PIP, 8', no_peeking: ['NO', 'PEEKING'], dear_pip: 'Dear Pip,', letter: ['Dear Pip,', 'Tonight I got as far as', 'your door again.', 'I could not say it.', 'I will try tomorrow.'], poster_a: 'THE OPERA HOUSE', poster_b: 'MADAME', poster_c: 'FAREWELL NIGHT', mirror: 'GO HOME',
    here: ['HERE', 'STILL HERE', 'HERE TOO', 'OUTSIDE', 'NOT YET'], sleep_shelf: 'SLEEPING SICKNESS', slots: ['I', 'II', 'III', 'IV'], cards: ['A - ALAS', 'B - BEDTIME', 'D - DAWN, see NEVER', 'N - NEVER'], gerald: 'behind the wall. do NOT tell the cook. G.',
    nine: 'PIP, 9', // the biggest frame in the house, ordered in 1926. The painter is still waiting for the face
    plates: ['Breakfast, eight sharp.', 'Lessons at noon.', 'Tea at four.', 'Bed by seven.'], birthday: 'Pip, 8.', years: [1926, 1931, 1938, 1945, 1953, 1964, 1977, 1989, 2004, 2019], today: 'TONIGHT',
    banner: 'MANY HAPPY RETURNS', names: ['Mr. Ashby', 'Miss Lark', 'The Vicar', 'Dr. Finch', 'Miss Pip'], check: 'NO GUEST LEAVES WITHOUT A PROPER GOODNIGHT',
  },
  works: { // Workshop and Clock Tower
    now: '3:07', next: '3:08', gauge: ['STEADY'], weight: 'one more minute', lift: ['UP', 'HOUSE', 'DOWN'],
    tubes: ['FOYER', 'PARLOR', 'DINING', 'KITCHEN', 'CELLAR', 'NURSERY', 'PIP', 'LIBRARY', 'GALLERY', 'BALLROOM', 'ODETTE', 'GLASS'], tubeNote: 'Do keep warm.',
    jars: ['Pip', 'Edith 1931', 'Tom 1938', 'Wilf 1944', 'Rosa 1952', 'Alan 1959', 'June 1967', 'Dev 1974', 'Gerald 1986', 'Mina 1998', 'Cal 2009', 'Wren'], jarNote: 'Awake',
    cylinders: ['HUMMING', 'SCALES', 'LAUGHING', 'FIRST WORDS', 'SNEEZE', 'TEA, 4 PM', 'ODETTE'], shoes: 'For Pip, size eight. So you need never be tired.', plan: ['HOLD THE HAND', 'one more minute', '3:07'], film: 'FOR PIP', film_count: 'COUNT TO A\nHUNDRED', calendar: 'TOMORROW',
  },
  // What the books on the reading table spell each time the house shifts. Same nine books every time, until three more turn up.
  door: { lintel: 'NO GUEST LEAVES', small: 'without a proper goodnight' }, // cut over the front door: Mr. Latch's promise
  again: { photo: 'last night' }, // the photograph in the foyer, from the second night on
  unseen: { shelf: ['DO NIGHT GO', 'GOOD THING', 'GOOD NIGHT', 'GOOD NIGHT PIP'] },
  grounds: {
    tree: 'O.V.', party: ['PARTY', 'THIS WAY', 'STILL'], mailbox: 'VANE', invite: 'TO OUR GUESTS\nTONIGHT', sledge: 'PIP', statue: ['BACK SOON'], gate_note: 'STILL HERE,\nGER.\nLOVE, D.',
    grave_pip: ['PHILIPPA', 'VANE', '1918 TO'], sundial: 'I ONLY COUNT THE SUNNY HOURS', donna_plate: 'GER 86',
    labels: ['PALM', 'FERN', 'SULKS', 'BITES', 'PIP HERS', 'DO NOT'], bag: 'DR. M.',
  },
  items: {
    cards: { alistair: 'Father', odette: 'Mother', pip: 'Pip', nettle: 'Nanny', guest: 'GUEST' },
    books: { escapements: 'ON\nESCAPE-\nMENTS', songs: 'SONGS\nfor a small\nhour', nurse: 'THE\nWATCHFUL\nNURSE', mornings: 'my\nBook of\nMORNiNGS', 1: "SO\nYOU'RE\nDEAD:\nwhat now?", 2: '1,001\nSOUPS\nfor ONE' },
    by: { escapements: 'A. Vane', songs: 'O. Vane', nurse: 'N. Nettle', mornings: 'by PiP', 1: 'a guide', 2: 'Vol. 9' },
    flyer: ["TONY'S", 'PIZZA', "30 minutes or it's free", '8-4-3'], diary: ['Seven past. Pip is in her own bed at last.', 'I sit in the nursery doorway and I will not blink.'],
    slip: 'Tray for the Mistress, her own room. Honey for the throat.', watch: 'Stopped 3:07.\nBehind the face.', photo: 'A.V. at his bench',
    notebook: ['She only opens for the moon.', 'Red looks at gold. Gold looks at blue. Blue looks at her.'], wallnote: 'Papa stopped the clocks. I remember when things were. P.',
    morning: 'MORNING', tin: ['ROADIE', 'biscuits'], honey: 'HONEY', dance: ['DANCES', 'Pip'], phone: 'VANE 8', willow: 'WILLOW', roadie: 'ROADIE', beware: ['BEWARE', 'of the', 'DOG'], tonight: ['Tonight', 'DANCING', 'until morning'], coat: 'I AM A\nCOAT STAND', tray: "Not hungry, Cook.\nIt isn't your\ncooking. P.", list: ['GUESTS', 'Miss Pip'], doctor: 'Home safe.',
  },
};
