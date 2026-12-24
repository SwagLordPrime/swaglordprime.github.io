"""Draws everything of HOUSE RULES: python3 src/ch/rules/art.py   (needs Pillow and numpy; writes images/rules-*.png, one pixel is one dot)

rules-title.png        one line, 111 wide, for a short phone     rules-title-high.png   two lines, for a long one     rules-title-wide.png   284 wide
rules-title-short.png  the same for a low screen, a phone on its side
rules-title-mark.png   one line for the head of the sheet        rules-keys.png         NO and YES in the sizes set.js picks from
rules-crate.png        the job: every state it can be in         rules-tools.png        the hands (mine) and the arms (the AI's)
rules-rays.png         what is behind my two steps, wide enough for the widest screen there is
rules-gears.png        what is behind the AI's two, twice, half a tooth apart
rules-belt.png         the rubber of the belt, then its rollers in four positions
rules-rail.png         what the tools hang from                rules-live.png         LIVE, for a wide screen and for a phone, high and less high
rules-steps.png        the four steps for the sheet, each in the middle of its work, one under the other
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageColor, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
CREAM, INK, RED = '#fff6df', '#16101c', '#cc1111'
WOOD, WOOD_HI, WOOD_LO, WOOD_DK = '#ffcc33', '#ffec9e', '#e09a1c', '#a8650f'  # the crate
GLOVE_LO, SLEEVE, SLEEVE_HI = '#d6c39a', '#2a2236', '#5a4d6e'                     # my hand
STEEL, STEEL_HI, STEEL_LO = '#b4c2ea', '#f0f4ff', '#6b7fc4'                        # the AI's arms
RED_LO, BLUE, RAIL, RAIL_HI = '#ab1111', '#1144bb', '#5a4d6e', '#8a7f9c'              # my wall's rays, the AI's wall, the rail
STEPS = {0: [], 1: [1], 2: [2, 1], 3: [3, 2, 1], 4: [4, 2, 1, 1], 5: [5, 3, 2, 1, 1]}


def glyph(ch, w, h, s, b, r):
    """One tall letter out of bars. s: width of a stem, b: height of a bar, r: how far an outer corner is cut."""
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); mid = (h - b) // 2; q = max(0, min(r - 1, (w - 2 * s) // 4))  # q: the same for a corner inside
    def bar(x0, y0, x1, y1, v=255): x1 > x0 and y1 > y0 and d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=v)
    def cut(x, y, sx, sy, n=r, v=0):  # a corner at x, y, taken off in steps towards sx, sy
        for i, c in enumerate(STEPS[n]):
            for j in range(c): im.putpixel((x + sx * j, y + sy * i), v)
    def hole(x0, y0, x1, y1, corners=''):
        bar(x0, y0, x1, y1, 0)
        for c in corners.split(): cut(x0 if c[1] == 'l' else x1 - 1, y0 if c[0] == 't' else y1 - 1, 1 if c[1] == 'l' else -1, 1 if c[0] == 't' else -1, q, 255)
    if ch == 'H': bar(0, 0, s, h); bar(w - s, 0, w, h); bar(0, mid, w, mid + b)
    if ch == 'O': bar(0, 0, w, h); hole(s, b, w - s, h - b, 'tl tr bl br'); cut(0, 0, 1, 1); cut(w - 1, 0, -1, 1); cut(0, h - 1, 1, -1); cut(w - 1, h - 1, -1, -1)
    if ch == 'U': bar(0, 0, w, h); hole(s, 0, w - s, h - b, 'bl br'); cut(0, h - 1, 1, -1); cut(w - 1, h - 1, -1, -1)
    if ch == 'S':
        end = max(2 if h > 14 else 1, (mid - b) // 2); bar(0, 0, w, h); hole(s, b, w - s, mid, 'tl tr bl'); hole(w - s, b + end, w, mid); hole(s, mid + b, w - s, h - b, 'tr bl br'); hole(0, mid + b, s, h - b - end)
        cut(0, 0, 1, 1); cut(w - 1, 0, -1, 1); cut(0, h - 1, 1, -1); cut(w - 1, h - 1, -1, -1); cut(0, mid + b - 1, 1, -1); cut(w - 1, mid, -1, 1)
    if ch == 'E': bar(0, 0, s, h); bar(0, 0, w, b); bar(0, mid, w - max(1, w // 9), mid + b); bar(0, h - b, w, h)
    if ch == 'R': bar(0, 0, w, h); hole(s, b, w - s, mid, 'tr br'); hole(s, mid + b, w - s, h, 'tr'); cut(w - 1, 0, -1, 1); n = max(1, b // 3); bar(w - n, mid + b // 2 - n // 2, w, mid + b // 2 - n // 2 + max(1, n), 0)
    if ch == 'L': bar(0, 0, s, h); bar(0, h - b, w, h)
    if ch == 'I': bar(0, 0, w, h)
    if ch == 'V':  # two arms that meet: at the foot it is as wide as one of them
        arm = round(s * 1.08)
        for y in range(h): x = round((w - s) / 2 * min(1, y / (h - 1) * 1.02)); bar(x, y, min(x + arm, (w + 1) // 2), y + 1); bar(max(w - x - arm, w // 2), y, w - x, y + 1)
    if ch == 'Y' and w > 20:  # room for two slanted arms
        c = s + (w - s) % 2; low = round(h * 0.6); arm = round(s * 1.12)
        for y in range(low): f = y / (low - 1); x = round((w - c) / 2 * f * 0.98); bar(x, y, min(x + arm, w // 2), y + 1); bar(max(w - x - arm, w // 2), y, w - x, y + 1)
        bar((w - c) // 2, low - 1, (w + c) // 2, h)
    elif ch == 'Y': c = s + (w - s) % 2; low = round(h * 0.56); bar(0, 0, s, low); bar(w - s, 0, w, low); bar(0, low - b, w, low); bar((w - c) // 2, low, (w + c) // 2, h); cut(0, low - 1, 1, -1); cut(w - 1, low - 1, -1, -1); hole(s, 0, w - s, low - b, 'bl br')
    if ch == 'N':
        bar(0, 0, s, h); bar(w - s, 0, w, h); inner = w - 2 * s; tall = round(h * 0.46)
        for i in range(inner): y = round((i + 0.5) / inner * (h - tall)); bar(s + i, y, s + i + 1, y + tall)
    return im


def word(text, w, h, s, b, r, gap, space=0, ink=INK):
    im = Image.new('RGBA', (sum(space if c == ' ' else w + gap for c in text) - gap, h), (0, 0, 0, 0)); x = 0
    for c in text:
        if c == ' ': x += space; continue
        im.paste(Image.new('RGBA', (w, h), ink), (x, 0), glyph(c, w, h, s, b, r)); x += w + gap
    return im


# ── shapes on whole dots: a mask of True and False, then an ink line around it, a light upper left edge and a dark lower right one ──
def grid(im): h, w = np.array(im).shape[:2]; return np.mgrid[0:h, 0:w]
def box(im, x0, y0, x1, y1): y, x = grid(im); return (x >= x0) & (x < x1) & (y >= y0) & (y < y1)
def disc(im, cx, cy, r): y, x = grid(im); return (x - cx) ** 2 + (y - cy) ** 2 <= r * r
def rod(im, x0, y0, x1, y1, r, flat=False):  # a thick line; flat: with square ends
    y, x = grid(im); dx, dy = x1 - x0, y1 - y0; n = dx * dx + dy * dy or 1; t = ((x - x0) * dx + (y - y0) * dy) / n; on = (t >= 0) & (t <= 1); t = np.clip(t, 0, 1); m = (x - x0 - t * dx) ** 2 + (y - y0 - t * dy) ** 2 <= r * r; return m & on if flat else m
def move(m, dx, dy):
    o = np.zeros_like(m); h, w = m.shape; o[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = m[max(0, -dy):h - max(0, dy), max(0, -dx):w - max(0, dx)]; return o
def dye(im, m, c): im.paste(Image.new('RGBA', im.size, c), (0, 0), Image.fromarray((m * 255).astype('uint8')))
def part(im, m, fill, lo=None, hi=None, line=INK, deep=1):
    if line: dye(im, m | move(m, 1, 0) | move(m, -1, 0) | move(m, 0, 1) | move(m, 0, -1), line)
    dye(im, m, fill)
    if hi: dye(im, m & ~move(m, 1, 1), hi)
    if lo: dye(im, m & ~(move(m, -deep, -deep) & move(m, 0, -deep) & move(m, -deep, 0)), lo)
def clear(im, m): a = np.array(im); a[m] = 0; return Image.fromarray(a)
def blank(w, h): return Image.new('RGBA', (w, h), (0, 0, 0, 0))
def rows(im, x, y, lines, c):  # a small drawing in letters: # is a dot
    for j, l in enumerate(lines):
        for i, ch in enumerate(l):
            if ch == '#': im.putpixel((x + i, y + j), ImageColor.getrgb(c) + (255,))


# ── the crate: 41 by 34 ──
CW, CH = 41, 34
def crate(tick=False, yes=False, plaster=False):
    im = blank(CW, CH); dye(im, box(im, 0, 0, CW, CH) & ~(box(im, 0, 0, 1, 1) | box(im, 40, 0, 41, 1)), INK)
    for x0, y0, x1, y1 in ((1, 1, 40, 6), (1, 28, 40, 33), (1, 7, 6, 27), (35, 7, 40, 27)): part(im, box(im, x0, y0, x1, y1), WOOD, WOOD_LO, WOOD_HI, None)
    for i in range(4): y = 7 + 5 * i; part(im, box(im, 7, y, 34, y + 5), WOOD, None, None, None); dye(im, box(im, 7, y + 4, 34, y + 5), WOOD_LO)
    dye(im, box(im, 7, 7, 34, 8), WOOD_LO); dye(im, box(im, 7, 7, 8, 27), WOOD_LO)
    for x in (3, 37):
        for y in (3, 30): dye(im, box(im, x - 1, y - 1, x + 1, y + 1), WOOD_DK)
    if plaster:  # over the place where it was dented
        c = lambda x0, y0, x1, y1: box(im, x0, y0, x1, y1); part(im, c(16, 1, 33, 8) & ~(c(16, 1, 17, 2) | c(32, 1, 33, 2) | c(16, 7, 17, 8) | c(32, 7, 33, 8)), CREAM, GLOVE_LO, None); dye(im, c(21, 1, 28, 8), GLOVE_LO)
        for i in range(8): x, y = 22 + i % 3 * 2 + i // 3 % 2 * 0, 2 + i // 3 * 2; dye(im, c(x, y, x + 1, y + 1), WOOD_DK)
    if tick: rows(im, 9, 10, ('........##', '.......###', '......###.', '##...###..', '###.###...', '.#####....', '..###.....'), INK)
    if yes: part(im, box(im, 3, 10, 38, 25), CREAM, GLOVE_LO, None); im.alpha_composite(word('YES', 9, 11, 3, 2, 1, 1), (6, 12))
    return im
def plan():  # what the pencil leaves: a dashed line
    im = blank(CW, CH)
    for x in range(CW): x % 5 < 3 and [im.putpixel((x, y), ImageColor.getrgb(CREAM) + (255,)) for y in (0, 1, CH - 2, CH - 1)]
    for y in range(CH): (y + 1) % 5 < 3 and [im.putpixel((x, y), ImageColor.getrgb(CREAM) + (255,)) for x in (0, 1, CW - 2, CW - 1)]
    for x in range(7, 34): x % 4 < 2 and [im.putpixel((x, y), ImageColor.getrgb(CREAM) + (255,)) for y in (6, 27)]
    for y in range(7, 27): y % 4 < 2 and [im.putpixel((x, y), ImageColor.getrgb(CREAM) + (255,)) for x in (6, 34)]
    return im
def built(upto):  # planks from the bottom up, the rest still a drawing
    im = plan(); full = crate(); top = {1: 27, 2: 12}[upto]; im.paste(full.crop((0, top, CW, CH)), (0, top)); dye(im, box(im, 0, top, CW, top + 1), INK); return im
def dented(cross=True):
    src, im = crate(tick=True), blank(CW, CH)
    for x in range(CW):
        d = max(0, round(8 - abs(x - 24) * 0.62)); col = src.crop((x, 0, x + 1, CH)); im.paste(col.crop((0, 0, 1, 15)), (x, d)); im.paste(col.crop((0, 15 + d, 1, CH)), (x, 15 + d))
    for pts in (((24, 9), (21, 13), (24, 16), (22, 21)), ((25, 9), (29, 14), (28, 18))):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]): dye(im, rod(im, x0, y0, x1, y1, 0.7), INK)
    if cross:
        a, b = rod(im, 7, 8, 33, 28, 2.6), rod(im, 33, 8, 7, 28, 2.6); part(im, a | b, RED, '#8c0a0a', '#ff6a55')
    return im


# ── the tools: 65 by 100, the crate's middle is column 32, its top edge is under the last row. Their arms are long enough for the tallest room ──
TW, TH = 65, 100
def sleeve(im, cx, y):  # the arm of whoever decides: it comes down from above, a cuff at its end
    part(im, box(im, cx - 10, 0, cx + 11, y), SLEEVE, INK, SLEEVE_HI); part(im, box(im, cx - 8, y, cx + 9, y + 4), CREAM, GLOVE_LO, None); dye(im, box(im, cx + 4, y + 1, cx + 6, y + 3), WOOD_LO)
def hand_pencil():
    im = blank(TW, TH); o = TH - 66; sleeve(im, 45, o + 24)
    body = rod(im, 16, o + 57, 52, o + 25, 2.6, True)
    for f in ((50, 40, 47, 47), (45, 41, 41, 49)): part(im, rod(im, f[0], o + f[1], f[2], o + f[3], 2.6), CREAM, GLOVE_LO)          # two fingers curled under
    part(im, rod(im, 45, o + 33, 44, o + 37, 7), CREAM, GLOVE_LO)                                                                # the back of the hand
    tip = rod(im, 8, o + 64, 16, o + 57, 2.6, True); y, x = grid(im); y = y - o; cone = tip & (np.abs((x - 8) * 7 + (y - 64) * 8) <= ((x - 8) * 8 - (y - 64) * 7) * 0.30 + 6)
    part(im, body, WOOD, WOOD_LO, WOOD_HI); part(im, cone, CREAM, GLOVE_LO); dye(im, cone & (x + (64 - y) < 13), INK)
    part(im, rod(im, 39, o + 34, 29, o + 42, 2.6), CREAM, GLOVE_LO); part(im, rod(im, 43, o + 43, 33, o + 47, 2.6), CREAM, GLOVE_LO)  # thumb and first finger around it
    dye(im, rod(im, 41, o + 31, 47, o + 31, 5) & box(im, 38, o + 29, 50, o + 36), CREAM)
    for x0 in (42, 46, 50): dye(im, box(im, x0, o + 30, x0 + 1, o + 34), INK)
    return im
def hand_stamp():
    im = blank(TW, TH); sleeve(im, 32, TH - 29)
    part(im, box(im, 16, TH - 6, 49, TH - 3), SLEEVE, INK, SLEEVE_HI); dye(im, box(im, 17, TH - 3, 48, TH), INK); dye(im, box(im, 18, TH - 2, 47, TH - 1), '#8a7f9c')
    part(im, rod(im, 20, TH - 18, 22, TH - 11, 2.6), CREAM, GLOVE_LO)                                                              # the thumb
    part(im, rod(im, 26, TH - 19, 38, TH - 19, 5.6), CREAM, GLOVE_LO)
    for x in (25, 30, 35, 40): part(im, rod(im, x, TH - 16, x, TH - 9, 2.1), CREAM, GLOVE_LO)
    dye(im, box(im, 23, TH - 22, 42, TH - 15), CREAM)
    for x in (27, 32, 37): dye(im, box(im, x, TH - 23, x + 1, TH - 19), INK)
    return im
def joint(im, x, y, r=5): part(im, disc(im, x, y, r), STEEL, STEEL_LO, STEEL_HI); dye(im, disc(im, x, y, 1.6), INK)
def pole(im, cx, y, w=7): part(im, box(im, cx - w // 2, 0, cx + w // 2 + 1, y), STEEL, STEEL_LO, STEEL_HI); [dye(im, box(im, cx - w // 2, k, cx + w // 2 + 1, k + 1), STEEL_LO) for k in range(3, y, 8)]
def hammer(hit):
    im = blank(TW, TH); pole(im, 57, TH - 12); jx, jy = 57, TH - 8
    if hit:
        part(im, rod(im, 30, TH - 8, jx, jy, 1.6), STEEL_LO, None, STEEL); part(im, box(im, 22, TH - 13, 40, TH - 1), STEEL, STEEL_LO, STEEL_HI, deep=2); dye(im, box(im, 25, TH - 13, 26, TH - 1), INK); dye(im, box(im, 36, TH - 13, 37, TH - 1), INK)
        for x0, y0, x1, y1 in ((17, TH - 3, 11, TH - 5), (17, TH - 7, 12, TH - 12), (45, TH - 3, 50, TH - 4), (18, TH - 11, 16, TH - 17)): dye(im, rod(im, x0, y0, x1, y1, 0.8), CREAM)
    else:
        a = np.array([-0.62, -0.78]); n = np.array([0.78, -0.62]); c = np.array([jx, jy]) + a * 26; y, x = grid(im); u = (x - c[0]) * a[0] + (y - c[1]) * a[1]; v = (x - c[0]) * n[0] + (y - c[1]) * n[1]
        part(im, rod(im, jx, jy, c[0], c[1], 1.6), STEEL_LO, None, STEEL); part(im, (np.abs(u) <= 6) & (np.abs(v) <= 9), STEEL, STEEL_LO, STEEL_HI, deep=2)
        for k in (-6, 6): dye(im, (np.abs(u) <= 6) & (np.abs(v - k) <= 0.6), INK)
    joint(im, jx, jy); return im
def claw(shut):  # its fingers reach 13 dots down the sides of the crate: the picture ends that much lower
    im = blank(TW, TH + 13); g = 0 if shut else 4; b = TH + 13; pole(im, 32, b - 26); part(im, box(im, 23, b - 34, 42, b - 26), STEEL, STEEL_LO, STEEL_HI); dye(im, box(im, 30, b - 32, 35, b - 28), INK); dye(im, box(im, 31, b - 31, 34, b - 29), WOOD if shut else STEEL_LO)
    part(im, box(im, 8 - g, b - 24, 57 + g, b - 19), STEEL, STEEL_LO, STEEL_HI)
    for s in (0, 1):
        x = 7 - g if not s else 53 + g; part(im, box(im, x, b - 24, x + 5, b - 1), STEEL, STEEL_LO, STEEL_HI); part(im, box(im, x + 3 if not s else x - 2, b - 6, x + 7 if not s else x + 2, b - 1), INK, None, None)
    return im


# ── behind them, under them and over them ──
SHADE = (22, 16, 28, 44)  # the pattern on a wall: a little ink, so it goes with the bright wall and with the dark one
def far(w, h, cx, cy): y, x = np.mgrid[0:h, 0:w]; return y - cy, x - cx
def shaded(m): a = np.zeros(m.shape + (4,), 'uint8'); a[m] = SHADE; return Image.fromarray(a)
def rays(w=761, h=110, cy=93, cx=None): y, x = far(w, h, w // 2 if cx is None else cx, cy); return shaded((np.floor(np.arctan2(y, x) / (2 * np.pi) * 40 + 0.5) % 2 == 0) & (np.hypot(y, x) > 6))
def gears(w=161, h=110, cy=93, frames=(0, 1)):
    out = np.zeros((h * len(frames), w), bool); cx = w // 2
    for n, k in enumerate(frames):
        m = np.zeros((h, w), bool)
        for gx, gy, big, teeth, hole, turn in ((cx, cy - 4, 42, 14, 24, k * 0.5), (cx + 57, cy - 40, 22, 8, 8, 0.25 + k * 0.5), (cx - 58, cy - 30, 24, 8, 9, 0.5 + k * 0.5)):
            y, x = far(w, h, gx, gy); rr = np.hypot(y, x); m |= (rr <= np.where(np.floor((np.arctan2(y, x) / (2 * np.pi) + turn / teeth) * teeth * 2) % 2 == 0, big, big - 6)) & (rr > hole)
        out[h * n:h * (n + 1)] = m
    return shaded(out)
def belt():  # 12 wide: rubber (4 rows), then the rollers, 7 rows each, two dark rows before each, so nothing bleeds over
    im = blank(12, 4 + 4 * 9); dye(im, box(im, 0, 0, 12, 4), INK); dye(im, box(im, 2, 1, 8, 2), RAIL)
    for k in range(4):
        y = 6 + 9 * k; dye(im, box(im, 0, y - 2, 12, y + 7), INK); c = blank(12, 7); dye(c, disc(c, 6, 3, 3.2), '#cfc7b4')
        dx, dy = ((2, 0), (1, 1), (0, 2), (-1, 1))[k]; dye(c, rod(c, 6 - dx, 3 - dy, 6 + dx, 3 + dy, 0.6), INK); im.alpha_composite(c, (0, y))
    return im
def rail():  # 12 wide, 6 high: a steel beam with a bolt every 12 dots, and its shadow on whatever hangs from it
    im = blank(12, 6); dye(im, box(im, 0, 0, 12, 5), INK); dye(im, box(im, 0, 1, 12, 2), RAIL_HI); dye(im, box(im, 0, 2, 12, 4), RAIL); dye(im, box(im, 5, 2, 7, 4), INK); dye(im, box(im, 0, 5, 12, 6), (22, 16, 28, 90)); return im


# ── the same four steps for the sheet: 65 by 58, the job stands on the belt in the middle ──
SW, SH = 65, 58
def scene(wall, tone, job, tool, dx, dy, lift=0, dust=False):  # dx, dy: where the tool is, from the place where it touches the top of the job
    im = Image.new('RGBA', (SW, SH), tone); top = SH - 5 - CH - lift; im.alpha_composite(wall)
    if lift: dye(im, box(im, 13, SH - 7, 52, SH - 5), '#0c2f82')                                    # its shadow, when it is in the air
    im.alpha_composite(job, (12, top)); x, y = dx, top - TH + dy; w = tool.crop((max(0, -x), max(0, -y), min(TW, SW - x), min(tool.height, SH - y))); im.alpha_composite(w, (max(0, x), max(0, y)))
    if dust: [dye(im, box(im, *b), CREAM) for b in ((4, SH - 9, 10, SH - 5), (1, SH - 12, 4, SH - 9), (55, SH - 9, 61, SH - 5), (61, SH - 12, 64, SH - 9))]
    for x in range(0, SW, 12): im.alpha_composite(belt().crop((0, 0, min(12, SW - x), 4)), (x, SH - 5))
    dye(im, box(im, 0, SH - 1, SW, SH), INK); return im
def steps():
    red, blue = rays(SW, SH, SH - 22, 32), gears(161, 110, 93, (0,)).crop((48, 110 - SH + 3, 48 + SW, 113)); half = plan(); half.paste(blank(CW, CH), (25, 0)); out = blank(SW, 4 * SH + 3 * 2)
    for n, t in enumerate((scene(red, RED, half, hand_pencil(), 28, 19), scene(blue, BLUE, crate(), hammer(True), 0, 1, dust=True), scene(blue, BLUE, crate(), claw(True), 0, 0, lift=7), scene(red, RED, crate(tick=True, yes=True), hand_stamp(), 0, -4))): out.paste(t, (0, n * (SH + 2)))
    return out


# ── LIVE: on a phone as wide as the column, on a wide screen one letter over each step ──
LIVE = {'phone': (111, ((0, 27), (33, 12), (51, 30), (86, 25))), 'wide': (284, ((3, 61), (94, 24), (145, 65), (216, 61)))}  # how wide, and for each letter where it starts and how wide it is
def live(kind, h):
    w, at = LIVE[kind]; im = blank(w, h); s, b = ((12, 9) if kind == 'phone' else (24, 12)); b = round(b * h / 44)
    for ch, (x, n) in zip('LIVE', at): im.paste(Image.new('RGBA', (n, h), INK), (x, 0), glyph(ch, n, h, n if ch == 'I' else 10 if ch == 'V' and n < 40 else s, b, 4))
    return im


def save(im, name, colours=None):
    if colours: im = im.quantize(colours, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    im.save(ROOT / 'images' / name, optimize=True); print(name, im.size, (ROOT / 'images' / name).stat().st_size)
def side_by_side(ims, gap=2):
    s = blank(sum(i.width + gap for i in ims) - gap, max(i.height for i in ims)); x = 0
    for i in ims: s.paste(i, (x, 0)); x += i.width + gap
    return s


if __name__ == '__main__':
    save(word('HOUSE RULES', 9, 17, 3, 3, 1, 2, 3), 'rules-title.png')
    save(word('HOUSE RULES', 24, 27, 9, 6, 3, 4, 8), 'rules-title-wide.png')
    save(word('HOUSE RULES', 24, 20, 9, 4, 3, 4, 8), 'rules-title-short.png')
    save(word('HOUSE RULES', 15, 19, 5, 4, 2, 2, 5), 'rules-title-mark.png')
    high = blank(111, 2 * 25 + 3)
    for i, t in enumerate(('HOUSE', 'RULES')): high.paste(word(t, 20, 25, 7, 6, 3, 3).crop((0, 0, 111, 25)), (0, i * 28))
    save(high, 'rules-title-high.png')
    y, sizes = 0, ((17, 17, 6, 4, 2, 3), (17, 26, 6, 5, 2, 3), (30, 14, 11, 3, 2, 5), (30, 20, 11, 4, 3, 5), (30, 27, 11, 6, 3, 5)); keys = blank(100 + 2 + 65, sum(s[1] + 2 for s in sizes))
    for w, h, s, b, r, gap in sizes: yes, no = word('YES', w, h, s, b, r, gap), word('NO', w, h, s, b, r, gap, ink=CREAM); keys.paste(yes, (0, y)); keys.paste(no, (102, y)); print(f'keys: YES {yes.size}, NO {no.size}, from row {y}'); y += h + 2
    save(keys, 'rules-keys.png')
    save(side_by_side([plan(), built(1), built(2), crate(), crate(tick=True), crate(tick=True, yes=True), dented(), dented(False), crate(plaster=True), crate(plaster=True, tick=True), crate(plaster=True, tick=True, yes=True)]), 'rules-crate.png', 32)
    tools = [hand_pencil(), hammer(False), hammer(True), claw(False), claw(True), hand_stamp()]
    save(side_by_side(tools), 'rules-tools.png', 32); save(rays(), 'rules-rays.png', 2); save(gears(), 'rules-gears.png', 2); save(belt(), 'rules-belt.png'); save(rail(), 'rules-rail.png'); word4 = blank(284, 44 + 2 + 34 + 2 + 44 + 2 + 34)
    for y, a in ((0, ('wide', 44)), (46, ('wide', 34)), (82, ('phone', 44)), (128, ('phone', 34))): word4.paste(live(*a), (0, y))
    save(word4, 'rules-live.png', 2); save(steps(), 'rules-steps.png', 48)
