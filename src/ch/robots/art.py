# python3 src/ch/robots/art.py PHOTOS [IMAGES] : the robot channel's pictures out of what photo.cjs took. Prints the table for set.js: name -> where it is on the sheet, how large, and how far from the spot between its feet.
import sys, os, json, glob, numpy as np
from PIL import Image
IN = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '../../../images'); Z = json.load(open(f'{IN}/size.json')); K = Z['K']; KEY, INK = (255, 0, 255), (26, 29, 41)
hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))

def palette(files, n=120): # the flat colours it was drawn with, the common ones first
    c, out = {}, []
    for f in files:
        u, k = np.unique(np.asarray(Image.open(f).convert('RGB')).reshape(-1, 3), axis=0, return_counts=True)
        for x, y in zip(map(tuple, u.astype(int).tolist()), k): c[x] = c.get(x, 0) + int(y)
    for x, y in sorted(c.items(), key=lambda q: -q[1]):
        if all(sum((a - b) ** 2 for a, b in zip(x, o)) > 200 for o in out): out.append(x)
        if len(out) >= n or y < 50: break
    return np.array(out if min(sum((a - b) ** 2 for a, b in zip(KEY, o)) for o in out) < 300 else out + [KEY])
def dots(f, P, inked=0.42): # eight by eight samples are one dot: ink where there is enough of it, or else what there is most of. So no outline is ever half there
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); h, w = a.shape[0] // K, a.shape[1] // K; q = np.full(a.shape[:2], -1); best = np.full(a.shape[:2], 1 << 30)
    ki, ii = [int(np.argmin(((P - np.array(c)) ** 2).sum(1))) for c in (KEY, INK)]
    for i, c in enumerate(P): d = ((a - c) ** 2).sum(2); m = d < best; q[m] = i; best[m] = d[m]
    q[best > 900] = -1; cells = q.reshape(h, K, w, K).transpose(0, 2, 1, 3).reshape(h, w, K * K); n = np.stack([(cells == i).sum(2) for i in range(len(P))], 2); r = n.copy(); r[..., ii] = 0
    pick = r.argmax(2); pick[n[..., ki] > K * K / 2] = ki; pick[n[..., ii] >= inked * K * K] = ii; pick[n.sum(2) == 0] = ii; o = np.zeros((h, w, 4), np.uint8); o[..., :3] = P[pick]; o[..., 3] = 255; o[pick == ki] = 0; return o
def trim(a): ys, xs = np.nonzero(a[..., 3]); y, x = ys.min(), xs.min(); return a[y:ys.max() + 1, x:xs.max() + 1], int(x), int(y)
def save(a, name, n=0):
    im = Image.fromarray(a); s = a[a[..., 3] > 0][:, :3]; u = np.unique(s, axis=0); u = np.concatenate([[[255, 0, 255]], u])
    if len(u) <= 256: # one byte a dot, and the first colour is nothing
        code = {tuple(c): i for i, c in enumerate(u.tolist())}; q = np.array([[code[tuple(c[:3])] if c[3] else 0 for c in r] for r in a.tolist()], np.uint8); im = Image.fromarray(q, 'P'); im.putpalette(u.astype(np.uint8).tobytes()); im.save(f'{OUT}/{name}', optimize=True, transparency=0, bits=8 if len(u) > 16 else 4)
    else: im.save(f'{OUT}/{name}', optimize=True)
    print(name, im.size, len(u), os.path.getsize(f'{OUT}/{name}'), file=sys.stderr)

files = sorted(glob.glob(f'{IN}/*.png')); robots = [f for f in files if os.path.basename(f).split('-')[0] in ('you', 'oops', 'posts', 'jaw', 'frame', 'face', 'part')]; P = palette(robots); get = lambda n, p=None: dots(f'{IN}/{n}.png', P if p is None else p)
table = {}
for z, s, _ in Z['sizes']:
    items = {}; foot = (134 * s, 258 * s)
    for who, short in (('you', 'y'), ('oops', 'o')):
        ok = get(f'{who}-none-ok-{z}')
        for k in ('none', 'door', 'spring', 'cactus', 'arm', 'cat', 'bat', 'clock'): a, x, y = trim(get(f'{who}-{k}-ok-{z}') if k != 'none' else ok); items[short + '-' + ('' if k == 'none' else k)] = (a, round(x - foot[0]), round(y - foot[1]))
        for m in ('glad', 'ouch', 'mad'): # only what is different in its face
            b = get(f'{who}-none-{m}-{z}').copy(); b[(b == ok).all(2)] = 0; a, x, y = trim(b); items[f'{short}!{m}'] = (a, round(x - foot[0]), round(y - foot[1]))
    for n, up in (('posts', 4), ('jaw', 60), ('frame', 4)): a, x, y = trim(get(f'{n}-{z}')); items[n] = (a, round(x - 74 * s), round(y - (up + 214) * s))
    order = sorted(items, key=lambda n: -items[n][0].shape[0]); W = 256 if z == 's' else 400; x = y = high = 0; at = {}; place = []
    for n in order: # on shelves, the tall ones first
        a, dx, dy = items[n]; h, w = a.shape[:2]
        if x + w > W: x = 0; y += high; high = 0
        place.append((a, x, y)); at[n] = [x, y, w, h, dx, dy]; x += w; high = max(high, h)
    S = np.zeros((y + high, W, 4), np.uint8)
    for a, x, y in place: S[y:y + a.shape[0], x:x + a.shape[1]] = a
    save(S, 'robots.png' if z == 's' else 'robots-wide.png'); table[z] = at
    # the yard: only what stands on the ground. Light along the tops, and the shade gets thicker towards the bottom
    yard = get(f'yard-{z}', palette([f'{IN}/yard-{z}.png'], 12)); line = next(i for i in range(len(yard)) if ((yard[i, :, :3].astype(int).sum(1) < 140) & (yard[i, :, 3] > 0)).mean() > 0.9); y0 = yard[:line].copy(); h, w = y0.shape[:2]; rgb, on = y0[..., :3].astype(int), y0[..., 3] > 0
    FAR, NEAR, DEEP = [np.array(hx(c)) for c in ('#2aa7de', '#1b84c0', '#14669a')]; same = lambda c: on & (abs(rgb - c).sum(2) < 12); far, near = same(FAR), same(NEAR); up = lambda m: m & ~np.roll(m, 1, 0); yy, xx = np.mgrid[0:h, 0:w]; B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])[yy % 4, xx % 4] / 16 + 1 / 32
    out = y0.copy(); depth = np.clip((yy - h * 0.45) / (h * 0.55), 0, 1)
    out[far & (B < depth * 0.75), :3] = hx('#2296d0'); out[near & (B < depth * 0.6), :3] = hx('#1775ad'); top = up(on) & far; top[0] = False; out[top, :3] = hx('#8fe0ff'); edge = up(near) & (np.roll(far, 1, 0) | ~np.roll(on, 1, 0)); out[edge, :3] = hx('#4fb4e8'); save(out, 'robots-yard.png' if z == 's' else 'robots-yard-wide.png')
