from sheet20 import *;import poster as Q,json
from multiprocessing import Pool
tag=dict(re.findall(r'(\w+):[A-Z]([lmd])',open('/home/user/posters/desktop-preview/src/castwall.js').read()))
def f(i):
    cv2.setNumThreads(1);r=[]
    for c in CH[i]:
        im=cv2.resize(cv2.imread(A+i+c+'.webp'),(480,600));b=Q.face(im)
        if not b:continue
        x,y,w,h=b;p=im[y+int(h*.12):y+int(h*.75),x+int(w*.2):x+int(w*.8)];l=cv2.cvtColor(p,cv2.COLOR_BGR2LAB)[...,0].astype(float)
        r.append(float(np.percentile(l,60))/2.55)
    return i,round(float(np.median(r)),1)
if __name__=='__main__':
    with Pool(4) as p:R=dict(p.map(f,[i for i in sorted(CH) if os.path.exists(A+i+'a.webp')],4))
    json.dump(R,open('skin.json','w'))
    for t in 'lmd':
        v=sorted((R[i],i) for i in R if tag.get(i)==t);print(t,len(v),'5/25/50/75/95:',[v[int(len(v)*q)][0] for q in(.05,.25,.5,.75,.95)],v[:6],v[-6:])
