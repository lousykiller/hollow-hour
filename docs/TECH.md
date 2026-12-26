# Technical contract

Three.js 0.187 (pinned), plain ES modules, esbuild to one bundle. No other runtime dependency. Geometry and textures are generated in code, with one exception: the four player characters are model files in public/models (about 1 MB each plus small webp textures), built by tools/kids/four from CC0 MakeHuman anatomy, served from models/<hash of the folder>/ so an older version keeps its own, fetched while the menu is up, all four or none. If one does not arrive the friends built in code (src/render/characters/kids) play instead, and nobody's body is ever swapped during play. The Hush wears painted pictures too (`hush-*.webp`, 216 KB, cut by tools/hush from her character pictures and laid on her by src/render/characters/hush_cloth.js, and on her jump scare close-up by src/render/scares/sewn.js); her shape, skeleton and moves are still code, and without the pictures she is drawn in code as before. `?hush=old` shows that version, to compare. Mr Suet is dressed the same way (`suet-*.webp`): tools/paint stands his own body in the pose of the pictures, lays the four views back on it and unrolls them into one sheet, src/render/characters/suet_cloth.js puts it on, and `suet-close.webp` holds copper, sackcloth and leather for his jump scares (`?suet=old` for the earlier look). Sound effects and music are generated in code too; spoken lines and a few recorded effects are small .m4a files in public/vo, made ahead of time by tools/voices, listed in public/vo/index.json, streamed when needed, with the built-in babble as fallback. No key or service is ever called by the game. Fonts self-hosted woff2. Works on iOS Safari 16+ and Android Chrome.

## Layers (imports only go downward)
main -> ui, render, audio, net -> sim -> shared
- `shared/` and `sim/` never import THREE or touch DOM, Date, Math.random. They run in Node.
- ONE simulation runs on the host's phone. Everyone renders the replicated state.
- **All sim state lives in the plain-JSON `state` object.** No closures, timers or class fields holding game state. Host migration = hand `state` to another phone and keep stepping. A test round-trips state through JSON mid-run.

## State (`sim/state.js`)
```
{ v:1, seed, t (seconds), rng (uint32), act, step (story step id), objective:{id,text,x,y,z,room},
  settings:{nightmare},
  players:{ [pid]: {slot,char,name,x,y,z,yaw,pitch,room,anim,torch,batt,noise,sneak,
                    st:'ok'|'asleep'|'hidden'|'held'|'scene', stT, hold:{id,t}|null, emote, stats:{}} },
  satchel:[itemId], doors:{[id]:{open:0|1,locked:0|1|'key'}}, lights:{[roomId]:'off'|'dim'|'on'|'flicker'|'red'|'dawn'},
  puz:{[id]:{...}}, foes:{[id]:{kind,x,y,z,yaw,mode,modeT,tgt,anim,vis}}, npcs:{[id]:{same}}, flags:{}, found:[], cp:nightlightId }
```
Players own their own pose (client-side movement, host sanity-checks speed). Everything else is host-only.

## Intents (client -> host): `{t:'use',id}`, `{t:'hold',id,on}`, `{t:'puz',id,a}`, `{t:'emote',k}`, `{t:'say',k}`, `{t:'hide',id}`. Pose goes separately, 12 per second.
## Prompts: `getPrompts(state,pid) -> [{id,x,y,z,label,hold,icon}]` in sim/, a pure function. UI draws them; the sim validates with the same function.
## Events (host -> all, reliable, `to` optional for personal hauntings)
`{t:'say',who,text,dur}`, `{t:'sfx',k,x,y,z}`, `{t:'scare',k,to,x,y,z}`, `{t:'scene',k,...}`, `{t:'toast',text,icon}`, `{t:'badge',k}`, `{t:'shake',a}`, `{t:'music',k}`, `{t:'puzzle',k,open}`, `{t:'flash'}`.

## Module interfaces
- shared/world.js: `buildWorld(ROOMS,DOORS,...,PROPS) -> {solids, floors, ramps, roomAt(x,y,z), groundAt(x,y,z), moveBody(body,dx,dz,dt,doorsOpen), ray(x0,y0,z0,x1,y1,z1,doorsOpen)->t|1, path(from,to,doorsOpen)->[{x,y,z}]}`
- shared/props.js: `PROPS=[{id?,type,room,x,y,z,ry,s?,col?:[w,h,d]}]`; shared/anchors.js: `ANCHORS={id:{room,x,y,z,ry,type}}` for everything a puzzle, enemy or scene uses.
- sim/index.js: `createSim({seed,world,state?}) -> {state, addPlayer(pid,info), removePlayer(pid), pose(pid,p), intent(pid,i), step(dt), drain()->events[]}`; fixed 20 Hz.
- net/session.js: `createSession({transport,me,onState,onEvent,onRoster}) -> {isHost, sendPose, sendIntent, leave}`; net/transport.js: `{id, peers, send(to|null,bytes,reliable), on(...)}`, implementations `local` (BroadcastChannel), `online` (MQTT signalling, WebRTC data channels, relay when direct fails).
- render/index.js: `createRender(canvas,{quality}) -> {update(view,dt), resize(), camera, playScare(k,opts), stats()}`
- audio/index.js: `createAudio() -> {unlock(), listener(x,y,z,yaw), sfx(k,opts), music(k), ambience(roomId,state), setVolume()}`
- ui/index.js: `createUI(root) -> {input:{mx,mz,yaw,pitch,zoom,jump,sprint,torch}, on(evt,fn), update(view,dt)}`

## Look
Light is baked per vertex at load (static lamps, ray-tested shadow, ambient occlusion), scaled by a live per-room uniform so any room can flicker, go red or fill with dawn at no cost. On top: your flashlight (one shadowed spot), up to 3 friends' flashlights, 2 moving point lights. Room meshes merged by material; only rooms visible through open doors are drawn. Final pass: filmic grade, vignette, grain, light bloom on better phones. Three quality tiers, chosen by measured frame time.

## Netcode
Room code 4 letters. MQTT topics `hh1/<hash of code>/...` on 3 public brokers at once, de-duplicated. WebRTC per pair; if no open channel in 5 s that pair uses the relay. Host = lowest slot alive; silent 4 s = next slot takes over from its last state. Pose 12 Hz unreliable, fast state (players, foes) 12 Hz, slow state on change and every 2 s, events reliable with sequence numbers.
