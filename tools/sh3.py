import sys
from PIL import Image
L=sys.argv[1:];ims=[Image.open(f'/tmp/{n}.png').convert('RGB') for n in L];w=1000;h=int(w*ims[0].height/ims[0].width);o=Image.new('RGB',(w*2,h*((len(L)+1)//2)))
for i,m in enumerate(ims):o.paste(m.resize((w,h)),(i%2*w,i//2*h))
o.save('/tmp/m.jpg',quality=84)
