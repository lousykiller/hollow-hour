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
