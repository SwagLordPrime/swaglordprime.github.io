# The pictures of Mail, at true size: one pixel here is one dot on the page. python3 src/ch/contact/art.py [folder]
# (mail-title.png and mail-title-wide.png are older: "Mail" in Bowlby One, cleaned by hand.)
import sys, os
import numpy as np
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../images')
INK, CREAM, LIGHT, SHADE, DEEP, WHITE = '#16101c', '#ffeecb', '#fff8e6', '#eebf8d', '#b77a55', '#ffffff'
RED, RED2, DARK, FLOOR, RIM, FUR, LIME, LIME2 = '#ff4433', '#b8201c', '#0c0711', '#2b2038', '#55407c', '#33264a', '#c6f03f', '#8fbf1f'
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

class Art:
    def __init__(s, w, h): s.w, s.h = w, h; s.a = np.zeros((h, w, 4), np.uint8); s.Y, s.X = np.mgrid[0:h, 0:w].astype(float); s.X += 0.5; s.Y += 0.5
    def put(s, m, c): s.a[m] = (*rgb(c), 255); return s
    def rect(s, x, y, w, h): return (s.X > x) & (s.X < x + w) & (s.Y > y) & (s.Y < y + h)
    def disc(s, cx, cy, r): return (s.X - cx) ** 2 + (s.Y - cy) ** 2 <= r * r
    def arch(s, x, y, d, low): r = d / 2; return (s.X > x) & (s.X < x + d) & (s.Y > y) & (s.Y < low) & ((s.Y >= y + r) | s.disc(x + r, y + r, r + 0.12))
    def img(s): return Image.fromarray(s.a)
def shift(m, dx, dy=0):
    o = np.zeros_like(m); h, w = m.shape; o[max(0, dy):min(h, h + dy), max(0, dx):min(w, w + dx)] = m[max(0, -dy):min(h, h - dy), max(0, -dx):min(w, w - dx)]; return o
grow = lambda m: m | shift(m, 1) | shift(m, -1) | shift(m, 0, 1) | shift(m, 0, -1)
edge = lambda m: m & ~(shift(m, 1) & shift(m, -1) & shift(m, 0, 1) & shift(m, 0, -1))
def rows(text, key): # a small drawing typed in letters
    t = [l for l in text.strip('\n').split('\n')]; w = max(map(len, t)); a = Art(w, len(t))
    for y, l in enumerate(t):
        for x, c in enumerate(l):
            if c in key: a.a[y, x] = (*rgb(key[c]), 255)
    return a.img()
def side_by_side(ims):
    w, h = max(i.width for i in ims), max(i.height for i in ims); o = Image.new('RGBA', (w * len(ims), h))
    for k, i in enumerate(ims): o.alpha_composite(i, (k * w, 0))
    return o
def save(im, name): im.quantize(32, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(OUT, name)); print(name, im.size)

