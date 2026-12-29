"""Background pictures: a real photograph of a real American place, redrawn in flat shapes.

DQuann, 2026-12-29: the painted backgrounds "look ai a bit". Each picture now starts from a free photograph (rights read on the
item's own page, see desktop-preview/assets/scenes/accuracy.json) and is simplified by plain arithmetic, no image generator:
smooth, cut into a few tones, drop specks, tint the shadows navy. The same photograph always gives the same picture.

  python3 -m venv /tmp/v && /tmp/v/bin/pip install opencv-python-headless numpy
  /tmp/v/bin/python tools/scenes/make.py <folder with the photographs> [key ...]

photos.json lists the photograph, its page and the settings of each picture. Photographs are not kept in the repository.
"""
import sys,os,json,hashlib,re,cv2,numpy as np
def flat(img,W=1600,H=900,crop=(0,0,1,1),tones=8,sat=.9,cool=.42,gain=1.0,gamma=1.0,sp=14,sr=26,clean=60):
    h,w=img.shape[:2];x0,y0,x1,y1=[int(v) for v in (crop[0]*w,crop[1]*h,crop[2]*w,crop[3]*h)];im=img[y0:y1,x0:x1]
    # centre-crop to 16:9
    h,w=im.shape[:2];r=W/H
    if w/h>r: nw=int(h*r);a=(w-nw)//2;im=im[:,a:a+nw]
    else: nh=int(w/r);a=(h-nh)//2;im=im[a:a+nh]
    S=1.0;im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA if im.shape[1]>W else cv2.INTER_CUBIC)
    for _ in range(2): im=cv2.medianBlur(im,5)
    im=cv2.pyrMeanShiftFiltering(im,sp,sr,maxLevel=1)
    for _ in range(3): im=cv2.bilateralFilter(im,9,28,9)
    im=cv2.medianBlur(im,7)
    lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB);L,a,b=cv2.split(lab)
    lo,hi=np.percentile(L,[1.5,98.5]);t=np.clip((L-lo)/(hi-lo),0,1)**gamma
    # hard tone steps at equal-population/equal-step mix, anti-aliased by working at 2x
    t2=cv2.resize(t,(W*2,H*2),interpolation=cv2.INTER_CUBIC);t2=cv2.GaussianBlur(t2,(0,0),2.2)
    q=np.sort(t2[::8,::8].ravel());ed=[.55*q[int(len(q)*i/tones)]+.45*i/tones for i in range(1,tones)]
    lev=np.digitize(t2,ed).astype(np.uint8);lev=cv2.medianBlur(lev,9)
    # specks: any plane smaller than `clean` px takes the tone around it
    for _ in range(2):
        big=cv2.medianBlur(cv2.medianBlur(lev,25),25)
        for v in range(tones):
            n,lb,stt,_c=cv2.connectedComponentsWithStats((lev==v).astype(np.uint8),connectivity=8)
            small=np.where(stt[:,4]<clean*4)[0];mask=np.isin(lb,small[small>0]);lev[mask]=big[mask]
    lev=cv2.medianBlur(lev,7)
    a2=cv2.GaussianBlur(cv2.resize(a,(W*2,H*2)),(0,0),5);b2=cv2.GaussianBlur(cv2.resize(b,(W*2,H*2)),(0,0),5)
    # chroma in flat steps too
    st=9.;a2=np.round(a2*sat/st)*st;b2=np.round(b2*sat/st)*st
    a2=cv2.medianBlur(a2.astype(np.float32),5);b2=cv2.medianBlur(b2.astype(np.float32),5)
    # tone ramp: navy ink to warm cream, like the portraits' ground
    ramp=np.linspace(7,88,tones)*gain;ta=np.interp(range(tones),[0,tones*.45,tones-1],[1,-2,2]);tb=np.interp(range(tones),[0,tones*.45,tones-1],[-13,-15,13])
    L2=ramp[lev].astype(np.float32);k=cool;A=(a2*(1-k)+ta[lev]*k*1.0).astype(np.float32);B=(b2*(1-k)+tb[lev]*k*1.25).astype(np.float32)
    o=cv2.cvtColor(cv2.merge([L2,A,B]),cv2.COLOR_LAB2BGR);o=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA)
    return (np.clip(o,0,1)*255).astype(np.uint8)

def main():
    here=os.path.dirname(os.path.abspath(__file__));dst=os.path.join(here,"..","..","desktop-preview","assets","scenes")
    P=json.load(open(os.path.join(here,"photos.json")))["scenes"];keys=sys.argv[2:] or list(P);ix=os.path.join(dst,"index.js");js=open(ix).read()
    head,body=js.split("=",1);m=json.loads(body.strip().rstrip(";"))
    for k in keys:
        p=P[k];src=cv2.imread(os.path.join(sys.argv[1],p["id"]+".jpg"))
        if src is None: sys.exit("missing photograph "+p["id"]+" from "+p["file"])
        o=flat(src,**p.get("settings",{}));f=os.path.join(dst,k+".webp");cv2.imwrite(f,o,[cv2.IMWRITE_WEBP_QUALITY,82]);b=open(f,"rb").read()
        m[k]={"file":k+".webp","width":o.shape[1],"height":o.shape[0],"bytes":len(b),"sha256":hashlib.sha256(b).hexdigest()};print(k,len(b)//1024,"KB")
    open(ix,"w").write(head+"= "+json.dumps(m,indent=2)+";\n")
main()
