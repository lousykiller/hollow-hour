# finds the features of a face in a picture. Runs on its own Python (mediapipe). marks.py in.png out.npy x0 y0 size : 478 points in pixels of the whole picture
import mediapipe as mp, numpy as np, sys
from PIL import Image
f,o,x0,y0,n=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]); a=Image.open(f).convert('RGB'); n=n or a.size[0]; a=a.crop((x0,y0,x0+n,y0+n)).resize((1040,1040))
r=mp.solutions.face_mesh.FaceMesh(static_image_mode=True,refine_landmarks=True,min_detection_confidence=.15).process(np.asarray(a)); q=np.array([(p.x*n+x0,p.y*n+y0) for p in r.multi_face_landmarks[0].landmark])
if n<600: # painted eyes are a little larger than the finder thinks
    for I in([33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],[362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398]): c=q[I].mean(0); q[I]=c+(q[I]-c)*[1.13,1.17]
np.save(o,q); print('marks',f)
