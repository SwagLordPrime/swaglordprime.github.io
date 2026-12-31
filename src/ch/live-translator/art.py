"""Draws channel L: python3 src/ch/live-translator/art.py   (needs Pillow and numpy; writes images/translator-*.png, or into the folder you name)

translator-a.png, -b.png     the left and the right head, six pictures each: mouth shut, half open, open, a blink, "I hear something", "I understand".
                             -wide.png: the same, 1.6 times as big. The eye is a hole: the white and the pupil lie behind it and move by themselves
translator-cards.png         three pictures in a row, 54 x 34 each. A row for every word: the card, turning, nearly on its edge. Then: on its edge, a big puff,
                             a small puff; strokes behind the left ear, and the two puffs in cream; behind the right ear, and both once more, further out. Last the tails, 9 x 8 each
translator-keys.png          the hellos on the keys, 25 x 16 each, in ink and in ivory. All four in one hand: stems two dots thick, thin strokes one, and light between them
translator-title.png         the title, two lines. -wide.png: bigger
translator-phone.png, -hand  behind More: a phone, and the thumb and the fingers that hold it
Every word is written down further below, dot by dot.

Shapes in, flat pixels out. One unit is one dot at scale 1; every shape is drawn 8 times too big and counted down.
"""
import math, sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
OUT, INK = str(Path(sys.argv[1]) / 'translator-') if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[3] / 'images/translator-'), '#16101c'
SS = 8
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

def curve(pts, n=10):  # a closed line through the points, round
    out = []; m = len(pts)
    for i in range(m):
        p0, p1, p2, p3 = (np.array(pts[(i + k) % m], float) for k in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False): out.append(tuple(0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)))
    return out

def turn(pts, c, deg):
    a = math.radians(deg); s, k = math.sin(a), math.cos(a); return [(c[0] + (x - c[0]) * k - (y - c[1]) * s, c[1] + (x - c[0]) * s + (y - c[1]) * k) for x, y in pts]
def shift(pts, x, y): return [(a + x, b + y) for a, b in pts]

class Pic:
    def __init__(self, w, h, ox=0, oy=0, k=1.0):
        self.w, self.h, self.ox, self.oy, self.k = w, h, ox, oy, k; self.a = np.zeros((h, w, 4), np.uint8); self.ink = hexc(INK)
    def mask(self, *shapes, thr=0.5):
        im = Image.new('L', (self.w * SS, self.h * SS)); d = ImageDraw.Draw(im); T = lambda x, y: ((x + self.ox) * self.k * SS, (y + self.oy) * self.k * SS)
        for s in shapes:
            if s[0] == 'c': _, x, y, rx, *r = s; ry = r[0] if r else rx; x0, y0 = T(x - rx, y - ry); x1, y1 = T(x + rx, y + ry); d.ellipse([x0, y0, x1, y1], fill=255)
            elif s[0] == 'r': _, x, y, w, h = s; x0, y0 = T(x, y); x1, y1 = T(x + w, y + h); d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=255)
            else: d.polygon([T(x, y) for x, y in (curve(s[1]) if s[0] == 'b' else s[1])], fill=255)
        return np.asarray(im).reshape(self.h, SS, self.w, SS).mean((1, 3)) >= 255 * thr
    @staticmethod
    def grow(m):
        g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; return g
    def fill(self, m, col): self.a[m] = hexc(col); return m
    def part(self, m, col, shade=None, dark=None, ring=True):  # a flat shape with a line around it, and a second tone where `shade` is
        if ring: self.a[self.grow(m) & ~m] = self.ink
        self.fill(m, col)
        if shade is not None: self.fill(m & shade, dark)
        return m
    def line(self, pts, col=INK):  # one dot thick, never two
        d = [((x + self.ox) * self.k, (y + self.oy) * self.k) for x, y in pts]
        for (x0, y0), (x1, y1) in zip(d, d[1:]):
            n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))))
            for i in range(n + 1):
                x, y = int(x0 + (x1 - x0) * i / n), int(y0 + (y1 - y0) * i / n)
                if 0 <= x < self.w and 0 <= y < self.h: self.a[y, x] = hexc(col)
    def holes(self, col, x):  # left of x, a gap that is closed in all around is not a gap: it is the hair behind
        empty = self.a[..., 3] == 0; out = np.zeros_like(empty); out[0], out[-1], out[:, 0], out[:, -1] = empty[0], empty[-1], empty[:, 0], empty[:, -1]
        while True:
            g = self.grow(out) & empty
            if (g == out).all(): break
            out = g
        out[:, int((x + self.ox) * self.k):] = True; self.fill(empty & ~out, col)
    def image(self, flip=False): i = Image.fromarray(self.a); return i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i

