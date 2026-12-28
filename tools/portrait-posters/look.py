# every quick cutout, as posters, one person per half row, to read by eye
from sheet20 import *;import json,sys
from multiprocessing import Pool
I=sorted(CH);W,H=136,170
def f(i):
    cv2.setNumThreads(1);r=[]
    for s in CH[i]:
        try:r.append(cv2.resize(paint(*one(i+s),'b')[...,::-1],(W,H),interpolation=cv2.INTER_AREA))
        except Exception as e:r.append(np.zeros((H,W,3),np.uint8))
    r=np.hstack(r);cv2.putText(r,i,(4,14),0,.45,(0,0,200),1,cv2.LINE_AA);return r
if __name__=='__main__':
    I=[i for i in I if os.path.exists(A+i+'a.webp')];print(len(I))
    with Pool(4) as p:R=p.map(f,I,4)
    R+= [np.zeros_like(R[0])]*(-len(R)%20)
    for k in range(0,len(R),20):cv2.imwrite('l%02d.png'%(k//20),np.vstack([np.hstack(R[k+j:k+j+2]) for j in range(0,20,2)]))
