"""The photographs of the mage (photo.cjs) turned into pixels: one material, one ramp of colours; ink between the parts."""
import json, sys
import numpy as np
from PIL import Image
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hexa('#0c0812')
ROBE, CLOTH, GOLD, BONE, VOID, GEM, PAGE, LEATHER, LINING, STEEL = range(1, 11)
RAMP = {ROBE: '#0d0a16 #0e1a20 #0f2f2b #14503f #1f7f58 #48c384 #a4f5bd', CLOTH: '#160b26 #28123f #3f1d63 #60308c #8f58bd #c99be6', GOLD: '#3b1c10 #7a4212 #b96d12 #eda31f #ffd257 #fff3bd', BONE: '#27323a #4d6660 #86a08a #c6d3b4 #f3f2d6 #ffffff',
        VOID: '#07050c #07050c #0b0913', GEM: '#00bb66 #4df29a #e9ffe6', PAGE: '#7d6f57 #b3a47c #ded1a4 #fbf0cf #ffffff', LEATHER: '#07231b #0b4030 #0d6a4a #1d9f6c #58d99a', LINING: '#1d0a1e #3b0f33 #64194a #96305f #cf5f7c', STEEL: '#12121f #1e2438 #324462 #54759a #94c3d4 #e2fbf4'}
RIM = {ROBE: '#3a9c74', CLOTH: '#a878d8', LEATHER: '#58d99a', LINING: '#cf5f7c', STEEL: '#94c3d4', GOLD: '#fff3bd', BONE: '#ffffff'}
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16 - 0.5
TUNE = {ROBE: (0.10, 1.10, 0.34), CLOTH: (0.12, 1.0, 0.42), GOLD: (0.22, 0.95, 0.55), BONE: (0.22, 0.95, 0.45), VOID: (0, 0, 0), GEM: (0.6, 0.3, 0.4), PAGE: (0.35, 0.75, 0.35), LEATHER: (0.15, 0.9, 0.4), LINING: (0.10, 0.9, 0.4), STEEL: (0.14, 0.95, 0.55)}

def load(d, name):
    j = json.load(open(f'{d}/{name}.json')); s = j['ss']; f = lambda e: np.frombuffer(open(f'{d}/{name}.{e}', 'rb').read(), np.uint8).reshape(j['h'] * s, j['w'] * s, 4)[::-1]
    a, b = f('a'), f('b'); return j, a, b
def pixels(d, name, soft=0.42, rim=0.5):
    j, a, b = load(d, name); s, h, w = j['ss'], j['h'], j['w']
    mat = np.rint(a[..., 0] / 255 * 16).astype(int); part = np.rint(a[..., 1] / 255 * 32).astype(int); code = np.where(a[..., 3] > 0, mat * 64 + part, 0)
    c = code.reshape(h, s, w, s).transpose(0, 2, 1, 3).reshape(h, w, s * s); dep = a[..., 2].astype(float).reshape(h, s, w, s).transpose(0, 2, 1, 3).reshape(h, w, s * s); L = b.astype(float).reshape(h, s, w, s, 4).transpose(0, 2, 1, 3, 4).reshape(h, w, s * s, 4) / 255
    best = np.zeros((h, w), int); full = (c > 0).mean(2) >= 0.5
    ids = np.unique(c); cnt = np.stack([(c == i).sum(2) for i in ids if i]); top = np.array([i for i in ids if i])[cnt.argmax(0)]; best[full] = top[full]
    same = (c == best[..., None]) & full[..., None]; n = np.maximum(same.sum(2), 1); D = np.where(full, (dep * same).sum(2) / n, 999); li = (L * same[..., None]).sum(2) / n[..., None]
    M, P = best // 64, best % 64; out = np.zeros((h, w, 4), np.uint8); J, I = np.mgrid[0:h, 0:w]; bay = BAYER[J % 4, I % 4]
    for m, cols in RAMP.items():
        q = M == m
        if not q.any(): continue
        cs = np.array([hexa(x) for x in cols.split()], np.uint8); base, k, t = TUNE[m]; v = np.clip(base + k * li[..., 0] + t * li[..., 2], 0, 0.999) * len(cs); i = np.clip(np.floor(v + bay * soft), 0, len(cs) - 1).astype(int); out[q] = cs[i[q]]
        if m in RIM: r = q & (li[..., 1] > rim) & (i < len(cs) - 2); e = np.pad(r, 1).astype(int); r &= sum(e[1 + y:h + 1 + y, 1 + x:w + 1 + x] for y in (-1, 0, 1) for x in (-1, 0, 1)) > 2; out[r] = hexa(RIM[m])   # a line of light, no loose dots
    # ink: outside the shape, and between two parts on the one that lies behind
    pad = lambda x, v: np.pad(x, 1, constant_values=v); F, DD, PP = pad(full, False), pad(D, 999.), pad(best, 0); ink = np.zeros((h, w), bool); ctr = (slice(1, -1), slice(1, -1))
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        nb = (slice(1 + dy, h + 1 + dy), slice(1 + dx, w + 1 + dx)); ink |= ~F[ctr] & F[nb]; ink |= F[ctr] & F[nb] & (PP[ctr] % 64 != PP[nb] % 64) & (DD[ctr] > DD[nb] + 0.35)
    out[ink] = INK; return j, out, dict(mat=M, part=P, depth=D, light=li, ink=ink)
def paste(A, j, o, x0, y0):   # x0, y0: the dot of the picture's upper left corner in his own measure (y upwards)
    x, y = round(j['x'] * j['k'] - x0), round(y0 - j['y'] * j['k']); H, W = A.shape[:2]
    for v in range(o.shape[0]):
        for u in range(o.shape[1]):
            if o[v, u, 3] and 0 <= y + v < H and 0 <= x + u < W: A[y + v, x + u] = o[v, u]
if __name__ == '__main__':
    d, out = sys.argv[1:3]; pose = sys.argv[3] if len(sys.argv) > 3 else '0'; A = np.zeros((190, 170, 4), np.uint8); A[...] = hexa('#0b1f1a')
    for n, dy in (('body', 0), (f'armL{pose}', 0), (f'armR{pose}', 0), ('book', -44)):
        j, o, _ = pixels(d, n); jj = dict(j); jj['y'] = j['y'] + dy; paste(A, jj, o, -85, 64)
    im = Image.fromarray(A); im.resize((170 * 5, 190 * 5), Image.NEAREST).convert('RGB').save(out); print(len(np.unique(A.reshape(-1, 4), axis=0)), 'colours')
