import cv2,numpy as np,os,re,glob,json
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(1)
B='desktop-preview/';R=B+'assets/portraits/';O=B+'assets/posters/'
W,H=400,500;S=3;os.makedirs(O,exist_ok=True)
SK={}
for p in glob.glob(B+'assets/portraits/*.js')+glob.glob(B+'src/*.js'):
    for i,k in re.findall(r'\{"?i"?:"(\w+)"[^{}]*?"?sk"?:\[([\d,]+)\]',open(p,encoding='utf8').read()):SK.setdefault(i,float(np.mean([int(x) for x in k.split(',')])))
SK.update(cast301=1,cast302=6,cast303=1,cast304=.5,cast305=6,cast306=2,cast307=.5,cast308=.5,cast309=1,cast310=6.5,cast311=3,cast312=1)
CL={'studio2062':(80,62,38,56),'studio0028':(80,66,40,58),'studio0023':(80,64,46,60),'studio0015':(80,64,42,58)}
def run(f):
    im=cv2.resize(cv2.imread(R+f+'.webp'),(W,H),interpolation=cv2.INTER_AREA)
    m=cv2.imread(f'm/{f}.png',0)
    if f[:-1] in CL:
        cx,cy,rx,ry=CL[f[:-1]];e=np.zeros_like(m);cv2.ellipse(e,(cx,cy),(rx,ry),0,0,360,255,-1);e[98:]=255;m=cv2.medianBlur(cv2.bitwise_and(m,e),5)
    m=cv2.GaussianBlur(cv2.resize(m,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),2.4).astype(np.float32)/255
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);g=cv2.createCLAHE(2.0,(5,5)).apply(g).astype(np.float32)
    v=g[m>.6];lo,hi=np.percentile(v,[2,98]);g=np.clip((g-lo)/(hi-lo+1),0,1)
    # even out one-sided lighting across the face only
    fy,fx=np.mgrid[0:H,0:W];face=np.exp(-(((fx-W*.5)/(W*.19))**2+((fy-H*.42)/(H*.21))**2)**2)
    low=cv2.GaussianBlur(g,(0,0),34);ref=np.median(low[face>.5]);g=np.clip(g*(1+face*.55*(ref/np.maximum(low,.12)-1).clip(-.45,.9)),0,1)
    med=np.median(g[face>.6]);t=np.interp(SK.get(f[:-1],3),[0,3,4.5,7],[.68,.60,.44,.36])
    g=g**np.clip(np.log(t)/np.log(np.clip(med,.12,.93)),.42,2)
    g=np.clip(g+.75*(g-cv2.GaussianBlur(g,(0,0),1.8)),0,1)
    L=cv2.resize(cv2.GaussianBlur(cv2.medianBlur((g*255).astype(np.uint8),5).astype(np.float32)/255,(0,0),1.5),(W*S,H*S),interpolation=cv2.INTER_LINEAR)
    M=cv2.resize(m,(W*S,H*S),interpolation=cv2.INTER_LINEAR)>.5
    o=np.zeros((H*S,W*S),np.uint8);o[L>.24]=64;o[L>.47]=128;o[L>.70]=255;o[~M]=191
    o=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+f+'.webp',cv2.cvtColor(o,cv2.COLOR_GRAY2BGR),[cv2.IMWRITE_WEBP_QUALITY,68])
PAL={'D':'10263f 2c5b88 9dbccb c5d3d4 f1e9d6','R':'3a1218 9c2f30 e0a287 e3cdb6 f4ead6','I':'33270f 8f6b1f d9b765 e4d9b8 f7eed8','N':'20262b 56636b a3afb3 cdd2d0 f0ece2'}
def lut(k):
    c=np.array([[int(h[i:i+2],16) for i in(4,2,0)] for h in PAL[k].split()],float);return np.stack([np.interp(np.arange(256),[0,64,128,191,255],c[:,j]) for j in range(3)],1).astype(np.uint8)
if __name__=='__main__':
    fs=sorted(os.path.basename(p)[:-4] for p in glob.glob('m/*.png'));print(len(SK),'no tone:',sorted({f[:-1] for f in fs if f[:-1] not in SK}))
    with ProcessPoolExecutor(2) as e:list(e.map(run,fs,chunksize=20))
    ids=sorted({f[:-1] for f in fs});w,h=64,80;T={k:lut(k) for k in PAL}
    for n in range(0,271,92):
        im=np.full((23*(h+11),4*(7*w+10),3),255,np.uint8)
        for k,i in enumerate(ids[n:n+92]):
            X=(k%4)*(7*w+10);Y=(k//4)*(h+11);cv2.putText(im,i,(X,Y+9),0,.34,(0,0,0),1,cv2.LINE_AA)
            for j,c in enumerate('abcdefg'):im[Y+11:Y+11+h,X+j*w:X+j*w+w]=cv2.resize(T['DRIN'[k%4]][cv2.imread(O+i+c+'.webp',0)],(w,h),interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'p{n//92}.jpg',im,[1,86])
