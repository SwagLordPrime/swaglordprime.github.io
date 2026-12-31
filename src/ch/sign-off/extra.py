# What the night room needs on top of night.py's pictures: the two of them share one grid, the middle of the glass is (0, 0). Run it after night.py.
#   night-eyes.png   both eyes, without pupils: those follow you (night-pupil.png)     night-window-dark.png  the window when the room is dark: the frame goes, the moon stays
#   night-twinkle.png  what the stars do, for both windows: nothing, two of them, the other four and a light goes out
#   night-reach.png  her tail on its way down to the red knob, two frames              night-word.png  "Good night", for the glass
# python3 src/ch/sign-off/extra.py
import os
from PIL import Image
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', '..'); IMG = os.path.join(ROOT, 'images', ''); TAP = os.path.join(ROOT, 'src', 'art', 'tap', '')
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
load = lambda f: np.array(Image.open(f).convert('RGBA'))
def save(im, name):
    pal = sorted({tuple(int(v) for v in c) for c in im.reshape(-1, 4)}, key=lambda c: c[3]); at = {c: i for i, c in enumerate(pal)}; assert len(pal) <= 256
    p = Image.new('P', (im.shape[1], im.shape[0])); p.putpalette(sum((list(c[:3]) for c in pal), [])); p.putdata([at[tuple(int(v) for v in c)] for c in im.reshape(-1, 4)])
    p.save(IMG + name, 'PNG', transparency=bytes(c[3] for c in pal), bits=1 if len(pal) <= 2 else 2 if len(pal) <= 4 else 4 if len(pal) <= 16 else 8); print(name, im.shape[1], 'x', im.shape[0], len(pal), 'colours')
def put(dst, src, x, y):
    h, w = src.shape[:2]; X0, Y0, X1, Y1 = max(0, x), max(0, y), min(dst.shape[1], x + w), min(dst.shape[0], y + h); s = src[Y0 - y:Y1 - y, X0 - x:X1 - x]; k = s[..., 3] > 0; dst[Y0:Y1, X0:X1][k] = s[k]

# ── she sleeps with a straight face: the corners of the mouth go, in both frames ──
t = load(IMG + 'night-cat.png')
for x in (15, 20, 83, 88): t[22, x] = C('#0d0820')
save(t, 'night-cat.png')

# ── the window in the dark ──
t = load(IMG + 'night-window.png')
for a, b in (('#6a4ab8', '#0b0722'), ('#9a7ce0', '#130c30'), ('#432083', '#0b0722'), ('#0d0820', '#04020c')): t[(t == np.array(C(a), np.uint8)).all(2)] = C(b)
save(t, 'night-window-dark.png')

# ── the stars ── three pictures that lie over the window, each as big as it is. Four stars are two pixels wide, two are a small cross
t = np.zeros((62, 180, 4), np.uint8); far, white = C('#cfd3f5'), C('#ffffff')
for f, x, y in ((1, 11, 9), (1, 50, 30), (2, 49, 8), (2, 12, 31)):
    for a in (0, 1): t[y - 1, f * 60 + x + a] = t[y + 2, f * 60 + x + a] = t[y + a, f * 60 + x - 1] = t[y + a, f * 60 + x + 2] = far
for f, x, y in ((2, 9, 22), (2, 48, 40)):
    t[y, f * 60 + x] = white
    for a, b in ((0, -2), (0, 2), (-2, 0), (2, 0)): t[y + b, f * 60 + x + a] = far
t[45:47, 120 + 30:120 + 32] = C('#0a0530')
save(t, 'night-twinkle.png')

# ── both eyes, where the sleeping cat has hers: her box is 68 by 53, and asleep her head is three pixels lower ──
cat = load(TAP + 'cat.png'); e = np.zeros((60, 96, 4), np.uint8)
for x in (25, 42): e[21:30, x:x + 9] = cat[18:27, x:x + 9]
e = e[7:60, 20:88]; k = np.zeros_like(e); lime = (e[..., :3].astype(int) - np.array([198, 240, 63])); 
for y in range(e.shape[0]):
    for x in range(e.shape[1]):
        if e[y, x, 3]:
            r, g, b = (int(v) for v in e[y, x, :3]); k[y, x] = C('#c6f03f') if g > 200 and b < 120 else C('#fff6df') if r > 200 else C('#0d0820')
