import sys
from PIL import Image
out,cols,*fs=sys.argv[1:]; ims=[Image.open('.shots/%s.png'%f).convert('RGB') for f in fs]; c=int(cols); w,h=ims[0].size; r=-(-len(ims)//c); S=Image.new('RGB',(w*c,h*r))
for i,m in enumerate(ims): S.paste(m,((i%c)*w,(i//c)*h))
S.save('.shots/%s.png'%out)
