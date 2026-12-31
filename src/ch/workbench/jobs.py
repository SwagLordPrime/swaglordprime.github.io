"""Draws the pictures on the sheet of Up next: python3 src/ch/workbench/jobs.py [OUT] [--game=FRAME.png] [--case=RENDER.png] [--dig=FOLDER]   (needs Pillow and numpy)
Each is 222 by 112 pixels, two to the dot, like the small title above them, and saved four times as big, so that it stays sharp whatever a dot measures.
On a wide screen 172 by 112 of them are seen, from the place that index.html names; the digging and the console have a picture of their own for that, so that all of it is in sight.
The game's picture, the console's and the digging (dig.cjs) are cut from a real frame, the real model and the real small world; without those files they are left as they are."""
import base64, io, os, re, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]; OPT = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
IMAGES = os.path.join(HERE, '..', '..', '..', 'images'); OUT = ARGS[0] if ARGS else IMAGES
W, H, INK = 222, 112, (22, 16, 28)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) if isinstance(h, str) else h


class Pic:
    """A picture made of hard-edged shapes: every shape is drawn eight times too big, then cut to whole pixels."""
    def __init__(s, bg, w=W, h=H): s.w, s.h = w, h; s.p = np.zeros((h, w, 3), np.uint8); s.p[:] = hx(bg)
    def mask(s, draw):
        k = 8; im = Image.new('L', (s.w * k, s.h * k), 0); draw(ImageDraw.Draw(im), k); return np.asarray(im).reshape(s.h, k, s.w, k).mean((1, 3)) > 127
    def poly(s, pts): return s.mask(lambda d, k: d.polygon([((x) * k, (y) * k) for x, y in pts], fill=255))
    def ell(s, x, y, rx, ry=None): ry = rx if ry is None else ry; return s.mask(lambda d, k: d.ellipse([(x - rx) * k, (y - ry) * k, (x + rx) * k, (y + ry) * k], fill=255))
    def limb(s, pts, r0, r1=None):
        r1 = r0 if r1 is None else r1; c = curve(pts, False); n = len(c)
        def go(d, k):
            for i, (x, y) in enumerate(c): r = r0 + (r1 - r0) * i / (n - 1); d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=255)
        return s.mask(go)
    def fill(s, m, c): s.p[m] = hx(c); return m
    def ink(s, m, c=INK): s.p[ring(m)] = hx(c); return m
    def line(s, pts, c, clip=None):
        m = np.zeros((s.h, s.w), bool)
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
            for i in range(n + 1):
                x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
                if 0 <= x < s.w and 0 <= y < s.h: m[y, x] = True
        if clip is not None: m &= clip
        s.p[m] = hx(c); return m
    def put(s, im, x, y, ok=None):
        a = np.asarray(im.convert('RGBA')); h, w = a.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(s.w, x + w), min(s.h, y + h); m = np.zeros((s.h, s.w), bool)
        if x1 > x0 and y1 > y0:
            b = a[y0 - y:y1 - y, x0 - x:x1 - x]; m[y0:y1, x0:x1] = b[..., 3] > 127
            if ok is not None: m &= ok
            c = np.zeros((s.h, s.w, 3), np.uint8); c[y0:y1, x0:x1] = b[..., :3]; s.p[m] = c[m]
        return m


def ring(m): # the pixels just outside a shape
    r = np.zeros_like(m); r[1:] |= m[:-1]; r[:-1] |= m[1:]; r[:, 1:] |= m[:, :-1]; r[:, :-1] |= m[:, 1:]; return r & ~m
def edge(m, dx, dy): # the pixels inside it that look towards (dx, dy)
    n = np.zeros_like(m); ys, xs = np.nonzero(m); y, x = ys + dy, xs + dx; ok = (y >= 0) & (y < m.shape[0]) & (x >= 0) & (x < m.shape[1]); out = np.ones(len(ys), bool); out[ok] = ~m[y[ok], x[ok]]; n[ys[out], xs[out]] = True; return n
def curve(pts, closed=True, n=14):
    p = [np.array(q, float) for q in pts]; out = []; N = len(p)
    for i in range(N if closed else N - 1):
        a, b, c, d = (p[(i + j) % N] for j in (-1, 0, 1, 2)) if closed else (p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, N - 1)])
        for t in np.linspace(0, 1, n, endpoint=False): out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    if not closed: out.append(tuple(p[-1]))
    return out
YY, XX = np.mgrid[0:H, 0:W]
def lean(im, k, foot, much=99): # every row slides a little further than the one below it: a tilt that keeps the pixels whole
    a = np.asarray(im.convert('RGBA')); pad = 24; o = np.zeros((a.shape[0], a.shape[1] + 2 * pad, 4), np.uint8)
    for y in range(a.shape[0]): d = pad + int(round(np.clip((y - foot) * k, -much, 0) if k > 0 else np.clip((foot - y) * -k, 0, much))); o[y, d:d + a.shape[1]] = a[y]
    return Image.fromarray(o), pad


