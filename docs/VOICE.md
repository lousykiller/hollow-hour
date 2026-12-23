# Real-voice mode: the moments that use it

Rama said yes on 2026-12-23: off until a player turns it on. The phone measures loudness only, on the phone. Nothing is recorded or sent.
The lead thread owns the switch and the microphone. This page is the plan for what the game does with it. Nothing here is built yet.

## Rules
1. The phone turns loudness into one number, the same `noise` the player already sends (metres, 0 to 14). The sim never knows there is a microphone.
2. Being loud can only do what walking loudly already does. Being quiet gives no bonus, so a mixed party is fair.
3. Cap it at 8 m. A shout is a jog, never a sprint.
4. Ignore the microphone for 3 seconds after a scare. Screaming at a jump scare is the point of the game, not a mistake.
5. Ignore it in chases, cutscenes, the menus and while asleep. Kids will be shouting directions.
6. Learn the room for a second or two first, so a television is not a footstep. Leave the game's own sound out, or a phone on speaker gives itself away.

## Moments
| Moment | Voice on | Voice off |
|---|---|---|
| Suet listens while you pretend to eat (`bowl`) | A laugh counts as a missed spoon. Everybody at the table is trying to make you laugh. | The spoon beat alone, as now |
| Hiding with your breath held (`p.quiet`) | A sound above a whisper ends the breath early, with the gasp you already have | Seven seconds, as now |
| The duck underfoot (`duck`) | It squeaks, then for 4 seconds the house listens for giggling. One giggle and Suet turns his head | The squeak alone, as now |
| The heart jars (`jars`) | A real scream does what the SCREAM emote does | The emote |
| Alone with a candle (`windows`) | Say anything and the candle leans toward you. Nothing else happens | The candle only |

## What the code needs
- `players.js` only turns `p.noise` into sound for players who are up. Hiding needs one more line: loud while `p.quiet` ends the breath.
- `bowl.step`: `p.noise` above 4 while seated sets `good` to 0.
- `duck`: remember who stepped on it and when, then listen to everyone within 8 m.
