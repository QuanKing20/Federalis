"""The 13 retired people and 2 retired judges, for older careers:  python3 tools/new-portraits/retired.py <folder of cutouts.tar> <empty folder>
They were not redrawn. Their own paintings are cut out, smoothed and reduced to flat planes with straight edges, on the blue wall of the new drawings. No image model is used.
Cutouts: campaign-poster-1228/cutouts.tar in the project's files (folder q). Judges are cut here; HAND holds outlines drawn by hand on a 400 by 500 grid."""
import cv2, numpy as np, sys
from pathlib import Path
from PIL import Image
W,H=768,960
def wall():
    S=2;im=np.zeros((H*S,W*S,3),np.uint8);im[:]=(160,104,62)
    def p(pts,c): cv2.fillPoly(im,[np.array([[int(x*W*S),int(y*H*S)] for x,y in pts],np.int32)],c,cv2.LINE_AA)
    p([(0,0),(1,0),(0,.8)],(170,118,70)); p([(1,0),(1,.35),(.45,.95),(0,1),(0,.8)],(150,94,54)); p([(1,.35),(1,1),(.4,1)],(138,80,48)); p([(0,0),(.38,.5),(0,.85)],(140,86,52))
    return cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)
def planes(rgb,alpha,steps=7,eps=2.0):
    x=rgb
    for _ in range(3): x=cv2.bilateralFilter(x,9,38,9)
    x=cv2.pyrMeanShiftFiltering(x,14,26)
    lab=cv2.cvtColor(x,cv2.COLOR_BGR2LAB).astype(np.float32);L=cv2.medianBlur(lab[...,0].astype(np.uint8),7).astype(np.float32)
    col=cv2.GaussianBlur(lab,(0,0),5);m=alpha>90
    qs=np.unique(np.quantile(L[m],np.linspace(0,1,steps*2+1)[1:-1]).round())
    out=x.copy()
    for lev,(lo) in enumerate([0]+list(qs)):
        hi=(list(qs)+[256])[lev]
        mask=((L>=lo)&m).astype(np.uint8)*255
        mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        cs,h=cv2.findContours(mask,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        sm=np.zeros_like(mask)
        polys=[cv2.approxPolyDP(c,eps if cv2.contourArea(c)>400 else 1.2,True) for c in cs if cv2.contourArea(c)>14]
        cv2.fillPoly(sm,polys,255,cv2.LINE_AA)
        band=(L>=lo)&(L<hi)&m
        if not band.any(): continue
        n,lb=cv2.connectedComponents((sm>127).astype(np.uint8))
        c=lab.copy();c[~band]=0
        k=(0,0);w=cv2.GaussianBlur(band.astype(np.float32),k,16)+1e-4
        mean=np.dstack([cv2.GaussianBlur(c[...,i],k,16)/w for i in range(3)])
        flat=cv2.cvtColor(np.clip(mean,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
        a=(sm/255.)[...,None];out=(flat*a+out*(1-a)).astype(np.uint8)
    return out
def make(im,al,**k):
    h,w=im.shape[:2];M=np.array([[W/w,0,0],[0,H/h,0]],np.float32)
    im=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);al=cv2.warpAffine(al,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    al=cv2.erode(al,np.ones((3,3),np.uint8))
    p=planes(im,al,**k)
    sm=np.zeros_like(al);cs,_=cv2.findContours((al>127).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    cv2.fillPoly(sm,[cv2.approxPolyDP(c,1.6,True) for c in cs if cv2.contourArea(c)>800],255,cv2.LINE_AA)
    a=(cv2.GaussianBlur(sm,(3,3),0)/255.)[...,None]
    return (p*a+wall()*(1-a)).astype(np.uint8)
ids="studio0015 studio0017 studio0018 studio0019 studio0024 studio0028 cast101 cast131 cast207 cast251 cast309 cast168 studio2009".split()
A=Path(__file__).resolve().parents[2]/'desktop-preview/assets';CUT=Path(sys.argv[1]);OUT=Path(sys.argv[2])
def tone(im,al):
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);m=al>127;L=lab[...,0]
    lo,hi=np.percentile(L[m],[1,99.3]);k=min(1.28,max(1,215/max(hi,1)));L2=(L-lo)*k+lo*.8
    lab[...,0]=np.clip(L2,0,255);r=1+(k-1)*.6;lab[...,1:]=128+(lab[...,1:]-128)*r*1.06
    im=cv2.cvtColor(np.clip(lab,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR);b=cv2.GaussianBlur(im,(0,0),3);return cv2.addWeighted(im,1.6,b,-.6,0)
def one(src,al,out):
    im=cv2.imread(str(src));h,w=im.shape[:2];al=cv2.resize(al,(w,h));im=tone(im,al)
    Image.fromarray(cv2.cvtColor(make(im,al),cv2.COLOR_BGR2RGB)).save(out.with_suffix('.webp'),'WEBP',quality=90,method=6)
def judge(f):
    im=cv2.imread(str(A/'judges/portraits'/(f+'.webp')));h,w=im.shape[:2];m=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
    cv2.ellipse(m,(w//2,int(h*.36)),(int(w*.33),int(h*.34)),0,0,360,cv2.GC_PR_FGD,-1);cv2.ellipse(m,(w//2,int(h*.38)),(int(w*.16),int(h*.2)),0,0,360,cv2.GC_FGD,-1)
    cv2.fillPoly(m,[np.array([[0,int(h*.86)],[int(w*.3),int(h*.68)],[int(w*.7),int(h*.68)],[w,int(h*.86)],[w,h],[0,h]])],cv2.GC_FGD)
    m[:int(h*.02)]=cv2.GC_BGD;m[:int(h*.55),:int(w*.06)]=cv2.GC_BGD;m[:int(h*.55),int(w*.94):]=cv2.GC_BGD
    cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK)
    a=np.where((m==1)|(m==3),255,0).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((7,7)));a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((9,9)));return cv2.GaussianBlur(a,(0,0),1.5)
HAND={
'bench0016e':[(0,342),(60,318),(112,290),(137,275),(138,250),(128,220),(112,205),(106,165),(115,150),(115,100),(130,68),(160,46),(200,39),(240,46),(270,66),(288,100),(290,150),(300,156),(298,195),(285,218),(278,250),(284,270),(320,292),(375,312),(400,332),(400,500),(0,500)],
'bench0016f':[(0,340),(50,314),(110,290),(140,265),(142,225),(128,210),(112,190),(106,160),(96,125),(98,85),(115,55),(150,33),(200,25),(250,32),(285,52),(305,85),(311,120),(300,160),(290,200),(272,225),(262,264),(300,286),(350,304),(400,332),(400,500),(0,500)],
'bench0030d':[(0,418),(45,388),(92,355),(103,322),(106,272),(90,255),(78,215),(80,195),(90,190),(88,140),(90,100),(105,65),(145,42),(200,34),(250,42),(290,68),(310,100),(313,150),(306,200),(302,260),(296,310),(283,350),(266,368),(282,392),(330,425),(400,458),(400,500),(0,500)],
'bench0030e':[(0,392),(45,340),(85,312),(108,290),(106,265),(88,240),(78,205),(82,180),(88,172),(82,120),(92,75),(120,42),(160,24),(205,18),(250,28),(290,55),(314,90),(322,130),(318,200),(312,260),(300,310),(280,350),(258,368),(285,395),(330,418),(400,452),(400,500),(0,500)],
'bench0030f':[(0,436),(50,398),(98,362),(104,300),(85,290),(65,255),(54,215),(64,200),(72,195),(66,150),(75,105),(100,65),(140,42),(195,32),(250,40),(290,65),(315,105),(320,150),(320,190),(332,200),(328,240),(310,275),(302,300),(290,350),(288,378),(325,418),(400,462),(400,500),(0,500)]}
for i in ids:
    for l in 'abcdefg': one(A/'portraits'/(i+l+'.webp'),cv2.imread(str(CUT/(i+l+'.png')),0),OUT/(i+l+'.png'))
for i in ['bench0016','bench0030']:
    for l in 'defg':
        if i+l not in HAND: one(A/'judges/portraits'/(i+l+'.webp'),judge(i+l),OUT/(i+l+'.png'))
for f,p in HAND.items():
    im=cv2.imread(str(A/'judges/portraits'/(f+'.webp')));h,w=im.shape[:2]
    b=np.zeros((h,w),np.uint8);cv2.fillPoly(b,[(np.array(p)*[w/400,h/500]).astype(np.int32)],255)
    k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
    m=np.full((h,w),cv2.GC_BGD,np.uint8);m[cv2.dilate(b,k(11))>0]=cv2.GC_PR_BGD;m[b>0]=cv2.GC_PR_FGD;m[cv2.erode(b,k(13),borderValue=255)>0]=cv2.GC_FGD
    cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK)
    a=np.where((m==1)|(m==3),255,0).astype(np.uint8);a=cv2.GaussianBlur(a,(0,0),3);a=np.where(a>127,255,0).astype(np.uint8)
    one(A/'judges/portraits'/(f+'.webp'),a,OUT/(f+'.png'))
f='studio0017f';a=cv2.imread(str(CUT/(f+'.png')),0);h,w=a.shape
im=cv2.resize(cv2.imread(str(A/'portraits'/(f+'.webp'))),(w,h));L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
z=np.zeros((h,w),bool);z[int(h*.6):int(h*.8),:int(w*.36)]=1;e=(z&(L>138)).astype(np.uint8);e=cv2.dilate(cv2.morphologyEx(e,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),np.ones((7,7),np.uint8));a[e>0]=0
one(A/'portraits'/(f+'.webp'),a,OUT/(f+'.png'))