def save(im, path):  # few colours: a small file
    a = np.asarray(im); u, i = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True); assert len(u) <= 16, len(u)
    p = Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8), 'P'); p.putpalette(u[:, :3].astype(np.uint8).tobytes()); p.save(path, transparency=bytes(u[:, 3].astype(np.uint8)), bits=1 if len(u) <= 2 else 2 if len(u) <= 4 else 4)

TEAL, TEAL2, VIOLET, VIOLET2, VIOLET3 = '#25d3dc', '#0f98b0', '#7446ff', '#4a20c8', '#a07dff'
SUN, SUN2, FIRE, FIRE2, FIRE3, FIRE4 = '#ffd43b', '#f59f00', '#ff5a1f', '#c8340b', '#ff8a4c', '#8c2008'
CREAM, MOUTH, TONGUE = '#fff6df', '#5c0a26', '#ff6f91'
W, H, OX, OY = 106, 150, 44, 4
SHUT, HALF, OPEN, BLINK, HEARS, KNOWS = range(6)

def eye(p, x, y, rx, ry, lid, skin2, mood, brow, browc):
    if mood == HEARS: rx, ry, lid, brow = rx + 0.8, ry + 2, None, shift(brow, 0, -4.4)
    if mood == KNOWS: brow = shift(brow, 0, -1.6)
    m = p.mask(('c', x, y, rx, ry)); n = np.pad(m, 1).astype(int); m &= n[:-2, 1:-1] + n[2:, 1:-1] + n[1:-1, :-2] + n[1:-1, 2:] > 1; p.part(m, skin2); p.a[m] = 0  # no single dots sticking out
    if mood == BLINK: p.fill(m, skin2); p.fill(m & p.mask(('r', x - rx - 1, y + ry * 0.35, rx * 2 + 2, max(1 / p.k, 1.0))), INK)
    elif lid is not None:
        top = p.mask(('r', x - rx - 2, y - ry - 2, rx * 2 + 4, ry + 2 - lid)); p.fill(m & top, skin2); p.fill(m & top & ~np.roll(top, -1, 0), INK)
        if mood == KNOWS: low = p.mask(('c', x, y + ry * 1.52, rx * 1.7, ry)); p.fill(m & low, skin2); p.fill(m & low & ~np.roll(low, 1, 0), INK) # the cheek comes up: that is a smile
    p.part(p.mask(('p', brow)), browc)

