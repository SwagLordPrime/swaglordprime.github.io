"""Draws the words of Up next, one pixel to the dot: python3 src/ch/workbench/art.py   (needs Pillow and numpy)
The words are cut from the same rock as SCORIA's name, because this is the next one: cold, and with the fire coming up in them.
(The field, the flames and the king are drawn by set.js itself; bench-still.png is its frozen frame. The pictures on the sheet come from jobs.py.)"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', '..', 'images')
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
INK = hx('#16101c')
LAVA = np.array([hx(c) for c in ['#1c0c09', '#3a1710', '#6a2312', '#b8390f', '#ff5a1f', '#ff8f2e', '#ffc74a', '#fff1bf']])
BONE = np.array([hx(c) for c in ['#a8927c', '#d3bfa2', '#e6d5b8', '#fbecc4', '#fff6df']])
# letters in a box of 100 by 100: heavy, hewn, the corners cut off. First what is stone, then the holes in it
LETTERS = {
    'U': ([(0, 0), (35, 0), (35, 77), (65, 77), (65, 0), (100, 0), (100, 90), (89, 100), (11, 100), (0, 90)], []),
    'P': ([(0, 0), (89, 0), (100, 10), (100, 58), (89, 68), (35, 68), (35, 100), (0, 100)], [(35, 21), (65, 21), (65, 47), (35, 47)]),
    'N': ([(0, 0), (32, 0), (66, 48), (66, 0), (100, 0), (100, 100), (68, 100), (34, 52), (34, 100), (0, 100)], []),
    'E': ([(0, 0), (92, 0), (100, 7), (100, 22), (37, 22), (37, 39), (86, 39), (86, 60), (37, 60), (37, 78), (100, 78), (100, 93), (92, 100), (0, 100)], []),
    'X': ([(0, 0), (35, 0), (50, 28), (65, 0), (100, 0), (71, 50), (100, 100), (65, 100), (50, 72), (35, 100), (0, 100), (29, 50)], []),
    'T': ([(0, 0), (100, 0), (100, 24), (68, 24), (68, 100), (32, 100), (32, 24), (0, 24)], []),
    'D': ([(0, 0), (82, 0), (100, 15), (100, 85), (82, 100), (0, 100)], [(35, 21), (57, 21), (65, 28), (65, 72), (57, 79), (35, 79)]),
    'O': ([(12, 0), (88, 0), (100, 9), (100, 91), (88, 100), (12, 100), (0, 91), (0, 9)], [(35, 21), (65, 21), (65, 79), (35, 79)]),
    'W': ([(0, 0), (25, 0), (30, 62), (40, 34), (60, 34), (70, 62), (75, 0), (100, 0), (90, 100), (63, 100), (50, 66), (37, 100), (10, 100)], []),
    'A': ([(28, 0), (72, 0), (84, 8), (100, 26), (100, 100), (66, 100), (66, 76), (34, 76), (34, 100), (0, 100), (0, 26), (16, 8)], [(35, 30), (43, 21), (57, 21), (65, 30), (65, 56), (35, 56)]),
}


def mask(ch, w, h, seed, jag):
    k = 8; im = Image.new('L', (w * k, h * k), 0); d = ImageDraw.Draw(im); r = np.random.RandomState(seed)
    put = lambda pts, j: [((x / 100 * w + r.uniform(-j, j)) * k, (y / 100 * h + r.uniform(-j, j)) * k) for x, y in pts]
    d.polygon(put(LETTERS[ch][0], jag), fill=255)
    if LETTERS[ch][1]: d.polygon(put(LETTERS[ch][1], jag * 0.6), fill=0)
    return np.asarray(im).reshape(h, k, w, k).mean((1, 3)) > 127


def stones(w, h, size, seed, flat=0.8):
    """Which stone every pixel belongs to, and how near it is to a seam."""
    r = np.random.RandomState(seed); n = round(w / size); step = w / n; rows = int(h / size * flat) + 4; k = size / flat
    p = np.array([((i + r.uniform(0.1, 0.9)) * step, (j - 1 + r.uniform(0.15, 0.85)) * k) for j in range(rows) for i in range(n)]); y, x = np.mgrid[0:h, 0:w]
    d = np.hypot(x[..., None] - p[:, 0], (y[..., None] - p[:, 1]) * flat); o = np.sort(d, -1); return d.argmin(-1), o[..., 1] - o[..., 0], r.uniform(-1, 1, len(p))


def word(text, widths, h, depth, size, glow, gap=1, space=0, seed=5, jag=0.5, seam=0.55, cell=0, plan=False):
    """glow: how far down the letters the fire stops, 0 at the top and 1 at the bottom. Above 1 they are cold. cell: every letter alone, in a box this wide."""
    xs, x = [], 1
    for i, c in enumerate(text):
        w = widths[c] if c != ' ' else space; xs.append(1 + i * cell + (cell - 2 - w) // 2 if cell else x); x += w + gap
    W = len(text) * cell if cell else x - gap + 1; high = h + depth + 2; face = np.zeros((high, W), bool)
    for i, c in enumerate(text):
        if c != ' ': face[1:1 + h, xs[i]:xs[i] + widths[c]] |= mask(c, widths[c], h, seed + i * 7, jag)
    who, near, n = stones(W, high, size, seed); v = (np.mgrid[0:high, 0:W][0] - 1) / h; out = np.zeros((high, W, 4), np.uint8); cold = glow > 1
    line = glow + 0.16 * n[who]; hot = v > line; s = near < seam
    stone = np.where(s, 0, np.clip(np.round(2.4 + 1.1 * n[who]), 1, 3)).astype(int); deep = (v - line) / max(0.2, 1 - glow)
    fire = np.clip(np.round(3.9 + 2.8 * deep + 0.4 * n[who]), 4, 6).astype(int); fire = np.where(s, np.clip(fire - 2, 3, 4), fire)
    col = np.where(hot[..., None], LAVA[fire], BONE[stone]); over = np.zeros_like(face); over[1:] = face[:-1]
    col = np.where((face & ~over & ~hot)[..., None], BONE[4], col); out[face, :3] = col[face]
    run = np.full(W, 99); k = np.zeros((high, W), int)
    for y in range(high): run = np.where(face[y], 0, run + 1); k[y] = run
    side = ~face & (k <= depth); warm = glow < 0.9
    tone = np.array([hx('#8b7468'), hx('#6b566f'), hx('#4a3437')])[np.where(k == 1, 0, np.where(k < depth, 1, 2))] if not warm else LAVA[np.where(k == 1, 6, np.where(k < depth, 4, 3))]
    out[side, :3] = tone[side]; solid = face | side; out[solid, 3] = 255; ring = np.zeros_like(solid)
    for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]: ring |= np.roll(np.roll(solid, dx, 1), dy, 0)
    out[ring & ~solid] = (*INK, 255)
    if plan: # 1 ink, 2 seam, 3 to 5 stone, 6 its upper edge, 7 to 9 the side
        kind = np.where(solid, np.where(face, np.where(face & ~over & (stone > 0), 6, stone + 2), np.where(k == 1, 7, np.where(k < depth, 8, 9))), np.where(ring, 1, 0)); how = np.clip(np.round((n[who] + 1) * 3.5), 0, 7).astype(int) * (kind > 1); out[..., 0] = kind * 25; out[..., 1] = how * 30; out[..., 2] = 0; out[..., 3] = np.where(kind, 255, 0)
    return Image.fromarray(out)


def frames(ims):
    s = Image.new('RGBA', (sum(i.width for i in ims), ims[0].height), (0, 0, 0, 0)); x = 0
    for i in ims: s.paste(i, (x, 0)); x += i.width
    return s


def save(im, name): im.quantize(255, method=2, dither=0).save(os.path.join(OUT, f'workbench-{name}.png')) if im.mode == 'RGBA' else im.convert('P', palette=1, colors=64, dither=0).save(os.path.join(OUT, f'workbench-{name}.png'))


LEAN = {'U': 16, 'P': 16, 'N': 17, 'E': 15, 'X': 17, 'T': 16}
SETS = [('tall', LEAN, 21, 3, 7, 1, 6), ('short', LEAN, 13, 2, 6, 1, 6), ('wide', {'U': 18, 'P': 18, 'N': 20, 'E': 17, 'X': 20, 'T': 19}, 28, 4, 7.5, 1, 9)]
if __name__ == '__main__':
    maps = []
    for name, w, h, depth, size, gap, space in SETS:
        im = word('UP NEXT', w, h, depth, size, 0.62, gap, space); print(name, im.size); maps.append((h, word('UP NEXT', w, h, depth, size, 9, gap, space, plan=True)))
        if name != 'short': save(im, 'title' if name == 'tall' else 'title-wide')
    # the same words as a plan: what every pixel is, and how soon its stone catches. set.js burns them by itself
    W = max(m.width for _, m in maps); plan = Image.new('RGBA', (W, sum(m.height for _, m in maps)), (0, 0, 0, 0)); y = 0; at = []
    for h, m in maps: plan.paste(m, (0, y)); at.append([y, m.width, m.height, h]); y += m.height
    import base64, io, re; o = io.BytesIO(); plan.quantize(255, method=2, dither=0).save(o, 'PNG', optimize=True); js = os.path.join(os.path.dirname(__file__), 'set.js'); s = open(js).read()
    if '/*WORDS*/' in s: s = re.sub(r"/\*WORDS\*/.*?/\*END\*/", lambda m: f"/*WORDS*/'data:image/png;base64,{base64.b64encode(o.getvalue()).decode()}'/*END*/", s, flags=re.S); s = re.sub(r"/\*PLAN\*/.*?/\*END\*/", lambda m: f'/*PLAN*/{at}/*END*/', s); open(js, 'w').write(s)
    print('plan', plan.size, len(o.getvalue()), at)
    save(word('DOWN', {'D': 26, 'O': 26, 'W': 28, 'N': 26}, 38, 4, 9, 9, cell=30), 'down'); save(word('EATEN', {'E': 20, 'A': 21, 'T': 21, 'N': 22}, 38, 4, 9, 9, cell=24), 'eaten')
