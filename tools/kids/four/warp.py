import numpy as np
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def warp(P,A): # A: anchors in the same units as P. Works on points and on points moved by a smile, so faces keep working
    P=np.array(P,float); t=A['t']; u=np.linalg.norm(A['eye'][0]-A['eye'][1])/.0605 # one unit = one metre of an ordinary head
    for F in A.get('fing',[]): # fingers lie beside each other, as they do in a hand nobody is thinking about
        F=np.array(F); D=F[:,1]-F[:,0]; ln=np.linalg.norm(D,axis=1); D/=ln[:,None]; k=np.clip(np.einsum('nfk,fk->nf',P[:,None]-F[None,:,0],D),0,ln*1.1); dist=np.linalg.norm(P[:,None]-F[None,:,0]-k[...,None]*D,axis=2); who=dist.argmin(1); hit=dist.min(1)<.022*u; P1=P.copy()
        for f in(0,2,3):
            m=hit&(who==f); to=D[1]+(D[f]-D[1])*.08; to/=np.linalg.norm(to); ax=np.cross(D[f],to); sn=np.linalg.norm(ax); ax/=sn; w=ss(-.004,.022,((P[m]-F[f,0])@D[f])/u); a=np.arcsin(sn)*w[:,None]; q=P[m]-F[f,0]; P1[m]=F[f,0]+q*np.cos(a)+np.cross(ax,q)*np.sin(a)+ax*(q@ax)[:,None]*(1-np.cos(a))
        P=P1
    if t.get('leg'): # thighs and calves to carry those shoulders, and a wider stance
        P0=P.copy(); H_=np.array(A['hip']); K_=np.array(A['knee']); F_=np.array(A['ank'])
        for h,kn,an in zip(H_,K_,F_):
            sg=np.sign(h[0]); on=(P0[:,0]*sg>0)*(P0[:,2]<h[2]+.10*u)*(np.abs(P0[:,0])<abs(h[0])+.16*u)
            def sg_(a,b): d=b-a; k=np.clip(((P0-a)@d)/(d@d),0,1); c=a+k[:,None]*d; return c,np.linalg.norm(P0-c,axis=1),k
            c1,d1,k1=sg_(h,kn); c2,d2,k2=sg_(kn,an); near=d1<d2; c=np.where(near[:,None],c1,c2); top=1-ss(-.02,.10,(P0[:,2]-h[2])/u); am=np.where(near,1-.25*k1,(.75+.35*np.sin(np.pi*np.clip(k2*1.5,0,1)))*(1-ss(.72,.98,k2)))*top*on
            P=P+(P0-c)*np.array([1,1,0])*((t['leg']-1)*am)[:,None]; P[:,0]+=sg*t.get('stance',0)*u*top*on*ss(0,.05,np.abs(P0[:,0])/u)
    for e in A['eye']:
        d=P-e; r=np.linalg.norm(d*[1,.8,1],axis=1)/u; k=1-ss(.013,t.get('soft',.060),r); sg=np.sign(e[0]); P=e+d*(1+(t['eye']-1)*k)[:,None]+np.array([sg*.0040,-.0045,-.001])*u*k[:,None]
    if t.get('arm'): # bulk: thicker arms and neck, a deeper chest, shoulders further out
        P0=P.copy(); sh,nk,pl=A['sh'],A['neck'],A['pel']; inarm=np.zeros(len(P))
        for s,e,h in zip(sh,A['el'],A['hand']):
            sg=np.sign(s[0]); far=ss(-.02,.05,((P0-s)@((e-s)/np.linalg.norm(e-s)))/u)*(P0[:,0]*sg>0)*(np.abs(P0[:,0])>abs(s[0])*.9)*(np.minimum(np.linalg.norm(P0-s-np.clip((P0-s)@(e-s)/((e-s)@(e-s)),0,1)[:,None]*(e-s),axis=1),np.linalg.norm(P0-e-np.clip((P0-e)@(h-e)/((h-e)@(h-e)),0,2)[:,None]*(h-e),axis=1))<.125*u)
            def seg(a,b): d=b-a; k=np.clip(((P0-a)@d)/(d@d),0,1); c=a+k[:,None]*d; return c,np.linalg.norm(P0-c,axis=1),k
            c1,d1,k1=seg(s,e); c2,d2,k2=seg(e,h); near=d1<d2; c=np.where(near[:,None],c1,c2); am=np.where(near,1,1-.55*k2)*far*(np.minimum(d1,d2)<.16*u)*(1-ss(.92,1.0,np.where(near,0,k2))); P=P+(P0-c)*((t['arm']-1)*am)[:,None]; inarm=np.maximum(inarm,far)
        z=(P0[:,2]-pl[2])/(nk[2]-pl[2]); k=ss(.30,.75,z)*(1-ss(.98,1.12,z))*(1-inarm); mid=np.array([0,nk[1],0]); P=P+(P0-mid)*np.array([.35,1,0])*((t['chest']-1)*k)[:,None]
        P[:,0]+=np.sign(P0[:,0])*t['out']*u*ss(.02,.17,np.abs(P0[:,0])/u)*np.maximum(ss(.35,.85,z)*(1-ss(1.0,1.15,z)),inarm); k=np.exp(-((P0[:,2]-nk[2]-.03*u)/(.055*u))**2)*(np.abs(P0[:,0])<.12*u)*ss(-.075,-.035,(P0[:,1]-A['head'][1])/u); P=P+(P0-nk)*np.array([1,.7,0])*((t['neck']-1)*k)[:,None]
    m=(A['eye'][0]+A['eye'][1])/2; n=m+np.array([0,-.018,-.034])*u; r=np.linalg.norm((P-n)/np.array([1,1.3,1.15]),axis=1)/u; k=1-ss(.012,.034,r); P=P+(P-n)*((t.get('nose',1)-1)*k)[:,None] # a smaller nose
    c=m+np.array([0,0,-.085])*u; k=np.exp(-((P[:,2]-c[2])/(.030*u))**2)*(P[:,1]<A['head'][1]+.05*u)*(np.abs(P[:,0])<.12*u); P=P+np.c_[P[:,0]*(t.get('jaw',1)-1)*k,0*k,0*k] # and a squarer jaw
    if t.get('trap'): # the muscle that slopes from neck to shoulder, so the head grows out of him
        x=np.abs(P[:,0])/u; q=A['neck']; P=P+np.c_[0*P[:,:2],t['trap']*u*ss(.045,.085,x)*(1-ss(.10,.20,x))*ss(q[2]-.10*u,q[2]-.02*u,P[:,2])*(1-ss(q[2]+.05*u,q[2]+.10*u,P[:,2]))*np.exp(-((P[:,1]-q[1]-.02*u)/(.07*u))**2)]
    lf=t.get('lift',0)*u; nk=A['neck']; P=P+np.c_[0*P[:,:2],lf*ss(nk[2]-.02*u,A['head'][2]-.005*u,P[:,2]+.30*np.clip(-(P[:,1]-A['head'][1]),0,.12*u))*(1-ss(.10,.16,np.abs(P[:,0])/u))] # a longer neck: the whole head goes up
    h=A['head']+np.array([0,0,lf]); q=P[:,2]-h[2]+.55*np.clip(-(P[:,1]-h[1]),-.02*u,.12*u); w=ss(-.075*u,.015*u,q)*(np.abs(P[:,0])<.2*u); P=P+(P-(h-np.array([0,0,.03*u])))*((t['head']-1)*w)[:,None]
    for h,e in zip(A['hand']+np.array([[1.,0,0],[-1.,0,0]])*t.get('out',0)*u,A['el']+np.array([[1.,0,0],[-1.,0,0]])*t.get('out',0)*u):
        a=(h-e)/np.linalg.norm(h-e); s=((P-h)@a)/u; near=(np.linalg.norm(P-h,axis=1)<.32*u)*(P[:,0]*np.sign(h[0])>abs(h[0])-.13*u); w=ss(-.05,.03,s)*near; P=P+(P-h)*((t['hand']-1)*w)[:,None]
    for a,toe in zip(np.array(A['ank'])+np.array([[1.,0,0],[-1.,0,0]])*t.get('stance',0)*u,A['toe']): # bigger shoes, still flat on the floor
        w=(1-ss(-.0,.10,(P[:,2]-a[2])/u))*(P[:,0]*a[0]>0)*(np.linalg.norm(P[:,:2]-a[:2],axis=1)<.35*u); P=P+np.c_[P[:,:2]-a[:2],0*w]*((t.get('foot',1)-1)*w)[:,None]
    return P