# only the eyes themselves: what is dark and touches the edge of the box is fur
for x0 in (5, 22):
    box = k[14:23, x0:x0 + 9]; lit = box[..., 1] > 200; ys, xs = np.nonzero(lit); cy, cx = (ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2; r = max(ys.max() - cy, xs.max() - cx) + 0.6
    for y in range(9):
        for x in range(9):
            box[y, x] = C('#c6f03f') if (y - cy) ** 2 + (x - cx) ** 2 <= r * r else 0
save(k, 'night-eyes.png')
p = np.zeros((5, 5, 4), np.uint8); p[:] = C('#0d0820'); p[0, 0] = p[0, 4] = p[4, 0] = p[4, 4] = 0; p[1:3, 1:3] = C('#fff6df'); save(p, 'night-pupil.png')

# ── her tail reaches for the knob: it starts where the hanging one does, 30 across and 45 up from the middle of the glass ──
fr = []
for tip, bend in ((52, 5), (90, 2)): # how far down the tip is, and how much it swings out on the way
    f = np.zeros((96, 24, 4), np.uint8); old = load(IMG + 'night-tail.png')[:, :17]; m = np.zeros((96, 24), bool); o = old[..., 3] > 0; m[:12, :17] = o[:12]
    for y in range(8, tip):
        s = (y - 8) / (tip - 8); x = 12 + round(bend * np.sin(s * 3.14159)) + (-round((s - 0.86) / 0.14 * 3) if s > 0.86 else 0); m[y, x:x + 4] = True
    m[tip, x + 1:x + 3] = True; up, dn, lf, rt = (np.zeros_like(m) for _ in range(4)); up[1:] = m[:-1]; dn[:-1] = m[1:]; lf[:, 1:] = m[:, :-1]; rt[:, :-1] = m[:, 1:]
    f[(lf | up) & ~m] = C('#6a63c4'); f[(rt | dn) & ~m & ~lf] = C('#3d3780'); f[m] = C('#0d0820'); f[:6][~m[:6] & (f[:6, :, 3] > 0)] = 0; fr.append(f)
save(np.concatenate(fr, 1), 'night-reach.png')

# ── "Good night": blocks with cut corners, in ink on the violet glass, nothing round it ──
def cutbox(m, x0, y0, x1, y1, c=(0, 0, 0, 0)): # corners: top left, top right, bottom right, bottom left
    for y in range(y0, y1):
        for x in range(x0, x1):
            u, v, U, V = x - x0, y - y0, x1 - 1 - x, y1 - 1 - y; st = lambda a, b, n: n and a + b < n - 1 or n >= 4 and (a == 0 and b < n - 1 or b == 0 and a < n - 1)
            if not (st(u, v, c[0]) or st(U, v, c[1]) or st(U, V, c[2]) or st(u, V, c[3])): m[y, x] = True
TW, TH = 92, 58; m = np.zeros((TH, TW), bool); low = np.zeros(TH, int); S, X, A, B = 6, 15, 21, 6 # stem, small letters, tall ones, bar
def ring(x, y, w, h, s=S, b=5):
    n = np.zeros_like(m); cutbox(n, x, y, x + w, y + h, (3,) * 4); n[y + b:y + h - b, x + s:x + w - s] = False; m[n] = True
R = lambda x0, y0, x1, y1, c=(0, 0, 0, 0): cutbox(m, x0, y0, x1, y1, c)
def word(txt, x, y): # y: the top of the tall letters
    base, mid = y + A, y + A - X
    for c in txt:
        if c == 'G': R(x, y, x + 18, y + 6, (4, 3, 2, 0)); R(x, y, x + 6, base, (4, 0, 0, 4)); R(x, base - 6, x + 18, base, (0, 0, 4, 4)); R(x + 12, y + 10, x + 18, base, (0, 1, 4, 0)); R(x + 9, y + 10, x + 18, y + 15, (1, 1, 0, 1)); w = 18
        if c == 'o': ring(x, mid, 16, X); w = 16
        if c == 'd': ring(x, mid, 16, X); R(x + 10, y, x + 16, base, (1, 1, 1, 0)); w = 16
        if c == 'n': R(x, mid, x + 6, base, (1, 0, 1, 1)); R(x, mid, x + 16, mid + 6, (1, 4, 0, 0)); R(x + 10, mid + 2, x + 16, base, (0, 0, 1, 1)); w = 16
        if c == 'i': R(x, y, x + 6, y + 5, (1, 1, 1, 1)); R(x, mid + 1, x + 6, base, (1, 1, 1, 1)); w = 6
        if c == 'g': ring(x, mid, 16, X); R(x + 10, mid, x + 16, base + 6, (0, 1, 4, 0)); R(x + 1, base + 1, x + 16, base + 6, (1, 0, 4, 2)); w = 16
        if c == 'h': R(x, y, x + 6, base, (1, 1, 1, 1)); R(x, mid, x + 16, mid + 6, (0, 4, 0, 0)); R(x + 10, mid + 2, x + 16, base, (0, 0, 1, 1)); w = 16
        if c == 't': R(x + 3, y + 2, x + 9, base, (1, 1, 2, 4)); R(x, mid, x + 13, mid + 5, (1, 1, 1, 1)); R(x + 3, base - 5, x + 13, base, (0, 2, 2, 4)); w = 13
        x += w + 3
    return x - 3
r1 = word('Good', 3, 3); r2 = word('night', 8, 28); print('widths', r1, r2)
w = np.zeros((TH, TW, 4), np.uint8); w[m] = C('#16101c')
save(w, 'night-word.png')

# ── the room, taken apart, for the credits: every part next to the others, on nothing. The board behind it is the sheet's (style.css) ──
def bare(im): ys, xs = np.nonzero(im[..., 3]); return im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
part = lambda n, x=0, w=None: load(IMG + f'night-{n}.png')[:, x:None if w is None else x + w]
k = np.zeros((150, 204, 4), np.uint8); foot = lambda im, x: put(k, im, x, 150 - im.shape[0]); put(k, part('set'), 0, 0); put(k, part('word'), 15, 12); put(k, part('knob', 0, 19), 94, 78) # the set, with its knob where it belongs
put(k, part('window'), 144, 0); put(k, bare(part('lamp')), 144, 73); put(k, part('knob', 0, 19), 185, 68); put(k, part('knob', 19, 19), 185, 90)
asleep = part('cat', 0, 68); awake = asleep.copy(); put(awake, part('eyes'), 0, 0)
for x in (7, 24): put(awake, part('pupil'), x, 16)
tools = part('tools'); a, b = bare(tools[:, :54]), bare(tools[:, 54:]); foot(bare(asleep), 0); foot(bare(awake), 71); foot(a, 144); foot(b, 204 - b.shape[1])
save(k, 'night-kit.png')
