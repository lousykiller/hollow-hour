// Every puzzle, secret and gag, in the order they run. Each keeps its state in state.puz[id].
import { deal } from './deal.js';
import { crew } from './crew.js';
import { items, notes, locks } from './items.js';
import { places, piano, kdoor } from './act1.js';
import { fuses, hatch, bells, soup, pipbell } from './act2.js';
import { dollhouse, musicbox, wren } from './act3.js';
import { frontdoor, panes, lamps, watering, grave } from './act4.js';
import { library, gallery, goodnight, wind } from './act5.js';
import { cylinders, film, gift, greatbells, letgo } from './act6.js';
import { pets } from './pets.js';
import { gerald } from './gerald.js';
import { phone, tubes, ducks, kindness, faces, rhymes } from './secrets.js';
import { stairs, duck, bigduck, seat, mama, guestcard, toilet, armour, dance, squeaky } from './gags.js';
import { awards } from './awards.js';
import { cases, bowl, coat, guestbook } from './cases.js';
import { plan, guest } from './plan.js';
import { gains } from './gains.js';
import { powers } from './powers.js';
import { jars } from './jars.js';
import { scenes } from './scenes.js';
import { host } from './host.js';
import { ears } from './ears.js';
import { clocktry } from './clocktry.js';
import { pip } from './pip.js';
export const FEATURES = [deal, crew, items, notes, locks, places, piano, kdoor, fuses, hatch, bells, soup, pipbell, dollhouse, musicbox, wren, frontdoor, panes, lamps, watering, grave, library, gallery, goodnight, wind, cylinders, film, gift, greatbells, letgo,
  pets, gerald, phone, tubes, ducks, kindness, faces, rhymes, stairs, duck, bigduck, seat, mama, guestcard, toilet, armour, dance, squeaky, awards, cases, bowl, coat, guestbook, scenes, jars, plan, guest, powers, gains, host, ears, clocktry, pip];
// The quest's own hooks, as a feature, so the core can deliver hint taps and scene ends to it.
import * as QUEST from '../quest.js';
FEATURES.push({ id: 'quest', hint: (api, pid) => QUEST.hint(api, pid), event: (api, ev) => { if (ev.t === 'sceneEnd') QUEST.sceneEnd(api, ev.k); else if (ev.t === 'hint') QUEST.hint(api, ev.pid); } });
