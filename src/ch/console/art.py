"""Draws the Indie Box channel: python3 src/ch/console/art.py MESH FONT [--sheet=OUT.png]   (needs Pillow and numpy; writes images/console-*)
MESH is the finished 3D model of the case, as the design tool shows it (its preview: a list of pieces with points, triangles, a colour and where each one goes). It is not part of this repository.
FONT is Big Shoulders Stencil (SIL Open Font License), the variable one: the name is cut in it.
console-lid*.webp    the case, from open to shut: one frame above the other, one pixel to the dot. Only the first has the screen on. The other one is larger, for a wide screen.
console-title*.png   INDIE BOX in one row, in two for a high screen, and in two larger ones for a wide one.
The model is turned, drawn eight times too big without any smoothing, cut down to whole dots and given the site's colours; then a line goes around it and along every edge where something stands in front of something else."""
import gzip, io, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); IMAGES = os.path.join(HERE, '..', '..', '..', 'images'); INK = (22, 16, 28)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
W, H, K = 122, 111, 4                                      # a frame, in dots, and how much bigger it is drawn first
TURN, TILT, FAR, SIZE = 27, 27, 15000, 0.01733             # where it is looked at from (degrees), from how far (sixteenths of a millimetre), and dots for each of those
AXIS = (3174.5, 1046.5)                                    # the hinge: y and z
OPEN = [112, 112, 110, 100, 84, 66, 47, 28, 12, 3, 0]      # how far the lid has still to go in each frame, from open to shut
PALE, DARK = ['#8c7558', '#b39c78', '#d5c29c', '#efe1c3', '#fff8e8'], ['#1f1c34', '#2c2844', '#3b3659', '#4b4570', '#5b5580']
BLACK, STEEL, ORANGE = ['#0f0d1c', '#1a1730', '#272342', '#363154', '#4a4470'], ['#5b567c', '#8480a6', '#a9a6c8', '#cfd0e8', '#f3f4ff'], ['#8a2c08', '#b8420f', '#e2571a', '#ff6a2a', '#ff9a5a']


def pieces(path):
    raw = open(path, 'rb').read(); raw = gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw; out = []
    for e in json.loads(raw):
        if len(e['copies']) > 1 or e['copies'][0]['color'] in (12896202, 13214283) or len(e['points']) < 120 and e['copies'][0]['color'] == 12172480: continue # screws, magnets, feet: nothing a dot could show
        p = np.cumsum(np.array(e['points'], float).reshape(-1, 3), 0); c = np.cumsum(np.array(e['corners'], int)).reshape(-1, 3)
        for q in e['copies']:
            m = np.array(q['matrix'], float).reshape(4, 4); v = p @ m[:3, :3] + m[3, :3]; lid = abs(m[1, 1] + 0.3746) < 0.01 or abs(abs(m[1, 1]) - 0.9272) < 0.01 or (abs(m[1, 1] - 0.3746) < 0.01); lid = lid or (v[:, 0].size > 60 and 3090 < v[:, 1].min() and v[:, 2].min() > 960 and q['color'] == 15327697 and len(p) < 80)
            out.append((v, c, q['color'], bool(lid)))
    return out


# where something is that is too fine for a dot: the gaps around the two drawers (x, and from z to z, on the front) and the holes the warm air comes out of (x and y, on the deck)
GAPS, HOLES = ((206, 160, 860), (2235, 160, 860), (2681, 160, 860), (5020, 160, 860)), [(560 + 150 * i, 1560 + 230 * j) for i in range(9) for j in range(6)]


def ramp(color): return {15327697: PALE, 14180906: ORANGE, 5986386: DARK, 12172480: STEEL, 12896202: STEEL, 13214283: STEEL}.get(color, BLACK)
def game(w, h): # what the glass shows: the field and the king of Up next
    sys.path.insert(0, os.path.join(HERE, '..', 'workbench')); sys.argv = sys.argv[:1]; import jobs; return jobs.game(w, h)


def eye(v): # from the model to the picture that is drawn first, and how far away
    t, u = np.radians(TURN), np.radians(TILT); x, y, z = v[:, 0] - 2620, v[:, 1] - 1700, v[:, 2] - 300; X = x * np.cos(t) + y * np.sin(t); Y = -x * np.sin(t) + y * np.cos(t); D = Y * np.cos(u) - z * np.sin(u); Z = Y * np.sin(u) + z * np.cos(u); f = FAR / (FAR + D) * SIZE * K; return W * K * CX + X * f, H * K * CY - Z * f, D


