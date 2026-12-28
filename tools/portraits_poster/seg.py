import cv2,numpy as np,glob,os,re,sys,warnings
warnings.filterwarnings('ignore')
from concurrent.futures import ProcessPoolExecutor
from skimage.segmentation import random_walker
cv2.setNumThreads(1)
R='desktop-preview/assets/portraits/'
w,h=160,200
y,x=np.mgrid[0:h,0:w].astype(np.float32);X=x/w-.5;Y=y/h-.5
A=np.stack([np.ones_like(X),X,Y,X*X,Y*Y,X*Y],-1)
core=np.zeros((h,w),np.uint8);cv2.ellipse(core,(80,84),(24,40),0,0,360,1,-1);cv2.rectangle(core,(50,170),(110,199),1,-1)
prior=np.zeros((h,w),np.uint8);cv2.ellipse(prior,(80,80),(70,80),0,0,360,1,-1);cv2.rectangle(prior,(0,122),(159,199),1,-1)
def feats(f):
    im=cv2.imread(R+f+'.webp');s=cv2.GaussianBlur(cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA),(0,0),.9)
    lab=cv2.cvtColor(s.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    dom=((y<h*.58)&((x<20)|(x>w-20)))|(y<7);keep=dom.copy()
    for _ in range(8):
        if keep.sum()<250:break
        c=np.linalg.lstsq(A[keep],lab[keep],rcond=None)[0];e=np.linalg.norm((lab-A@c)*[1,1.5,1.5],axis=2)
        keep=dom&(e<max(3,np.percentile(e[dom],55)*1.6))
    return s,lab,e,max(1.2,np.median(e[keep])*1.48)
def clean(p,t=.5):
    f=(p>t).astype(np.uint8)*255;f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,l=cv2.connectedComponents(f);f=np.where(l==l[84,80],255,0).astype(np.uint8) if l[84,80] else f
    q=cv2.copyMakeBorder(f,1,0,1,1,cv2.BORDER_CONSTANT,value=0);ff=q.copy();cv2.floodFill(ff,None,(0,0),255)
    f=(q|cv2.bitwise_not(ff))[1:,1:-1]
    return cv2.medianBlur(cv2.morphologyEx(f,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(7,7))),5)
def seg(F,pr=None):
    s,lab,e,sig=F
    near=e<max(1.9*sig,2.6);dark=(lab[...,0]<(cv2.GaussianBlur(lab[...,0],(0,0),1)*0+np.median(lab[:8,...,0])-9))
    fgs=(core>0)|((prior>0)&(e>max(8*sig,14)));bgs=(prior==0)|(near&(core==0)&(y<h*.6)&((x<14)|(x>w-14)|(y<8)))
    if pr is not None: fgs=(core>0)|((pr>.86)&(e>1.3*sig))|(pr>.95);bgs=bgs|(pr<.08)
    bgs&=~fgs
    sd=np.zeros((h,w),np.int32);sd[fgs]=1;sd[bgs]=2
    try: rw=random_walker(lab/[100,60,60],sd,beta=900,mode='cg_j',tol=1e-3,channel_axis=-1,return_full_prob=True)[0]
    except Exception: rw=core.astype(np.float32)
    m=np.where(e>max(4.5*sig,6.5),cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8)
    if pr is not None: m=np.where(pr*.6+.4*(m==3)>.5,3,2).astype(np.uint8)
    m[bgs]=0;m[fgs]=1
    cv2.setRNGSeed(1);cv2.grabCut(s,m,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK)
    g=((m==1)|(m==3)).astype(np.float32)
    p=.5*rw+.5*g+.12*np.clip((e-4*sig)/(6*sig),-.5,.5)
    if pr is not None:p=.7*p+.3*pr
    return p
def iou(a,b):return ((a>0)&(b>0)).sum()/max(1,((a>0)|(b>0)).sum())
def person(i):
    F={c:feats(i+c) for c in 'abcdefg'};P={c:seg(F[c]) for c in F};M={c:clean(P[c]) for c in F}
    def shift(a,b): # register head position b->a via phase correlation of lightness
        ga,gb=F[a][1][...,0]*prior,F[b][1][...,0]*prior
        (dx,dy),r=cv2.phaseCorrelate(gb.astype(np.float32),ga.astype(np.float32),cv2.createHanningWindow((w,h),cv2.CV_32F));return (dx,dy) if abs(dx)<14 and abs(dy)<14 else (0,0)
    out=[]
    for a in F:
        S=[]
        for b in F:
            if a==b:S.append(M[b]/255.);continue
            dx,dy=shift(a,b);S.append(cv2.warpAffine(M[b],np.float32([[1,0,dx],[0,1,dy]]),(w,h),borderMode=cv2.BORDER_REPLICATE)/255.)
        pr=cv2.GaussianBlur(np.mean(S,0).astype(np.float32),(0,0),1.2)
        f=clean(seg(F[a],pr));cv2.imwrite(f'm/{i}{a}.png',f);out.append((i+a,round(float(iou(f,clean(pr))),3)))
    return out
if __name__=='__main__':
    ids=sorted({os.path.basename(p)[:-6] for p in glob.glob(R+'*.webp')});import json
    if len(sys.argv)>1:ids=sys.argv[1:]
    with ProcessPoolExecutor(os.cpu_count()) as ex:r=sum(ex.map(person,ids),[])
    json.dump(dict(r),open('q.json','w'))
