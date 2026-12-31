"""He comes closer on the case study's page, 1.6 times as big on the same dots: python3 near.py PHOTOS IMAGES
   grimoire-near.png (he, his book, his hands), grimoire-near-ring.png (the circle behind him), grimoire-near-eyes.png (open, half, shut), grimoire-near-fire.png (eight pictures of a flame that burns in a loop),
   grimoire-eyes.png (his eyes at his usual size: open, half, shut)"""
import sys
import numpy as np
from PIL import Image
import pix, sheet
from pix import hexa
HUE = [hexa(c) for c in ('#04251a', '#0a5a3b', '#12b06a', '#5df2a4', '#eafff0')]; K = 1.6; TAU = 2 * np.pi
def body(d, W=236, H=234, cx=118, cy=92):
    A = np.zeros((H, W, 4), np.uint8)
    for n in ('wide', 'wideL', 'wideR', 'wideB'):
        j, o, k = pix.pixels(d, n); j = dict(j)
        if n == 'wideB': sheet.write(o, k, np.random.default_rng(7)); j['y'] -= 44
        pix.paste(A, j, o, -cx, cy)
    return A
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
def fire(n=8, W=30, H=46, seed=5):
    R = np.random.default_rng(seed); P = [dict(x=(R.random() - .5) * 11, r=4.6 + R.random() * 3.2, v=34 + R.random() * 22, w=R.random() * 6, at=i / 16) for i in range(16)]; y, x = np.mgrid[0:H, 0:W].astype(float); out = []
    for f in range(n):
        o = np.zeros((H, W, 4), np.uint8)
        for more, until, c in ((2.6, 1, 0), (0.9, 1, 1), (-0.9, .8, 2), (-2.8, .62, 3), (-4.6, .4, 4)):
            for p in P:
                k = (p['at'] + f / n) % 1
                if k > until: continue
                r = p['r'] * (1 - k) ** .6 + more
                if r > 0: o[np.hypot(x - W / 2 - p['x'] * (1 - .8 * k) - np.sin(k * 6 + p['w']) * 1.6, y - (H - 11) + p['v'] * k * .75) < r + .3] = HUE[c]
        out.append(o)
    return np.concatenate(out, 1)
if __name__ == '__main__':
    d, im = sys.argv[1:3]
    for n, a in (('near', body(d)), ('near-ring', ring()), ('near-eyes', eyes()), ('near-fire', fire()), ('eyes', small())): sheet.save(a, f'{im}/grimoire-{n}.png'); print(n, a.shape[1], a.shape[0])
