# Builds map.png + map.js (collision grid) from the supplied map+mask sheet.  usage: python3 gen_map.py sheet.png
import sys,json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
im=Image.open(sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/uploads/1796725628957_image.png').convert('RGB');a=np.array(im).astype(int)
top=a[:565].copy();top[:70,:240]=0
ys,xs=np.where(top.max(2)>35);x0,y0,x1,y1=int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)
im.crop((x0,y0,x1,y1)).save('map.png');W,H=x1-x0,y1-y0
bot=a[572:].copy();bot[:155,:240]=0;wm=bot.min(2)>200;ys,xs=np.where(wm);bx0,by0,bx1,by1=int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)
C=3;gw,gh=W//C,H//C
gm=np.array(Image.fromarray((wm[by0:by1,bx0:bx1]*255).astype(np.uint8)).resize((W,H),Image.NEAREST).resize((gw,gh),Image.BILINEAR))>110
gm=nd.binary_closing(gm,iterations=2,border_value=0)
# refine with the art itself: outside the hull and thick dark wall pixels are never walkable
mx=np.array(Image.open('map.png').convert('RGB')).astype(int).max(2)
lab,_=nd.label(mx<14);e=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));bg=np.isin(lab,e[e>0])
wall=nd.binary_opening(mx<46,iterations=3)|bg
g=np.array(Image.fromarray(((~wall)*255).astype(np.uint8)).resize((gw,gh),Image.BILINEAR))>175;gv=g.copy()   # walkable straight from the art
yy,xx=np.ogrid[:gh,:gw]
for tx,ty in((717,140),(852,140),(785,225)):g[(xx-(tx-x0)/C)**2+(yy-(ty-y0)/C)**2<=(40/C)**2]=False   # cafeteria tables
g=nd.binary_opening(g,iterations=1);lb,_=nd.label(g);sl=lb[(150-y0)//C][(780-x0)//C];g=lb==sl   # keep only the area connected to spawn
PR=[(-5,-2),(5,-2),(-5,8),(5,8)]   # feet-level collision box
walk=lambda x,y:0<=x<W and 0<=y<H and bool(g[int(y)//C][int(x)//C])
w5=lambda x,y:all(walk(x+i,y+j) for i,j in PR)
sx,sy=(780-x0)//4*4,(150-y0)//4*4;RS={(sx,sy)};st=[(sx,sy)]
while st:
    x,y=st.pop()
    for dx,dy in((4,0),(-4,0),(0,4),(0,-4)):
        n=(x+dx,y+dy)
        if n not in RS and w5(*n):RS.add(n);st.append(n)
ok=lambda x,y,r=6:all(walk(x+i,y+j) for i,j in PR) and (int(x)//4*4,int(y)//4*4) in RS
offs=sorted([(dx,dy) for dx in range(-150,151,3) for dy in range(-150,151,3)],key=lambda p:p[0]**2+p[1]**2)
def snap(x,y):
    x-=x0;y-=y0
    for dx,dy in offs:
        if ok(x+dx,y+dy):return[int(x+dx),int(y+dy)]
    return None
T=[('wire','wiring',470,445,'Fix Wiring'),('card','card',985,380,'Swipe Card'),('up','upload',250,350,'Upload Data'),('down','download',1105,170,'Download Data'),('react','reactor',410,170,'Start Reactor'),('ast','asteroids',1330,250,'Clear Asteroids'),('garb','garbage',1290,340,'Empty Garbage'),('fuel','fuel',790,490,'Fuel Engines'),('book','book',1030,330,'Read 2 Pages of a Book'),('scan','scan',520,310,'Submit Scan'),('sort','sort',720,500,'Sort Boxes'),('shield','sort',1130,495,'Prime Shields'),('eng','fuel',70,330,'Align Engine')]
tasks=[dict(id=i,t=t,x=s[0],y=s[1],n=n) for i,t,x,y,n in T for s in [snap(x,y)] if s]
R=[('Reactor',305,40,145,165),('Security',195,235,130,150),('MedBay',460,190,135,150),('Electrical',335,375,230,145),('Cafeteria',612,15,333,330),('Weapons',1070,35,150,165),('Navigation',1290,145,165,190),('O2',1185,265,145,160),('Admin',900,275,180,145),('Storage',675,425,200,100),('Shields',1055,445,170,95),('Engines',20,190,110,240)]
rooms=[dict(n=n,x=x-x0,y=y-y0,w=w,h=h) for n,x,y,w,h in R]
P=lambda x,y:dict(zip('xy',snap(x,y) or snap(780,150)))
fix=dict(lights=P(400,470),reactor=P(335,185),o2=P(1295,300));vents=[dict(zip('xy',s)) for v in[(430,190),(300,375),(540,480),(1060,335),(1430,310),(1190,185),(120,300)] for s in [snap(*v)] if s];btn=P(785,225);sp=P(780,150)
rows='|'.join(''.join('1' if v else '0' for v in r) for r in g)
js="// STARFALL STATION - map.png space; collision grid built by gen_map.py\n(function(g){const G=%s.split('|'),C=%d;\nconst cell=(x,y)=>{if(x<0||y<0)return false;const r=G[y/C|0];return !!r&&r[x/C|0]=='1'};\nconst walkable=(x,y)=>cell(x-5,y-2)&&cell(x+5,y-2)&&cell(x-5,y+8)&&cell(x+5,y+8);\nconst M={w:%d,h:%d,rooms:%s,walkable,tasks:%s,fix:%s,vents:%s,button:%s,spawn:%s};\nif(typeof module!='undefined')module.exports=M;else g.M=M;})(this);\n"%(json.dumps(rows),C,W,H,json.dumps(rooms),json.dumps(tasks),json.dumps(fix),json.dumps(vents),json.dumps(btn),json.dumps(sp))
rowsv='|'.join(''.join('1' if v else '0' for v in r) for r in gv)
js=js.replace("const cell=","const GV="+json.dumps(rowsv)+".split('|');const see=(x,y)=>{if(x<0||y<0)return false;const r=GV[y/C|0];return !!r&&r[x/C|0]=='1'};\nconst cell=",1).replace("walkable,tasks","walkable,see,tasks",1)
open('map.js','w').write(js)
ov=Image.open('map.png').convert('RGBA');o=Image.new('RGBA',ov.size,(0,0,0,0));d=ImageDraw.Draw(o)
for r in range(gh):
    for c in range(gw):
        if g[r][c]:d.rectangle([c*C,r*C,c*C+C,r*C+C],fill=(0,255,0,70))
for t in tasks:d.ellipse([t['x']-6,t['y']-6,t['x']+6,t['y']+6],fill=(255,255,0,255))
for v in vents:d.ellipse([v['x']-6,v['y']-6,v['x']+6,v['y']+6],fill=(255,0,255,255))
Image.alpha_composite(ov,o).convert('RGB').save('/tmp/ov.png')