def box(D, H, L, tip, rim):
    """The mailbox in evening light, its mouth towards us: D x H is the front, L how far it goes back, tip the open door under it"""
    c = Art(D + L + 2, H + tip + 3); low = 1 + H; A = c.arch(1, 1, D, low); S = A.copy()
    for k in range(L + 1): S |= shift(A, k)
    side = S & ~A; t = (c.Y - 1) / H
    c.put(grow(S), INK).put(side, CREAM).put(side & (t < 0.16), LIGHT).put(side & (t > 0.055) & (t < 0.055 + 3 / H), WHITE).put(side & (t > 0.58), SHADE).put(side & (c.Y > low - 5), DEEP)
    for k, col in ((rim + 3, DEEP), (rim + 5, LIGHT)): # the seam behind the front plate
        e = edge(shift(A, k)) & side & (c.X > k + 1 + D / 2) & (c.Y < low - 5) & (c.Y > 3); c.put(e & (t < 0.58) if col == LIGHT else e, col)
    for x in (D + 14, D + L - 14): # two rivets
        r = c.rect(x, low - 14, 3, 3); c.put(r, DEEP).put(c.rect(x, low - 14, 2, 1), LIGHT)
    c.put(A, LIGHT).put(edge(A) & (c.X > D / 2) & (c.Y > 2), INK); c.put(A & (c.X < 1 + rim) & (c.Y > 1 + D / 2), WHITE)
    I = c.arch(1 + rim, 1 + rim, D - 2 * rim, low - rim); c.put(grow(I) & A, INK).put(I, DARK); wall = I & ~shift(I, -5, 0) & (c.Y < low - rim - H * 0.12); c.put(wall, FLOOR) # the wall of the box, seen a little from the left
    c.put(I & (c.Y > low - rim - H * 0.12), FLOOR); c.put(I & (c.Y > low - rim - H * 0.12) & (c.Y < low - rim - H * 0.12 + 1), RIM)
    r = D / 2 - rim + 1; k = (c.Y - low - tip * 0.45) / (tip * 0.55); T = (c.Y > low - 1) & (c.Y < low + tip) & (abs(c.X - 1 - D / 2) < r) & ((c.Y < low + tip * 0.45) | (((c.X - 1 - D / 2) / (r + 0.1)) ** 2 + np.clip(k, 0, None) ** 2 <= 1.02))
    c.put(grow(T) & (c.Y > low - 1), INK).put(T, CREAM).put(T & (c.Y < low + 1), INK).put(T & (c.Y > low + 1) & (c.Y < low + 3), LIGHT).put(T & ~shift(T, 0, -3) & (c.Y > low + tip * 0.3), SHADE)
    return c.img()
