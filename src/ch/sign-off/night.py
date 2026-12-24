# The night room of the sign-off, made from the exact pixels of the tap page (src/art/tap): the yellow TV made wider and taller where it is plain,
# the wrench, the screwdriver and the big black cat as they are, all in night colours. Writes images/night-*.png. One pixel here is one art pixel.
import sys, math, random, os   # python3 night.py images/ [folder for two big looks at it all]
from PIL import Image, ImageDraw
import numpy as np
T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','art','tap',''); OUT=os.path.join(sys.argv[1],''); LOOK=os.path.join(sys.argv[2],'') if len(sys.argv)>2 else ''
def load(f): return np.array(Image.open(T+f).convert('RGBA'))
room,cat,tail,paws,blink=(load(f) for f in ('room.png','cat.png','tail.png','paws.png','blink.png'))
C=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))+(255,)
INK=C('#0d0820')
NIGHT={ '#16101c':'#0d0820','#0a0710':'#0d0820','#ffd02e':'#e79a24','#fff09a':'#ffd060','#e09400':'#b0602a','#a85f00':'#74352c','#3b2a48':'#2c2766','#6b5485':'#5b55b4','#2a1c35':'#1c1748',
 '#cfdae6':'#a9aee4','#aebccd':'#7c80c8','#8fa0b5':'#565aa4','#ffffff':'#e8eaff','#25c7e6':'#2a90d0','#a4f3ff':'#7fd0f4','#0b7f97':'#1b5f9c','#55407c':'#6a63c4','#33264a':'#2f2a68','#ff8ccb':'#d8699f','#c6f03f':'#c6f03f','#fff6df':'#cfd3f5','#cbbfa6':'#8d90c8' }
MAP={C(k)[:3]:C(v) for k,v in NIGHT.items()}
def night(a):
    o=np.zeros_like(a)
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if a[y,x,3]: o[y,x]=MAP.get(tuple(int(v) for v in a[y,x,:3]),(255,0,255,255))
    return o
# ── the set: rows 33..104 of the room, keys and picture taken out, then stretched along its plain parts ──
Y=(255,208,46,255)
tv=room[33:109].copy(); wall={(234,68,39),(255,106,61),(181,44,26),(142,31,18)}
for y in range(76):
    for x in range(96):
        if tuple(tv[y,x,:3]) in wall or y>=71 and not (12<=x<=21 or 74<=x<=83): tv[y,x]=0
for y in range(50,64): # the row of keys
    for x in range(5,91): tv[y,x]=Y
glass=np.zeros((76,96),bool)
for y in range(6,48):
    r=[x for x in range(96) if tuple(tv[y,x,:3]) in ((59,42,72),(107,84,133))]; xs=[x for x in range(min(r),max(r)) if tuple(tv[y,x,:3]) not in ((59,42,72),(107,84,133))]
    for x in xs: glass[y,x]=True
