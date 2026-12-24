// node src/ch/common-room/still.mjs : draws the channel's pictures that don't move, with the page's own code and the page's own tools (set.js).
//   images/critter-still*.png       one line and what became of it: on the card where nothing moves (no script, or less motion asked for), in three sizes
//   images/common-room-step-*.png   the four steps in the sheet: a job, an agent at work, the other one checking, and live
import fs from 'node:fs'; import zlib from 'node:zlib';
const here = new URL('.', import.meta.url); let S; const C = new Function('PT', `${fs.readFileSync(new URL('set.js', here), 'utf8')}; return CRITTER;`)({ set: (_, s) => { S = s; } }), { PENCIL, PAINT, LINE } = S.kit, INK = PAINT.k;
const drain = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };

function sheet(name, W, H, paint) { // a little canvas, saved as a PNG with a palette
  const colours = [], px = new Uint8Array(W * H), set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const k = c.join(); if (!colours.includes(k)) colours.push(k); px[y * W + x] = colours.indexOf(k) + 1; };
  const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); }, art = (rows, x, y) => rows.forEach((r, j) => [...r].forEach((k, i) => { if (k !== '.') set(x + i, y + j, PAINT[k]); }));
  const line = (l, c = INK, from = -1) => { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2)); for (let k = 0; k <= n; k++) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const x = Math.round(a[0] + (b[0] - a[0]) * k / n) + u; if (x > from) set(x, Math.round(a[1] + (b[1] - a[1]) * k / n) + v, c); } } };
  const said = paint({ W, H, set, box, art, line, put: (l, x, y, k) => l.map((p) => [x + p[0] * k, y + p[1] * k]) });
  const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(data.length); c.writeUInt32BE(zlib.crc32(b)); return Buffer.concat([n, b, c]); }, head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 3;
  const rows = Buffer.concat(Array.from({ length: H }, (_, y) => Buffer.concat([Buffer.from([0]), px.subarray(y * W, y * W + W)])));
  fs.writeFileSync(new URL(`../../../images/${name}.png`, here), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from([0, 0, 0, ...colours.flatMap((k) => k.split(',').map(Number))])), chunk('tRNS', Buffer.from([0])), chunk('IDAT', zlib.deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))])); console.log(name, W, H, said ?? '');
}

// ── one line, an arrow, and the creature
const still = (name, W, H, { line: [lx, ly, ls], body: [bw, bh, long, bx], arrow }) => sheet(name, W, H, ({ set, box, line, put }) => {
  line(put(LINE, lx, ly, ls)); for (const a of arrow) box(...a, INK); const B = C.body(LINE, bw, bh, 20), { two } = drain(C.tests(B, long, 20, 40)); C.stamp(set, C.map(B, two.legs, long), bx, H - 1 - long - B.h + B.cy, 0, { mood: 'calm', x: -1, y: 0 }); return `legs ${two.legs.length}`; });
const right = (x, y) => [[x, y, 9, 2], ...Array.from({ length: 4 }, (_, i) => [x + 12 - i, y - i, 1, 2 * i + 2])], down = (x, y, h) => [[x, y, 2, h], ...Array.from({ length: 4 }, (_, i) => [x - i, y + h + 3 - i, 2 * i + 2, 1])];
still('critter-still', 99, 42, { line: [3, 11, 0.86], body: [40, 33, 6, 77], arrow: right(43, 25) });
still('critter-still-low', 99, 28, { line: [2, 3, 0.7], body: [38, 21, 5, 74], arrow: right(38, 16) });
still('critter-still-wide', 121, 88, { line: [3, 3, 1.3], body: [62, 42, 9, 86], arrow: [[66, 20, 20, 2], ...down(84, 20, 8)] });

// ── the four steps. The floor is the row under each picture; the plate it stands on, and the paper, are drawn by style.css
const W = 50, H = 42, X = 25, B = C.body(LINE, 38, 24, 20), LONG = 5, UP = H - 1 - LONG - B.h, { one } = drain(C.tests(B, LONG, 12, 20)), tools = (g, crew, x) => { S.tools.call({ top: -20, crew }, g.set, g.art, x); }, FAR = -99;
const goal = B.P.map((p) => [p[0] + X - B.cx, p[1] + UP + 4]), roof = (x) => { const c = Math.max(0, Math.min(B.w - 1, Math.round(x - X + B.cx))); let y = 0; while (y < B.h && !B.k[y * B.w + c]) y++; return y; };
sheet('common-room-step-1', W, H, (g) => { const l = g.put(LINE, 5, 13, 0.74), part = l.slice(0, Math.round(l.length * 0.86)), [x, y] = part[part.length - 1]; g.line(part); g.art(PENCIL, x - 1, y - 14); });
sheet('common-room-step-2', W, H, (g) => { // half of it is a body, the other half still a line
  const at = Math.round(X - B.cx + B.w * 0.56), y = UP + 4, ends = [goal[goal.length - 1], goal[0]]; g.line(goal, INK, at); g.line(ends, PAINT.C, at); C.stamp((x, v, c) => { if (x <= at) g.set(x, v, x > at - 2 ? PAINT.C : c); }, C.map(B, [], 1), X, y + B.cy, 0, { eyes: 0 });
  for (const [u, v, c] of [[3, 6, 'C'], [5, 11, 'L'], [2, 14, 'C'], [6, 16, 'C'], [8, 8, 'L'], [4, 19, 'L']]) g.set(at + u, y + v, PAINT[c]); tools(g, [{ y: y + roof(at) - 3 }, { y: -40, open: 5 }], [at, FAR]); });
sheet('common-room-step-3', W, H, (g) => { // lifted by the top of its head, on the one leg it was given
  const f = C.map(B, one.legs, LONG), up = 4; C.stamp(g.set, f, X, UP - up + B.cy, one.run.path[0][2] > 0 ? 0.16 : -0.16, { mood: 'scared' }); tools(g, [{ y: -40 }, { y: UP - up + roof(X) + 3, open: 2 }], [FAR, X]); });
sheet('common-room-step-4', W, H, (g) => { // LIVE behind it, and room for the number in the corner
  g.box(11, 1, 38, 17, INK); g.box(12, 2, 36, 15, PAINT.C); const L = { L: ['11...', '11...', '11...', '11...', '11...', '11...', '11...', '11111', '11111'], I: ['11', '11', '11', '11', '11', '11', '11', '11', '11'], V: ['11..11', '11..11', '11..11', '11..11', '11..11', '11..11', '.1111.', '.1111.', '..11..'], E: ['11111', '11111', '11...', '1111.', '1111.', '11...', '11...', '11111', '11111'] }; let x = 15;
  for (const k of 'LIVE') { L[k].forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') g.set(x + i, 5 + j, INK); })); x += L[k][0].length + 4; } const b = C.body(LINE, 34, 19, 18); C.stamp(g.set, C.map(b, [[0.1, -1], [0.36, 0], [0.64, 0], [0.9, 1]], LONG), X + 5, H - 1 - LONG - b.h + b.cy, 0, { mood: 'happy', x: 0, y: -1 }); });
