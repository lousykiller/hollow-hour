// Shell of the glasshouse. PLACEHOLDER: a plain room until its builder replaces it.
import { shellRoom, STYLE } from './mansion.js';
export function buildGlasshouse(C, r, mapdata) { shellRoom(C, C.id, r, STYLE.hall, mapdata.DOORS); C.lamp((r.b[0] + r.b[2]) / 2, r.y + 2.4, (r.b[1] + r.b[3]) / 2, [1, 0.7, 0.4], 2, 14, 0); }
