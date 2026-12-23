# Real-voice mode: the moments that use it

Rama said yes on 2026-12-23: off until a player turns it on. The phone measures loudness only, on the phone. Nothing is recorded or sent.
The lead thread owns the switch and the microphone. This page is the plan for what the game does with it. Nothing here is built yet.

## Rules
1. The phone turns loudness into one number, the same `noise` the player already sends (metres, 0 to 14). The sim never knows there is a microphone.
2. Being loud can only do what walking loudly already does. Being quiet can only do what the BREATH button already does. So a mixed party is fair.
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

## What the code needs
- `players.js` only turns `p.noise` into sound for players who are up. Hiding needs one more rule: while `st === 'hidden'`, `p.noise` above 3 for 0.3 seconds is a gasp. It clears `p.quiet`, plays `gasp`, and calls `api.noise(x, y, z, 7, pid)`, the same as running out of breath today.
- Agreed with the monsters thread, and built on their side in PR 20: while she listens at a hiding place, any entry in `api.noises` with the hidden player's `pid` (after the first half second) means found. Always keep `pid` on that noise.
- The other half, also built there: in a place she does not know, `p.quiet` held for the whole listen, starting within 0.9 seconds of her arriving, fools her. She turns away for 6 seconds and you can slip out. So a silent microphone has to count as holding your breath, or somebody really doing it would be found for not pressing a button.
- To do that, the phone sends the same `breath` message the button sends: on when she stops at the hiding place and the room is silent, off when she leaves or the player makes a sound. Start it only then. Breath lasts seven seconds and ends in a gasp, so starting early would give the player away.
- The phone decides what to ignore, except for scenes and sleep: it knows its own scares, and whether its player is hidden.
- Open question, for a test with real phones: four kids on one sofa. A friend shouting next to a hidden player may count against them. Comparing with the last few seconds of room noise should help, but nobody has tried it.
- `bowl.step`: `p.noise` above 4 while seated sets `good` to 0.
- `duck`: remember who stepped on it and when, then listen to everyone within 8 m.
