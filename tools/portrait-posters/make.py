# final posters: assets/posters/<id><letter>.webp
from size2 import *;import glob,sys
from multiprocessing import Pool
O='/home/user/posters/desktop-preview/assets/posters/';os.makedirs(O,exist_ok=True)
def g(n):
    cv2.setNumThreads(1);a,b=one(n);x=enc(a,b,3,5);open(O+n+'.webp','wb').write(x);return len(x)
if __name__=='__main__':
    L=[l.strip() for l in open(sys.argv[1])] if len(sys.argv)>1 else [i+c for i in sorted(CH) if os.path.exists(A+i+'a.webp') for c in 'abcdefg']
    with Pool(4) as p:s=p.map(g,L,8)
    print(len(s),sum(s)/1e6,'MB')
