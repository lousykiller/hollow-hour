# The four friends, from picture to model

Work folder `/tmp/w`, Blender's own Python (`bpy`) for most steps, a second Python 3.12 with mediapipe, opencv and scipy (mpv) for the picture steps.
`KIDS_OUT` is where the finished files go, `KIDS_PICS` is where the four pictures of each kid are (front, left, right, back).

1. `face.sh kid`: finds the same 468 features in the picture and on the sculpt (`like0.py`, `marks.py`).
2. `mirror.py` once (which feature is the other side's twin), then `facepaint.py kid` (mpv): the face as paint, with hair, glasses and studio light taken out.
3. `run.sh kid parts`: bends the sculpt to the picture (`like.py`) and cuts the parts.
4. `q.py`, `hairhull.py` (mpv), `hairsheet.py`: the outline of the hair and the strands that share the skin sheet.
5. `run.sh kid paint finish`: textures, hair, distance versions, skeleton, files.

Checks: `profcheck.py` (outline from the side), `mouthchk.py` (does the inside of the mouth show through the chin in a laugh).

Lessons: paint what sits on an eyelid for the shut eye, not the open one. Muscles around the mouth must not go through the chin and profile reshaping (`moves` in `like.py`), or a smile crumples the chin.
Judge colours in the game's own light: pale skin and cream cloth wash out under a torch.

## Wren

Same head, other clothes: hood, raincoat, jeans, one red welly, one sneaker, fringe and plaits are measured off her four pictures row by row and painted by looking at them from four sides.
Her pictures (1536 x 1536: front, left, right, back) are in `/mnt/project-files/characters/wren/pics`; put them in `/tmp/w/pics/wren` and set `KIDS_PICS=/tmp/w/pics`. Scripts go in `/tmp/w/k`.

1. `run.sh wren body top`, `face.sh wren`, `mirror.py`, `eyefix.py` (mpv: moves the finder's eyelids out to the ones in the picture), `facepaint.py wren` (mpv), `hairsheet.py wren` with `SSEED=3`.
2. `run.sh wren parts paint`, then `KIDS_OUT=... run.sh wren wren`: `wren.py` stands in for `finish.py` and runs `wrenhair.py`. About 35 seconds; everything about her clothes, jaw and hair is in these two files.

Lessons: the face finder makes a round child's jaw too narrow, so `cheeks()` pushes it out to the outline in the picture. Shaded skin and red hair are the same colour, so the tips of the fringe are read by eye (`TIPS`). What no picture shows gets the broad colour of what is near plus the grain of the cloth, never a stretched edge.
`node tools/kids/turn.mjs out.png '[{"a":0.8,"d":3.4,"anim":"walk","speed":1.6}]'` shows her (or `"who":["wren","ivy"]`) from any side.

Her plaits hang and swing by themselves: three joints each (`pa pb pc` + `L`/`R`, placed by `wrenhair.py`), moved by `src/render/characters/kids/plaits.js` (weight, the coat, the head and the floor; while she is upright they never stand out sideways). Test: `node tests/shared/plaits.mjs`.
