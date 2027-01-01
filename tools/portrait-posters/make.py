# Campaign-poster portraits: every painting in desktop-preview/assets/portraits/ becomes art/posters/<same name>.svg. The posters left the game on 2027-01-01.
# No new picture is generated: a person is cut out of their own painting and the painting is reduced to four flat tones. Paintings are only read, never written.
# What, why, sources and licenses: docs/research/portrait-posters.md.
#   python3 make.py --work DIR              everything (about 2 minutes once the cutouts are there, about 25 minutes without them)
#   python3 make.py --work DIR pilot3009e   only these pictures
# DIR needs the three models (modnet.onnx, lite.onnx, yunet.onnx) in DIR/m. Cutouts are kept in DIR/a (careful model) and DIR/q (quick model); the ones used for the shipped
# posters are in the project's files, campaign-poster-1228/cutouts.tar. A picture whose quick cutout looks wrong is listed in DIR/careful.txt and cut again with the careful model.
import argparse, base64, io, json, os, re
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, "../../desktop-preview")
PAINTINGS = os.path.join(GAME, "assets/portraits/"); OUT = os.path.join(os.path.dirname(GAME.rstrip("/")), "art/posters/")
SKIN = json.load(open(os.path.join(HERE, "skin.json")))  # measured lightness (CIE L*, 0..100) of each person's face, median of seven ages
TAG = dict(re.findall(r"(\w+):[A-Z]([lmd])", open(os.path.join(GAME, "src/castwall.js")).read()))  # the skin tone judged by eye for the menu's filters
# Single pictures that needed a hand, as {picture: {what: value}}; why each is there: docs/research/portrait-posters.md.
#   fold  0..1: how much of the shadow and blush in the lower face is lifted, so smile lines stay lines and do not join the mouth
#   hair  the tone of the hair at its 5th, 30th, 60th and 90th percentile of light, for people whom only the hair color tells apart
#   gray  areas the hair tone leaves alone, so gray temples stay gray
#   light areas of skin that take at least the cheek's tone, for a shadow that reads as a smudge
#   cut   areas (x,y points in the 480x600 picture) that are not the person: wall, a stray strip
#   ink   areas that take the darkest tone, for a scrap of hand or cuff at the edge of the picture that reads as a hole
FIX = json.load(open(os.path.join(HERE, "fix.json")))
# Four tones, dark to light, then the background. The same numbers are in PP_PAL (src/posters.js); tests/posters.test.js compares them.
PAL = dict(D=["#0e243e", "#2c5c86", "#9dbccc", "#f0e6d6", "#c6d3d3"], R=["#381218", "#9c2c2c", "#e09e86", "#f3ead6", "#e5cdb7"], N=["#26222e", "#605468", "#b0a4a0", "#f2ead8", "#d6d0c6"])
WORK = "."

# ---- cutouts
MEAN=np.array([.485,.456,.406],np.float32);STD=np.array([.229,.224,.225],np.float32)
_s={}
def sess(m):
    if m not in _s:
        import onnxruntime as ort;o=ort.SessionOptions();o.intra_op_num_threads=4;o.enable_cpu_mem_arena=False;o.enable_mem_pattern=False
        _s[m]=ort.InferenceSession(os.path.join(WORK,'m',m+'.onnx'),o,providers=['CPUExecutionProvider'])
    return _s[m]
def lift(im,g):  # brighten dark pictures so black hair parts from a dark wall
    return (255*(im/255.)**g).astype(np.uint8) if g!=1 else im
def matte(im,m='lite',g=1.0,size=1024):
    h,w=im.shape[:2];s=sess(m);x=cv2.cvtColor(lift(im,g),cv2.COLOR_BGR2RGB)
    if m=='modnet':
        W=512;H=int(round(h*512/w/32))*32;x=cv2.resize(x,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/127.5-1
    else:
        x=(cv2.resize(x,(size,size),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255-MEAN)/STD
    o=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})[-1][0,0]
    if o.min()<-.01 or o.max()>1.01:o=1/(1+np.exp(-o))
    return cv2.resize(o,(w,h),interpolation=cv2.INTER_LINEAR)