def left(k, mood):  # sharp: spikes, a pointed nose, a hard jaw, a zipped jacket. Looks right
    p = Pic(round(W * k), round(H * k), OX, OY, k); hinge = (13, 45); jaw = {HALF: 1, OPEN: 2}.get(mood, 0); open_ = [0, 10, 25][jaw]
    # jacket, neck, collar
    p.part(p.mask(('p', [(0, 74), (30, 74), (44, 81), (51, 94), (53, 110), (53, 160), (-41, 160), (-41, 118), (-37, 100), (-26, 87), (-12, 80)])), VIOLET, p.mask(('p', [(-8, 74), (2, 84), (0, 104), (4, 160), (-50, 160), (-50, 74)])), VIOLET2)
    p.part(p.mask(('p', [(5, 48), (27, 56), (28, 76), (30, 82), (-1, 82), (5, 72)])), TEAL, p.mask(('p', [(5, 48), (30, 58), (29, 69), (15, 67), (13, 90), (-1, 90)])), TEAL2)
    p.part(p.mask(('p', [(-2, 73), (6, 77), (18, 80), (31, 76), (36, 79), (33, 87), (22, 92), (6, 90), (-6, 83)])), VIOLET, p.mask(('p', [(-10, 70), (8, 76), (9, 96), (-10, 96)])), VIOLET2)
    p.line([(26, 91), (29, 104), (30, 124), (30, 160)]);
    # jaw, then what is inside the mouth, then the rest of the face over it
    lower = turn([(43, 49), (45, 51.5), (41, 54), (43, 59), (38, 64), (24, 62), (9, 52), (9, 44), (20, 46)], hinge, open_); jm = p.mask(('p', lower))
    if jaw: p.part(p.mask(('p', [(46, 46), turn([(44, 50)], hinge, open_)[0], turn([(24, 52)], hinge, open_)[0], (18, 46)])), MOUTH)
    p.part(jm, TEAL, p.mask(('p', turn([(9, 44), (18, 44), (24, 56), (40, 60), (39, 66), (20, 66), (6, 52)], hinge, open_))), TEAL2)
    if mood == OPEN: p.fill(p.mask(('b', turn([(21, 50), (25, 44.6), (32, 43.6), (37.5, 46.4), (39, 51), (30, 52)], hinge, open_))) & (p.a[..., :3] == hexc(MOUTH)[:3]).all(-1), TONGUE) # a tongue lies in it when it is wide open
    p.part(p.mask(('p', [(30, 10), (37, 14), (38.5, 24), (37, 28), (56, 39), (55, 42), (42, 43.5), (46, 46), (45, 48), (20, 48), (8, 46), (4, 40), (4, 22), (12, 10)])), TEAL, p.mask(('p', [(4, 10), (15, 10), (13, 30), (18, 48), (4, 48)])), TEAL2)
    if jaw: p.part(p.mask(('r', 31, 48, 13.5, 3.2)), CREAM) # upper teeth
    elif mood == KNOWS: p.fill(p.mask(('p', [(46, 47.3), (29, 47.3), (22, 41.4), (20.8, 42.6), (28, 48.8), (45, 48.6)])), INK)
    else: p.fill(p.mask(('p', [(46, 47.3), (27, 47.3), (23, 45.6), (22, 46.6), (26, 48.6), (45, 48.6)])), INK)
    p.fill(p.mask(('r', 48, 40.2, 3, 1.3)), INK) # nostril
    p.part(p.mask(('p', [(7, 30), (13, 28), (17, 32), (15, 41), (9, 43), (6, 38)])), TEAL); p.fill(p.mask(('p', [(9, 33), (13, 32), (13, 38), (10, 40)])), TEAL2)
    hair = p.mask(('p', [(39.5, 14.5), (44, 3), (34.5, 8), (34, -1), (25, 6), (18, -1), (14, 7), (3, 1), (5, 10), (-9, 9), (-4, 18), (-14, 23), (-7, 28), (-13, 36), (-6.5, 37.5), (-8, 45), (4, 43), (7, 36), (7, 26), (13, 26), (17, 15.5), (30, 15.5)]))
    p.part(hair, VIOLET, p.mask(('p', [(-16, 20), (0, 18), (8, 20), (10, 28), (6, 46), (-16, 48)])), VIOLET2)
    for s in ([(32, 2), (32.6, 7), (29, 9.4), (30.4, 5)], [(16.6, 2), (15.6, 8), (11, 11), (13.6, 7)], [(41, 6.4), (37.6, 12), (33, 12.4), (36, 9.4)], [(6, 4), (9.4, 10), (5.6, 13)]): p.fill(hair & p.mask(('p', s)), VIOLET3)
    p.holes(VIOLET2, 40)
    eye(p, 30, 30, 6.6, 5.6, 1.2, TEAL2, mood, [(20.5, 24.5), (21, 21.5), (39.5, 22), (39, 25)], VIOLET)
    return p.image()

