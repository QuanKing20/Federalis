import seg,cv2,numpy as np,sys,os
from concurrent.futures import ProcessPoolExecutor
from skimage.segmentation import random_walker
w,h,x,y=seg.w,seg.h,seg.x,seg.y
Al=np.stack([np.ones_like(seg.X),seg.X,seg.Y],-1)
_f0=seg.feats
def featsb(f):
    s,_,_,_=_f0(f)
    lab=cv2.cvtColor(s.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    v=np.dstack([np.log(lab[...,0]+3)*34,lab[...,1]*1.1,lab[...,2]*1.1]).astype(np.float32)
    dom=((y<44)&((x<30)|(x>w-30)))|((y<5)&((x<50)|(x>w-50)));keep=dom.copy()
    for _ in range(6):
        c=np.linalg.lstsq(Al[keep],v[keep],rcond=None)[0];d=v-Al@c;e=np.linalg.norm(d,axis=2)
        k=dom&(e<max(4,np.percentile(e[dom],60)*1.7))
        if k.sum()<200:break
        keep=k
    e=cv2.bilateralFilter(e.astype(np.float32),7,8,3)
    return s,v,e,max(1.0,np.median(e[keep])),d[...,0]
def segb(F,pr=None):
    s,v,e,sig,dl=F
    top=(y<h*.62)
    hair=(dl<-max(3.2*sig,7))&(seg.prior>0)
    fgs=(seg.core>0)|hair&(cv2.erode(hair.astype(np.uint8),np.ones((3,3)))>0)|((seg.prior>0)&(e>max(6*sig,20)))
    bgs=((e<1.5*sig)&top&(seg.core==0)&((x<16)|(x>w-16)|(y<9)))|((seg.prior==0)&(e<4*sig))
    if pr is not None:fgs|=(pr>.93);bgs|=(pr<.05)
    bgs&=~fgs
    sd=np.zeros((h,w),np.int32);sd[fgs]=1;sd[bgs]=2
    try:rw=random_walker(v/60,sd,beta=1300,mode='cg_j',tol=1e-3,channel_axis=-1,return_full_prob=True)[0]
    except Exception:rw=fgs.astype(np.float32)
    p=.62*rw+.38*np.clip((e-1.8*sig)/(3.4*sig),0,1)
    p=np.where((y>h*.8)&(np.abs(x-w/2)<50),np.maximum(p,.6),p)
    return p if pr is None else .75*p+.25*pr
seg.feats,seg.seg=featsb,segb
if __name__=='__main__':
    with ProcessPoolExecutor(2) as ex:list(ex.map(seg.person,sys.argv[1:]))
