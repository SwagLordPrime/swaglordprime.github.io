"""Draws the Party games channel: python3 src/ch/party/art.py [FONT] [--sheet=OUT.png]   (needs Pillow and numpy; writes images/party-*)
FONT is Bowlby One (SIL Open Font License): the letters on the flags are set in it. Without it only the room is drawn.
party-room.webp, party-room-wide.webp   three guests around one phone, for a tall screen and for a wide one, one pixel to the dot, wide enough for the widest screen there is and standing on its bottom edge.
                                        Four frames, one under the other: he laughs (up, down), and the small one looks away from the paw (up, down) while it comes closer.
party-confetti.png                      what falls from the ceiling: one tile of it.
party-title*.png                        PARTY GAMES, one letter to a flag: in one row, in two rows for a high screen, and in one long row for a wide one.
The guests are drawn by ../workbench/jobs.py: the Barrow-King from SCORIA, the small blue creature of this site, and GRIMOIRE's mage."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); IMAGES = os.path.join(HERE, '..', '..', '..', 'images'); sys.path.insert(0, os.path.join(HERE, '..', 'workbench'))
ARGS, sys.argv = sys.argv[1:], sys.argv[:1]
import jobs
from jobs import Pic, INK, hx, edge, ring

OPT = dict(a[2:].split('=', 1) for a in ARGS if a.startswith('--')); FONT = [a for a in ARGS if not a.startswith('--')]
FLAG = ['#ff5a1f', '#ffc42e', '#2b97ec', '#3fae62', '#e0457a']; KEY = (255, 0, 255)


def layer(draw, more=0): # what one of the drawing functions leaves on an empty ground
    P = Pic('#ff00ff', jobs.W + more); draw(P); a = np.dstack([P.p, np.where((P.p == KEY).all(2), 0, 255).astype(np.uint8)]); return Image.fromarray(a, 'RGBA')
MIDDLE = (186, 57)   # of the mage's face
EYES = '22...... 23322... .234432. ..23332. ...222..'.split(); GLOW = [hx(c) for c in ('#04251a', '#0a5a3b', '#12b06a', '#5df2a4', '#eafff0')]   # as in ../grimoire/set.js
def mage(P): # he looks over the small one's shoulder, at the phone
    x, y = MIDDLE; P.put(Image.open(os.path.join(IMAGES, 'grimoire-mage.png')).convert('RGBA').crop((130, 0, 259, 167)), x - 64, y - 55)
    for solid in (0, 1):
        for s in (-1, 1):
            for j, r in enumerate(EYES):
                for i, c in enumerate(r):
                    if c == '.': continue
                    a, b = x - 2 + (i - 12 if s < 0 else 12 - i), y + 5 + j
                    if solid: P.p[b, a] = GLOW[int(c)]
                    else: P.p[b - 1:b + 2, a - 1:a + 2] = GLOW[0]
def eyes(P): # the same big eyes, looking at the paw
    for x in (105, 124):
        e = P.ell(x, 51, 8.4); P.ink(e); P.fill(e, '#fffdf4'); P.fill(e & edge(e, 0, 1), '#c3d8ff'); q = P.ell(x + 3, 55, 4.4); P.fill(q & e, INK); P.p[52:54, x + 4:x + 6] = (255, 253, 244)
def tears(P):
    for x, y, d in [(21, 46, -1), (14, 56, -1), (59, 45, 1), (66, 55, 1)]: t = P.poly([(x, y), (x + 3 * d, y + 1), (x + 5 * d, y + 5), (x + 2 * d, y + 6), (x, y + 4)]); P.ink(t); P.fill(t, '#8ed8ff'); P.fill(t & edge(t, 0, -1), '#e6f7ff')


def room(w, h, king, small, judged, balloons):
    """king, small, judged: how far each of them stands from its place in the picture of jobs.py, sideways."""
    low = h - 112; K = jobs.king(); B = np.asarray(K).astype(int); gy, gx = np.mgrid[0:120, 0:106]; hands = Image.fromarray(np.where(((B[..., 0] - B[..., 2] > 18) & (gy > 86) & (abs(gx - 53) > 18))[..., None], B, 0).astype(np.uint8)); cx = 114 + small
    J, C, E, F, T = layer(mage, 30), layer(jobs.critter), layer(eyes), layer(jobs.phone), layer(tears); frames = []
    yy, xx = np.mgrid[0:h, 0:w]
    for up, near in ((0, 0), (2, 0), (0, 1), (2, 1)):
        P = Pic('#2a1440', w, h); glow = np.hypot((xx - cx) / 1.5, yy - low - 60); [P.p.__setitem__(glow < r, hx(c)) for r, c in ((128, '#301748'), (96, '#3a1c55'), (68, '#4a2666'), (48, '#5c3279'))]
        for x, y, c in balloons:
            c = np.array(hx(FLAG[c])); P.line([(x, y + 15), (x + 1, y + 24), (x - 1, y + 34), (x, y + 50)], '#120a1e'); b = P.ell(x, y, 11, 13) | P.poly([(x - 3, y + 16), (x, y + 12), (x + 3, y + 16)]); P.ink(b); P.fill(b, tuple(c)); P.fill(b & ~P.ell(x - 2, y - 2, 11, 13), tuple((c * 0.7).astype(int))); P.fill(P.ell(x - 4, y - 6, 2.4, 3) & b, tuple(np.minimum(255, c * 0.5 + 140).astype(int)))
        P.put(K, king - 13, low + 3 - up); P.put(T, king, low - up); P.put(J, judged, low); P.put(C, small, low)
        if near: P.put(E, small, low)
        top = P.ell(cx - 3, h + 34, w * 0.62, 52); P.ink(top); P.fill(top, '#b97a26'); P.fill(top & ~P.ell(cx - 3, h + 36, w * 0.62, 52), '#e9b050'); P.fill(P.ell(cx - 2, h - 2, 66, 14) & top, '#cf9236'); P.fill(P.ell(cx - 2, h - 5, 44, 9) & top, '#e9b050')
        for x, y in ((57, 107), (80, 104), (87, 108), (94, 105), (131, 108), (18, 109), (170, 107), (182, 110)): q = P.ell(x + small, y + low, 2.4, 2) | P.ell(x + small + 2, y + low - 1.6, 1.9); P.ink(q, '#7a4a10'); P.fill(q, '#fff6df'); P.fill(q & edge(q, 0, 1), '#e9c98a')
        m = P.put(hands, king - 13, low + 3); P.ink(m); P.put(hands, king - 13, low + 3); P.put(F, small, low)
        Q = Pic('#ff00ff', w, h); limb = lambda p: [(x + small - 5 * near, y + low) for x, y in p]; CAT, RIM = '#0d0820', '#6a63c4' # the paw: as in jobs.py, but as long as this picture needs it
        m = Q.limb(limb([(w - small + 30, 131 + (w - small - 236) * 0.5), (236, 131), (205, 117), (180, 106), (160, 99)]), 14, 9.5) | Q.ell(*limb([(154, 97)])[0], 11, 11.5)
        for q in limb([(146.5, 88.5), (142.5, 96), (145.5, 104)]): m |= Q.ell(*q, 5.6, 4.9)
        P.ink(ring(m) | m); P.ink(m, RIM); P.fill(m, CAT); [P.line([tuple(map(int, q)) for q in limb([(141, y), (151, y)])], RIM) for y in (92, 100)]
        for x, y in limb([(141, 86.5), (137, 95.5), (140.5, 106)]): t = P.poly([(x + 1, y - 2), (x - 6, y + 1), (x + 1, y + 2)]); P.ink(t); P.fill(t, '#fff8e6')
        e = np.random.RandomState(2)
        for _ in range(110):
            t = e.rand() * 1.5; x, y = int(165 + 56 * t) + small - 5 * near, int(94 + 24 * t + e.rand() * 7) + low
            if y < h and x < w - 2 and m[y, x:x + 2].all(): P.p[y, x:x + 2] = hx('#2f2a68')
        frames.append(P.p)
    return np.concatenate(frames, 0)


def confetti(name, w=104, h=96, n=20): # it falls all the time (style.css): one tile, which goes on at its other side
    a = np.zeros((h, w, 4), np.uint8); r = np.random.RandomState(3)
    for i in range(n):
        x, y, c = int(i * 0.618 % 1 * w), int((i + r.rand() * 0.8) / n * h), (*hx(FLAG[i % 5]), 255)
        for dx, dy in ((0, 0), (1, 0), (i % 2, 1)): a[(y + dy) % h, (x + dx) % w] = c
    Image.fromarray(a).save(os.path.join(IMAGES, name), optimize=True); print(name, w, h, os.path.getsize(os.path.join(IMAGES, name)))


def glyph(ch, cap, wide, S=8): # one letter, cap dots high and at most wide dots wide, on whole dots
    b = ImageFont.truetype(FONT, 1000).getbbox('E'); F = ImageFont.truetype(FONT, round(cap * S * 1000 / (b[3] - b[1]))); im = Image.new('L', (cap * S * 3, cap * S * 3)); ImageDraw.Draw(im).text((cap * S // 2, cap * S // 2), ch, font=F, fill=255); l, t, r, d = im.getbbox(); im = im.crop((l, t, r, d)); im = im.resize((min(im.width, wide * S), im.height), Image.LANCZOS); w, h = -(-im.width // S), round(im.height / S)
    a = np.zeros((h * S, w * S), np.float32); q = np.asarray(im, np.float32)[:h * S] / 255; a[:q.shape[0], (w * S - q.shape[1]) // 2:(w * S - q.shape[1]) // 2 + q.shape[1]] = q; return a.reshape(h, S, w, S).mean((1, 3)) >= 0.5
def title(name, rows, fw, fh, cap, gap, sag, width):
    """rows of words on flags of fw by fh dots; the string hangs through by sag."""
    line = fh + sag + 5; im = np.zeros((line * len(rows) - 2, width, 4), np.uint8)
    for n, text in enumerate(rows):
        long = sum(fw if c != ' ' else gap for c in text); x = (width - long) / 2; x0 = x; first = n * line + 1
        at = lambda q: first + round(4 * sag * (q / width) * (1 - q / width))
        for q in range(width): im[at(q):at(q) + 1, q] = (*hx('#fff6df'), 255)
        k = 0
        for c in text:
            if c == ' ': x += gap; continue
            col = np.array(hx(FLAG[(k + n * 2) % 5])); k += 1; y = at(x + fw / 2) + 1; P = Pic('#ff00ff', width, im.shape[0]); a, b = round(x) + 1, round(x) + fw - 1; f = P.poly([(a, y), (b, y), (b, y + fh * 0.72), ((a + b) / 2, y + fh), (a, y + fh * 0.72)]); e = ring(f) | edge(f, 0, -1)
            for m, v in ((ring(f), INK), (f, tuple(col)), (f & (edge(f, 1, 0) | edge(f, 0, 1)), tuple((col * 0.68).astype(int))), (f & edge(f, 0, -1), tuple(np.minimum(255, col * 0.5 + 128).astype(int)))): im[m] = (*v, 255)
            g = glyph(c, cap, fw - 5); gy, gx = y + round((fh * 0.8 - g.shape[0]) / 2) + 1, a + (b - a - g.shape[1] + 1) // 2; s = im[gy:gy + g.shape[0], gx:gx + g.shape[1]]; s[g] = (*INK, 255); x += fw
    Image.fromarray(im).save(os.path.join(IMAGES, name)); print(name, im.shape[1], im.shape[0]); return im


if __name__ == '__main__':
    a = room(208, 190, 21, -7, -24, [(20, 44, 2), (47, 24, 4), (188, 40, 1), (166, 22, 3), (4, 74, 1), (203, 76, 0)]); b = room(480, 176, 100, 126, 152, [(40, 92, 0), (66, 74, 2), (92, 96, 1), (440, 84, 4), (414, 66, 3), (386, 60, 1), (14, 70, 3), (466, 62, 2)])
    for n, p in (('party-room.webp', a), ('party-room-wide.webp', b)): Image.fromarray(p).save(os.path.join(IMAGES, n), lossless=True, method=6); print(n, p.shape, os.path.getsize(os.path.join(IMAGES, n)))
    confetti('party-confetti.png')
    if not FONT: sys.exit() # only the room
    FONT = FONT[0]
    ts = [title('party-title.png', ['PARTY GAMES'], 12, 16, 9, 5, 5, 130), title('party-title-high.png', ['PARTY', 'GAMES'], 22, 26, 15, 0, 5, 130), title('party-title-wide.png', ['PARTY GAMES'], 26, 29, 17, 20, 7, 320)]
    if 'sheet' in OPT:
        s = Image.new('RGB', (208 * 3 + 480 * 3 + 20, 190 * 3 * 2), (60, 60, 60)); s.paste(Image.fromarray(a[:190]).resize((624, 570), 0), (0, 0)); s.paste(Image.fromarray(a[190 * 3:]).resize((624, 570), 0), (0, 570)); s.paste(Image.fromarray(b[:176]).resize((1440, 528), 0), (644, 0)); y = 600
        for t in ts: q = Image.fromarray(t).resize((t.shape[1] * 4, t.shape[0] * 4), 0); s.paste((42, 20, 64), (660, y, 660 + q.width, y + q.height)); s.paste(q, (660, y), q); y += q.height + 10
        s.save(OPT['sheet'])
