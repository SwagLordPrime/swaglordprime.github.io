/* The coach in the Gym stand-in: tap a move and he does it. He is drawn dot by dot from a skeleton seen from the side, so a move is two poses
   and the way between them. What works hardest in it is red. Everything is in dots, x to the right from between his feet, y up from the floor.
     const him = Coach(canvas, { calm, count(n) {} });   him.show('squat')   a promise for the end of the set     him.rest()     him.win() */
window.Coach = (canvas, { calm = false, count = () => {} } = {}) => {
  const W = 130, H = 52, MID = 63, FLOOR = 2, SHIN = 10, THIGH = 10, BACK = 12, ARM = 6.6, INK = '#16101c';
  const SKIN = ['#fff6df', '#e3c691'], FAR = ['#d9bd86', '#c3a368'], WORK = ['#ff4a2e', '#cc1111'], BLUE = ['#3355ff', '#1f33b8'], CLOTH = ['#4b4180', '#322a55'];
  /* a pose: where his ankle, hip and hand are, how far he leans (0 is upright), where his toes point, which way his elbow bends, and where the bar is */
  const POSE = {
    stand: { ankle: [0, 3], hip: [0, 22.6], lean: 0.02, hand: [2.4, 24.6], far: [2.4, 24.6], toe: [5, -1.4], elbow: -1, bar: [23, 5], nod: 0.1, cheer: 0 },
    breath: { hip: [0, 22.2], hand: [2.4, 24.1], lean: 0.05 },
    up: { hip: [0, 22.6], lean: 0.14, hand: [-1.4, 33.6], bar: [-2.2, 34], nod: 0.2 }, down: { hip: [-6, 11.4], lean: 0.62, hand: [-0.6, 20.2], bar: [-1.4, 20.6], nod: 0.25 },
    hang: { hip: [-4.6, 19.2], lean: 1.05, hand: [6, 12.2], bar: [6, 12.2], nod: 0.8 }, pull: { hip: [-4.6, 19.2], lean: 1, hand: [3, 17.6], bar: [3, 17.6], nod: 0.8 },
    hold: { ankle: [-22, 3.8], hip: [-2.4, 7.6], lean: 1.42, hand: [16.4, 1.7], toe: [1.8, -2.4], bar: [32, 5], nod: 1.25 }, shake: { ankle: [-22, 3.8], hip: [-2.4, 7], lean: 1.4, hand: [16.4, 1.7], toe: [1.8, -2.4], bar: [32, 5], nod: 1.25 },
    win: { hip: [0, 22.6], lean: -0.02, hand: [-9.6, 42.8], far: [8.4, 43.2], elbow: 1, nod: 0.05, cheer: 1 },
  };
  const MOVES = { squat: { from: 'up', to: 'down', n: 5, ms: 580, works: 'legs' }, row: { from: 'hang', to: 'pull', n: 8, ms: 390, works: 'back' }, plank: { from: 'hold', to: 'shake', n: 60, ms: 45, works: 'belly' } };
  const full = (p) => ({ ...POSE.stand, far: p.hand || POSE.stand.hand, ...p }), mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * t) : k === 'elbow' ? (t < 0.5 ? a : b)[k] : a[k] + (b[k] - a[k]) * t; return o; };
  /* the joint between two bones of a given length: which side it goes to is the sign */
  const joint = (a, b, l, m, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || 0.01, l + m - 0.01), u = (l * l - m * m + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l * l - u * u)) * side, q = Math.hypot(dx, dy) || 0.01; return [a[0] + (dx * u - dy * h) / q, a[1] + (dy * u + dx * h) / q]; };

  const g = canvas.getContext('2d'), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), INKED = rgb(INK); canvas.width = W; canvas.height = H;
  let im, cut;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : cut[y * W + x]);
  /* a layer: shapes that share one outline. Each shape is a bone [from, to, how thick here, how thick there, its two tones] */
  const layer = (bones) => {
    cut = new Uint8Array(W * H); const tones = bones.map((b) => b[4].map(rgb));
    bones.forEach(([a, b, r, s], i) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1, R = Math.max(r, s) + 1;
      for (let py = Math.max(0, Math.floor(H - FLOOR - Math.max(a[1], b[1]) - R)); py < Math.min(H, H - FLOOR - Math.min(a[1], b[1]) + R); py++) for (let px = Math.max(0, Math.floor(MID + Math.min(a[0], b[0]) - R)); px < Math.min(W, MID + Math.max(a[0], b[0]) + R); px++) {
        const x = px + 0.5 - MID, y = H - FLOOR - py - 0.5, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / q));
        if (Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) <= r + (s - r) * t) cut[py * W + px] = i + 1;
      }
    });
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = at(x, y), k = (y * W + x) * 4; let to = null;
      if (c) to = tones[c - 1][at(x, y + 1) && at(x - 1, y) ? 0 : 1]; else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) to = INKED;   // the light comes from the front, from above
      if (to) { im.data[k] = to[0]; im.data[k + 1] = to[1]; im.data[k + 2] = to[2]; im.data[k + 3] = 255; }
    }
  };
  const draw = (p, works = '') => {
    im = g.createImageData(W, H);
    const { ankle, hip, hand, far, bar } = p, off = (q, x, y) => [q[0] + x, q[1] + y], s = [hip[0] + BACK * Math.sin(p.lean), hip[1] + BACK * Math.cos(p.lean)], along = (t, out = 0) => [hip[0] + (s[0] - hip[0]) * t + out * Math.cos(p.lean), hip[1] + (s[1] - hip[1]) * t - out * Math.sin(p.lean)];
    const head = [s[0] + 6.4 * Math.sin(p.nod), s[1] + 6.4 * Math.cos(p.nod)], leg = (x, y, skin, cloth, thigh) => { const a = off(ankle, x, y), h = off(hip, x * 0.6, y), k = joint(h, a, THIGH, SHIN, 1), m = [h[0] + (k[0] - h[0]) * 0.22, h[1] + (k[1] - h[1]) * 0.22]; return [[off(a, -1.2, -0.7), off(a, p.toe[0], p.toe[1]), 1.9, 1.5, x ? [BLUE[1], BLUE[1]] : BLUE], [k, a, 2.3, 1.7, skin], [h, k, 3.5, 2.6, thigh], [h, m, 3.9, 3.5, cloth]]; };
    const arm = (to, x, y, skin, upper) => { const a = off(s, x, y - 0.8), h = off(to, x, y), e = joint(a, h, ARM, ARM, p.elbow); return [[e, h, 1.7, 1.5, skin], [h, h, 2, 2, skin], [a, e, 2.3, 1.8, upper]]; };
    const plate = (x, y, tones) => layer([[off(bar, x, y), off(bar, x, y), 5.4, 5.4, tones]]);
    plate(2, 1, ['#a50d0d', '#7d0909']); layer(arm(far, 1.6, 0.6, FAR, FAR)); layer(leg(2, 0.6, FAR, [CLOTH[1], CLOTH[1]], FAR));
    if (p.cheer > 0.5) layer(arm(hand, 0, 0, SKIN, SKIN));
    layer([[along(0.1), along(0.92), 3.6, 4.3, SKIN], ...(works === 'back' ? [[along(0.5, -1.9), along(0.95, -1.7), 2.2, 2.6, WORK]] : works === 'belly' ? [[along(0.14, 1.2), along(0.62, 1.3), 2.6, 2.7, WORK]] : []), [s, head, 2.4, 2.2, SKIN], [head, head, 4.7, 4.7, SKIN], [along(-0.02), along(0.1), 3.9, 3.7, CLOTH]]);
    const face = (x, y, c) => { const px = Math.floor(MID + head[0] + x), py = Math.floor(H - FLOOR - head[1] - y); if (px >= 0 && py >= 0 && px < W && py < H) { const k = (py * W + px) * 4, v = rgb(c); im.data[k] = v[0]; im.data[k + 1] = v[1]; im.data[k + 2] = v[2]; im.data[k + 3] = 255; } };
    /* his headband and his eye turn with his head, a quarter at most, so they stay whole dots */
    const flat = p.nod > 0.6; for (let i = -5; i < 6; i++) for (const j of [1, 2]) if (Math.hypot(i, j + 0.5) < 4.9) flat ? face(j, -i, BLUE[j === 1 ? 1 : 0]) : face(i, j, BLUE[j === 1 ? 1 : 0]);
    if (flat) { face(0, -3, INK); face(-1, -3, INK); } else { face(2, 0, INK); face(2, -1, INK); }
    layer(leg(0, 0, SKIN, CLOTH, works === 'legs' ? WORK : SKIN)); const front = () => { plate(0, 0, ['#e8261a', '#a50d0d']); layer([[bar, bar, 1.6, 1.6, SKIN]]); };
    if (works === 'back') { front(); layer(arm(hand, 0, 0, SKIN, WORK)); } else { if (p.cheer <= 0.5) layer(arm(hand, 0, 0, SKIN, SKIN)); front(); }
    g.putImageData(im, 0, 0);
  };

  let run = 0, now = full(POSE.stand), red = '';
  const ease = (t) => t * t * (3 - 2 * t), wait = (ms) => new Promise((k) => setTimeout(k, ms));
  const see = (p, works = red) => { now = p; red = works; draw(p, works); };
  /* from where he is to a pose, in steps of a twentieth of a second */
  const go = async (id, to, ms, works) => { const a = now, n = Math.max(1, Math.round(ms / 50)); for (let i = 1; i <= n && id === run; i++) { see(mix(a, to, ease(i / n)), works); if (i < n || n > 1) await wait(50); } };
  const rest = async () => { const id = ++run; await go(id, full(POSE.stand), calm ? 0 : 250, ''); while (id === run && !calm) { await wait(900); if (id !== run) return; see(full(POSE.breath), ''); await wait(900); if (id === run) see(full(POSE.stand), ''); } };
  const show = async (move) => {
    const id = ++run, m = MOVES[move], a = full(POSE[m.from]), b = full(POSE[m.to]);
    if (calm) { see(b, m.works); count(m.n); return true; }                                // without motion: the hardest moment of it, and the whole count
    await go(id, a, 250, m.works);
    if (move === 'plank') { const t0 = performance.now(); while (id === run) { const n = Math.min(m.n, Math.round((performance.now() - t0) / m.ms)); count(n); see(n % 4 < 2 ? a : b, m.works); if (n === m.n) break; await wait(50); } }
    else for (let i = 1; i <= m.n && id === run; i++) { await go(id, b, m.ms * 0.5, m.works); if (id === run) count(i); await go(id, a, m.ms * 0.4, m.works); if (id === run) await wait(m.ms * 0.1); }
    return id === run;
  };
  const win = async () => { const id = ++run; await go(id, full(POSE.win), calm ? 0 : 200, ''); };
  see(now, ''); return { show, rest, win, pose: (name, works) => see(full(POSE[name]), works), moves: MOVES };
};