# ---- tones
_d=None
def face(im,mouth=False):
    global _d
    if _d is None:_d=cv2.FaceDetectorYN.create(os.path.join(WORK,'m','yunet.onnx'),'',(320,320),.5)
    h,w=im.shape[:2];_d.setInputSize((w,h));_,f=_d.detect((255*(im/255.)**.7).astype(np.uint8))
    if f is None:return None
    f=max(f,key=lambda q:q[2]*q[3])
    if mouth:return [float(v) for v in f[10:14]]  # its two corners
    return [int(v) for v in f[:4]]
def skin_tone(L,tag):
    # where the middle and the lit side of the face land on the 0..1 tone scale: measured skin lightness, steadied by the tone judged by eye
    k=.5*L+.5*{'l':57,'m':51,'d':42}[tag]
    return dict(vm=float(np.interp(k,[40,51,58],[.37,.47,.56])),vh=float(np.interp(k,[40,51,58],[.62,.76,.85])))
def unfold(im,v,a,f,k):
    """lift broad shadow between the eyes and the chin towards the tone of the cheek, but keep what is thin (folds) or is the mouth"""
    x,y,fw,fh=f;h,w=v.shape;Y,X=np.mgrid[:h,:w].astype(np.float32);cx,cy=x+fw/2,y+fh*.76
    r=((X-cx)/(fw*.44))**2+((Y-cy)/(fh*.24))**2;m=np.clip((1.15-r)*3,0,1)
    x1,y1,x2,y2=face(im,True);mw=abs(x2-x1);mo=((X-(x1+x2)/2)/(mw*.56))**2+((Y-(y1+y2)/2-(X-(x1+x2)/2)*(y2-y1)/max(mw,1))/(mw*.24))**2;m*=np.clip((mo-1)*2,0,1)
    m*=np.clip(cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5)/10-.6,0,1)  # the outline of the face stays
    b=cv2.GaussianBlur(v,(0,0),fw*.045);t=np.maximum(b,np.percentile(v[r<1],60))
    return v+m*k*(t-b),1-.6*k*m
