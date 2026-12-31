"""Draws the Vault, one pixel of these pictures being one dot of the site: python3 src/ch/vault/art.py
   → images/vault-*.png. Every picture that turns red is a sheet with two halves: blue on the left, red on the right."""
import math, os, sys
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../../../images')
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
NIL = (0, 0, 0, 0)
INK, HOLE = hx('#100c26'), hx('#06061a')
WALL, SEAM = hx('#1128d6'), hx('#0c1ea6')
S0, S1, S2, S3, S4 = map(hx, ['#f2f6ff', '#c9d5fb', '#9db0ea', '#6379c9', '#364a9c'])   # steel, light to dark
Y0, Y1, Y2 = map(hx, ['#fff6bf', '#ffcf1f', '#f08a00'])
RED = {WALL: hx('#7a0719'), SEAM: hx('#5a0413'), S0: hx('#ffd3c9'), S1: hx('#ff8a7d'), S2: hx('#e23a3f'), S3: hx('#a4162a'), S4: hx('#62091c')}


class Pic:
    def __init__(s, w, h, fill=NIL): s.w, s.h = w, h; s.a = [[fill] * w for _ in range(h)]
    def dot(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y][x] = c
    def box(s, x, y, w, h, c):
        for j in range(max(0, y), min(s.h, y + h)):
            for i in range(max(0, x), min(s.w, x + w)): s.a[j][i] = c
    def plate(s, x, y, w, h, fill, light, dark, line=INK, cut=1, deep=1):
        """a raised plate: ink line, light from the top left, corners stepped. cut=2: what was there before shows at the corners"""
        under = {(i, j): s.a[j][i] for i in (x, x + w - 1) for j in (y, y + h - 1) if j < s.h} if cut == 2 else {}
        s.box(x, y, w, h, line); s.box(x + 1, y + 1, w - 2, h - 2, fill)
        s.box(x + 1, y + 1, w - 2, 1, light); s.box(x + 1, y + 1, 1, h - 2, light)
        s.box(x + 1, y + h - 1 - deep, w - 2, deep, dark); s.box(x + w - 1 - deep, y + 1, deep, h - 2, dark)
        if cut:
            for cx, cy, ix, iy in ((x, y, 1, 1), (x + w - 1, y, -1, 1), (x, y + h - 1, 1, -1), (x + w - 1, y + h - 1, -1, -1)): s.dot(cx, cy, under.get((cx, cy), NIL)); s.dot(cx + ix, cy + iy, line)
    def rivet(s, x, y): s.box(x, y, 3, 3, S4); s.box(x, y, 2, 2, S3); s.dot(x, y, S0)
    def paste(s, o, x, y):
        for j, r in enumerate(o.a):
            for i, c in enumerate(r):
                if c[3]: s.dot(x + i, y + j, c)
    def red(s):
        o = Pic(s.w, s.h); o.a = [[RED.get(c, c) for c in r] for r in s.a]; return o
    def save(s, name):
        """with a list of its few colours, which makes the file a third smaller"""
        seen = sorted({c for r in s.a for c in r}, key=lambda c: c[3]); at = {c: i for i, c in enumerate(seen)}; clear = seen[0][3] == 0
        im = Image.new('P', (s.w, s.h)); im.putpalette([v for c in seen for v in c[:3]]); im.putdata([at[c] for r in s.a for c in r])
        im.save(os.path.join(OUT, f'vault-{name}.png'), bits=next(b for b in (1, 2, 4, 8) if len(seen) <= 1 << b), **({'transparency': 0} if clear else {}))


def both(p): o = Pic(p.w * 2, p.h); o.paste(p, 0, 0); o.paste(p.red(), p.w, 0); return o


