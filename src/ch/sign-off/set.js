// The end. The red knob switches the last television off, and with it the room, the strip and the dial. Then two eyes open: the cat was never asleep.
// Whoever put a creature live in the Common Room finds it here beside her. In the dark it gets up, turns the knob itself, and the set shows the line it was drawn with.
// Whoever has none is sent to draw her a friend, and sees it arrive.
PT.set('sign-off', (() => {
  const FLOOR = 71, KNOB = 32, CAT = [-10, -49], BED = -41; // in pixels of the art, from the middle of the glass: what a creature stands on, how far right it can go, the point between the cat's eyes, the place beside her
  const root = document.documentElement, tint = document.querySelector('meta[name=theme-color]'), wait = function* (s) { while (s > 0) s -= yield; };
  const START = ['That was everything.', 'The red knob turns the TV off.'], DARK = ['The red knob turns the TV on.'], ALONE = ['You could draw it a friend.'], SHOWN = ['That’s the line you drew.'], FRIEND = ['The cat has a friend now.', 'The red knob turns the TV off.'];

  return {
    mount(el, pt) {
      const $ = (s) => pt.$(s, el); Object.assign(this, { pt, el, room: $('.n-room'), knob: $('.n-knob'), eyes: $('.n-eyes'), glass: $('.n-show'), said: $('.third .line'), way: $('.third .main'), keep: $('.third [data-more="sign-off-keep"]'), photo: $('#sign-off-keep figure'), guest: null, story: null, off: false, seen: false });
      this.said.setAttribute('aria-live', 'polite'); this.room.addEventListener('click', (e) => { if (e.target.closest('.n-knob') || this.off) this.press(); }); // in the dark the whole room is the switch
      $('[data-save]').addEventListener('click', () => this.save()); this.way.addEventListener('click', () => { if (this.way.hash !== '#common-room') return; this.waits = true; try { sessionStorage.setItem('pt.friend', '1'); } catch { /* then the Common Room asks for a creature like any other */ } }); this.reset();
    },

    // ── the parts ──
    light(n, out = n) { // 2 lit, 1 half, 0 dark: the room, and what is outside the picture
      this.room.toggleAttribute('data-dusk', n === 1); this.room.toggleAttribute('data-dark', n === 0); root.classList.toggle('dusk', out === 1); root.classList.toggle('dark', out === 0);
      if (out === 0 && !this.was) { this.was = tint.content; tint.content = '#020106'; } else if (out && this.was) { tint.content = this.was; this.was = ''; }
    },
    tv(v) { this.room.dataset.tv = v; },
    turn(off) { this.off = off; this.room.toggleAttribute('data-off', off); this.knob.setAttribute('aria-label', `Switch the television ${off ? 'on' : 'off'}`); },
    lids(n) { this.eyes.dataset.open = n; }, // 0 shut, 1 a slit, 2 open
    gaze(x, y) { this.eyes.style.setProperty('--gx', x); this.eyes.style.setProperty('--gy', y); },
    watch(x, y) { this.gaze(this.pt.clamp(Math.round((x - CAT[0]) / 14), -2, 2), this.pt.clamp(Math.round((y - CAT[1]) / 34), -1, 1)); },
    say(words, kind = '') { // the strip: what the knob does now, and the key that goes with it
      const span = (t) => Object.assign(document.createElement('span'), { textContent: t }), alone = kind === 'alone', shown = kind === 'shown' || kind === 'friend'; this.said.replaceChildren(...words.flatMap((t) => [span(t), ' ']));
      this.el.classList.toggle('awake', alone); this.way.hidden = shown; this.keep.hidden = !shown; this.way.textContent = alone ? 'Draw one' : 'Back to the start'; this.way.setAttribute('href', alone ? '#common-room' : '#card'); this.pt.seat(this.way.parentElement);
    },
    put(a = this.guest) { a.el.style.setProperty('--l', Math.round(a.x) - 30); a.el.style.setProperty('--t', Math.round(a.y) - 41); a.draw(); },
    face(x, y, more = {}) { const a = this.guest; a.look = { mood: 'calm', x, y, ...more }; a.draw(); },

    // ── how it is when somebody comes, and again after they have gone ──
    reset() {
      this.story = null; this.light(2); this.tv('on'); this.turn(false); this.lids(0); this.gaze(0, 0); this.seen = false; delete this.room.dataset.show; this.say(START);
      const w = typeof CRITTER !== 'undefined' && CRITTER.who?.(); this.guest?.el.remove(); this.guest = null; this.room.classList.toggle('two', !!w); if (!w) return;
      const a = this.guest = CRITTER.actor(); Object.assign(a, { w, x: BED - Math.round(w.B.w / 2 - w.B.cx), y: -40, low: true, bed: true, look: { mood: 'sleep', shut: true } }); this.room.append(a.el); this.put(); if (this.waits && !this.pt.calm()) a.el.style.visibility = 'hidden'; // it is on its way
    },
    show() { this.reset(); }, leave() { this.reset(); },
    land() { if (!this.guest) { if (CRITTER.who?.()) this.reset(); if (!this.guest) return; } if (!this.waits) return; this.waits = false; if (this.pt.calm()) { this.say(FRIEND, 'friend'); this.develop(); } else this.story = this.arrive(); },
    frame(el, pt, { dt, f }) { if (this.off && f < 0.95) return this.reset(); if (this.story?.next(dt).done) this.story = null; }, // swiped away in the dark: the light is back at once
    press() { this.pt.sfx('thud'); this.turn(!this.off); if (this.pt.calm()) this.still(); else this.story = this.off ? this.out() : this.on(); },
    still() { // without motion: where each of the two stories ends
      const a = this.guest, off = this.off; this.tv(off ? 'off' : 'on'); this.light(off ? 0 : a ? 1 : 2, off ? 0 : 2); this.lids(off ? 2 : 0); this.gaze(0, 0); if (a) { a.light = off ? 0.14 : 1; this.face(0, 0, { shut: !off, mood: off ? 'calm' : 'sleep' }); if (!off) this.line(1); }
      if (off) { this.say(a ? DARK : ALONE, a ? '' : 'alone'); this.el.classList.add('awake'); } else if (a) { this.say(SHOWN, 'shown'); this.develop(); } else this.say(START);
    },

    // ── somebody drew her a friend ── It comes in along the floor, looks up, and she looks down. One jump, and there are two of them
    *arrive() {
      const { pt } = this, a = this.guest, bed = a.x, o = this.room.getBoundingClientRect(), g = this.glass.getBoundingClientRect(), edge = (o.left - g.left - g.width / 2) / pt.dot - a.w.right, stop = bed + 7, from = Math.round(edge); Object.assign(a, { x: from, y: FLOOR, low: false, bed: false, pose: null }); this.face(1, 0); this.put(); a.el.style.visibility = ''; yield* wait(0.3);
      for (let gone = 0; gone < stop - from;) { gone = Math.min(stop - from, gone + (pt.wide ? 150 : 84) * (yield)); a.x = from + gone; a.pose = CRITTER.step(a.w.legs.length, Math.floor(gone / 6)); this.put(); } a.pose = null; this.put(); yield* wait(0.2); this.face(0, -1);
      yield* wait(0.25); this.lids(1); this.watch(a.x, a.y); yield* wait(0.08); this.lids(2); pt.sfx('tick'); yield* wait(0.7); a.pose = { crouch: 3 }; this.put(); yield* wait(0.12); pt.sfx('boing'); yield* this.leap(bed, -40, 125, 760); a.pose = { crouch: 3 }; this.put(); pt.sfx('thud'); this.say(FRIEND, 'friend'); this.develop(); yield* wait(0.1);
      a.pose = null; this.face(1, 0, { mood: 'happy' }); this.gaze(-2, 0); yield* wait(1); this.gaze(0, 0); yield* wait(0.5); this.lids(1); yield* wait(0.1); this.lids(0); yield* wait(0.5); a.low = true; a.bed = true; this.face(0, 0); yield* wait(0.7); this.face(0, 0, { mood: 'sleep', shut: true });
    },

    // ── lights out ──
    *out() {
      const { pt } = this, a = this.guest; if (a && !a.bed) { a.y = FLOOR; a.pose = null; this.put(); } this.el.classList.remove('awake'); this.tv('slit'); yield* wait(0.05); this.tv('line'); this.light(1); if (a) { a.light = 0.5; a.draw(); } yield* wait(0.08); this.tv('dot'); yield* wait(0.1); this.light(0); this.lids(0); if (a) { a.light = 0.14; this.face(0, 0, { shut: true }); } yield* wait(0.12); this.tv('off'); this.say(DARK);
      yield* wait(1.1); this.gaze(0, 0); this.lids(1); yield* wait(0.1); this.lids(2); pt.sfx('tick'); yield* wait(0.9); // nothing at all, and then
      if (!a) { for (const [x, s] of [[-2, 0.55], [2, 0.65], [0, 0.6]]) { this.gaze(x, 0); yield* wait(s); } yield* this.blink(); this.say(ALONE, 'alone'); return yield* this.idle(); }
      if (a.low) { this.face(0, 0); pt.sfx('tick'); yield* wait(0.55); this.watch(a.x, a.y - 14); this.face(a.x < CAT[0] ? 1 : -1, a.bed ? 0 : -1); yield* wait(0.85); this.gaze(0, 0); this.face(0, 0); yield* wait(0.8); yield* this.blink(); }
      yield* this.fetch();
    },
    *blink() { for (const [n, s] of [[1, 0.07], [0, 0.1], [1, 0.07], [2, 0.25]]) { this.lids(n); yield* wait(s); } },
    *idle() { // she looks at whoever is there
      for (let next = 2.5; ;) { next -= yield; if (next < 0) { yield* this.blink(); next = 2 + Math.random() * 4; } const { point: p, dot: d } = this.pt; if (p.h < 0.05) continue; const o = this.eyes.getBoundingClientRect(); this.watch(CAT[0] + (p.x * this.pt.width - o.left) / d - 18, CAT[1] + (p.y * innerHeight - o.top) / d - 18); }
    },
    *leap(x1, y1, up, g = 640) { // a little up, and down
      const a = this.guest, x0 = a.x, y0 = a.y, v = Math.sqrt(2 * g * up), T = (v + Math.sqrt(v * v + 2 * g * (y1 - y0))) / g; a.low = false; a.pose = { up: a.w.legs.map(() => 2), go: a.w.legs.map((_, i) => i % 2 ? 1 : -1) };
      for (let t = 0; t < T;) { t += yield; const k = Math.min(1, t / T); a.x = x0 + (x1 - x0) * k; a.y = k === 1 ? y1 : y0 - v * t + g * t * t / 2; this.put(); this.watch(a.x, a.y - 14); } a.pose = null; this.put();
    },
    *fetch() { // it gets up, goes to the knob and turns it
      const { pt } = this, a = this.guest, goal = KNOB - a.w.right; a.low = false; a.pose = { crouch: 1 }; this.face(1, a.bed ? 1 : 0); yield* wait(0.3);
      if (a.bed) { a.bed = false; yield* this.leap(a.x + 5, FLOOR, 7); a.pose = { crouch: 3 }; this.face(1, 0); pt.sfx('thud'); yield* wait(0.18); }
      const from = a.x, way = Math.sign(goal - from), long = Math.abs(goal - from); for (let gone = 0; gone < long;) { gone = Math.min(long, gone + 46 * (yield)); a.x = from + way * gone; a.pose = CRITTER.step(a.w.legs.length, Math.floor(gone / 4)); this.put(); this.watch(a.x, a.y - 14); }
      a.pose = null; this.face(1, -1); yield* wait(0.45); const x = a.x, y = a.y, legs = a.w.legs.map(() => 1); let hit = false;
      for (let t = 0; t < 0.36;) { t += yield; const k = Math.min(1, t / 0.36), up = 4 * k * (1 - k); a.x = x + 4 * up; a.y = y - 13 * up; a.pose = up > 0.1 ? { up: legs } : null; this.put(); if (k > 0.5 && !hit) { hit = true; pt.sfx('thud'); this.turn(false); } } // a hop against it
      yield* wait(0.12); yield* this.air(true); this.say(SHOWN, 'shown'); this.face(-1, -1, { mood: 'happy' }); this.watch(0, 0); for (let t = 0; t < 1.5;) { t += yield; this.line(Math.min(1, t / 1.5)); }
      pt.sfx('ding'); yield* wait(1.4); this.gaze(0, 0); yield* wait(0.6); this.lids(1); yield* wait(0.12); this.lids(0); yield* wait(1.1); a.low = true; this.face(-1, -1); yield* wait(1.3); this.face(0, 0, { mood: 'sleep', shut: true });
    },

    // ── and on again ──
    *air(line) { const a = this.guest; this.tv('dot'); this.pt.sfx('zap'); yield* wait(0.07); this.tv('line'); this.light(1); yield* wait(0.07); this.tv('slit'); if (line) { this.line(0); this.develop(); } this.light(this.seen ? 1 : 2, 2); if (a) { a.light = 1; a.draw(); } yield* wait(0.06); this.tv('on'); },
    *on() { // by hand, before anybody got there: caught
      const a = this.guest; this.el.classList.remove('awake'); if (a) { a.pose = null; this.face(0, 0, { mood: a.low ? 'calm' : 'scared' }); } yield* this.air(); this.say(this.seen ? SHOWN : START, this.seen ? 'shown' : ''); this.gaze(0, 0);
      if (a && !a.low && !a.bed && a.y < FLOOR) yield* this.leap(a.x, FLOOR, 0.1); yield* wait(0.7); this.lids(1); yield* wait(0.1); this.lids(0); if (!a) return; if (!a.low) { yield* wait(0.8); a.low = true; a.draw(); } yield* wait(0.5); this.face(0, 0, { mood: 'sleep', shut: true });
    },

    // ── the line as it was drawn, in light, on dark glass ──
    line(k) {
      const c = this.paper ??= this.glass.appendChild(Object.assign(document.createElement('canvas'), { className: 'n-line', width: 108, height: 70 })), x = c.getContext('2d'); this.room.dataset.show = 'line'; this.seen = true; x.clearRect(0, 0, 108, 70); this.trace(x, 54, 35, k);
    },
    trace(x, cx, cy, k = 1) { // evened out first, to one point for every pixel it passes
      const p = this.guest.w.line, xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), l = Math.min(...xs), t = Math.min(...ys), w = Math.max(...xs) - l, h = Math.max(...ys) - t, s = Math.min(82 / Math.max(w, 1), 46 / Math.max(h, 1)), q = p.map(([a, b]) => [cx + (a - l - w / 2) * s, cy + (b - t - h / 2) * s]), all = [];
      q.forEach((b, i) => { const a = q[Math.max(0, i - 1)], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let j = 1; j <= n; j++) all.push([Math.round(a[0] + (b[0] - a[0]) * j / n), Math.round(a[1] + (b[1] - a[1]) * j / n)]); }); all.length = Math.max(1, Math.round(k * all.length));
      const dot = (r) => ([a, b]) => { x.fillRect(a - r, b - r + 1, r * 2 + 1, r * 2 - 1); x.fillRect(a - r + 1, b - r, r * 2 - 1, r * 2 + 1); }, pen = k < 1 ? all.slice(-1) : []; // the pen is only there while it draws
      x.fillStyle = '#4b35c0'; all.forEach(dot(2)); pen.forEach(dot(4)); x.fillStyle = '#fff6df'; for (const [a, b] of all) x.fillRect(a - 1, b - 1, 3, 3); pen.forEach(dot(3));
    },

    // ── something to keep: their creature as big as the cat, the two of them side by side on the television, their line on the glass. Put together here, by the page:
    // 135 by 180 pixels of the art and each of them eight wide, three to four, because that is the tallest picture nobody crops
    develop() { this.picture().catch(() => { this.keep.hidden = true; }); }, // a drawing that never arrived: no picture, no key
    async picture() {
      const who = this.guest, get = async (n) => { const i = new Image(); i.src = `images/night-${n}.png`; await i.decode(); return i; }, [room, win, set, tail, cat, eyes, pupil, knob] = await Promise.all(['room', 'window', 'set', 'tail', 'cat', 'eyes', 'pupil', 'knob'].map(get)); await document.fonts?.load('149px "Jersey 10"').catch(() => {}); if (who !== this.guest) return;
      const W = 135, H = 180, S = 8, paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }, [small, x] = paper(W, H), [big, X] = paper(W * S, H * S), at = (i, l, t, w = i.width) => x.drawImage(i, 0, 0, w, i.height, l, t, w, i.height), flat = (c, ...r) => { x.fillStyle = c; x.fillRect(...r); };
      const L = -67, T = -89, LOW = 62, CAT = -19; x.translate(-L, -T); flat('#130830', L, T, W, H); at(room, -320, -190); at(win, 0, T + 3); flat('#150c40', -54, -35, 108, 70); this.trace(x, 0, 0); at(set, -61, -41); at(tail, CAT + 58, -45, 17); at(cat, CAT, -67, 68); at(eyes, CAT, -67); at(pupil, CAT + 7, -51); at(pupil, CAT + 24, -51); at(knob, 33, 37, 19);
      const B = CRITTER.body(who.w.line, 38, 36, 27), long = B.h > 26 ? 5 : 7, l = who.w.all, f = CRITTER.map(B, B.w < 22 && l.length > 2 ? [l[0], l[l.length - 1]] : l, long), [one, o] = paper(W, H), img = o.createImageData(W, H), px = new Uint32Array(img.data.buffer), mid = Math.round((-60 + CAT) / 2); // (one: the creature on a sheet of its own, because pixels set by hand would wipe out what is under them)
      CRITTER.stamp((a, b, v) => { if (a >= 0 && b >= 0 && a < W && b < H) px[b * W + a] = 0xff000000 | v[2] << 16 | v[1] << 8 | v[0]; }, f, mid - L - Math.round(B.w / 2 - B.cx), -42 - T - long - B.h + 1 + B.cy, 0, { mood: 'happy', x: 0, y: 0 }); o.putImageData(img, 0, 0); x.drawImage(one, L, T);
      flat('#16101c', L, LOW, W, 1); flat('#8866ff', L, LOW + 1, W, T + H - LOW - 1); X.drawImage(small, 0, 0, W * S, H * S);
      const down = LOW - T; X.fillStyle = '#16101c'; X.textAlign = 'center'; X.font = '149.333px "Jersey 10", sans-serif'; X.fillText('Made from one line', W * S / 2, (down + 14) * S, 1016); X.font = '74.667px "Jersey 10", sans-serif'; X.fillText('swaglordprime.github.io', W * S / 2, (down + 23) * S);
      const alt = 'Your creature and the black cat, side by side on the television. The line you drew is on the glass'; let show = big; big.setAttribute('role', 'img'); big.setAttribute('aria-label', alt);
      try { this.file = new File([await new Promise((ok, no) => big.toBlob((b) => b ? ok(b) : no(), 'image/png'))], 'one-line-creature.png', { type: 'image/png' }); URL.revokeObjectURL(this.url); show = new Image(W * S, H * S); show.alt = alt; show.src = this.url = URL.createObjectURL(this.file); } catch { this.file = null; } // a page inside somebody else's frame may not be allowed to: then it can be looked at
      const key = this.pt.$('[data-save]', this.el); this.photo.replaceChildren(show); key.hidden = !this.file; key.textContent = this.shares() ? 'Share or save' : 'Save the picture';
    },
    shares() { return !!this.file && matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [this.file] }); }, // on a phone: into the photos, or to somebody
    save() {
      const { file } = this; if (!file) return; if (this.shares()) return navigator.share({ files: [file] }).catch(() => {});
      Object.assign(document.createElement('a'), { href: this.url, download: file.name }).click();
    }
  };
})());
