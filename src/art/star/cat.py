"""The big black cat on the name, in two sizes: one dot of the page is one pixel here.
python3 src/art/star/cat.py  writes body, eye, lids, paws and tail (and the same with -wide) next to this file.

Shapes are drawn as smooth outlines at the true size and then cut to whole pixels; what makes her a cat (eyes, nose, toes) is set pixel by pixel."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).parent
K, SOFT, FUR, RIM, HOT = (22, 16, 28), (36, 26, 50), (51, 38, 74), (96, 72, 142), (150, 122, 206)  # black, the parts further away, sheen, cold light on the edges, and where it is brightest
PINK, ROSE, LIME, LEAF, CREAM = (255, 140, 203), (196, 82, 146), (198, 240, 63), (132, 176, 32), (255, 246, 223)


def spline(points, closed=True, n=12):
    """A smooth line through the points. A point written twice is a corner."""
    P = np.array(points, float); m = len(P); out = []
    for i in range(m if closed else m - 1):
        a, b, c, d = (P[(i + k) % m] if closed else P[min(max(i + k, 0), m - 1)] for k in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3)))
    return out


def fill(size, points, smooth=True, S=8):
    """The pixels that are at least half inside the outline."""
    im = Image.new('L', (size[0] * S, size[1] * S)); p = spline(points) if smooth else points
    ImageDraw.Draw(im).polygon([(x * S, y * S) for x, y in p], fill=255)
    return np.array(im).reshape(size[1], S, size[0], S).mean((1, 3)) >= 127.5


def line(size, points, width=1.0, S=8, smooth=True):
    im = Image.new('L', (size[0] * S, size[1] * S)); p = spline(points, closed=False) + [points[-1]] if smooth else points; d = ImageDraw.Draw(im); r = width * S / 2
    q = [(x * S, y * S) for x, y in p]; d.line(q, fill=255, width=round(width * S)); [d.ellipse((x - r, y - r, x + r, y + r), fill=255) for x, y in q]
    return np.array(im).reshape(size[1], S, size[0], S).mean((1, 3)) >= 118


def thread(size, points):
    """A line one pixel thin all the way: no two pixels where one is enough."""
    q = []
    for x, y in spline(points, closed=False, n=40) + [points[-1]]:
        k = (int(np.floor(x)), int(np.floor(y)))
        if not q or q[-1] != k: q.append(k)
    i = 1
    while i < len(q) - 1: # a corner goes, unless the pixel before it has just gone
        if abs(q[i - 1][0] - q[i + 1][0]) == 1 and abs(q[i - 1][1] - q[i + 1][1]) == 1: del q[i]
        i += 1
    m = np.zeros((size[1], size[0]), bool)
    for x, y in q:
        if 0 <= x < size[0] and 0 <= y < size[1]: m[y, x] = True
    return m


def shift(m, dx, dy):
    out = np.zeros_like(m); h, w = m.shape; out[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = m[max(0, -dy):h - max(0, dy), max(0, -dx):w - max(0, dx)]; return out


class Sheet:
    def __init__(s, w, h): s.w, s.h = w, h; s.a = np.zeros((h, w, 4), np.uint8)
    def put(s, mask, c): s.a[mask] = (*c, 255)
    def dots(s, rows, x, y, ink):
        for j, r in enumerate(rows):
            for i, k in enumerate(r):
                if k in ink and 0 <= y + j < s.h and 0 <= x + i < s.w: s.a[y + j, x + i] = (*ink[k], 255) if ink[k] else (0, 0, 0, 0)
    def save(s, name): Image.fromarray(s.a).save(HERE / name)


INK = {'#': K, 's': SOFT, 'f': FUR, 'E': RIM, 'h': HOT, 'p': PINK, 'r': ROSE, 'G': LIME, 'g': LEAF, 'w': CREAM, '0': None}


def disc(z, cx, cy, rx, ry): return fill(z, [(cx + rx * np.cos(a), cy + ry * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 48, endpoint=False)], False)


# Every length is in dots. x from the left end of her head, y from the tips of her ears; she lies on the line y = floor, all of her: paws, belly and rump. chin is where her head ends.
WIDE = dict(tag='-wide', size=(114, 50), chin=41, floor=50,
    body=[(26, 30), (34, 15.5), (43, 11.4), (55, 9.8), (69, 10.4), (82, 13.6), (93.5, 19.6), (103, 28), (109.6, 37), (112.6, 45), (113.4, 52), (112, 60), (60, 60), (30, 54)],
    head=[(3.4, 16.5), (10, 12.9), (24.5, 12.3), (39, 12.9), (45.6, 16.5), (48.7, 23), (48.8, 30.5), (45.2, 37), (37, 40.2), (24.5, 41), (12, 40.2), (3.8, 37), (.2, 30.5), (.3, 23)],
    ear=[(2, 20), (5, .4), (7.6, .4), (18.5, 13.4), (18, 20)], inner=[(6, 14.8), (7, 5), (14.6, 13.2), (14, 14.8)], eyes=(12.5, 36.5, 26), r=(7.3, 7.3), pupil=(4.7, 5), nose=(['pppp', '.pp.'], 23, 32), mouth=(['hhhhh'], 22, 37),
    haunch=[(75.4, 43), (75, 35), (78, 27), (85, 21.6), (93.4, 20.8), (100, 24.4)], foot=[(63, 50.6), (62.4, 46), (65.4, 43), (71, 42.2), (81, 43), (87, 46), (89, 50.6)], toes=[(67, 46), (71, 46)], sheen=(50, 9),
    paws=(7, 31), pawtop=37, lids=(24, 28, 31), glint=(2, 5, 2), tailsize=(20, 31), tailwide=6, curl=5.5,
    paw=['E#########E'] * 9 + ['E##E###E##E'] * 2 + ['.##E###E##.', '..#######..'])
PHONE = dict(tag='', size=(66, 38), chin=32, floor=38,
    body=[(20, 24), (26, 13), (32, 10), (39, 9.1), (46.5, 10), (54, 13.3), (60, 18.7), (63.7, 25), (65.4, 32), (65.7, 38), (65, 46), (40, 46), (24, 40)],
    head=[(2.6, 13.2), (8, 10.3), (18.5, 9.8), (29, 10.3), (34.4, 13.2), (36.8, 18), (36.9, 24), (34, 29), (28, 31.4), (18.5, 32), (9, 31.4), (3, 29), (.1, 24), (.2, 18)],
    ear=[(1.4, 16), (3.6, .4), (5.6, .4), (14, 10.6), (13.6, 16)], inner=[(4.6, 11.7), (5.4, 3.8), (11, 10.4), (10.6, 11.7)], eyes=(9.5, 27.5, 20), r=(5.6, 5.6), pupil=(3.5, 3.6), nose=(['ppp', '.p.'], 17, 25), mouth=(['hhh'], 17, 29),
    haunch=[(45.4, 33), (45.2, 28), (47.2, 23), (51.4, 19.4), (56.4, 19), (60, 21.2)], foot=[(38.4, 38.6), (37.8, 35.6), (39.6, 33.4), (43.4, 32.9), (49.6, 33.6), (53.4, 36), (54.4, 38.6)], toes=[(41, 35), (44, 35)], sheen=(36, 7),
    paws=(5, 23), pawtop=29, lids=(19, 22, 24), glint=(2, 5, 1), tailsize=(10, 28), tailwide=4, curl=2.5,
    paw=['E#######E'] * 6 + ['E##E#E##E', '.##E#E##.', '..#####..'])


def draw(c):
    (w, h), floor = c['size'], c['floor']; z = (w, h); yy, xx = np.mgrid[0:h, 0:w]; s = Sheet(w, h); mirror = lambda pts: [(w0 - x, y) for x, y in pts]; w0 = c['eyes'][0] + c['eyes'][1]
    body, head = fill(z, c['body']), fill(z, c['head']); ears = [fill(z, c['ear'], False), fill(z, mirror(c['ear']), False)]; full = head | ears[0] | ears[1]
    # all of her weight is on the ground: her chest between her paws, her belly behind the second one, and her rump
    a, b = c['paws'][0] + 2, c['paws'][1] + 2; body &= (xx >= b) | (yy < c['chin'] - 2); body |= (xx >= a) & (xx < c['foot'][0][0] + 4) & (yy >= c['chin'] - 3)
    # black, with a sheen of single hairs under the back and a cold line where the light falls on it
    s.put(body, K); deep = np.zeros((h, w), int); d = body.copy()
    for _ in range(16): d = d & shift(d, 0, 1); deep += d
    x0, n = c['sheen']; s.put(body & (deep >= 2) & (deep < n * .6) & ((xx + yy) % 2 == 0) & (xx > x0), FUR); s.put(body & (deep >= n * .6) & (deep < n) & ((xx % 4 == 0) & (yy % 2 == 0) | (xx % 4 == 2) & (yy % 2 == 1)) & (xx > x0 + 3), FUR)
    s.put(body & ~(shift(body, 0, 1) & shift(body, -1, 0)) & (xx > x0 - 4), RIM)
    # her thigh, and the hind paw that looks out from under it
    leg = thread(z, c['haunch']); foot = fill(z, c['foot']); s.put(leg & body & ~foot, RIM); s.put(foot, K); s.put(foot & ~(shift(foot, 0, 1) & shift(foot, 1, 0)), RIM)
    for x, y in c['toes']: s.a[y:floor - 1, x] = (*RIM, 255)
    # the head lies in front of it
    s.put(full, K); s.put(head & ~(shift(full, 1, 0) & shift(full, -1, 0)) & (yy > c['ear'][0][1] - 4), RIM)
    for n, e in enumerate((c['inner'], mirror(c['inner']))): ear = fill(z, e, False); s.put(ear, PINK); s.put(ear & ~shift(ear, -1 if n == 0 else 1, 0), ROSE)
    for cx in c['eyes'][:2]: # nothing of an eye above her lids: they never open further
        s.put(disc(z, cx, c['eyes'][2], *c['r']) & (yy >= c['lids'][0]), LIME); s.put(disc(z, cx, c['eyes'][2], *c['pupil']), K)
    for rows, x, y in (c['nose'], c['mouth']): s.dots(rows, x, y, INK)
    return s


def eye(c):
    """What moves when she looks at something: the pupil, with the light in it."""
    rx, ry = c['pupil']; w, h = (int(np.ceil(r * 2)) for r in (rx, ry)); w += (w + round(c['eyes'][0] * 2)) % 2; h += (h + round(c['eyes'][2] * 2)) % 2 # whole pixels either side of the middle
    s = Sheet(w, h); s.put(disc((w, h), w / 2, h / 2, rx, ry), K); g = c['glint']; s.a[g[1]:g[1] + g[2], g[0]:g[0] + g[2]] = (*CREAM, 255); c['eyebox'] = (c['eyes'][0] - w / 2, c['eyes'][1] - w / 2, c['eyes'][2] - h / 2, w, h); return s


def lids(c):
    """Three pictures side by side: how she looks at the world (half closed), nearly closed, and closed."""
    a, b, cy = c['eyes']; rx, ry = c['r']; x0, y0 = int(np.floor(a - rx)) - 1, int(np.floor(cy - ry)) - 1; w, h = int(np.ceil(b + rx)) + 1 - x0, int(np.ceil(cy + ry)) + 1 - y0; s = Sheet(w * 3, h)
    yy, xx = np.mgrid[0:h, 0:w * 3]
    for n, down in enumerate(c['lids']):
        for cx in (a - x0 + w * n, b - x0 + w * n):
            socket = disc((w * 3, h), cx, cy - y0, rx + .6, ry + .6); s.put(socket & (yy < down - y0), K); l, r = round(cx - rx), round(cx + rx)
            edge = (yy == down - y0) & (xx >= l) & (xx < r)
            if n < 2: s.put(edge, RIM)
            else: s.put(socket, K); s.put((yy == down - y0) & (xx >= l + 1) & (xx < r - 1), RIM); s.put((yy == down - y0 - 1) & ((xx == l) | (xx == r - 1)), RIM)
    c['lidbox'] = (x0, y0, w, h); return s


def paws(c):
    rows = c['paw']; w, h = c['paws'][1] - c['paws'][0] + len(rows[0]), len(rows); s = Sheet(w, h)
    for x in c['paws']: s.dots(rows, x - c['paws'][0], 0, INK)
    c['pawbox'] = (c['paws'][0], c['pawtop'], w, h); return s


def tail(c):
    """It hangs over the edge. Four pictures: at rest, and the tip going up and coming down again."""
    w, h = c['tailsize']; s = Sheet(w * 4, h); k = c['tailwide']; x = w - k / 2 - 1; r = c['curl']
    for n, q in enumerate((0, .45, 1, .6)):
        a = np.radians(np.linspace(0, 118 + 70 * q, 9)); y = h - r - k / 2 - 1; arc = [(x - r + r * np.cos(t), y + r * np.sin(t)) for t in a]
        t = line((w, h), [(x, -6), (x, h * .3), (x, y - 2)] + arc, k); s.a[:, w * n:w * (n + 1)][t] = (*K, 255); s.a[:, w * n:w * (n + 1)][t & ~shift(t, -1, 0)] = (*RIM, 255)
    return s


if __name__ == '__main__':
    for c in (WIDE, PHONE):
        for name, f in (('body', draw), ('eye', eye), ('lids', lids), ('paws', paws), ('tail', tail)): f(c).save(f"{name}{c['tag']}.png")
        t = tail(c).a[:, :c['tailsize'][0], 3].any(0).nonzero()[0]; print(c['tag'] or 'phone', 'body', c['size'], 'lids', c['lidbox'], 'paws', c['pawbox'], 'tail', c['tailsize'], 'from', t[0], 'to', t[-1] + 1, 'eyes', c['eyebox'])