def hair(im,a,f):
    """mask of the hair, found from the picture's own colors, starting at the top of the head"""
    x,y,fw,fh=f;h,w=im.shape[:2];g=np.full((h,w),cv2.GC_PR_FGD,np.uint8);g[a<.5]=cv2.GC_BGD;g[int(y+fh*.95):]=cv2.GC_BGD
    c=np.zeros((h,w),np.uint8);cv2.ellipse(c,(x+fw//2,y+int(fh*.6)),(int(fw*.42),int(fh*.42)),0,0,360,1,-1);g[c>0]=cv2.GC_BGD
    top=np.zeros((h,w),bool);top[:max(1,int(y-fh*.02))]=True;g[top&(a>.8)]=cv2.GC_FGD
    cv2.setRNGSeed(1);cv2.grabCut(im,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    return (g==cv2.GC_FGD)|(g==cv2.GC_PR_FGD)
def area(shape,L,soft):
    m=np.zeros(shape,np.float32)
    for c in L:cv2.fillPoly(m,[np.array(c,np.int32)],1)
    return cv2.GaussianBlur(m,(0,0),soft)
def level(im,a,P):
    """gray 0..3 tone index picture (float) for a 480x600 BGR painting and its matte"""
    h,w=im.shape[:2];L=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)
    f=face(im) or [int(w*.3),int(h*.2),int(w*.4),int(h*.45)]
    x,y,fw,fh=f;m=np.zeros((h,w),np.uint8)
    cv2.ellipse(m,(x+fw//2,y+fh//2),(int(fw*.46),int(fh*.5)),0,0,360,1,-1)
    F=L[(m>0)&(a>.5)];A=L[a>.8]
    lo=np.percentile(A,3);mid=np.percentile(F,P['pm']);hi=np.percentile(F,P['ph'])
    # painting -> 0..1: the darkest cloth or hair is 0, the middle of the face .5, its lit side .85
    v=np.interp(L,[lo,lo+(mid-lo)*.5,mid,hi,255],[0,min(P["dk"],P["vm"]-.1),P['vm'],P['vh'],1.05]).astype(np.float32)
    # hair and clothes keep a little more of their middle tone than the face, as in the approved samples
    w=cv2.GaussianBlur(m.astype(np.float32),(0,0),8);u=np.interp(L,[lo,lo+(mid-lo)*.5,mid,hi,255],[0,min(P["do"],P["vm"]-.09),P['vm'],P['vh'],1.05]).astype(np.float32);v=v*w+u*(1-w)
    if P.get('fold'):v,calm=unfold(im,v,a,f,P['fold'])
    if P.get('light'):k=area(L.shape,P['light'],2);v=v*(1-k)+np.maximum(v,.58)*k
    for c in P.get('ink',[]):v[cv2.fillPoly(np.zeros((h,v.shape[1]),np.uint8),[np.array(c,np.int32)],1)>0]=0
    if P.get('hair'):
        H=hair(im,a,f);k=cv2.GaussianBlur(H.astype(np.float32),(0,0),2.5)*(1-area(L.shape,P.get('gray',[]),3));v=v*(1-k)+k*np.interp(L,np.percentile(L[H],[0,5,30,60,90,100]),[0]+P['hair']+[1.05]).astype(np.float32)
    s=cv2.bilateralFilter(v,0,P['bs'],P['bd'])
    base=cv2.GaussianBlur(v,(0,0),P['ds'])
    det=np.clip(cv2.GaussianBlur(v,(0,0),1.0)-base,-.3,.3)
    face_w=cv2.GaussianBlur(m.astype(np.float32),(0,0),14)
    return s+det*(P['kf']*face_w+P['kh']*(1-face_w))*(calm if P.get('fold') else 1),f
T0=dict(vh=.85,do=.38,dk=.27,pm=45,ph=88,vm=.56,bs=.12,bd=3,ds=9,kf=.9,kh=1.1,t=(.27,.47,.66))
def poster(im,a,P=T0,S=2):
    """returns index image 0..3 as smooth gray (0,85,170,255) and alpha, 480x600"""
    h,w=im.shape[:2];v,f=level(im,a,P)
    V=cv2.resize(v,(w*S,h*S),interpolation=cv2.INTER_CUBIC);V=cv2.GaussianBlur(V,(0,0),P.get('sm',1.6))
    q=np.zeros(V.shape,np.uint8)
    for t in P['t']:q+=(V>t).astype(np.uint8)
    # drop specks: small islands take the tone around them
    mn=P.get("mn",60)
    for k in range(4):
        n,lab,st,_=cv2.connectedComponentsWithStats((q==k).astype(np.uint8),connectivity=4)
        for i in np.where(st[:,4]<mn)[0]:
            if i==0:continue
            x,y,ww,hh=st[i,:4];y0,y1,x0,x1=max(0,y-2),y+hh+2,max(0,x-2),x+ww+2
            r=lab[y0:y1,x0:x1]==i;ring=cv2.dilate(r.astype(np.uint8),np.ones((3,3)))>0
            z=q[y0:y1,x0:x1];e=z[ring&~r]
            if e.size:z[r]=np.bincount(e).argmax()
    g=cv2.resize(q*85,(w,h),interpolation=cv2.INTER_AREA)
    al=np.clip((a-.5)*2.2+.5,0,1);return g,(al*255).astype(np.uint8)
# ---- files
def painting(n):return cv2.resize(cv2.imread(PAINTINGS+n+'.webp'),(480,600),interpolation=cv2.INTER_CUBIC)
def cutout(n,careful=()):
    for d in 'aq':
        p=os.path.join(WORK,d,n+'.png')
        if os.path.exists(p):return cv2.imread(p,0)/255.
    # every picture is cut twice, once brightened, because black hair disappears into the dark wall behind it
    im=painting(n);a=matte(im,'lite',.55) if n in careful else np.maximum(matte(im,'modnet',1),matte(im,'modnet',.55))
    d=os.path.join(WORK,'a' if n in careful else 'q');os.makedirs(d,exist_ok=True)
    a=(np.clip(a,0,1)*255).astype(np.uint8);cv2.imwrite(os.path.join(d,n+'.png'),a);return a/255.
def whole(a):  # one person: loose pieces of furniture or wall are dropped
    k,l,st,_=cv2.connectedComponentsWithStats((a>.25).astype(np.uint8),connectivity=8)
    return np.where((l==0)|(l==1+int(st[1:,4].argmax())),a,0) if k>2 else a
def webp(g,a,L=3,A=5):  # gray 0, 1/3, 2/3, 1 with a few steps between for smooth edges
    s=255/(3*L);g=(np.round(g/s)*s).round().astype(np.uint8);a=(np.round(a/255*A)*255/A).round().astype(np.uint8);g[a==0]=0
    b=io.BytesIO();Image.fromarray(np.dstack([g,g,g,a])).save(b,'WEBP',lossless=True,quality=75,method=4);return b.getvalue()
_t=lambda k,i:[int(c[1+2*i:3+2*i],16)/255 for c in PAL[k][:4]]
def _table(k,i,sharp):  # sharp: flat steps with a short slope between them, so an enlarged edge is a clean line and not a blur
    t=_t(k,i);v=t if not sharp else [t[min(q//8,2)]+(t[min(q//8,2)+1]-t[min(q//8,2)])*min(1,max(0,(q/8-min(q//8,2)-.5)*4+.5)) for q in range(25)]
    return " ".join("%.3f"%x for x in v)
def _filter(k,sharp):
    f="".join('<feFunc%s type="table" tableValues="%s"/>'%(c,_table(k,i,sharp)) for i,c in enumerate("RGB"))
    return '<filter id="%s" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">%s<feComponentTransfer>%s</feComponentTransfer></filter>'%(k.lower()+"x"*sharp,'<feGaussianBlur stdDeviation=".7"/>' if sharp else "",f+('<feFuncA type="linear" slope="3" intercept="-1"/>' if sharp else ""))
IDS=[k+x for k in "DRN" for x in ("","X")]  # the end of the address: the color set, and X for a poster shown larger than the picture itself
_F="".join(_filter(k,x) for k in "DRN" for x in (0,1))
_S="rect{fill:%s}image{filter:url(#n)}"%PAL["N"][4]+"".join("#%s:target~rect{fill:%s}#%s:target~image{filter:url(#%s)}"%(i,PAL[i[0]][4],i,i.lower()) for i in IDS if i!="N")
def wrap(b):return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="600" viewBox="0 0 480 600"><style>%s</style>%s%s<rect width="480" height="600"/><image width="480" height="600" href="data:image/webp;base64,%s"/></svg>\n'%(_S,_F,''.join('<g id="%s"/>'%i for i in IDS),base64.b64encode(b).decode())
def make(n):
    cv2.setNumThreads(1);i=n[:-1];x=FIX.get(n,{});a=cutout(n)
    for c in x.get('cut',[]):a=np.where(cv2.fillPoly(np.zeros(a.shape,np.uint8),[np.array(c,np.int32)],1)>0,0,a)
    g,a=poster(painting(n),whole(a),dict(T0,**skin_tone(SKIN[i],TAG[i]),**{k:x[k] for k in ('fold','hair','ink','gray','light') if k in x}))
    s=wrap(webp(g,a));open(OUT+n+'.svg','w',newline='\n').write(s);return len(s)
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--work',required=True);ap.add_argument('names',nargs='*');o=ap.parse_args();WORK=o.work
    L=o.names or sorted(f[:-5] for f in os.listdir(PAINTINGS) if re.search(r'[a-g]\.webp$',f));c=os.path.join(WORK,'careful.txt');c=set(open(c).read().split()) if os.path.exists(c) else set()
    for n in L:cutout(n,c)
    os.makedirs(OUT,exist_ok=True)
    with Pool(4) as p:s=p.map(make,L,8)
    print(len(s),'posters,',round(sum(s)/1e6,1),'MB. Now run: node tools/qa/repin.js')