def right(k, mood):  # round: curls, a ball of a nose, a moustache, a knitted collar. Drawn looking right, then turned round
    p = Pic(round(W * k), round(H * k), OX, OY, k); hinge = (12, 44); jaw = {HALF: 1, OPEN: 2, HEARS: 1}.get(mood, 0); open_ = [0, 11, 26][jaw]
    p.part(p.mask(('b', [(6, 76), (28, 76), (44, 82), (52, 96), (53, 120), (53, 190), (-40, 190), (-42, 124), (-36, 96), (-16, 80)])), FIRE, p.mask(('b', [(-4, 72), (5, 82), (4, 106), (8, 170), (-50, 190), (-60, 90)])), FIRE2)
    p.part(p.mask(('b', [(4, 50), (28, 58), (31, 74), (28, 84), (12, 88), (0, 80), (4, 70)])), SUN, p.mask(('b', [(3, 48), (32, 58), (30, 69), (15, 68), (12, 92), (-4, 90)])), SUN2)
    knit = p.part(p.mask(('b', [(-3, 74), (6, 80), (18, 81), (30, 75), (35, 78), (33, 86), (20, 91), (4, 90), (-6, 82)])), FIRE, p.mask(('b', [(-10, 70), (6, 78), (6, 96), (-10, 96)])), FIRE2)
    for x in range(-2, 34, 5): p.a[knit & p.mask(('p', [(x, 70), (x + 1.2 / k ** 0.3, 70), (x + 3.2, 96), (x + 2, 96)]), thr=0.4)] = hexc(FIRE2 if x > 4 else FIRE4)
    lower = turn([(42, 49), (45, 54), (43, 61), (34, 67), (21, 65), (10, 56), (8, 45), (20, 46)], hinge, open_); jm = p.mask(('b', lower))
    if jaw: p.part(p.mask(('p', [(43, 45), turn([(42, 51)], hinge, open_)[0], turn([(22, 53)], hinge, open_)[0], (18, 45)])), MOUTH)
    p.part(jm, SUN, p.mask(('b', turn([(6, 42), (18, 48), (26, 60), (42, 62), (36, 72), (14, 68), (4, 56)], hinge, open_))), SUN2)
    if mood == OPEN: p.fill(p.mask(('b', turn([(20, 51), (25, 45), (32, 44), (37, 46.6), (39, 52), (30, 53)], hinge, open_))) & (p.a[..., :3] == hexc(MOUTH)[:3]).all(-1), TONGUE)
    p.part(p.mask(('b', [(24, 8), (35, 13), (39, 22), (39, 30), (42, 40), (42, 47), (30, 49), (16, 48), (6, 44), (3, 32), (6, 18), (14, 10)])), SUN, p.mask(('b', [(4, 8), (13, 14), (12, 34), (18, 50), (6, 50), (-2, 34)])), SUN2)
    nose = p.mask(('c', 46, 34, 9.5, 8.5)); p.part(nose, SUN, ~p.mask(('c', 48.6, 32, 9.7, 8.6)), SUN2); p.fill(p.mask(('r', 47.6, 28, 4, 2), ('r', 50.4, 29.4, 2, 2.2)), CREAM)
    tash = [(27, 45), (36, 40), (48, 41), (57, 47), (59, 53), (51, 50), (44, 50.5), (36, 52), (28, 51)]
    if mood == HEARS: tash = shift(turn(tash, (30, 46), -13), 0, -2.4)
    if mood == KNOWS: tash = [(27, 47), (36, 41), (47, 41), (54, 42.6), (59, 37), (59, 45), (53, 50), (45, 51), (36, 53), (28, 52)]
    t = p.part(p.mask(('b', tash)), FIRE); p.fill(t & p.mask(('b', [(33, 43), (44, 41.4), (52, 44), (44, 43.6), (36, 45)] if mood not in (HEARS, KNOWS) else [(32, 42), (43, 39.4), (50, 40), (43, 41.8), (35, 44.4)])), FIRE3)
    p.part(p.mask(('c', 11, 36, 5.4, 7)), SUN); p.fill(p.mask(('c', 11.5, 36, 2.4, 4)), SUN2)
    hair = p.mask(*[('c', x, y, r) for x, y, r in [(34, 10.5, 7), (24, 7, 8), (11, 7, 8.5), (0, 12, 9), (-6, 22, 9), (-6, 33, 8.5), (-2, 42, 7), (8, 15, 10), (22, 12, 8)]]); hair &= ~p.mask(('b', [(6, 29), (14, 21), (27, 17.5), (42, 16), (44, 50), (6, 50)]))
    p.part(hair, FIRE, p.mask(('b', [(-18, 22), (-4, 22), (4, 30), (6, 52), (-18, 52)])), FIRE2)
    for x, y, r in ((33, 9.5, 3.6), (22, 6.5, 4.2), (9, 7, 4.4), (-1, 14, 4.4)): p.fill(hair & p.mask(('c', x, y, r)) & ~p.mask(('c', x + 1.2, y + 1.3, r)), FIRE3)
    for x, y, r in ((-8, 25, 4.4), (-8, 35.5, 4)): p.fill(hair & p.mask(('c', x, y, r)) & ~p.mask(('c', x + 1.2, y + 1.3, r)), FIRE)
    p.holes(FIRE2, 30)
    eye(p, 29, 30, 6.4, 6, 1.6, SUN2, mood, [(20, 22.5), (24, 19.2), (32, 19), (38, 21.5), (37, 23.6), (30, 22), (24, 23)], FIRE)
    return p.image(True)

