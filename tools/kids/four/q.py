import sys,pickle,json,numpy as np
from cast import *
d=pickle.load(open(f'/tmp/w/{KID}.pkl','rb')); p=pickle.load(open(f'/tmp/w/{KID}prof.pkl','rb')); hc=d['hc']; C0=[0,float(hc[1]+.012*HS),float(d['Hz']-.095*HS)]
json.dump(dict(q=[float(x) for x in d['LK']['q']],C0=C0,sh=float(p['sh']),mu=float(d['LK']['a'][:,0].mean())),open(f'/tmp/w/{KID}-q.json','w')); print(KID,C0,p['sh'])