def look(parts, back, on, show):
    """One frame. back: how far the lid is turned back towards shut, in degrees; on: is there a picture on the glass."""
    a = np.radians(back); w, h = W * K, H * K; deep = np.full((h, w), 1e18); col = np.zeros((h, w, 3), np.uint8); who = np.full((h, w), -1); light = np.array([-0.45, -0.62, 0.95]); light /= np.linalg.norm(light)
    for n, (v, c, color, lid) in enumerate(parts):
        v = v.copy()
        if lid: y, z = v[:, 1] - AXIS[0], v[:, 2] - AXIS[1]; v[:, 1], v[:, 2] = AXIS[0] + y * np.cos(a) - z * np.sin(a), AXIS[1] + y * np.sin(a) + z * np.cos(a)
        nrm = np.cross(v[c[:, 1]] - v[c[:, 0]], v[c[:, 2]] - v[c[:, 0]]); size = np.linalg.norm(nrm, axis=1); ok = size > 1e-6; c, nrm = c[ok], nrm[ok] / size[ok, None]
        sx, sy, D = eye(v); near = 1 / (FAR + D) # what can be mixed in a straight line across the picture
        lit = nrm @ light; pal = np.array([hx(q) for q in ramp(color)]); glass = lid and len(v) == 4
        tone = np.clip(np.floor((lit * 0.5 + 0.5) * 5.2 - 0.35), 0, 4).astype(int)
        for (i, j, k), q in zip(c, tone):
            ax, ay, bx, by, cx, cy = sx[i], sy[i], sx[j], sy[j], sx[k], sy[k]; area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
            if abs(area) < 1e-9: continue
            x0, x1, y0, y1 = max(0, int(min(ax, bx, cx))), min(w - 1, int(max(ax, bx, cx)) + 1), max(0, int(min(ay, by, cy))), min(h - 1, int(max(ay, by, cy)) + 1)
            if x1 < x0 or y1 < y0: continue
            yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; px, py = xx + 0.5, yy + 0.5; e0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area; e1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area; e2 = 1 - e0 - e1; m = (e0 >= -1e-6) & (e1 >= -1e-6) & (e2 >= -1e-6)
            if not m.any(): continue
            r = e0 * near[i] + e1 * near[j] + e2 * near[k]; d = 1 / r - FAR; s = deep[y0:y1 + 1, x0:x1 + 1]; m &= d < s
            if not m.any(): continue
            s[m] = d[m]; who[y0:y1 + 1, x0:x1 + 1][m] = n
            if glass:
                if on:
                    uu, vv = ((e0 * near[i] * UV[i][a] + e1 * near[j] * UV[j][a] + e2 * near[k] * UV[k][a]) / r for a in (0, 1))
                    col[y0:y1 + 1, x0:x1 + 1][m] = show[np.clip((vv[m] * show.shape[0]).astype(int), 0, show.shape[0] - 1), np.clip((uu[m] * show.shape[1]).astype(int), 0, show.shape[1] - 1)]
                else: col[y0:y1 + 1, x0:x1 + 1][m] = hx('#15122a')
            else: col[y0:y1 + 1, x0:x1 + 1][m] = pal[q]
    # down to dots: the colour most of a dot has, its depth, and which piece it is
    o = np.zeros((H, W, 4), np.uint8); dd = np.full((H, W), 1e18); ww = np.full((H, W), -1)
    for y in range(H):
        for x in range(W):
            b = who[y * K:(y + 1) * K, x * K:(x + 1) * K]; m = b >= 0
            if m.mean() < 0.5: continue
            q = col[y * K:(y + 1) * K, x * K:(x + 1) * K][m]; key = q[:, 0].astype(int) << 16 | q[:, 1].astype(int) << 8 | q[:, 2]; vals, cnt = np.unique(key, return_counts=True); best = vals[cnt.argmax()]; o[y, x] = (best >> 16, best >> 8 & 255, best & 255, 255); dd[y, x] = np.median(deep[y * K:(y + 1) * K, x * K:(x + 1) * K][m]); ids, cnt = np.unique(b[m], return_counts=True); ww[y, x] = ids[cnt.argmax()]
    m = o[..., 3] > 0; r = np.zeros_like(m); r[1:] |= m[:-1]; r[:-1] |= m[1:]; r[:, 1:] |= m[:, :-1]; r[:, :-1] |= m[:, 1:]; edge = r & ~m
    step = np.zeros_like(m)
    for ax, sh in ((0, 1), (0, -1), (1, 1), (1, -1)): # it lies behind its neighbour, by more than a slope seen at a flat angle would give
        other, next_ = np.roll(dd, sh, ax), np.roll(dd, 2 * sh, ax); flat = np.where(np.roll(m, 2 * sh, ax), abs(other - next_), 0); step |= m & np.roll(m, sh, ax) & (dd - other > np.maximum(260, 2.2 * flat))
    fine = lambda pts, c, tall=1e9: [o.__setitem__((int(y / K), int(x / K)), (*hx(c), 255)) for x, y, d in zip(*eye(np.array(pts, float))) if 0 <= y < h and 0 <= x < w and abs(dd[int(y / K), int(x / K)] - d) < 150] # only where nothing hides it
    for x, z0, z1 in GAPS: fine([(x, 0, z0 + (z1 - z0) * i / 40) for i in range(41)], PALE[0])
    fine([(x, y, 870) for x, y in HOLES], DARK[0])
    o[step] = (*INK, 255); o[edge] = (*INK, 255); return o