# ── the words ──
# Every word, dot by dot. The hellos were counted down from Archivo, Noto Sans SC, Noto Kufi Arabic and Noto Sans Devanagari, the title from Dela Gothic One,
# and then put right by hand. "card" is the size on the speech bubbles, "key" the size on the keys, "phone" and "wide" are the title's.
WORDS = '''
[card es]
........................####............
####...####.............####............
####...####.............####............
####...####.............####............
####...####.............####............
####...####....#####....####....######..
###########...#######...####...########.
###########..####.####..####..###...####
###########..###...###..####........####
####...####..###...###..####....########
####...####..###...###..####...#########
####...####..###...###..####..####..####
####...####..####.####..####..####..####
####...####...#######...####...#########
####...####....#####....####....####.###

[card zh]
.....###..###.............###.............
....###...###.............###..##########.
....###..###..............###..##########.
...###...###########.....###........####..
...###..############..###########..####...
..####..###.....####..###########.####....
.#####.###..###.###......###.###..###.....
######.###..###.###.....###..###..###.....
######..#...###.........###..##...###.....
.#.###......###.........###.###...###.....
...###..###.###.##......###.#.############
...###..###.###.###.....#####.############
...###.###..###.###......####.############
...###.###..###.###.......###.....###.....
...###.###..###..###......####....###.....
...###.##...###..###.....######...###.....
...###......###.........###.###...###.....
...###......###........###...##...###.....
...###...#####........###......#####......
...###...####..........#.......####.......

[card ar]
###...........................................
###...........................................
###...........................................
###...........................................
###...........................................
###............######.........###.............
###.....###...#########.......###.....######..
###.....###....########.......###....########.
###.....###....##...####......###....###..####
###.....###..........###......###....###...###
###.....###..........###......###....###...###
###.....###..........###......###....###...###
###.....###..........####.....###....###..####
###.....###...........###.....###....########.
########################......###############.
########################......##############..
.............................####.............
.......###...................####.............
.......###..............########..............
.......###..............######................

[card hi]
.....................................####.....
.....................................#####....
........................................###...
.........................................###..
.........................................###..
.........................................###..
##############################################
##############################################
........###...###....###.....###.........###..
........###...###....###.....###.........###..
........###...###....###..##.###....########..
.##########...###....###..######...#########..
.##########..###########..#############..###..
.####...###..###########..###########....###..
..###...###..####....###...###....###....###..
........###...###....###....###...###....###..
........###..........###....####...###...###..
........###..........###.....###....###..###..
........###..........###......##.....##..###..

[card en]
........................####..####...........
####...####.............####..####...........
####...####.............####..####...........
####...####.............####..####...........
####...####.............####..####...........
####...####....#####....####..####....#####..
###########...#######...####..####...#######.
###########..####.####..####..####..####.####
###########..###...###..####..####..###...###
####...####..#########..####..####..###...###
####...####..#########..####..####..###...###
####...####..###........####..####..###...###
####...####..####..###..####..####..####.####
####...####...#######...####..####...#######.
####...####....#####....####..####....#####..

[key es]
##..##.......##......
##..##.......##......
##..##.......##......
##..##.......##......
##..##..###..##..###.
##..##.#####.##.#####
######.##.##.##.##.##
######.##.##.##....##
######.##.##.##..####
##..##.##.##.##.#####
##..##.##.##.##.##.##
##..##.##.##.##.##.##
##..##.#####.##.#####
##..##..###..##..####

[key zh]
...##.##.......##........
...##.##.......##..######
..##.#######...##......##
..##.#....##.######...##.
.###......#...#..#...##..
####...##.....#..#...##..
#.##...##.....#..#...##..
..##.#.##.#...#.##.######
..##.#.##.#...#.#....##..
..##.#.##..#...##....##..
..##.#.##..#...##....##..
..##...##.....#.##...##..
..##...##.....#..#...##..
..##...##....#.......##..
..##.###.....#.....###...

[key ar]
##.....................
##.....................
##.....................
##.....................
##..##..####...##......
##..##..#####..##..###.
##..##.....##..##.##.##
##..##.....##..##.#...#
##..##.....##..##.#...#
##..##.....##..##.##.##
#############..#######.
#############..######..
..............###......
....##........##.......
....##.....####........

[key hi]
...................##....
.....................##..
......................##.
......................##.
#########################
#########################
....##.##..##...##....##.
....##.##..##...##....##.
....##.##..##.###.....##.
######.##..##.##########.
##..##.######.##..##..##.
##..##.######..##.#...##.
....##.##..##...#.##..##.
....##.....##...##.##.##.
....##.....##....#..#.##.

[phone 1]
###........#########.###.....###.##########
###........#########.###.....###.##########
###........#########.####...####.##########
###...........###.....###...###..###.......
###...........###.....###...###..#########.
###...........###.....###...###..#########.
###...........###......###.###...#########.
###...........###......###.###...###.......
###...........###......#######...###.......
#########..#########....#####....##########
#########..#########....#####....##########
#########..#########.....###.....##########

[phone 2]
#########..########.......###.....#####..###...########...###...........###....#########...######....########..
#########..#########.....#####....#####..###..##########..###..........#####...#########..########...#########.
#########..##########....#####....#####..###..##########..###..........#####...#########.##########..##########
...###.....###....###...###.###...######.###..###....###..###.........###.###.....###....####..####..###....###
...###.....###....###...###.###...######.###..###.........###.........###.###.....###....###....###..###....###
...###.....##########...###.###...##########..#########...###.........###.###.....###....###....###..##########
...###.....#########...###...###..##########...#########..###........###...###....###....###....###..#########.
...###.....########....#########..###.######.........###..###........#########....###....###....###..########..
...###.....###.####....#########..###.######..###....###..###........#########....###....####..####..###.####..
...###.....###..####..###########.###..#####..##########..#########.###########...###....##########..###..####.
...###.....###...###..###.....###.###..#####..##########..#########.###.....###...###.....########...###...###.
...###.....###...####.###.....###.###..#####...########...#########.###.....###...###......######....###...####

[wide 1]
####.........##########.####......####.###########
####.........##########.####......####.###########
####.........##########.#####....#####.###########
####.........##########..####....####..###########
####............####.....####....####..####.......
####............####.....#####..#####..####.......
####............####......####..####...##########.
####............####......####..####...##########.
####............####......##########...##########.
####............####.......########....####.......
####............####.......########....####.......
###########..##########....########....###########
###########..##########.....######.....###########
###########..##########.....######.....###########
###########..##########.....######.....###########

[wide 2]
############..##########.......#####......######..####....########....####...........#####....############....######.....##########..
############..###########......#####......######..####...##########...####...........#####....############..##########...###########.
############..############....#######.....######..####..############..####..........#######...############.############..############
############..############....#######.....#######.####..############..####..........#######...############.############..############
....####......####....####....###.###.....#######.####..####....####..####..........###.###.......####.....#####..#####..####....####
....####......####....####...####.####....#######.####..####..........####.........####.####......####.....####....####..####....####
....####......############...####.####....############..##########....####.........####.####......####.....####....####..############
....####......###########....###...###....####.#######...##########...####.........###...###......####.....####....####..###########.
....####......##########....####...####...####.#######....##########..####........####...####.....####.....####....####..##########..
....####......#########.....###########...####.#######..........####..####........###########.....####.....####....####..#########...
....####......####.#####....###########...####..######..####....####..####........###########.....####.....#####..#####..####.#####..
....####......####..####...#############..####..######..############..##########.#############....####.....############..####..####..
....####......####..#####..#############..####..######..############..##########.#############....####.....############..####..#####.
....####......####...####..####.....####..####...#####...##########...##########.####.....####....####......##########...####...####.
....####......####...#####.####.....####..####...#####....########....##########.####.....####....####........######.....####...#####'''
def words():
    out = {}
    for block in WORDS.split('\n[')[1:]: n, *rows = block.strip('\n').split('\n'); out[n.rstrip(']')] = np.array([[c == '#' for c in r] for r in rows])
    return out
