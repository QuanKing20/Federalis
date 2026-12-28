import cv2,numpy as np
PAL={'r':[(56,18,24),(156,44,44),(224,158,134),(243,234,214),(229,205,183)],'b':[(14,36,62),(44,92,134),(157,188,204),(240,230,214),(198,211,211)],
     'n':[(38,34,46),(96,84,104),(176,164,160),(242,234,216),(214,208,198)]}
_d=None
def face(im):
    global _d
    if _d is None:_d=cv2.FaceDetectorYN.create('/tmp/w/p/m/yunet.onnx','',(320,320),.5)
    h,w=im.shape[:2];_d.setInputSize((w,h));_,f=_d.detect((255*(im/255.)**.7).astype(np.uint8))
    if f is None:return None
    f=max(f,key=lambda q:q[2]*q[3]);return [int(v) for v in f[:4]]
def skin_tone(L,tag):
    # where the middle and the lit side of the face land on the 0..1 tone scale: measured skin lightness, steadied by the tone judged by eye
    k=.5*L+.5*{'l':57,'m':51,'d':42}[tag]
    return dict(vm=float(np.interp(k,[40,51,58],[.37,.47,.56])),vh=float(np.interp(k,[40,51,58],[.62,.76,.85])))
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
    s=cv2.bilateralFilter(v,0,P['bs'],P['bd'])
    base=cv2.GaussianBlur(v,(0,0),P['ds'])
    det=np.clip(cv2.GaussianBlur(v,(0,0),1.0)-base,-.3,.3)
    face_w=cv2.GaussianBlur(m.astype(np.float32),(0,0),14)
    return s+det*(P['kf']*face_w+P['kh']*(1-face_w)),f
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
def paint(g,al,pal):
    p=np.array(PAL[pal],np.float32);x=g/85.;i=np.minimum(x.astype(int),2);t=(x-i)[...,None]
    o=p[i]*(1-t)+p[i+1]*t;b=(al/255.)[...,None];return (o*b+p[4]*(1-b)).astype(np.uint8)
