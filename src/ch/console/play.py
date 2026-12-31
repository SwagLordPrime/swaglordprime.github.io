"""The screen of the Indie Box while the game runs: python3 src/ch/console/play.py   (needs Pillow and numpy; after art.py; writes images/console-play*.webp)
Six moments of the field and the king (../workbench/jobs.py, game), laid onto the glass of the finished pictures, one under the other and only as much as the glass covers. The place is printed: style.css has to know it.
Where the glass is, the finished picture says itself: its first frame has the screen on, the second has it off. Its four corners are then moved until the first moment looks as it does in that picture."""
import os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); IMAGES = os.path.join(HERE, '..', '..', '..', 'images'); sys.path.insert(0, os.path.join(HERE, '..', 'workbench')); sys.argv = sys.argv[:1]
import jobs
SHOW = [jobs.game(96, 60, now) for now in range(6)]; K = 4


def onto(corners, ys, xs): # which pixel of the show lies on each of the sixteen parts of a dot. corners: top left, top right, bottom right, bottom left
    A, b = [], []
    for (x, y), (u, v) in zip(corners, ((0, 0), (1, 0), (1, 1), (0, 1))): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    h = np.linalg.solve(np.array(A, float), np.array(b, float)); s = (np.arange(K) + 0.5) / K; X = xs[:, None, None] + s[None, None, :]; Y = ys[:, None, None] + s[None, :, None]; w = h[6] * X + h[7] * Y + 1
    u, v = (h[0] * X + h[1] * Y + h[2]) / w, (h[3] * X + h[4] * Y + h[5]) / w; return np.clip((v * 60).astype(int), 0, 59).reshape(len(ys), -1), np.clip((u * 96).astype(int), 0, 95).reshape(len(ys), -1)
def dots(show, at): # the colour most of a dot has
    q = show[at].astype(int); k = q[..., 0] << 16 | q[..., 1] << 8 | q[..., 2]; best = np.array([(lambda v, c: v[c.argmax()])(*np.unique(r, return_counts=True)) for r in k]); return np.stack([best >> 16, best >> 8 & 255, best & 255], 1)


def play(name, w, h):
    a = np.asarray(Image.open(os.path.join(IMAGES, f'console-lid{name}.webp')).convert('RGBA')).astype(int); on, off = a[:h, :, :3], a[h:2 * h, :, :3]; ys, xs = np.nonzero((on != off).any(2)); want = on[ys, xs]
    near = lambda f: (lambda i: [xs[i] + 0.5, ys[i] + 0.5])((f(xs, ys)).argmin()); c = np.array([near(lambda x, y: x + y), near(lambda x, y: y - x), near(lambda x, y: -x - y), near(lambda x, y: x - y)], float)
    q = want[:, 0] << 16 | want[:, 1] << 8 | want[:, 2]
    def same(c): i, j = onto(c, ys, xs); s = SHOW[0][i[:, 5], j[:, 5]].astype(int); return -np.abs(s - want).sum() # one part of each dot will do to find the place
    best, step = same(c), 2.0
    while step > 0.05:
        moved = False
        for i in range(4):
            for k in range(2):
                for d in (step, -step):
                    t = c.copy(); t[i, k] += d; s = same(t)
                    if s > best: best, c, moved = s, t, True
        if not moved: step /= 2
    at = onto(c, ys, xs); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; out = np.zeros((6 * (y1 - y0), x1 - x0, 4), np.uint8); first = dots(SHOW[0], at); hit = (first == want).all(1).mean()
    for n, show in enumerate(SHOW): out[ys - y0 + n * (y1 - y0), xs - x0] = np.c_[want if n == 0 else dots(show, at), np.full(len(ys), 255)]
    f = os.path.join(IMAGES, f'console-play{name}.webp'); Image.fromarray(out).save(f, lossless=True, method=6); print(f'console-play{name}.webp', 'left', x0, 'top', y0, 'wide', x1 - x0, 'high', y1 - y0, f'{100 * hit:.1f}% of its first moment as in the picture,', os.path.getsize(f), 'bytes')


if __name__ == '__main__': play('', 122, 111); play('-wide', 153, 139)