CW, CH, BODY = 54, 34, 28
FACE = {'yellow': (SUN, SUN2), 'cream': (CREAM, '#dcc7a0')}

def bubble(w, h, col, lean=0, word=None, cw=CW, ch=CH):  # a card w by h in the middle of its place. lean: how much taller its near edge is, minus: the near edge is the right one
    a = np.zeros((ch, cw, 4), np.uint8); x0, mid = (cw - w) // 2, (ch - 1) / 2; m = np.zeros((ch, cw), bool); low = m.copy(); dark = m.copy(); r = 3 if h > 20 and w > 24 else 2 if h > 10 and w > 12 else 1
    for x in range(1, w - 1):
        near = 1 - 2 * x / (w - 1); half = (h - 2) / 2 + lean * near / 2; e = min(x - 1, w - 2 - x); cut = max(0, r - 1 - e) if e < r else 0  # stepped corners
        y0, y1 = round(mid - half + 0.5) + cut, round(mid + half - 0.5) - cut; m[y0:y1 + 1, x0 + x] = True; low[y1 - (1 if h > 20 else 0):y1 + 1, x0 + x] = True
        if word is not None:
            f = (x - 0.5) / (w - 2); sx = int(f * (CW - 2)) - (CW - 2 - word.shape[1]) // 2
            if 0 <= sx < word.shape[1]:
                for y in range(ch):
                    sy = math.floor((y - mid) / (2 * half / (BODY - 2)) + word.shape[0] / 2)
                    if 0 <= sy < word.shape[0] and word[sy, sx]: dark[y, x0 + x] = True
    a[Pic.grow(m) & ~m] = hexc(INK); a[m] = hexc(FACE[col][0]); a[low] = hexc(FACE[col][1]); a[dark & m] = hexc(INK); return Image.fromarray(a)

def edge():  # the card as it stands on its edge: half one side, half the other
    a = np.zeros((CH, CW, 4), np.uint8); a[0:CH, 24:30] = hexc(INK); a[1:CH - 1, 25:27] = hexc(CREAM); a[1:CH - 1, 27:29] = hexc(SUN); a[0, 24] = a[0, 29] = a[-1, 24] = a[-1, 29] = 0; return Image.fromarray(a)

def lands(near, far, flip):  # short strokes behind an ear, away from the face
    p = Pic(CW, CH, 27, 17, 1); m = np.zeros((CH, CW), bool)
    for d in (90, 135, 180, 225, 270):
        c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); m |= p.mask(('p', [(c * r + s * t * 1.3, s * r - c * t * 1.3) for r, t in ((near, 1), (far, 1), (far, -1), (near, -1))]))
    p.a[Pic.grow(m) & ~m] = hexc(INK); p.a[m] = hexc(CREAM); return p.image(flip)

