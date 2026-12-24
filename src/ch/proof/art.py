"""Draws the split-flap digits and the titles: python3 src/ch/proof/art.py   (needs Pillow; writes images/proof-*.png)

proof-digits.png, proof-digits-wide.png   the digits for a phone (cells of 26 dots) and for a wide screen (30): one set under the other, smallest first, 1 to 9, 0 and a
                   blank from left to right. A set is made for flaps of t dots: the upper half of its digits, two empty rows, the lower half, two empty rows. The hinge
                   covers the row between the halves. First every set in ivory, then all of them again in amber. set.js and style.css find a set with the numbers below.
proof-title*.png   PROOF: 111 dots wide for a phone, 284 for a wide screen, and one for the head of the sheet on a wide screen
"""
from pathlib import Path
from PIL import Image, ImageColor, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
INK, IVORY, AMBER = '#111111', '#fff6df', '#ffb52e'
ORDER = '1234567890 '
FLAPS = {'': (26, range(8, 18)), '-wide': (30, range(10, 23))}  # cell width, and the flaps there are sets for
half = lambda t: t - 1 if t < 13 else t - 2                     # how high half a digit is on a flap of t dots


def digit(ch, w, h):
    """One digit out of bars, in the manner of the title: thick stems, thin bars, corners taken off in steps."""
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); s = round(w * 0.31); b = max(3, round(h * 0.19)); r = 3 if h > 20 else 2; m = (h - b) // 2; step = {3: [3, 1, 1], 2: [2, 1]}[r]
    def bar(x0, y0, x1, y1, v=255): x1 > x0 and y1 > y0 and d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=v)
    def cut(x, y, sx, sy, v=0, n=None):
        for i, c in enumerate(n or step):
            for j in range(c): im.putpixel((x + sx * j, y + sy * i), v)
    tl, tr, bl, br = (lambda v=0: cut(0, 0, 1, 1, v)), (lambda v=0: cut(w - 1, 0, -1, 1, v)), (lambda v=0: cut(0, h - 1, 1, -1, v)), (lambda v=0: cut(w - 1, h - 1, -1, -1, v))
    def hole(y0, y1, x0=s, x1=w - s):  # a window in the middle, with one dot left standing in each corner
        bar(x0, y0, x1, y1, 0)
        for x in (x0, x1 - 1):
            for y in (y0, y1 - 1): y1 - y0 > 3 and im.putpixel((x, y), 255)
    waist = lambda x, sx: [im.putpixel((x + sx * j, m + b // 2 + i), 0) for i in ((0,) if b % 2 else (-1, 0)) for j in range(2)]  # where two bowls meet
    if ch == '1': c = (w - s) // 2 + 1; bar(c, 0, c + s, h); bar(c - s + 2, 0, c, b + 1); bar(1, h - b, w - 1, h); im.putpixel((c - s + 2, 0), 0)
    if ch == '2': bar(0, 0, w, b); bar(w - s, 0, w, m + b); bar(0, m, w, m + b); bar(0, m, s, h); bar(0, h - b, w, h); bar(0, b, s, b + max(1, b // 2)); tl(); tr(); cut(w - 1, m + b - 1, -1, -1); cut(0, m, 1, 1)
    if ch == '3': bar(0, 0, w, b); bar(w - s, 0, w, h); bar(s - 2, m, w, m + b); bar(0, h - b, w, h); bar(0, b, s, b + max(1, b // 2)); bar(0, h - b - max(1, b // 2), s, h - b); tl(); tr(); bl(); br(); waist(w - 1, -1)
    if ch == '4': bar(0, 0, s, m + b); bar(0, m, w, m + b); bar(w - s, 0, w, h)
    if ch == '5': bar(0, 0, w, b); bar(0, 0, s, m + b); bar(0, m, w, m + b); bar(w - s, m, w, h); bar(0, h - b, w, h); bar(0, h - b - max(1, b // 2), s, h - b); cut(w - 1, m, -1, 1); bl(); br()
    if ch == '6': bar(0, 0, w, h); hole(b, m); bar(w - s, b + max(1, b // 2), w, m, 0); hole(m + b, h - b); tl(); tr(); bl(); br(); cut(w - 1, m, -1, 1)
    if ch == '7': bar(0, 0, w, b); bar(w - s, 0, w, m); [bar(w - s - round((w - s) * 0.42 * (y - m) / (h - m)), y, w - round((w - s) * 0.42 * (y - m) / (h - m)), y + 1) for y in range(m, h)]; tr(0)
    if ch == '8': bar(0, 0, w, h); hole(b, m); hole(m + b, h - b); tl(); tr(); bl(); br(); waist(0, 1); waist(w - 1, -1)
    if ch == '9': bar(0, 0, w, h); hole(b, m); hole(m + b, h - b); bar(0, m + b, s, h - b - max(1, b // 2), 0); tl(); tr(); bl(); br(); cut(0, m + b - 1, 1, -1)
    if ch == '0': bar(0, 0, w, h); hole(b, h - b); tl(); tr(); bl(); br()
    return im


def digits():
    for name, (cell, ts) in FLAPS.items():
        high = sum(2 * half(t) + 4 for t in ts); sheet = Image.new('P', (cell * len(ORDER), high * 2), 0); at = {}; sheet.putpalette([v for c in ('#000000', IVORY, AMBER) for v in ImageColor.getrgb(c)])
        for n in (0, 1):  # ivory, amber
            y = n * high
            for t in ts:
                k, w = half(t), cell - 4
                for i, ch in enumerate(ORDER.strip()):
                    g = digit(ch, w, 2 * k + 1); x = i * cell + 2
                    sheet.paste(n + 1, (x, y), g.crop((0, 0, w, k))); sheet.paste(n + 1, (x, y + k + 2), g.crop((0, k + 1, w, 2 * k + 1)))
                if not n: at[t] = y
                y += 2 * k + 4
        sheet.save(ROOT / f'images/proof-digits{name}.png', transparency=0, bits=2); print(f'proof-digits{name}', sheet.size, 'amber from row', high, '  t: first row', at)


def block(d, x, y, w, h, corner=(0, 0, 0, 0), fill=INK):
    """A bar with corners cut in steps: 3, 2, 1, 1 pixels in from the edge."""
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=fill); step = {5: [5, 3, 2, 1, 1], 4: [4, 2, 1, 1], 3: [3, 1, 1], 2: [2, 1]}
    for n, r in enumerate(corner):
        for i, c in enumerate(step.get(r, [])):
            yy = y + i if n < 2 else y + h - 1 - i; xx = (x, x + c - 1) if n in (0, 3) else (x + w - c, x + w - 1); d.rectangle([xx[0], yy, xx[1], yy], fill=(0, 0, 0, 0))


def letter(ch, w, h, s, b, r, q):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); mid = round((h - b) * 0.52)
    hole = lambda x, y, ww, hh, c: block(d, x, y, ww, hh, c, (0, 0, 0, 0))
    def bowl(bottom):  # an outer shape with its hole cut out
        block(d, 0, 0, w, bottom, (0, r, r, 0)); im2 = Image.new('L', im.size, 0); e = ImageDraw.Draw(im2); e.rectangle([s, b, w - s - 1, bottom - b - 1], fill=255)
        for n in range(q): e.rectangle([w - s - (q - n), b + n, w - s - 1, b + n], fill=0); e.rectangle([w - s - (q - n), bottom - b - 1 - n, w - s - 1, bottom - b - 1 - n], fill=0)
        im.paste((0, 0, 0, 0), (0, 0), im2)
    if ch == 'P': bowl(mid + b); d.rectangle([0, 0, s - 1, h - 1], fill=INK)
    if ch == 'R':
        bowl(mid + b); d.rectangle([0, 0, s - 1, h - 1], fill=INK); left = w - s - 1; d.rectangle([left - 1, mid + b - 1, w - 3, mid + b + 1], fill=INK); d.rectangle([left, mid + b + 1, w - 1, h - 1], fill=INK); d.point([(w - 1, mid + b + 1), (w - 2, mid + b), (w - 1, mid + b)], fill=(0, 0, 0, 0))
    if ch == 'O':
        block(d, 0, 0, w, h, (r, r, r, r)); im2 = Image.new('L', im.size, 0); e = ImageDraw.Draw(im2); e.rectangle([s, b, w - s - 1, h - b - 1], fill=255)
        for n in range(q):
            for y in (b + n, h - b - 1 - n): e.rectangle([s, y, s + q - n - 1, y], fill=0); e.rectangle([w - s - (q - n), y, w - s - 1, y], fill=0)
        im.paste((0, 0, 0, 0), (0, 0), im2)
    if ch == 'F': d.rectangle([0, 0, s - 1, h - 1], fill=INK); d.rectangle([0, 0, w - 1, b - 1], fill=INK); d.rectangle([0, mid, w - 1 - max(2, w // 8), mid + b - 1], fill=INK)
    return im


def title(path, widths, gap, h, s, b, r, q):
    im = Image.new('RGBA', (sum(widths) + gap * 4, h), (0, 0, 0, 0)); x = 0
    for ch, w in zip('PROOF', widths): im.paste(letter(ch, w, h, s, b, r, q), (x, 0)); x += w + gap
    im.save(ROOT / path); print(path, im.size)


if __name__ == '__main__':
    digits(); title('images/proof-title.png', (21, 21, 21, 21, 19), 2, 19, 7, 5, 3, 1); title('images/proof-title-wide.png', (54, 54, 54, 54, 52), 4, 24, 18, 6, 4, 2); title('images/proof-title-mark.png', (43, 43, 43, 43, 41), 3, 19, 14, 5, 3, 1)
