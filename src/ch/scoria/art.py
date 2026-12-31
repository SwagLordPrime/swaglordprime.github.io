"""Draws SCORIA's channel, one pixel to the dot: python3 src/ch/scoria/art.py   (needs Pillow and numpy)
The name cut out of rock with the fire coming up in it, once more small for the top of the sheet, the ruins, the ground they fight on, and what the king of the sheet stands in front of.
The three who fight, images/scoria-near.png and scoria-far.png, are drawn by hand, by a script of their own. images/scoria-roster.png and scoria-king.png
are the new game's own drawings, pixel for pixel, with a thin edge around each. crew.webp and rock.png beside this script are the twenty of the first
version and the rock they stand on: the picture on GitHub needs them."""
import os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', '..', 'images')  # beside the script lies what the site itself never loads
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
INK = hx('#16101c')
LAVA = np.array([hx(c) for c in ['#1c0c09', '#3a1710', '#6a2312', '#b8390f', '#ff5a1f', '#ff8f2e', '#ffc74a', '#fff1bf']])
SKY = hx('#140a08')
ASH = np.array([hx(c) for c in ['#b7a18b', '#cbb59c', '#dcc8af', '#eedcc4', '#fbe9d2']])
# letters in a box of 100 by 100: heavy, hewn, the corners cut off. First what is stone, then the holes in it
LETTERS = {
    'S': ([[(12, 0), (90, 0), (100, 7), (100, 32), (67, 32), (67, 20), (33, 20), (33, 39), (88, 39), (100, 47), (100, 93), (90, 100), (10, 100), (0, 92), (0, 67), (33, 67), (33, 80), (67, 80), (67, 59), (12, 59), (0, 51), (0, 8)]], []),
    'C': ([[(12, 0), (90, 0), (100, 8), (100, 36), (67, 36), (67, 20), (33, 20), (33, 80), (67, 80), (67, 63), (100, 63), (100, 92), (90, 100), (12, 100), (0, 91), (0, 9)]], []),
    'O': ([[(12, 0), (88, 0), (100, 9), (100, 91), (88, 100), (12, 100), (0, 91), (0, 9)]], [[(34, 20), (66, 20), (66, 80), (34, 80)]]),
    'R': ([[(0, 0), (88, 0), (100, 9), (100, 47), (87, 56), (100, 65), (100, 100), (66, 100), (66, 68), (58, 61), (34, 61), (34, 100), (0, 100)]], [[(34, 19), (66, 19), (66, 42), (34, 42)]]),
    'I': ([[(8, 0), (92, 0), (100, 5), (100, 95), (90, 100), (10, 100), (0, 95), (0, 5)]], []),
    'A': ([[(28, 0), (72, 0), (84, 8), (100, 26), (100, 100), (66, 100), (66, 76), (34, 76), (34, 100), (0, 100), (0, 26), (16, 8)]], [[(34, 30), (43, 20), (57, 20), (66, 30), (66, 57), (34, 57)]]),
}

# the same for a name of twenty dots: thinner strokes, wider holes
SMALL = {
    'S': ([[(12, 0), (100, 0), (100, 24), (36, 24), (36, 39), (90, 39), (100, 48), (100, 92), (90, 100), (0, 100), (0, 76), (64, 76), (64, 61), (10, 61), (0, 52), (0, 9)]], []),
    'C': ([[(12, 0), (90, 0), (100, 9), (100, 33), (66, 33), (66, 24), (36, 24), (36, 76), (66, 76), (66, 67), (100, 67), (100, 91), (90, 100), (12, 100), (0, 91), (0, 9)]], []),
    'O': ([[(12, 0), (88, 0), (100, 9), (100, 91), (88, 100), (12, 100), (0, 91), (0, 9)]], [[(36, 24), (64, 24), (64, 76), (36, 76)]]),
    'R': ([[(0, 0), (88, 0), (100, 9), (100, 50), (88, 60), (100, 70), (100, 100), (66, 100), (66, 72), (56, 64), (36, 64), (36, 100), (0, 100)]], [[(36, 23), (64, 23), (64, 42), (36, 42)]]),
    'I': ([[(0, 0), (100, 0), (100, 100), (0, 100)]], []),
    'A': ([[(20, 0), (80, 0), (100, 20), (100, 100), (66, 100), (66, 76), (34, 76), (34, 100), (0, 100), (0, 20)]], [[(34, 24), (66, 24), (66, 55), (34, 55)]]),
}


