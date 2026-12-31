"""The hall behind the mage: columns, shelves, books, candles. Dark on purpose: the name lies on it. One dot of the site is one pixel here. He stands at x = CX, his face at y = CY."""
import numpy as np, sys
from PIL import Image
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
W, H, CX, CY = 540, 252, 362, 118; R = np.random.default_rng(1230)
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16 - 0.5
RAMPS = {'back': '#07060d #0b0a14 #11111e #181b2c', 'stone': '#08070f #10111c #1a1f2d #293444 #3e5262 #5d7d86', 'wood': '#09060c #150c14 #26151b #3d2323 #5a372b', 'teal': '#080c12 #0c1a1f #123033 #1c4e4d #2f7a70', 'violet': '#0c0815 #180f28 #291745 #43276c #6a459c', 'wine': '#0e060e #210b1b #3b1229 #611f3c #93384f', 'ochre': '#0d080a #21130f #402411 #6c4217 #a16c24',
         'slate': '#090a12 #131826 #212c42 #364a66 #58779 0'.replace('#58779 0', '#587790'), 'moss': '#070c0c #0f1c15 #1b3222 #2f5233 #4d7a45', 'gold': '#1a0d0b #4a2710 #8a5312 #d08f1f #ffd257', 'bone': '#131018 #2a2a33 #55605c #8fa189 #d2d8bf', 'glass': '#060d10 #0a2620 #0d4a38 #118058 #48e09a', 'wax': '#17121a #3b3034 #7a6b5c #c5b894 #fff6df', 'black': '#05040a #05040a'}
K = list(RAMPS); mat = np.zeros((H, W), int); lift = np.zeros((H, W)); Y, X = np.mgrid[0:H, 0:W].astype(float); flames = []
def put(x0, y0, x1, y1, m, up=0.0):   # a box, right and bottom edge not included
    x0, y0, x1, y1 = [int(round(v)) for v in (x0, y0, x1, y1)]; s = (slice(max(y0, 0), max(y1, 0)), slice(max(x0, 0), max(x1, 0))); mat[s] = K.index(m); lift[s] = up
def dot(x, y, m, up=0.0):
    if 0 <= x < W and 0 <= y < H: mat[int(y), int(x)] = K.index(m); lift[int(y), int(x)] = up
def rows(x, y, pic, key):
    for j, r in enumerate(pic.split()):
        for i, c in enumerate(r):
            if c in key: dot(x + i, y + j, *key[c])
SKULL = '..######.. .########. ########## #oo####oo# #oo####oo# ####oo#### .###oo###. ..######.. ..#.##.#..'; FLASK = '..##.. ..##.. ...#.. ..##.. .#oo#. #oooo# #oooo# .####.'
def candle(x, y, h=7):   # its foot at y
    put(x, y - h, x + 3, y, 'wax', 0.45); put(x + 2, y - h, x + 3, y, 'wax', 0.05); dot(x + 1, y - h - 1, 'black'); flames.append((x + 1, y - h - 2))
def shelf(x0, x1, y0, y1):   # one compartment: books from left to right, now and then something else
    put(x0, y0, x1, y1, 'back', -0.05); x = x0 + int(R.integers(0, 3)); kinds = ['teal', 'violet', 'wine', 'ochre', 'slate', 'moss']; room = y1 - y0
    while x < x1 - 3:
        r = R.random()
        if r < 0.05 and x + 12 < x1: rows(x + 1, y1 - 9, SKULL, {'#': ('bone', 0.06), 'o': ('black',)}); x += 13; continue
        if r < 0.10 and x + 8 < x1: rows(x + 1, y1 - 8, FLASK, {'#': ('slate', 0.2), 'o': ('glass', 0.55)}); x += 8; continue
        if r < 0.14: x += int(R.integers(3, 7)); continue                                                            # a gap: somebody has it
        if r < 0.20 and x + 13 < x1:                                                                                  # three lie flat
            yy = y1
            for k in range(int(R.integers(2, 4))): hh = int(R.integers(3, 5)); w = 12 - k; m = kinds[R.integers(6)]; put(x, yy - hh, x + w, yy, m, 0.04); put(x, yy - hh, x + w, yy - hh + 1, m, 0.2); put(x + w - 2, yy - hh + 1, x + w, yy - 1, 'bone', -0.1); yy -= hh
            x += 14; continue
        w = int(R.choice([3, 4, 4, 5, 5, 6, 7])); hh = min(room - 2, int(R.integers(int(room * 0.6), room - 1))); m = kinds[R.integers(6)]
        if x + w > x1: break
        put(x, y1 - hh, x + w, y1, m, 0.02); put(x, y1 - hh, x + 1, y1, m, 0.2); put(x + w - 1, y1 - hh, x + w, y1, m, -0.16); put(x, y1 - hh, x + w, y1 - hh + 1, m, 0.12)
        if w >= 4 and R.random() < 0.8:
            a, b = y1 - hh + 3, y1 - 4; put(x + 1, a, x + w - 1, a + 1, 'gold', 0.0); put(x + 1, b, x + w - 1, b + 1, 'gold', 0.0)
            if w >= 5 and hh > 13 and R.random() < 0.6: put(x + 2, a + 3, x + w - 2, a + 6, 'gold', 0.05)
        x += w + (1 if R.random() < 0.15 else 0)
def case(x0, x1, top=0):   # a bookcase from floor to roof
    put(x0, top, x1, H, 'wood', 0.04); put(x0, top, x0 + 1, H, 'wood', 0.2); put(x1 - 1, top, x1, H, 'wood', -0.15); y = CY - 125
    for k in range(11):
        a, b = y + 3, y + 25
        if b > top + 6: shelf(x0 + 3, x1 - 3, max(a, top + 3), b); put(x0 + 3, b, x1 - 3, b + 1, 'wood', 0.3)
        y += 25
