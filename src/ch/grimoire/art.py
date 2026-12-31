"""GRIMOIRE's name and his stamps. The mage himself is made in six steps, all of them in this folder:
   python3 poses.py                                               how his joints are bent, which way the wind blows: writes shots.json, 93 photographs to take
   node photo.cjs PHOTOS         mage.glsl describes him as solid shapes; this photographs every part and pose of him
   python3 sheet.py PHOTOS ../../../images/grimoire-mage.png      pix.py turns the photographs into pixels, all of them on one sheet. The tables ROBE to ARMS for set.js go to PHOTOS/table.txt
   python3 hall.py ../../../images/grimoire-hall.png              the hall of books behind him. It prints where the candles stand
   python3 near.py PHOTOS ../../../images                         closer up, eight moments of him, for the case study's page; and man.png, for the pictures on other channels
   node still.mjs                                                 one still of all of it, drawn by set.js itself: for browsers without scripts, and for the share picture
   python3 art.py                                                 this file: images/grimoire-name.png, grimoire-name-wide.png, grimoire-stamp.png
Needs Pillow and numpy, and fontTools with brotli for the letters. One pixel in every picture is one --dot on the page."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); OUT = os.environ.get('OUT', f'{ROOT}/images')
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def save(name, px): Image.fromarray(px).save(f'{OUT}/grimoire-{name}.png', optimize=True); print(name, px.shape[1], px.shape[0])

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
def gem(m):   # the letters as they are cut into a stone: light on their upper edges, dark on the lower ones, ink around them and a shadow under it
    p = np.pad(m, ((2, 3), (2, 2))); H, W = p.shape; o = np.zeros((H, W, 4), np.uint8); up, down = np.roll(p, 1, 0), np.roll(p, -1, 0); y, x = np.mgrid[0:H, 0:W]; ring = np.zeros_like(p)
    for dy in (-1, 0, 1, 2):
        for dx in (-1, 0, 1): ring |= np.roll(np.roll(p, dy, 0), dx, 1)
    k, ch = (y - 2) / (H - 6), (x + y) % 2 == 0; o[ring] = hexa('#07060d'); o[p] = hexa('#00bb66'); o[p & ((k > .62) | ((k > .5) & ch))] = hexa('#0b9a5a'); o[p & ((k < .2) | ((k < .32) & ch))] = hexa('#2fe08c'); o[p & ~up] = hexa('#b8ffd8'); o[p & ~down & up] = hexa('#0a6a44'); return o[1:, 1:-1]
TYPE = {'P6': '#####. ###### ##..## ##..## ##..## ###### #####. ##.... ##.... ##.... ##....', 'A6': '.####. ###### ##..## ##..## ##..## ###### ###### ##..## ##..## ##..## ##..##', 'R6': '#####. ###### ##..## ##..## ##..## #####. ####.. ##.##. ##..## ##..## ##..##', 'E6': '###### ###### ##.... ##.... #####. #####. ##.... ##.... ##.... ###### ######',
        'F6': '###### ###### ##.... ##.... #####. #####. ##.... ##.... ##.... ##.... ##....', 'U6': '##..## ##..## ##..## ##..## ##..## ##..## ##..## ##..## ##..## ###### .####.', 'S6': '.##### ###### ##.... ##.... #####. .##### ....## ....## ....## ###### #####.', 'D6': '#####. ###### ##..## ##..## ##..## ##..## ##..## ##..## ##..## ###### #####.',
        'N6': '##..## ###.## ###.## ###### ##.### ##.### ##..## ##..## ##..## ##..## ##..##', 'O6': '.####. ###### ##..## ##..## ##..## ##..## ##..## ##..## ##..## ###### .####.', 'T6': '###### ###### ..##.. ..##.. ..##.. ..##.. ..##.. ..##.. ..##.. ..##.. ..##..'}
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

if __name__ == '__main__':
    n = name(); save('name', gem(np.delete(n, (8, 17, 96), 1))); save('name-wide', gem(grow(n)))   # three dots less where nobody misses them: the name is as wide as the column of a phone
    save('stamp', np.concatenate([stamp('REFUSED', hexa('#c8281c'), 6), stamp('PASSED', hexa('#0a7a48'), 6), stamp('NOTED', hexa('#8a5312'), 6)], 1))
