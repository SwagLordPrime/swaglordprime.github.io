"""Draws the name Wyrd and the words on its tiles, one pixel being one dot of the site: python3 src/ch/wyrd/art.py
   → images/wyrd-title*.png, wyrd-noclock*.png (the clock before the script knows the time), wyrd-words*.png (OK, OFF, NO READING, one below the other),
   wyrd-cat*.png (the station's cat asleep on that clock, twice: the second time its back is a dot higher)."""
import os, sys
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../../../images')
INK, CREAM = (0x14, 3, 3, 255), (0xff, 0xf6, 0xdf, 255)


def letter(ch, w, h, s, b, k, leg=None):
    """w, h: the box. s: how thick the uprights are, b: the bars, k: how deep the corners are cut. leg: an R with a bowl and a slanted leg (how tall the bowl is, how thick its bars, how far the leg leans), because in letters this wide a straight one reads as an A"""
    on = [[False] * w for _ in range(h)]
    def box(x, y, ww, hh, v=True):
        for j in range(max(0, y), min(h, y + hh)):
            for i in range(max(0, x), min(w, x + ww)): on[j][i] = v
    def cut(x, y, dx, dy, n=k):
        for i in range(n):
            for j in range(n - i):
                if 0 <= x + dx * j < w and 0 <= y + dy * i < h: on[y + dy * i][x + dx * j] = False
    tl, tr, bl, br = lambda n=k: cut(0, 0, 1, 1, n), lambda n=k: cut(w - 1, 0, -1, 1, n), lambda n=k: cut(0, h - 1, 1, -1, n), lambda n=k: cut(w - 1, h - 1, -1, -1, n)
    mid = (h - b) // 2
    if ch in 'MWHUNAOGDRKLFEB': box(0, 0, s, h)
    if ch in 'MWHUNAOD': box(w - s, 0, s, h)
    if ch == 'H': box(0, mid, w, b)
    elif ch == 'I': box(0, 0, w, h)
    elif ch == 'L': box(0, h - b, w, b)
    elif ch in 'FE': box(0, 0, w, b); box(0, mid, w - 1, b); ch == 'E' and box(0, h - b, w, b)
    elif ch == 'U': box(0, h - b, w, b); bl(); br()
    elif ch == 'B': box(0, 0, w, b); box(0, mid, w, b); box(0, h - b, w, b); box(w - s, 0, s, h); tr(); br(); m = mid + b // 2; [box(w - 1 - i, m - (1 - i), 1, 1 + 2 * (1 - i) - (b + 1) % 2 + 0, False) for i in range(2)]
    elif ch == 'O': box(0, 0, w, b); box(0, h - b, w, b); tl(); tr(); bl(); br()
    elif ch == 'D': box(0, 0, w, b); box(0, h - b, w, b); tr(k + 1); br(k + 1)
    elif ch == 'A': box(0, 0, w, b); box(0, round(h * 0.54), w, b); tl(); tr()
    elif ch == 'G': box(0, 0, w, b); box(0, h - b, w, b); box(w - s, mid, s, h - mid); box(w - s - max(1, s // 2), mid, s, b); tl(); tr(); bl(); br()
    elif ch == 'R' and leg:
        bowl, bar, lean = leg; e = w - 1 - (w > 30); box(0, 0, e, bar); box(0, bowl - bar, e, bar); box(e - s, 0, s, bowl); cut(e - 1, 0, -1, 1); cut(e - 1, bowl - 1, -1, -1)
        for i in range(h - bowl + 1): box(round(w - s - lean + lean * i / (h - bowl)), bowl - 1 + i, s, 1)
    elif ch == 'R': box(0, 0, w, b); box(w - s, 0, s, h); box(0, mid, w, b); tr(); box(w - 1, mid + b - 1, 1, 1, False); k > 1 and box(w - 2, mid + b - 1, 2, 1, False)
    elif ch == 'K':
        for y in range(h):
            q = abs(y - (h - 1) / 2) / ((h - 1) / 2); box(round(s - 1 + q * (w - 2 * s + 1)), y, s, 1)
    elif ch == 'N':
        for y in range(h): box(round((w - s) * y / (h - 1)), y, s, 1)
    elif ch == 'M':
        deep = round(h * 0.62)
        for y in range(deep):
            q = y / deep; x = round(q * (w / 2 - s / 2)); box(x, y, s, 1); box(w - s - x, y, s, 1)
    elif ch == 'W':
        deep = round(h * 0.64)
        for y in range(deep):
            x = round(y / deep * (w / 2 - s / 2)); box(x, h - 1 - y, s, 1); box(w - s - x, h - 1 - y, s, 1)
    elif ch == 'Y':
        turn = round(h * 0.56)
        for y in range(h):
            q = min(1, max(0, y - 2) / (turn - 2)); x = round(q * (w - s) / 2); box(x, y, s, 1); box(w - s - x, y, s, 1)
    return on


def put(im, ch, x, y, w, h, s, b, k, c, leg=None):
    for j, r in enumerate(letter(ch, w, h, s, b, k, leg)):
        for i, v in enumerate(r):
            if v: im.putpixel((x + i, y + j), c)


def title(name, W, h, s, b, k, widths, leg):
    """four letters, together as wide as the clock below them"""
    im = Image.new('RGBA', (W, h)); x = 0
    for ch, w in zip('WYRD', widths): put(im, ch, x, 0, w, h, s, b, k, CREAM, leg); x += w + 2
    assert x - 2 == W, f'{name} is {x - 2} dots wide'; im.save(os.path.join(OUT, f'wyrd-{name}.png'))


title('title', 111, 17, 7, 5, 3, (33, 24, 25, 23), (11, 4, 6)); title('title-tall', 111, 26, 7, 6, 3, (33, 24, 25, 23), (16, 5, 7))
title('title-wide', 152, 28, 10, 8, 4, (44, 34, 35, 33), (18, 6, 9))


# the clock before anyone has told it the time: --:--
def dashes(name, W, H, w, c, g, b):
    im = Image.new('RGBA', (W, H)); box = lambda x, y, ww, hh: im.paste(INK, (x, y, x + ww, y + hh)); x = 0
    for i in range(5):
        if i == 2: box(x, H // 4, c, c); box(x, H - H // 4 - c, c, c); x += c + g
        else: box(x + 1, (H - b) // 2, w - 2, b); x += w + g
    im.save(os.path.join(OUT, f'wyrd-{name}.png'))
dashes('noclock', 111, 30, 23, 7, 3, 7); dashes('noclock-wide', 152, 64, 32, 8, 4, 12)


# what a tile says. Every word is as wide as the tile leaves room for: 46
def words(name, H, big, off, no):
    """big, off: uprights and bars of OK and OFF. no: uprights and bars of NO, the bars of READING"""
    im = Image.new('RGBA', (46, H * 3)); half = (H - 2) // 2; k = 3 if H > 24 else 2
    for ch, x in (('O', 0), ('K', 24)): put(im, ch, x, 0, 22, H, *big, k + 1, INK)
    for ch, x in (('O', 0), ('F', 16), ('F', 32)): put(im, ch, x, H, 14, H, *off, k, INK)
    for ch, x in (('N', 0), ('O', 24)): put(im, ch, x, 2 * H, 22, half, *no[:2], 2, CREAM)
    x = 0
    for ch, w in zip('READING', (6, 6, 6, 7, 2, 7, 6)): put(im, ch, x, 2 * H + half + 2, w, H - half - 2, 2, no[2], 1, CREAM); x += w + 1
    im.save(os.path.join(OUT, f'wyrd-{name}.png'))
words('words', 20, (7, 5), (5, 5), (6, 3, 2)); words('words-tall', 28, (7, 7), (5, 6), (6, 4, 2)); words('words-wide', 34, (8, 8), (5, 7), (7, 5, 3))


# the station's cat. On a wide screen it is the one that lies on the TV at the end (src/ch/sign-off/night.py), in its colours by day; a phone has room for a small one
hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
FUR = {'k': '#16101c', 'u': '#6b52a0', 'd': '#33264a', 'p': '#ff8ccb', 'e': '#c6f03f', 'w': '#fff6df'}
DAY = {'#0d0820': '#16101c', '#6a63c4': '#6b52a0', '#2f2a68': '#33264a', '#d8699f': '#ff8ccb', '#c6f03f': '#c6f03f', '#cfd3f5': '#fff6df'}
SMALL = '''
.k...........k......................
.kk.........kk.uuuuuuu..............
.kpk.......kpkkkkkkkkkuuu...........
.kppkkkkkkkppkkdkdkdkdkkkuu.........
ukkkkkkkkkkkkkukdkdkdkdkdkkuu.......
ukkkkkkkkkkkkkukkkkkkkdkdkdkku......
uekkkekkkekkkeukkkkkkkkdkdkdkku.....
ukeeekkpkkeeekukkkkkuukkkdkdkkukkk..
ukkkkkkkkkkkkkukkkkkkkukkkdkdkkkkkk.
.ukkkkkkkkkkkukkkkkkkkukkkkdkkkk.kk.
.kukuk....kukuk..................kku.
..kkk......kkk...................kku.
.................................kku.
.................................kku.
.................................kkkk
..................................kkk'''.strip().split('\n')


def twice(name, one, two):
    im = Image.new('RGBA', (one.width * 2, one.height)); im.paste(one, (0, 0)); im.paste(two, (one.width, 0))
    all_ = [im.getpixel((x, y)) for y in range(im.height) for x in range(im.width)]; seen = sorted(set(all_), key=lambda c: (c[3], c)); at = {c: i for i, c in enumerate(seen)}
    o = Image.new('P', im.size); o.putpalette([v for c in seen for v in c[:3]]); o.putdata([at[c] for c in all_])
    o.save(os.path.join(OUT, f'wyrd-{name}.png'), bits=4, transparency=0)


def small(up):
    im = Image.new('RGBA', (max(map(len, SMALL)), len(SMALL)))
    for y, r in enumerate(SMALL):
        for x, c in enumerate(r):
            if c in FUR: im.putpixel((x, y), hx(FUR[c]))
    if up: back = im.crop((15, 1, 31, 7)); im.paste(back, (15, 0))
    return im


def big(n):
    im = Image.new('RGBA', (75, 44)); day = {hx(a): hx(b) for a, b in DAY.items()}
    for f, box, at in (('tail', (34, 0, 51, 27), (58, 17)), ('cat', (68 * n, 5, 68 * n + 68, 29), (0, 0))):
        part = Image.open(os.path.join(OUT, f'night-{f}.png')).convert('RGBA').crop(box); q = part.load()
        for y in range(part.height):
            for x in range(part.width): q[x, y] = day[q[x, y]] if q[x, y][3] else (0, 0, 0, 0)
        im.alpha_composite(part, at)
    return im


twice('cat', small(0), small(1)); twice('cat-wide', big(0), big(1))