def mask(ch, w, h, seed, jag, face=LETTERS):
    k = 8; im = Image.new('L', (w * k, h * k), 0); d = ImageDraw.Draw(im); r = np.random.RandomState(seed)
    put = lambda pts, j: [((x / 100 * w + r.uniform(-j, j)) * k, (y / 100 * h + r.uniform(-j, j)) * k) for x, y in pts]
    for pts in face[ch][0]: d.polygon(put(pts, jag), fill=255)
    for pts in face[ch][1]: d.polygon(put(pts, jag * 0.6), fill=0)
    return np.asarray(im).reshape(h, k, w, k).mean((1, 3)) > 127


def stones(w, h, size, seed, flat=0.8, wrap=False):
    """Which stone every pixel belongs to, and how near it is to a seam."""
    r = np.random.RandomState(seed); n = round(w / size); step = w / n; rows = int(h / size * flat) + 4; k = size / flat
    p = np.array([((i + r.uniform(0.1, 0.9)) * step, (j - 1 + r.uniform(0.15, 0.85)) * k) for j in range(rows) for i in range(n)]); who = np.arange(len(p))
    if wrap: p = np.concatenate([p, p - [w, 0], p + [w, 0]]); who = np.concatenate([who] * 3)
    else: q = np.array([(-step * 0.4, (j + 0.5) * k) for j in range(rows)] + [(w + step * 0.4, j * k) for j in range(rows)]); p = np.concatenate([p, q]); who = np.concatenate([who, len(who) + np.arange(len(q))])
    y, x = np.mgrid[0:h, 0:w]; d = np.hypot(x[..., None] - p[:, 0], (y[..., None] - p[:, 1]) * flat); o = np.sort(d, -1)
    return who[d.argmin(-1)], o[..., 1] - o[..., 0], r.uniform(-1, 1, who.max() + 1)


def logo(widths, h, gap, depth, size, glow, seed=3, jag=0.7, seam=0.8, small=False):
    """glow: how far down the letters the fire stops, 0 at the top and 1 at the bottom. Above 1 they are cold."""
    pad = 1; w = sum(widths) + gap * (len(widths) - 1) + pad * 2; high = h + depth + pad * 2; face = np.zeros((high, w), bool); x = pad
    for i, (c, cw) in enumerate(zip('SCORIA', widths)): face[pad:pad + h, x:x + cw] |= mask(c, cw, h, seed + i * 7, jag, SMALL if small else LETTERS); x += cw + gap
    who, near, n = stones(w, high, size, seed); v = (np.mgrid[0:high, 0:w][0] - pad) / h; out = np.zeros((high, w, 4), np.uint8); cold = glow > 1
    line = glow + 0.13 * n[who]; hot = v > line; s = near < seam
    stone = np.where(s, 0, np.clip(np.round(3.0 + 1.0 * n[who]), 1, 4)).astype(int); deep = (v - line) / max(0.2, 1 - glow)
    fire = np.clip(np.round(3.7 + 2.9 * deep + 0.4 * n[who]), 3, 6).astype(int); fire = np.where(s, np.clip(fire - 2, 2, 4), fire)
    col = np.where(hot[..., None], LAVA[fire], ASH[stone]); over = np.zeros_like(face); over[1:] = face[:-1]
    col = np.where((face & ~over & ~hot)[..., None], ASH[4], col); out[face, :3] = col[face]
    run = np.full(w, 99); k = np.zeros((high, w), int)  # the underside of every stroke, where the light from below lies
    for y in range(high): run = np.where(face[y], 0, run + 1); k[y] = run
    side = ~face & (k <= depth)
    if small: side &= np.cumsum(face[::-1], 0)[::-1] == 0  # the holes stay open: only the feet are lit from below
    sc = np.where(k == 1, 7, np.where(k == 2, 6, np.where(k < depth, 4, 3)))
    out[side, :3] = (np.array([hx('#8d7565'), hx('#6b5648'), hx('#4c3b33')])[np.where(k == 1, 0, np.where(k < depth, 1, 2))] if cold else LAVA[sc])[side]
    solid = face | side; out[solid, 3] = 255; ring = np.zeros_like(solid)
    for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]: ring |= np.roll(np.roll(solid, dx, 1), dy, 0)
    out[ring & ~solid] = (*INK, 255); return Image.fromarray(out)


