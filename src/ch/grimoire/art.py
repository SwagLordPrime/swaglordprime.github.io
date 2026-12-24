"""The judge, his gavel, the stamps and the name, drawn straight onto the pixel grid.
   python3 src/ch/grimoire/art.py   →  images/grimoire-*.png  (one pixel here is one --dot on the page)
Needs Pillow and numpy, and fontTools with brotli for the letters. Shapes are polygons, so a part can be turned and drawn again
on the grid (the gavel's swing) instead of being turned afterwards. Shading is an engraver's: lines that swell.
On his own page (grimoire.html) he comes closer. There he is drawn anew on the same grid, K times as big: outlines twice as thick, the engraving as fine as ever."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); OUT = os.environ.get('OUT', f'{ROOT}/images'); SS = 8
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK, LEATHER, LDARK, LLIGHT, GOLD, GDARK, GLIGHT = map(hexa, ('#16101c', '#0d7350', '#08452f', '#25b87e', '#ffc22e', '#c97a10', '#fff1b0'))
WIG, WSHADE, WDEEP, ROBE, RLIGHT, RDEEP, RED = map(hexa, ('#fff6df', '#d2d8bf', '#8fa189', '#0f3a2b', '#1c6248', '#0a281e', '#e23a2e'))
WOOD, WDARK, WLIGHT, KEY = map(hexa, ('#c8741e', '#7a3c0c', '#f2b35c', '#00bb66'))
K, P = 1, 1   # how close he is, and how many dots a line has then
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16


class Art:
    def __init__(s, w, h):
        s.w, s.h = round(w * K), round(h * K); s.px = np.zeros((s.h, s.w, 4), np.uint8); s.T = None; s.J, s.I = np.mgrid[0:s.h, 0:s.w]; s.X = (s.I + 0.5) / K; s.Y = (s.J + 0.5) / K
    # shapes: lists of points, in pixels of him at K = 1 → which pixels they cover
    def poly(s, pts, need=0.5):
        if s.T: pts = [s.T(*p) for p in pts]
        im = Image.new('L', (s.w * SS, s.h * SS)); ImageDraw.Draw(im).polygon([(x * SS * K, y * SS * K) for x, y in pts], fill=255)
        return np.asarray(im).reshape(s.h, SS, s.w, SS).mean((1, 3)) >= 255 * need
    def ell(s, cx, cy, rx, ry, a0=0, a1=360):
        out = [] if a1 - a0 >= 360 else [(cx, cy)]
        for i in range(73): a = math.radians(a0 + (a1 - a0) * i / 72); out.append((cx + rx * math.cos(a), cy + ry * math.sin(a)))
        return s.poly(out)
    def box(s, x, y, w, h, cut=0):
        c = cut; return s.poly([(x + c, y), (x + w - c, y), (x + w, y + c), (x + w, y + h - c), (x + w - c, y + h), (x + c, y + h), (x, y + h - c), (x, y + c)])
    def line(s, pts, w=1):   # a stroke w pixels wide, a little more where he is closer
        im = Image.new('L', (s.w * SS, s.h * SS)); d = ImageDraw.Draw(im); q = [s.T(*p) for p in pts] if s.T else pts; q = [(x * SS * K, y * SS * K) for x, y in q]; w *= (1 + K) / 2; r = w * SS / 2
        d.line(q, fill=255, width=round(w * SS), joint='curve')
        for x, y in q: d.ellipse((x - r, y - r, x + r, y + r), fill=255)
        return np.asarray(im).reshape(s.h, SS, s.w, SS).mean((1, 3)) >= 118
    # paint
    def put(s, m, c): s.px[m] = c; return m
    def ink(s, m, c=INK, square=False):
        a = m
        for n in range(P):
            g = np.pad(a, 1); o = g[2:, 1:-1] | g[:-2, 1:-1] | g[1:-1, 2:] | g[1:-1, :-2]
            if square and not n: o |= g[2:, 2:] | g[:-2, :-2] | g[2:, :-2] | g[:-2, 2:]
            s.px[o & ~m] = c; a = a | o
    def shape(s, m, fill, line=INK, square=False): s.ink(m, line, square); s.put(m, fill); return m
    def hatch(s, m, dark, c, bend=0):   # dark: 0..1 for every pixel. Lines first, closer lines next, then they close up
        y = np.floor((s.Y + bend) * K).astype(int); x = s.I; r = y % 4
        need = np.select([r == 0, r == 2], [0.22, 0.48], np.where((x + (r == 3)) % 2 == 0, 0.72, 0.90)); s.px[m & (dark > need)] = c
    def dither(s, m, dark, c): t = BAYER[s.J % 4, s.I % 4]; s.px[m & (dark > t)] = c
    def over(s, o, x=0, y=0):
        for j in range(o.h):
            for i in range(o.w):
                if o.px[j, i, 3] and 0 <= j + y < s.h and 0 <= i + x < s.w: s.px[j + y, i + x] = o.px[j, i]


def save(name, a):
    u, i = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True); f = f'{OUT}/grimoire-{name}.png'
    im = Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8), 'P'); im.putpalette(u[:, :3].astype(np.uint8).tobytes()); im.save(f, transparency=bytes(u[:, 3].astype(np.uint8)), bits=1 if len(u) <= 2 else 2 if len(u) <= 4 else 4 if len(u) <= 16 else 8)
    print(f'grimoire-{name}.png {a.shape[1]}x{a.shape[0]} {len(u)} colours {os.path.getsize(f)} B')


step = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1)
blob = lambda X, Y, x, y, rx, ry: np.exp(-(((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2))

CURL = """...#####...
..#ooooo#..
.#oo###oo#.
#oo#ooo#oo#
#o#oo#oo#o#
#o#oo##o#o#
#o#oooo#os#
#oo####oos#
.#ooooooss#
..#osssss#.
...#####..."""
ROLL = """...#############...
.##ooooooooooooo##.
#oooo#########oooo#
#oo##ooooooooo##oo#
#oo#ooo####oooo#oo#
#oo#oooooo#oooo#os#
#oo##ooooo#ooo##ss#
#ooos#####ooosssss#
.##osssssssssssss#.
...#############..."""
STROKES = {CURL: [(8, 5), (8, 4), (7, 3), (6, 2), (4, 2), (3, 3), (2, 4), (2, 6), (3, 7), (6, 7), (7, 6), (6, 5), (5, 5), (5, 4)],   # the line in each of them, from outside in: closer up it is drawn, not typed
           ROLL: [(14, 6), (15, 5), (15, 4), (14, 3), (13, 2), (5, 2), (4, 3), (3, 4), (3, 5), (4, 6), (5, 7), (9, 7), (10, 6), (10, 4), (7, 4)]}
