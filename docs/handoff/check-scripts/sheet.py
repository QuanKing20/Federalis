import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);I=[Image.open(f).convert('RGB') for f in sys.argv[4:]];I=[i.resize((w,int(i.height*w/i.width))) for i in I];h=max(i.height for i in I);r=-(-len(I)//cols)
S=Image.new('RGB',(cols*w,r*h))
for n,i in enumerate(I):S.paste(i,((n%cols)*w,(n//cols)*h))
S.save(out,quality=85)
