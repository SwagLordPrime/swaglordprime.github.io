"""Draws everything in channel O: python3 src/ch/estate-memory/art.py   (needs Pillow and numpy; writes images/memory-*.png)

memory-wall.png                  thirty drawers of the archive, 220 by 162: papers that stick out, some not quite shut, some without a name. It repeats
memory-rush.png, -fall.png       the same wall when it runs past sideways, and when it runs past upwards
memory-dusk.png                  where the light from the left doesn't reach any more
memory-out.png, -out-wide.png    the drawer that is asked for, from shut to all the way out: seven pictures side by side. For a phone and for a wide screen
memory-fore.png, -fore-wide.png  its front again, and the first files behind it: what stands in front of the card with the answer
memory-words.png                 the three answers in the letters of the title, in four sizes
memory-title.png, -wide, -sheet  ESTATE MEMORY on one line, on two, and on one for the page behind More
memory-cut.png, -place.png       two of the pictures behind More: a note is cut into passages, and every passage gets its place on a map
"""
import random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

OUT = str(Path(__file__).resolve().parents[3] / 'images/memory-')
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)] + [255], np.uint8)
def save(a, name):  # few colours: a small file
    u, i = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True); n = len(u); assert n <= 256, (name, n)
    p = Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8), 'P'); p.putpalette(u[:, :3].tobytes())
    p.save(f'{OUT}{name}.png', bits=1 if n <= 2 else 2 if n <= 4 else 4 if n <= 16 else 8, **({'transparency': bytes(u[:, 3])} if (u[:, 3] < 255).any() else {}))