def sign(z, name): # it hangs from two chains: ink, white, its own shade, four bolts
    T = dots(f'{IN}/sign-{z}.png', palette([f'{IN}/sign-{z}.png'], 3), 0.5)[..., :3]; h, w = T.shape[:2]; t = np.zeros((h + 4 + 4, w + 4, 4), np.uint8); O = t[4:]; O[1:h + 3, :, 3] = 255; O[0:h + 4, 1:w + 3, 3] = 255; O[..., :3] = INK; O[2:h + 2, 2:w + 2, :3] = T; O[h:h + 2, 2:w + 2, :3] = np.where((T[-2:] == 255).all(2)[..., None], hx('#cfdae1'), T[-2:]); O[2:h + 2, w:w + 2, :3] = np.where((T[:, -2:] == 255).all(2)[..., None], hx('#cfdae1'), T[:, -2:])
    for x in (4, w - 2):
        for y in (4, h - 2): O[y, x, :3] = hx('#8d9ba9'); O[y, x + 1, :3] = O[y + 1, x, :3] = INK
    for x in (16, w - 14):
        for y in range(0, 5): t[y, x - 1:x + 2] = (*INK, 255); t[y, x] = (*(hx('#c9d3db') if y % 3 else INK), 255)
    save(t, f'robots-title{name}.png'); return t[4:]
save(sign('s', ''), 'robots-sign.png'); sign('l', '-wide'); sign('t', '-short')
PARTS = ['door', 'spring', 'cactus', 'arm', 'cat', 'bat', 'clock', 'crab', 'bump', 'saw', 'screw', 'open', 'boom', 'tire', 'safe', 'tool'] # the first seven are in the toy
S = np.zeros((60, 240, 4), np.uint8)
for i, n in enumerate(PARTS): S[i // 8 * 30:i // 8 * 30 + 30, i % 8 * 30:i % 8 * 30 + 30] = get(f'part-{n}')
save(S, 'robots-parts.png'); F = [get(f'face-{n}') for n in ('oops', 'doubt', 'regret')]; S = np.zeros((F[0].shape[0], sum(f.shape[1] for f in F), 4), np.uint8); x = 0
for f in F: S[:, x:x + f.shape[1]] = f; x += f.shape[1]
save(S, 'robots-rivals.png'); print(json.dumps(table).replace('"', "'").replace(' ', ''))

# the small one that sits beside the cat at the end (src/ch/sign-off): one cell of 52 by 40 for each part, its feet in the middle. No eyes: set.js puts them in, because they are lamps and look around
NIGHT = ['door', 'spring', 'cactus', 'arm', 'cat', 'bat', 'clock']; S = np.zeros((40, 52 * len(NIGHT), 4), np.uint8); bare, _, top = trim(get('you-none-ok-n')); clean = bare.copy(); clean[2:7, 10:19, :3] = bare[3, 9, :3] * 0 + (251, 252, 252); clean[2:7, 19:20, :3] = (207, 218, 225)
for i, k in enumerate(NIGHT):
    a = get(f'you-{k}-ok-n'); x = 12 - 11; cell = np.zeros((40, 52, 4), np.uint8); part = a[top:top + 40, x:x + 52]; cell[:part.shape[0], :part.shape[1]] = part; face = cell[2:7, 21:31]; face[:] = clean[2:7, 10:20]
    S[:, i * 52:i * 52 + 52] = cell[:, ::-1] if k in ('spring', 'arm') else cell # what it wears points away from her
    if k in ('spring', 'arm'): S[0:9, i * 52 + 18:i * 52 + 35] = cell[0:9, 18:35] # but it looks the same way
save(S, 'night-robot.png')