def dots(a, rows, x, y, key, flip=False):   # a small picture typed in as letters. Turned round, the line is mirrored but the shade stays on the right: there is one lamp
    if K > 1:
        w, h, t = rows.index('\n'), rows.count('\n') + 1, 1 / K; x, y = round(x * K) / K, round(y * K) / K; c = [(3, t), (1.2, 1.6), (t, 3.2)]
        m = a.shape(a.ell(x + w / 2, y + h / 2, w / 2 - t, h / 2 - t) if w == h else a.poly([(x + u, y + v) for u, v in c + [(u, h - v) for u, v in c[::-1]] + [(w - u, h - v) for u, v in c] + [(w - u, v) for u, v in c[::-1]]]), key['o'])
        n = round(1.1 * K); a.put(m & ~np.roll(m, (-n, -n), (0, 1)), key['s']); a.put(m & a.line([(x + (w - 1 - u if flip else u) + 0.5, y + v + 0.5) for u, v in STROKES[rows]], 1.1 * 2 / (1 + K) * (1 if K > 1.7 else 1.09)), key['#']); return
    for j, r in enumerate(rows.split('\n')):
        for i, c in enumerate(r[::-1] if flip else r):
            if c not in key or not (0 <= y + j < a.h and 0 <= x + i < a.w): continue
            if flip and c != '#': c = 's' if r[i] == 's' or (r[i] == '#' and i and r[i - 1] == 's') else 'o'
            a.px[y + j, x + i] = key[c]
HAIR = {'#': INK, 'o': WIG, 's': WSHADE}

