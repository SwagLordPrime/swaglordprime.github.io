// The end. The red knob switches the last television off, and with it the room, the strip and the dial. Then two eyes open: the cat was never asleep.
// Whoever kept a part in the robot fight finds that robot here beside her, as small as she is. In the dark its eyes stay on: it gets up, turns the knob itself, and the set shows the part it kept.
// Whoever has none is sent to build her a friend, and sees it arrive.
PT.set('sign-off', (() => {
  const FLOOR = 71, KNOB = 32, CAT = [-10, -49], BED = -42, ARM = 15; // in pixels of the art, from the middle of the glass: what a robot stands on, how far right it can go, the point between the cat's eyes, the place beside her, and how far its own hand is from its middle
  const root = document.documentElement, tint = document.querySelector('meta[name=theme-color]'), wait = function* (s) { while (s > 0) s -= yield; };
  const START = ['That was everything.', 'The red knob turns the TV off.'], DARK = ['The red knob turns the TV on.'], ALONE = ['You could build it a friend.'], SHOWN = ['That’s the part you kept.'], FRIEND = ['The cat has a friend now.', 'The red knob turns the TV off.'];

  // ── the robot ── It wears what you kept. images/night-robot.png has a cell for each part (52 by 40, src/ch/robots/art.py), without eyes: those are lamps, and they stay on in the dark
  const KEPT = ['door', 'spring', 'cactus', 'arm', 'cat', 'bat', 'clock'], pic = (n) => Object.assign(new Image(), { src: `images/${n}.png` }); let bodies, icons;
  const kept = () => { try { const k = localStorage.getItem('primetime-robot'); return KEPT.includes(k) ? k : null; } catch { return null; } };
  function robot(part) {
    const el = document.createElement('canvas'); el.width = 52; el.height = 44; el.className = 'guest'; el.setAttribute('aria-hidden', 'true'); bodies ??= pic('night-robot'); icons ??= pic('robots-parts');
    const a = { el, part, x: 0, y: 0, light: 1, look: {}, pose: null, draw() {
      const g = el.getContext('2d'), { crouch = 0, up = 0, walk = 0 } = a.pose ?? {}, { mood, shut, x = 0, y = 0 } = a.look, cell = KEPT.indexOf(part) * 52, down = 2 + crouch - (walk ? 1 : 0), nod = a.low ? 2 : 0, F = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }, ink = '#1a1d29'; if (!bodies.complete) { bodies.addEventListener('load', () => a.draw(), { once: true }); return; }
      const bit = (sx, sy, w, h, dy) => g.drawImage(bodies, cell + sx, sy, w, h, sx, sy + dy, w, h); g.clearRect(0, 0, 52, 44); bit(0, 28, 26, 12, 2 - (up || walk === 1 ? 2 : 0)); bit(26, 28, 26, 12, 2 - (up || walk === 2 ? 2 : 0)); bit(0, 9, 52, 19, down); bit(0, 0, 52, 9, down + nod); // two legs, what is on them, and the head
      if (a.light < 1) { g.globalCompositeOperation = 'source-atop'; F(`rgb(2 1 10 / ${1 - a.light})`, 0, 0, 52, 44); g.globalCompositeOperation = 'source-over'; } const t = down + nod + 2, l = 21;
      if (shut) { F(ink, l + 1, t + 3, 3, 1); F(ink, l + 5, t + 3, 3, 1); } else if (mood === 'happy') for (const e of [l + 1, l + 5]) { F(ink, e + 1, t + 1, 1, 1); F(ink, e, t + 2, 1, 1); F(ink, e + 2, t + 2, 1, 1); } // asleep, or glad
      else { F(ink, l, t + 1, 9, 3); F(ink, l + 1, t, 3, 5); F(ink, l + 5, t, 3, 5); for (const e of [l + 1, l + 5]) { F('#ffe98a', e, t + 1, 3, 3); F(ink, e + 1 + x, t + 2 + (mood === 'scared' ? 0 : y), 1, 1); } }
    } }; return a;
  }

  return {
    mount(el, pt) {
      const $ = (s) => pt.$(s, el); Object.assign(this, { pt, el, room: $('.n-room'), knob: $('.n-knob'), eyes: $('.n-eyes'), glass: $('.n-show'), said: $('.third .line'), way: $('.third .main'), keep: $('.third [data-more="sign-off-keep"]'), photo: $('#sign-off-keep figure'), guest: null, story: null, off: false, seen: false });
      this.said.setAttribute('aria-live', 'polite'); this.room.addEventListener('click', (e) => { if (e.target.closest('.n-knob') || this.off) this.press(); }); // in the dark the whole room is the switch
      $('[data-save]').addEventListener('click', () => this.save()); this.way.addEventListener('click', () => { if (this.way.hash !== '#robots') return; this.waits = true; try { sessionStorage.setItem('pt.friend', '1'); } catch { /* then the yard doesn't know that she waits */ } }); this.reset();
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
      this.el.classList.toggle('awake', alone); this.way.hidden = shown; this.keep.hidden = !shown; this.way.textContent = alone ? 'Build one' : 'Back to the start'; this.way.setAttribute('href', alone ? '#robots' : '#card'); this.pt.seat(this.way.parentElement);
    },
    put(a = this.guest) { a.el.style.setProperty('--l', Math.round(a.x) - 26); a.el.style.setProperty('--t', Math.round(a.y) - 41); a.draw(); },
    face(x, y, more = {}) { const a = this.guest; a.look = { mood: 'calm', x, y, ...more }; a.draw(); },

    // ── how it is when somebody comes, and again after they have gone ──
    reset() {
      this.story = null; this.light(2); this.tv('on'); this.turn(false); this.lids(0); this.gaze(0, 0); this.seen = false; delete this.room.dataset.show; this.say(START);
      const part = kept(); this.guest?.el.remove(); this.guest = null; this.room.classList.toggle('two', !!part); if (!part) return;
      const a = this.guest = robot(part); Object.assign(a, { x: BED, y: -40, low: true, bed: true, look: { mood: 'sleep', shut: true } }); this.room.append(a.el); this.put(); if (this.waits && !this.pt.calm()) a.el.style.visibility = 'hidden'; // it is on its way
    },
    show() { this.reset(); }, leave() { this.reset(); },
    land() { if (this.guest?.part !== (kept() ?? undefined)) this.reset(); if (!this.guest) return; if (!this.waits) return; this.waits = false; if (this.pt.calm()) { this.say(FRIEND, 'friend'); this.develop(); } else this.story = this.arrive(); },
    frame(el, pt, { dt, f }) { if (this.off && f < 0.95) return this.reset(); if (this.story?.next(dt).done) this.story = null; }, // swiped away in the dark: the light is back at once
    press() { this.pt.sfx('thud'); this.turn(!this.off); if (this.pt.calm()) this.still(); else this.story = this.off ? this.out() : this.on(); },
    still() { // without motion: where each of the two stories ends
      const a = this.guest, off = this.off; this.tv(off ? 'off' : 'on'); this.light(off ? 0 : a ? 1 : 2, off ? 0 : 2); this.lids(off ? 2 : 0); this.gaze(0, 0); if (a) { a.light = off ? 0.14 : 1; this.face(0, 0, { shut: !off, mood: off ? 'calm' : 'sleep' }); if (!off) this.line(1); }
      if (off) { this.say(a ? DARK : ALONE, a ? '' : 'alone'); this.el.classList.add('awake'); } else if (a) { this.say(SHOWN, 'shown'); this.develop(); } else this.say(START);
    },

    // ── somebody built her a friend ── It comes in along the floor, looks up, and she looks down. One jump, and there are two of them
    *arrive() {
      const { pt } = this, a = this.guest, bed = a.x, o = this.room.getBoundingClientRect(), g = this.glass.getBoundingClientRect(), edge = (o.left - g.left - g.width / 2) / pt.dot - 26, stop = bed + 7, from = Math.round(edge); Object.assign(a, { x: from, y: FLOOR, low: false, bed: false, pose: null }); this.face(1, 0); this.put(); a.el.style.visibility = ''; yield* wait(0.3);
      for (let gone = 0; gone < stop - from;) { gone = Math.min(stop - from, gone + (pt.wide ? 150 : 84) * (yield)); a.x = from + gone; a.pose = { walk: 1 + Math.floor(gone / 6) % 2 }; this.put(); } a.pose = null; this.put(); yield* wait(0.2); this.face(0, -1);
      yield* wait(0.25); this.lids(1); this.watch(a.x, a.y); yield* wait(0.08); this.lids(2); pt.sfx('tick'); yield* wait(0.7); a.pose = { crouch: 3 }; this.put(); yield* wait(0.12); pt.sfx('boing'); yield* this.leap(bed, -40, 125, 760); a.pose = { crouch: 3 }; this.put(); pt.sfx('thud'); this.say(FRIEND, 'friend'); this.develop(); yield* wait(0.1);
      a.pose = null; this.face(1, 0, { mood: 'happy' }); this.gaze(-2, 0); yield* wait(1); this.gaze(0, 0); yield* wait(0.5); this.lids(1); yield* wait(0.1); this.lids(0); yield* wait(0.5); a.low = true; a.bed = true; this.face(0, 0); yield* wait(0.7); this.face(0, 0, { mood: 'sleep', shut: true });
    },

    // ── lights out ──
    *out() {
      const { pt } = this, a = this.guest; if (a && !a.bed) { a.y = FLOOR; a.pose = null; this.put(); } this.el.classList.remove('awake'); this.tv('slit'); yield* wait(0.05); this.tv('line'); this.light(1); if (a) { a.light = 0.5; a.draw(); } yield* wait(0.08); this.tv('dot'); yield* wait(0.1); this.light(0); this.lids(0); if (a) { a.light = 0.14; this.face(0, 0, { shut: true }); } yield* wait(0.12); this.tv('off'); this.say(DARK);
      yield* wait(1.1); this.gaze(0, 0); this.lids(1); yield* wait(0.1); this.lids(2); pt.sfx('tick'); yield* wait(0.9); // nothing at all, and then
      if (!a) { for (const [x, s] of [[-2, 0.55], [2, 0.65], [0, 0.6]]) { this.gaze(x, 0); yield* wait(s); } yield* this.blink(); this.say(ALONE, 'alone'); return yield* this.idle(); }
      if (a.low) { this.face(0, 0); pt.sfx('tick'); yield* wait(0.55); this.watch(a.x, a.y - 34); this.face(a.x < CAT[0] ? 1 : -1, a.bed ? 0 : -1); yield* wait(0.85); this.gaze(0, 0); this.face(0, 0); yield* wait(0.8); yield* this.blink(); }
      yield* this.fetch();
    },
    *blink() { for (const [n, s] of [[1, 0.07], [0, 0.1], [1, 0.07], [2, 0.25]]) { this.lids(n); yield* wait(s); } },
    *idle() { // she looks at whoever is there
      for (let next = 2.5; ;) { next -= yield; if (next < 0) { yield* this.blink(); next = 2 + Math.random() * 4; } const { point: p, dot: d } = this.pt; if (p.h < 0.05) continue; const o = this.eyes.getBoundingClientRect(); this.watch(CAT[0] + (p.x * this.pt.width - o.left) / d - 18, CAT[1] + (p.y * innerHeight - o.top) / d - 18); }
    },
    *leap(x1, y1, up, g = 640) { // a little up, and down
      const a = this.guest, x0 = a.x, y0 = a.y, v = Math.sqrt(2 * g * up), T = (v + Math.sqrt(v * v + 2 * g * (y1 - y0))) / g; a.low = false; a.pose = { up: 1 };
      for (let t = 0; t < T;) { t += yield; const k = Math.min(1, t / T); a.x = x0 + (x1 - x0) * k; a.y = k === 1 ? y1 : y0 - v * t + g * t * t / 2; this.put(); this.watch(a.x, a.y - 34); } a.pose = null; this.put();
    },
    *fetch() { // it gets up, goes to the knob and turns it
      const { pt } = this, a = this.guest, goal = KNOB - ARM; a.low = false; a.pose = { crouch: 1 }; this.face(1, a.bed ? 1 : 0); yield* wait(0.3);
      if (a.bed) { a.bed = false; yield* this.leap(a.x + 5, FLOOR, 7); a.pose = { crouch: 3 }; this.face(1, 0); pt.sfx('thud'); yield* wait(0.18); }
      const from = a.x, way = Math.sign(goal - from), long = Math.abs(goal - from); for (let gone = 0; gone < long;) { gone = Math.min(long, gone + 46 * (yield)); a.x = from + way * gone; a.pose = { walk: 1 + Math.floor(gone / 5) % 2 }; this.put(); this.watch(a.x, a.y - 34); }
      a.pose = null; this.face(1, -1); yield* wait(0.45); const x = a.x, y = a.y; let hit = false;
      for (let t = 0; t < 0.36;) { t += yield; const k = Math.min(1, t / 0.36), up = 4 * k * (1 - k); a.x = x + 4 * up; a.y = y - 13 * up; a.pose = up > 0.1 ? { up: 1 } : null; this.put(); if (k > 0.5 && !hit) { hit = true; pt.sfx('thud'); this.turn(false); } } // a hop against it
      yield* wait(0.12); yield* this.air(true); this.say(SHOWN, 'shown'); this.face(-1, -1, { mood: 'happy' }); this.watch(0, 0); for (let t = 0; t < 1.5;) { t += yield; this.line(Math.min(1, t / 1.5)); }
      pt.sfx('ding'); yield* wait(1.4); this.gaze(0, 0); yield* wait(0.6); this.lids(1); yield* wait(0.12); this.lids(0); yield* wait(1.1); a.low = true; this.face(-1, -1); yield* wait(1.3); this.face(0, 0, { mood: 'sleep', shut: true });
    },

    // ── and on again ──
    *air(line) { const a = this.guest; this.tv('dot'); this.pt.sfx('zap'); yield* wait(0.07); this.tv('line'); this.light(1); yield* wait(0.07); this.tv('slit'); if (line) { this.line(0); this.develop(); } this.light(this.seen ? 1 : 2, 2); if (a) { a.light = 1; a.draw(); } yield* wait(0.06); this.tv('on'); },
    *on() { // by hand, before anybody got there: caught
      const a = this.guest; this.el.classList.remove('awake'); if (a) { a.pose = null; this.face(0, 0, { mood: a.low ? 'calm' : 'scared' }); } yield* this.air(); this.say(this.seen ? SHOWN : START, this.seen ? 'shown' : ''); this.gaze(0, 0);
      if (a && !a.low && !a.bed && a.y < FLOOR) yield* this.leap(a.x, FLOOR, 0.1); yield* wait(0.7); this.lids(1); yield* wait(0.1); this.lids(0); if (!a) return; if (!a.low) { yield* wait(0.8); a.low = true; a.draw(); } yield* wait(0.5); this.face(0, 0, { mood: 'sleep', shut: true });
    },

    // ── the part it kept, twice as large, row by row, the way a television draws ──
    line(k) {
      const c = this.paper ??= this.glass.appendChild(Object.assign(document.createElement('canvas'), { className: 'n-line', width: 108, height: 70 })), x = c.getContext('2d'); this.room.dataset.show = 'line'; this.seen = true; x.clearRect(0, 0, 108, 70); this.part(x, 54, 35, k);
    },
    part(x, cx, cy, k = 1) { const n = Math.round(30 * k); x.imageSmoothingEnabled = false; if (n) x.drawImage(icons, KEPT.indexOf(this.guest.part) * 30, 0, 30, n, cx - 30, cy - 30, 60, n * 2); if (k < 1) { x.fillStyle = '#fff6df'; x.fillRect(cx - 54, cy - 30 + n * 2, 108, 2); } },

    // ── something to keep: the robot and the cat, side by side on the television, the part it kept on the glass. Put together here, by the page:
    // 135 by 180 pixels of the art and each of them eight wide, three to four, because that is the tallest picture nobody crops
    develop() { this.picture().catch(() => { this.keep.hidden = true; }); }, // a drawing that never arrived: no picture, no key
    async picture() {
      const who = this.guest, get = async (n) => { const i = new Image(); i.src = `images/night-${n}.png`; await i.decode(); return i; }, [room, win, set, tail, cat, eyes, pupil, knob] = await Promise.all(['room', 'window', 'set', 'tail', 'cat', 'eyes', 'pupil', 'knob'].map(get)); await Promise.all([bodies.decode(), icons.decode()]); await document.fonts?.load('149px "Jersey 10"').catch(() => {}); if (who !== this.guest) return;
      const W = 135, H = 180, S = 8, paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }, [small, x] = paper(W, H), [big, X] = paper(W * S, H * S), at = (i, l, t, w = i.width) => x.drawImage(i, 0, 0, w, i.height, l, t, w, i.height), flat = (c, ...r) => { x.fillStyle = c; x.fillRect(...r); };
      const L = -67, T = -89, LOW = 62, CAT = -19; x.translate(-L, -T); flat('#130830', L, T, W, H); at(room, -320, -190); at(win, 0, T + 3); flat('#8866ff', -54, -35, 108, 70); this.part(x, 0, 0); at(set, -61, -41); at(tail, CAT + 58, -45, 17); at(cat, CAT, -67, 68); at(eyes, CAT, -67); at(pupil, CAT + 7, -51); at(pupil, CAT + 24, -51); at(knob, 33, 37, 19);
      const own = robot(who.part); own.look = { mood: 'happy' }; own.draw(); x.drawImage(own.el, Math.round((-60 + CAT) / 2) - 26, -82);
      flat('#16101c', L, LOW, W, 1); flat('#8866ff', L, LOW + 1, W, T + H - LOW - 1); X.drawImage(small, 0, 0, W * S, H * S);
      const down = LOW - T; X.fillStyle = '#16101c'; X.textAlign = 'center'; X.font = '149.333px "Jersey 10", sans-serif'; X.fillText('Built from leftovers', W * S / 2, (down + 14) * S, 1016); X.font = '74.667px "Jersey 10", sans-serif'; X.fillText('swaglordprime.github.io', W * S / 2, (down + 23) * S);
      const alt = 'Your robot and the black cat, side by side on the television. The part it kept is on the glass'; let show = big; big.setAttribute('role', 'img'); big.setAttribute('aria-label', alt);
      try { this.file = new File([await new Promise((ok, no) => big.toBlob((b) => b ? ok(b) : no(), 'image/png'))], 'cat-and-robot.png', { type: 'image/png' }); URL.revokeObjectURL(this.url); show = new Image(W * S, H * S); show.alt = alt; show.src = this.url = URL.createObjectURL(this.file); } catch { this.file = null; } // a page inside somebody else's frame may not be allowed to: then it can be looked at
      const key = this.pt.$('[data-save]', this.el); this.photo.replaceChildren(show); key.hidden = !this.file; key.textContent = this.shares() ? 'Share or save' : 'Save the picture';
    },
    shares() { return !!this.file && matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [this.file] }); }, // on a phone: into the photos, or to somebody
    save() {
      const { file } = this; if (!file) return; if (this.shares()) return navigator.share({ files: [file] }).catch(() => {});
      Object.assign(document.createElement('a'), { href: this.url, download: file.name }).click();
    }
  };
})());