# ── the letters: cut out of steel plate, so what is closed hangs on a bridge ──
def letter(ch, w, h, s, b, g, c, k=3):
    """w, h: the box. s: stem, b: bar, g: how wide a bridge is, k: how deep the corners are cut"""
    p = Pic(w, h); full = lambda x, y, ww, hh: p.box(x, y, ww, hh, c); gap = lambda x, y, ww, hh: p.box(x, y, ww, hh, NIL)
    mid = (w - s) // 2
    def corner(which, n=k):
        for i in range(n):
            for x, y in {'tl': [(j, i) for j in range(n - i)], 'tr': [(w - 1 - j, i) for j in range(n - i)], 'bl': [(j, h - 1 - i) for j in range(n - i)], 'br': [(w - 1 - j, h - 1 - i) for j in range(n - i)]}[which]: p.dot(x, y, NIL)
    if ch == 'E' and not g: full(0, 0, w, b); full(0, (h - b) // 2, w, b); full(0, h - b, w, b)
    if ch == 'T': full(0, 0, w, b); full(mid, 0, s, h)
    elif ch == 'H': y = (h - b) // 2; full(0, 0, s, h); full(w - s, 0, s, h); full(s, y, w - 2 * s, b); gap(w - s - g, y, g, b)
    elif ch == 'E': y = (h - b) // 2; full(0, 0, s, h); full(s + g, 0, w - s - g, b); full(s + g, y, w - s - g - max(1, s // 4), b); full(s + g, h - b, w - s - g, b)
    elif ch == 'L': full(0, 0, s, h); full(s, h - b, w - s, b)
    elif ch == 'U': full(0, 0, s, h); full(w - s, 0, s, h); full(0, h - b, w, b); corner('bl'); corner('br'); gap((w - g) // 2, h - b, g, b)
    elif ch == 'O': full(0, 0, w, b); full(0, h - b, w, b); full(0, 0, s, h); full(w - s, 0, s, h); [corner(q) for q in ('tl', 'tr', 'bl', 'br')]; gap((w - g) // 2, 0, g, h)
    elif ch == 'A':
        y = round(h * 0.58); full(0, 0, s, h); full(w - s, 0, s, h); full(0, 0, w, b); full(s, y, w - 2 * s, b); corner('tl', k + 1); corner('tr', k + 1); gap((w - g) // 2, 0, g, b); gap(w - s - g, y, g, b)
    elif ch == 'V':  # straight down, then in to a point, in stairs
        turn = round(h * 0.45); run = h - turn; reach = (w - s) / 2
        for y in range(h):
            q = max(0, y - turn + 1) / run; x = round(q * reach); full(x, y, s, 1); full(w - s - x, y, s, 1)
        gap((w - g) // 2, 0, g, h)
    elif ch == 'N':
        full(0, 0, s, h); full(w - s, 0, s, h); a, z = s + g, w - s - g; n = z - a
        for y in range(h):
            x = a - round(h / n * 2) + (y * (n + 2 * round(h / n * 2)) // h) - s // 2
            for i in range(x, x + s): p.dot(i, y, c) if a <= i < z else None
    return p


def word(text, h, s, b, g, widths, gap, c, k=3, lt=0):
    """lt: how far a T moves in over the foot of the L before it, so that both are as far apart as the others"""
    W = sum(widths) + gap * (len(text) - 1) - lt; o = Pic(W, h); x = 0
    for i, (ch, w) in enumerate(zip(text, widths)): o.paste(letter(ch, w, h, s, b, g, c, k), x, 0); x += w + gap - (lt if text[i:i + 2] == 'LT' else 0)
    return o


WHITE = hx('#ffffff')
# one line for most phones, two for a long one and for a wide screen
line = Pic(111, 26); line.paste(word('THE', 11, 3, 3, 0, [7, 8, 6], 1, WHITE, 1), 0, 0); line.paste(word('VAULT', 26, 6, 6, 1, [20, 17, 17, 11, 16], 2, WHITE, 3, 5), 111 - 84, 0); line.save('title')
tall = Pic(111, 52); tall.paste(word('THE', 12, 4, 3, 1, [12, 11, 10], 2, WHITE, 1), 0, 0); tall.paste(word('VAULT', 37, 8, 8, 2, [24, 24, 24, 16, 22], 2, WHITE, 4, 7), 0, 15); tall.save('title-tall')
wide = Pic(120, 120); wide.paste(word('THE', 36, 11, 10, 2, [31, 29, 25], 3, WHITE, 3), 0, 0); wide.paste(word('VAULT', 78, 9, 11, 2, [25, 26, 26, 18, 25], 2, WHITE, 4, 8), 0, 42); wide.save('title-wide')


# ── the wheel: five spokes, six pictures of it, each a hard step further round ──
def wheel(r, turn, pad=1):
    n = 2 * r + 1 + 2 * pad; p = Pic(n, n); m = n // 2; ring, hub, spoke = max(4, round(r * 0.2)), round(r * 0.32), max(2.4, r * 0.11)
    def solid(x, y):
        d = math.hypot(x, y)
        if d <= hub or r - ring - 0.1 < d <= r + 0.35: return True
        if d > r: return False
        for i in range(5):
            t = math.radians(-90 + 72 * i + turn); u, v = x * math.cos(t) + y * math.sin(t), -x * math.sin(t) + y * math.cos(t)
            if u > 0 and abs(v) <= spoke: return True
        return False
    on = [[solid(x - m, y - m) for x in range(n)] for y in range(n)]; at = lambda x, y: 0 <= x < n and 0 <= y < n and on[y][x]
    for y in range(n):
        for x in range(n):
            if not on[y][x]:
                if any(at(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): p.dot(x, y, INK)
                continue
            lit, dim = not at(x, y - 1) or not at(x - 1, y), not at(x, y + 1) or not at(x + 1, y)
            p.dot(x, y, Y0 if lit and not dim else Y2 if dim and not lit else Y1)
    q = max(2, hub // 2); p.box(m - q, m - q, 2 * q + 1, 2 * q + 1, INK); p.box(m - q + 1, m - q + 1, 2 * q - 1, 2 * q - 1, Y2); p.box(m - q + 1, m - q + 1, 2 * q - 2, 2 * q - 2, Y1)
    return p


def wheels(r, name):
    f = [wheel(r, 12 * i) for i in range(6)]; n = f[0].w; o = Pic(n * 6, n)
    for i, p in enumerate(f): o.paste(p, n * i, 0)
    o.save(name); return n


# ── the door ──
def door(W, H, slot_w, slot_h):
    """→ the picture. The slot's hole starts at ((W - slot_w) / 2, 13)."""
    p = Pic(W, H); p.box(0, 0, W, H, INK); p.dot(0, 0, NIL); p.dot(W - 1, 0, NIL)
    p.box(1, 1, W - 2, H, S3); p.box(1, 1, W - 2, 1, S1); p.box(1, 1, 1, H, S1); p.box(W - 2, 1, 1, H, S4); p.box(5, 5, W - 11, 1, S4); p.box(5, 5, 1, H, S4); p.box(W - 6, 6, 1, H, S1)
    p.box(6, 6, W - 12, H, INK); p.box(7, 7, W - 14, H, S2); p.box(7, 7, W - 14, 1, S0); p.box(7, 7, 1, H, S0); p.box(8, 8, W - 16, 1, S1); p.box(8, 8, 1, H, S1); p.box(W - 9, 8, 2, H, S3)
    x, y = (W - slot_w) // 2, 13
    p.plate(x - 4, y - 4, slot_w + 8, slot_h + 8, S1, S0, S3, cut=2, deep=2); p.box(x - 1, y - 1, slot_w + 2, slot_h + 2, INK); p.box(x, y, slot_w, slot_h, HOLE)
    p.box(x, y + slot_h + 1, slot_w, 1, S0)
    return p, x, y


def bars(p, y, step, n):
    """the bolts that hold it, under the wheel, down to the floor of the tallest window there is"""
    for i in range(n):
        yy = y + i * step; p.plate(13, yy, p.w - 26, 11, S3, S1, S4, cut=2, deep=2)
        for x in (18, p.w - 21): p.rivet(x, yy + 4)


p, sx, sy = door(111, 660, 89, 36); r = 22
for x in (13, 95):
    for y in (61, 97): p.rivet(x, y)
bars(p, 110, 17, 33); both(p).save('door'); print('door', p.w, p.h, 'slot at', sx, sy, 'wheel', wheels(r, 'wheel'))
p, sx, sy = door(154, 560, 130, 48)
for x in (16, 135):
    for y in (76, 131): p.rivet(x, y)
bars(p, 144, 18, 24); both(p).save('door-wide'); print('wide door', p.w, p.h, 'slot at', sx, sy, 'wheel', wheels(28, 'wheel-wide'))

# ── the wall: big blocks ──
t = Pic(48, 24, WALL); t.box(0, 0, 48, 1, SEAM); t.box(0, 12, 48, 1, SEAM); t.box(10, 0, 1, 12, SEAM); t.box(34, 12, 1, 12, SEAM); t.save('wall'); t.red().save('wall-red')

# ── what it says ──
def no(W, H, w, h, s, b, name, wall=False):   # wall: it reaches the door's bright edge, so its upper corners stay shut
    c = hx('#ff2a3c'); p = Pic(W, H); p.plate(0, 0, W, H, c, hx('#ff8f8a'), hx('#b30d24'), deep=2); gap = 5; x = (W - 2 * w - gap) // 2; y = (H - h) // 2
    for i, ch in enumerate('NO'): p.paste(letter(ch, w, h, s, b, 2, WHITE, 5), x + i * (w + gap), y)
    if wall: p.dot(0, 0, INK); p.dot(W - 1, 0, INK)
    p.save(name)
no(97, 49, 41, 37, 12, 10, 'no', True); no(130, 61, 56, 47, 16, 13, 'no-wide')

# ── the plate that shuts the slot ──
def lid(w, h, name):
    p = Pic(w, h); p.box(0, 0, w, h, S2); p.box(0, 0, w, 1, S0); p.box(0, h - 3, w, 2, S3); p.box(0, h - 1, w, 1, INK)
    for y in range(6, h - 6, 6): p.box(3, y, w - 6, 1, S3); p.box(3, y + 1, w - 6, 1, S1)
    both(p).save(name)
lid(89, 36, 'lid'); lid(130, 48, 'lid-wide')

# ── the eyes: whites, two irises that slide about under the lids, and the lids: one picture for each mood ──
MOODS = 'open half dark wide cross'.split()
def eyes(W, H, rx, ry, apart, name):
    """apart: how far each eye's middle is from the middle of the slot"""
    o = Pic(W * len(MOODS), H); m, cy = (W - 1) / 2, (H - 1) / 2
    for n, mood in enumerate(MOODS):
        for y in range(H):
            for x in range(W):
                side = -1 if x < m else 1; dx, dy = x - (m + side * apart), y - cy; a, b = (rx + 2, ry + 2) if mood == 'wide' else (rx, ry); u = dx * side   # u: out from the nose
                top = {'open': -b + 2, 'half': -1, 'dark': 99, 'wide': -b, 'cross': 1 - round(u * 0.38)}[mood]; low = {'half': b - 5, 'cross': b - 4}.get(mood, 99)
                inside = (dx / a) ** 2 + (dy / b) ** 2 <= 1 and top <= dy <= low
                if not inside: o.dot(n * W + x, y, HOLE)
                elif dy < top + 2 or ((dx / a) ** 2 + ((dy - 2) / b) ** 2 > 1 and dy < 0): o.dot(n * W + x, y, S2)   # the lid's own shadow
    o.save(name)
def iris(r, name):
    n = 2 * r + 1; p = Pic(n, n)
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - r, y - r)
            if d <= r + 0.3: p.dot(x, y, INK if d <= r * 0.58 or d > r - 0.8 else Y2 if y > r + r * 0.45 else Y1)
    g = max(2, round(r * 0.36)); p.box(r - g - 1, r - g - 1, g, g, WHITE); p.save(name)
eyes(89, 36, 18, 15, 21, 'lids'); iris(9, 'iris'); eyes(130, 48, 25, 21, 30, 'lids-wide'); iris(13, 'iris-wide')


# ── behind the door, for the sheet: the same two eyes in an old desktop, in the corner of a dark room. Two pictures side by side: looking, and shut ──
ROOM, ROOM2, FLOOR, FLOOR2, SKIRT = map(hx, ['#0a1a94', '#081577', '#060f55', '#040a3c', '#1b34c8'])
def old(W, H, shut):
    p = Pic(W, H, ROOM); low, cx = 45, 24                        # low: where the wall stops, cx: where the two walls meet. What is nearer lies further left and down, two along for one
    p.box(cx, low, W - cx, H - low, FLOOR); p.box(cx, low - 4, W - cx, 3, SKIRT); p.box(cx, low - 1, W - cx, 1, INK)
    for x in range(cx):
        d = low + (cx - x) // 2; p.box(x, 0, 1, d, ROOM2); p.box(x, d, 1, H - d, FLOOR); p.box(x, d - 4, 1, 3, ROOM); p.dot(x, d - 1, INK)
    p.box(cx, 0, 1, low - 1, INK)
    x0, y0, w, h, up = 38, 14, 40, 47, 7
    for c, g in ((INK, 1), (S3, 0)):                             # the socket and its cable, which goes in at the back
        for x, y, ww, hh in ((108, 27, 1, 25), (87, 51, 22, 1)): p.box(x - g, y - g, ww + 2 * g, hh + 2 * g, c)
    p.plate(103, 17, 11, 13, S2, S0, S4, cut=2); p.box(106, 21, 5, 6, INK); p.box(107, 22, 3, 4, S3); p.dot(107, 22, S1); p.box(108, 27, 1, 4, S3); p.box(107, 28, 1, 2, INK); p.box(109, 28, 1, 2, INK)
    # the box: its shadow, top, side and front
    p.box(x0 - 3, y0 + h - 1, w + 6, 3, FLOOR2)
    for i in range(up * 2 + 1):
        u = (i + 1) // 2; p.box(x0 + w - 1 + i, y0 - u, 1, h, INK if i == up * 2 else S4); p.dot(x0 + w - 1 + i, y0 + h - 1 - u, INK)
    for u in range(1, up + 1):
        x = x0 + 2 * u - 1; p.box(x, y0 - u, w - 1, 1, S1); p.box(x - 1, y0 - u, 2, 1, INK)
    p.box(x0 + 2 * up, y0 - up - 1, w - 1, 1, INK)
    p.plate(x0, y0, w, h, S2, S0, S3, cut=0, deep=2)
    # the slot with the eyes
    sx, sy, sw, sh = x0 + 4, y0 + 4, w - 8, 14; p.box(sx - 1, sy - 1, sw + 2, sh + 2, S3); p.box(sx, sy + sh, sw + 1, 1, S0); p.box(sx + sw, sy, 1, sh + 1, S0); p.box(sx, sy, sw, sh, HOLE)
    for side in (-1, 1):
        m, c = sx + sw / 2 - 0.5 + side * 7.5, sy + sh / 2 - 0.5
        for y in range(sy, sy + sh):
            for x in range(sx, sx + sw):
                if ((x - m) / 6.4) ** 2 + ((y - c) / 5.2) ** 2 <= 1:
                    if shut: p.dot(x, y, S3) if abs(y - c - 1) < 1 else None
                    elif y - c > -4: p.dot(x, y, S2 if y - c < -2 else WHITE)
        if not shut:
            ix, iy = round(m - 1.5), round(c - 2.5)
            for j in range(6):
                for i in range(6):
                    if (i, j) not in ((0, 0), (5, 0), (0, 5), (5, 5)): p.dot(ix + i, iy + j, Y1 if j < 4 else Y2)
            p.box(ix + 2, iy + 2, 2, 2, INK); p.dot(ix + 1, iy + 1, WHITE)
    # what an old desktop has: a drive with a tray, a slot for disks, a grille, and one light
    p.plate(x0 + 4, y0 + 21, w - 8, 7, S1, S0, S3, cut=0); p.box(x0 + 7, y0 + 24, w - 18, 1, S4); p.box(x0 + w - 9, y0 + 24, 3, 1, S4)
    p.box(x0 + 11, y0 + 31, w - 22, 1, INK); p.box(x0 + 11, y0 + 32, w - 22, 1, S0)
    for i in range(4): p.box(x0 + 5, y0 + 36 + i * 2, 14, 1, S4)
    p.box(x0 + w - 14, y0 + 35, 9, 8, INK); p.box(x0 + w - 13, y0 + 36, 7, 6, S4); p.box(x0 + w - 12, y0 + 37, 5, 4, Y1); p.box(x0 + w - 12, y0 + 40, 5, 1, Y2); p.dot(x0 + w - 12, y0 + 37, WHITE)
    p.box(x0 + w - 13, y0 + h + 1, 7, 1, Y2); p.box(x0 + w - 11, y0 + h + 3, 3, 1, hx('#7a4a1a'))
    return p
a, b = old(136, 66, False), old(136, 66, True); o = Pic(272, 66); o.paste(a, 0, 0); o.paste(b, 136, 0); o.save('old')   # a phone shows 111 of its 136: from the 11th on
