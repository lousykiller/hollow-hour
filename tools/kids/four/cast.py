# The four of them, for the sculptor. Every asset named here is CC0 (public domain) from the MakeHuman community packs.
import sys
KID=sys.argv[-1] if sys.argv[-1] in('milo','sage','dex','ivy','wren') else 'dex'
CAST=dict(
 dex=dict( # sixteen, a strong football player: shoulders like a wardrobe, a jaw, and a neck you can see
  macro=dict(gender=1,age=.235,muscle=.97,weight=.66,height=.72,proportions=.55,race=dict(asian=0,caucasian=1,african=0)),
  face={'chin/chin-width|decr|incr':.3,'chin/chin-prominent|decr|incr':.3,'chin/chin-height|decr|incr':.15,'head/head-oval':.2,'neck/measure-neck-circ|decr|incr':.9,'neck/neck-scale-vert|decr|incr':.5,'nose/nose-scale-vert|decr|incr':-.2,'nose/nose-point|down|up':.3,'nose/nose-width2|decr|incr':.2,'ears/ear-wing|decr|incr':.35,'ears/ear-scale|decr|incr':-.1,'eyebrows/eyebrows-trans|down|up':.1,'mouth/mouth-scale-horiz|decr|incr':.7,'mouth/mouth-angles|down|up':.45,'mouth/mouth-lowerlip-volume|decr|incr':-.3,'eyes/eye-trans|in|out':.35,'eyes/eye-height2|decr|incr':.35,'cheek/cheek-volume|decr|incr':.2,'cheek/cheek-inner|decr|incr':.4,
   'torso/torso-vshape|decr|incr':.9,'torso/measure-shoulder-dist|decr|incr':.8,'torso/torso-muscle-pectoral|decr|incr':.7,'torso/torso-muscle-dorsi|decr|incr':.8,'torso/measure-bust-circ|decr|incr':.35,'torso/measure-waist-circ|decr|incr':-.3,'arms/measure-upperarm-circ|decr|incr':.8,'arms/upperarm-shoulder-muscle|decr|incr':.5,'arms/lowerarm-muscle|decr|incr':.7,'legs/upperleg-muscle|decr|incr':.7,'legs/measure-thigh-circ|decr|incr':.6,'legs/lowerleg-muscle|decr|incr':.4},
  toon=dict(leg=1.2,stance=.012,eye=1.48,soft=.055,head=1.30,hand=1.30,foot=1.22,nose=.88,jaw=1.05,lash=.12,arm=1.15,chest=1.13,out=.030,neck=1.16,lift=.011,trap=.030,iris=1.18,brow=1.35),
  skin='toigo_light_skin_male_freckles',eye='blue',iris=(74,134,178),brow='eyebrow009',shoes='shoes05',legs='male_casualsuit04',tee='elvs_crude_t-shirt_male'),
 milo=dict( # fifteen, all neck and elbows
  macro=dict(gender=1,age=.25,muscle=.42,weight=.36,height=.63,proportions=.68,race=dict(asian=.12,caucasian=.70,african=.18)),
  face={'eyes/eye-scale|decr|incr':.7,'eyes/eye-height2|decr|incr':.5,'ears/ear-wing|decr|incr':.75,'ears/ear-scale|decr|incr':.3,'nose/nose-hump|decr|incr':.45,'nose/nose-scale-vert|decr|incr':.2,'nose/nose-point|down|up':.15,'mouth/mouth-scale-horiz|decr|incr':.55,'mouth/mouth-angles|down|up':.35,'chin/chin-width|decr|incr':-.25,'cheek/cheek-volume|decr|incr':-.2,'neck/neck-scale-vert|decr|incr':.45,'eyebrows/eyebrows-trans|down|up':.35,'eyebrows/eyebrows-angle|down|up':.2,'head/head-oval':.35,'chin/chin-height|decr|incr':.25,'chin/chin-prominent|decr|incr':.15},
  toon=dict(eye=1.52,head=1.33,hand=1.24,foot=1.20,nose=.96,iris=1.16,brow=1.3,lash=.15),iris=(112,72,38.),blush=(1.10,.74,.66),
  skin='toigo_light_skin_male_bronze',eye='brown',brow='eyebrow011',shoes='shoes06',legs='male_casualsuit04',tee='elvs_crude_t-shirt_male'),
 sage=dict( # sixteen, tall and straight
  macro=dict(gender=0,age=.25,muscle=.45,weight=.44,height=.80,proportions=.62,cupsize=.3,firmness=.6,race=dict(asian=.06,caucasian=.16,african=.78)),
  face={'eyes/eye-scale|decr|incr':.55,'eyes/eye-height2|decr|incr':.3,'chin/chin-width|decr|incr':-.1,'cheek/cheek-bones|decr|incr':.45,'cheek/cheek-volume|decr|incr':.15,'nose/nose-scale-horiz|decr|incr':.1,'mouth/mouth-upperlip-volume|decr|incr':.2,'mouth/mouth-lowerlip-volume|decr|incr':.2,'neck/neck-scale-vert|decr|incr':.3,'eyebrows/eyebrows-angle|down|up':-.1,'head/head-oval':.4},
  toon=dict(eye=1.46,head=1.28,hand=1.12,foot=1.10,nose=.88,iris=1.16,brow=1.25,lash=.6),iris=(104,62,34.),blush=(1.16,.80,.70),
  skin='young_african_female',eye='brown',brow='eyebrow006',shoes='toigo_ankle_boots_female',legs='toigo_wool_pants',tee='toigo_basic_tucked_t-shirt'),
 ivy=dict( # fifteen, small, looking out from under it
  macro=dict(gender=0,age=.255,muscle=.40,weight=.41,height=.665,proportions=.66,cupsize=.25,firmness=.6,race=dict(asian=1,caucasian=0,african=0)),
  face={'eyes/eye-scale|decr|incr':.75,'eyes/eye-height2|decr|incr':.85,'cheek/cheek-volume|decr|incr':.1,'chin/chin-width|decr|incr':-.15,'nose/nose-scale-vert|decr|incr':-.15,'nose/nose-point|down|up':.05,'mouth/mouth-scale-horiz|decr|incr':-.15,'mouth/mouth-lowerlip-volume|decr|incr':-.1,'mouth/mouth-upperlip-volume|decr|incr':-.15,'head/head-round':.3,'eyebrows/eyebrows-trans|down|up':.35,'eyebrows/eyebrows-angle|down|up':-.5},
  toon=dict(eye=1.56,head=1.36,hand=1.12,foot=1.12,nose=.84,iris=1.2,brow=1.3,lash=.55),iris=(70,48,36.),blush=(1.08,.70,.68),
  skin='young_asian_female',eye='brown',brow='eyebrow001',shoes='toigo_ankle_boots_female',legs='toigo_wool_pants',tee='toigo_basic_tucked_t-shirt'),
 wren=dict( # thirteen, slim and quick, all cheek and freckles
  macro=dict(gender=0,age=.24,muscle=.42,weight=.40,height=.655,proportions=.66,cupsize=.2,firmness=.6,race=dict(asian=0,caucasian=1,african=0)),
  face={'eyes/eye-scale|decr|incr':.7,'eyes/eye-height2|decr|incr':.6,'cheek/cheek-volume|decr|incr':.2,'chin/chin-width|decr|incr':-.15,'nose/nose-scale-vert|decr|incr':-.2,'nose/nose-point|down|up':.35,'mouth/mouth-scale-horiz|decr|incr':.2,'mouth/mouth-angles|down|up':.25,'neck/neck-scale-vert|decr|incr':.3,'head/head-round':.2,'eyebrows/eyebrows-trans|down|up':.3},
  toon=dict(eye=1.54,head=1.36,hand=1.12,foot=1.14,nose=.86,iris=1.18,brow=1.3,lash=.32),iris=(74,132,82.),blush=(1.14,.76,.68),
  skin='young_caucasian_female',eye='green',brow='eyebrow001',shoes='toigo_ankle_boots_female',legs='toigo_wool_pants',tee='toigo_basic_tucked_t-shirt'))
# The top: open = open at the front, hem = where the body cut ends below the hips, skirt = how much more hangs below that, cuff = extra sleeve, grow = how loose
TOP=dict(dex=dict(open=1,hem=.045,skirt=0,cuff=0,grow=.028,pull=.012,shrink=-.06,ribh=.062,ribw=.058),
 milo=dict(open=0,hem=.075,skirt=.0,cuff=.022,grow=.043,pull=.018,shrink=-.07,ribh=.055,ribw=.055),
 sage=dict(open=1,hem=.05,skirt=.36,cuff=.012,grow=.026,pull=.006,shrink=-.03,ribh=.045,ribw=.05),
 ivy=dict(open=0,hem=.05,skirt=.20,cuff=.058,grow=.056,pull=.022,shrink=-.08,ribh=.05,ribw=.05),
 wren=dict(open=0,hem=.05,skirt=.20,cuff=.0,grow=.040,pull=-.004,shrink=-.02,ribh=.04,ribw=.05))
C=CAST[KID]; K=TOP[KID]; HS=(C.get('toon') or {}).get('head',1) # how much bigger than life the head is
