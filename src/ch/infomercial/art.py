# The pictures of 39 questions, at true size: one pixel here is one dot on the page. python3 src/ch/infomercial/art.py FONT [folder]
# FONT is Archivo's variable font with all its widths (Archivo[wdth,wght].ttf, SIL Open Font License); the words are set in it at weight 900, width 62.
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../images')
OFF, GLINT, BRASS, BRASSD, BRASSL = '#2f1b09', '#8a5a22', '#a06a1e', '#6a4210', '#d99a34'
GOLD, AMBER, HOT, DEEP, GLOW = '#ffdd33', '#ffaa00', '#fff6df', '#e07c00', '#3d2206'
RED, RED1, RED2, REDGLOW = '#ff4433', '#ff8a6a', '#b8201c', '#4a120c'
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def disc(n): c = (n - 1) / 2; y, x = np.mgrid[:n, :n]; return (x - c) ** 2 + (y - c) ** 2 <= (n / 2 - 0.12) ** 2
def ring(m): p = np.pad(m, 1); return m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
def lamp(n, state): # dark, being asked, right, partly right, wrong
    a = np.zeros((n, n, 4), np.uint8); m = disc(n); r = ring(m); g = m & ~r; y, x = np.mgrid[:n, :n]; c = (n - 1) / 2; put = lambda k, col: a.__setitem__(k, (*rgb(col), 255)); big = n > 15
    dots = lambda pts, col: [a.__setitem__((py, px), (*rgb(col), 255)) for px, py in pts]
    put(r, BRASS); put(r & (x + y < n - 1 - n * 0.36), BRASSL); put(r & (x + y > n - 1 + n * 0.36), BRASSD); put(g, OFF)
    if state in ('off', 'half'): dots([(4, 7), (4, 8), (5, 6), (5, 5), (6, 5), (7, 4), (8, 4)] if big else [(3, 5), (3, 6), (4, 4), (5, 3), (6, 3)], GLINT)
    if state == 'ask': put(g, HOT)
    low = (x - c + 1.2) ** 2 + (y - c + 1.2) ** 2 > (n / 2 - 1.6) ** 2; edge = r & (x + y > n - 1 + n * 0.36)
    if state in ('right', 'half'): lit = m if state == 'right' else m & (y > c); put(g & lit, GOLD); put(g & lit & low, AMBER); put(r & lit, AMBER); put(edge & lit, DEEP)
    if state == 'bad': put(g, RED); put(g & low, RED2); put(r, RED2); put(r & (x + y < n - 1 - n * 0.36), RED1)
    if state in ('right', 'bad'): dots([(4, 7), (4, 8), (5, 5), (5, 6), (5, 7), (6, 5), (6, 6), (7, 4), (7, 5), (8, 4)] if big else [(3, 5), (3, 6), (4, 4), (4, 5), (5, 3), (5, 4), (6, 3)], HOT)
    return Image.fromarray(a)
def paint(m, col): o = np.zeros((*m.shape, 4), np.uint8); o[m] = (*rgb(col), 255); return Image.fromarray(o)
def line(ims): # side by side, every frame as wide as the widest, standing on the same line on the left
    w, h = max(i.width for i in ims), max(i.height for i in ims); s = Image.new('RGBA', (w * len(ims), h))
    for k, i in enumerate(ims): s.alpha_composite(i, (k * w, 0))
    return s
def mask(text, cap, ref, S=8): # a word whose `ref` is cap pixels high: a pixel is on where more than half of it is covered
    f = lambda s: (lambda t: (t.set_variation_by_axes([900, 62]), t)[1])(ImageFont.truetype(FONT, s)); b = f(1000).getbbox(ref); size = cap * S * 1000 / (b[3] - b[1]); F = f(round(size)); im = Image.new('L', (int(F.getlength(text) * 1.1 + 40 * S), int(size * 1.8))); ImageDraw.Draw(im); x = 10 * S
    for i, c in enumerate(text): ImageDraw.Draw(im).text((x, int(size * 0.2)), c, font=F, fill=255); x += F.getlength(text[i:i + 2]) - F.getlength(text[i + 1:i + 2]) if i + 1 < len(text) else 0
    base = int(size * 0.2) + F.getmetrics()[0]; im = im.crop((im.getbbox()[0], base % S, im.width, im.height)); a = np.asarray(im, np.float32) / 255; h, w = a.shape[0] // S, a.shape[1] // S; a = a[:h * S, :w * S].reshape(h, S, w, S).mean((1, 3)) >= 0.5
    ys, xs = np.nonzero(a); return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def title(a, b, gap):
    x, y = mask('39', a, '3'), mask('questions', b, 't'); foot = np.where(y[:, -4:].any(1))[0][-1] + 1 # the last letter stands on the line, and the dot on the i can be higher than the t
    im = Image.new('RGBA', (x.shape[1] + gap + y.shape[1], x.shape[0] + y.shape[0] - foot)); im.paste(paint(x, HOT), (0, 0)); im.paste(paint(y, HOT), (x.shape[1] + gap, x.shape[0] - foot)); return im
def save(im, name): im.quantize(32, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(OUT, name)); print(name, im.size)

def tries(): # one try: wrong, right, partly right
    out = []
    for k in 'XRP':
        a = np.zeros((7, 7, 4), np.uint8); m = disc(7); r = ring(m); g = m & ~r; y = np.mgrid[:7, :7][0]; put = lambda w, c: a.__setitem__(w, (*rgb(c), 255)); lit = m if k != 'P' else m & (y > 3); put(r, BRASS); put(g, OFF)
        put(g & lit, RED if k == 'X' else GOLD); put(r & lit, RED2 if k == 'X' else AMBER); a[2, 2:4] = (*rgb(HOT), 255) if k != 'P' else a[2, 2]; out.append(Image.fromarray(a))
    return line(out)

if __name__ == '__main__':
    for n, h, tag in ((11, 19, '-small'), (13, 21, ''), (17, 25, '-tall'), (20, 30, '-wide')):
        save(line([lamp(n, k) for k in ('off', 'ask', 'right', 'half', 'bad')]), f'questions-lamp{tag}.png')
        r = ring(disc(h - 2)) if h % 2 else ring(disc(h - 4)); mark = np.zeros((h, h), bool); q = (h - r.shape[0]) // 2; mark[q:h - q, q:h - q] = r; save(line([paint(disc(h), GLOW), paint(disc(h), REDGLOW), paint(mark, HOT)]), f'questions-light{tag}.png') # the light on the wall, and the ring around the lamp you picked
    save(title(27, 15, 4), 'questions-title.png'); save(title(38, 21, 6), 'questions-title-wide.png'); save(tries(), 'questions-try.png')
    save(line([paint(mask('0', 33, '0'), HOT), paint(mask('2', 33, '0'), RED)]), 'questions-count.png'); m = mask('wrong', 21, 't'); save(line([paint(m, HOT), paint(m, RED)]), 'questions-wrong.png') # how many wrong, none or two, and the word beside it
