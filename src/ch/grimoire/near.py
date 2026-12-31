"""He comes closer on the case study's page, 1.6 times as big on the same dots: python3 near.py PHOTOS IMAGES
   grimoire-near.png (he, his book, his hands: eight moments of one slow breath, side by side), grimoire-near-ring.png (the circle behind him, for browsers without scripts), grimoire-near-eyes.png (open, half, shut),
   grimoire-near-fire.png (sixteen pictures of a flame that burns in a loop), grimoire-eyes.png (his eyes at his usual size: open, half, shut), grimoire-peek.png (his hat and his shoulders at his usual size, the same eight moments).
   And man.png beside this file: all of him at rest, for the pictures on other channels (../party/art.py, ../../art/hub-apps.py). It prints where his hands are in each of the eight, for grimoire.css"""
import json, multiprocessing, os, re, sys
import numpy as np
from PIL import Image
import pix, poses, sheet
from pix import hexa
HUE = [hexa(c) for c in ('#04251a', '#0a5a3b', '#12b06a', '#5df2a4', '#eafff0')]; K = 1.6; TAU = 2 * np.pi
HERE = os.path.dirname(os.path.abspath(__file__))
def body(d, f, W=236, H=234, cx=118, cy=92):
    A = np.zeros((H, W, 4), np.uint8)
    for n in (f'wide{f}', f'wideL{f}', f'wideR{f}', 'wideB'):
        j, o, k = pix.pixels(d, n); j = dict(j)
        if n == 'wideB': sheet.write(o, k, np.random.default_rng(7)); j['y'] -= 44
        pix.paste(A, j, o, -cx, cy)
    return A
def table(d):   # where each picture lies on the sheet, as sheet.py wrote it for set.js
    t = open(f'{d}/table.txt').read(); return {n: json.loads(re.search(n + r' = (\[\[.*?\]\])[,;\s]', t)[1]) for n in ('ROBE', 'HEAD', 'BOOK')} | {'ARM': json.loads(re.search(r'h0: (\[\[.*?\]\])', t)[1])}
def man(d, im, f, W, H, cx=64, cy=57, whole=True):   # all of him, put together from the sheet as set.js does it
    S = Image.open(f'{im}/grimoire-mage.png').convert('RGBA'); T = table(d); A = Image.new('RGBA', (W, H))
    for k, y in ((T['ROBE'][f], 0), *([(k, 0) for k in T['ARM']] if whole else []), (T['HEAD'][(f + 7) % 8], 0), *([(T['BOOK'][0], 44)] if whole else [])): q = S.crop((k[0], k[1], k[0] + k[2], k[1] + k[3])); A.paste(q, (cx + k[4], cy + y + k[5]), q)
    return np.asarray(A)
def ring(r0=52, turn=0.13):   # r0: its inner line. The same circle that turns behind him on the channel, a little bigger
    R = r0 + 13; n = 2 * R + 1; y, x = np.mgrid[-R:R + 1, -R:R + 1].astype(float); r = np.rint(np.hypot(x, y)).astype(int) - r0; N = 24 * 14; a = (np.rint((np.arctan2(y, x) / TAU + 1.25) * N).astype(int) + int(turn * N)) % N; o = np.zeros((n, n, 4), np.uint8); S = list(sheet.SIGNS.values())
    for k in range(7):
        p = [np.array([R + np.sin(w) * r0, R - np.cos(w) * r0]) for w in ((k / 7 + 0.02) * TAU, ((k + 3) / 7 + 0.02) * TAU)]
        for t in np.linspace(0, 1, 260): u = np.rint(p[0] + (p[1] - p[0]) * t).astype(int); o[u[1], u[0]] = HUE[1]
    band = (r >= 0) & (r < 13); o[band] = HUE[0]; o[(r == 11)] = 0; o[(r == 0) | (r == 10)] = HUE[2]; o[(r == 12) & (a % 4 >= 2)] = 0; o[(r == 12) & (a % 4 < 2)] = HUE[1]
    for j, i in zip(*np.where((r > 0) & (r < 10))):
        c, u = divmod(a[j, i], 24); row, col = 8 - r[j, i], u - 9
        if 0 <= row < 7 and 0 <= col < 5 and S[c % 12].split()[row][col] == '#': o[j, i] = HUE[3] if c in (2, 9) else HUE[2]
        elif (u == 0 and 3 < r[j, i] < 7) or (u in (1, 23) and r[j, i] == 5): o[j, i] = HUE[1]
    return o
