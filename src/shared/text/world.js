// Every word painted into the world: plaques, labels, chalk, notes. Keyed by zone, then by thing. Story canon is docs/STORY.md; do not contradict it.
export const WORLD_TEXT = {
  entry: {},
  below: {},
  childhood: {
    // backs of the hall portraits: every one is a visitor. The boy from 1986 was never caught, so his frame is empty.
    kids: ['1931', '1947', '1958', '1969', '1977', '1994', '1986'],
    wc: 'ENGAGED', // the toilet door. It is not.
    bowlDog: 'BISCUIT',
    beds: { spare: 'NEW', none: '' }, // name cards on the little beds; the spare one is always made up
    chart: ['HANDS', 'TEETH', 'SHOES', 'EYES SHUT'], // inspection. The last column has never had a star
    ledger: 'COUNT THEM\nONE\nTWO\nTHREE\nFOUR\nONE MORE', slip: 'TRAY FOR\nTHE MISTRESS\nHER OWN ROOM\nHONEY FOR\nTHE THROAT', diary: 'SEVEN PAST.\nPIP IS IN HER\nOWN BED AT\nLAST. I WILL\nNOT BLINK.', night: 'ELEVEN. ASLEEP\nTWELVE. ASLEEP\nONE. ASLEEP\nTWO. ASLEEP\nSIX PAST THREE',
    blocksFirst: 'ABC', blocksAfter: 'I SEE YOU',
    // Pip's chalk wall. Four chalks: blue, red, green, white. No yellow.
    chalk: { title: 'MY HOUSE. BY PIP', papa: 'PAPA', mama: 'MAMA', nanny: 'NANNY', me: 'ME', sunBlue: 'SUN (BLUE ONE)', sunRed: 'SUN (TOO HOT)', sunGreen: 'SUN. SORRY', sunWhite: 'SUN (COLD)', wren: 'WREN. COAT IS YELLOW. PRETEND', shut: 'SHE CAN BLINK NOW', stone: 'MY STONE. NOT DONE', dance: 'EVERYBODY BUT ME', sing: 'SHE GOT IT BACK', thanks: 'YELLOW!' },
    fort: 'NO GROWN UPS', toybox: 'PIP', calendar: 'DECEMBER', pets: ['BISCUIT', 'WILLOW', 'ROADIE'], medicine: ['SLEEP', 'WAKE', 'MORE'], photo: 'A.V.',
    den: { rules: 'CLUBHOUSE RULES\n1. NO TALL LADIES\n2. KNOCK RIGHT\n3. BRING SNACKS\n4. NO CRYING\n   (ONLY AT NIGHT)', tally: 'TIMES I CHECKED MY WATCH', tallySmall: 'IT IS PROBABLY JUST BROKEN',
      map: { title: 'THE HOUSE. BY GERALD. TOP SECRET', soup: 'SOUP', cook: 'POT HEAD GUY. NICE?', lady: 'TALL LADY WALKS HERE. DO NOT', doll: 'DOLL LADY. SO MANY EYES', me: 'ME', ball: 'GHOST DISCO', tick: 'TICKING. WEIRD', cold: 'COLD', out: 'DOOR (STUCK)', maze: 'HA HA NO' },
      height: ['86', '87', '88', '89', '90', '91', '92', '93', '94', '95'], heightNote: 'ANY DAY NOW',
      posters: [['THE WALL', 'KNOCKERS', 'LIVE. IN HERE. TONIGHT'], ['KARATE', 'LIBRARIAN 3', 'THIS TIME ITS OVERDUE'], ['GHOST', 'DEFENSE LEAGUE', 'MEMBERS: ME']],
      comics: ['CAPTAIN GRAVY', 'ROBOT DAD', 'SLIME COP'], bowls: 'SOUP. DAY 1', bowlsAsk: 'WHO WASHES THESE', pack: 'GERALD', watch: '3:07' },
  },
  grand: {},
  works: {},
  grounds: {},
};