def ground(w, h, seed=11):
    """Cooled plates, the fire in the seams: brighter the deeper it goes. The left side fits on the right."""
    who, near, n = stones(w, h, 11, seed, 1.35, wrap=True); y, x = np.mgrid[0:h, 0:w]; v = y / 46; t = np.arange(w) * 2 * np.pi / w
    top = np.round(1.2 + 0.9 * np.sin(t * 16) + 0.8 * np.sin(t * 7 + 2)).astype(int); plate = np.array([hx('#24130f'), hx('#341d17'), hx('#452920')])
    c = plate[np.clip(np.round(1 + n[who] * 1.2), 0, 2).astype(int)]; c = np.where((near < 0.95 + 0.6 * np.clip(v, 0, 1))[..., None], LAVA[np.clip(np.round(3.3 + 2.4 * v), 3, 6).astype(int)], c)
    c = np.where((y == top)[..., None], hx('#93604a'), c); out = np.zeros((h, w, 4), np.uint8); out[..., :3] = c; out[..., 3] = (y >= top) * 255; return Image.fromarray(out)


def land(w, h, seed=5):
    """The field they fight on: plates of cooled lava, small at the horizon and as big as a creature in front, each with a side you can see. Where two part, the fire shows."""
    y, x = np.mgrid[0:h + 8, 0:w]; y0, flat = 17.0, 0.4; k = (70 + y0) / 27 / flat; v = np.log(y + y0) * k; iv = np.floor(v).astype(int); part = lambda q: q - np.floor(q)
    best = np.full(v.shape, 1e9); who = np.zeros(v.shape, int)  # row by row, every row with plates of one width: nothing leans
    for j in range(-1, 2):
        b = iv + j; wide = np.exp((b + 0.5) / k) / (70 + y0) * 27; u = (x - w / 2) / wide + 7.3 * part(np.sin(b * 57.3 + seed) * 43758.5453); iu = np.floor(u).astype(int)
        for i in range(-1, 2):
            a = iu + i; d = np.hypot(a + 0.2 + 0.6 * part(np.sin(a * 127.1 + b * 311.7 + seed) * 43758.5453) - u, (b + 0.3 + 0.4 * part(np.sin(a * 269.5 + b * 183.3 + seed) * 43758.5453) - v) * 1.15)
            who = np.where(d < best, (a * 7919 + b * 104729) % 100003, who); best = np.minimum(best, d)
    tone = part(np.sin(who * 12.9898) * 43758.5453); t = np.clip((tone * 3).astype(int), 0, 2); row = y; pal = lambda *c: np.array([hx(i) for i in c])
    down, across = np.select([row > 84, row > 62, row > 38, row > 20], [5, 4, 3, 2], 1), np.select([row > 78, row > 44, row > 7], [3, 2, 1], 0); gap = np.zeros(u.shape, int)  # gap: how far below the plate above it
    for k in range(5, 0, -1): gap = np.where((np.roll(who, -k, 0) != who) & (k <= down), down - k + 1, gap)
    split = np.zeros(u.shape, bool)
    for k in (1, 2, 3): split |= (np.roll(who, -k, 1) != who) & (k <= across)
    face = np.where((row < 12)[..., None], pal('#210e0b', '#260f0b', '#2b110c')[t], np.where((row < 34)[..., None], pal('#2a1410', '#331913', '#3c1e16')[t], np.where((row < 62)[..., None], pal('#33201a', '#3e2820', '#493027')[t], pal('#3d2820', '#4a3229', '#583d32')[t])))
    fire = pal('#4a1a10', '#8c2c10', '#cf4310', '#ff7a22', '#ffb040')[np.select([row > 84, row > 60, row > 36, row > 14], [4, 3, 2, 1], 0)]; cold = tone < 0.24  # here and there it has gone out
    fire = np.where((cold & (row < 70))[..., None], hx('#170b09'), fire); wall = (gap > 0) & (gap <= np.select([down == 5, down == 4, down == 3], [3, 2, 1], 0)); c = np.where(((gap > 0) | split)[..., None], fire, face)
    c = np.where((wall & ~split)[..., None], np.where((gap == 1)[..., None], hx('#241210'), hx('#1a0c0a')), c); lip = (gap == 0) & ~split & (np.roll(who, 1, 0) != who) & (row > 16); c = np.where(lip[..., None], np.where((row > 52)[..., None], hx('#7d5a49'), hx('#55362b')), c)
    grit = part(np.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453); c = np.where(((gap == 0) & ~split & (grit > 0.985) & (row > 26))[..., None], hx('#20110e'), c); band = row < 5; run = part(np.sin((x // 7) * 91.7 + row * 47.3) * 43758.5453)
    c = np.where(band[..., None], np.where((run > 0.72)[..., None], hx('#6a2312'), hx('#210e0b')), c); c = np.where((row == 0)[..., None], np.where((run > 0.34)[..., None], hx('#e0581c'), hx('#6a2312')), c)
    out = np.zeros((h, w, 4), np.uint8); out[..., :3] = c[:h]; out[..., 3] = 255; return Image.fromarray(out)


def ruins(w, h, seed=2, c=22, up=0, glow=1.0):
    """What is left of the city, black in front of a sun that is only fire. c: how far right of the middle the sun stands, up: how high, glow: how far its light reaches."""
    BLACK, EDGE = hx('#0f0605'), hx('#7a2414'); y, x = np.mgrid[0:h, 0:w]; a = np.zeros((h, w, 4), np.uint8); c = w // 2 + c; low = h - 6 - up; r = np.hypot(x - c, y - low)
    for rx, ry, col in [(300, 92, '#1b0b09'), (190, 74, '#260e0a'), (118, 60, '#34110c')]: a[((x - c) / rx / glow) ** 2 + ((y - low) / ry / glow) ** 2 <= 1] = (*hx(col), 255)
    a[r <= 47.4] = (*hx('#5a1710'), 255); a[r <= 38.4] = (*hx('#74200f' if not up else '#8c2a10'), 255); q = np.random.RandomState(seed); solid = np.zeros((h, w), bool)
    def tower(x0, wide, tall, broken, keep):
        x0 += w // 2; top = h - tall; jag = [top + (int(q.randint(0, broken)) if broken else 0) for _ in range(wide // 3 + 2)]
        for i in range(wide): solid[max(0, jag[i // 3]):, x0 + i] = True
        if keep:
            solid[top + 8:top + 12, x0 - 2:x0 + wide + 2] = True
            for i in range(x0 - 2, x0 + wide + 1, 5): solid[top + 5:top + 8, i:i + 3] = True
        for k in range(4):
            u, v = x0 + 3 + int(q.randint(0, max(1, wide - 7))), top + 16 + k * 11 + int(q.randint(0, 4))
            if v < h - 10 and wide > 10 and q.rand() > 0.3: solid[v:v + 4, u:u + 2] = False
    def arch(x0, wide, tall):
        x0 += w // 2; top = h - tall; solid[top:, x0:x0 + wide] = True; m = x0 + (wide - 1) / 2; k = wide / 2 - 4; solid[(np.hypot(x - m, np.minimum(0, y - top - 4 - k)) <= k)] = False; solid[top - 2:top, x0 + 3:x0 + 9] = True
    for t in [(-56, 15, 58, 7, 1), (-38, 9, 31, 6, 0), (-27, 12, 19, 5, 0), (49, 10, 36, 6, 0), (60, 17, 24, 8, 0), (-90, 12, 36, 6, 0), (-116, 18, 70, 9, 1), (-146, 14, 36, 7, 0), (-184, 16, 52, 7, 1), (-222, 22, 31, 8, 0), (82, 14, 60, 6, 1), (130, 12, 34, 6, 0), (146, 19, 72, 9, 1), (184, 14, 42, 7, 0), (218, 17, 52, 7, 1), (250, 14, 30, 7, 0)]:
        if abs(t[0]) + t[1] + 3 < w // 2: tower(*t)
    for t in [(-78, 20, 24), (98, 26, 29), (-208, 24, 27)]:
        if abs(t[0]) + t[1] < w // 2: arch(*t)
    foot = 2 + 2.2 * np.sin(np.arange(w) * 0.31) + 1.8 * np.sin(np.arange(w) * 0.83 + 2); solid |= y >= h - np.maximum(1, foot).astype(int)
    a[solid] = (*BLACK, 255); left, right, up = solid & ~np.roll(solid, 1, 1), solid & ~np.roll(solid, -1, 1), solid & ~np.roll(solid, 1, 0); near = np.abs(x - c) < 120
    a[(((x > c) & left) | ((x < c) & right)) & near & (r > 30)] = (*hx('#5a1a10'), 255); a[up & near & (y < h - 8)] = (*hx('#471510'), 255); return Image.fromarray(a)


def save(im, name): im.save(os.path.join(OUT, name)); print(name, im.size, f'{os.path.getsize(os.path.join(OUT, name)) / 1024:.1f} KB')
def strip(ims): s = Image.new('RGBA', (sum(i.width for i in ims), ims[0].height)); [s.paste(im, (k * im.width, 0)) for k, im in enumerate(ims)]; return s
def flat(im):  # the same picture with a list of its colours: nothing changes but the size
    a = np.asarray(im.convert('RGBA')).copy(); a[a[..., 3] == 0] = 0; c, i = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    if len(c) > 256: return im.convert('RGBA').quantize(255, method=Image.Quantize.FASTOCTREE, dither=0)
    q = Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8), 'P'); q.putpalette(c[:, :3].tobytes()); q.info['transparency'] = bytes(c[:, 3].tolist()); return q


if __name__ == '__main__':
    heat = [1.4, 0.92, 0.80, 0.69, 0.60]
    save(flat(strip([logo([18, 18, 19, 19, 8, 19], 50, 2, 4, 8, g) for g in heat])), 'scoria-logo.png')
    save(flat(strip([logo([48, 48, 50, 50, 20, 48], 64, 4, 6, 10, g + 0.02) for g in heat])), 'scoria-logo-wide.png')
    save(flat(logo([18, 18, 18, 18, 9, 18], 21, 2, 3, 8, 0.66, jag=0.15, seam=0.5, small=True)), 'scoria-title.png'); save(flat(ruins(560, 112)), 'scoria-ruins.png'); save(flat(land(560, 128)), 'scoria-land.png')
    save(flat(ruins(400, 90, c=0, up=38)), 'scoria-throne.png')  # behind the king, at the top of the sheet
    flat(ground(480, 80)).save(os.path.join(HERE, 'rock.png'))  # the twenty of the first version stand on it in the picture on GitHub