def column(x0, w=15):
    put(x0, 0, x0 + w, H, 'stone')
    for i in range(min(w, W - x0)): t = i / (w - 1); lift[:, x0 + i] = 0.30 * np.sin((t * 0.9 + 0.12) * np.pi) - 0.14 + (0.16 if i in (3, 7, 11) else -0.13 if i in (4, 8, 12) else 0)
    for y in (CY - 74, CY - 66, CY + 86): put(x0 - 2, y, x0 + w + 2, y + 3, 'stone', 0.16); put(x0 - 2, y, x0 + w + 2, y + 1, 'stone', 0.36); put(x0 - 2, y + 3, x0 + w + 2, y + 4, 'black')
def bracket(x, y): put(x - 4, y, x + 5, y + 2, 'gold', 0.12); put(x - 1, y + 2, x + 2, y + 5, 'gold', -0.05); candle(x - 1, y, 8)

mat[:] = K.index('stone'); lift[:] = -0.02                                                                             # the apse behind him: courses of stone, a pointed arch over it
by = np.floor(Y / 9).astype(int); bx = np.floor((X + (by % 2) * 9) / 18).astype(int); lift += (((bx * 7 + by * 13) % 5) - 2) * 0.025; joint = (Y % 9 < 1) | ((X + (by % 2) * 9) % 18 < 1); lift[joint] = -0.2
inside = ((X - (CX - 16)) ** 2 + (Y - (CY + 2)) ** 2 < 68 ** 2) & ((X - (CX + 16)) ** 2 + (Y - (CY + 2)) ** 2 < 68 ** 2) | ((abs(X - CX) < 52) & (Y > CY + 2)); rim = lambda g: ((X - (CX - 16)) ** 2 + (Y - (CY + 2)) ** 2 < (68 + g) ** 2) & ((X - (CX + 16)) ** 2 + (Y - (CY + 2)) ** 2 < (68 + g) ** 2) | ((abs(X - CX) < 52 + g) & (Y > CY + 2))
for g, up in ((9, -0.05), (8, 0.22), (5, -0.12), (3, 0.16), (1, -0.25)): m = rim(g); mat[m] = K.index('stone'); lift[m] = up
mat[inside] = K.index('back'); lift[inside] = 0.04; lift[inside & joint] = -0.1
for x0, x1 in ((CX - 158, CX - 74), (CX - 257, CX - 173), (CX - 356, CX - 272), (CX + 74, CX + 158)): case(x0, x1)
for x in (CX - 73, CX + 58, CX - 173, CX - 272, CX + 158): column(x)
for x, y in ((CX - 65, CY - 26), (CX + 66, CY - 26), (CX - 165, CY + 12), (CX - 264, CY - 26)): bracket(x, y)
for x, y in ((CX - 118, CY), (CX - 98, CY), (CX - 214, CY), (CX + 100, CY)): put(x - 3, y - 12, x + 7, y, 'back', -0.05); candle(x, y, int(R.integers(5, 10)))   # candles between the books, at the height of his eyes

# light: his fire first, then every candle, then a breath of blue from above
d = np.hypot((X - CX) * 0.92, Y - CY - 8); light = 0.17 + 0.52 * np.exp(-(d / 66) ** 2) + 0.05 * (1 - Y / H); warm = np.zeros_like(light)
for x, y in flames: q = np.hypot(X - x, (Y - y) * 1.05); warm += 0.62 * np.exp(-(q / 13) ** 2) + 0.16 * np.exp(-(q / 30) ** 2)
v = np.clip(light + warm + lift * (0.55 + light + warm), 0, 0.999); out = np.zeros((H, W, 3)); bay = BAYER[Y.astype(int) % 4, X.astype(int) % 4]
for k, name in enumerate(K):
    cs = np.array([hexa(c) for c in RAMPS[name].split()]); m = mat == k; i = np.clip(np.floor(v * len(cs) + bay * 0.5), 0, len(cs) - 1).astype(int); out[m] = cs[i[m]]
g = np.clip(np.exp(-(d / 70) ** 2) * 1.15 + bay * 0.22, 0, 1); g = np.floor(g * 4) / 4 * 0.20; out = out * (1 - g[..., None]) + np.array([10, 120, 78]) * g[..., None]            # and all of it turns a little green near him
w = np.clip(warm * 0.9 + bay * 0.2, 0, 1); w = np.floor(w * 3) / 3 * 0.30; out = out * (1 - w[..., None]) + np.array([255, 150, 60]) * w[..., None]
for x, y in flames:   # they burn here too, for whoever shows the hall without set.js (which draws its own, that flicker, over exactly these)
    for c, x0, y0, w, h in (('#d9641e', -1, -2, 3, 3), ('#ffb43d', 0, -3, 1, 3), ('#ffb43d', -1, -1, 3, 1), ('#fff6d0', 0, -1, 1, 2)): out[y + y0:y + y0 + h, max(0, x + x0):x + x0 + w] = hexa(c)
im = Image.fromarray(np.clip(np.rint(out), 0, 255).astype(np.uint8)); im = im.quantize(96, method=Image.MEDIANCUT, dither=Image.NONE); im.save(sys.argv[1], optimize=True)
print('flames', [(x - CX, y - CY) for x, y in flames]); import os; print(im.size, os.path.getsize(sys.argv[1]), 'B')
