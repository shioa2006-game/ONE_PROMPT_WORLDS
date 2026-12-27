# 撮った画面を ならべる： python tools/montage.py <フォルダ> 名前,名前 列 幅
import sys
from PIL import Image
d,n,c,w=sys.argv[1],sys.argv[2].split(','),int(sys.argv[3]),int(sys.argv[4])
a=[Image.open(f'{d}/{x}.jpg') for x in n]; a=[i.resize((w,round(i.height*w/i.width))) for i in a]; h=max(i.height for i in a)
m=Image.new('RGB',(w*c,h*((len(a)+c-1)//c)))
for k,i in enumerate(a): m.paste(i,((k%c)*w,(k//c)*h))
m.save(f'{d}/m.jpg',quality=84)
