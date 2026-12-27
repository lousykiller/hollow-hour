// Safari throws small things away all the time but goes through everything only now and then, and with a 3D picture on the page that can take the whole evening:
// about 500 MB that loading left behind stayed in the page in two of three starts, on a phone that closes a page for that (iPhone, 2026-12-26).
// There is no way to ask for the big round. It comes when what is kept has grown a lot, so for a moment we keep empty buffers. Nobody writes in them, so they cost no real memory.
const APPLE = () => /^Apple/.test(globalThis.navigator?.vendor || ''), PIECE = 64 << 20, MOST = 16;
const later = ms => new Promise(r => setTimeout(r, ms));
export const tidied = { asked: 0, came: 0, pieces: 0 };
let busy = null;
/** Have the big round done if it does not come by itself. Call it where a short hitch does not matter: once the house stands, and behind a chapter card. */
export function tidy({ apple = APPLE(), wait = later, Ref = globalThis.WeakRef, make = n => new ArrayBuffer(n) } = {}) {
  if (!apple || !Ref) return Promise.resolve(false);
  return busy ||= (async () => {
    tidied.asked++; const sign = await old(wait, Ref), keep = []; let came = false; // sign: a thing that only the big round throws away, so we know when to stop
    try { for (let i = 0; i <= MOST; i++) { if (!sign.deref()) { came = true; break; } if (i < MOST) { keep.push(make(PIECE)); tidied.pieces++; } await wait(250); } } catch { /* no room for that: then not */ }
    keep.length = 0; if (came) tidied.came++; return came;
  })().finally(() => { busy = null; });
}
/** something that has been around long enough to count as old, and that nobody holds any more */
async function old(wait, Ref) { let c = { v: [1] }; const r = new Ref(c); await wait(1200); c.v = c = null; await wait(300); return r; }