def king():
    """The Barrow-King of the picture above, at his third size, laughing: his own drawing, with the eyes squeezed shut and the jaw let down."""
    s = open(os.path.join(HERE, 'set.js')).read(); sh = Image.open(io.BytesIO(base64.b64decode(re.search(r"/\*SHEET\*/'data:image/webp;base64,([^']+)'", s).group(1)))).convert('RGBA'); k = Image.new('RGBA', (106, 120))
    for x, y, w, h, dx, dy in [(0, 194, 101, 94, 2, 19), (356, 194, 26, 37, 12, 2), (382, 194, 29, 37, 65, 2), (434, 194, 11, 26, 48, 0)]: k.alpha_composite(sh.crop((x, y, x + w, y + h)), (dx, dy))
    jaw = sh.crop((411, 194, 434, 225)); long = Image.new('RGBA', (23, 38)); long.paste(jaw.crop((0, 0, 23, 17)), (0, 0)); long.paste(jaw.crop((0, 15, 23, 16)).resize((23, 7), 0), (0, 17)); long.paste(jaw.crop((0, 17, 23, 31)), (0, 24)); k.alpha_composite(long, (42, 51))
    d = ImageDraw.Draw(k); B = [hx(c) for c in ('#a8927c', '#d3bfa2', '#e6d5b8', '#fbecc4', '#fff6df')]
    for x0, x1, lit in ((37, 51, 3), (55, 69, 2)):
        d.rectangle([x0, 34, x1, 47], fill=B[lit]); d.rectangle([x0 + 1, 44, x1 - 1, 47], fill=B[lit - 1])
        m = (x0 + x1) / 2
        for t in range(3): # an eye squeezed shut: one thick bow
            pts = [(m - 6.5, 45 + t - 1), (m - 4.5, 40.5 + t), (m, 38 + t), (m + 4.5, 40.5 + t), (m + 6.5, 45 + t - 1)]; d.line(pts, fill=INK, width=2)
    return k


BLUE = ['#26357f', '#3f5fd6', '#7196ff', '#c3d8ff']
def critter(P):
    body = P.poly(curve([(78, 22), (94, 32), (112, 35), (131, 31), (148, 17)], False) + curve([(148, 17), (146, 40), (141, 60), (146, 84), (150, 104)], False) + curve([(76, 104), (81, 84), (86, 62), (82, 40), (78, 22)], False)); P.ink(body); P.fill(body, BLUE[1])
    P.fill(body & P.poly(curve([(76, 20), (96, 30), (128, 30), (120, 40), (100, 46), (92, 62), (97, 82), (92, 110), (66, 110), (70, 60)])), BLUE[2])
    P.fill(body & P.poly([(78, 22), (94, 32), (91, 39), (85, 46), (80, 36)]), BLUE[3]); P.fill(body & P.poly([(109, 34), (131, 31), (147, 18), (129, 38), (113, 40)]), BLUE[3])
    P.fill(body & P.poly(curve([(151, 20), (143, 42), (137, 61), (140, 84), (143, 108), (158, 108), (158, 20)])), BLUE[0])
    for rad, c in ((30, BLUE[2]), (25, BLUE[3]), (20, '#fff1cf')): P.fill(body & (np.hypot((XX - 114) / 1.15, YY - 91) < rad), c) # what shines out behind the phone
    for x in (105, 124): # big eyes, and they look the other way
        e = P.ell(x, 51, 8.4); P.ink(e); P.fill(e, '#fffdf4'); P.fill(e & edge(e, 0, 1), '#c3d8ff'); q = P.ell(x + 4, 52, 4.4); P.fill(q & e, INK); P.p[49:51, x + 5:x + 7] = (255, 253, 244)
    for y in (63, 64): P.line([(108, y + 1), (110, y), (112, y), (114, y + 1), (116, y + 1), (118, y), (120, y)], INK)


def table(P):
    top = P.ell(111, 146, 150, 52); P.ink(top); P.fill(top, '#b97a26'); P.fill(top & ~P.ell(111, 148, 150, 52), '#e9b050')
    P.fill(P.ell(112, 110, 66, 14) & top, '#cf9236'); P.fill(P.ell(112, 107, 44, 9) & top, '#e9b050')
    for x, y in ((57, 107), (80, 104), (87, 108), (94, 105), (131, 108)): # popcorn
        q = P.ell(x, y, 2.4, 2) | P.ell(x + 2, y - 1.6, 1.9); P.ink(q, '#7a4a10'); P.fill(q, '#fff6df'); P.fill(q & edge(q, 0, 1), '#e9c98a')


def phone(P):
    c = [(101, 73), (121, 69), (127, 101), (107, 105)]; b = P.poly(c); P.ink(ring(b) | b, '#ffe9a8'); P.ink(b); P.fill(b, '#322a55'); P.fill(b & P.poly([(101, 73), (106, 72), (112, 104), (107, 105)]), '#4b4180'); P.fill(b & edge(b, 0, -1), '#8d84d0')
    l = P.poly([(105, 76), (114, 74), (115.6, 83), (107, 85)]); P.fill(l, '#1a1530')
    for x, y in ((108, 78), (111, 82)): q = P.ell(x + 0.5, y + 0.5, 1.8); P.fill(q, '#6f8fd0'); P.p[y, x] = (230, 247, 255)
    for way, x, y, d in (([(85, 80), (85, 91), (93, 97), (101, 97)], 102, 95, 1), ([(143, 74), (145, 82), (139, 88), (129, 87)], 127, 86, -1)): # two feet in red shoes, and they hold on tight
        a = P.limb(way, 4, 3.8); P.ink(a); P.fill(a, BLUE[1]); P.fill(a & edge(a, -1, -1), BLUE[2]); s = P.poly(curve([(x - 5 * d, y - 6), (x + 2 * d, y - 6), (x + 6 * d, y - 2), (x + 6 * d, y + 4), (x - 3 * d, y + 6), (x - 6 * d, y + 1)])); P.ink(s); P.fill(s, '#ff6b4a'); P.fill(s & (edge(s, 0, 1) | edge(s, 0, 2)), '#be4228'); P.fill(s & edge(s, 0, -1), '#ffa184')