CX, CY = 56.9 / W, 79.6 / H                                  # where the middle of the case lands
def word(font, text, cap, wide, gap=1, S=8): # cut out like a stencil: cap dots high and wide dots wide, on whole dots
    f = ImageFont.truetype(font, 1000); f.set_variation_by_axes([900, 72]); f = f.font_variant(size=round(cap * S * 1000 / (lambda b: b[3] - b[1])(f.getbbox('E')))); f.set_variation_by_axes([900, 72])
    im = Image.new('L', (cap * S * len(text) * 2, cap * S * 3)); d = ImageDraw.Draw(im); x = cap * S
    for c in text: d.text((x, cap * S // 2), c, font=f, fill=255); x += f.getlength(c) + gap * S
    im = im.crop(im.getbbox()); im = im.resize((wide * S, cap * S), Image.LANCZOS); return np.asarray(im, np.float32).reshape(cap, S, wide, S).mean((1, 3)) >= 128
def title(name, font, rows, gap=4): # pale letters, with the ink of the paper's dark side under them
    ms = [word(font, *r) for r in rows]; w = max(m.shape[1] for m in ms) + 1; h = sum(m.shape[0] + gap for m in ms) - gap + 1; a = np.zeros((h, w, 4), np.uint8); y = 0
    for m in ms: a[y + 1:y + 1 + m.shape[0], 1:1 + m.shape[1]][m] = (*hx('#071d3f'), 255); a[y:y + m.shape[0], :m.shape[1]][m] = (*hx('#fff6df'), 255); y += m.shape[0] + gap
    Image.fromarray(a).save(os.path.join(IMAGES, name), optimize=True); print(name, w, h); return a


def lid(name, parts, much, w, h, few=None): # much: how much larger than on a phone
    global W, H, SIZE, CX, CY; keep = W, H, SIZE, CX, CY; SIZE *= much; CX, CY = 56.9 * much / w, (h - (H - 79.6) * much) / h; W, H = w, h
    frames = [look(parts, 112 - a, i < 1, game(96, 60)) for i, a in enumerate(OPEN) if few is None or i in few]; big = Image.fromarray(np.concatenate(frames, 0)); W, H, SIZE, CX, CY = keep
    big.save(os.path.join(IMAGES, name), lossless=True, method=6); print(name, big.size); return big


if __name__ == '__main__':
    opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--')); mesh, font = [a for a in sys.argv[1:] if not a.startswith('--')]
    title('console-title.png', font, [('INDIE BOX', 17, 110)]); title('console-title-high.png', font, [('INDIE', 25, 110), ('BOX', 25, 71)], 3); title('console-title-wide.png', font, [('INDIE', 38, 130), ('BOX', 38, 84)], 5)
    parts = pieces(mesh); g = next(v for v, c, k, lid_ in parts if lid_ and len(v) == 4); lo, hi = g[:, 0].min(), g[:, 0].max(); top, low = g[:, 2].max(), g[:, 2].min(); UV = [((p[0] - lo) / (hi - lo), (top - p[2]) / (top - low)) for p in g]
    few = [int(x) for x in opt['few'].split(',')] if 'few' in opt else None; a = lid('console-lid.webp', parts, 1, W, H, few); b = lid('console-lid-wide.webp', parts, 1.26, 153, 139, few)
    if 'sheet' in opt: # to look at
        n = a.height // H; s = Image.new('RGB', (n * 153 * 3, (H + 139) * 3), hx('#10396f'))
        for i in range(n):
            for im, w, h, y in ((a, W, H, 0), (b, 153, 139, H)): f = im.crop((0, i * h, w, i * h + h)); f = f.resize((w * 3, h * 3), 0); s.paste(f, (i * 153 * 3, y * 3), f)
        s.save(opt['sheet'])
