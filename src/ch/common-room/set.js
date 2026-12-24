// Draw one line. One agent, the Builder, makes a creature of it. Another, the Checker, drops it to see whether it stands, and only the visitor can make it live.
// The creature is computed from the line alone and the drop is a real one: weight, balance point and feet, nobody decides how it ends.
// Once live it walks through every later channel of the site and goes to bed at the end (src/guest.js).
const CRITTER = (() => {
  // ── from one line to a creature. Nothing in it is drawn beforehand ──
  const SKIN = ['#26357f', '#3f5fd6', '#7196ff', '#c3d8ff'], CORAL = '#ff6b4a';
  const flood = (n, w, h, wall) => { // everything that can be reached from outside
    const out = new Uint8Array(n), st = []; const see = (i) => { if (!out[i] && !wall[i]) { out[i] = 1; st.push(i); } };
    for (let x = 0; x < w; x++) { see(x); see((h - 1) * w + x); } for (let y = 0; y < h; y++) { see(y * w); see(y * w + w - 1); }
    while (st.length) { const i = st.pop(), x = i % w; if (x) see(i - 1); if (x < w - 1) see(i + 1); if (i >= w) see(i - w); if (i < n - w) see(i + w); } return out;
  };
  const soften = (src, w, h, s) => { // a small blur, twice along each side
    const r = Math.max(1, Math.round(s * 2)), k = []; let sum = 0; for (let i = -r; i <= r; i++) { const v = Math.exp(-i * i / (2 * s * s)); k.push(v); sum += v; }
    const run = (a, dx, dy) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0; for (let i = -r; i <= r; i++) { const X = x + i * dx, Y = y + i * dy; if (X >= 0 && Y >= 0 && X < w && Y < h) t += a[Y * w + X] * k[i + r]; } o[y * w + x] = t / sum; } return o; };
    return run(run(src, 1, 0), 0, 1);
  };
  // the line, evened out: points about two pixels apart, no jitter
  function tidy(line) {
    const out = [line[0]]; for (const p of line) { const q = out[out.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 1.6) out.push(p); }
    for (let n = 0; n < 2 && out.length > 4; n++) for (let i = 1; i < out.length - 1; i++) { const [a, b, c] = [out[i - 1], out[i], out[i + 1]], turn = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]))); if (turn < 0.9) out[i] = [(a[0] + b[0] * 2 + c[0]) / 4, (a[1] + b[1] * 2 + c[1]) / 4]; } // corners stay corners
    while (out.length > 90) for (let i = out.length - 2; i > 0; i -= 2) out.splice(i, 1); return out;
  }
  // a body no bigger than W x H. Small: a tiny line grows to `least`. It takes a while, so it can be had in steps
  function* growing(line, W, H, least = 24) {
    let pts = tidy(line), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
    if (Math.max(bw, bh) < 3) { const [a, b] = pts[0]; pts = Array.from({ length: 25 }, (_, i) => [a + 6 * Math.cos(i / 24 * 6.2832), b + 5.4 * Math.sin(i / 24 * 6.2832)]); bw = 12; bh = 10.8; xs = [a - 6, a + 6]; ys = [b - 5.4, b + 5.4]; }
    let fat = 0, made; const x0 = Math.min(...xs), y0 = Math.min(...ys);
    for (let tries = 0; tries < 7; tries++) { // as fat as it takes for a face to fit on it
      const pad = 3 + Math.ceil(fat), room = (v) => Math.max(4, v - fat * 2), s = Math.min(room(W) / Math.max(bw, 0.1), room(H) / Math.max(bh, 0.1), Math.max(1, (least - fat * 2) / Math.max(bw, bh)));
      const P = pts.map((p) => [(p[0] - x0) * s + pad + 0.01, (p[1] - y0) * s + pad + 0.01]), w = Math.ceil(bw * s) + pad * 2 + 1, h = Math.ceil(bh * s) + pad * 2 + 1, n = w * h, near = new Float32Array(n).fill(1e3), open = new Float32Array(n);
      const thick = Math.max(0.9, fat), far = Math.ceil(thick) + 1, from = (u, v) => Math.max(0, Math.floor(Math.min(u, v)) - far), to = (u, v, end) => Math.min(end - 1, Math.ceil(Math.max(u, v)) + far); // nobody asks about anything further away than that
      const seg = (a, b, into) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1e-6, l0 = from(a[0], b[0]), r0 = to(a[0], b[0], w), low = to(a[1], b[1], h); for (let y = from(a[1], b[1]); y <= low; y++) for (let x = l0; x <= r0; x++) { const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / l)), d = Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y), i = y * w + x; if (d < into[i]) into[i] = d; } };
      for (let i = 1; i < P.length; i++) { seg(P[i - 1], P[i], near); if (i % 16 === 0) yield; } open.set(near); const ends = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]); seg(P[P.length - 1], P[0], near);
      const wall = new Uint8Array(n); for (let i = 0; i < n; i++) wall[i] = near[i] < 0.72 ? 1 : 0; const out = flood(n, w, h, wall); yield;
      const m = new Float32Array(n); for (let i = 0; i < n; i++) m[i] = !out[i] || near[i] <= thick ? 1 : 0;
      const smooth = soften(m, w, h, 0.8), k = new Uint8Array(n); yield; for (let i = 0; i < n; i++) k[i] = smooth[i] > 0.47 ? 1 : 0; const air = flood(n, w, h, k); for (let i = 0; i < n; i++) k[i] = air[i] ? 0 : 1; // no holes
      yield; const deep = depth(k, w, h); let R = 0; for (let i = 0; i < n; i++) if (deep[i] > R) R = deep[i];
      made = { w, h, k, deep, R, line: open, s, P, ends }; if (R >= Math.min(5.6, H * 0.23)) break; fat += Math.max(0.6, (Math.min(5.8, H * 0.25) - R) * 0.8);
    }
    yield; return shade(crop(made));
  }
  const body = (...a) => { const g = growing(...a); let r; do r = g.next(); while (!r.done); return r.value; };
  function depth(k, w, h) { // how far from the edge, by looking around
    const d = new Float32Array(w * h), far = 99; for (let i = 0; i < w * h; i++) d[i] = k[i] ? far : 0;
    const go = (x, y, dx, dy, c) => { const X = x + dx, Y = y + dy, v = X < 0 || Y < 0 || X >= w || Y >= h ? 0 : d[Y * w + X]; if (v + c < d[y * w + x]) d[y * w + x] = v + c; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (k[y * w + x]) { go(x, y, -1, 0, 1); go(x, y, 0, -1, 1); go(x, y, -1, -1, 1.414); go(x, y, 1, -1, 1.414); }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (k[y * w + x]) { go(x, y, 1, 0, 1); go(x, y, 0, 1, 1); go(x, y, 1, 1, 1.414); go(x, y, -1, 1, 1.414); }
    return d;
  }
  function crop(b) { // without the empty border
    let l = b.w, r = 0, t = b.h, m = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.k[y * b.w + x]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); m = Math.max(m, y); }
    const w = r - l + 1, h = m - t + 1, cut = (a, T) => { const o = new T(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = a[(y + t) * b.w + x + l]; return o; };
    return { ...b, w, h, k: cut(b.k, Uint8Array), deep: cut(b.deep, Float32Array), line: cut(b.line, Float32Array), P: b.P.map((p) => [p[0] - l, p[1] - t]) };
  }
  function shade(b) { // light from the top left; the line itself stays on it as a marking wherever it runs through the middle
    const { w, h, k, deep, R } = b, p = 6, W = w + p * 2, H = h + p * 2, big = new Float32Array(W * H); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) big[(y + p) * W + x + p] = k[y * w + x];
    const hill = soften(big, W, H, Math.min(4.5, Math.max(1.6, R * 0.42))), at = (x, y) => hill[(y + p) * W + x + p], tone = new Uint8Array(w * h); let area = 0, cx = 0, cy = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!k[i]) continue; area++; cx += x; cy += y; const gx = (at(x + 1, y) - at(x - 1, y)) * 4.2, gy = (at(x, y + 1) - at(x, y - 1)) * 4.2, l = Math.hypot(gx, gy, 1), v = (gx * 0.52 + gy * 0.72 + 0.62) / l - 0.10 * (y / h); tone[i] = v > 0.90 ? 4 : v > 0.66 ? 3 : v > 0.16 ? 2 : 1; }
    b.tone = tone; b.area = area; b.cx = cx / area; b.cy = cy / area; let spin = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (k[y * w + x]) spin += (x - b.cx) ** 2 + (y - b.cy) ** 2; b.spin = spin / area;
    b.face = face(b); b.mark = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (b.line[i] < 0.62 && deep[i] > 2.6 && Math.hypot(x - b.face.x, (y - b.face.y - 1) * 1.1) > b.face.size * 1.75) b.mark[i] = 1; } return b;
  }
  function face(b) { // where there is most room, better high up and to the right: that's where it is going
    const { w, h, deep, R } = b, need = Math.min(R, 7) * 0.86, full = Math.min(R, 12); let best = -1, x = w / 2, y = h / 2; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = deep[j * w + i]; if (d < need) continue; const v = Math.min(d, full) / full * 1.6 + 0.30 * i / w + 0.42 * (1 - j / h); if (v > best) { best = v; x = i; y = j; } }
    const D = deep[Math.round(y) * w + Math.round(x)]; return { x, y, size: D >= 8.6 ? 7 : D >= 5.2 ? 5 : D >= 3.8 ? 4 : 3 };
  }
  // legs stand where they are told to, from the lowest skin above them down to the ground
  const under = (b, x) => { for (let y = b.h - 1; y >= 0; y--) if (b.k[y * b.w + Math.min(b.w - 1, Math.max(0, Math.round(x)))]) return y; return b.h - 1; };
  const lowest = (b, from = 0, to = b.w) => { let y = -1, s = 0, n = 0; for (let x = Math.max(0, Math.ceil(from)); x < Math.min(b.w, to); x++) { const u = under(b, x); if (u > y) { y = u; s = 0; n = 0; } if (u === y) { s += x; n++; } } return n ? s / n : (from + to) / 2; };
  // everything but the outline and the face, as a map of colours: 1 to 4 skin, 5 marking, 6 leg, 7 and 8 boot
  function map(b, legs, long, pose) {
    pose ??= {};
    const m = 9, w = b.w + m * 2, h = b.h + long, o = new Uint8Array(w * h), put = (x, y, v) => { x = Math.round(x) + m; y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) o[y * w + x] = v; }, big = b.R > 7.5 || b.area > 700, half = big ? 2 : 1;
    legs.forEach(([share, out], i) => { const up = pose.up?.[i] ?? 0, go = (pose.go?.[i] ?? 0) + out, grow = pose.grow?.[i] ?? 1, x = Math.round(share * (b.w - 1)), top = under(b, x) - 1, foot = Math.round(top + (h - 1 - up - top) * grow); for (let y = top; y <= foot; y++) for (let d = -half; d <= half - (big ? 1 : 0); d++) put(x + d + Math.round(go * Math.max(0, (y - top) / Math.max(1, foot - top) * 1.6 - 0.6)), y, d === half - (big ? 1 : 0) ? 1 : 6);
      if (grow > 0.8) for (let y = 0; y < (big ? 3 : 2); y++) for (let d = -half; d <= half + (y ? 2 : 1); d++) put(x + d + go, foot - (big ? 2 : 1) + y, y === 0 && d < half ? 8 : 7); });
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x; if (b.k[i]) o[y * w + x + m] = pose.flat ? 2 : b.mark[i] && !pose.plain ? 5 : b.tone[i]; }
    return { w, h, o, m, b, legs, long, big };
  }
  const HUE = [null, SKIN[0], SKIN[1], SKIN[2], SKIN[3], SKIN[0], SKIN[1], CORAL, '#ffa184'].map((c) => c && [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  // f: the map. x, y: where its heart is, in pixels. a: how far it has turned. set(x, y, [r, g, b]) puts one pixel
  function stamp(set, f, x, y, a = 0, look = {}) {
    const { w, h, o, m, b } = f, cx = b.cx + m, cy = b.cy, c = Math.cos(a), s = Math.sin(a), still = Math.abs(a) < 0.02, R = still ? 0 : Math.ceil(Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy))) + 2;
    const X0 = still ? Math.round(x - cx) - 1 : Math.floor(x - R), Y0 = still ? Math.round(y - cy) - 1 : Math.floor(y - R), W = still ? w + 2 : R * 2 + 1, H = still ? h + 2 : R * 2 + 1, g = new Uint8Array(W * H);
    if (still) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[(j + 1) * W + i + 1] = o[j * w + i];
    else { // turned, a pixel belongs to it where a softened copy of the shape says so. Asking the nearest one leaves a ragged edge
      const p = 2, sw = w + p * 2, sh = h + p * 2, bin = new Float32Array(sw * sh); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (o[j * w + i]) bin[(j + p) * sw + i + p] = 1; const soft = soften(bin, sw, sh, 0.75), val = (u, v) => u < 0 || v < 0 || u >= w || v >= h ? 0 : o[v * w + u];
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const dx = X0 + i - x, dy = Y0 + j - y, u = dx * c + dy * s + cx, v = -dx * s + dy * c + cy, a = u + p, e = v + p, a0 = Math.floor(a), e0 = Math.floor(e); if (a0 < 0 || e0 < 0 || a0 >= sw - 1 || e0 >= sh - 1) continue;
        const k = e0 * sw + a0, q = a - a0, r = e - e0; if ((soft[k] * (1 - q) + soft[k + 1] * q) * (1 - r) + (soft[k + sw] * (1 - q) + soft[k + sw + 1] * q) * r < 0.5) continue;
        const U = Math.round(u), V = Math.round(v); let t = val(U, V); for (let n = 0; !t && n < 8; n++) t = val(U + [1, -1, 0, 0, 1, -1, 1, -1][n], V + [0, 0, 1, -1, 1, 1, -1, -1][n]); g[j * W + i] = t;
      }
    }
    const ink = [22, 16, 28]; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = g[j * W + i]; if (v) set(X0 + i, Y0 + j, look.skin ? look.skin(v, j / H) : HUE[v]); else if ((i && g[j * W + i - 1]) || (i < W - 1 && g[j * W + i + 1]) || (j && g[(j - 1) * W + i]) || (j < H - 1 && g[(j + 1) * W + i])) set(X0 + i, Y0 + j, ink); }
    if (look.eyes === 0) return; // no face yet
    const S = b.face.size, gap = [0, 0, 0, 4, 5, 6, 0, 9][S], at = (dx, dy) => still ? [Math.round(x - cx) + b.face.x + m + dx, Math.round(y - cy) + b.face.y + dy] : [Math.round(x + (b.face.x + m + dx - cx) * c - (b.face.y + dy - cy) * s), Math.round(y + (b.face.x + m + dx - cx) * s + (b.face.y + dy - cy) * c)];
    const white = [255, 253, 244], mood = look.mood ?? 'calm', r = S / 2, half = Math.floor(gap / 2), lx = look.x ?? 1, ly = look.y ?? 0;
    for (const e of [-half, gap - half]) { const [ex, ey] = at(e, 0), q = Math.floor(S / 2);
      if (look.shut || mood === 'sleep') { for (let d = -q; d <= S - 1 - q; d++) set(ex + d, ey + (Math.abs(d) === q && S > 3 ? 0 : 1), ink); continue; }
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const dx = i - (S - 1) / 2, dy = j - (S - 1) / 2; if (S > 3 && dx * dx + dy * dy > r * r + (S === 4 ? -0.3 : S === 5 ? -0.6 : 0.2)) continue; set(ex - q + i, ey - q + j, white); }
      if (mood === 'dizzy') { const d = S >= 7 ? 2 : 1, o = Math.floor((S - 1) / 2) - q; for (let i = -d; i <= d; i++) { set(ex + o + i, ey + o + i, ink); set(ex + o + i, ey + o - i, ink); } continue; }
      const P = S >= 7 ? 3 : S >= 4 ? 2 : 1, tall = S >= 7 ? 4 : S >= 5 ? 3 : 2, span = S - 2 - P; const px = Math.round((S - P) / 2 + lx * span / 2 - 0.01), py = Math.round((S - tall) / 2 + ly * Math.max(1, S - tall - 1) / 2 - 0.01); if (mood === 'scared') { const t = S >= 5 ? 2 : 1; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) set(ex - q + Math.floor((S - t) / 2) + i, ey - q + Math.floor((S - t) / 2) + j, ink); }
      else for (let j = 0; j < tall; j++) for (let i = 0; i < P; i++) set(ex - q + px + i, ey - q + py + j, S >= 5 && !i && !j ? white : ink); }
    const my = Math.ceil(S / 2) + (S >= 5 ? 2 : 1), put = (l, col) => { for (const [i, j] of l) { const [X, Y] = at(i, my + j); set(X, Y, col); } };
    put(mood === 'scared' || mood === 'dizzy' ? (S >= 5 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]]) : mood === 'happy' ? (S >= 7 ? [[-2, -1], [-2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 0], [3, -1]] : S >= 4 ? [[-1, 0], [0, 1], [1, 1], [2, 0]] : [[0, 0], [1, 0]]) : S >= 7 ? [[-1, 0], [0, 0], [1, 0], [2, 0]] : S >= 4 ? [[0, 0], [1, 0]] : [], ink); // it smiles once it is live
  }

  // ── the drop: a stiff body of real weight on the feet it was given. The Checker runs this, and nobody has told it how it ends ──
  function weigh(f) { // weight, balance point and the corners it can land on, all from its own pixels
    let n = 0, x = 0, y = 0; const { w, h, o } = f, pts = []; for (let j = 0; j < h; j++) { let l = -1, r = -1; for (let i = 0; i < w; i++) if (o[j * w + i]) { n++; x += i; y += j; if (l < 0) l = i; r = i; } if (l >= 0) pts.push([l - 0.5, j - 0.5], [r + 0.5, j - 0.5], [l - 0.5, j + 0.5], [r + 0.5, j + 0.5]); }
    x /= n; y /= n; let spin = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (o[j * w + i]) spin += (i - x) ** 2 + (j - y) ** 2;
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), half = (l) => { const o = []; for (const p of l) { while (o.length > 1 && turn(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
    return { x, y, m: n, I: spin, hull: [...half(pts), ...half([...pts].reverse())].map((p) => [p[0] - x, p[1] - y]) };
  }
  function* fall(f, lift, tilt, room) { // → where it is, sixty times a second, and whether it is standing at the end
    const g = weigh(f), im = 1 / g.m, iI = 1 / g.I, low = Math.max(...g.hull.map((p) => p[1])), path = []; let x = 0, y = -low - lift, a = tilt, vx = 0, vy = 0, w = tilt * 1.2, calm = 0, t = 0; const dt = 1 / 480;
    for (let i = 0; i < 480 * 3 && calm < 0.2; i++) {
      if (i % 120 === 119) yield;
      vy += 560 * dt; x += vx * dt; y += vy * dt; a += w * dt; w *= 1 - 0.5 * dt; const c = Math.cos(a), s = Math.sin(a); let deep = 0; const on = [];
      for (const [px, py] of g.hull) { const rx = px * c - py * s, ry = px * s + py * c; if (y + ry > -0.02) { on.push([rx, ry]); deep = Math.max(deep, y + ry); } }
      for (let k = 0; k < 8 && on.length; k++) for (const [rx, ry] of on) { const vn = vy + w * rx; if (vn <= 0) continue; const j = -(1 + (vn > 45 ? 0.2 : 0)) * vn / (im + rx * rx * iI); vy += j * im; w += rx * j * iI; const vt = vx - w * ry; let q = -vt / (im + ry * ry * iI); q = Math.max(0.8 * j, Math.min(-0.8 * j, q)); vx += q * im; w -= ry * q * iI; }
      if (deep > 0) y -= deep * 0.5; if (Math.abs(x) > room) { x = Math.sign(x) * room; vx *= -0.3; }
      calm = on.length && Math.abs(vx) + Math.abs(vy) < 5 && Math.abs(w) < 0.09 ? calm + dt : 0; if (i % 8 === 0) path.push([x, y, a]);
    }
    path.push([x, y, a]); return { path, stands: Math.abs(a) < 0.12, low, g };
  }

  // how many legs does it need? As many as it takes to stay up whichever way it swings when it is let go
  const swing = 0.14, NEEDS = [[[0.22, 0], [0.78, 0]], [[0.08, -3], [0.92, 3]], [[0.1, -1], [0.5, 0], [0.9, 1]], [[0.1, -1], [0.36, 0], [0.64, 0], [0.9, 1]], [[0.04, -6], [0.96, 6]], [[0.02, -7], [0.5, 0], [0.98, 7]]];
  function* both(b, legs, long, lift, room) { const f = map(b, legs, long), r = []; for (const t of [swing, -swing]) { r.push(yield* fall(f, lift, t, room)); yield; } return r; }
  function* tests(b, long, lift, room) { // every drop there will be
    let legs = [[lowest(b) / Math.max(1, b.w - 1), 0]], r = yield* both(b, legs, long, lift, room); const one = { legs, run: r.find((x) => !x.stands) ?? r[0] }; // one leg, under the lowest point. The tester tries both ways and takes the worse one
    for (const i of b.w > 35 ? [3, 2, 5] : b.w > 17 ? [0, 2, 1, 4, 5] : [1, 4, 5]) { legs = NEEDS[i]; r = yield* both(b, legs, long, lift, room); if (r[0].stands && r[1].stands) return { one, two: { legs, run: r[0] } }; }
    const [run] = r; return { one, two: { legs, run: { ...run, path: run.path.slice(0, 24).map((p, i, l) => [p[0], i === l.length - 1 ? -run.low : p[1], p[2] * (1 - i / (l.length - 1))]), stands: true } } };
  }
  return { tidy, body, growing, map, stamp, tests, HUE };
})();

PT.set('common-room', (() => {
  const PENCIL = ['...........k....', '..........kPk...', '.........kPPPk..', '........kggPPQk.', '.......kLLggQQQk', '......kLLCCggQk.', '.....kLLCCCDgk..', '....kLLCCCDDk...', '...kLLCCCDDk....', '..kWWCCCDDk.....', '..kWWWCDDk......', '..kWWSSDk.......', '..kWSSSk........', '..kkkkk.........', '.k..............'], NOZZLE = ['..kkkkkkkkk..', '.kLLCCCCCCDk.', 'kLCCCCCCCCDDk', 'kLCCCCCCCCDDk', '.kDDDDDDDDDk.', '..kkkkkkkkk..', '....kLCDk....', '.....kCk.....', '......k......']; // the tip of the one is 1 in and 14 down, of the other 6 in and 8 down
  const PAINT = { k: [22, 16, 28], C: [255, 107, 74], L: [255, 161, 132], D: [190, 66, 40], W: [255, 246, 223], S: [205, 186, 140], g: [172, 160, 138], P: [255, 196, 170], Q: [226, 140, 116] }, T = Math.PI * 2, BAND = 38; // how high the band is
  const path = (...p) => { const o = []; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } o.push(p[p.length - 1]); return o; };
  const ROUND = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); // examples, 44 wide and 32 high, for whoever doesn't draw or can't
  const EXAMPLES = [path([5, 32], [8, 20], [1, 2], [14, 9], [29, 9], [42, 0], [38, 18], [41, 32]), ROUND(70, (t) => [22 + (3 + 16 * t) * Math.cos(T * 2.6 * t), 17 + (3 + 14 * t) * Math.sin(T * 2.6 * t)]), ROUND(60, (t) => [1 + 42 * t, 16 + 12 * Math.sin(T * 2 * t)]), path([22, 0], [28, 11], [42, 11], [30, 19], [35, 32], [22, 24], [9, 32], [14, 19], [2, 11], [16, 11], [22, 0])];
  const COUNT = ['no legs', 'one leg', 'two legs', 'three legs', 'four legs'], OPEN = 'One AI builds a creature from it. A second one tests if it stands.', AWAY = ['It’s live. It walks on ahead.', 'It’s live. It’s on its way to the cat.'];
  const wait = function* (s) { while (s > 0) s -= yield; }, over = function* (s, fn) { let t = 0; while (t < s) { t += yield; fn(Math.min(1, t / s)); } }, soft = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
  const some = (g) => { const t = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - t < 4); return r; }; // as much of a long sum as fits between two pictures
  const found = ({ stands, path: p }) => { const a = p[p.length - 1][2], way = a < 0 ? 'left' : 'right', far = Math.abs(a); return stands ? 'it stands' : far > 2.4 ? 'it lands on its head' : far > 0.5 ? `it falls to the ${way}` : `it tips to the ${way}`; }; // what the drop really did

  return {
    kit: { PENCIL, PAINT, LINE: EXAMPLES[0] }, // for still.mjs, which draws the pictures that don't move
    mount(el, pt) {
      const $ = (s) => pt.$(s, el); Object.assign(this, { pt, pic: $('.pic'), pad: $('.pad'), ink: $('.ask'), rule: $('.end'), hit: $('.hit'), rail: $('.rail'), desk: $('.desk'), words: $('.say'), told: $('.told'), keys: $('.desk .keys'), yes: $('.yes'), again: $('.again'), air: $('.air'), band: $('.band'), tags: [$('.builder'), $('.checker')], sheets: [$('.sheet'), document.querySelector('#guide')], turn: 0 });
      for (const [k, v] of [['role', 'button'], ['tabindex', 0], ['aria-label', 'Drawing pad. Draw one line with a finger or the mouse, or press Enter for one that is already drawn.']]) this.pad.setAttribute(k, v); // without this script it is only a picture
      this.cx = this.air.getContext('2d'); this.reset();
      const at = (e) => { const r = this.pic.getBoundingClientRect(), d = pt.dot, b = this.box; return [Math.min(b.x + b.w - 3, Math.max(b.x + 2, (e.clientX - r.left) / d)), Math.min(b.y + b.h - 3, Math.max(b.y + 2, (e.clientY - r.top) / d))]; };
      const begin = (p) => { this.reset(); this.mine = true; this.pic.classList.add('on-air'); this.mode = 'drawing'; this.line = [p]; this.tell('One line. Let go when it’s done.'); pt.sfx('tick'); this.paint(); };
      this.pad.addEventListener('pointerdown', (e) => { if (e.button || !this.here || this.held !== undefined) return; e.preventDefault(); this.pad.focus({ preventScroll: true }); this.pad.classList.add('by-hand'); this.size(); const p = at(e); this.from = [e.clientX, e.clientY, e.timeStamp]; if (this.mode === 'stands' && !pt.calm()) this.poke = p; else begin(p); this.held = e.pointerId; try { this.pad.setPointerCapture(e.pointerId); } catch { /* already lifted */ } });
      this.pad.addEventListener('pointermove', (e) => { if (e.pointerId !== this.held) return; const all = e.getCoalescedEvents?.(); for (const m of all?.length ? all : [e]) { const p = at(m); if (this.poke) { if (Math.hypot(p[0] - this.poke[0], p[1] - this.poke[1]) < 4) continue; const from = this.poke, id = this.held; begin(from); this.held = id; } const q = this.line[this.line.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.7 && this.line.length < 900) this.line.push(p); } this.paint(); });
      const up = (e) => { if (e.pointerId !== this.held) return; this.held = undefined; const [x, y, t] = this.from, dx = e.clientX - x, dy = e.clientY - y; if (this.poke) { this.poke = null; this.hop = 0; pt.sfx('boing'); return; } // a tap on the finished one
        if (e.type === 'pointercancel') { this.reset(); return this.ask(); } if (e.pointerType === 'touch' && e.timeStamp - t < 380 && Math.abs(dy) > 45 && Math.abs(dy) > 2.2 * Math.abs(dx)) { this.reset(); this.ask(); return pt.flip(dy < 0 ? 1 : -1); } this.go(); }; // quick and straight up or down is a swipe, not a drawing
      this.pad.addEventListener('pointerup', up); this.pad.addEventListener('pointercancel', up);
      this.pad.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); this.pad.classList.remove('by-hand'); this.size(); this.reset(); this.mine = true; this.line = this.example(this.turn++); this.go(); });
      this.yes.addEventListener('click', (e) => { this.keyed = !e.detail; if (this.mode === 'live') return this.friend ? PT.tune('sign-off') : pt.flip(1); if (this.mode === 'stands') this.release(); });
      this.again.addEventListener('click', () => { const it = this.mode === 'stands' && this.mine ? this.it : null; this.reset(); this.ask(it, true, true); this.pad.focus({ preventScroll: true }); });
      new ResizeObserver(() => this.size(true)).observe(this.pic); this.size();
    },

    // where everything is, in pixels of the art, from the top left of the picture
    size(moved) {
      const { dot: d, wide } = this.pt, p = this.pic, H = Math.round(p.clientHeight / d), W = Math.ceil(p.clientWidth / d - 0.01); if (!H) return; if (moved && W === this.W && H === this.H && d === this.d) return;
      const o = p.getBoundingClientRect(), r = (e) => { const q = e.getBoundingClientRect(); return { x: Math.round((q.left - o.left) / d), y: Math.round((q.top - o.top) / d), w: Math.round(q.width / d), h: Math.round(q.height / d) }; }, rail = r(this.rail), under = H - rail.y - rail.h; for (const t of this.tags) t.style.left = '';
      p.style.setProperty('--pad', wide ? Math.min(136, under - 23) : Math.min(Math.floor(H * 0.45), under - r(this.desk).h - 13)); // the Demo tab stands clear of the sign above it
      this.d = d; this.W = W; this.H = H; this.box = r(this.pad); this.floor = this.box.y + this.box.h - 6; p.classList.toggle('low', this.box.h < 76); p.classList.toggle('roomy', !wide && this.box.y - rail.y >= 29); this.air.width = W; this.air.height = H; this.air.style.width = `${W * d}px`; this.air.style.height = `${H * d}px`; this.img = this.cx.createImageData(W, H); this.px = new Uint32Array(this.img.data.buffer);
      const b = this.box, [B, C] = this.tags.map(r); this.top = B.y + B.h; this.wagon = [B.w, C.w]; this.home = [[B.x + (B.w >> 1), this.top + 2], [C.x + (C.w >> 1), this.top + (wide || p.classList.contains('roomy') ? 3 : 0)]]; this.title = wide ? 58 : 44; this.park();
      const high = Math.max(14, Math.min(24, wide ? 24 : b.h - 30)); if (this.small?.for !== high) this.small = Object.assign(CRITTER.body(EXAMPLES[0], 34, high, 24), { for: high }); // on a low card it stays under the headline
      if (moved && this.raw && /build|stands/.test(this.mode)) { const done = this.mode === 'stands', l = this.raw.map((q) => [q[0] + b.x, q[1] + b.y]); this.reset(); this.line = l; if (done) this.finish(); else this.go(); } else if (moved && /ask|drawing/.test(this.mode)) { this.reset(); this.ask(); } else if (moved && this.mode === 'live') { this.trace = this.fit(this.raw); this.after(); } else this.paint(); // turned: the same line again
    },
    fit(l) { // an old line on a card of another size: in the middle, and smaller if it has to be
      const b = this.box, xs = l.map((p) => p[0]), ys = l.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, k = Math.min(1, (b.w - 12) / w, (b.h - 18) / h); return l.map((p) => [b.x + (b.w - w * k) / 2 + (p[0] - x) * k, b.y + Math.min(y, b.h - 12 - h * k) + (p[1] - y) * k]);
    },
    park() { this.crew = this.home?.map(([x, y]) => ({ x, y, open: 5, back: null })); },
    send(n, to = this.home[n]) { const c = this.crew[n]; c.back = { x: c.x, y: c.y, t: 0, to }; }, // home, or out of the picture, on its own, while the next one is already coming
    reset() {
      if (this.it && !this.it.hide && this.pass == null && !this.quick && this.mode !== 'live') this.gone = { it: this.it, t: 0 }; // whoever stood on the card ducks away
      Object.assign(this, { story: null, mode: '', line: null, shut: null, pass: null, poke: null, hop: undefined, lull: 0, it: null, pen: null, off: null, hint: null, trace: null, left: false, dust: [], held: undefined, mine: false }); this.park(); this.at(''); this.band.dataset.n = 0; this.pic.classList.remove('asks', 'ends', 'hits', 'slam', 'hush', 'small', 'to-left', 'jolt'); this.head(); this.yes.hidden = this.again.hidden = true; this.words.classList.remove('sr'); this.keys.hidden = true; this.report('');
    },
    at(who) { if (who) this.pic.dataset.at = who; else delete this.pic.dataset.at; }, // whose turn it is: the other one's sign goes dark
    write(el, s) { el.replaceChildren(...(s.match(/[^.]+[.”]*/g) ?? []).flatMap((t) => [Object.assign(document.createElement('span'), { textContent: t.trim() }), ' '])); }, // a sentence stays in one piece if it can
    report(s) { if (this.told.textContent !== s) this.told.textContent = s; }, // what a screen reader hears: how it ended, in one go, not the seven steps on the way
    tell(s) { this.write(this.words, s); this.words.classList.remove('sr'); this.keys.hidden = true; },
    keep(yes, said, ...card) { // the keys come out. On a phone they take the place of the words. card: what may stand above its head, the first that fits there
      this.write(this.words, said); this.words.classList.toggle('sr', !this.pt.wide); this.keys.hidden = this.yes.hidden = this.again.hidden = false; this.yes.textContent = yes; this.again.textContent = this.mine || this.mode === 'live' ? 'Again' : 'Draw yours'; this.pt.seat(this.keys);
      const it = this.it, room = it ? it.y - it.B.cy - this.box.y - 6 : 0; this.pic.classList.remove('ends'); for (const s of card) { this.rule.textContent = s; if (this.rule.offsetHeight / this.d <= room) return this.pic.classList.add('ends'); }
    },
    example(n, top = 9) { const l = EXAMPLES[n % EXAMPLES.length], b = this.box, room = b.h - 10 - top, k = Math.min(1.5, room / 32), x = b.x + Math.round((b.w - 44 * k) / 2), y = b.y + top + Math.round((room - 32 * k) / 2); return l.map((p) => [x + p[0] * k, y + p[1] * k]); }, // top: how much of the card the headline needs
    someone() { const B = this.small, b = this.box; return { B, long: 5, legs: [[0.1, -1], [0.36, 0], [0.64, 0], [0.9, 1]], x: b.x + b.w - 9 - B.w + Math.round(B.cx), y: this.floor - 5 - B.h + B.cy, a: 0, look: { mood: 'calm', x: -1, y: 0 }, blink: 2 }; }, // what a line can become: it stands at the foot of the empty card, and looks on

    head() { // what it asks for, and the same in the four steps, which are all that stands there when nothing may move
      const f = this.friend, li = this.pic.querySelectorAll('.how li'), br = () => document.createElement('br'); this.ink.replaceChildren(...(f ? ['Draw the cat', br(), 'a friend'] : ['Draw one line'])); li[0].textContent = f ? '1 Draw a friend.' : '1 Draw a line.'; li[3].textContent = f ? '4 You send it.' : '4 You approve.';
    },
    ask(it, only = this.friend, rise) { // nobody has drawn yet. it: the one that was just finished, and stays until the pencil moves. only: no example, the visitor is about to draw. rise: somebody else has to duck away first
      if (!rise) this.gone = null; this.head(); if (this.pt.calm()) { this.gone = null; this.pic.classList.remove('on-air'); this.tell(OPEN); return this.paint(); }
      this.pic.classList.add('on-air', 'asks'); this.mode = 'ask'; this.tell(OPEN); this.it = it ?? (this.friend ? null : { ...this.someone(), up: this.gone ? 0 : 1 }); if (this.it) this.it.blink = 2; if (!it) this.story = this.asking(only);
    },
    *asking(only) { // nobody waits here: a pencil comes in at once and draws the first line, and whoever stands there makes room. A visitor's own finger takes over at any moment
      const b = this.box, l = only ? [] : this.example(this.turn++, 21), from = [this.W + 4, b.y + 16], fly = function* (s, [x, y]) { yield* over(s, (k) => { const q = 1 - (1 - k) ** 3; this.pen = [mix(from[0], x, q), mix(from[1], y, q) - 9 * Math.sin(Math.PI * q)]; }); }.bind(this);
      if (only) { const [x, y, up] = this.friend ? [0.45, b.y + b.h - 15, 5] : [0.09, b.y + Math.round(b.h * 0.66), 7], wave = ROUND(60, (t) => [b.x + b.w * (x + 0.42 * t), y - up * Math.sin(T * 1.5 * t)]); yield* wait(0.15); yield* fly(0.6, wave[0]); yield* wait(0.2); yield* over(0.9, (k) => { this.hint = wave.slice(0, Math.max(1, Math.round(soft(k) * 60))); this.pen = this.hint[this.hint.length - 1]; }); return; } // whoever has come to draw is only shown where
      yield* wait(0.12); yield* fly(0.62, l[0]); this.gone = { it: this.it, t: 0 }; this.it = null; yield* wait(0.3);
      this.mode = 'drawing'; yield* over(1.1, (k) => { this.line = l.slice(0, Math.max(1, Math.round(k * l.length))); this.pen = this.line[this.line.length - 1]; }); this.off = { x: this.pen[0], y: this.pen[1], t: 0 }; this.pen = null; this.pic.classList.remove('asks'); yield* this.work();
    },
    go() { // a line has been drawn
      this.pic.classList.add('on-air'); this.pic.classList.remove('asks'); if (!this.line?.length) return this.ask(); if (this.pt.calm()) this.finish(); else this.story = this.work();
    },
    finish() { // the whole story at once, without a sound
      this.pic.classList.add('on-air'); this.pic.classList.remove('asks'); this.quick = true; this.story = this.work(); let n = 0; while (this.mode !== 'stands' && n++ < 4000) this.story.next(9); this.quick = false; this.gone = this.off = null; this.dust = []; this.park(); this.paint();
    },
    hear(kind) { if (!this.quick) this.pt.sfx(kind); },

    // from the line to your yes: under six seconds, whatever was drawn
    *work() {
      this.raw = this.line.map((p) => [p[0] - this.box.x, p[1] - this.box.y]); this.trace = this.line; this.mode = 'build'; this.at('builder'); this.tell('One AI builds it.');
      const b = this.box, long = Math.max(5, Math.min(9, Math.round(b.h * 0.1))), build = CRITTER.growing(this.line, Math.min(72, Math.round(b.w * 0.58)), Math.min(46, Math.round((b.h - 6) * 0.46)), 25); let r = some(build); while (!r.done) { yield; r = some(build); }
      const B = r.value, lift = Math.max(12, Math.min(34, this.floor - B.h - long - b.y - 7)), X = b.x + Math.round(b.w / 2), stand = this.floor - long - B.h + B.cy, it = this.it = { B, long, legs: [], x: X, y: stand, a: 0, look: { eyes: 0 }, hide: true };
      const drops = CRITTER.tests(B, long, lift, b.w / 2 - 22); let known; const reckon = () => { if (!known && (r = some(drops)).done) known = r.value; }; // while the hands are busy
      const [maker] = this.crew, L = Math.round(X - B.cx), roof = (x) => { const c = Math.max(0, Math.min(B.w - 1, Math.round(x - L))); let y = 0; while (y < B.h && !B.k[y * B.w + c]) y++; return Math.round(it.y - B.cy) + y; }; maker.back = null;
      // 1. the Builder, alone: the Checker rolls out of the picture and comes back when there is something to check. The line slides to the middle and is closed, and one pass from left to right makes a body of it
      const raw = CRITTER.tidy(this.line), goal = B.P.map((p) => [p[0] + X - B.cx, p[1] + it.y - B.cy]), n = goal.length; this.send(1, [this.W + 24, this.home[1][1]]); const start = goal.map((_, i) => raw[Math.min(raw.length - 1, Math.round(i / Math.max(1, n - 1) * (raw.length - 1)))]), s = [maker.x, maker.y];
      yield* over(0.25, (k) => { reckon(); const q = Math.round(soft(k) * 5) / 5; this.line = start.map((p, i) => [mix(p[0], goal[i][0], q), mix(p[1], goal[i][1], q)]); maker.x = mix(s[0], L - 3, soft(k)); maker.y = mix(s[1], roof(L) - 3, soft(k)); });
      const last = this.line[n - 1], first = this.line[0]; yield* over(0.12, (k) => { reckon(); this.shut = [last, [mix(last[0], first[0], k), mix(last[1], first[1], k)]]; }); this.pass = L - 3; it.hide = false; let heard = 0;
      yield* over(0.5, (k) => { reckon(); this.pass = maker.x = L - 3 + (B.w + 6) * k; maker.y = roof(this.pass) - 3; if (k * 6 >= heard) { heard++; this.hear('tick'); } if (!this.quick) for (let i = 0; i < 2; i++) this.dust.push({ x: this.pass + 1, y: mix(roof(this.pass), it.y - B.cy + B.h, Math.random()), u: 30 + Math.random() * 60, v: -20 - Math.random() * 40, t: 0.12 + Math.random() * 0.14, c: i ? PAINT.C : PAINT.L }); }); Object.assign(this, { pass: null, line: null, shut: null });
      it.look = { mood: 'calm', x: 1, y: 0 }; this.hear('pop'); while (!known) { reckon(); if (!this.quick) yield; } const { one, two } = known; yield* this.grow(one.legs); this.tell('“Done,” it says. That doesn’t count.'); this.send(0); yield* wait(0.3);
      // 2. the Checker, who is somebody else: up, and let go. What it finds is what happens
      this.at('checker'); yield* this.drop(one.run, lift, 1, 'Another AI drops it.'); if (!one.run.stands) {
        this.place(one.run); this.pic.classList.add('hits', 'slam'); this.hear('buzz'); this.tell(`One leg: ${found(one.run)}.`); yield* wait(0.08); this.pic.classList.remove('slam'); yield* this.jolt(); yield* wait(0.7);
        this.at('builder'); const p = [it.x, it.y, it.a], m = [maker.x, maker.y]; maker.back = null; it.look = { mood: 'calm', x: 0, y: -1 };
        yield* over(0.3, (k) => { const q = soft(k); it.x = mix(p[0], X, q); it.y = mix(p[1], stand, q) - 7 * Math.sin(Math.PI * q); it.a = p[2] * (1 - q); maker.x = mix(m[0], X, q); maker.y = mix(m[1], roof(X) - 3, q); }); it.a = 0; it.x = X; it.y = stand; this.pic.classList.remove('hits'); it.look = { mood: 'calm', x: 0, y: 1 }; this.tell(`Back to the builder: ${COUNT[two.legs.length]}.`); yield* this.grow(two.legs); this.send(0); it.look = { mood: 'calm', x: 0, y: -1 };
        this.at('checker'); yield* this.drop(two.run, lift, 0.5); }
      // 3. it stands, and waits for a person
      it.a = 0; it.y = it.rest = stand; it.look = { mood: 'calm', x: 1, y: 0 }; it.blink = 1.5; this.hear('ding'); this.mode = 'stands'; this.at('you');
      this.tale = one.run.stands ? 'It stands on one leg.' : `One leg: ${found(one.run)}. ${COUNT[two.legs.length].replace(/^./, (c) => c.toUpperCase())}: it stands.`; this.offer(); while (true) yield;
    },
    offer() { // whoever was sent here to draw the cat a friend has it already, now that the Checker lets it stand. For everybody else nothing is live without the key
      const { wide } = this.pt, cat = this.friend && this.mine, end = cat ? 'Send it to the cat.' : 'Only you can make it live.', all = `${this.tale} ${end}`; if (cat) this.adopt(); this.report(all);
      this.keep(cat ? 'Send it' : 'Make it live', this.quick && !wide ? all : `It stands. ${end}`, ...(this.quick ? [wide ? this.tale : all] : []), ...(wide ? [] : [end]));
    },
    adopt() { CRITTER.home({ p: CRITTER.pack(this.it.B), l: this.it.legs }); },
    *grow(legs) { const it = this.it; it.legs = legs; for (const g of [0.35, 0.7, 1]) { it.pose = { grow: legs.map(() => g) }; this.hear('tick'); yield* wait(0.05); } it.pose = null; },
    place({ g, path }) { // the stamp: big on the right, big on the left, small on the right, small on the left. The first that leaves the creature alone
      const it = this.it, f = CRITTER.map(it.B, it.legs, it.long), [,, a] = path[path.length - 1], s = Math.sin(a), k = Math.cos(a), ox = it.x - (it.B.cx + f.m - g.x) * k + (it.B.cy - g.y) * s, oy = it.y - (it.B.cx + f.m - g.x) * s - (it.B.cy - g.y) * k, P = g.hull.map(([x, y]) => [ox + x * k - y * s, oy + x * s + y * k]), o = this.pic.getBoundingClientRect(), d = this.d;
      for (const n of [0, 1, 2, 3]) { this.pic.classList.toggle('to-left', n % 2 === 1); this.pic.classList.toggle('small', n > 1); const r = this.hit.getBoundingClientRect(), l = (r.left - o.left) / d - 2, m = (r.right - o.left) / d + 2, b = (r.bottom - o.top) / d + 1; let free = true; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; for (let t = 0; t <= 1; t += 0.1) { const x = mix(p[0], q[0], t), y = mix(p[1], q[1], t); if (y < b && x > l && x < m) free = false; } }); if (free) return; }
    },
    *drop(run, lift, slow, said) { // the claw comes, takes it by the top, lifts, swings a little, lets go
      const it = this.it, c = this.crew[1], g = run.g, f = CRITTER.map(it.B, it.legs, it.long), off = [it.B.cx + f.m - g.x, it.B.cy - g.y], base = [it.x - off[0], it.y - off[1]], pose = (x, y, a) => { const s = Math.sin(a), k = Math.cos(a); it.x = base[0] + x + off[0] * k - off[1] * s; it.y = this.floor - 0.5 + y + off[0] * s + off[1] * k; it.a = a; };
      const hold = Math.round(base[0]), col = Math.max(0, Math.min(it.B.w - 1, Math.round(g.x - f.m))); let roof = 0; while (roof < it.B.h && !it.B.k[roof * it.B.w + col]) roof++; const crown = Math.round(it.y - it.B.cy) + roof, a0 = run.path[0][2] - Math.sign(run.path[0][2]) * 0.002; it.look = { mood: 'calm', x: 0, y: -1 }; c.back = null;
      const from = [c.x, c.y]; yield* over(0.3 * slow, (k) => { c.x = mix(from[0], hold, soft(k)); c.y = mix(from[1], this.top + 5, soft(k)); }); this.hear('tick'); const y0 = c.y; yield* over(0.2 * slow, (k) => { c.y = mix(y0, crown + 2, soft(k)); }); for (const o of [4, 2]) { c.open = o; yield* wait(0.05 * slow); } this.hear('tick'); it.look = { mood: 'scared' }; if (said) this.tell(said);
      yield* over(0.24 * slow, (k) => { const u = soft(k) * lift; c.y = crown + 2 - u; pose(0, -run.low - u, a0 * k); }); yield* over(0.2 * slow, (k) => { pose(0, -run.low - lift, a0 * (1 + 0.9 * Math.sin(k * 6.28) * (1 - k))); }); c.open = 6; const up = c.y; this.hear('pop');
      const P = run.path, end = run.stands ? Math.max(1, P.length - 10) : P.length - 1, pace = Math.max(1, end / 60 / (run.stands ? 0.45 : 0.8)); let t = 0, hit = false; // a slow fall is played a little faster, so that nobody waits
      while (t < end) { t = Math.min(end, t + (yield) * 60 * pace); const [x, y, a] = P[Math.floor(t)]; pose(x, y, a); c.y = Math.max(this.top + 3, up - t * 1.2); c.open = 5; if (!hit && y > -run.low - 0.6) { hit = true; this.hear('thud'); this.puff(base[0]); } if (Math.abs(a) > 0.5) it.look = { mood: 'dizzy' }; }
      if (!run.stands) it.look = { mood: 'dizzy' }; this.send(1);
    },
    *jolt() { this.pic.classList.add('jolt'); yield* wait(0.05); this.pic.classList.remove('jolt'); },
    puff(x, y = this.floor - 1) { for (let i = 0; i < 6; i++) this.dust.push({ x: x + (i - 2.5) * 5, y, u: (i - 2.5) * 9, v: -16 - (i % 3) * 9, t: 0.42 }); },

    release() { // the only key that puts anything live
      this.adopt(); this.mode = 'live'; this.pic.classList.remove('ends'); if (this.pt.calm()) return this.after(); this.story = this.leaving();
    },
    across(top) { // where the band goes: clear of its head and of the hop it makes, and over the Demo tab and the two signs or past them, never through the middle of one
      const low = top - BAND - 7; if (this.pt.wide && low > this.title) return Math.max(Math.min(low, this.box.y + 4), Math.round((this.title + low) / 2)); // beside the card there is room: halfway between the title and its head
      let y = Math.min(low, this.box.y + 4); if (y < this.box.y) y = Math.min(y, this.box.y - 10); if (y <= this.top) y = Math.min(y, this.top - 11); return Math.max(this.title, y);
    },
    *leaving() { // LIVE across everything, one letter after the other. Then it jumps off the card and walks out, towards the next channel
      const it = this.it, stand = it.y - this.floor, top = Math.round(it.y - it.B.cy); this.hop = undefined; this.keys.hidden = true; this.words.classList.add('sr'); this.write(this.words, AWAY[+!!this.friend]); this.report(AWAY[+!!this.friend]); this.pic.classList.add('hush'); this.band.style.top = `${this.across(top) * this.d}px`; it.look = { mood: 'calm', x: 0, y: -1 };
      for (let n = 1; n <= 4; n++) { this.band.dataset.n = n; this.hear(n < 4 ? 'tick' : 'claps'); yield* wait(0.09); } it.look = { mood: 'happy', x: 0, y: -1 }; const y = it.y; yield* over(0.34, (k) => { it.y = y - 6 * Math.sin(Math.PI * k); }); it.y = y; yield* wait(0.32); this.band.dataset.n = 0; if (this.pt.wide) { this.tell(AWAY[+!!this.friend]); this.pic.classList.remove('hush'); }
      it.look = { mood: 'happy', x: 1, y: 1 }; it.pose = { crouch: 2 }; yield* wait(0.12); it.pose = null; this.left = true; const x = it.x, to = this.H + stand, far = Math.min(30, this.W / 2 - 24); this.hear('pop'); yield* over(0.5, (k) => { it.x = x + far * k; it.y = mix(y, to, k * k) - 44 * k * (1 - k); }); it.y = to; this.hear('thud'); this.puff(it.x, this.H - 2); it.pose = { crouch: 2 }; yield* wait(0.1);
      let t = 0; while (it.x < this.W + 40) { t += yield; const s = Math.floor(t * 12); it.pose = CRITTER.step(it.legs.length, s); it.x = x + far + s * 5; it.y = to - (it.pose.bob ?? 0); } this.after(); if (this.keyed) this.yes.focus({ preventScroll: true });
    },
    after() { // it has gone ahead. The line it was stays on the card, in grey
      this.at(''); if (this.pt.calm()) { const all = this.friend ? 'It’s live. It waits with the cat.' : 'It’s live. It waits on the last channel.'; this.it.look = { mood: 'happy', x: 1, y: 0 }; this.story = null; this.report(all); this.keep(this.friend ? 'To the cat' : 'Next channel', all, ...(this.pt.wide ? [] : [all, 'It’s live.'])); return this.paint(); } // where nothing moves it stays where it is
      Object.assign(this, { it: null, story: null, left: true }); this.band.dataset.n = 0; this.pic.classList.remove('hush'); this.pic.classList.add('asks'); this.ink.textContent = 'Draw another'; this.report(AWAY[+!!this.friend]); this.keep('Follow it', AWAY[+!!this.friend]); this.paint();
    },

    greet() { // Good night sends people here with a wish: its cat is alone. src/ch/sign-off/set.js leaves the note, and it is read once
      let note = null; try { note = sessionStorage.getItem('pt.friend'); if (note) sessionStorage.removeItem('pt.friend'); } catch { /* then it is a visit like any other */ } if (!note) return; this.friend = true; if (this.mode === 'stands' && this.mine) this.offer(); else if (this.mode) this.reset(); else this.head();
    },
    show(el, pt) { this.greet(); if (!this.mode && !pt.calm()) { this.size(); this.it = this.friend ? null : this.someone(); this.pic.classList.add('on-air', 'asks'); this.paint(); } }, // it comes into view as it will stay, not the still picture first
    land(el, pt) { this.here = true; this.size(); this.greet(); if (/stands|live/.test(this.mode)) return; this.reset(); this.ask(); },
    leave() { this.here = false; if (this.mode === 'live' && this.story) return this.after(); if (/stands|live/.test(this.mode)) return; this.friend = false; this.reset(); this.gone = null; this.paint(); },
    frame(el, pt, { dt }) {
      if (this.sheets.some((s) => s?.open)) return; if (this.d !== pt.dot) this.size(true); const now = this.story; if (now?.next(dt).done && this.story === now) this.story = null; const it = this.it; let busy = false;
      this.crew.forEach((c, n) => { const a = c.back; if (!a) return; busy = true; a.t += dt; const k = soft(Math.min(1, a.t / 0.42)); c.x = mix(a.x, a.to[0], k); c.y = mix(a.y, a.to[1], Math.min(1, k * 1.8)); c.open = 5; if (k >= 1) c.back = null; });
      for (const d of this.dust) { d.t -= dt; d.x += d.u * dt; d.y += d.v * dt; d.v += 90 * dt; } this.dust = this.dust.filter((d) => d.t > 0); if (this.gone && (this.gone.t += dt) > 0.2) this.gone = null; if (this.off && (this.off.t += dt) > 0.3) this.off = null; if (it?.up < 1 && !this.gone) it.up = Math.min(1, it.up + dt / 0.16);
      const idle = !busy && !this.gone && !this.off && !(it?.up < 1) && ((this.mode === 'stands' && this.hop === undefined) || (this.mode === 'live' && !it) || (this.mode === 'ask' && (!this.pen || !this.story))); if (idle && (this.lull += dt) < 0.1) return; const past = idle ? this.lull : dt; this.lull = 0;
      if (it && /stands|ask/.test(this.mode)) {
        if (this.hop !== undefined) { const k = (this.hop += dt) / 0.42; it.y = it.rest - (k < 1 ? Math.max(5, Math.min(16, it.rest - it.B.cy - this.box.y - 24)) * Math.sin(Math.PI * k) : 0); it.pose = k >= 1 && k < 1.3 ? { crouch: 2 } : null; if (k >= 1.3) this.hop = undefined; }
        it.blink -= past; it.look.shut = it.blink < 0; if (it.blink < -0.13) it.blink = 2 + Math.random() * 3; const r = this.pic.getBoundingClientRect(), to = pt.point.h > 0.1 ? [(pt.point.x * pt.width - r.left) / pt.dot, (pt.point.y * pt.height - r.top) / pt.dot] : this.pen; it.look.x = this.mode === 'ask' && it.B === this.small ? -1 : 1; it.look.y = 0; if (to) { const dx = to[0] - it.x, dy = to[1] - it.y; it.look.x = Math.abs(dx) < 10 ? 0 : Math.sign(dx); it.look.y = Math.abs(dy) < 10 ? 0 : Math.sign(dy); }
      }
      this.paint();
    },

    paint() {
      const { px, W, H } = this; if (!px) return; px.fill(0); const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = 0xff000000 | c[2] << 16 | c[1] << 8 | c[0]; }, art = (rows, x, y) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') set(Math.round(x) + i, Math.round(y) + j, PAINT[r[i]]); });
      const draw = (l, c, from = -1e9) => { for (let i = 0; i < l.length; i++) { const a = l[Math.max(0, i - 1)], b = l[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.5)); for (let k = 0; k <= n; k++) { const x = Math.round(mix(a[0], b[0], k / n)), y = Math.round(mix(a[1], b[1], k / n)); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (x + u > from) set(x + u, y + v, c); } } };
      const being = (it, put) => { const down = it.pose?.crouch ?? 0; CRITTER.stamp(put, CRITTER.map(it.B, it.legs, it.legs.length ? it.long - down : 1, it.pose ?? {}), it.x, it.y + down, it.a, it.look); }; const { it, pass, floor } = this;
      if (this.pic.classList.contains('on-air')) {
        if (this.left && this.trace) draw(this.trace, PAINT.g); if (this.hint) draw(this.hint, PAINT.S); if (this.line) draw(this.line, PAINT.k, pass ?? undefined); if (this.shut) draw(this.shut, PAINT.C, pass ?? undefined);
        if (this.gone) { const g = this.gone, down = Math.round(g.t / 0.2 * (g.it.B.h + g.it.long + 4)); being({ ...g.it, y: g.it.y + down }, (x, y, c) => { if (y <= floor) set(x, y, c); }); } // behind the plate
        if (it?.up < 1) being({ ...it, y: it.y + Math.round((1 - it.up) * (it.B.h + it.long + 4)) }, (x, y, c) => { if (y <= floor) set(x, y, c); });
        else if (it && !it.hide) being(it, pass == null ? set : (x, y, c) => { if (x <= pass) set(x, y, x > pass - 2 ? PAINT.C : c); });
        for (const d of this.dust) for (const [u, v] of d.c ? [[0, 0]] : [[0, 0], [1, 0], [0, 1], [1, 1]]) set(Math.round(d.x) + u, Math.round(d.y) + v, d.c ?? PAINT.S);
      }
      if (this.crew) { // two wagons on one rail: the one at work pushes the other one along
        const [m, c] = this.crew, close = Math.max(0, (this.wagon[0] + this.wagon[1] >> 1) + 2 - (c.x - m.x)), at = [m.x - (this.pic.dataset.at === 'checker' ? close : 0), c.x + (this.pic.dataset.at === 'checker' ? 0 : close)].map(Math.round);
        this.tools(set, art, at); at.forEach((v, n) => { const x = v - (this.wagon[n] >> 1), c = this.crew[n]; if (x !== c.at) { c.at = x; this.tags[n].style.left = `${x * this.d}px`; } }); }
      if (this.pen) art(PENCIL, this.pen[0] - 1, this.pen[1] - 14); if (this.off) { const { x, y, t } = this.off, k = (t / 0.3) ** 2; art(PENCIL, x - 1 + 60 * k, y - 14 - 120 * k); } this.cx.putImageData(this.img, 0, 0);
    },
    tools(set, art, [mx, x]) { // what hangs from the two wagons: a nozzle and a claw. Pulled up, only their tips look out from behind the sign
      const box = (a, b, w, h, p) => { for (let j = Math.max(0, this.top - 9 - b); j < h; j++) for (let i = 0; i < w; i++) set(a + i, b + j, p); }, [m, c] = this.crew, my = Math.round(m.y), y = Math.round(c.y), o = Math.round(c.open);
      for (let j = this.top; j < my - 8; j++) set(mx, j, PAINT.k); art(NOZZLE, mx - 6, my - 8); for (let j = this.top; j < y - 11; j++) set(x, j, PAINT.k);
      box(x - 4, y - 12, 9, 6, PAINT.k); box(x - 3, y - 11, 7, 4, PAINT.W); box(x - 3, y - 8, 7, 1, PAINT.S); for (const s of [-1, 1]) { const a = x + s * (4 + o); box(Math.min(x + s * 4, a), y - 10, o + 1, 3, PAINT.k); box(a - 1, y - 10, 3, 9, PAINT.k); box(a, y - 9, 1, 7, PAINT.W); box(Math.min(a, a - s * 2), y - 2, 3, 2, PAINT.k); }
    },
  };
})());
