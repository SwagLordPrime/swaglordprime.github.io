# pack.py [--try] [files…] : stores every drawing in images/ (and scoria/, hub/) as small as a PNG gets, without changing one pixel.
# The art.py files save full colour; most drawings have a dozen colours, so a list of colours and 1, 2, 4 or 8 bits a pixel is enough.
# Run it after any art.py. A file that is already as small as this can make it stays as it is. Needs Pillow.
import glob, io, os, struct, sys, zlib
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); dry = '--try' in sys.argv; files = [a for a in sys.argv[1:] if not a.startswith('--')] or sorted(sum((glob.glob(os.path.join(ROOT, d, '*.png')) for d in ('images', 'scoria/images', 'hub')), []))


def chunk(kind, data): return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))


def lines(rows, bpp):
    """the picture's bytes under each way of writing a line: as it is, against its left neighbour, against the line above, and the usual guess for each line"""
    zero = bytes(len(rows[0])); none, left, up, best = [], [], [], []; prev = zero
    for r in rows:
        a = b'\0' + r; b = b'\1' + bytes((v - (r[i - bpp] if i >= bpp else 0)) & 255 for i, v in enumerate(r)); c = b'\2' + bytes((v - w) & 255 for v, w in zip(r, prev))
        none.append(a); left.append(b); up.append(c); best.append(min((a, b, c), key=lambda q: sum(min(v, 256 - v) for v in q[1:]))); prev = r
    return [b''.join(x) for x in (none, left, up, best)]


def squeeze(options):
    out = None
    for raw in options:
        for level in (6, 9):
            for memory in (8, 9):
                for way in (zlib.Z_DEFAULT_STRATEGY, zlib.Z_FILTERED, zlib.Z_RLE):
                    c = zlib.compressobj(level, zlib.DEFLATED, 15, memory, way); z = c.compress(raw) + c.flush()
                    if out is None or len(z) < len(out): out = z
    return out


def pack(im):
    im = im.convert('RGBA'); W, H = im.size; px = list(zip(*[iter(im.tobytes())] * 4)); seen = {}
    for p in px: seen[p] = seen.get(p, 0) + 1
    if len(seen) <= 256:
        cols = sorted(seen, key=lambda c: (c[3] == 255, -seen[c])); at = {c: i for i, c in enumerate(cols)}; bits = next(b for b in (1, 2, 4, 8) if len(cols) <= 1 << b); rows = []
        for y in range(H):
            line = [at[p] for p in px[y * W:(y + 1) * W]]; n = 8 // bits; line += [0] * (-len(line) % n)
            rows.append(bytes(line) if bits == 8 else bytes(sum(v << (8 - bits * (k + 1)) for k, v in enumerate(line[i:i + n])) for i in range(0, len(line), n)))
        see = [c[3] for c in cols if c[3] < 255]; head = struct.pack('>IIBBBBB', W, H, bits, 3, 0, 0, 0)
        return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', head) + chunk(b'PLTE', b''.join(bytes(c[:3]) for c in cols)) + (chunk(b'tRNS', bytes(see)) if see else b'') + chunk(b'IDAT', squeeze(lines(rows, 1))) + chunk(b'IEND', b'')
    solid = all(p[3] == 255 for p in px); n = 3 if solid else 4; rows = [b''.join(bytes(p[:n]) for p in px[y * W:(y + 1) * W]) for y in range(H)]
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 2 if solid else 6, 0, 0, 0)) + chunk(b'IDAT', squeeze(lines(rows, n))) + chunk(b'IEND', b'')


def same(a, b): return a.size == b.size and a.convert('RGBA').tobytes() == b.convert('RGBA').tobytes()


was = now = 0
for f in files:
    old = open(f, 'rb').read(); im = Image.open(io.BytesIO(old)); im.load(); new = pack(im); was += len(old)
    if len(new) >= len(old): now += len(old); continue
    assert same(im, Image.open(io.BytesIO(new))), f
    now += len(new); print(f'{os.path.relpath(f, ROOT)}: {len(old)} -> {len(new)}')
    if not dry: open(f, 'wb').write(new)
print(f'{len(files)} pictures, {was / 1024:.1f} -> {now / 1024:.1f} KB' + (' (only tried)' if dry else ''))
