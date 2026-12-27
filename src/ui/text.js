// Every word the interface itself says. Story lines live in shared/script.js. Plain, friendly, short.
import { ITEMS as NAMES } from '../shared/text/puzzles.js';
export const CHARS = {
  milo: { name: 'Milo', full: 'Milo Reyes', icon: 'steps', perk: 'Finds the way', perkText: 'His flashlight shows footprints that lead on', bio: 'Laughs when he is scared. Laughs a lot.', colour: '#e9ae2f' },
  sage: { name: 'Sage', full: 'Sage Okafor', icon: 'find', perk: 'Reads clues', perkText: 'Clues glint for her, and she adds a pencil note', bio: 'Brought a notebook. Page one says "bad idea".', colour: '#6fb088' },
  dex: { name: 'Dex', full: 'Dex Marlow', icon: 'heave', perk: 'Strong', perkText: 'Lifts and throws heavy things, holds doors longer', bio: 'Not scared. Walking fast on purpose.', colour: '#e0685c' },
  ivy: { name: 'Ivy', full: 'Ivy Chen', icon: 'crawl', perk: 'Fits anywhere', perkText: 'Crawls into gaps where nothing can reach her', bio: 'Totally fine. Just closing her eyes for a second.', colour: '#b592e0' },
};
export const CHAR_IDS = Object.keys(CHARS);
// Names come from this list only, so nobody can type anything nasty.
export const NICKS = ['', 'Brave', 'Sleepy', 'Sneaky', 'Loud', 'Lucky', 'Doomed', 'Captain', 'Tiny', 'Suspicious', 'Screaming', 'Sensible', 'Soggy', 'Haunted', 'Professor', 'Extra'];

export const SPEAKERS = {
  milo: ['Milo', '#f0b93f'], sage: ['Sage', '#86cba0'], dex: ['Dex', '#f0877b'], ivy: ['Ivy', '#c5a6ee'], wren: ['Wren', '#ffdf5a'],
  pip: ['Pip', '#fff0d2'], voice: ['The Voice', '#e2b272'], keeper: ['The Keeper', '#e2b272'], keeperDark: ['The Keeper', '#ff7a5c'],
  nettle: ['Nanny Nettle', '#d9e3ea'], suet: ['Cook Suet', '#e59a63'], latch: ['Mr. Latch', '#a9b9d6'], odette: ['Odette', '#bcd9e6'], hush: ['', '#bcd9e6'],
  thorne: ['Thorne', '#a7bd74'], portrait: ['A portrait', '#cdb98d'], house: ['', '#cdb98d'], onemore: ['', '#cfd8d2'],
};

export const PHRASES = [
  ['here', 'Come here!'], ['wait', 'Wait for me'], ['look', 'Look at this'], ['run', 'RUN!'],
  ['behind', 'Behind you!'], ['quiet', 'Shhh. Quiet.'], ['help', 'Help me!'], ['yes', 'Yes'],
  ['no', 'Nope'], ['thanks', 'Thank you'], ['sorry', 'My bad'], ['goodnight', 'Goodnight'],
];
export const PHRASE = Object.fromEntries(PHRASES);
export const EMOTES = [['wave', 'Wave'], ['dance', 'Dance'], ['scream', 'Scream'], ['point', 'Point'], ['sit', 'Sit'], ['come', 'Come here']];

export const ACTS = [
  ['The Gate', 'You are cordially invited.'], ['Goodnight', 'Do stay in the light.'], ['Supper', 'Every plate must be finished.'], ['Lights Out', 'Nobody blink.'],
  ['Fresh Air', 'Do mind the gardener.'], ['The Last Dance', 'Carriages at never.'], ['The Truth', 'One more minute.'], ['The Tower', 'Mind the last step.'],
];
// Where each act starts, for the chapter list. Places only: the list is a spoiler already.
export const PLACES = ['The van and the front gate', 'The foyer', 'The kitchen and the cellar', 'Upstairs, the west wing', 'The glasshouse and the maze', 'The library and the ballroom', 'Behind the great clock', 'The top of the tower'];
export const ORDINAL = ['Prologue', 'Act One', 'Act Two', 'Act Three', 'Act Four', 'Act Five', 'Act Six', 'Act Seven'];