def paw(P):
    CAT, RIM = '#0d0820', '#6a63c4'; m = P.limb([(236, 131), (205, 117), (180, 106), (160, 99)], 14, 9.5) | P.ell(154, 97, 11, 11.5)
    for x, y in ((146.5, 88.5), (142.5, 96), (145.5, 104)): m |= P.ell(x, y, 5.6, 4.9)
    P.ink(ring(m) | m); P.ink(m, RIM); P.fill(m, CAT)
    for y0, y1 in ((92, 92), (100, 100)): P.line([(141, y0), (151, y1)], RIM)
    for x, y in ((141, 86.5), (137, 95.5), (140.5, 106)): t = P.poly([(x + 1, y - 2), (x - 6, y + 1), (x + 1, y + 2)]); P.ink(t); P.fill(t, '#fff8e6')
    e = np.random.RandomState(2)
    for _ in range(70):
        t = e.rand(); x, y = int(165 + 56 * t), int(94 + 24 * t + e.rand() * 7)
        if y < H and x < W - 2 and m[y, x:x + 2].all(): P.p[y, x:x + 2] = hx('#2f2a68')


def noise(w, h, cell, seed): # soft hills and dips between 0 and 1
    r = np.random.RandomState(seed); g = r.rand(h // cell + 3, w // cell + 3); y, x = np.mgrid[0:h, 0:w] / cell; i, j = y.astype(int), x.astype(int); f = lambda t: t * t * (3 - 2 * t); u, v = f(y - i), f(x - j)
    return (g[i, j] * (1 - v) + g[i, j + 1] * v) * (1 - u) + (g[i + 1, j] * (1 - v) + g[i + 1, j + 1] * v) * u
def way(pts, x, y): # how far every place is from a road or a river
    c = np.array(curve(pts, False, 10)); d = np.full(x.shape, 1e9)
    for a, b in zip(c, c[1:]): t = np.clip(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / max(1e-6, ((b - a) ** 2).sum()), 0, 1); d = np.minimum(d, np.hypot(x - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1])))
    return d