class Sheet:
    def __init__(s, w, h): s.a = np.zeros((h, w, 4), np.uint8)
    def box(s, x, y, w, h, c): s.a[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = hexc(c)
    def put(s, b, x, y):
        h, w = b.a.shape[:2]; y0, x0, y1, x1 = max(0, y), max(0, x), min(s.a.shape[0], y + h), min(s.a.shape[1], x + w)
        if y1 > y0 and x1 > x0: src = b.a[y0 - y:y1 - y, x0 - x:x1 - x]; m = src[..., 3] > 0; s.a[y0:y1, x0:x1][m] = src[m]

# ── a drawer ──
GAP = '#170a3a'
DARK = dict(ink=GAP, hi='#6b55cf', face='#46319f', lo='#352380', rim='#8b77e0', paper='#cabcf2', dim='#a394dd', word='#46319f', cup='#8b77e0', cuphi='#b9a9f5', cuplo='#5a45bd', hollow=GAP)
LIT = dict(ink='#16101c', hi='#ffc793', face='#ff9955', lo='#d8702f', rim='#ffd9a8', paper='#fff6df', dim='#ead7b0', word='#c98a5a', cup='#ffd9a8', cuphi='#fff6df', cuplo='#e59a5c', hollow='#4d1d08')
CW, CH, DW, DH = 44, 27, 41, 24  # its place in the wall, and the drawer itself

def cup(w, h, C):  # what you pull at: light on its back, dark where the fingers go
    a = Sheet(w, h); cut = [3, 1, 1] if w > 25 else [2, 1] if w > 15 else [1]; inner = h - 1 - max(1, h // 3)
    for y in range(h): k = cut[y] if y < len(cut) else 0; a.box(k, y, w - 2 * k, 1, C['ink'])
    for y in range(1, h - 1): k = 1 + (cut[y] if y < len(cut) else 0); a.box(k, y, w - 2 * k, 1, C['cuphi'] if y <= max(1, h // 7) else C['cup'] if y < inner * 0.62 + 1 else C['cuplo'] if y < inner + 1 else C['hollow'])
    return a

def front(w, h, C, words=(), blank=False):
    a = Sheet(w, h); big = w > 61; t = 2 if big else 1; k = w / DW
    a.box(0, 0, w, h, C['ink']); a.box(1, 1, w - 2, h - 2, C['face']); a.box(1, 1, w - 2, t, C['hi']); a.box(1, 1, t, h - 2, C['hi']); a.box(w - 1 - t, 1 + t, t, h - 2 - t, C['lo']); a.box(1 + t, h - 1 - t, w - 2 - t, t, C['lo'])
    x, y, lw, lh = label(w); a.box(x, y, lw, lh, C['ink'])
    if big: a.box(x + 1, y + 1, lw - 2, lh - 2, C['rim']); a.box(x + 2, y + 2, lw - 4, lh - 4, C['ink'])
    b = 3 if big else 1; a.box(x + b, y + b, lw - 2 * b, lh - 2 * b, C['paper']); a.box(x + b, y + b, lw - 2 * b, 1, C['dim'])
    if not blank:
        q = x + b + round(2 * k)
        for n in words: n = round(n * k); a.box(q, y + lh // 2, min(n, x + lw - b - round(2 * k) - q), max(1, round(0.8 * k)), C['word']); q += n + round(k)
    cw = round(12.6 * k); cw += (w - cw) & 1; a.put(cup(cw, round(5.6 * k), C), (w - cw) // 2, round((13.6 if big else 14.6) * k)); return a
def label(w):  # where its name stands
    k = w / DW; big = w > 61; lw = round((34 if big else 29) * k) | (w & 1); lw -= (w - lw) & 1; return (w - lw) // 2, round((3.7 if big else 3.6) * k), lw, round((7.4 if big else 8) * k)

# ── the wall ──
ODD = {(0, 0): 'bare', (0, 2): 'ajar', (0, 4): 'paper', (1, 0): 'ajar', (1, 5): 'paper', (2, 5): 'ajar', (3, 0): 'paper2', (3, 2): 'bare', (4, 1): 'paper2', (4, 3): 'ajar', (4, 5): 'bare'}  # none whose paper would only just look out from behind the card
def wall(cols=5, rows=6, seed=7):
    R = random.Random(seed); a = Sheet(cols * CW, rows * CH); a.box(0, 0, cols * CW, rows * CH, GAP)
    for j in range(rows):
        for i in range(cols):
            what, x, y, words, room = ODD.get((i, j), ''), i * CW, j * CH, [], 21
            while room > 3: n = min(R.choice([2, 3, 4, 5, 6, 7]), room); words.append(n); room -= n + 1
            f = front(DW, DH, DARK, words[:R.choice([2, 3, 3, 4])])
            if what == 'bare': f.box(7, 5, 27, 6, DARK['lo']); f.box(7, 5, 27, 1, GAP)
            if what == 'ajar': a.box(x, y, DW, 3, '#0e0626'); a.box(x + 3, y + 1, DW - 6, 1, DARK['dim'])
            a.put(f, x, y + 2 * (what == 'ajar'))
            if what[:5] == 'paper': px, w, h = (x + 22, 13, 5) if what == 'paper' else (x + 5, 10, 4); a.box(px - 1, y - 1, w + 2, h + 1, GAP); a.box(px, y - 1, w, h, '#e6dcff'); a.box(px + 2, y + 1, w - 5, 1, DARK['cup'])
    return a
def smear(a, reach, axis):  # what the eye keeps of it when it is fast
    v = a[..., :3].astype(float); m = np.mean([np.roll(v, k, axis) for k in range(-reach, reach + 1)], 0); tones = np.array([hexc(c)[:3] for c in (GAP, '#26175f', '#352380', '#46319f', '#5a45bd', '#7a68d0', '#a394dd')], float)
    n = ((m[..., None, :] - tones) ** 2).sum(-1).argmin(-1); return np.dstack([tones[n], np.full(n.shape, 255)]).astype(np.uint8)
W = wall().a; save(W, 'wall'); save(smear(W, 17, 1), 'rush'); save(smear(W, 9, 0), 'fall')

# where the light doesn't reach: two edges, each a little darker. Everything right of the picture is as dark as its last column
d = np.zeros((240, 120, 4), np.uint8); d[..., :3] = (14, 6, 38)
for y in range(240): a, b = 40 - y // 8 * 2, 104 - y // 6 * 2; d[y, max(0, a):, 3] = 84; d[y, max(0, b):, 3] = 140
save(d, 'dusk')

# ── the drawer that comes out ──
FILES = [('#fff6df', '#e6d3ad', '#a8875a'), ('#fff6df', '#e6d3ad', '#a8875a'), ('#ffe2b0', '#dcb67d', '#9a6d3c'), ('#fff6df', '#e6d3ad', '#a8875a'), ('#cabcf2', '#9f8edb', '#5f4aa8')]
def inside(w, F):  # seen from above: the two sides of the drawer, and file behind file as far as the hole in the wall
    a = Sheet(w, F + 1); o = (w - DW) // 2; side = lambda y: round(o * (1 - y / F)); lip = 2 + (w > 80); R = random.Random(5)
    for y in range(F + 1): x = side(y); a.box(x, y, w - 2 * x, 1, LIT['ink']); a.box(x + 1, y, w - 2 * x - 2, 1, LIT['lo'] if y else LIT['ink']); a.box(x + lip, y, w - 2 * (x + lip), 1, '#4d1d08')
    ys, y, step = [], F - 3.0, F / 7.5
    while y > 1.5: ys.append(round(y)); y -= max(1.6, step); step *= 0.82
    for n, y in reversed(list(enumerate(ys))):
        hi, face, end = FILES[n % 5]; x = side(y) + lip + 1
        for v in range(y, F + 1): u = side(v) + lip + 1; a.box(u, v, w - 2 * u, 1, hi if v == y else face if v < y + max(2, F // 9) else end)
        a.box(x, y - 1, w - 2 * x, 1, '#4d1d08')
        if w > 55: tw = max(5, (w - 2 * x) // 6); tx = x + 2 + n * 37 % max(1, w - 2 * x - tw - 4); tall = 2 if w > 90 else 1; a.box(tx, y - tall, tw, tall, '#ff9955' if n % 3 == 1 else hi)
    return a
def out(w, F, low, steps, words=(4, 6, 3)):  # low: how much of its front there is to see. steps: how wide it is on the way
    H = F + low; strip = Sheet(w * len(steps), H); o = (w - DW) // 2
    for n, v in enumerate(steps):
        s = (v - DW) / (w - DW); f = round(F * s); one = Sheet(w, H); x = (w - v) // 2
        if n: one.box(o - 1, 0, DW + 2, DH + 1, '#0e0626'); one.put(inside(v, f), x, 0) if f > 3 else None
        one.put(front(v, round(DH * v / DW), LIT, words, blank=n == len(steps) - 1), x, f); strip.put(one, n * w, 0)
    return strip.a
def first(a, back):  # the file right behind the front: its upper edge, and a tab of it that reaches up in front of the card
    s = Sheet(a.shape[1], a.shape[0]); s.a[:] = a; w = a.shape[1]
    for y in range(back):
        x = back - y + 4; s.box(x, y, w - 2 * x, 1, '#000000'); s.a[y, x:w - x] = 0  # nothing yet between the two sides of the drawer
        if y >= back - 3: s.box(x, y, w - 2 * x, 1, ['#16101c', '#fff6df', '#e6d3ad'][y - back + 3])
    x, n = round(w * 0.12), round(w * 0.2); s.box(x + 1, 0, n - 2, 1, '#16101c'); s.box(x, 1, n, back - 3, '#16101c'); s.box(x + 1, 1, n - 2, back - 1, '#b9a9f5'); s.box(x + 1, 1, n - 2, 1, '#d9ceff'); s.box(x + 3, 3, n - 8, 1, '#6b55cf'); return s.a
for name, w, F, low, back, steps in (('', 111, 34, 65, 5, [41, 45, 51, 61, 75, 93, 111]), ('-wide', 133, 38, 68, 6, [41, 45, 53, 65, 83, 107, 133])):
    a = out(w, F, low, steps); save(a, 'out' + name); save(first(a[F - back:, -w:].copy(), back), 'fore' + name); print(name or 'phone', 'label at', label(w), 'front', round(DH * w / DW))

# ── the letters: straight bars, stem s wide, bar b high ──
def glyph(c, w, h, s, b):
    m = np.zeros((h, w), bool); mid = (h - b) // 2; g = lambda x0, y0, x1, y1: m.__setitem__((slice(max(0, y0), max(0, y1)), slice(max(0, x0), max(0, x1))), True)
    if c in 'EHKNDOAR': g(0, 0, s, h)
    if c in 'HNOARD4': g(w - s, 0, w, h)
    if c in 'ES3': [g(0, y, w, y + b) for y in (0, h - b)]
    if c in 'ESH': g(0, mid, w, mid + b)
    if c in 'OD': g(0, 0, w, b); g(0, h - b, w, h)
    if c in 'AR': g(0, 0, w, b); g(0, mid + (c == 'A'), w, mid + b)
    if c == 'S': g(0, 0, s, mid + b); g(w - s, mid, w, h)
    if c == '3': g(w // 4, mid, w, mid + b); g(w - s, 0, w, h)
    if c == 'T': g(0, 0, w, b); g((w - s) // 2, 0, (w - s) // 2 + s, h)
    if c == 'M':
        n = 2 if w < 12 else 4; e = (w - 2 * s - n) // 2; g(0, 0, w, h * 2 // 3); g(0, 0, s, h); g(w - s, 0, w, h); m[b:, s:s + e] = False; m[b:, w - s - e:w - s] = False; m[:b - 1, (w - n) // 2:(w + n) // 2] = False
    if c == 'Y': g(0, 0, s, mid + b); g(w - s, 0, w, mid + b); g(0, mid, w, mid + b); g((w - s) // 2, mid, (w - s) // 2 + s, h)
    if c == 'R': m[mid + b // 2:mid + b // 2 + max(1, b // 3), w - max(1, s // 3):] = False
    if c == 'N': n = w - 2 * s; t = round(b * 1.9); [g(s + i, y, s + i + 1, y + t) for i in range(n) for y in [round((h - t) * (i + 0.5) / n)]]
    if c == 'K':
        for y in range(h): x = s - 1 + round(abs(y + 0.5 - h / 2) / (h / 2) * (w - 2 * s)); g(x, y, x + s + 1, y + 1)
    if c == '1': k = (w - s + 1) // 2; g(k, 0, k + s, h); g(0, b // 2, k, b // 2 + b); g(0, h - b, w, h)
    if c == '4': g(0, 0, s, mid + b + b // 2); g(0, mid + b // 2, w, mid + b + b // 2)
    if c == '.': g(0, h - w, w, h)
    far = 1 if w < 22 else 2; at = {'a': lambda i, j: (j, i), 'b': lambda i, j: (j, w - 1 - i), 'c': lambda i, j: (h - 1 - j, i), 'd': lambda i, j: (h - 1 - j, w - 1 - i)}  # corners: a dot off, three on the big ones
    for q in {'S': 'ad', 'A': 'ab', 'O': 'abcd', 'R': 'b', 'D': 'bd', '3': 'bd'}.get(c, ''):
        for i in range(far):
            for j in range(far - i): m[at[q](i, j)] = False
    if c == 'Y': m[mid + b - 1, [0, w - 1]] = False
    if c == '3': m[mid + b // 2, w - 1] = False
    return m
def word(t, wide, h, s, b, gap, space=0):
    xs, x = [], 0
    for c in t:
        if c == ' ': x += space - gap
        else: w = wide.get(c, wide['*']); xs.append((c, x, w)); x += w + gap
    m = np.zeros((h, x - gap), bool)
    for c, x, w in xs: m[:, x:x + w] |= glyph(c, w, h, s - (s > 5 and c == 'M'), b)
    return m
def flat(m, col): a = np.zeros((*m.shape, 4), np.uint8); a[m] = hexc(col); return a
ANSWERS = [  # small, middle, tall, wide. In each: the printer, the hook, the days, as the keys stand
    (22, ('NO.', {'*': 34, '.': 9}, 10, 6, 5), ('HOOK 3', {'*': 15}, 4, 4, 2, 7), ('14 DAYS', {'*': 13, '1': 9}, 4, 4, 2, 6)),
    (30, ('NO.', {'*': 34, '.': 10}, 11, 8, 5), ('HOOK 3', {'*': 15}, 5, 5, 2, 7), ('14 DAYS', {'*': 13, '1': 9}, 4, 5, 2, 6)),
    (40, ('NO.', {'*': 34, '.': 11}, 12, 10, 4), ('HOOK 3', {'*': 15}, 5, 6, 2, 7), ('14 DAYS', {'*': 13, '1': 9}, 4, 6, 2, 6)),
    (46, ('NO.', {'*': 42, '.': 13}, 14, 11, 5), ('HOOK 3', {'*': 18}, 6, 7, 2, 9), ('14 DAYS', {'*': 15, '1': 11}, 5, 7, 3, 7))]
m = np.zeros((3 * sum(a[0] for a in ANSWERS), 107), bool); y = 0
for h, *three in ANSWERS:
    for t, wide, s, b, gap, *space in three: q = word(t, wide, h, s, b, gap, *space); assert q.shape[1] <= (107 if h == 46 else 88), (t, h, q.shape); m[y:y + h, :q.shape[1]] = q; y += h
save(flat(m, '#16101c'), 'words'); print('words', m.shape[::-1])

KEY = '#ff9955'
one = {'*': 8, 'E': 7, 'M': 10}; a, b = word('ESTATE', one, 14, 3, 3, 1), word('MEMORY', one, 14, 3, 3, 1); m = np.zeros((14, 111), bool); m[:, :a.shape[1]] = a; m[:, 111 - b.shape[1]:] = b; save(flat(m, KEY), 'title')
a, b = word('ESTATE', {'*': 16}, 30, 6, 6, 3), word('MEMORY', {'*': 15, 'M': 18}, 30, 6, 6, 3); m = np.zeros((64, 111), bool); m[:30] = a; m[34:] = b; save(flat(m, KEY), 'title-wide')
one = {'*': 11, 'E': 10, 'M': 14}; a, b = word('ESTATE', one, 20, 4, 4, 1), word('MEMORY', one, 20, 4, 4, 1); m = np.zeros((20, a.shape[1] + b.shape[1] + 5), bool); m[:, :a.shape[1]] = a; m[:, -b.shape[1]:] = b; save(flat(m, KEY), 'title-sheet'); print('sheet title', m.shape[::-1])

# ── two of the three pictures behind More, 161 by 34, a phone shows the middle 111: a note is cut up, and every piece gets its place. The third, the piece that comes back, is made of words: see index.html ──
def mask(w, h, *shapes):  # shapes in, whole dots out. c: a disc, o: a hole, p: a polygon
    im = Image.new('L', (w * 8, h * 8)); d = ImageDraw.Draw(im)
    for k, *s in shapes: d.polygon([(x * 8, y * 8) for x, y in s[0]], fill=255) if k == 'p' else d.ellipse([(s[0] - s[2]) * 8, (s[1] - s[2]) * 8, (s[0] + s[2]) * 8, (s[1] + s[2]) * 8], fill=255 * (k == 'c'))
    return np.asarray(im).reshape(h, 8, w, 8).mean((1, 3)) >= 127
def ring(m): g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; return g & ~m
def solid(a, m, c, low): a.a[ring(m)] = hexc(RIM); a.a[m] = hexc(c); a.a[m & ~np.roll(m, -1, 0)] = hexc(low)
RIM, HEAD, LINE = '#16101c', '#7a3208', '#c9a57c'
NOTE = ((14, 24, 17), (18, 25, 12), (11, 19, 23))  # its three parts: how long the heading is, and the two lines under it
def cut():  # on the mat: the whole note, the scissors, and what they make of it
    a = Sheet(161, 34); a.box(0, 0, 161, 34, GAP); [a.box(x, 0, 1, 34, '#24135a') for x in range(0, 161, 10)]; [a.box(0, y, 161, 1, '#24135a') for y in range(6, 34, 10)]
    x, y = 30, 2; a.box(x + 1, y + 1, 33, 30, '#0e0626'); a.box(x, y, 33, 30, RIM); a.box(x + 1, y + 1, 31, 28, '#fff6df'); a.box(x + 1, y + 28, 31, 1, '#e6d3ad')
    for k, (h, *ls) in enumerate(NOTE):
        v = y + 1 + k * 9; a.box(x + 1, v, 31, 3, KEY); a.box(x + 3, v + 1, h, 1, HEAD); [a.box(x + 3, v + 4 + 2 * j, n, 1, LINE) for j, n in enumerate(ls)]
        if k: [a.box(u, v - 1, 2, 1, RIM) for u in range(x + 1, x + 32, 4)]
    for k, (h, *ls) in enumerate(NOTE):  # every piece keeps its heading
        x, v = 98, 1 + k * 11; a.box(x + 1, v + 1, 34, 10, '#0e0626'); a.box(x, v, 34, 10, RIM); a.box(x + 1, v + 1, 32, 8, '#fff6df'); a.box(x + 1, v + 1, 32, 3, KEY); a.box(x + 3, v + 2, h, 1, HEAD); a.box(x + 1, v + 8, 32, 1, '#e6d3ad'); [a.box(x + 3, v + 5 + 2 * j, n, 1, LINE) for j, n in enumerate(ls)]
    c = 19.5  # the line they cut along
    for s in (1, -1):  # one blade and the grip across from it, then the other pair over them
        f = lambda *ps: ('p', [(px + 25, c + s * d) for px, d in ps]); solid(a, mask(161, 34, f((51, -1.6), (51, 1.4), (58, 6.6), (61, 3.6)), ('c', 87.5, c + s * 6.8, 5.6), ('o', 87.5, c + s * 6.8, 2.7)), KEY, '#d8702f')
        solid(a, mask(161, 34, f((26.5, -5.6), (36, -6.7), (40, -6.4), (51, -3), (54, 1.6), (50, 2), (44, -0.6))), '#cabcf2', '#8b77e0')
    a.box(75, 19, 2, 2, RIM); return a.a
def place():  # the map: what means the same lies close together. The question looks around itself
    a = Sheet(161, 34); a.box(0, 0, 161, 34, GAP); [a.box(x, y, 1, 1, '#46319f') for x in range(4, 161, 8) for y in range(1, 34, 8)]; qx, qy = 79, 17
    for r, col in ((14, '#46319f'), (9, '#8b77e0')): e = mask(161, 34, ('c', qx + 0.5, qy + 0.5, r + 0.5)) & ~mask(161, 34, ('c', qx + 0.5, qy + 0.5, r - 0.5)); [a.box(x, y, 1, 1, col) for y, x in zip(*np.where(e)) if r < 12 or (x + y) % 2]
    for x, y, lit in ((34, 14, 0), (44, 10, 0), (41, 21, 0), (52, 17, 0), (105, 17, 0), (115, 13, 0), (112, 25, 0), (123, 20, 0), (101, 26, 0), (86, 4, 1), (66, 19, 1), (87, 23, 1), (14, 10, 0), (17, 25, 0), (4, 18, 0), (138, 9, 0), (140, 26, 0), (150, 17, 0)): a.box(x - 1, y - 1, 9, 8, RIM); a.box(x, y, 7, 6, '#fff6df' if lit else '#8b77e0'); a.box(x, y, 7, 2, KEY if lit else '#5a45bd'); a.box(x + 1, y + 3, 5, 1, LINE if lit else '#46319f')
    a.box(qx - 4, qy - 5, 9, 11, RIM); a.box(qx - 5, qy - 4, 11, 9, RIM); a.box(qx - 4, qy - 4, 9, 9, KEY)
    for j, r in enumerate(('.###.', '##.##', '...##', '..##.', '..##.', '.....', '..##.')): [a.box(qx - 2 + i, qy - 3 + j, 1, 1, RIM) for i, ch in enumerate(r) if ch == '#']
    return a.a
save(cut(), 'cut'); save(place(), 'place')