# ── the judge: a law book in a wig. His face is a picture of its own, once for every way he looks ──
JW, JH, HX, HY = 124, 128, 14, -9; EYES = ((35, 51), (59, 51)); EW, EH = 9.0, 8.6   # the sheet he is on, and where the head's own 96 x 96 sits on it
def head():
    a = Art(96, 96); X, Y = a.X, a.Y
    a.shape(a.box(23, 32, 63, 60, 3), LDARK, square=True); a.hatch(a.box(23, 32, 63, 60, 3), step(70, 92, X) * 0.5 + step(84, 94, Y) * 0.3, INK)                  # the back cover
    leaf = a.shape(a.poly([(74, 30), (82, 34), (82, 88), (24, 88), (20, 84), (74, 84)]), WIG); a.put(leaf & (X > 74) & (a.I // P % 2 == 0), WDEEP); a.put(leaf & (Y > 84) & (a.J // P % 2 == 1), WDEEP)
    for y in (64, 77): a.shape(a.box(14, y - 4, 8, 8, 2), LEATHER, square=True); a.put(a.box(15, y - 3, 3, 2), LLIGHT)                                        # ribs down the spine
    cover = a.shape(a.poly([(24, 28), (72, 28), (74, 30), (74, 84), (72, 86), (20, 86), (18, 84), (18, 34)]), LEATHER, square=True)
    dark = 0.16 + 0.44 * step(46, 76, X) + 0.34 * step(66, 88, Y) + 0.55 * step(45, 34, Y) + 0.30 * blob(X, Y, 35, 50, 14, 11) + 0.30 * blob(X, Y, 59, 50, 14, 11) + 0.5 * blob(X, Y, 57, 66, 5, 8) - 0.55 * blob(X, Y, 26, 66, 7, 8) - 0.3 * blob(X, Y, 68, 66, 5, 7)
    a.hatch(cover, dark, LDARK, bend=2.2 * (1 - ((X - 46) / 28) ** 2) * np.sign(Y - 56) * step(0, 12, abs(Y - 56))); a.put(cover & (X < 20), LLIGHT); a.put(cover & (Y > 84), LDARK)
    a.put(a.line([(23, 40), (23, 72)], 1), LDARK)                                                                                                          # the hinge
    for x, sx in ((18, 1), (74, -1)):                                                                                                                     # brass corners: light on what looks up and left, shade on what looks down and right
        q = lambda u, v: (x + u * sx, 86 - v); m = a.shape(a.poly([q(-1, -1), q(13, -1), q(13, 3), q(9, 5), q(5, 9), q(3, 13), q(-1, 13)]), GOLD)
        a.put(m & (Y > 85), GDARK); a.put(m & (X > 73), GDARK); a.put(m & (X < 19), GLIGHT); slope = m & a.line([q(12, 2.2), q(8.4, 4.4), q(4.4, 8.4), q(2.2, 12)], 1.2); a.put(slope, GDARK if sx > 0 else GLIGHT)
        X0 = 20 if sx > 0 else 69; a.put((np.floor(X) >= X0) & (np.floor(X) < X0 + 3) & (np.floor(Y) >= 81) & (np.floor(Y) < 84), INK); a.put((np.floor(X) >= X0) & (np.floor(X) < X0 + 2) & (np.floor(Y) >= 81) & (np.floor(Y) < 83), GLIGHT)
    return a, cover
def wig(a):
    X, Y = a.X, a.Y
    for y in (49, 40, 31): dots(a, ROLL, 4 + (y == 49), y, HAIR, True); dots(a, ROLL, 71 - (y == 49), y, HAIR)
    R = 17; dome = a.shape(a.ell(46.5, 28, 26, R, 180, 360) | a.box(21, 26, 51, 7), WIG); top = 28 - R + 1
    for k in (0.40, 0.76):
        for sx in (-1, 1): a.put(dome & a.line([(46.5 + sx * 25 * k * math.sin(t / 10 * 1.5), top + 5 * k * k + (28 - top - 5 * k * k) * (1 - math.cos(t / 10 * 1.5))) for t in range(4, 11)], 1), WDEEP if sx > 0 else WSHADE)
    a.dither(dome, step(60, 76, X) * 0.75 + step(24, 32, Y) * 0.35, WSHADE); a.put(a.line([(46.5, top), (46.5, 30)], 1), INK)
    for i, (x, y) in enumerate(((19, 28), (64, 28), (28, 27), (55, 27), (37, 26), (46, 26))): dots(a, CURL, x, y, HAIR, x < 41)

# how he looks: iris (x, y), rows of lid, brows (x, y) mirrored, mouth
LOOKS = {**{f'{gx}{gy}': ((gx * 3, gy * 2), 6 if gy < 1 else 7, (0, 0), 'shut') for gy in (-1, 0, 1) for gx in (-1, 0, 1)},
         'blink': ((0, 0), 17, (0, 1), 'shut'), 'read': ((-1, 4), 9, (0, 2), 'shut'), 'rule': ((0, 1), 4, (1, 3), 'open'), 'pass': ((0, 0), 5, (-1, -3), 'flat'), 'half': ((0, 1), 11, (0, 1), 'shut')}
def face(look):
    (ix, iy), lid, (bx, by), kind = LOOKS[look]; a, cover = head(); X, Y = a.X, a.Y; before = a.px.copy()
    for x, y in EYES:
        a.put(a.line([(x - 7, y + 10), (x - 2, y + 11.5), (x + 4, y + 11), (x + 8, y + 9)], 1), INK); eye = a.ell(x, y, EW, EH); a.shape(eye, WIG); a.put(eye & (Y < y - 5 + lid / 2), WSHADE)
        if lid < 17:
            g = lambda r: a.ell(x + 0.5 + ix, y + 1.5 + iy, r, r) & eye; a.put(g(5.5), INK); a.put(g(4.5), GOLD); a.put(g(4.5) & (Y > y + 3 + iy) & ((a.I + a.J) % 2 == 0), GDARK); a.put(a.box(x - 2 + ix, y - 1 + iy, 5, 5, 1) & eye, INK); a.put(a.box(x - 2 + ix, y - 1 + iy, 2, 2) & eye, hexa('#ffffff'))
            m = eye & (Y < y - EH + lid); a.put(m, LEATHER); a.put(m & (a.J % (2 + P) == 1 + P), LDARK); a.put(eye & (np.floor(Y) == math.floor(y - EH + lid)), INK)
        else: a.put(eye, LEATHER); a.put(eye & (a.J % (2 + P) == 1 + P), LDARK); a.put(a.line([(x - 8, y + 1.5), (x - 4, y + 3.5), (x + 4, y + 3.5), (x + 8, y + 1.5)], 1.4), INK)
    a.put(a.line([(33, 67), (30, 71), (29, 76)], 1), INK); a.put(a.line([(61, 67), (64, 71), (65, 76)], 1), INK)                                            # what years of refusing do to a face
    lock = a.shape(a.poly([(40, 54), (43, 53), (51, 53), (54, 54), (55, 61), (53, 66), (49, 70), (45, 70), (41, 66), (39, 61)]), GOLD, square=True)          # the lock is his nose
    a.dither(lock, step(46, 58, X) * 0.9, GDARK); a.put(lock & (X > 53), GDARK); a.put(a.line([(41.5, 56), (41, 61), (43, 65)], 1.1), GLIGHT)
    a.put(a.ell(47, 59.2, 2.7, 2.7), INK); a.put(a.poly([(46, 60), (48, 60), (49.4, 66), (44.6, 66)]), INK)
    M = lambda pts, w=2: a.put(a.line([(25 + x, 66 + y) for x, y in pts], w), INK)
    if kind == 'shut': M([(10, 12.5), (14, 9.5), (18, 8.4), (26, 8.4), (30, 9.5), (34, 12.5)]); M([(18, 13), (26, 13)], 1)
    if kind == 'flat': M([(11, 10), (33, 10)]); M([(18, 14), (26, 14)], 1)
    if kind == 'open':
        m = a.shape(a.poly([(37, 80), (38, 75.5), (42, 73), (52, 73), (56, 75.5), (57, 80), (54, 82.5), (40, 82.5)]), hexa('#1c0a10'), square=True); a.put(m & (Y < 76), WIG); a.put(m & (np.floor(Y) == 76), INK); a.put(m & (np.floor(X) % 5 == 2) & (Y < 76), WDEEP)
    for s in (-1, 1):                                                                                                                                      # brows, white as the wig and lower than most
        f = lambda x: 47 + s * x - s * bx; m = a.poly([(f(x), 32 + y + by) for x, y in ((25, 6), (21, 3), (15, 2.5), (9, 5), (3, 10), (1, 15), (5, 15.5), (11, 12.5), (16, 10.5), (20, 11), (24, 13), (22.5, 9.5), (26, 10))]); a.shape(m, WIG, square=True)
        a.put(m & ~np.roll(m, -round(2 * K), 0), WSHADE)
        for l in ([(20, 6), (15, 6), (11, 8)], [(12, 6), (7, 10), (4, 13)]): a.put(m & a.line([(f(x), 32 + y + by) for x, y in l], 0.9), WDEEP)
    return a
FX, FY, FW, FH = 17, 32, 58, 53   # the part of the head that changes
WX, WY, WW, WH = 3, 10, 88, 51    # and the wig, which only lies on it: it jumps when the gavel lands
def judge():
    a = Art(JW, JH); X, Y = a.X, a.Y; c = HX + 46.5
    body = a.poly([(c - 26, 76), (c + 30, 76), (c + 44, 92), (c + 56, 108), (c + 62, 128), (c - 62, 128), (c - 56, 108), (c - 44, 92)]); a.shape(body, ROBE)
    for k in range(-4, 5):
        if k: a.put(body & a.line([(c + k * 7, 80), (c + k * 11, 100), (c + k * 14, 128)], 1), RLIGHT if k < 1 else RDEEP)
    for x, t in ((-10, -3), (1, 3)): m = a.poly([(c + x, 84), (c + x + 9, 84), (c + x + 9 + t, 118), (c + x + t, 118)]); a.shape(m, WIG); a.put(m & (a.J % (2 + 2 * P) == 1) & (X > c + x + 5), WSHADE)
    a.over(face('00'), round(HX * K), round(HY * K)); return a

# ── his arm: the same drawing, turned at the elbow ─────────────────────────────────────────────
AW, AH, EX, EY = 160, 108, 87, 84; at = lambda *p: [(EX + x, EY + y) for x, y in p]   # the elbow, and every point counted from it
# where the sleeve goes once the arm comes down: its outside, what lies in shade underneath, its folds, the light along its upper edge.
# On a phone it leaves the picture on the right. On a wide screen it ends inside the robe (`open`: where it has no edge of its own)
SLEEVES = {
    ('tall', -90): dict(edge=[(-18, -12), (-8, -17), (4, -20), (23, -22), (75, -24), (75, 17), (23, 18), (0, 17), (-9, 14), (-16, 11)], shade=[(-18, 6), (-8, 9), (6, 10.5), (30, 10), (75, 8), (75, 17), (23, 18), (0, 17), (-9, 14), (-16, 11)], folds=[[(-13, -6), (7, -8), (35, -8), (75, -10)], [(-13, 1), (3, 1), (23, 3), (75, 0)]], light=[(-15, -10.6), (-7, -14.6), (5, -17.6), (23, -19.6), (75, -21.6)]),
    ('tall', -46): dict(edge=[(-19, -3), (-5, -21), (6, -18), (19, -13), (35, -10), (75, -8), (75, 17), (7, 18), (-3, 17), (-12, 12), (-16, 4)], shade=[(-17, 2), (-8, 8), (4, 11), (30, 10), (75, 8), (75, 17), (7, 18), (-3, 17), (-12, 12), (-16, 4)], folds=[[(-9, -10), (3, -2), (21, 2), (75, 0)], [(-13, -4), (-2, 4), (16, 7), (30, 6)]], light=[(-4, -18.4), (5, -15.6), (18, -10.6), (35, -7.6), (75, -5.6)]),
    ('wide', -90): dict(edge=[(-18, -12), (-8, -17), (4, -20), (13, -23), (29, -28), (31, 7), (21, 7), (14, 14), (3, 17.5), (-9, 15), (-16, 11)], shade=[(-18, 6), (-8, 9), (4, 10), (14, 5), (24, 2), (31, 1), (31, 7), (21, 7), (14, 14), (3, 17.5), (-9, 15), (-16, 11)], folds=[[(-13, -5), (3, -8), (20, -15)], [(-13, 1), (5, 0), (25, -7)]], light=[(-15, -10.6), (-7, -14.6), (5, -17.6), (14, -20.4), (26, -24.6)], open=(22, -84, 75, 6)),
    ('wide', -46): dict(edge=[(-19, -3), (-5, -21), (3, -19), (11, -20), (29, -22), (31, 7), (21, 7), (14, 14), (3, 17.5), (-7, 15), (-13, 10), (-17, 3)], shade=[(-17, 2), (-8, 8), (4, 10), (14, 5), (24, 2), (31, 1), (31, 7), (21, 7), (14, 14), (3, 17.5), (-7, 15), (-13, 10), (-17, 3)], folds=[[(-9, -10), (3, -3), (20, -7)], [(-13, -4), (-2, 4), (16, 1)]], light=[(-4, -18.4), (3, -16.6), (11, -17.6), (26, -19.4)], open=(20, -84, 75, 6)),
}
FOOT = (EX - 65, EY + 14)   # where the gavel stands once it is down
def arm(turn, side='tall', what=''):   # what: 'fall' with the stroke behind it, 'hit' the moment it lands, 'down' a moment later
    a = Art(AW, AH); own = SLEEVES.get((side, turn)); t = math.radians(turn); c, s = math.cos(t), math.sin(t); T = lambda x, y: (EX + (x - EX) * c - (y - EY) * s, EY + (x - EX) * s + (y - EY) * c); X, Y = a.X, a.Y; down = turn < -60; fx, fy = FOOT
    if what == 'fall':   # the way it came: a few strokes in its own colours, none as long as the next
        r = np.hypot(X - EX, Y - EY); g = np.degrees(np.arctan2(Y - EY, X - EX))
        for r0, r1, end, col in ((54, 56, -96, WDARK), (58, 61, -86, WOOD), (63, 65, -78, GOLD), (67, 70, -84, WLIGHT), (72, 74, -92, WIG)): a.put((r > r0) & (r < r1) & (g > -126) & (g < end), col)
    if what == 'hit':    # a star under it, flat, because the paper lies flat
        a.shape(a.poly([(fx + r * math.cos(math.radians(i * 22.5)), fy + 0.42 * r * math.sin(math.radians(i * 22.5))) for i in range(16) for r in [(23, 11, 17, 11)[i % 4]]]), hexa('#ffffff'))
    if what == 'down':   # its shadow, thin as glass, so that the word it has just printed shows through
        for y, w in ((0, 13), (1, 11)): a.put((np.floor(Y) == math.floor(fy) + y) & (abs(X - fx) < w), INK[:3] + (84,))
    a.T = T; hx, hy, w, h = EX + 3, EY - 65, 15, 8.5
    a.shape(a.poly(at((1, -65), (5, -65), (4, -30), (0, -30))), WOOD); a.put(a.line(at((3.8, -56), (3.4, -44)), 1), WDARK)                                         # handle
    m = a.shape(a.box(hx - w, hy - h, 2 * w, 2 * h, 1), WOOD, square=True)                                                                                         # head
    for k, col in ((0.30, WDARK), (0.62, WDARK), (0.86, WDARK), (-0.62, WLIGHT)): a.put(m & a.line([(hx - w + 1, hy + h * k), (hx + w - 1, hy + h * k)], 1.1 if k != 0.86 else 2.4), col)
    for sx in (-1, 1):
        band = lambda y0, y1: a.poly([(hx + sx * 7, y0), (hx + sx * 11.5, y0), (hx + sx * 11.5, y1), (hx + sx * 7, y1)])
        a.shape(band(hy - h - 1, hy + h + 1), GOLD); a.put(band(hy + 3, hy + h + 1), GDARK); a.put(band(hy - 6, hy - 3), GLIGHT)
    if own:                                                                                                                                                # a wide sleeve, all the way
        a.T = None; m = a.shape(a.poly(at(*own['edge'])), ROBE, square=True); a.put(m & a.poly(at(*own['shade'])), RDEEP); a.put(m & a.line(at(*own['light']), 1.4), hexa('#2f8a66'))
        for l in own['folds']: a.put(m & a.line(at(*l), 1), RLIGHT)
        if 'open' in own: x0, y0, x1, y1 = own['open']; a.px[(a.px == np.array(INK)).all(2) & (X > EX + x0) & (Y > EY + y0) & (Y < EY + y1)] = 0
        a.T = T
    else:                                                                                                                                                  # raised: the bench hides where it ends
        m = a.shape(a.poly(at((-11, -16), (12, -18), (17, -8), (20, 4), (20, 23), (-17, 23), (-17, 0), (-14, -9))), ROBE, square=True)
        a.put(m & a.poly(at((9, -20), (30, -20), (30, 30), (14, 30), (13, 2))), RDEEP); a.put(m & a.line(at((-13, -8), (-15.5, 0), (-15.5, 23)), 1.4), hexa('#2f8a66'))
        for l in (((-6, -13), (-9, 0), (-8, 23)), ((0, -13), (-2, 2), (0, 23)), ((6, -13), (6, 0), (8, 9), (8, 23))): a.put(m & a.line(at(*l), 1), RLIGHT)
    under = at((-30, -50), (-3, -50), (-3, -8), (-30, -8)) if down else at((7, -50), (20, -50), (20, -8), (3, -8), (3, -24))                                         # the side of the hand that has no light: turned over, it is the other one
    m = a.shape(a.poly(at((-11, -22), (12, -24), (13, -17), (-10, -14))), WIG); a.put(m & a.poly(under), WSHADE)                                                  # cuff
    m = a.shape(a.poly(at((-8, -38), (-4, -41), (8, -41), (12, -38), (13, -26), (9, -22), (-5, -21), (-9, -25))), WIG, square=True); a.put(m & a.poly(under), WSHADE)   # fist
    for k in (-33.4, -29.4, -25.4): a.put(m & a.line(at((-9, k + 0.6), (4, k)), 1), INK)
    a.shape(a.poly(at((-1, -39), (9, -39.5), (11, -35), (8, -32), (0, -32.5))), WIG)
    p = np.pad((a.px == np.array(INK)).all(2) | (a.px[..., 3] == 0), 1, constant_values=True); a.px[~p[1:-1, 1:-1] & p[2:, 1:-1] & p[:-2, 1:-1] & p[1:-1, 2:] & p[1:-1, :-2]] = INK   # turning leaves a crumb here and there
    return a
ARM = lambda side: (arm(0), arm(8 if side == 'tall' else 12), arm(-46, side, 'fall'), arm(-90, side, 'hit'), arm(-90, side, 'down'), arm(-46, side))   # still, up, falling, landing, down, and on the way back

# ── letters ───────────────────────────────────────────────────────────────────────────────────
def font(name, size):
    sys.path.insert(0, os.environ.get('FTLIB', '')); from fontTools.ttLib import TTFont; f = TTFont(f'{ROOT}/fonts/{name}.woff2'); f.flavor = None; p = f'/tmp/grimoire-{name}.ttf'; f.save(p); return ImageFont.truetype(p, size)
def bits(t, f): im = Image.new('L', (400, 80)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((20, 10), t, font=f, fill=255); return np.asarray(im) > 0
def name():   # the blackletter has a pixel grid of its own, 43 to the em. Every letter moves up to the one before until the two touch, the way a scribe would
    f = font('jacquard', 43); out = np.zeros((80, 400), bool); x = 0
    for c in 'Grimoire':
        g = bits(c, f); on = np.flatnonzero(g.any(0)); g = g[:, on[0]:on[-1] + 1]; w = g.shape[1]
        if x:
            while not (out[:, x - 1:x - 1 + w] & g).any(): x -= 1
            near = np.zeros_like(out); near[:, x:x + w] = g; near |= np.roll(near, 1, 0) | np.roll(near, -1, 0) | np.roll(near, -1, 1); out &= ~near   # and gives way by one dot, so each can be told from the next
        out[:, x:x + w] |= g; x += w
    r, k = np.flatnonzero(out.any(1)), np.flatnonzero(out.any(0)); return out[r[0]:r[-1] + 1, k[0]:k[-1] + 1]
def grow(m):   # the same letters half as big again: every pixel becomes three by three with its corners followed, then every two by two becomes one
    p = np.pad(m, 1); h, w = m.shape; o = np.zeros((h * 3, w * 3), np.uint8)
    for y in range(h):
        for x in range(w):
            (A, B, C), (D, E, F), (G, H, I) = p[y:y + 3, x:x + 3]; e = [E] * 9
            if D != F and B != H:
                if D == B: e[0] = D
                if (D == B and E != C) or (B == F and E != A): e[1] = B
                if B == F: e[2] = F
                if (D == B and E != G) or (D == H and E != A): e[3] = D
                if (B == F and E != I) or (H == F and E != C): e[5] = F
                if D == H: e[6] = D
                if (D == H and E != I) or (H == F and E != G): e[7] = H
                if H == F: e[8] = F
            o[y * 3:y * 3 + 3, x * 3:x * 3 + 3] = np.array(e).reshape(3, 3)
    o = np.pad(o, ((0, o.shape[0] % 2), (0, o.shape[1] % 2))); return o.reshape(o.shape[0] // 2, 2, o.shape[1] // 2, 2).sum((1, 3)) >= 2
def flat(m, c): o = np.zeros((*m.shape, 4), np.uint8); o[m] = c; return o
TYPE = {'P6': '#####. ###### ##..## ##..## ##..## ###### #####. ##.... ##.... ##.... ##....', 'A6': '.####. ###### ##..## ##..## ##..## ###### ###### ##..## ##..## ##..## ##..##', 'R6': '#####. ###### ##..## ##..## ##..## #####. ####.. ##.##. ##..## ##..## ##..##', 'E6': '###### ###### ##.... ##.... #####. #####. ##.... ##.... ##.... ###### ######',
        'F6': '###### ###### ##.... ##.... #####. #####. ##.... ##.... ##.... ##.... ##....', 'U6': '##..## ##..## ##..## ##..## ##..## ##..## ##..## ##..## ##..## ###### .####.', 'S6': '.##### ###### ##.... ##.... #####. .##### ....## ....## ....## ###### #####.', 'D6': '#####. ###### ##..## ##..## ##..## ##..## ##..## ##..## ##..## ###### #####.'}
SW, SH, RISE = 56, 19, 3
def stamp(t, col, n):   # a rubber stamp set a little askew: it climbs one dot at a time, between the letters, so every letter stays whole
    flat_ = np.zeros((SH, SW), bool); flat_[:2] = flat_[-2:] = True; flat_[:, :2] = flat_[:, -2:] = True; flat_[0, 0] = flat_[0, -1] = flat_[-1, 0] = flat_[-1, -1] = False
    x = (SW - len(t) * (n + 1) + 1) // 2; starts = []
    for c in t:
        for j, r in enumerate(TYPE[f'{c}{n}'].split()):
            for i, k in enumerate(r): flat_[4 + j, x + i] |= k == '#'
        starts.append(x); x += n + 1
    steps = [starts[len(t) * k // (RISE + 1)] - 1 for k in range(1, RISE + 1)]; out = np.zeros((SH + RISE, SW, 4), np.uint8)
    for x in range(SW): up = RISE - sum(x >= k for k in steps); out[up:up + SH, x][flat_[:, x]] = col
    return out
def space():   # where a stamp will go
    o = np.zeros((SH + RISE, SW, 4), np.uint8); y, x = np.mgrid[0:SH, 0:SW]; m = ((y % (SH - 1) == 0) & (x % 4 < 2)) | ((x % (SW - 1) == 0) & (y % 4 < 2)); o[2:2 + SH][m] = hexa('#a59d7c'); return o

if __name__ == '__main__':
    save('judge', judge().px); save('face', np.concatenate([face(k).px[FY:FY + FH, FX:FX + FW] for k in LOOKS], 1)); w = Art(96, 96); wig(w); save('wig', w.px[WY:WY + WH, WX:WX + WW])
    for side, f in (('tall', 'gavel'), ('wide', 'gavel-wide')): save(f, np.concatenate([a.px for a in ARM(side)], 1))
    n = name(); save('name', flat(np.delete(n, (8, 17, 96), 1), KEY)); save('name-wide', flat(grow(n), KEY))   # three dots less where nobody misses them: the name is as wide as the column of a phone
    save('stamp', np.concatenate([stamp('REFUSED', hexa('#c8281c'), 6), stamp('PASSED', hexa('#0a7a48'), 6), space()], 1))
    for K, tail in ((2, 'near'), (1.6, 'wide')):   # closer up: on a phone and a tablet, and on a wide screen, where all of his wig has to fit beside the name. The wig never jumps there, so it is part of both pictures
        P = 2; x, y, w, h = math.floor(FX * K), math.floor(FY * K), math.ceil(FW * K), math.ceil(FH * K); looks = [face(k) for k in LOOKS]; [wig(a) for a in looks]
        a = judge(); a.over(looks[4], round(HX * K), round(HY * K)); save(f'judge-{tail}', a.px); save(f'face-{tail}', np.concatenate([f.px[y:y + h, x:x + w] for f in looks], 1)); print(f'his face lies at {round(HX * K) + x}, {round(HY * K) + y}: {w} by {h}')
