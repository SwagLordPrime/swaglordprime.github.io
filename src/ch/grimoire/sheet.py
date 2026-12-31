"""All of the mage's pictures on one sheet, and where each one lies on it: python3 sheet.py PHOTOS OUT.png ; prints the table for set.js"""
import sys, json
import numpy as np
from PIL import Image
import pix
from pix import hexa, PAGE, CLOTH
SIGNS = {  # his own signs, not anybody's alphabet: wait, look, key, night, sun, lock, up, down, coin, flame, star, why
    'wait': '##### .###. ..#.. ..#.. ..#.. .###. #####', 'look': '..... .###. #...# #.#.# #...# .###. .....', 'key': '.##.. #..#. .##.. ..#.. ..##. ..#.. ..##.', 'night': '..##. .##.. ##... ##... ##... .##.. ..##.', 'sun': '#.#.# .###. ##.## .###. #.#.# ..... .....', 'lock': '.###. #...# ##### ##.## ##### ..... .....',
    'up': '..#.. .###. #.#.# ..#.. ..#.. ..#.. .....', 'down': '..#.. ..#.. ..#.. #.#.# .###. ..#.. .....', 'coin': '.###. #...# #.#.# #.#.# #...# .###. .....', 'flame': '..#.. ..##. .##.. .#.#. #...# #.#.# .###.', 'star': '..#.. ..#.. .###. ##### .###. ..#.. ..#..', 'why': '.###. #...# ...#. ..#.. ..#.. ..... ..#..' }
def sign(o, name, x, y, col):
    for j, r in enumerate(SIGNS[name].split()):
        for i, c in enumerate(r):
            if c == '#': o[y + j, x + i] = col
def write(o, k, rng):   # what stands on the open pages: a line, a word less on the next, a gap
    m = (k['mat'] == PAGE) & ~k['ink']; part = k['part']
    for p in (3, 4):
        q = m & (part == p); ys = np.where(q.any(1))[0]
        if len(ys) < 12: continue
        for n, y in enumerate(range(ys[0] + 4, ys[-1] - 3, 3)):
            xs = np.where(q[y])[0]
            if len(xs) < 14: continue
            a, b = xs[0] + 3, xs[-1] - 3; x = a
            if n == 4: continue
            while x < b:
                w = int(rng.integers(2, 6)); e = min(x + w, b - (3 if n == 3 else 0))
                for u in range(x, e): o[y, u] = hexa('#a08a5c') if n else hexa('#96305f')
                x = e + 1
                if n == 3 and x > b - 6: break
def build(photos):
    J = json.load(open(__file__.replace('sheet.py', 'shots.json'))); parts = {}
    for n in J:
        if J[n].get('k', 1) != 1: continue   # those stand on the case study's page (near.py)
        j, o, k = pix.pixels(photos, n)
        if n.startswith('book'): write(o, k, np.random.default_rng(7))
        if n.startswith('body'):
            for i, s in enumerate(('wait', 'lock', 'why')): sign(o, s, 66, 60 + 57 + i * 13, hexa('#8f58bd'))
        ys, xs = np.where(o[..., 3] > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; parts[n] = (o[y0:y1, x0:x1], j['x'] + x0, y0 - j['y'])   # and where its corner lies from the middle of his face, y downwards
    return parts
def pack(parts, wide=412):
    rows, x, y, high, at = [], 0, 0, 0, {}
    for n, (o, dx, dy) in sorted(parts.items(), key=lambda kv: -kv[1][0].shape[0]):
        h, w = o.shape[:2]
        if x + w > wide: x, y, high = 0, y + high, 0
        at[n] = (x, y, w, h, int(dx), int(dy)); x += w; high = max(high, h)
    A = np.zeros((y + high, wide, 4), np.uint8)
    for n, (x, y, w, h, _, _) in at.items(): A[y:y + h, x:x + w] = parts[n][0]
    return A, at
def save(A, f):   # a palette with one clear entry: a third of the size
    cols, inv = np.unique(A.reshape(-1, 4), axis=0, return_inverse=True); assert len(cols) <= 256, len(cols); order = np.argsort(cols[:, 3], kind='stable'); back = np.argsort(order); im = Image.fromarray(back[inv].reshape(A.shape[:2]).astype(np.uint8), 'P'); im.putpalette(cols[order][:, :3].astype(np.uint8).tobytes()); im.save(f, optimize=True, transparency=0 if cols[order][0, 3] == 0 else None) if (cols[:, 3] == 0).any() else im.save(f, optimize=True)
if __name__ == '__main__':
    A, at = pack(build(sys.argv[1])); save(A, sys.argv[2]); import os; print(A.shape, os.path.getsize(sys.argv[2]), 'B'); print(json.dumps(at).replace('"', '').replace(' ', ''))