WIDE,TALL,PANEL=26,28,5
def grow(a): 
    a=np.concatenate([a[:,:48],np.tile(a[:,48:50],(1,WIDE//2)+(1,)*(a.ndim-2)),a[:,48:]],1)
    a=np.concatenate([a[:56],np.repeat(a[56:57],PANEL,0),a[56:]],0)
    return np.concatenate([a[:41],np.tile(a[41:43],(TALL//2,1)+(1,)*(a.ndim-2)),a[41:]],0)
tv,glass=grow(tv),grow(glass); tv=night(tv); tv[glass]=0
ys,xs=np.nonzero(glass); gx0,gx1,gy0,gy1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; cx,cy=(gx0+gx1)//2,(gy0+gy1)//2
print('set',tv.shape,'glass',gx0,gx1,gy0,gy1,'size',gx1-gx0,gy1-gy0,'middle',cx,cy)
def put(dst,src,x,y):
    h,w=src.shape[:2]; m=src[...,3]>0; X0,Y0=max(0,x),max(0,y); X1,Y1=min(dst.shape[1],x+w),min(dst.shape[0],y+h)
    s=src[Y0-y:Y1-y,X0-x:X1-x]; k=m[Y0-y:Y1-y,X0-x:X1-x]; dst[Y0:Y1,X0:X1][k]=s[k]
def art(rows,pal): # letters to pixels
    a=np.zeros((len(rows),max(map(len,rows)),4),np.uint8)
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in pal: a[y,x]=C(pal[c])
    return a
# ── the panel: a speaker, a tuning dial; the red knob is a part of its own ──
PY=48+TALL+3; pw=tv.shape[1]
def key(x,y,w,h,fill,top,low):
    for j in range(h):
        for i in range(w):
            e=(i in (0,w-1))+(j in (0,h-1))
            if e<2: tv[y+j,x+i]=INK if e else C(top) if j==1 else C(low) if j>=h-3 else C(fill)
SX,SY,SW,SH=7,PY,58,17
key(SX,SY,SW,SH,'#2c2766','#5b55b4','#1c1748')
for j,y in enumerate(range(SY+3,SY+SH-4,4)):
    for x in range(SX+4+(j%2)*2,SX+SW-5,4): tv[y:y+2,x:x+2]=INK
def disc(d): # a round thing d pixels across, the way you would draw it by hand
    r=d/2; return np.array([[(x+.5-r)**2+(y+.5-r)**2<=(r-.12)**2+.3 for x in range(d)] for y in range(d)])
def rim(m):
    p=np.pad(m,1); return m&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:])
def dial(d,base,lo,hi,mark,turn):
    m=disc(d); a=np.zeros((d,d,4),np.uint8); a[m]=C(base); q=np.zeros((d,d),bool); q[:-2,:-2]=m[2:,2:]; low=m&~np.pad(m,2)[0:d,0:d]; a[low]=C(hi); up=m&~np.pad(m,2)[4:d+4,4:d+4]; a[up]=C(lo); a[rim(m)]=INK
    c=d//2
    if turn==0: a[2:c+2,c-1:c+2]=INK; a[3:c+1,c]=C(mark)
    elif turn==1: a[c-1:c+2,2:c+2]=INK; a[c,3:c+1]=C(mark)
    else:
        for i in range(2,c+1): a[c-i+1,c+i-2:c+i]=C(mark) if i<c-1 else INK
    return a
dl=dial(13,'#a9aee4','#7c80c8','#e8eaff','#0d0820',2); put(tv,dl,72,PY+2)
for x,y in ((70,PY+1),(70,PY+15),(86,PY+1),(86,PY+15),(78,PY-1)): tv[y:y+1,x:x+1]=INK
KN=(94,PY-1); knob=[dial(19,'#ff4634','#b3202e','#ffa48c','#fff6df',t) for t in (0,1)]
# ── the tools and the cat, exactly where they stand to each other on the tap page ──
def tools():
    t=room[:33].copy()
    for y in range(33):
        for x in range(96):
            if tuple(t[y,x,:3]) in wall: t[y,x]=0
    return night(t)
tl=tools(); SH_X=13 # the whole group sits over the right side, so the tail hangs down it like before
# ── the picture: 640 by 340, the middle of the glass at (320,190) ──
W,HH,MX,MY=640,340,320,190; ox,oy=MX-cx,MY-cy
P=[C(c) for c in ('#130830','#1e0f47','#2e1764','#432083','#5a2ba0')]
a=np.zeros((HH,W,4),np.uint8); B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
feet=oy+tv.shape[0]; table=feet-4
for y in range(HH):
    for x in range(W):
        # light on the wall, thrown by the picture: rings with a dithered edge, brightest just round the set
        dx,dy=(x-MX)/1.1,(y-(MY-6)); d=math.hypot(dx,dy*1.06); v=3.6-(d-58)/19; v=max(0,min(3.999,v)); i=int(v); f=v-i
        f=min(1,max(0,(f-.5)*2.2+.5)); i+=f>B[y%4,x%4]; a[y,x]=P[min(4,i)] if i else P[0]
# bricks, a few, only where the light is
random.seed(11)
for _ in range(70):
    bx,by=random.randrange(170,470,14),random.randrange(10,table-14,8); bx+=7*((by//8)%2)
    if math.hypot(bx-MX,(by-MY))>150 or abs(bx-MX)<66 and by>MY-84: continue
    c=tuple(int(v) for v in a[by+3,bx+5]); dark=P[max(0,(P.index(c) if c in P else 1)-1)]
    a[by,bx+1:bx+11]=dark; a[by+5,bx+1:bx+11]=dark; a[by+1:by+5,bx]=dark; a[by+1:by+5,bx+11]=dark
# the table, with the light of the picture lying on it
TT=[C(c) for c in ('#24104f','#38196f','#552a94','#7a45b4')]; EDGE=table+17
a[table]=INK
for y in range(table+1,EDGE):
    for x in range(W):
        k=(y-table); half=62+k*1.9; e=abs(x-MX); v=2.9-max(0,(e-half))/17-(k/26); v=max(0,min(2.999,v)); i=int(v); f=min(1,max(0,((v-i)-.5)*2.2+.5)); i+=f>B[y%4,x%4]; a[y,x]=TT[i]
a[EDGE]=INK; a[EDGE+1:EDGE+3]=C('#4b2284'); a[EDGE+3:EDGE+11]=C('#24104f'); a[EDGE+11]=INK; a[EDGE+12:]=C('#0e0626')
for x in range(0,W,2): a[EDGE+10,x]=C('#130830')
for x in range(W): # the glow on the front edge
    if abs(x-MX)<104 and (abs(x-MX)<88 or x%2): a[EDGE+1,x]=C('#7a45b4')
# the shadow under the set
for y in range(table+1,table+5):
    for x in range(MX-58,MX+58):
        if (x+y)%2 or y<table+3: a[y,x]=C('#1a0b3c')
def save(im,name):
    pal=sorted({tuple(int(v) for v in c) for c in im.reshape(-1,4)},key=lambda c:c[3]); assert len(pal)<=64,(name,len(pal)); at={c:i for i,c in enumerate(pal)}
    p=Image.new('P',(im.shape[1],im.shape[0])); p.putpalette(sum((list(c[:3]) for c in pal),[])); p.putdata([at[tuple(int(v) for v in c)] for c in im.reshape(-1,4)]); bits=1 if len(pal)<=2 else 2 if len(pal)<=4 else 4 if len(pal)<=16 else 8
    p.save(OUT+name,'PNG',transparency=bytes(c[3] for c in pal),bits=bits); print(name,im.shape[1],'x',im.shape[0],len(pal),'colours',os.path.getsize(OUT+name),'bytes')
save(a,'night-room.png'); save(tv,'night-set.png'); print('the set goes at',-cx,-cy,'size',tv.shape[1],tv.shape[0]) # two pictures, so the window can hang between them
tb=np.zeros((34,109,4),np.uint8); put(tb,tl,SH_X-7,0); save(tb,'night-tools.png'); print('tools at',7-cx,-33-cy) # a layer of their own: in front of the window, behind the cat
# ── the cat asleep, and with one eye open ──
def asleep(breath,peek=0):
    b=np.zeros((60,96,4),np.uint8); body=cat[:60].copy(); face=np.zeros_like(body); 
    for y in range(9,30):
        for x in range(22,54):
            if body[y,x,3] and not (x>=52 and y<14): face[y,x]=body[y,x]
    bl=blink[:60]; m=bl[...,3]>0; face[m]=bl[m]
    head=(face[...,3]>0); rest=body.copy(); rest[head]=0
    # what the head covered: fill the shoulder back in
    for y in range(14,33):
        for x in range(44,56):
            if not rest[y,x,3] and y>15: rest[y,x]=(22,16,28,255)
    if breath: # the back rises one pixel
        r=rest.copy(); r[8:23]=rest[9:24]; rest=r
    out=np.zeros_like(body); put(out,rest,0,0); f=face.copy()
    p=paws[:60].copy(); put(out,p,-2,0); p2=np.zeros_like(p); p2[:,38:]=p[:,38:]; put(out,p2,3,0); put(out,f,0,3) # the chin goes down on the paws
    out[33:]=np.where(out[33:,:,3:]>0,out[33:],0); return out
cats=[asleep(0),asleep(1)]; cats=[night(c) for c in cats]
box=[7,64,20,88] # rows 7..64, columns 20..88 of the tap page
def cut(c): return c[box[0]:min(60,box[1]),box[2]:box[3]]
sheet=np.concatenate([cut(c) for c in cats],1); save(sheet,'night-cat.png'); print('cat box',box)
# one eye open: the left one, as it is on the tap page
eye=np.zeros((60,96,4),np.uint8); eye[18:27,25:34]=cat[18:27,25:34]; eye=night(eye); e2=np.zeros_like(eye); e2[3:]=eye[:-3]; save(cut(e2),'night-peek.png')
tl4=np.concatenate([night(tail[:, 96*f:96*f+96])[29:58,78:95] for f in range(4)],1); save(tl4,'night-tail.png')
save(np.concatenate(knob,1),'night-knob.png'); print('knob at',KN[0]-cx,KN[1]-cy,'size 19; tail at',78+SH_X-cx,29-33-cy,'cat at',box[2]+SH_X-cx,box[0]-33-cy)
# ── the window: moon, stars, roofs; the frame is cut out of the wall's own colours ──
WW,WH=60,62; w=np.zeros((WH,WW,4),np.uint8)
def rect(a,x,y,ww,h,c): a[max(0,y):y+h,max(0,x):x+ww]=C(c) if isinstance(c,str) else c
rect(w,2,0,56,55,INK); rect(w,3,1,54,53,'#6a4ab8'); rect(w,3,1,54,1,'#9a7ce0'); rect(w,3,52,54,2,'#432083'); rect(w,6,4,48,47,INK)
sky=[C(c) for c in ('#0f1a66','#16268a','#2038b4','#3454dc')]
for y in range(5,50):
    for x in range(7,53):
        v=(y-5)/45*2.9+max(0,1.5-math.hypot(x-35,y-19)/13); v=min(2.999,v); i=int(v); f=min(1,max(0,((v-i)-.5)*2+.5)); w[y,x]=sky[min(3,i+(f>B[y%4,x%4]))]
moon=disc(23); mx,my=24,8
for y in range(23):
    for x in range(23):
        if moon[y,x]: w[my+y,mx+x]=C('#ffe78a')
q=moon.copy(); 
for y in range(23):
    for x in range(23):
        if moon[y,x] and not (0<=y-2 and 0<=x+3<23 and moon[y-0,min(22,x+3)] and (y+2<23 and moon[min(22,y+2),x])): w[my+y,mx+x]=C('#ffc94a')
for x,y,s in ((5,6,4),(12,4,3),(8,14,3)): 
    d=disc(s) if s>3 else np.array([[1,1,1],[1,1,1],[1,1,1]])>0
    for j in range(s):
        for i in range(s):
            if d[j,i]: w[my+y+j,mx+x+i]=C('#ffc94a')
for x,y in ((11,9),(17,20),(12,31),(49,8),(50,30)): rect(w,x,y,2,2,'#ffffff')
for x,y in ((20,7),(9,22),(48,40)): rect(w,x-1,y,3,1,'#cfd3f5'); rect(w,x,y-1,1,3,'#cfd3f5')
roofs=[(7,38,8),(15,34,6),(21,41,5)]
for x,y,ww in roofs: rect(w,x,y,ww,50-y,'#0a0530')
for i in range(12): rect(w,34-i,34+i,2*i+4,1,'#0a0530') # the big roof
rect(w,24,45,24,5,'#0a0530'); rect(w,46,42,7,8,'#0a0530'); rect(w,41,33,3,8,'#0a0530')
for x,y in ((9,41),(12,41),(9,45),(17,37),(17,41),(17,45),(30,45),(36,45),(48,45)): rect(w,x,y,2,2,'#ffd060')
rect(w,18,5,3,45,'#6a4ab8'); rect(w,17,5,1,45,INK); rect(w,21,5,1,45,INK)
rect(w,0,55,60,6,INK); rect(w,1,56,58,2,'#9a7ce0'); rect(w,1,58,58,2,'#6a4ab8'); w[60,0]=0; w[60,59]=0; w[55,0]=0; w[55,59]=0
save(w,'night-window.png')
LAMP=['..................##..................']*20+['................######................','..............##bBBBBb##..............','............##bBBBBBBBBb##............','..........##bBBBBBBBBBBBBd##..........','........##bBBBBBBBBBBBBBBddd##........','......##bBBBBBBBBBBBBBBBBBdddd##......','.....#bBBBBBBBBBBBBBBBBBBBBddddd#.....','....#bBBBBBBBBBBBBBBBBBBBBBBddddd#....','...#bBBBBBBBBBBBBBBBBBBBBBBBBddddd#...','..##################################..','..............#gGGGGGGd#..............','...............#gGGGGd#...............','................######................']
save(art(LAMP,{'#':'#0d0820','B':'#1b5f9c','b':'#7fd0f4','d':'#133f78','G':'#565aa4','g':'#a9aee4'}),'night-lamp.png')
# the rest (her eyes, the reaching tail, the title, the window in the dark) comes from extra.py, which also straightens her mouth: run it after this one
if not LOOK: sys.exit()
# a look at all of it together
v=Image.new('RGBA',(W,HH),(20,40,90,255)); v.alpha_composite(Image.open(OUT+'night-room.png').convert('RGBA'))
def at(f,x,y,fr=0,ww=None):
    i=Image.open(OUT+f).convert('RGBA'); i=i.crop((fr*ww,0,fr*ww+ww,i.height)) if ww else i; v.alpha_composite(i,(x,y))
at('night-window.png',MX-62,MY-140); at('night-lamp.png',MX+22,MY-160)
at('night-tools.png',MX+7-cx,MY-33-cy); at('night-tail.png',MX+78+SH_X-cx,MY+29-33-cy,0,17); at('night-cat.png',MX+box[2]+SH_X-cx,MY+box[0]-33-cy,0,68); at('night-knob.png',MX+KN[0]-cx,MY+KN[1]-cy,0,19)
v.crop((MX-65,MY-160,MX+65,MY+121)).resize((130*5,281*5),Image.NEAREST).convert('RGB').save(LOOK+'phone.png')
v.crop((MX-160,MY-95,MX+160,MY+105)).resize((320*4,200*4),Image.NEAREST).convert('RGB').save(LOOK+'wide.png')
