import cv2,numpy as np,seg
from concurrent.futures import ProcessPoolExecutor
from skimage.segmentation import random_walker
h,w=200,160
def one(f):
    i=f[:-1];A=cv2.imread(f'm1/{f}.png',0)>0;B=cv2.imread(f'm2/{f}.png',0)>0
    if i in('cast041','cast112','cast080','cast110','cast111') and not(i=='cast080' and f[-1] in 'de' or i=='cast110' and f[-1] in 'de'):return
    s=cv2.GaussianBlur(cv2.resize(cv2.imread(seg.R+f+'.webp'),(w,h),interpolation=cv2.INTER_AREA),(0,0),.7)
    lab=cv2.cvtColor(s.astype(np.float32)/255,cv2.COLOR_BGR2LAB);v=np.dstack([np.log(lab[...,0]+3)*34,lab[...,1]*1.3,lab[...,2]*1.3])
    r=np.where(B[30:72].sum(0)>2)[0];lo,hi=(r.min(),r.max()) if len(r) else (30,130)
    U=A|B;fg=np.zeros((h,w),bool);fg[:62]=cv2.erode(B[:62].astype(np.uint8),np.ones((5,5)))>0
    fg|=cv2.erode(A.astype(np.uint8),np.ones((3,3)))>0;fg|=seg.core>0
    bg=~(cv2.dilate(U.astype(np.uint8),np.ones((3,3)))>0)
    side=np.zeros((h,w),bool);side[:150,:max(0,lo-5)]=1;side[:150,hi+6:]=1;bg|=side&~A;bg[134:]|=~A[134:]
    bg&=~fg;sd=np.zeros((h,w),np.int32);sd[fg]=1;sd[bg]=2
    p=random_walker(v/60,sd,beta=2600,mode='cg_j',tol=1e-3,channel_axis=-1,return_full_prob=True)[0]
    # local colour models for the undecided neck/hair area
    z=np.zeros((h,w),bool);z[55:140]=1;yy=seg.y/200*18;q=np.dstack([v,yy,np.abs(seg.X)*14])
    from sklearn.neighbors import KNeighborsClassifier as K
    tr=(fg|bg)&(seg.y>25)&(seg.y<150);k=K(15,weights='distance').fit(q[tr],fg[tr]);un=(sd==0)
    if un.any():
        pk=k.predict_proba(q[un])[:,1];p[un]=.55*p[un]+.45*pk
    o=seg.clean(cv2.GaussianBlur(p.astype(np.float32),(0,0),.8),.55)
    o=cv2.morphologyEx(o,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(9,9)))
    n,l=cv2.connectedComponents(o);cv2.imwrite(f'm/{f}.png',cv2.medianBlur(np.where(l==l[84,80],255,0).astype(np.uint8),7))
if __name__=='__main__':
    with ProcessPoolExecutor(2) as e:list(e.map(one,[i+a for i in open('second_pass.txt').read().split() for a in 'abcdefg']))
