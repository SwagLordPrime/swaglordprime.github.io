// G, GRIMOIRE. A mage asks what the app asks before a trade. You answer, he rules: both hands, lightning, and the stamp burns into the paper.
// The questions and the rulings are the app's own (its page before a trade, and its look back after 30 days). The answers are made up. Art: art.py
{
  const ASKS = [ // what he asks; what you can say; how he rules (no, yes, note) and what then stands on the paper: 31 letters at most, or it leaves a phone
    ['Who told you to buy it?', ['A stranger', 'no', 'A stranger? Wait 48 hours.'], ['No idea', 'no', 'No name? Then never.']],
    ['Did you check your last buy?', ['Not yet', 'no', 'Do that first. Nothing new.'], ['Yes', 'yes', 'Good. Go on.']],
    ['What would prove you wrong?', ['Nothing', 'note', 'Nothing? I write: MISSING.'], ['Sales drop', 'note', 'Good. I ask in 30 days.']],
    ['How badly do you want it?', ['1', 'note', 'A 1. Calm. I write it down.'], ['2', 'note', 'A 2. Calm. I write it down.'], ['3', 'note', 'A 3. Hm. I write it down.'], ['4', 'note', 'A 4. Careful. It is noted.'], ['5', 'note', 'A 5? That is FOMO. Noted.']],
    ['So. Buy it?', ['Yes', 'note', 'Your call. No AI can buy.'], ['No', 'note', 'Your call. I only ask.']],
  ], WORD = { no: 'Refused', yes: 'Passed', note: 'Noted' };
  const AT = {body0: [0, 0, 130, 167, -62, -55], body1: [130, 0, 129, 167, -64, -55], body2: [259, 0, 130, 167, -68, -55], armL1: [0, 167, 46, 64, -68, -17], armR1: [46, 167, 46, 64, 22, -17], armL0: [92, 167, 44, 63, -66, 3], armR0: [136, 167, 44, 63, 22, 3], armL2: [180, 167, 40, 55, -52, 20], armR2: [220, 167, 40, 55, 12, 20], book2: [260, 167, 54, 43, -27, -27], book3: [314, 167, 54, 42, -27, -26], book1: [0, 231, 54, 37, -27, -21], book4: [54, 231, 54, 37, -27, -21], book5: [108, 231, 54, 32, -27, -16], book0: [162, 231, 54, 30, -27, -14]}, CANDLES = [[-65,-36],[66,-36],[-165,2],[-264,-36],[-117,-7],[-97,-8],[-213,-11],[101,-10]], HALL = [362, 118]; // where each picture lies on the sheet and from the middle of his face; the flames in the hall; his place in it
  const HUE = { idle: ['#04251a', '#0a5a3b', '#12b06a', '#5df2a4', '#eafff0'], no: ['#33070f', '#8a1420', '#e0322b', '#ff9a5c', '#fff3dc'], yes: ['#04251a', '#0f7a4c', '#2be08a', '#a4f5bd', '#ffffff'], note: ['#33200a', '#8a5312', '#e8a01f', '#ffd75e', '#fffbe0'] };
  const SIGNS = [[31,14,4,4,4,14,31],[0,14,17,21,17,14,0],[12,18,12,4,6,4,6],[6,12,24,24,24,12,6],[21,14,27,14,21,0,0],[14,17,31,27,31,0,0],[4,14,21,4,4,4,0],[4,4,4,21,14,4,0],[14,17,21,21,17,14,0],[4,6,12,10,17,21,14],[4,4,14,31,14,4,4],[14,17,2,4,4,0,4]], N = 288, TAU = Math.PI * 2, R = Math.random;
  const EYES = { // the left one; the right one is its mirror. 1 to 4: from its edge to its heart
    open: ['22......', '23322...', '.234432.', '..23332.', '...222..'], wide: ['22.......', '23322....', '2344332..', '.23444332', '..234432.', '...2222..'], half: ['22......', '.223322.', '...2222.'], shut: ['........', '..2222..'], glad: ['..2222..', '.233332.', '2332.232', '22....22'], low: ['.222222.', '2333332.', '.23444 2.'.replace(' ', ''), '..2332..'] };
  const disc = Array.from({ length: 13 }, (_, r) => Array.from({ length: r * 2 + 1 }, (_, i) => Math.floor(Math.sqrt(Math.max(0, r * r - (i - r) ** 2)) + 0.35)));
  const pic = (n) => { const i = new Image(); i.src = `images/grimoire-${n}.png`; return i; };

  PT.set('grimoire', {
    mount(el, pt) {
      const { $ } = pt; Object.assign(this, { pt, el, pic: $('.pic', el), name: $('h2', el), court: $('.court', el), can: $('.hall', el), air: $('.air', el), paper: $('.paper', el), ask: $('.ask', el), says: $('.says', el), stamp: $('.stamp', el), next: $('[data-next]', el), news: $('[role=status]', el) });
      this.g = this.can.getContext('2d'); this.a = this.air.getContext('2d'); this.hall = pic('hall'); this.mage = pic('mage'); for (const i of [this.hall, this.mage]) i.addEventListener('load', () => this.draw());
      this.ring = document.createElement('canvas'); this.ring.width = this.ring.height = 111; this.band = []; for (let y = 0; y < 111; y++) for (let x = 0; x < 111; x++) { const u = x - 55, v = y - 55, r = Math.round(Math.hypot(u, v)) - 41; if (r >= 0 && r < 13) this.band.push([y * 111 + x, Math.round((Math.atan2(v, u) / TAU + 1.25) * N) % N, r]); }
      this.says.addEventListener('click', (e) => { const k = e.target.closest('.key'); if (k) this.answer([...this.says.children].indexOf(k) + 1, true, k); });
      this.next.addEventListener('click', () => { pt.sfx('tick'); const kept = document.activeElement === this.next; this.i = (this.i + 1) % ASKS.length; this.touched = true; if (pt.calm()) { this.lay(); this.draw(); } else this.busy = this.turn(); if (kept) this.says.firstElementChild.focus({ preventScroll: true }); this.news.textContent = ASKS[this.i][0]; });
      new ResizeObserver(() => { this.fit(); this.draw(); }).observe(this.court); this.fit(); this.open();
    },
    fit() { // in dots: how much room there is, and where he floats in it. On a phone between his name and the paper, on a computer to the right of both
      const { pt, court, can, air } = this, d = pt.dot, W = Math.ceil(court.clientWidth / d - 0.02), H = Math.round(court.clientHeight / d); if (W < 60 || H < 60) return; this.W = W; this.H = H;
      for (const c of [can, air]) { if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.style.width = `${W * d}px`; c.style.height = `${H * d}px`; }
      const name = pt.wide ? this.name.offsetLeft / d + this.name.offsetWidth / d : 0; this.cx = pt.wide ? Math.min(Math.round(Math.max(W * 0.72, name + 61)), W - 66, HALL[0] - 6) : Math.floor(W / 2); this.cy = Math.round(pt.wide ? Math.max(62 + Math.max(0, H - 143) * 0.35, Math.min(118, H - 110)) : H < 182 ? 77 + (H - 145) * 0.32 : 89 + (H - 182) * 0.4);
    },
    open() { this.busy = null; this.i = 0; this.touched = this.casting = this.kept = false; Object.assign(this, { t: 0, acc: 0, hold: 0, pose: 0, up: 0, dim: 0, flash: 0, power: 1, spin: 0, speed: 1, page: 9, hue: 'idle', eye: 'open', nap: 3, wait: 4.5, gaze: [0, 0], pan: 0, bolt: 0, fire: [[], []], sparks: [], motes: [] }); this.lay(); this.shift(0); },
    shift(x, y = 0) { this.paper.style.translate = this.next.style.translate = x || y ? `calc(${x} * var(--dot)) calc(${y} * var(--dot))` : ''; },
    jolt(y) { this.pic.style.translate = y ? `0 calc(${y} * var(--dot))` : ''; },
    lay() { // a new question, and what you can say to it
      const [ask, ...can] = ASKS[this.i]; this.ruled = null; this.hue = 'idle'; this.court.dataset.ruling = ''; this.ask.textContent = ask; this.stamp.removeAttribute('role'); this.stamp.removeAttribute('aria-label'); this.says.className = `says${can.length > 2 ? ' many' : ''}`;
      this.says.replaceChildren(...can.map(([word]) => { const k = document.createElement('button'); k.type = 'button'; k.className = 'key'; k.textContent = word; return k; }));
    },
    answer(n, mine, key) { if (this.ruled || this.casting) return; const { pt } = this, kept = key && document.activeElement === key; pt.sfx('tick'); if (mine) this.touched = true; if (pt.calm()) { this.rule(n); this.draw(); } else { key ??= this.says.children[n - 1]; key?.classList.add('down'); this.busy = this.cast(n); } this.kept = kept; if (pt.calm() && kept) this.next.focus({ preventScroll: true }); },
    rule(n) { const [, how, words] = ASKS[this.i][n]; this.ruled = how; this.hue = how; this.court.dataset.ruling = how; this.ask.textContent = words; this.stamp.setAttribute('role', 'img'); this.stamp.setAttribute('aria-label', WORD[how]); if (this.touched) this.news.textContent = `${WORD[how]}. ${words}`; },

    // what happens, as a list of moments: each yield is how long to hold it
    *enter() { const from = -Math.ceil((this.paper.offsetLeft + this.paper.offsetWidth) / this.pt.dot) - 2; for (let n = 1; n <= 14; n++) { this.shift(Math.round(from * (1 - n / 14) ** 2.4)); yield 0.018; } },
    *turn() { // the paper goes, he turns a page, the next one comes
      this.eye = 'low'; for (const y of [2, 7, 17, 32, 54]) { this.shift(0, y); yield 0.02; } this.shift(-999); this.lay(); this.page = 0; yield 0.12; yield* this.enter(); this.eye = 'open'; },
    *cast(n) {
      const how = ASKS[this.i][n][1]; this.casting = true; this.shift(0); this.eye = 'low'; yield 0.3;
      this.pose = 1; this.eye = 'wide'; this.up = -1; this.dim = 1; this.power = 1.35; this.speed = 5; yield 0.06; this.up = -3; this.dim = 2; this.power = 1.7; this.speed = 9; yield 0.42;
      this.pose = 2; this.up = 1; this.hue = how; this.power = 0.5; this.bolt = 4; yield 0.05;
      this.rule(n); this.pt.sfx('gavel'); this.flash = 1; this.dim = 0; this.burst(); this.shift(0, 2); this.jolt(2); yield 0.05; this.jolt(-1); this.shift(0, 1); yield 0.05; this.jolt(1); yield 0.04; this.jolt(0); this.shift(0); yield 0.14;
      this.bolt = 0; this.up = 0; this.speed = 1.6; yield 0.16; this.pose = 0; this.power = 1.2; this.eye = how === 'yes' ? 'glad' : how === 'no' ? 'open' : 'half'; if (how === 'yes') this.pt.sfx('print'); yield 0.5; this.casting = false; this.power = 1; if (this.kept) { this.next.focus({ preventScroll: true }); this.kept = false; }
      if (!this.touched) { yield 0.5; for (const y of [2, 3, 2, 0]) { this.next.style.translate = y ? `0 calc(${-y} * var(--dot))` : ''; yield 0.05; } } // and now the key is yours
    },
    spot() { const d = this.pt.dot, s = this.stamp, p = this.paper; return [Math.round((p.offsetLeft + s.offsetLeft + s.offsetWidth / 2) / d), Math.round((p.offsetTop + s.offsetTop + s.offsetHeight / 2) / d)]; },
    burst() { const [x, y] = this.spot(); for (let i = 0; i < 40; i++) { const a = -Math.PI * R(), v = 30 + R() * 110; this.sparks.push({ x: x + (R() - 0.5) * 40, y: y + (R() - 0.5) * 10, u: Math.cos(a) * v, v: Math.sin(a) * v, t: 0, l: 0.35 + R() * 0.6 }); } },

    frame(el, pt, { dt }) {
      if (this.busy) { pt.point.h = Math.max(pt.point.h, 0.06); this.hold -= dt; while (this.hold <= 0) { const s = this.busy.next(); if (s.done) { this.busy = null; this.hold = 0; break; } this.hold += s.value; } } // (so the engine keeps drawing at full speed)
      else if (!this.touched && this.landed && !this.ruled && (this.wait -= dt) < 0) this.answer(1, false); // nobody answers: he takes the first one himself, once
      this.acc += dt; if (this.acc < 0.045) return; const s = Math.min(this.acc, 0.1); this.acc = 0; this.step(s); this.draw();
    },
    step(s) {
      this.t += s; this.spin += s * this.speed; this.flash = Math.max(0, this.flash - s * 2.6); if (this.page < 6) this.page += s * 11;
      const { point, width, height, dot } = this.pt, { cx, cy } = this, u = (point.x * width / dot - cx), v = (point.y * height / dot - cy), sg = (x, k) => (x < -k ? -1 : x > k ? 1 : 0), seen = point.h > 0.03 && !this.casting;
      const want = seen ? [sg(u, 14) + sg(u, 60), sg(v, 24)] : [0, 0]; if (this.casting && this.eye === 'low') want[1] = 1; this.gaze = this.gaze.map((g, i) => g + Math.sign(want[i] - g)); const pan = seen ? Math.max(-3, Math.min(3, -u / 40)) : 0; this.pan += Math.max(-0.35, Math.min(0.35, pan - this.pan));
      this.nap -= s; if (this.nap < -0.24) this.nap = 2.5 + R() * 4; if (!this.casting && this.page > 6 && R() < s / 11) this.page = 0; // now and then he turns a page
      for (const f of this.fire) { for (let i = 0; i < 2; i++) if (this.pose !== 2) f.push({ x: (R() - 0.5) * 7, y: 0, r: (2.7 + R() * 2.1) * (0.7 + this.power * 0.3), v: (13 + R() * 15) * this.power, w: R() * 6, t: 0, l: 0.45 + R() * 0.4 }); for (const p of f) { p.t += s; p.y -= p.v * s; p.x += (Math.sin(p.t * 9 + p.w) * 5 - p.x * 2.2) * s; } } this.fire = this.fire.map((f) => f.filter((p) => p.t < p.l));
      for (const p of this.sparks) { p.t += s; p.x += p.u * s; p.y += p.v * s; p.v += 190 * s; p.u *= 0.97; } this.sparks = this.sparks.filter((p) => p.t < p.l);
      while (this.motes.length < this.W * this.H / 1500) this.motes.push({ x: R() * this.W, y: this.t < 0.2 ? R() * this.H : this.H + 2, v: 3 + R() * 7, w: R() * 6, l: R() }); for (const p of this.motes) { p.y -= p.v * s * (1 + this.speed * 0.25); p.x += Math.sin(this.t * 0.8 + p.w) * 3 * s; } this.motes = this.motes.filter((p) => p.y > -2);
    },

    // ── what there is to see ──
    draw() {
      const { g, a, W, H, cx, cy, t, hall, mage } = this; if (!W || !hall.complete || !mage.complete || !hall.naturalWidth || !mage.naturalWidth) return; const hue = HUE[this.hue], warm = this.hue === 'idle' ? ['#d9641e', '#ffb43d', '#fff6d0'] : [hue[2], hue[3], hue[4]];
      const dotAt = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, put = (n, x, y) => { const [sx, sy, w, h, dx, dy] = AT[n]; g.drawImage(mage, sx, sy, w, h, x + dx, y + dy, w, h); };
      const hx = cx - HALL[0] + Math.round(this.pan), hy = cy - HALL[1]; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#07060d'; g.fillRect(0, 0, W, H); g.drawImage(hall, hx, hy);
      if (this.dim) { g.fillStyle = '#04030a'; g.globalAlpha = this.dim * 0.3; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      CANDLES.forEach(([x, y], i) => { const k = Math.floor(t * 9 + i * 2.7), q = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, 0]][k % 5], X = cx + x + Math.round(this.pan), Y = cy + y; dotAt(warm[0], X - 1, Y - 2, 3, 3); dotAt(warm[0], X + q[0], Y - 4 - q[1], 1, 2 + q[1]); dotAt(warm[1], X, Y - 3, 1, 3); dotAt(warm[1], X - 1, Y - 1, 3, 1); dotAt(warm[2], X, Y - 1, 1, 2); });
      this.circle(hue); const bob = Math.round(Math.sin(t * 1.5) * 1.3) + this.up, y = cy + bob, sway = Math.round(Math.sin(t * 1.1) * 1.2) + 1; g.drawImage(this.ring, cx - 55 + Math.round(this.pan / 2), cy - 16 - 55);
      if (this.flash > 0.05) { g.globalCompositeOperation = 'lighter'; g.fillStyle = hue[1]; g.globalAlpha = Math.round(this.flash * 4) / 4 * 0.7; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      const robe = `body${Math.max(0, Math.min(2, sway))}`, [sx, sy, w, h, dx, dy] = AT[robe]; put(robe, cx, y); if (y + dy + h < H) g.drawImage(mage, sx, sy + h - 2, w, 1, cx + dx, y + dy + h - 1, w, H - y - dy - h + 1); if (this.pose < 2) { put(`armL${this.pose}`, cx, y); put(`armR${this.pose}`, cx, y); }
      this.face(cx, y + 6, hue); const page = this.page < 5 ? Math.floor(this.page) + 1 : 0; put(`book${page}`, cx, cy + 44 + Math.round(Math.sin(t * 1.5 + 2) * 1.2) + (this.pose === 1 ? 2 : 0)); if (this.pose === 2) { put('armL2', cx, y); put('armR2', cx, y); }
      const [px, py] = [[54, 7], [55, -14], [30, 60]][this.pose]; this.fire.forEach((f, i) => this.flame(f, cx + (i ? px : -px), y + py, hue));
      for (const p of this.motes) dotAt(p.l > 0.75 ? hue[3] : p.l > 0.4 ? hue[2] : hue[1], Math.round(p.x), Math.round(p.y));
      a.clearRect(0, 0, W, H); if (this.bolt) { const to = this.spot(); for (const s of [-1, 1]) this.zap(a, cx + s * 28, y + 66, to[0] + s * 9, to[1], hue); a.fillStyle = hue[3]; this.round(a, to[0], to[1], 6 + Math.floor(R() * 4)); a.fillStyle = hue[4]; this.round(a, to[0], to[1], 4); }
      for (const p of this.sparks) { const k = p.t / p.l; a.fillStyle = k < 0.35 ? hue[4] : k < 0.7 ? hue[3] : hue[2]; const b = k < 0.3 ? 2 : 1; a.fillRect(Math.round(p.x), Math.round(p.y), b, b); }
    },
    round(c, x, y, r) { disc[Math.max(0, Math.min(12, r))].forEach((w, i, d) => c.fillRect(x - w, y + i - (d.length >> 1), w * 2 + 1, 1)); },
    face(x, y, hue) { const e = this.nap < 0 && !this.casting ? (this.nap > -0.07 || this.nap < -0.17 ? 'half' : 'shut') : this.eye, rows = EYES[e], [gx, gy] = this.gaze, { g } = this, h = rows.length, Y = Math.round(y + gy - h / 2);
      for (const pass of [0, 1]) for (const s of [-1, 1]) rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const v = +r[i]; if (!v) continue; const X = s < 0 ? x - 12 + i : x + 12 - i; g.fillStyle = hue[pass ? v : 0]; if (pass) g.fillRect(X + gx, Y + j, 1, 1); else g.fillRect(X + gx - 1, Y + j - 1, 3, 3); } }); },
    flame(f, x, y, hue) { const { g } = this; [[1.7, 1, 0], [0.5, 1, 1], [-0.6, 0.8, 2], [-1.9, 0.62, 3], [-3, 0.4, 4]].forEach(([more, until, c]) => { g.fillStyle = hue[c]; for (const p of f) { const k = p.t / p.l; if (k > until) continue; const r = Math.round(p.r * (1 - k) ** 0.6 + more); if (r >= 0) this.round(g, Math.round(x + p.x), Math.round(y + p.y), r); } }); },
    zap(c, x, y, X, Y, hue) { const n = Math.max(4, Math.round(Math.hypot(X - x, Y - y) / 9)), pts = [[x, y]]; for (let i = 1; i < n; i++) { const k = i / n, off = (R() - 0.5) * 15 * Math.sin(k * Math.PI) + (R() - 0.5) * 4; pts.push([x + (X - x) * k + off * 0.6, y + (Y - y) * k + off]); } pts.push([X, Y]);
      for (const [w, col] of [[5, hue[1]], [3, hue[2]], [1, hue[4]]]) { c.fillStyle = col; for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]], m = Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1)); for (let j = 0; j <= m; j++) c.fillRect(Math.round(p[0] + (q[0] - p[0]) * j / m) - (w >> 1), Math.round(p[1] + (q[1] - p[1]) * j / m) - (w >> 1), w, w); } } },
    circle(hue) { // the ring turns one way with his signs in it, the star in it the other way
      const c = this.ring.getContext('2d'), im = this.sheet ??= c.createImageData(111, 111), px = new Uint32Array(im.data.buffer), num = (h) => 0xff000000 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16), [k0, k1, k2, k3] = hue.map(num); px.fill(0); const turn = Math.floor(this.spin * 5), hot = Math.floor(this.spin * 1.3) % 12, all = this.speed > 3;
      const dot = (x, y, v) => { if (x >= 0 && y >= 0 && x < 111 && y < 111) px[y * 111 + x] = v; }, line = (x, y, X, Y, v) => { const n = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))); for (let i = 0; i <= n; i++) dot(Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n), v); };
      for (let i = 0; i < 7; i++) { const p = (k) => { const w = -this.spin * 0.12 + k / 7 * TAU; return [55 + Math.sin(w) * 40.5, 55 - Math.cos(w) * 40.5]; }; line(...p(i), ...p(i + 3), all ? k2 : k1); }
      for (const [at, ang, r] of this.band) { const u0 = (ang + turn) % N, cell = Math.floor(u0 / 24), u = u0 % 24; let v = 0; if (r === 0 || r === 10) v = all ? k3 : k2; else if (r === 12) v = u % 4 < 2 ? k1 : 0; else if (r > 0 && r < 10) { v = k0; const row = 8 - r, col = u - 9; if (row >= 0 && row < 7 && col >= 0 && col < 5 && SIGNS[cell][row] >> (4 - col) & 1) v = all || cell === hot ? k3 : k2; else if ((u === 0 && r > 3 && r < 7) || ((u === 1 || u === 23) && r === 5)) v = k1; } if (v) px[at] = v; }
      c.putImageData(im, 0, 0); },

    show() { this.open(); this.fit(); if (!this.pt.calm()) this.shift(-999); else { for (let i = 0; i < 12; i++) this.step(0.05); this.page = 9; } this.draw(); }, // with motion off his flames burn all the same, they just hold still
    land(el, pt) { this.landed = true; if (!pt.calm()) this.busy = this.enter(); },
    leave() { this.landed = false; this.open(); if (!this.pt.calm()) this.shift(-999); },
  });
}
