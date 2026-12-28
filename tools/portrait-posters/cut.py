import onnxruntime as ort,numpy as np,cv2,time
MEAN=np.array([.485,.456,.406],np.float32);STD=np.array([.229,.224,.225],np.float32)
_s={}
def sess(m):
    if m not in _s:
        o=ort.SessionOptions();o.intra_op_num_threads=4
        _s[m]=ort.InferenceSession('/tmp/w/p/m/%s.onnx'%m,o,providers=['CPUExecutionProvider'])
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