def eyes(W=58, H=24):   # both of them, three pictures side by side
    y, x = np.mgrid[0:H, 0:W].astype(float); out = []
    for lid in (0, 1, 2):
        o = np.zeros((H, W, 4), np.uint8); P = [(-8., -5.4), (-1.2, -2.4), (7., 1.6), (5.4, 4.3), (0.6, 5.1), (-4.6, 2.)]
        d = np.full((H, W), 1e9)
        for s in (-1, 1):
            u, v = (x - (W / 2 - 0.5)) * -s - 12.4, y - 11.5; u = -u; ins = np.ones((H, W), bool); e = np.full((H, W), 1e9)
            for (ax, ay), (bx, by) in zip(P, P[1:] + P[:1]):
                L = np.hypot(bx - ax, by - ay); ins &= ((bx - ax) * (v - ay) - (by - ay) * (u - ax)) >= 0; t = np.clip(((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / L ** 2, 0, 1); e = np.minimum(e, np.hypot(u - ax - t * (bx - ax), v - ay - t * (by - ay)))
            q = np.where(ins, -e, e); up = 0.42 * u + 0.2
            if lid == 1: q = np.maximum(q, up - v)
            if lid == 2: q = np.maximum(q, np.maximum(up + 1.2 - v, v - up - 2.6))
            d = np.minimum(d, q)
        o[d < 2.1] = HUE[0]; o[d < 1.0] = HUE[1]; o[d < 0.1] = HUE[2]; o[d < -0.75] = HUE[3]; o[d < -1.7] = HUE[4]; out.append(o)
    return np.concatenate(out, 1)
SMALL = ('22...... 23322... .234432. ..23332. ...222..', '22...... .223322. ...2222.', '........ ..2222..')   # as in set.js
def small(W=30, H=10):
    out = []
    for e in SMALL:
        o = np.zeros((H, W, 4), np.uint8); rows = e.split()
        for solid in (0, 1):
            for j, r in enumerate(rows):
                for i, c in enumerate(r):
                    for x in (3 + i, W - 4 - i):
                        if c != '.' and solid: o[2 + j, x] = HUE[int(c)]
                        elif c != '.': o[1 + j:4 + j, x - 1:x + 2] = HUE[0]
        out.append(o)
    return np.concatenate(out, 1)
def noise(seed=5):   # as NOISE in set.js: soft, 64 by 64 and without an edge
    r = np.random.default_rng(seed); a = np.zeros((64, 64)); u = np.arange(64)
    for n, k in ((8, .6), (16, .4)):
        q = r.random((n, n)); c = 64 // n; i, s = u // c, (u % c) / c; s = s * s * (3 - 2 * s); X, Y = np.meshgrid(i, i); sx, sy = np.meshgrid(s, s)
        a += k * ((q[Y, X] * (1 - sx) + q[Y, (X + 1) % n] * sx) * (1 - sy) + (q[(Y + 1) % n, X] * (1 - sx) + q[(Y + 1) % n, (X + 1) % n] * sx) * sy)
    return a
def fire(n=16, W=44, H=72, foot=12):   # the same fire as on the channel: every dot has a heat, it rises, licks and cools. What feeds it comes back every n moments, so after a while the fire does too
    N = noise(); r = np.random.default_rng(3); feed = [((r.random() - .5) * 9, (r.random() - .5) * 13, r.random() * 6, .8 + r.random() * .2) for _ in range(n)]; y, x = np.mgrid[0:H + 4, 0:W]; cx, cy = W / 2 - .5, H - foot; A = np.zeros((H + 4, W)); out = []
    for t in range(n * 9):
        k = t % n; a, b, up, v = feed[k]
        for X, Y, R, heat in ((cx + a, cy, 5.4, .98), (cx + b, cy - up, 3.4, 1.06), (cx, cy + 1, 6.4, .9)): m = np.hypot(x - X, y - Y) <= R; A[m] = np.maximum(A[m], heat * (.86 + v * .16))
        o = np.zeros((H, W, 4), np.uint8)
        for lo, c in ((.15, 0), (.25, 1), (.43, 2), (.63, 3), (.84, 4)): o[A[:H] > lo] = HUE[c]
        if t >= n * 8: out.append(o)
        d = N[(y + k * 4 + 23) % 64, (x + k // 2) % 64]; q = np.clip(x + np.where(d < .38, -1, np.where(d > .62, 1, 0)), 1, W - 2); y1, y2 = np.minimum(y + 1, H + 3), np.minimum(y + 2, H + 3)
        B = A[y1, q] * .42 + A[y2, q] * .4 + (A[y1, q - 1] + A[y1, np.minimum(q + 1, W - 1)]) * .09; B -= np.where(B > .42, 0, .012) + N[(y + k * 4) % 64, (x * 2) % 64] * .052; B[(B < .08) | (y > H)] = 0; B[:, :2] = B[:, -2:] = 0; A = B
    assert len(out) == n; return np.concatenate(out, 1)
if __name__ == '__main__':
    d, im = sys.argv[1:3]; F = range(8)
    with multiprocessing.Pool() as pool: near = np.concatenate(pool.starmap(body, [(d, f) for f in F]), 1)
    for n, a in (('near', near), ('near-ring', ring()), ('near-eyes', eyes()), ('near-fire', fire()), ('eyes', small()), ('peek', np.concatenate([man(d, im, f, 129, 77, whole=False) for f in F], 1))): sheet.save(a, f'{im}/grimoire-{n}.png'); print(n, a.shape[1], a.shape[0], os.path.getsize(f'{im}/grimoire-{n}.png'))
    sheet.save(man(d, im, 0, 129, 169), f'{HERE}/man.png')
    for s in (-1, 1):   # his palms, in dots from the middle of his face
        P = []
        for f in F: a = poses.hold(TAU * f / 8); n = np.linalg.norm(a['up']); p = [w + u / n * 15.5 for w, u in zip(a['wr'], a['up'])]; P.append((round(s * p[0] * K), round(-(p[1] * np.cos(.1) - p[2] * np.sin(.1)) * K)))
        print('left ' if s < 0 else 'right', P)