def flag(n, w, h, st, how):
    """n is the length of the arm, w x h the flag, st how thick the arm is. It turns around the middle of the picture. Down it points to the back of the box"""
    R = n + 3; c = Art(2 * R + 1, 2 * R + 1); o = R; X, Y = c.X - o - 0.5, c.Y - o - 0.5
    if how == 'up': arm, f, dim = c.rect(o - st // 2, o - n, st, n), c.rect(o - st // 2, o - n, w, h), c.rect(o - st // 2, o - n + h - 3, w, 3)
    elif how == 'down': arm, f, dim = c.rect(o, o - st // 2, n, st), c.rect(o + n - h, o - st // 2, h, w), c.rect(o + n - h, o - st // 2, 3, w)
    else: # half way, 45 degrees
        u, v = (X - Y) / 2 ** 0.5, (X + Y) / 2 ** 0.5; arm = (u > 0) & (u < n) & (abs(v) < st / 2 + 0.2); f = (u > n - h) & (u < n) & (v > -st / 2) & (v < w - st / 2); dim = (u > n - h) & (u < n - h + 3) & (v > st / 2) & (v < w - st / 2)
    p = X ** 2 + Y ** 2 <= (st * 0.95) ** 2; c.put(grow(arm | f | p), INK).put(arm | f, RED).put(dim, RED2).put(p, LIGHT); return c.img()
def letter(w=50, h=36): # the envelope, seen from behind: the flap, the seal, and room for two words under it
    c = Art(w, h); c.put(c.rect(0, 0, w, h), INK).put(c.rect(1, 1, w - 2, h - 2), LIGHT).put(c.rect(1, h - 3, w - 2, 2), SHADE); m = w / 2
    for x in range(1, w - 1): k = 1 - abs(x + 0.5 - m) / (m - 1); y = 1 + round(k * 14); c.a[y, x] = (*rgb(INK), 255); c.a[1:y, x] = (*rgb(CREAM), 255)
    s = c.rect(m - 4, 10, 8, 8); c.put(s & ~((abs(c.X - m) > 3) & (abs(c.Y - 14) > 3)), RED).put(c.rect(m - 2, 12, 4, 4), RED2).put(c.rect(m - 3, 11, 2, 1), '#ff8a6a'); return c.img()
def eye(n):
    c = Art(n, n); m = c.disc(n / 2, n / 2, n / 2 - 0.1); return c.put(m, LIME).put(m & ~shift(m, 0, -2) & (c.Y > n / 2), LIME2).img()
def pupil(n, g):
    c = Art(n, n); m = c.disc(n / 2, n / 2, n / 2 + 0.1); return c.put(m, INK).put(c.rect(2, 2, g, g) & m, LIGHT).put(c.rect(n - 3 - g // 2, n - 3 - g // 2, g // 2, g // 2), LIGHT).img()
def shut(n, up): # the eye closed: one curved line, and the other way round when it is pleased
    c = Art(n, n); k = np.round(((c.X - n / 2) / (n / 2)) ** 2 * n * 0.26); y = n // 2 - 1 + k if up else n // 2 + 2 - k; return c.put((c.Y > y) & (c.Y < y + 2), LIME).img()

def furry(c, m, lines): # fur: ink, with a thin light along every edge, and a line between two toes
    c.put(m, INK).put(edge(m), RIM)
    for x, y, h in lines: c.put(c.rect(x, y, 1, h) & m, RIM)
    return c.img()
def mitt(up): # one paw over the edge, toes down. Its arm goes straight back into the dark, so there is none to be seen. up: lifted off the edge, the toes spread
    c = Art(19, 14); m = ((c.X - 9.5) / 8.6) ** 2 + ((c.Y - 6) / 5.8) ** 2 <= 1
    for x, y in ((4, 8.7), (9.5, 9.9), (15, 8.7)): m |= c.disc(x + (x > 10) * up - (x < 9) * up, y, 3.6)
    return furry(c, m, ((6, 8, 5), (12, 8, 5)))
def tap(): # the paw that comes round the edge of the box, to the left: over the rim, then down onto the sheet. Its arm is lost in the dark behind
    c = Art(46, 24); m = np.zeros((24, 46), bool); at = lambda t: ((1 - t) ** 2 * 50 + 2 * t * (1 - t) * 17 + t * t * 9, (1 - t) ** 2 * 7 + 2 * t * (1 - t) * 3 + t * t * 12)
    for t in np.linspace(0, 1, 70): m |= c.disc(*at(t), 5.4)
    m |= ((c.X - 8.5) / 7.6) ** 2 + ((c.Y - 13) / 6.6) ** 2 <= 1
    for x, y in ((3.8, 16.4), (9, 18.4), (14, 16.4)): m |= c.disc(x, y, 3.6)
    furry(c, m, ((6, 16, 5), (11, 16, 5))); e = edge(m)
    c.put(m & ~e & (c.X > 27 + np.floor(c.Y) % 2), DARK) # in the dark it is as dark as the dark, and it ends before the whiskers
    for x, col in ((25, '#3a2d56'), (29, '#241b38'), (32, DARK)): c.put(e & (c.X > x), col)
    c.a[:, 34:] = 0; return Image.fromarray(c.a[:, :40])
def face(D, ex, ex2, en, ey): # what the eyes leave out: two ears, a nose, a few whiskers. In the same dots as the box
    c = Art(D + 2, ey + en + 16); m = D / 2; low = ey + 1
    for s in (-1, 1):
        o = m + s * (ex2 - ex) / 2; tip = o + s * 1.5; k = (c.Y - (ey - 12)) / 12.0; ear = (c.Y > ey - 12) & (c.Y < low) & (c.X > tip + (o - 6.5 - tip) * k) & (c.X < tip + (o + 6.5 - tip) * k)
        c.put(ear, INK).put(edge(ear) & (c.Y < low - 1), RIM); inner = shift(ear, 0, 4) & ear & ~edge(ear) & ~shift(edge(ear), 0, 1); c.put(inner & shift(inner, 1) & shift(inner, -1), '#6b4a78')
        for y, d in ((ey + en + 3, 0), (ey + en + 6, 1)): x0, x1 = sorted((m + s * 9, m + s * 18)); c.put((c.Y > y) & (c.Y < y + 1) & (c.X > x0) & (c.X < x1), '#7a6a9c')
    y = ey + en + 1; n = (c.Y > y) & (c.Y < y + 4) & (abs(c.X - m) < 4 - np.floor(c.Y - y)); c.put(n, '#ff9db0').put(n & (c.Y > y + 2), '#e0607c'); return c.img()
def icons(): # what I can do for you: an answer with its page, a drawer that remembers, a small tool with a tick
    page = rows("""
.kkkkkkkkkkkk.....
.kwwwwwwwwwwkk....
.kwddddddwwwkck...
.kwwwwwwwwwwkkkk..
.kwdddddddwwwwwk..
.kwwwwwwwwwwwwwk..
.kyyyyyyyyyyyywk..
.kyyddddddddyywk..
.kyyyyyyyyyyyywk..
.kwwwwwwwwwwwwwk..
.kwdddddddddwwwk..
.kwwwwwwwwwwwwwk..
.kwdddddrrrrrrrr..
.kwwwwwwrrrwrwrr..
.kwwwwwwrrrwrwrr..
.kwwwwwwrrrwwwrr..
.kccccccrrrrrwrr..
.kkkkkkkrrrrrwrr..
........rrrrrrrr..""", {'k': INK, 'w': LIGHT, 'd': DEEP, 'y': '#ffd060', 'c': SHADE, 'r': RED, ' ': LIGHT})
    drawer = rows("""
..................
....kkkkkkkk......
...kwwwwwwwwk.....
...kwddddddwkkk...
..kkkkkkkkkkwwk...
..kyyyyyyyykddk...
..kyddddddykwwkk..
.kkkkkkkkkkkkkkkk.
.klllllllllllllsk.
.klssssssssssssdk.
.klsssskkkkssssdk.
.klssskwwwwksssdk.
.klssskkkkkksssdk.
.klssssssssssssdk.
.klssssssssssssdk.
.ksddddddddddddDk.
.kkkkkkkkkkkkkkkk.""", {'k': INK, 'w': LIGHT, 'd': DEEP, 'y': '#ffd060', 'l': LIGHT, 's': SHADE, 'D': DEEP})
    tick = rows("""
...............kk.
..............kggk
.kkkkkkkkkkk.kgggk
.kwwwwwwwwwkkgggk.
.kwwwwwwwwwkgggk..
.kwwwwwwwwkgggkk..
.kwkkwwwwkgggkwk..
.kkggkwwkgggkwwk..
.kgggkkkgggkwwwk..
.kkgggkgggkwwwwk..
.kwkgggggkwwwwwk..
.kwwkgggkwwwwwwk..
.kwwwkgkwwwwwwwk..
.kwwwwkwwwwwwwwk..
.kwwwwwwwwwwwwwk..
.kccccccccccccck..
.kkkkkkkkkkkkkkk..""", {'k': INK, 'w': LIGHT, 'g': '#2fa36b', 'c': SHADE})
    return side_by_side([page, drawer, tick])

def sky(W=640, H=118, ground=24):
    """The evening: bands from mint to orange, hills, a few houses with their lights on, the ground. It repeats sideways"""
    c = Art(W, H); hz = H - ground; rnd = np.random.default_rng(7); x = np.arange(W); wave = lambda *p: sum(a * np.sin(2 * np.pi * (x * k / W) + f) for a, k, f in p)
    bands = [('#a5e3c4', 80), ('#cbe8b2', 64), ('#f6e29a', 49), ('#ffc277', 35), ('#ff9a62', 21), ('#ff7752', 9)]
    for col, up in bands:
        top = hz - up; c.put(c.Y > top, col)
        for _ in range(16): # long thin clouds where two bands meet
            w = int(rnd.integers(14, 58)); a = int(rnd.integers(0, W)); y = top - int(rnd.integers(1, 5)); u = (np.floor(c.X) - a) % W
            c.put((u < w) & (c.Y > y) & (c.Y < y + 1), col); c.put((u > 4) & (u < w - 6) & (c.Y > y + 1) & (c.Y < y + 2), col)
    sun = c.disc(W / 2 + 46, hz - 3, 17); c.put(sun & (c.Y < hz), '#fff0ae')
    far = hz - np.round(7 + wave((3, 5, 0.4), (2, 11, 1.9), (1.2, 23, 0.2))); c.put(c.Y > far[None, :], '#d0525a')
    near = hz - np.round(2.6 + wave((1.6, 7, 2.2), (1, 17, 0.7))); c.put(c.Y > near[None, :], '#7b3554')
    def house(px, w, h, roof, lights):
        b = hz - 1; m = c.rect(px, b - h, w, h + 1)
        for k in range(w // 2 + 1): m |= c.rect(px + k, b - h - min(k, roof), w - 2 * k, 1) if w - 2 * k > 0 else m
        c.put(m, '#4a2145')
        for lx, ly in lights: c.put(c.rect(px + lx, b - h + ly, 2, 2), '#ffd060')
    for px, w, h, roof, lights in ((W // 2 - 62, 15, 8, 6, ((3, 2), (9, 2))), (W // 2 - 44, 11, 12, 4, ((2, 3), (6, 3), (6, 7))), (W // 2 + 70, 17, 7, 7, ((3, 2), (11, 2))), (W // 2 + 146, 13, 11, 5, ((2, 3), (7, 3))), (W // 2 - 238, 13, 9, 5, ((3, 3),)), (W // 2 + 236, 13, 11, 5, ((3, 3), (8, 6))), (W // 2 - 282, 15, 7, 6, ((9, 2),))): house(px, w, h, roof, lights)
    c.put(c.Y > hz, '#1f6b66').put((c.Y > hz) & (c.Y < hz + 1), '#58b7a2').put(c.Y > hz + 5, '#195a58')
    for _ in range(90): # grass
        a = int(rnd.integers(0, W)); y = hz + int(rnd.integers(5, ground - 2)); h = int(rnd.integers(1, 4)); c.put(c.rect(a, y - h, 1, h), '#2f8d7f')
    return c.img()
def foot():
    c = Art(46, 11); c.put(c.rect(3, 8, 40, 2), '#114543').put(c.rect(8, 7, 30, 1), '#114543')
    for x, t, d in ((5, 3, -1), (8, 6, 0), (10, 8, 1), (12, 4, 1), (33, 5, -1), (35, 8, 0), (37, 6, 1), (40, 3, 1)): c.put(c.rect(x, 9 - t, 1, t), '#2f8d7f').put(c.rect(x + d, 8 - t, 1, 1), '#2f8d7f')
    return c.img()

if __name__ == '__main__':
    for tag, D, H, L, tip, rim, fl, e in (('', 58, 72, 80, 14, 4, (40, 20, 14, 3), (17, 11, 3)), ('-wide', 68, 88, 74, 17, 5, (54, 26, 18, 4), (21, 13, 4))):
        save(box(D, H, L, tip, rim), f'mail-box{tag}.png'); save(side_by_side([flag(*fl, f) for f in ('down', 'half', 'up')]), f'mail-flag{tag}.png')
        save(side_by_side([eye(e[0]), shut(e[0], False), shut(e[0], True)]), f'mail-eye{tag}.png'); save(pupil(e[1], e[2]), f'mail-pupil{tag}.png')
    save(side_by_side([mitt(0), mitt(1)]), 'mail-paw.png'); save(tap(), 'mail-tap.png'); save(face(60, 9, 34, 17, 23), 'mail-face.png'); save(face(70, 10, 39, 21, 27), 'mail-face-wide.png'); save(icons(), 'mail-do.png')
    save(letter(), 'mail-letter.png'); save(sky(), 'mail-sky.png'); save(foot(), 'mail-foot.png')