def tail(col, left):  # joins the card's lower edge and points at a mouth
    a = np.zeros((8, 9, 4), np.uint8)
    for y in range(8):
        w = max(0, 7 - y) if y else 7
        for x in range(9):
            if y == 7: a[y, x] = hexc(INK) if x == 0 else 0
            elif x == 0 or x == w + 1: a[y, x] = hexc(INK)
            elif x <= w: a[y, x] = hexc(FACE[col][0])
    a[0, 1:8] = hexc(FACE[col][1]); i = Image.fromarray(a); return i if left else i.transpose(Image.FLIP_LEFT_RIGHT)

def cards(W):
    s = Image.new('RGBA', (CW * 3, CH * 8 + 8)); put = lambda im, c, r: s.paste(im, (c * CW, r * CH))
    for r, n in enumerate(('es', 'zh', 'ar', 'hi', 'en')):
        col, near = ('cream', -1) if n == 'en' else ('yellow', 1)
        for c, (w, lean) in enumerate(((54, 0), (38, 4), (20, 6))): put(bubble(w, BODY, col, lean * near, W['card ' + n]), c, r)
    put(edge(), 0, 5); put(lands(9, 13.4, False), 0, 6); put(lands(9, 13.4, True), 0, 7); put(lands(12.4, 15.6, False), 1, 7); put(lands(12.4, 15.6, True), 2, 7)
    for r, col in ((5, 'yellow'), (6, 'cream')): put(bubble(24, 16, col), 1, r); put(bubble(10, 10, col), 2, r)
    for i, (col, left) in enumerate((('yellow', True), ('yellow', False), ('cream', True), ('cream', False))): s.paste(tail(col, left), (i * 9, CH * 8))
    return s

def flat(rows, col, w=None, h=None):  # one word in one colour, in the middle of w by h
    h0, w0 = rows.shape; w, h = w or w0, h or h0; a = np.zeros((h, w, 4), np.uint8); y, x = (h - h0) // 2, (w - w0) // 2; a[y:y + h0, x:x + w0][rows] = hexc(col); return Image.fromarray(a)
def keys(W):
    s = Image.new('RGBA', (50, 64))
    for r, n in enumerate(('es', 'zh', 'ar', 'hi')): [s.paste(flat(W['key ' + n], col, 25, 15), (c * 25, r * 16 + 1)) for c, col in enumerate((INK, CREAM))]
    return s
