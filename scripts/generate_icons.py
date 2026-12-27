"""Generate the mogu app icon using simple drawn shapes only."""
from pathlib import Path
from PIL import Image, ImageDraw
root=Path(__file__).resolve().parents[1]
im=Image.new("RGB",(512,512),"#374d39");d=ImageDraw.Draw(im)
d.ellipse((92,115,420,398),fill="#f5f2e9")
d.arc((133,130,380,310),start=195,end=345,fill="#d7c6a6",width=5)
for x in (191,321):d.ellipse((x-10,249,x+10,269),fill="#374d39")
d.arc((232,252,280,297),start=5,end=175,fill="#374d39",width=7)
d.ellipse((162,279,186,293),fill="#d7a28c")
d.ellipse((326,279,350,293),fill="#d7a28c")
for size,name in ((192,"public/icon-192.png"),(512,"public/icon-512.png"),(180,"app/apple-icon.png")):
 im.resize((size,size),Image.Resampling.LANCZOS).save(root/name)