def stamp(rows, keys): return [(x, y - len(rows) + 1, hx(keys[c])) for y, r in enumerate(rows) for x, c in enumerate(r, -(len(rows[0]) // 2)) if c != '.']


def land():
    """A country seen from a tower, drawn row by row from the back to the front. The fog is a second country, made of round hills, that lies on the first one."""
    D = 252; v, x = np.mgrid[0:D, 0:W].astype(float); n = noise(W, D, 34, 5) * 0.6 + noise(W, D, 13, 8) * 0.3 + noise(W, D, 5, 2) * 0.1
    hill = np.zeros((D, W))
    for cx, cv, r, h in [(4, 84, 24, 22), (28, 80, 22, 26), (50, 86, 22, 21), (74, 79, 24, 29), (98, 86, 22, 22), (121, 80, 22, 26), (143, 85, 18, 20), (14, 97, 14, 10), (62, 97, 14, 9), (108, 98, 15, 10), (202, 112, 24, 34)]:
        q = np.clip(1 - np.hypot((x - cx) / r, (v - cv) / (r * 0.75)), 0, 1); hill = np.maximum(hill, h * q ** 1.15 * (0.72 + 0.56 * noise(W, D, 7, int(cx)) ))
    coast = 124 + x * 0.56 + 9 * np.sin(x / 11) + 5 * np.sin(x / 5 + 1); river = way([(84, 84), (80, 96), (88, 106), (80, 116), (66, 126), (60, 138), (62, 170)], x, v); road = way([(42, 122), (60, 131), (76, 127), (92, 135), (106, 130), (120, 137), (136, 135), (156, 140)], x, v)
    out = v - coast; sea = out > 0; wet = river < 2.6; ground = hill + 5 * n; ground[sea | wet] = 0; ground *= np.clip(-out / 14, 0, 1)
    gx, gv = np.gradient(ground, axis=1), np.gradient(ground, axis=0); lit = 0.55 + 0.42 * gx - 0.2 * gv + 0.34 * (n - 0.5)
    ramp = lambda cs, k: np.array([hx(c) for c in cs])[np.clip((k * len(cs)).astype(int), 0, len(cs) - 1)]
    GRASS, ROCK, SNOW, SAND = ['#2c5638', '#3f763b', '#5f9a43', '#86ba50', '#b4d86a'], ['#34293f', '#55485e', '#7f7080', '#ad9f9f', '#dbcfbf'], ['#8597c0', '#a9bcdc', '#dbe6f5', '#fbfdff'], ['#cfae6e', '#ecd69c']
    col = ramp(GRASS, lit); high = hill > 9 + 5 * n; col[high] = ramp(ROCK, lit)[high]; top = hill > 21 + 9 * noise(W, D, 4, 3); col[top] = ramp(SNOW, lit + 0.1)[top]
    shore = ~sea & (out > -5) & ~wet; col[shore] = ramp(SAND, (out + 5) / 5)[shore]
    deep = np.clip(out / 60, 0, 1); col[sea] = ramp(['#58b6cc', '#3a97bd', '#2b79a8', '#215f90', '#1b4d7c'], deep + 0.12 * (n - 0.5))[sea]; foam = sea & ((out < 1.6) | ((np.abs(out - 7 - 3 * np.sin(x / 7)) < 0.8) & (n > 0.46))); col[foam] = hx('#e6f7f2')
    col[wet & ~sea] = ramp(['#58b6cc', '#3a97bd'], river / 2.6)[wet & ~sea]; bank = (river >= 2.6) & (river < 3.5) & ~sea; col[bank] = hx('#2c5638'); path = (road < 1.5) & ~wet; col[path] = hx('#e8cf94'); col[(road >= 1.5) & (road < 2.3) & ~wet] = hx('#7d6a34')
    for (cx, cv, w, d), (a, b) in {(94, 151, 15, 6): ('#e8c24a', '#c79a2c'), (110, 154, 12, 6): ('#9cc653', '#6f9f3c'), (99, 164, 15, 5): ('#c9843a', '#a4642a')}.items(): # fields
        f = (np.abs(x - cx - (v - cv) * 0.4) < w / 2) & (np.abs(v - cv) < d); f &= ~sea; col[f] = np.where((((x - (v - cv) * 0.4) % 3) < 1.5)[..., None], hx(a), hx(b))[f]
    # the fog
    r = np.random.RandomState(4); fog = np.full((D, W), -9.0); line = lambda q: 157 + 8 * np.sin(q / 19 + 1) + 4 * np.sin(q / 7 + 2)
    for k in range(150):
        cv = r.uniform(20, D + 6); cx = line(cv) + (r.uniform(4, 14) if k % 3 == 0 else r.uniform(10, 84)); size = r.uniform(9, 17); up = 4 + 9 * min(1, max(0, cx - line(cv)) / 30) + 4 * r.rand(); q = 1 - ((x - cx) / size) ** 2 - ((v - cv) / (size * 0.9)) ** 2; fog = np.maximum(fog, np.where(q > 0, up - size * 0.5 + size * 0.95 * np.sqrt(np.clip(q, 0, 1)), -9))
    q = 1 - ((x - 178) / 15) ** 2 - ((v - 124) / 11) ** 2; fog = np.maximum(fog, np.where(q > 0, 8 + 11 * np.sqrt(np.clip(q, 0, 1)), -9)); fog = np.where(x > line(v) + 10, np.maximum(fog, 7 + 3 * noise(W, D, 9, 7)), fog) # no hole in it
    fx, fv = np.gradient(np.maximum(fog, 0), axis=1), np.gradient(np.maximum(fog, 0), axis=0); fl = 0.62 + 0.3 * fx - 0.24 * fv; FOG = ['#5b4f8f', '#8a80bb', '#b9b0de', '#dfdaf3', '#fbfaff']; over = fog > ground + 0.5; fc = ramp(FOG, fl).astype(float)
    dark = (np.round(np.clip((x + 5 * np.sin(v / 9) - 182) / 44, 0, 1) * 3) / 3 * 0.6)[..., None]; fc = fc * (1 - dark) + np.array(hx('#33265c')) * dark; near = np.hypot(x - 146, (v - 139) * 0.8); warm = np.clip(1 - near / 26, 0, 1); fc = fc * (1 - 0.62 * (np.round(warm * 3) / 3)[..., None]) + np.array(hx('#ffb04a')) * 0.62 * (np.round(warm * 3) / 3)[..., None]; fc = fc.astype(int)
    high = np.where(over, fog, ground); col = np.where(over[..., None], fc, col); 
    for rad, k in ((22, 0.2), (13, 0.3)): glow = ~over & (np.hypot(x - 134, (v - 137) * 1.2) < rad) & ~wet; col[glow] = np.minimum(255, col[glow] * (1 - k) + np.array(hx('#ffd36a')) * k * 1.2).astype(int)
    # what stands on it
    PINE = stamp(['..a..', '.aab.', '.abb.', 'aabbb', '.abb.', 'aabbb', '..k..'], {'a': '#5f9a4c', 'b': '#2a5a3c', 'k': '#3a2418'}); OAK = stamp(['.aa..', 'aaab.', 'aabbb', '.bbb.', '..k..'], {'a': '#93c455', 'b': '#477f3b', 'k': '#3a2418'})
    HOUSE = stamp(['..rrrs.', '.rrrrss', 'rrrrsss', '.wwwcc.', '.wkwcc.', '.wkwcc.'], {'r': '#e8593a', 's': '#a8332a', 'w': '#fff1d2', 'c': '#cfa878', 'k': '#3a2418'}); TOWER = stamp(['...f..', '...ff.', '...k..', '..rs..', '.rrss.', '.rrss.', '.wwcc.', '.wkcc.', '.wwcc.', '.wwcc.', '.wkcc.', '.wkcc.'], {'f': '#ffc42e', 'k': '#3a2418', 'r': '#4f86c8', 's': '#2f558e', 'w': '#fff1d2', 'c': '#cfa878'})
    KEEP = stamp(['....k......', '....kk.....', '...kkk.....', '...kkk..k..', '...kyk..kk.', '...kkk.kkk.', '...kkk.kyk.', 'k.kkkkkkkk.', 'kkkkkkkkkk.', 'kkkkkykkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk'], {'k': '#241a3a', 'y': '#ffd24a'}); BOAT = stamp(['...w...', '..wwk..', '.wwwk..', '.wwwkw.', 'wwwwkww', '....k..', 'bbbbbbb', '.bbbbb.'], {'w': '#fff6df', 'k': '#3a2418', 'b': '#8a4a22'})
    things = []; r = np.random.RandomState(6)
    for _ in range(900):
        tx, tv = r.randint(2, W - 3), r.randint(88, 200); wood = noise(W, D, 24, 9)[tv, tx]
        if (wood > 0.56 or r.rand() < 0.05) and 0 <= tv < D and hill[tv, tx] < 9 and out[tv, tx] < -8 and river[tv, tx] > 6 and road[tv, tx] > 5 and not (22 < tx < 62 and 106 < tv < 138) and not (82 < tx < 122 and 140 < tv < 174) and not (108 < tx and 124 < tv < 150): things.append((tv, tx, PINE if tv < 112 or r.rand() < 0.35 else OAK))
    for tx, tv, t in [(31, 113, HOUSE), (40, 111, TOWER), (49, 115, HOUSE), (25, 120, HOUSE), (36, 121, HOUSE), (45, 127, HOUSE), (54, 123, HOUSE), (32, 128, HOUSE), (86, 144, HOUSE), (82, 190, BOAT), (175, 117, KEEP)]: things.append((tv, tx, t))
    HERO = lambda hat, **k: stamp([hat, '.fff..', 'aaaac.', 'aaabc.', '.aab..', '.b.b..'], {'f': '#ffd9b0', 'h': '#3a2418', **k}) # four of them, and the last one carries the light
    for tx, hat, k in [(113, '.hhh..', dict(a='#3f8fe0', b='#235a9a', c='#e6d5b8')), (121, 'hhhhh.', dict(a='#8d5fe0', b='#4b2f96', c='#ffc42e')), (129, '.hhh..', dict(a='#4fb866', b='#2a7042', c='#cfd3f5'))]: things.append((137, tx, HERO(hat, **k)))
    things.append((137, 138, stamp(['......y..', '.....yoy.', '.hhh..o..', '.fff..k..', 'aaaaaak..', 'aaab..k..', '.aab.....', '.b.b.....'], {'f': '#ffd9b0', 'h': '#7a3a14', 'a': '#ff6a3a', 'b': '#b8420f', 'y': '#fff1a0', 'o': '#ff9a2e', 'k': '#3a2418'}))); things.sort(key=lambda t: t[0])
    P = Pic('#8fb7c9'); depth = np.full((H, W), -99); yy = np.arange(H)[:, None]; high = np.maximum(high, 0); i = 0
    for q in range(D):
        sy = np.round(-28 + q * 0.7 - high[q]).astype(int); m = yy >= sy[None]; P.p[m] = np.broadcast_to(col[q][None], (H, W, 3))[m]; depth[m] = q
        while i < len(things) and things[i][0] == q:
            _, tx, t = things[i]; i += 1; base = int(np.round(-28 + q * 0.7 - high[q, tx])); cells = {(tx + a, base + b): c for a, b, c in t}
            if over[q, tx] and t is not KEEP: continue
            for (a, b) in list(cells):
                for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (a + da, b + db) not in cells and 0 <= a + da < W and 0 <= b + db < H and t is not KEEP: P.p[b + db, a + da] = (P.p[b + db, a + da] * 0.45).astype(np.uint8)
            for (a, b), c in cells.items():
                if 0 <= a < W and 0 <= b < H: P.p[b, a] = c; depth[b, a] = q
    crest = np.zeros((H, W), bool); crest[1:] = (depth[1:] - depth[:-1]) > 9; P.p[crest] = (P.p[crest] * 0.35 + np.array(INK) * 0.65).astype(np.uint8) # a line where one ridge stands before the next
    cx, cy = 37, 97; P.p[P.ell(cx + 0.5, cy + 0.5, 11) & ~P.ell(cx + 0.5, cy + 0.5, 10)] = hx('#8fd0e0') # a compass on the sea
    for dx, dy, l in ((0, -1, 12), (0, 1, 9), (1, 0, 9), (-1, 0, 9)):
        for sd, c in ((1, '#fff6df'), (-1, '#e8593a' if dy == -1 else '#b98d4e')): P.fill(P.poly([(cx + 0.5, cy + 0.5), (cx + 0.5 + dx * l, cy + 0.5 + dy * l), (cx + 0.5 + dx * 2.6 + dy * 2.6 * sd, cy + 0.5 + dy * 2.6 + dx * 2.6 * sd)]), c)
    return P


GLYPH = {'1': '.#.##..#..#.###', '3': '##...#.#...###.', '.': '.............#.', '"': '#.##.#.........'}
CASE = [(398, 62), (410, 42), (432, 32), (790, 73), (796, 69), (850, 76), (855, 80), (1300, 132), (1328, 145), (1341, 165), (1338, 190), (1256, 745), (1243, 755), (1240, 800), (1235, 955), (1040, 1185), (985, 1188), (62, 1018), (45, 1000), (38, 848), (60, 835), (300, 655), (312, 640), (312, 605), (330, 590), (318, 575)]
KEYS = [(245, 1195), (350, 1085), (375, 1075), (785, 1140), (797, 1155), (797, 1210), (715, 1325), (690, 1342), (670, 1342), (262, 1272), (247, 1255)]
MOUSE = [(783, 1310), (790, 1290), (845, 1205), (880, 1175), (920, 1169), (985, 1175), (1025, 1195), (1042, 1230), (1042, 1275), (1000, 1370), (970, 1400), (910, 1408), (830, 1398), (795, 1375), (783, 1350)]
def console(path, wide=False):
    """The real model of the case, cut out of its render and brought down to the pixels of the site, on the paper it was planned on."""
    P = Pic('#10396f', 160, 104) if wide else Pic('#10396f'); src = np.asarray(Image.open(path).convert('RGB')).astype(float); k = 0.0862 * 1.5 * (0.84 if wide else 1); L, M = hx('#cfeaff'), hx('#6fb0e6')
    for a in range(5, P.w, 8): P.p[:, a] = hx('#174782')
    for a in range(7, P.h, 8): P.p[a, :] = hx('#174782')
    for a in range(5, P.w, 40): P.p[:, a] = hx('#2259a0')
    for a in range(7, P.h, 40): P.p[a, :] = hx('#2259a0')
    DARK, PALE = ['#171528', '#28253f', '#3f3b5c', '#5b567c', '#8480a6'], ['#8c7558', '#b39c78', '#d5c29c', '#efe1c3', '#fff8e8']
    def cut(pts, x0, y0, levels, screen=False):
        px = [(X / 1.5 + 290, Y / 1.5 + 60) for X, Y in pts]; mx, my = min(q[0] for q in px), min(q[1] for q in px); at = lambda X, Y: ((X / 1.5 + 290 - mx) * k + x0, (Y / 1.5 + 60 - my) * k + y0); m = P.poly([((q[0] - mx) * k + x0, (q[1] - my) * k + y0) for q in px]); ys, xs = np.nonzero(m)
        for y, x in zip(ys, xs):
            a, b = int((x - x0) / k + mx), int((y - y0) / k + my); c = np.median(src[b:b + 8, a:a + 8].reshape(-1, 3), 0); g = c.mean(); P.p[y, x] = hx(PALE[int(np.clip((g - 128) / 21, 0, 4))]) if g > 128 and c[0] > c[2] else hx(DARK[int(np.clip((g - levels[0]) / levels[1], 0, 4))])
        P.ink(m); return m, at
    m, at = cut(CASE, *((6, 10) if wide else (24, 3)), (28, 17))
    # what it plays: the field from the picture above
    q = [at(*c) for c in ((457, 65), (1264, 157), (1184, 661), (384, 536))]; lcd = P.poly(q); P.ink(lcd, '#171528'); show = game(96, 60); (ax, ay), (bx, by), (cx, cy), (dx, dy) = q
    for y, x in zip(*np.nonzero(lcd)):
        u = v = 0.5
        for _ in range(8): # where on the glass this pixel lies
            fx = (1 - v) * ((1 - u) * ax + u * bx) + v * ((1 - u) * dx + u * cx) - x - 0.5; fy = (1 - v) * ((1 - u) * ay + u * by) + v * ((1 - u) * dy + u * cy) - y - 0.5; ux, uy = (1 - v) * (bx - ax) + v * (cx - dx), (1 - v) * (by - ay) + v * (cy - dy); vx, vy = (1 - u) * (dx - ax) + u * (cx - bx), (1 - u) * (dy - ay) + u * (cy - by); det = ux * vy - uy * vx; u -= (fx * vy - fy * vx) / det; v -= (fy * ux - fx * uy) / det
        P.p[y, x] = show[int(np.clip(v, 0, 0.999) * 60), int(np.clip(u, 0, 0.999) * 96)]
    for i in range(9): # the holes the warm air comes out of
        for j in range(4): a, b = (i + 0.5) / 9, (j + 0.5) / 4; X = (1 - b) * (335 + a * 270) + b * (220 + a * 275); Y = (1 - b) * (685 + a * 45) + b * (770 + a * 52); x, y = at(X, Y); P.p[int(y), int(x)] = hx('#171528')
    x, y = map(int, at(475, 1016)); P.p[y:y + 2, x - 1:x + 2] = hx('#ff6a2a')
    cut(KEYS, *((114, 54) if wide else (167, 58)), (34, 8)); cut(MOUSE, *((128, 76) if wide else (180, 86)), (34, 8))
    # the glass, seen from the front: that is how a screen is measured
    x0, y0, x1, y1 = (110, 13, 155, 40) if wide else (163, 9, 216, 41); P.line([(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)], L); P.line([(x0 + 3, y0 + 3), (x1 - 3, y0 + 3), (x1 - 3, y1 - 3), (x0 + 3, y1 - 3), (x0 + 3, y0 + 3)], M); P.line([(x0 + 4, y1 - 4), (x1 - 4, y0 + 4)], M)
    for a, b in ((0, 0), (1, 0), (2, 0), (0, -1), (0, -2)): P.p[y1 - 4 + b, x0 + 4 + a] = L; P.p[y0 + 4 - b, x1 - 4 - a] = L
    x, y = (117, 22) if wide else (179, 21); P.p[y - 1:y + 11, x - 2:x + 26] = hx('#10396f')
    for c in '13.3"':
        for i, t in enumerate(GLYPH[c]):
            if t == '#': X = x + (i % 3 - (1 if c == '.' else 0)) * 2; P.p[y + i // 3 * 2:y + 2 + i // 3 * 2, X:X + 2] = L
        x += 4 if c == '.' else 8
    for a in range(x0, x1 + 1, 5): P.p[y1 + 4:y1 + (8 if (a - x0) % 25 == 0 else 6), a] = M
    P.line([(x0, y1 + 4), (x1, y1 + 4)], M); return P
def game(w, h, now=0): # what the glass shows: him, coming through the dry grass at night. now: which of six moments, for the screen that plays on the Indie Box channel. The fire licks, he rises and sinks, and sparks go up
    G = Pic('#1b1030', w, h); y, x = np.mgrid[0:h, 0:w]; r = np.random.RandomState(1); up = (0, 0, 2, 2, 2, 0)[now]
    for a, c in ((0.28, '#2f1746'), (0.42, '#5a2150'), (0.52, '#94304a'), (0.6, '#d2502e')): G.p[y > h * a] = hx(c)
    G.fill(G.ell(w * 0.8, h * 0.2, 6), '#fff1bf'); G.p[y > h * 0.66] = hx('#b8780f'); g = y > h * 0.66
    for _ in range(420): a, b = r.randint(w), r.randint(int(h * 0.62), h); G.p[b:b + 3, a] = hx(['#ffd24a', '#e8a21c', '#8a4e0c'][r.randint(3)])
    s = open(os.path.join(HERE, 'set.js')).read(); sh = Image.open(io.BytesIO(base64.b64decode(re.search(r"/\*SHEET\*/'data:image/webp;base64,([^']+)'", s).group(1)))).convert('RGBA')
    for X, Y, a, b, dx, dy in [(298, 194, 43, 39, 0, 7), (513, 194, 12, 15, 4, 1), (535, 194, 6, 11, 19, 0), (495, 194, 11, 17, 28, 0)]: G.put(sh.crop((X, Y, X + a, Y + b)), 26 + dx, 6 + dy - up)
    for a in (44, 51): G.p[23 - up:25 - up, a:a + 2] = hx('#ffc74a' if now != 4 else '#fff1bf')
    for i in range(7): a, b = (13 * i * i + 29 * i + 7) % w, h - 10 - (i * 11 + now * 7) % 42; G.p[b:b + 2, a:a + 2] = hx('#ff8f2e' if b < h - 30 else '#ffd24a') if now else G.p[b:b + 2, a:a + 2]
    r = np.random.RandomState(20 + now) if now else r
    for a in range(0, w): b = int(5 + (4 if not now else 5) * np.sin(a / 3.1 + now * 2.1) + 4 * r.rand()); G.p[h - b:, a] = hx('#ff8f2e'); G.p[h - max(1, b - 4):, a] = hx('#fff1bf')
    return G.p


def scoria(path): # a real moment of the new version: a frame of the game, with its own pixels
    im = Image.open(path).convert('RGB').crop((104, 94, 648, 414)); return np.asarray(im.resize((272, 160), 0))


def tap():
    """A phone in a hand, held over the printed card: the card's chip answers, and the page is there."""
    P = Pic('#e8432c'); sun = np.hypot((XX - 96) / 1.25, YY - 66); P.fill(sun < 62, '#ff6a3d'); P.fill((sun >= 62) & (sun < 70) & ((XX + YY) % 2 == 0), '#ff6a3d'); P.fill((sun < 44) & ((XX + YY) % 2 == 0), '#ff8a4d'); P.fill(sun < 36, '#ff8a4d')
    top = YY >= 88; P.fill(top, '#33164f'); P.fill(YY == 88, INK); P.fill((YY > 88) & (YY < 91), '#5b2c86'); P.fill(top & (YY > 98) & ((XX * 3 + YY * 7) % 29 == 0), '#4a2370')
    # the card, flat on the table
    c = [(34, 91), (88, 91), (80, 108), (20, 108)]; b = P.poly(c); P.ink(ring(b) | b, INK); low = P.poly([(20, 108), (80, 108), (80, 110), (20, 110)]) | P.poly([(80, 108), (88, 91), (88, 93), (80, 110)]); P.ink(low); P.fill(low, '#0a0712'); P.fill(b, '#1d1530'); P.fill(b & edge(b, 0, -1), '#6b52a0')
    f = P.poly([(46, 103), (49, 94.5), (52, 97), (58, 97), (62, 94.5), (62, 103)]); P.fill(f, '#88ff66')
    for x in (50, 57): P.fill(P.poly([(x, 99), (x + 3, 99), (x + 2.6, 101.6), (x - 0.4, 101.6)]), '#1d1530')
    # the call between the two
    for r, on in ((10, '#88ff66'), (17, '#88ff66'), (24, '#c9ff9a')):
        a = np.hypot(XX - 62, YY - 90); m = (np.abs(a - r) < 1.5) & (YY < 88) & (np.abs(XX - 62) < (90 - YY) * 0.95); P.ink(m); P.fill(m, on)
    # the hand behind the phone, then the phone, then thumb and fingers
    SKIN = ['#1097b3', '#27d3dd', '#a6f3f3']
    arm = P.limb([(232, 96), (200, 80), (176, 66), (158, 58)], 19, 15); P.ink(arm); P.fill(arm, SKIN[1]); P.fill(arm & P.limb([(232, 110), (200, 94), (176, 80), (160, 72)], 12, 8), SKIN[0])
    cuff = P.poly([(196, 54), (232, 74), (232, 128), (182, 98)]); P.ink(cuff); P.fill(cuff, '#5b2ee0'); P.fill(cuff & P.poly([(196, 54), (203, 58), (189, 102), (182, 98)]), '#7a4dff')
    x0, y0, x1, y1 = 104, 5, 156, 100; body = P.poly([(x0 + 4, y0), (x1 - 4, y0), (x1 - 1, y0 + 1), (x1, y0 + 4), (x1, y1 - 4), (x1 - 1, y1 - 1), (x1 - 4, y1), (x0 + 4, y1), (x0 + 1, y1 - 1), (x0, y1 - 4), (x0, y0 + 4), (x0 + 1, y0 + 1)]); P.ink(body); P.fill(body, '#3a3350'); P.fill(body & edge(body, -1, 0), '#8d84d0'); P.fill(body & edge(body, 0, -1), '#8d84d0')
    g = (XX >= x0 + 3) & (XX < x1 - 3) & (YY >= y0 + 3) & (YY < y1 - 3); P.fill(g, '#e8432c'); box = lambda a, b, w, h, col: P.fill((XX >= a) & (XX < a + w) & (YY >= b) & (YY < b + h) & g, col); gx, gy = x0 + 3, y0 + 3
    # what it shows: the page itself, small. A cat on a yellow set, the name, and a row for every thing to open
    box(gx + 7, gy + 15, 32, 1, INK); box(gx + 4, gy + 16, 38, 27, INK); box(gx + 5, gy + 17, 36, 25, '#ffc42e'); box(gx + 5, gy + 38, 36, 4, '#e8932a'); box(gx + 8, gy + 20, 30, 16, INK); box(gx + 9, gy + 21, 28, 14, '#1b2348')
    for a, w in ((12, 9), (23, 10)): box(gx + a, gy + 23, w, 3, '#fff6df')
    for a, w in ((12, 4), (17, 3), (21, 2), (24, 5), (30, 4)): box(gx + a, gy + 28, w, 5, '#ffc42e')
    P.fill(P.poly([(gx + 12, gy + 16), (gx + 12, gy + 5), (gx + 15, gy + 8), (gx + 21, gy + 8), (gx + 24, gy + 5), (gx + 24, gy + 9), (gx + 33, gy + 8), (gx + 37, gy + 12), (gx + 38, gy + 22), (gx + 36, gy + 22), (gx + 35, gy + 16)]), INK)
    for a in (14, 20): box(gx + a, gy + 10, 3, 3, '#c6f03f'); box(gx + a + 1, gy + 10, 1, 3, INK)
    for i, (bar, k) in enumerate((('#33d6f0', 17), ('#b8ee3a', 14), ('#ff8cc8', 12), ('#ffc42e', 18), ('#ff8a4d', 15))):
        y = gy + 45 + i * 9; box(gx, y - 1, 60, 1, INK); box(gx, y, 60, 8, bar); box(gx + 3, y + 2, 5, 4, INK); box(gx + 11, y + 2, k, 2, INK); box(gx + 11, y + 5, k - 5, 1, INK); box(gx + 39, y + 3, 4, 2, INK)
    for i in range(4): # four fingers round its edge
        y = 38 + i * 13; q = P.limb([(x1 + 6, y), (x1 - 2, y + 0.5)], 5.6, 5); P.ink(q); P.fill(q, SKIN[1]); P.fill(q & edge(q, 0, 1), SKIN[0]); P.fill(P.ell(x1 - 2, y - 2, 2.2, 1.2) & q, SKIN[2])
    for a, b, s in ((24, 26, 3), (40, 54, 2), (84, 40, 2), (186, 24, 3), (210, 42, 2)): # and a little joy about it
        P.fill((np.abs(XX - a) + np.abs(YY - b) <= s) & ((XX == a) | (YY == b)), '#fff6df')
    return P


def dig(path): # the small Minecraft world of the demo, as its canvas has it: 117 high, and without its sky, which is the page's own colour there
    im = Image.open(path).convert('RGBA'); sky = Image.new('RGBA', im.size, hx('#86d8ff') + (255,)); sky.alpha_composite(im); return np.asarray(sky.convert('RGB'))[3:3 + H]


def save(P, name): a = P.p if isinstance(P, Pic) else P; Image.fromarray(a).resize((a.shape[1] * 4, a.shape[0] * 4), 0).save(os.path.join(OUT, f'workbench-{name}.webp'), lossless=True, method=6)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    save(land(), 'map'); save(tap(), 'tap')
    if 'dig' in OPT:
        for n in ('dig', 'dig-wide'): save(dig(os.path.join(OPT['dig'], n + '.png')), n)
    if 'game' in OPT: save(scoria(OPT['game']), 'scoria')
    if 'case' in OPT: save(console(OPT['case']), 'console'); save(console(OPT['case'], True), 'console-wide')
