// type -> [width, height, depth, tags]. Width runs across the front. Tags: low (can be vaulted), see (seen over or through), ghost (no collision), hide (a player fits inside).
export const SIZES = {
  // built-in fittings that the shell draws, listed here so they block people
  _hearth: [2.2, 2.4, 0.75], _range: [2.6, 2.4, 0.8], _candelabra: [0.42, 1.5, 0.42, 'see'], _post: [0.4, 4.6, 0.4], _block: [1, 1, 1],
  // seating
  sofa: [2.2, 0.95, 0.9, 'low see'], wingchair: [0.85, 1.2, 0.85, 'see'], diningchair: [0.52, 1.1, 0.52, 'see'], hallchair: [0.5, 1.15, 0.5, 'see'], bench: [1.6, 0.5, 0.45, 'low see'],
  redscreen: [2.6, 2.7, 0.7], stool: [0.42, 0.55, 0.42, 'low see'], chaise: [1.9, 0.9, 0.8, 'low see'], rocker: [0.7, 1.15, 0.9, 'see'], ballchair: [0.48, 0.95, 0.48, 'low see'], toppledchair: [1.1, 0.5, 0.6, 'low see'], gildedbench: [1.7, 0.5, 0.5, 'low see'],
  // tables and small stands
  dintable: [1.9, 0.78, 4.6, 'low see'], console: [1.2, 0.82, 0.42, 'low see'], sidetable: [0.5, 0.68, 0.5, 'low see'], teatable: [0.9, 0.55, 0.9, 'low see'], desk: [1.3, 0.8, 0.62, 'low see'],
  stand: [0.5, 0.95, 0.5, 'see'], lectern: [0.6, 1.2, 0.5, 'see'], readtable: [2.2, 0.8, 1.0, 'low see'], island: [2.4, 0.95, 1.1, 'low see'], souptable: [1.0, 0.62, 1.0, 'low see'], caketable: [1.9, 0.85, 1.0, 'low see'],
  workbench: [2.6, 0.95, 0.8, 'low see'], pottingbench: [2.0, 0.95, 0.7, 'low see'], vanity: [1.3, 1.7, 0.5, 'see'],
  // storage
  wardrobe: [1.3, 2.2, 0.72, 'hide'], cupboard: [1.4, 2.1, 0.7, 'hide'], dresser: [2.0, 2.2, 0.55], sideboard: [2.0, 1.0, 0.55, 'see'], chinacab: [1.3, 2.1, 0.45], cabinet: [1.1, 1.25, 0.45, 'see'],
  toyshelf: [1.6, 1.4, 0.4, 'see'], chest: [1.2, 0.6, 0.65, 'low see'], trunk: [1.1, 0.65, 0.6, 'low see'], stack: [3.0, 2.4, 0.62], catalogue: [1.2, 1.25, 0.45, 'see'], jars: [1.8, 2.1, 0.4], preserves: [1.6, 1.9, 0.4], cylrack: [1.3, 1.6, 0.4],
  pantry: [1.4, 2.1, 0.7, 'hide'], sink: [1.6, 1.0, 0.7, 'hide see'], butcher: [1.4, 0.92, 0.55, 'low see'], buckets: [0.6, 0.35, 0.4, 'low see'],
  winerack: [11.5, 2.1, 0.6], tun: [2.6, 2.75, 1.5], brickarch: [1.7, 2.35, 0.16, 'ghost'], toprack: [11.5, 1.2, 0.6, 'ghost'], smashed: [2.4, 0.02, 1.6, 'ghost'], crate: [1.2, 0.8, 1.0, 'low see'], barrel: [0.75, 1.0, 0.75, 'see'], hidebarrel: [1.1, 1.5, 1.1, 'hide'], sacks: [0.9, 0.7, 0.8, 'low see'], luggage: [1.2, 0.75, 0.6, 'low see'],
  // beds and nursery
  bed: [1.3, 1.1, 2.1, 'hide see'], canopybed: [2.0, 2.6, 2.3, 'see'], crib: [1.4, 1.9, 0.8, 'see'], dollhouse: [1.8, 2.0, 1.1], rockinghorse: [0.5, 1.0, 1.1, 'see'], littlebed: [0.8, 0.28, 1.4, 'low see'], musicbox: [1.0, 1.0, 0.5, 'see'], eyejar: [0.46, 0.7, 0.42, 'see'], fort: [2.6, 1.9, 2.4, 'see'], pram: [0.65, 1.0, 1.0, 'see'], windtoy: [0.55, 1.1, 0.55, 'see'], wigform: [0.5, 1.5, 0.45, 'see'],
  guestcot: [0.86, 0.32, 1.75, 'low see'], doctorbed: [1.42, 1.0, 2.1, 'see'], bedveil: [4.6, 3.6, 0.9, 'ghost'], guestchalk: [0.8, 0.42, 0.02, 'ghost'], washstand: [0.72, 0.8, 0.42, 'low see'],
  // set pieces
  piano: [1.5, 1.05, 2.0, 'see'], gramophone: [0.6, 1.3, 0.6, 'see'], screen: [1.6, 1.8, 0.35, 'hide'], armour: [0.75, 2.0, 0.6], palm: [0.6, 2.0, 0.6, 'see'], umbrellas: [0.4, 0.8, 0.4, 'see'], coatcloset: [1.4, 2.3, 0.85, 'hide'],
  trimirror: [2.3, 2.4, 0.5], dressform: [0.6, 1.8, 0.6, 'see'], sheeted: [0.85, 1.75, 0.85], globe: [1.75, 2.35, 1.75], bust: [0.45, 1.75, 0.45, 'see'], ropes: [2.2, 0.95, 0.12, 'see'], bandstand: [3.8, 0.3, 3.6, 'see'], fallenlight: [4.8, 3.9, 4.8, 'see'],
  closet: [1.1, 2.4, 0.85], coldroom: [1.6, 2.6, 0.12, 'ghost'], furnace: [1.9, 2.7, 1.1], coalheap: [1.6, 0.8, 1.2, 'low see'], fusebox: [1.0, 1.7, 0.3, 'see'], valve: [0.9, 1.7, 0.45, 'see'], heightpost: [0.3, 3.4, 0.3], bootrack: [1.2, 0.8, 0.28, 'see'],
  projector: [0.7, 1.5, 1.0, 'see'], filmscreen: [4.16, 4.0, 1.5], tubehub: [1.7, 2.4, 0.55], clockworks: [2.6, 3.4, 1.2], geartrain: [13.4, 4.6, 0.9, 'ghost'], heartclock: [2.4, 4.55, 1.9, 'see'], marionette: [0.8, 1.6, 0.5, 'ghost'], puppetrail: [3, 0.1, 0.1, 'ghost'], floordial: [5, 0.01, 5, 'ghost'], coatcheck: [1.6, 2.1, 0.8, 'hide'], liftcage: [2.1, 3.0, 2.0],

  // foyer, parlor, dining
  lastnight: [0.8, 0.66, 0.06, 'ghost'], wasdoor: [1.4, 2.8, 0.05, 'ghost'], coathooks: [1.9, 1.3, 0.24, 'ghost'], stairdoor: [0.84, 1.42, 0.09, 'ghost'],  grandclock: [3.66, 9.2, 0.66], phonotable: [0.62, 0.8, 0.46, 'low see'], phonetable: [0.5, 0.78, 0.4, 'low see'], mantelclock: [0.5, 0.56, 0.26, 'ghost'], coalbox: [0.6, 0.3, 0.42, 'low see'], corbel: [0.5, 0.5, 0.42, 'ghost'], giantduck: [2.0, 2.3, 2.3, 'ghost'], familyportrait: [1.72, 1.25, 0.08, 'ghost'],
  // the grand wing: east hall, Odette, library, gallery, ballroom
  turnedpic: [0.6, 0.8, 0.07, 'ghost'], footprints: [1, 0.01, 1, 'ghost'], frozencurtain: [2.9, 3.3, 1.2, 'ghost'], bouquets: [0.8, 0.7, 0.6, 'ghost'], honeytray: [0.44, 0.2, 0.36, 'ghost'], showbill: [0.7, 1.05, 0.03, 'ghost'], letterheap: [1.0, 0.35, 0.7, 'ghost'], pearlrug: [6.6, 0.02, 8.0, 'ghost'],
  ladder: [0.6, 3.0, 0.8, 'see'], bookwalk: [4, 2.1, 0.9, 'ghost'], bookledge: [0.56, 0.06, 0.3, 'ghost'], bookpile: [0.45, 0.45, 0.4, 'low see'], riddleshelf: [1.5, 3.7, 0.26, 'ghost'], blankwall: [1.0, 2.3, 0.1, 'ghost'], coatstand: [0.6, 1.85, 0.6, 'see'],
  birthday: [0.6, 0.8, 0.06, 'ghost'], kidnote: [0.6, 0.55, 0.05, 'ghost'], coatrail: [1.6, 1.95, 0.5, 'see'], lastdoor: [1.7, 2.95, 0.16, 'ghost'], coathand: [0.3, 1.9, 0.26, 'see'], partyfloor: [5, 0.01, 5, 'ghost'], garland: [3.6, 1.6, 0.3, 'ghost'],
  nightlight: [0.36, 0.95, 0.36, 'see'], belltower: [1.75, 3.6, 0.7, 'see'], lens: [0.6, 2.0, 0.6, 'see'], regulator: [0.9, 2.1, 0.8, 'see'], weights: [0.9, 5.0, 0.9], settinghand: [4.2, 1.5, 0.5, 'see'], towerlife: [1, 1, 1, 'ghost'], greatworks: [6, 4.4, 0.02, 'ghost'],
  // garden
  flowerbed: [2.2, 0.6, 2.2, 'low see'], pane: [0.9, 2.1, 0.5, 'see'], planter: [2.4, 0.75, 0.8, 'low see'], bigpot: [0.7, 1.4, 0.7, 'see'], potcupboard: [1.3, 2.1, 0.7, 'hide'], fernwall: [1.6, 2.4, 0.6], basinpool: [1.6, 0.6, 1.6, 'low see'],
  sundial: [0.8, 1.05, 0.8, 'see'], grave: [0.7, 0.9, 0.25, 'see'], pathlantern: [0.4, 2.4, 0.4, 'see'], statue: [0.8, 2.3, 0.8], hollowhedge: [1.3, 2.2, 0.9, 'hide'], gardenbench: [1.5, 0.85, 0.55, 'low see'],
  // the den (1986)
  nest: [2.5, 0.45, 2.0, 'low see'], milkcrate: [0.42, 0.36, 0.42, 'low see'], bowlstack: [1.2, 1.0, 0.5, 'see'], bike: [1.6, 1.0, 0.4, 'see'], dumbwaiter: [1.1, 1.9, 0.3, 'ghost'], comics: [1.2, 0.2, 0.9, 'ghost'], tallywall: [3.2, 1.8, 0.03, 'ghost'], drawnmap: [1.5, 1.1, 0.03, 'ghost'], stringlights: [7, 0.4, 9, 'ghost'], backpack: [0.4, 0.5, 0.3, 'ghost'], poster: [0.62, 0.82, 0.02, 'ghost'], keepout: [0.6, 0.7, 0.02, 'ghost'],
  // childhood rooms, small things and marks
  groove: [0.9, 0.01, 2.0, 'ghost'], teaparty: [1.4, 0.5, 1.3, 'ghost'], chart: [1.1, 0.85, 0.03, 'ghost'], crack: [0.6, 0.9, 0.02, 'ghost'], floorblocks: [1.2, 0.2, 0.6, 'ghost'], skyladder: [0.4, 1.55, 0.3, 'ghost'], bigblocks: [1.8, 0.7, 0.36, 'low see'], bracket: [0.5, 0.3, 0.2, 'ghost'], paleframe: [0.55, 0.7, 0.01, 'ghost'], calendar: [0.4, 0.55, 0.02, 'ghost'], starsong: [1.2, 0.02, 7.0, 'ghost'], boats: [2.4, 0.2, 1.4, 'ghost'], chalkbox: [0.5, 0.1, 0.4, 'ghost'], petbeds: [1.0, 0.35, 0.7, 'ghost'], growth: [0.55, 1.7, 0.02, 'ghost'],
  // yard
  log: [5.6, 0.75, 0.8, 'low see'], partysign: [2.1, 1.7, 0.3, 'see'], fountain: [3.2, 2.4, 3.2, 'see'], sledge: [0.6, 0.35, 1.2, 'low see'], mailbox: [0.4, 1.3, 0.4, 'see'], mz_pair: [1.7, 2.8, 0.7, 'see'], topiary: [1.0, 2.0, 1.0],
  loose: [0.3, 0.3, 0.3, 'ghost'], // small or story things in the grounds, each drawn by its id
  // small stands, papers and pet things (props/items.js)
  silklamp: [0.42, 1.95, 0.42, 'see'], floorlamp: [0.38, 1.62, 0.38, 'see'], metronome: [0.4, 0.86, 0.4, 'low see'], footstool: [0.44, 0.3, 0.34, 'low see'], wigstand: [0.3, 1.1, 0.3, 'see'], eyestand: [0.32, 0.66, 0.32, 'low see'],
  chalkdesk: [0.62, 0.76, 0.48, 'low see'], cakestand: [0.4, 0.88, 0.4, 'low see'], glovestand: [0.36, 0.88, 0.36, 'low see'], dancestand: [0.5, 1.3, 0.36, 'see'], giltchair: [0.56, 1.15, 0.54, 'see'],
  flyer: [0.26, 0.36, 0.02, 'ghost'], ball: [0.26, 0.26, 0.26, 'ghost'], roadiebed: [0.42, 0.4, 0.36, 'ghost'], catcushion: [0.5, 0.18, 0.5, 'ghost'], catshelf: [1.15, 0.5, 0.26, 'ghost'], tinshelf: [0.52, 1.5, 0.32, 'ghost'],
  traystand: [0.5, 0.9, 0.36, 'ghost'], diary: [0.34, 0.05, 0.24, 'ghost'], slip: [0.2, 0.02, 0.14, 'ghost'], watch: [0.18, 0.16, 0.2, 'ghost'], photo: [0.24, 0.22, 0.1, 'ghost'], notebook: [0.32, 0.05, 0.22, 'ghost'], wallnote: [0.24, 0.32, 0.02, 'ghost'],
  // things on walls or ceilings, or too small to block anyone
  portrait: [0.9, 1.2, 0.06, 'ghost'], kidportrait: [0.55, 0.7, 0.06, 'ghost'], wallclock: [0.7, 1.1, 0.12, 'ghost'], chalkboard: [1.3, 0.9, 0.05, 'ghost'], bellboard: [1.8, 0.7, 0.12, 'ghost'], certificate: [0.4, 0.5, 0.03, 'ghost'], hatch: [1.1, 0.9, 0.15, 'ghost'],
  tally: [1.25, 1.02, 0.02, 'ghost'], tinytable: [0.5, 0.5, 0.6, 'ghost'], hamrail: [2.0, 0.7, 0.4, 'ghost'], jarshelf: [1.6, 0.85, 0.24, 'ghost'], saucer: [0.44, 0.2, 0.26, 'ghost'], nook: [0.4, 0.2, 0.3, 'ghost'], handprint: [0.17, 0.22, 0.02, 'ghost'], scratches: [0.72, 0.85, 0.02, 'ghost'],
  steampipe: [4.6, 3.3, 0.4, 'ghost'], mist: [13, 0.5, 15, 'ghost'], rat: [0.2, 0.15, 0.3, 'ghost'], drain: [0.7, 0.02, 0.7, 'ghost'],
  tubes: [0.5, 1.3, 0.2, 'ghost'], rug: [2, 0.02, 1.4, 'ghost'], stain: [1.0, 0.01, 4.0, 'ghost'], clutter: [1, 0.3, 1, 'ghost'], chalkwall: [2.4, 1.35, 0.03, 'ghost'], bowl: [0.35, 0.12, 0.35, 'ghost'], servantbell: [0.35, 0.45, 0.25, 'ghost'], cobweb: [1, 1, 1, 'ghost'], laundry: [2.2, 1.2, 0.1, 'ghost'], mousehole: [0.25, 0.3, 0.05, 'ghost'], balloons: [1, 2, 1, 'ghost'], hangpots: [2.8, 1.0, 1.0, 'ghost'], birdcage: [0.5, 0.9, 0.5, 'ghost'], letters: [0.6, 0.05, 0.4, 'ghost'],
  // the two back stairs: all on walls, overhead or drawn, nothing to bump into
  flightwall: [4, 1.3, 0.06, 'ghost'], stairtie: [2.2, 0.2, 0.2, 'ghost'], coatrow: [2.6, 2.6, 0.22, 'ghost'], heightchart: [0.6, 1.75, 0.06, 'ghost'], lowportrait: [0.9, 2.5, 0.3, 'ghost'], stairjars: [1.5, 1.7, 0.2, 'ghost'],
  bibrow: [2.2, 1.9, 0.16, 'ghost'], ratnook: [0.5, 0.36, 0.2, 'ghost'], dampcook: [2.3, 3.2, 0.06, 'ghost'], roomboard: [2.1, 0.5, 0.05, 'ghost'], countwall: [3.3, 3.9, 0.05, 'ghost'], chinafaces: [2.1, 0.42, 0.2, 'ghost'], stepsign: [0.62, 0.24, 0.05, 'ghost'], slate: [0.56, 0.6, 0.06, 'ghost'], notice: [0.92, 0.74, 0.06, 'ghost'], coldspill: [0.2, 0.2, 0.2, 'ghost'], landingtable: [0.5, 0.95, 0.66, 'ghost'],
  // one big shape for each hall and stair
  stairpaper: [4, 2.2, 0.05, 'ghost'], bellrow: [8, 0.6, 0.3, 'ghost'], sagpipes: [8, 0.6, 0.4, 'ghost'], countdown: [7, 1.2, 0.04, 'ghost'], falltub: [1.7, 1.2, 1.0, 'ghost'], rubble: [0.7, 0.3, 1.6, 'ghost'],
  crowd: [3.62, 3.3, 2.5], sheetarch: [3.68, 4.3, 0.6, 'ghost'], slungsheet: [3.7, 1.2, 3.0, 'ghost'], pipnine: [3.4, 3.7, 0.14, 'ghost'],
};