def title(W, n, gap):
    a, b = flat(W[n + ' 1'], INK), flat(W[n + ' 2'], INK); s = Image.new('RGBA', (b.width, a.height + gap + b.height)); s.paste(a, (0 if n == 'phone' else (b.width - a.width) // 2, 0)); s.paste(b, (0, a.height + gap)); return s

# ── behind More: the left one holds a phone, and the widget is on it. Two layers of 106 by 114 dots. Between them lies images/translator-widget.webp, small.png and
#    medium.png of the widget's own repo, drawn there by its own code: 10 pixels to the dot, one over the other, 82 by 83 dots, from dot 12, 18 of the phone ──
LETTERS='''
S .#####. ####### ##...## ##..... ######. .###### .....## ##...## ####### .#####.
W ##..##..## ##..##..## ##..##..## ##..##..## ##..##..## ##..##..## ##..##..## ########## .###..###. ..#....#..
A ...#... ..###.. .#####. ###.### ##...## ##...## ####### ####### ##...## ##...##
G .#####. ####### ###..## ##..... ##.#### ##.#### ##...## ###..## ####### .#####.
L ##... ##... ##... ##... ##... ##... ##... ##... ##### #####
O .#####. ####### ###.### ##...## ##...## ##...## ##...## ###.### ####### .#####.
R ######. ####### ##...## ##...## ##...## ######. ####### ##...## ##...## ##...##
D ######. ####### ##..### ##...## ##...## ##...## ##...## ##..### ####### ######.
'''
def phone():
    p=Pic(106,114); a=p.a
    def box(x,y,w,h,c,r=0):
        for i in range(h):
            e=min(i,h-1-i); k=max(0,r-e) if r else 0
            if r>=3 and e==0: k=r
            elif r>=3: k=max(0,r-1-e) if e<r-1 else 0
            if 0<=y+i<p.h: a[y+i,max(0,x+k):x+w-k]=hexc(c)
    X,Y=6,2
    rr=lambda x,y,w,h,r: p.mask(('c',x+r,y+r,r),('c',x+w-r,y+r,r),('r',x+r,y,w-2*r,h),('r',x,y+r,w,h-r))
    p.fill(rr(X,Y,94,140,13),INK); p.fill(rr(X+1,Y+1,92,140,12),'#5a5068'); p.fill(rr(X+2,Y+2,90,140,11),INK); p.fill(rr(X+3,Y+3,88,140,10),VIOLET)
    # a hill on the wallpaper, stepped
    m=p.mask(('c',30,150,92,96)); scr=(a[...,:3]==hexc(VIOLET)[:3]).all(-1); a[m&scr]=hexc('#5b30e0')
    box(X+36,Y+6,22,6,INK,2)   # the camera's place
    # the time, and how full it is
    dig={'9':'### #.# ### ..# ###','4':'#.# #.# ### ..# ..#','1':'.#. ##. .#. .#. ###',':':'. # . # .'}; x=X+9
    for ch in '9:41':
        g=dig[ch].split(); 
        for i,r in enumerate(g):
            for j,c in enumerate(r):
                if c=='#': a[Y+7+i,x+j]=hexc(CREAM)
        x+=len(g[0])+1
    box(X+72,Y+7,11,5,CREAM); box(X+73,Y+8,9,3,VIOLET); box(X+73,Y+8,6,3,CREAM); box(X+83,Y+8,1,3,CREAM)
    for i in range(4): box(X+63+i*2,Y+11-i,1,1+i,CREAM)
    L={r.split()[0]:np.array([[c=='#' for c in q] for q in r.split()[1:]]) for r in LETTERS.strip().split('\n')}
    T={'S':('#ff5a1f',INK),'W':('#ffcc00',INK),'A':('#33ccff',INK),'G':('#00bb66',INK),'L':('#ff3388',CREAM),'O':('#ff9955',INK),'R':('#3355ff',CREAM),'D':('#f2382c',INK)}
    def icon(ch,x,y):
        g,l=T[ch]; box(x,y,16,16,INK,3); box(x+1,y+1,14,14,g,2); m=L[ch]; h,w=m.shape; q=np.zeros((p.h,p.w),bool); x0,y0=x+(16-w)//2,y+3
        for i in range(h):
            for j in range(w):
                if m[i,j] and y0+i<p.h: a[y0+i,x0+j]=hexc(l)
        box(x+4,y+18,8,1,'#a07dff')
    x0=X+6
    for ch,i,j in (('S',2,0),('W',3,0),('A',2,1),('G',3,1)): icon(ch,x0+22*i,18+22*j)
    for i,ch in enumerate('LORD'):
        if i: icon(ch,x0+22*i,18+22*2+42)
    return p
def hand():
    p=Pic(106,114)
    for y,x0,r in ((95.5,94.5,4.6),(84.5,92,5),(73,91.4,5.2),(61,93,5.2)):      # from the little finger up: each lies on the one below it
        m=p.mask(('p',[(x0,y-1.6),(x0,y+1.6),(x0+1.2,y+r-1.4),(x0+3.6,y+r),(102.5,y+r),(104.4,y+r-1.6),(105,y+1.6),(105,y-1.6),(104.4,y-r+1.6),(102.5,y-r),(x0+3.6,y-r),(x0+1.2,y-r+1.4)]))
        p.part(m,TEAL,p.mask(('p',[(x0+2,y+r-2.2),(101.4,y+r-2.2),(102.6,y+r-4),(102.6,y-r),(107,y-r),(107,y+r+2),(x0,y+r+2)])),TEAL2)
    thumb=p.mask(('b',[(1.5,124),(1.5,112),(4,103),(10,96),(16.5,90.6),(22.5,89.6),(26,92.8),(25.4,98.6),(20.5,106),(17,114),(16,124)]))
    p.part(thumb,TEAL,p.mask(('b',[(24,94),(28,96),(26,108),(20,126),(9,126),(11,112),(17,103),(22.5,97)])),TEAL2)
    nail=p.mask(('b',[(15.5,93.4),(20.5,91.2),(23.4,92.8),(22.6,96),(18.6,98.6),(15.6,97)])); p.fill(nail&thumb,'#a9f5f3')
    return p

if __name__ == '__main__':
    save(phone().image(), OUT + 'phone.png'); save(hand().image(), OUT + 'hand.png')
    W_ = words(); save(cards(W_), OUT + 'cards.png'); save(keys(W_), OUT + 'keys.png'); save(title(W_, 'phone', 2), OUT + 'title.png'); save(title(W_, 'wide', 3), OUT + 'title-wide.png')
    for n, k in (('', 1), ('-wide', 1.6)):
        for who, f in (('a', left), ('b', right)):
            c = [f(k, m) for m in range(6)]; w, h = c[0].size; s = Image.new('RGBA', (w * 6, h)); [s.paste(x, (i * w, 0)) for i, x in enumerate(c)]; save(s, f'{OUT}{who}{n}.png'); print(who, n, w, h)
