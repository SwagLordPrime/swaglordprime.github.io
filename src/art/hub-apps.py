"""Draws the things in the demo's stand-in apps (hub/app.html) and on its project board, one pixel to the dot:
    python3 src/art/hub-apps.py          (needs Pillow and numpy)
It writes hub/apps.png, one sheet with everything on it, and hub/apps.css, which says where each thing is (class px-name).
The light comes from the upper left. Every thing has a dark edge of one dot. What moves or has words on it is not in here: app.js does that."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw

HUB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'hub')
RIM, CREAM, WHITE = '#16101c', '#fff6df', '#ffffff'
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
SHEET = {}


def move(m, dx, dy):
    o = np.zeros_like(m); h, w = m.shape
    o[max(0, dy):min(h, h + dy), max(0, dx):min(w, w + dx)] = m[max(0, -dy):min(h, h - dy), max(0, -dx):min(w, w - dx)]; return o


class S:
    def __init__(s, name, w, h): s.w, s.h, s.a = w, h, np.zeros((h, w, 4), np.uint8); SHEET[name] = s
    def box(s, x, y, w, h, nip=0):
        m = np.zeros((s.h, s.w), bool); m[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = True
        for i in range(nip):
            k = nip - i
            for yy in (y + i, y + h - 1 - i):
                if 0 <= yy < s.h: m[yy, max(0, x):x + k] = False; m[yy, x + w - k:x + w] = False
        return m
    def ell(s, cx, cy, rx, ry): y, x = np.mgrid[0:s.h, 0:s.w]; return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1
    def poly(s, pts, k=8):
        im = Image.new('L', (s.w * k, s.h * k)); ImageDraw.Draw(im).polygon([(x * k, y * k) for x, y in pts], fill=255)
        return np.asarray(im).reshape(s.h, k, s.w, k).mean((1, 3)) > 127
    def line(s, x0, y0, x1, y1, t=1):
        m = np.zeros((s.h, s.w), bool); n = int(max(abs(x1 - x0), abs(y1 - y0))) * 2 + 1
        for i in range(n + 1):
            x, y = int(round(x0 + (x1 - x0) * i / n)), int(round(y0 + (y1 - y0) * i / n)); m[max(0, y):y + t, max(0, x):x + t] = True
        return m
    def put(s, m, c): s.a[m] = hx(c) if c else (0, 0, 0, 0); return s
    def solid(s, m, base, light=None, dark=None, rim=RIM, l=1, d=2, only=None):
        """a thing: its dark edge, its colour, light on its left and top, shade on its right and foot"""
        if rim: e = m | move(m, 1, 0) | move(m, -1, 0) | move(m, 0, 1) | move(m, 0, -1); s.put(e & ~m if only is None else e & ~m & only, rim)
        s.put(m, base)
        if dark: s.put(m & ~(move(m, -d, 0) & move(m, 0, -d)), dark)
        if light: s.put(m & ~(move(m, l, 0) & move(m, 0, l)), light)
        return s
    def dots(s, pts, c, w=1, h=1):
        for x, y in pts: s.a[y:y + h, x:x + w] = hx(c)
        return s


# ---------------------------------------------------------------- Finance
c = S('coin', 11, 11); c.solid(c.ell(5.5, 5.5, 4.5, 4.5), '#ffcc00', '#fff3b0', '#d08a00'); c.dots([(5, 3)], '#a86400', 2, 5); c.dots([(5, 3)], '#fff3b0', 1, 1)

o = S('slot', 11, 11); ring = o.ell(5.5, 5.5, 5.2, 5.2) & ~o.ell(5.5, 5.5, 4.2, 4.2); y, x = np.mgrid[0:11, 0:11]; o.put(ring & ((x + y) % 4 < 3), '#2f9a6c')

# ---------------------------------------------------------------- Jellyfin: the set (the screen is a hole of 78 by 44), and its ears
t = S('tv', 114, 68)
for x, y in ((18, 1), (90, -1)): t.solid(t.poly([(x, 60), (x + 6, 60), (x + 6 - 3 * y, 67), (x + 2 - 3 * y, 67)]), '#7c3d17', None, '#4e240c')
b = t.box(1, 1, 112, 59, 3); t.solid(b, '#ff8a1f', '#ffc485', '#b34c06', d=3)
t.solid(t.box(6, 6, 84, 49, 2), '#4a2410', '#2c1408', '#7a4020', d=1); t.put(t.box(9, 9, 78, 44), '#0a0712')
t.solid(t.ell(101.5, 14.5, 5.5, 5.5), '#fff6df', WHITE, '#bdb4a2'); t.dots([(101, 10)], RIM, 1, 5)
t.solid(t.ell(101.5, 28.5, 4.5, 4.5), '#fff6df', WHITE, '#bdb4a2'); t.put(t.line(101, 28, 104, 26), RIM)
for y in range(37, 53, 3): t.put(t.box(95, y, 13, 1), '#8a3a06'); t.put(t.box(95, y + 1, 13, 1), '#ffb26b')
e = S('ears', 46, 15)
for a, z in ((2, 20), (43, 25)): e.put(e.line(a, 2, z, 12, 2), RIM); e.solid(e.ell(a + .5, 2.5, 1.6, 1.6), '#cc1111', '#ff8a78', None)
e.solid(e.ell(23, 15, 7, 4), '#7c3d17', '#b5622e', None)

# ---------------------------------------------------------------- Memory: one drawer of the wall, and the one that is pulled out (behind the card, and in front of it)
def drawer(s, x, y, w, h, up=False):
    s.solid(s.box(x + 1, y + 1, w - 2, h - 2), '#6a40dc' if up else '#5a34c8', '#a98cff' if up else '#8a68f0', '#3a1c94')
    lw = w // 2 - 1; lx = x + (w - lw) // 2; s.solid(s.box(lx, y + 4, lw, h // 3), CREAM, None, None); s.dots([(lx + 2, y + 5 + h // 9)], '#8a6a9a', lw - 5, 1)
    s.solid(s.box(x + w // 2 - 3, y + h - 6, 7, 2), '#ffcc00', '#fff3b0', None)
d = S('drawer', 31, 18); drawer(d, 0, 0, 31, 18)
d = S('drawer-in', 39, 14); d.solid(d.poly([(5, 1), (34, 1), (38, 14), (1, 14)]), '#1c0a4a', None, None)
for i in range(5): d.solid(d.box(8 - i, 3 + 2 * i, 23 + 2 * i, 11 - 2 * i), [CREAM, '#ffd9b0'][i % 2], None, None, rim='#3a1c94'); d.dots([(10 + (i * 7) % 15, 2 + 2 * i)], ['#ff5a1f', '#33ccff', '#ffcc00', '#ff3388', '#88ff66'][i], 5, 2)
d = S('drawer-front', 39, 22); drawer(d, 0, 0, 39, 22, True)

k = S('lock', 15, 17); k.solid(k.box(4, 1, 7, 9, 2) & ~k.box(6, 3, 3, 7), '#cfd6ea', WHITE, None); k.solid(k.box(1, 8, 13, 8, 1), '#ffcc00', '#fff3b0', '#c98a00'); k.dots([(7, 10)], RIM, 2, 4)

# ---------------------------------------------------------------- Builds: a lamp over them, and four things in a box of 32 by 32. Each has a second picture, for when it is picked up
l = S('lamp', 40, 17); l.put(l.box(19, 0, 2, 6), RIM); l.solid(l.box(16, 4, 8, 3), '#5a4c80', '#8a7ab8', None); l.solid(l.poly([(14, 7), (26, 7), (39, 15), (1, 15)]), '#ff5a1f', '#ffb08a', '#b0340a'); l.solid(l.box(14, 14, 12, 2), '#fff3b0', None, None)
def things(k):
    s = S(f'translator{k}', 32, 32)                                             # two bubbles out of one phone
    s.solid(s.box(10, 9, 13, 22, 1), '#ff3388', '#ff9ac4', '#b01255'); s.put(s.box(12, 12, 9, 14), '#2a0a24'); s.dots([(15, 28)], CREAM, 3, 1)
    a, z = (CREAM, '#33ccff') if k == 1 else ('#33ccff', CREAM)
    m = s.box(1, 1, 15, 12, 1) | s.box(10, 13, 3, 1) | s.box(11, 14, 2, 1); s.solid(m, a, None, None)
    m = s.box(17, 14, 14, 12, 1) | s.box(18, 26, 3, 1) | s.box(18, 27, 2, 1); s.solid(m, z, None, None)
    A = [(7, 3), (7, 4), (6, 5), (8, 5), (6, 6), (8, 6), (5, 7), (6, 7), (7, 7), (8, 7), (9, 7), (5, 8), (9, 8), (4, 9), (10, 9)]; B = [(6, 2), (3, 4), (4, 4), (5, 4), (6, 4), (7, 4), (8, 4), (9, 4), (4, 5), (8, 5), (5, 6), (7, 6), (6, 7), (5, 8), (7, 8), (3, 9), (4, 9), (8, 9), (9, 9)]
    one, two = (A, B) if k == 1 else (B, A); s.dots([(x + 1, y + 1) for x, y in one], RIM); s.dots([(x + 17, y + 14) for x, y in two], RIM)
    s = S(f'party{k}', 32, 32)                                                  # one phone in the middle of a table, players around it
    s.solid(s.ell(16, 19, 15, 11.5), '#0a8a52', '#3fd08a', '#04593a'); s.solid(s.box(11, 11, 10, 15, 1), '#fff6df', WHITE, '#bdb4a2'); s.put(s.box(12, 13, 8, 10), ['#8866ff', '#ff3388'][k - 1])
    q = [(14, 14), (15, 14), (16, 14), (17, 15), (16, 16), (15, 17), (15, 18), (15, 20)] if k == 1 else [(13, 15), (14, 15), (17, 15), (18, 15), (13, 18), (14, 19), (15, 20), (16, 20), (17, 19), (18, 18)]; s.dots(q, CREAM)
    for i, (x, y, f, l, r) in enumerate([(3, 9, '#cc1111', '#ff8a78', '#7a0a0a'), (23, 9, '#3355ff', '#9ab0ff', '#1a32b8'), (3, 21, '#ffcc00', '#fff3b0', '#c98a00'), (23, 21, '#ff8a1f', '#ffc485', '#b34c06')]):
        y -= 3 if k == 2 and i in (0, 3) else 0; s.solid(s.ell(x + 3, y + 2, 2.6, 2.6) | s.poly([(x + 2, y + 3), (x + 4, y + 3), (x + 6, y + 8), (x, y + 8)]), f, l, r, d=1)
    s = S(f'map{k}', 32, 32)                                                    # a map in three folds, and the fog on it
    for i, (x, up) in enumerate([(1, 0), (11, 2), (21, 0)]):
        s.solid(s.poly([(x, 5 + up), (x + 10, 7 - up), (x + 10, 29 - up), (x, 27 + up)]), ['#e6cf95', '#f6e6b8', '#e6cf95'][i], None, None)
    land = s.poly([(4, 10), (12, 9), (20, 12), (28, 9), (28, 22), (21, 25), (12, 22), (4, 23)]); s.put(land, '#7fbf5a'); s.put(s.poly([(4, 17), (11, 15), (18, 20), (28, 17), (28, 19.5), (18, 22.5), (11, 17.5), (4, 19.5)]), '#3a8ae0')
    for x, y in ((7, 13), (9, 12), (15, 14)): s.dots([(x, y)], '#2f7a3a', 2, 2)
    s.dots([(6, 21), (8, 20), (10, 19), (13, 19), (15, 17), (17, 16), (19, 15)], '#cc1111', 1, 1); s.dots([(22, 12), (24, 12), (23, 13), (22, 14), (24, 14)], '#cc1111')
    if k == 1: s.put(s.ell(24, 14, 6, 5) | s.ell(20, 19, 5, 4) | s.ell(27, 20, 3, 4), '#8d84a8'); s.put(s.ell(23, 13, 4, 2.6) | s.ell(19, 18, 3, 2), '#b7b0cc')
    s = S(f'console{k}', 32, 32); W, G = '#dfeaff', '#7fa2ff'                    # not built yet: a drawing on blue paper
    s.solid(s.box(1, 2, 30, 28), '#1f43c8', '#5b7cf0', '#132c8c'); [s.put(s.box(x, 4, 1, 24), '#2c52dc') for x in range(6, 30, 5)]; [s.put(s.box(3, y, 26, 1), '#2c52dc') for y in range(7, 28, 5)]
    for m in (s.box(7, 5, 18, 11), s.box(5, 18, 22, 9)): s.put(m, W); s.put(m & move(m, 1, 0) & move(m, -1, 0) & move(m, 0, 1) & move(m, 0, -1), '#1f43c8')
    s.dots([(8, 16), (22, 16)], W, 2, 2); s.dots([(8, 22), (7, 23), (8, 24), (9, 23), (8, 23), (20, 22), (23, 23)], W); s.dots([(13, 21)], G, 5, 3)
    if k == 2: s.put(s.box(9, 7, 14, 7), '#0c1c5c'); s.dots([(12, 9), (13, 8), (14, 9), (15, 10), (16, 9), (17, 8), (18, 9), (18, 10), (12, 10), (13, 11), (14, 12), (15, 12), (16, 12), (17, 11), (15, 13)], '#88ff66')
things(1); things(2)

# ---------------------------------------------------------------- Room and Chat: the one that builds and the one that checks. Their eyes are not in here, they look around
def robot(name, base, light, dark, lens):
    s = S(name, 34, 38)
    s.solid(s.box(16, 3, 2, 6), '#8a7fa0', None, None); s.solid(s.ell(17, 3, 2.4, 2.4), '#ffcc00' if lens else '#cc1111', '#fff3b0' if lens else '#ff9a8a', None)
    for x in (1, 30): s.solid(s.box(x, 14, 3, 7), dark, base, None)
    s.solid(s.box(9, 29, 16, 9, 1), dark, base, None); s.solid(s.box(5, 32, 3, 6), base, light, None); s.solid(s.box(26, 32, 3, 6), base, light, None)
    s.solid(s.box(4, 9, 26, 20, 3), base, light, dark); s.solid(s.box(7, 13, 20, 9, 1), '#120a1c', '#000000', '#3a2c50', d=1)
    s.dots([(12, 25)], RIM, 10, 1); s.dots([(11, 24), (22, 24)], RIM); s.dots([(12, 34), (15, 34), (18, 34)], ['#88ff66', '#ffcc00', '#33ccff'][0], 2, 2)
robot('builder', '#ff5a1f', '#ffb08a', '#b0340a', False); robot('checker', '#5a4a9c', '#a596e6', '#2e2360', True)

s = S('star', 11, 11); s.solid(s.poly([(5.5, .8), (7.1, 4), (10.4, 4.4), (8, 6.8), (8.7, 10.2), (5.5, 8.5), (2.3, 10.2), (3, 6.8), (.6, 4.4), (3.9, 4)]), '#ff3388', None, None)    # on the jobs
s = S('clock', 11, 11); s.solid(s.ell(5.5, 5.5, 4.5, 4.5), WHITE, None, '#bdb4a2', d=1); s.dots([(5, 2), (5, 3), (5, 4), (5, 5), (6, 5), (7, 5)], RIM)
s = S('lens', 11, 11); s.solid(s.line(7, 7, 9, 9, 1), '#b5622e', None, None); s.solid(s.ell(4.5, 4.5, 3.6, 3.6), '#7ad8ff', WHITE, None); s.dots([(3, 3)], WHITE, 2, 1)

# ---------------------------------------------------------------- Meal: a plate, its silver cover, six dishes in a box of 74 by 38
p = S('plate', 116, 11); p.solid(p.poly([(1, 1), (115, 1), (104, 7), (12, 7)]), '#fff6df', WHITE, '#c9bda2'); p.solid(p.box(38, 7, 40, 3), '#c9bda2', None, '#9a8f76', d=1); p.put(p.box(9, 3, 98, 1), '#ffffff')
v = S('cover', 104, 55); dome = v.ell(52, 48, 45, 38) & v.box(0, 0, 104, 48)
v.solid(v.ell(52, 6, 5, 4.5), '#cfd6ea', WHITE, '#8b96b8'); v.solid(dome, '#c3cce4', None, None)
v.put(dome & ~v.ell(41, 52, 46, 40), '#97a3c4'); v.put(dome & ~v.ell(46, 51, 46, 40.5), '#75809f')
v.put(dome & v.ell(46, 51, 38, 32) & ~v.ell(50, 52, 35, 29) & v.box(0, 0, 46, 42), WHITE)
v.solid(v.box(3, 48, 98, 5, 1), '#e8edfa', WHITE, '#9aa5c4')

for k in (0, 1):                                                                # steam, two pictures that take turns
    m = S(f'steam{k + 1}', 38, 15)
    for x, h in ((3, 12), (17, 15), (31, 11)):
        for y in range(h): m.dots([(x + [0, 1, 2, 2, 1, 0][(y + k * 3) % 6], 14 - y)], '#ffc2da' if y < h - 4 else '#ff8ebb', 3, 1)
def dish(name): return S(name, 74, 38)
s = dish('pancakes')                                                            # four, butter, syrup
for i, x in enumerate((9, 12, 8, 11)): s.solid(s.box(x, 30 - 7 * i, 53, 7, 2), '#eaa43e', '#ffdc92', '#a8601a', l=2)
s.put(s.box(15, 9, 44, 2, 1), '#7a2c08'); [s.put(s.box(x, 10, 3, n, 0), '#7a2c08') for x, n in ((15, 9), (24, 5), (36, 14), (47, 7), (55, 11))]; s.dots([(18, 9)], '#c86a2a', 9, 1); s.dots([(24, 11), (36, 11)], '#c86a2a', 1, 3)
s.solid(s.box(29, 4, 14, 6, 1), '#fff1a0', WHITE, '#e0b83a')
s = dish('eggs')                                                                # two of them on toast
s.solid(s.poly([(9, 22), (65, 22), (70, 36), (4, 36)]), '#f3b768', '#ffe0ae', '#a85f22'); s.solid(s.box(4, 33, 66, 5, 1), '#b5662c', '#d98f4e', '#7c3d17')
s.solid(s.ell(24, 22, 17, 7) | s.ell(33, 25, 9, 5) | s.ell(12, 25, 6, 4), WHITE, None, '#cfd6ea'); s.solid(s.ell(51, 21, 15, 7) | s.ell(60, 25, 7, 4), WHITE, None, '#cfd6ea')
for x, y in ((24, 17), (50, 16)): s.solid(s.ell(x, y, 8, 6), '#ffb000', '#ffe27a', '#d97a00'); s.dots([(x - 4, y - 3)], WHITE, 3, 1); s.dots([(x - 5, y - 2)], WHITE, 1, 2)
s = dish('burger')
s.solid(s.box(11, 31, 52, 6, 2), '#e08a2e', '#ffc46a', '#a85a14'); s.solid(s.box(9, 25, 56, 6, 2), '#6a2f14', '#94502a', '#421a08'); s.solid(s.box(10, 22, 54, 3), '#ffcc00', '#fff3b0', None); s.solid(s.poly([(24, 24), (40, 24), (32, 31)]), '#ffcc00', None, '#e0a000', only=s.box(0, 25, 74, 13))
s.solid(s.box(12, 19, 50, 3), '#e2352a', '#ff8a78', None); wave = s.box(8, 16, 58, 2)
for i, x in enumerate(range(8, 64, 5)): wave |= s.box(x, 18, 4 if i % 2 else 3, 1 + i % 2)
s.solid(wave, '#5fcf4a', '#b4f59a', None); s.solid(s.ell(37, 16, 27, 14) & s.box(0, 0, 74, 16), '#e08a2e', None, '#b0601a', d=3); s.put(s.ell(37, 16, 27, 14) & ~s.ell(39, 18, 27, 14) & s.box(0, 0, 50, 14), '#ffc46a')
s.dots([(26, 6), (34, 4), (43, 6), (21, 10), (31, 9), (39, 10), (49, 10)], '#fff1c8', 2, 1)
s = dish('ramen')
s.put(s.line(44, 14, 70, 1, 2), RIM); s.put(s.line(45, 14, 71, 1, 1), '#e08a4e'); s.put(s.line(50, 16, 73, 6, 2), RIM); s.put(s.line(51, 16, 73, 6, 1), '#e08a4e')
s.solid(s.box(20, 8, 11, 12), '#1f4a34', '#3a7a58', '#10291d'); s.solid(s.ell(37, 17, 31, 5), '#f0a23c', '#ffd48a', None); s.solid(s.poly([(5, 18), (69, 18), (62, 29), (50, 36), (24, 36), (12, 29)]), '#f8f1de', None, '#c9bda2', d=4)
s.put(s.box(6, 21, 62, 3) & (s.a[..., 3] > 0) & (s.a[..., 0] > 100), '#cc1111'); s.dots([(x, 22) for x in range(9, 66, 4)], '#fff6df', 2, 1)
for x in range(12, 60, 6): s.put(s.box(x, 15 + (x // 6) % 2, 5, 1), '#ffe9a8'); s.put(s.box(x + 2, 17 - (x // 6) % 2, 5, 1), '#ffe9a8')
s.solid(s.ell(40, 14, 7, 4.6), WHITE, None, '#cfd6ea', d=1); s.solid(s.ell(40, 14, 3.4, 2.4), '#ffb000', '#ffe27a', None, rim=None); s.dots([(52, 16), (55, 14), (50, 14), (57, 17), (33, 18)], '#5fcf4a', 2, 1)
s = dish('tacos')
for x, y in ((0, 14), (48, 14), (24, 11)):
    k = s.box(0, 0, 74, 36); r = 12.5 if y == 14 else 13.5; cx = x + 13
    top = s.ell(cx, y + 23, r, r + 8); s.solid(top & k, '#5fcf4a', '#b4f59a', '#2f8a34'); s.dots([(cx - 7, y + 6), (cx + 1, y + 2), (cx + 6, y + 8)], '#e2352a', 4, 3); s.dots([(cx - 2, y + 4), (cx + 4, y + 5), (cx - 9, y + 11)], '#fff1a0', 3, 2)
    s.solid(s.ell(cx, y + 24, r, r + 3) & k, '#ffc23c', '#ffec9e', '#c87f0c'); s.dots([(cx - 5, y + 15), (cx + 3, y + 13), (cx - 1, y + 19), (cx + 6, y + 18)], '#e09a1c', 2, 1)
s = dish('pizza')
s.solid(s.ell(37, 28, 35, 9), '#b5662c', '#d98f4e', '#7c3d17'); s.solid(s.ell(37, 24, 35, 9.5), '#e9a24a', '#ffd48a', '#b5662c', d=1); s.solid(s.ell(37, 23.5, 30, 7), '#ffd84a', '#fff1a0', '#e0a000', rim='#cc3a12', d=1)
for x, y in ((18, 22), (31, 19), (46, 20), (57, 24), (27, 26), (42, 27)): s.solid(s.ell(x, y, 5, 2.2), '#cc2211', '#ff7a5e', '#8a0f08', rim='#8a0f08', d=1)
s.dots([(22, 19), (38, 23), (51, 26), (36, 28), (13, 25)], '#2f8a34', 3, 1)

# ---------------------------------------------------------------- the project board: what has no picture yet
s = S('phone', 30, 46); s.solid(s.box(1, 1, 28, 44, 2), '#f2382c', '#ff8a78', '#a01a11'); s.put(s.box(4, 6, 22, 32), '#0a0405'); s.put(s.box(4, 6, 22, 12), '#ff5a4c')
s.dots([(6, 8), (6, 15)], '#140303', 13, 1); s.dots([(8, 10), (12, 9), (10, 11), (8, 13), (13, 11), (12, 13)], '#140303', 3, 1); s.dots([(6, 21)], CREAM, 9, 2); s.dots([(6, 24)], CREAM, 15, 3)
for x, y, f in ((6, 29, '#88ff66'), (16, 29, '#ffcc00'), (6, 34, '#ff5a4c'), (16, 34, '#8a7a7a')): s.put(s.box(x, y, 8, 4), '#2a1614'); s.dots([(x + 1, y + 1)], f, 2, 2)
s.solid(s.box(13, 41, 4, 1), RIM, None, None, rim=None)
s = S('bell', 47, 30); s.solid(s.box(17, 13, 13, 4), '#cfd6ea', WHITE, '#8b96b8', d=1)
for i, (x, h, f, l, r) in enumerate([(12, 28, '#cc1111', '#ff8a78', '#7a0a0a'), (6, 22, '#3355ff', '#9ab0ff', '#1a32b8'), (1, 14, CREAM, WHITE, '#bdb4a2')]):
    for X in (x, 47 - x - 5): s.solid(s.box(X, 15 - h // 2 + 1, 5, h - 2, 1), f, l, r, d=1)
s = S('jar', 30, 40); s.solid(s.box(5, 1, 20, 6, 1), '#cc1111', '#ff8a78', '#7a0a0a'); s.solid(s.box(7, 7, 16, 3), '#a7f0cd', None, None); g = s.box(2, 10, 26, 29, 3); s.solid(g, '#7fe3b4', '#d9ffee', '#3fae7c')
for x, y in ((3, 28), (11, 29), (19, 28), (7, 21), (15, 22), (11, 15)): s.solid(s.ell(x + 4, y + 4, 4, 4), '#ffcc00', '#fff3b0', '#d08a00', d=1); s.dots([(x + 3, y + 3)], '#a86400', 1, 3)
s.dots([(4, 14)], WHITE, 1, 12)
s = S('set', 50, 42); s.put(s.line(13, 1, 23, 10, 1) | s.line(36, 1, 26, 10, 1), RIM); s.solid(s.box(1, 10, 48, 28, 2), '#ff8a1f', '#ffc485', '#b34c06'); s.solid(s.box(5, 14, 32, 20, 1), '#23358f', None, None)
s.solid(s.box(8, 38, 4, 3), '#7c3d17', None, None); s.solid(s.box(38, 38, 4, 3), '#7c3d17', None, None); s.solid(s.ell(43, 18, 2.6, 2.6), CREAM, None, None); s.dots([(40, 25), (40, 28), (40, 31)], '#8a3a06', 6, 1)
v = s.box(5, 14, 32, 20); s.put(s.box(5, 14, 32, 7), '#182668'); s.put(s.ell(21, 24, 9, 8.6) & v, '#fff1a0'); s.dots([(8, 17), (12, 20), (33, 17), (35, 24)], CREAM)
s.put(s.ell(21, 30, 6, 7) & v | s.box(17, 20, 9, 6) | s.box(17, 18, 2, 3) | s.box(24, 18, 2, 3), '#0a0712'); s.dots([(19, 22), (23, 22)], '#88ff66'); s.put(s.box(5, 31, 32, 3), '#0a0712')
s = S('cork', 50, 41); s.solid(s.box(1, 1, 48, 39), '#b5622e', '#e08a4e', '#7c3d17'); s.solid(s.box(4, 4, 42, 33), '#eec088', '#c9925a', None); s.dots([(18, 5), (32, 5)], '#c9925a', 1, 32)
for x, y, f in ((6, 7, CREAM), (6, 21, CREAM), (20, 7, '#ffcc00'), (34, 7, '#88ff99'), (34, 21, '#88ff99')): s.solid(s.box(x, y, 10, 10), f, None, None); s.dots([(x + 4, y - 1)], '#cc1111', 3, 2); s.dots([(x + 2, y + 4), (x + 2, y + 6)], '#5a4a40', 6, 1)
s = S('files', 39, 42); a, b = SHEET['drawer-in'], SHEET['drawer-front']; s.solid(s.box(9, 1, 21, 18), CREAM, None, None); s.dots([(12, 5)], '#221155', 14, 1); s.dots([(12, 8), (12, 11)], '#8a6a9a', 9, 1)
for y0, k in ((8, a), (20, b)): m = k.a[..., 3] > 0; s.a[y0:y0 + k.h][m] = k.a[m]
s = S('tower', 34, 46); s.solid(s.box(3, 1, 27, 43, 1), '#5b7cf0', '#b3c4ff', '#2c46b0', d=3); [s.solid(s.box(6, y, 18, 4), '#3354cc', '#1f388f', None) for y in (5, 11)]; s.dots([(8, 7), (8, 13)], '#dfeaff', 6, 1)
s.solid(s.ell(15, 28, 7, 7), '#1f388f', '#132257', '#3c5ce0', d=1); s.dots([(11, 24), (18, 24), (11, 31), (18, 31), (14, 27)], '#8fa8ff', 2, 2); s.dots([(7, 39), (11, 39)], '#88ff66', 2, 2); s.dots([(15, 39)], '#ffcc00', 2, 2)
s = S('chip', 42, 42)
for i in range(6): [s.solid(m, '#ffcc00', '#fff3b0', None) for m in (s.box(8 + i * 5, 1, 2, 40), s.box(1, 8 + i * 5, 40, 2))]
s.solid(s.box(6, 6, 30, 30, 1), '#2c2440', '#5a4c80', '#17102a'); s.solid(s.box(12, 12, 18, 18, 1), '#88ff66', '#d8ffcc', '#3cae2a'); s.dots([(16, 18), (24, 18)], RIM, 2, 4); s.dots([(18, 25)], RIM, 6, 1)

# ---------------------------------------------------------------- all on one sheet, and the table of places
W, x, y, row, css = 256, 0, 0, 0, []
order = sorted(SHEET.items(), key=lambda k: -k[1].h); im = Image.new('RGBA', (W, 800))
for n, s in order:
    if x + s.w > W: x, y, row = 0, y + row, 0
    im.paste(Image.fromarray(s.a), (x, y)); css.append((n, f'.px-{n} {{ --w: {s.w}; --h: {s.h}; --x: {x}; --y: {y}; }}')); x += s.w; row = max(row, s.h)
im = im.crop((0, 0, W, y + row));
im.save(os.path.join(HUB, 'apps.png'))
open(os.path.join(HUB, 'apps.css'), 'w').write(f'''/* Where everything is on apps.png. Written by src/art/hub-apps.py: change that, not this. <i class="px px-coin"></i> is one coin, --d is the size of a dot, --z: 2 makes it twice as large. */
.px {{ --u: calc(var(--d) * var(--z, 1)); display: block; flex: none; width: calc(var(--w) * var(--u)); height: calc(var(--h) * var(--u)); background: url(apps.png) calc(var(--x) * var(--u) * -1) calc(var(--y) * var(--u) * -1) / calc({W} * var(--u)) auto no-repeat; image-rendering: pixelated; }}\n''' + '\n'.join(c for _, c in sorted(css)) + '\n')
print(im.size, im.mode, os.path.getsize(os.path.join(HUB, 'apps.png')), 'bytes,', len(css), 'things')
