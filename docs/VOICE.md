# Real-voice mode: the moments that use it

Rama said yes on 2026-12-23: off until a player turns it on. The phone measures loudness only, on the phone. Nothing is recorded or sent.
The lead thread owns the switch and the microphone. `src/audio/mic.js` measures. `src/audio/voice.js` decides what the house hears, and has all the numbers. The moments themselves live with their features.

## Rules
1. The phone turns loudness into one number, the same `noise` the player already sends (metres, 0 to 14). The sim never knows there is a microphone.
2. Being loud can only make noise, as feet do. Being quiet can only do what the BREATH button already does. So a mixed party is fair.
3. Cap it at 8 m. A shout is a jog, never a sprint.
4. Ignore the microphone for 3 seconds after a scare. Screaming at a jump scare is the point of the game, not a mistake.
5. Ignore it in cutscenes, the menus, while asleep, and for anybody running in a chase. Kids will be shouting directions. The one exception is a player who is hidden: their phone keeps listening, chase or not.
6. Learn the room for a second or two first, so a television is not a footstep. Leave the game's own sound out, or a phone on speaker gives itself away.

## Moments
| Moment | Voice on | Voice off |
|---|---|---|
| Suet listens while you pretend to eat (`bowl`) | A laugh counts as a missed spoon. Everybody at the table is trying to make you laugh. | The spoon beat alone, as now |
| **Hidden, with the hunter at the door. The best one.** She stops and listens: 3.4 seconds, or 1.4 if she knows the place | You really hold your breath. A sound above a whisper is a gasp, and she heard it | The BREATH button, as now |
| Hidden, nobody near | A sound above a whisper ends the breath early, with the gasp you already have | Seven seconds, as now |
| The duck underfoot (`duck`) | It squeaks, then for 4 seconds the house listens for giggling. One giggle and Suet turns his head | The squeak alone, as now |
| The heart jars (`jars`) | A real scream does what the SCREAM emote does | The emote |
| Alone with a candle (`windows`) | Say anything and the candle leans toward you. Nothing else happens | The candle only |

## How it fits together
- `voice.js` runs on the phone and applies rules 2 to 5. It gives `game.js` one noise in metres, and at most two messages the player could have sent with a thumb: BREATH and the SCREAM emote.
- **Held breath.** When the Hush or Suet is within 1.9 m of a hiding place in mode `listen`, silence sends BREATH on. A sound, or them leaving, sends it off. It never starts sooner, because a breath lasts seven seconds and ends in a gasp, and it lets go just before that gasp. The real button always wins.
- **Found.** Agreed with the monsters thread: while she listens, any entry in `api.noises` with the hidden player's `pid` (after the first half second) means found. Always keep `pid` on that noise. In a place she does not know, `p.quiet` for the whole listen fools her once.
- `aloud(p)` in `features/lib.js`: over 4 m of noise while standing still or creeping can only be a voice. The spoon, the duck and the candle use it.
- Tests: `node tests/features/run.mjs "real voice"` for the rules, `node tests/play/voice.mjs` for the built game with a beeping microphone, a silent one and a refused one.

## Not known yet
Four kids on one sofa. A friend shouting next to a hidden player may count against them. The meter learns the room, but nobody has tried this with real phones.
