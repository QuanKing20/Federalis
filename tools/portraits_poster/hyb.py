import cv2,numpy as np
h=200;c=94
for i in open('second_pass.txt').read().split():
    for a in 'abcdefg':
        f=i+a;A=cv2.imread(f'm1/{f}.png',0);B=cv2.imread(f'm2/{f}.png',0)
        if i in('cast041','cast112','cast080','cast110') and a not in 'de': 
            cv2.imwrite(f'm/{f}.png',A);continue
        o=A.copy();o[:c]=B[:c]
        r=np.where(B[c-14:c-6].min(0)>127)[0]
        col=np.zeros_like(A);
        if len(r): col[:,r.min():r.max()+1]=255
        low=cv2.bitwise_and(B,col);low[:c]=0;low[132:]=0
        o=cv2.bitwise_or(o,low)
        o=cv2.medianBlur(cv2.morphologyEx(o,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7))),7)
        n,l=cv2.connectedComponents(o);o=np.where(l==l[84,80],255,0).astype(np.uint8)
        cv2.imwrite(f'm/{f}.png',o)
# cast111: borrow the good hair outline
g=np.mean([cv2.imread(f'm2/cast111{a}.png',0) for a in 'cdg'],0)
for a in 'abef':
    A=cv2.imread(f'm1/cast111{a}.png',0);A[:c]=np.maximum(A[:c],(g[:c]>150)*255);cv2.imwrite(f'm/cast111{a}.png',cv2.medianBlur(A,5))