/** A kept night in one line. act 7 is a spoiler by its name, so it goes by its place. */
export const nightLine = n => `${n.act > 6 ? PLACES[7] : `${ORDINAL[n.act]}, ${ACTS[n.act][0]}`}. ${n.solo ? 'Alone' : 'With friends'}`;
/** When it was: Tuesday, 10:45 PM, or a date once that would be unclear. */
export const nightWhen = at => { const d = new Date(at), far = Date.now() - at > 6 * 864e5; return `${d.toLocaleDateString('en-US', far ? { month: 'long', day: 'numeric' } : { weekday: 'long' })}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; };

export const TIPS = [
  'The bars by the ear are how loud you are. The ring is how close they are to noticing.',
  'If a friend is down, go back for them. Swipe up each time the ring closes.',
  'When she grabs you, tap. The second time, only a friend can knock her off.',
  'Lost? Follow the warm light. Still lost? Tap the candle.',
  'Your flashlight charges itself while it is off.',
  'Slam doors behind you. Then lean on them. Then regret it together.',
  'Wardrobes are good hiding places. Usually.',
  'If you hear humming, go quiet. If the humming stops, freeze.',
  'Keys and clues are shared, so nobody can walk off with them.',
  'Pinch out to see more. Pinch all the way in to see too much.',
  'Call your friends on speaker. Screaming alone is a waste.',
];
export const WAKE_LINES = ['Who tucked me in?', 'Why are my shoes off?', 'Did I die? I feel like I would know.', 'Nope. Nope. Okay. I am up.', 'Five more minutes.', 'I live in this bed now.'];

// What the connection is doing, in words a tired person understands.
export const NET = {
  connecting: 'Knocking on the door...', slow: 'Nobody has answered yet. Are the four letters right?', host: 'The door is open. Waiting for your friends.', client: 'You are in.', migrating: 'Finding your friends again...',
  direct: 'Strong connection', relay: 'Slower route, still fine', offline: 'No internet', opening: 'Lighting the porch lamp...',
};
export const NOTICES = {
  full: { title: 'The house is full', text: 'Four guests are already inside. Ask them for a new party, or start your own.', acts: [['create', 'Start my own'], ['title', 'Back']] },
  noroom: { title: 'Nobody answered', text: 'We knocked, but there is no party with that code. Check the four letters with your friend.', acts: [['join', 'Try the code again'], ['title', 'Back']] },
  offline: { title: 'No internet', text: 'Your phone is offline. You can still play on your own, or try again when you are back.', acts: [['retry', 'Try again'], ['solo', 'Play solo'], ['title', 'Back']] },
  closed: { title: 'The party has ended', text: 'The door has closed. Thank you for coming. Mind the step.', acts: [['title', 'Back to the start']] },
  lost: { title: 'The picture went dark', text: 'Your phone ran out of room for the graphics. Tap to light it again. You will not lose anything.', acts: [['retry', 'Light it again']] },
  reconnecting: { title: 'Hold on', text: 'Somebody\'s phone dropped out. Give it a few seconds: the game goes on, and you keep your place.', busy: true, late: 15, acts: [['leave', 'Leave the party']] },
  hostchanged: { title: 'Carry on', text: 'Someone left, so another phone is running the house now. Nothing is lost.', busy: true, acts: [] },
};

export const ITEMS = { tuning_key: 'Tuning key', kitchen_key: 'Kitchen key', nursery_key: 'Nursery key', library_key: 'Library key', garden_key: 'Garden key', place_card: 'Place card', sheet_a: 'Torn music, first half', sheet_b: 'Torn music, second half', ws_blank: 'Blank cylinder' };
export function itemName(id) {
  if (NAMES[id]) return NAMES[id].name; if (ITEMS[id]) return ITEMS[id];
  const s = String(id).replace(/[_-]+/g, ' ').replace(/\s*\d+$/, '').trim().slice(0, 28);
  return s ? s[0].toUpperCase() + s.slice(1) : 'Something odd';
}
