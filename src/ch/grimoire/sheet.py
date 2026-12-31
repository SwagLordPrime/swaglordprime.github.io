"""All of the mage's pictures on one sheet: python3 sheet.py PHOTOS OUT.png ; where each one lies on it goes to PHOTOS/table.txt, for set.js"""
import sys, json, multiprocessing
import numpy as np
from PIL import Image
import pix, poses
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
FAR = ' #3d3744 #5b5160 #7a6d70 #988a80 #b3a68e #2c1710 #4d2c14 #74481a #97692a #b38f4c #b3a68e'   # paper and gold a long way from his fire
BINDINGS = ('#1d0a1e #3b0f33 #64194a #96305f #b0567a #96305f', '#0e1626 #182a44 #274564 #3f6a90 #6f9ab4 #3f6a90', '#07231b #0b4030 #0d6a4a #1d8a62 #4ab488 #1d8a62')
def cut(o, k, keep):   # only these parts of a photograph, with their own line of ink around them wherever they lie in front
    F, D = k['mat'] > 0, k['depth']; K = F & np.isin(k['part'], keep); ink = np.zeros_like(K); q = np.pad(K, 1); dq = np.pad(np.where(K, D, 999.), 1, constant_values=999.); c = (slice(1, -1), slice(1, -1)); h, w = K.shape
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): nb = (slice(1 + dy, h + 1 + dy), slice(1 + dx, w + 1 + dx)); ink |= ~K & q[nb] & (~F | (D > dq[nb] + 0.35))
    r = np.where(K[..., None], o, 0).astype(np.uint8); r[ink] = pix.INK; return r
def build(photos):
    J = json.load(open(__file__.replace('sheet.py', 'shots.json'))); parts = {}; names = [n for n in J if J[n].get('k', 1) <= 1]   # the bigger ones stand on the case study's page (near.py)
    with multiprocessing.Pool() as pool: made = pool.starmap(pix.pixels, [(photos, n) for n in names])
    for n, (j, o, k) in zip(names, made):
        if n.startswith('book'): write(o, k, np.random.default_rng(7))
        if n.startswith('robe'):   # three of his signs down the panel. They go where it swings
            for i, s in enumerate(('wait', 'lock', 'why')):
                y = j['y'] + 57 + i * 13; m = np.where((k['mat'][y + 3] == CLOTH) & (k['part'][y + 3] == 16))[0]
                if len(m): sign(o, s, int(round((m[0] + m[-1]) / 2)) - 2, y, hexa('#8f58bd'))
        if n.startswith('head'): o = cut(o, k, (1, 2, 3, 4, 5, 6))
        ys, xs = np.where(o[..., 3] > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; o = o[y0:y1, x0:x1]
        if n.startswith('bird'):   # three bindings. They lie from their own middle
            for c, col in enumerate(BINDINGS):
                q = o.copy()
                for a, b in zip(pix.RAMP[pix.LEATHER].split() + [pix.RIM[pix.LEATHER]] + (pix.RAMP[PAGE] + ' ' + pix.RAMP[pix.GOLD]).split(), (col + FAR).split()): q[(o == np.array(hexa(a), np.uint8)).all(-1)] = hexa(b)
                parts[f'{n}{"abc"[c]}'] = (q, -(q.shape[1] // 2), -(q.shape[0] // 2))
        else: parts[n] = (o, j['x'] + x0, y0 - j['y'])   # and where its corner lies from the middle of his face, y downwards
    return parts
def pack(parts, wide=720):   # highest first, each on the lowest shelf that still has room
    shelves, high, at = [], 0, {}
    for n, (o, dx, dy) in sorted(parts.items(), key=lambda kv: (-kv[1][0].shape[0], -kv[1][0].shape[1])):
        h, w = o.shape[:2]; s = next((s for s in shelves if s[1] >= h and s[2] + w <= wide), None)
        if not s: s = [high, h, 0]; shelves.append(s); high += h
        at[n] = (s[2], s[0], w, h, int(dx), int(dy)); s[2] += w
    A = np.zeros((high, wide, 4), np.uint8)
    for n, (x, y, w, h, _, _) in at.items(): A[y:y + h, x:x + w] = parts[n][0]
    return A, at
def save(A, f):   # a palette with one clear entry: a third of the size
    cols, inv = np.unique(A.reshape(-1, 4), axis=0, return_inverse=True); assert len(cols) <= 256, len(cols); order = np.argsort(cols[:, 3], kind='stable'); back = np.argsort(order); im = Image.fromarray(back[inv].reshape(A.shape[:2]).astype(np.uint8), 'P'); im.putpalette(cols[order][:, :3].astype(np.uint8).tobytes()); im.save(f, optimize=True, transparency=0 if cols[order][0, 3] == 0 else None) if (cols[:, 3] == 0).any() else im.save(f, optimize=True)
def table(at):   # for set.js: every picture as [x, y, wide, high, and where its corner lies]; an arm also says where its flame stands
    row = lambda n: list(at[n]); P = poses.ARM; q = lambda v: json.dumps(v).replace(' ', '')
    return '\n'.join([f"ROBE = {q([row(f'robe{i}') for i in range(8)] + [row(f'robeG{i}') for i in range(4)])},", f"HEAD = {q([row(f'head{i}') for i in range(8)] + [row(f'headG{i}') for i in range(4)])},", f"BOOK = {q([row(f'book{i}') for i in range(6)])}, BIRD = {q([[row(f'bird{i}{c}') for i in range(4)] for c in 'abc'])},",
        "ARMS = {" + ', '.join(f"{n}: {q([row(f'armL{n}') + poses.palm(P[n], -1), row(f'armR{n}') + poses.palm(P[n], 1)])}" for n in P) + '},'])
if __name__ == '__main__':
    import os; A, at = pack(build(sys.argv[1])); save(A, sys.argv[2]); print(A.shape, os.path.getsize(sys.argv[2]), 'B'); open(sys.argv[1] + '/table.txt', 'w').write(table(at) + '\n')
