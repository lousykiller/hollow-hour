// Every puzzle, secret and gag, in the order they run. Each keeps its state in state.puz[id].
import { items, notes, locks } from './items.js';
import { places, piano, kdoor } from './act1.js';
import { fuses, bells, soup, pipbell } from './act2.js';
import { dollhouse, musicbox, wren } from './act3.js';
import { frontdoor, panes, lamps, watering } from './act4.js';
import { library, gallery, goodnight } from './act5.js';
import { cylinders, film, gift, greatbells, letgo } from './act6.js';
import { willow, roadie, quiet } from './pets.js';
import { gerald } from './gerald.js';
import { phone, ducks, wear, kindness } from './secrets.js';
import { stairs, duck, bigduck, seat, tubes, toilet, armour, dance, squeaky } from './gags.js';
import { awards } from './awards.js';
import { cases, bowl, coat, guestbook } from './cases.js';
import { plan } from './plan.js';
import { gains } from './gains.js';
import { powers } from './powers.js';
import { jars } from './jars.js';
import { scenes } from './scenes.js';
export const FEATURES = [items, notes, locks, places, piano, kdoor, fuses, bells, soup, pipbell, dollhouse, musicbox, wren, frontdoor, panes, lamps, watering, library, gallery, goodnight, cylinders, film, gift, greatbells, letgo,
  willow, roadie, quiet, gerald, phone, ducks, wear, kindness, stairs, duck, bigduck, seat, tubes, toilet, armour, dance, squeaky, awards, cases, bowl, coat, guestbook, scenes, jars, plan, powers, gains];
// The quest's own hooks, as a feature, so the core can deliver hint taps and scene ends to it.
import * as QUEST from '../quest.js';
FEATURES.push({ id: 'quest', hint: (api, pid) => QUEST.hint(api, pid), event: (api, ev) => { if (ev.t === 'sceneEnd') QUEST.sceneEnd(api, ev.k); else if (ev.t === 'hint') QUEST.hint(api, ev.pid); } });
