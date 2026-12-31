// Your Leftovers Fight Back. Three parts drop into the yard. You keep one, you crush one, and the last one goes to the other robot: that is the whole joke. Then they fight, blow by blow,
// by the game's own rules (tap/play/robots.html), only shorter: one turn instead of twelve. If nobody touches it, it plays one turn by itself.
PT.set('robots', (() => {
  // where everything is on its sheet (images/robots.png for a phone, robots-wide.png for a computer), how large, and how far from the spot between its feet: art.py prints this
  const AT = {'s':{'o-':[0,0,44,68,-23,-68],'o-door':[44,0,51,68,-30,-68],'o-spring':[95,0,54,68,-23,-68],'o-cactus':[149,0,44,68,-23,-68],'o-arm':[193,0,52,68,-23,-68],'o-cat':[0,68,44,68,-23,-68],'o-bat':[44,68,44,68,-23,-68],'o-clock':[88,68,44,68,-23,-68],'frame':[132,68,37,59,-18,-61],'y-':[169,68,42,57,-21,-57],'y-door':[0,136,51,57,-30,-57],'y-spring':[51,136,52,57,-21,-57],'y-cactus':[103,136,42,57,-21,-57],'y-arm':[145,136,50,57,-21,-57],'y-cat':[195,136,42,57,-21,-57],'y-bat':[0,193,42,57,-21,-57],'y-clock':[42,193,42,57,-21,-57],'posts':[84,193,27,48,-13,-55],'jaw':[111,193,23,44,-11,-77],'y!mad':[134,193,16,10,-8,-55],'o!glad':[150,193,15,10,-8,-56],'o!mad':[165,193,14,10,-8,-56],'y!glad':[179,193,14,9,-7,-54],'y!ouch':[193,193,14,9,-7,-54],'o!ouch':[207,193,15,9,-8,-56]},'l':{'o-':[0,0,67,103,-35,-103],'o-door':[67,0,78,103,-46,-103],'o-spring':[145,0,82,103,-35,-103],'o-cactus':[227,0,67,103,-35,-103],'o-arm':[294,0,80,103,-35,-103],'o-cat':[0,103,67,103,-35,-103],'o-bat':[67,103,67,103,-35,-103],'o-clock':[134,103,67,103,-35,-103],'frame':[201,103,56,88,-28,-92],'y-':[257,103,64,87,-32,-87],'y-door':[321,103,78,87,-46,-87],'y-spring':[0,206,79,87,-32,-87],'y-cactus':[79,206,64,87,-32,-87],'y-arm':[143,206,77,87,-32,-87],'y-cat':[220,206,64,87,-32,-87],'y-bat':[284,206,64,87,-32,-87],'y-clock':[0,293,64,87,-32,-87],'posts':[64,293,41,71,-21,-83],'jaw':[105,293,35,66,-18,-117],'o!glad':[140,293,22,15,-12,-85],'o!ouch':[162,293,22,15,-12,-85],'o!mad':[184,293,21,15,-11,-85],'y!glad':[205,293,22,14,-11,-83],'y!ouch':[227,293,22,14,-11,-83],'y!mad':[249,293,24,14,-12,-83]}};
  // what it is called, what it does, the colour of its cube, and what Oops says when it gets it
  const PARTS = {
    door: ['Door', 'Blocks 1', '#36a3e8', 'Is this the front or the back?'], spring: ['Fist', '1st hit x2', '#ee3b32', 'It keeps going off by itself.'], cactus: ['Cactus', 'Hurts back', '#3da052', 'Give me a hug.'], arm: ['Arm', '+1 hit', '#ffc22e', 'I needed a hand.'],
    cat: ['Cat', 'Hangs on', '#3a3d52', 'It followed me home.'], bat: ['Battery', '+5 health', '#7b57e0', 'I feel so alive.'], clock: ['Clock', '3rd hit x2', '#8a5a34', 'There is a bird in my chest.'],
  }, ICON = Object.keys(PARTS);
  const DROPS = [['door', 'spring', 'cactus'], ['arm', 'cat', 'door'], ['clock', 'bat', 'cactus']], HELLO = ['Hello. I already lost a screw.', 'Sorry in advance.', 'Sorry in advance. Again.'];
  const BLAME = { door: 'Your door stopped your punches.', spring: 'Your fist did that.', cactus: 'Your cactus did that.', arm: 'Your arm did that.', cat: 'Your cat saved it.', bat: 'Your battery kept it going.', clock: 'Your clock did that.' };
  const INK = '#1a1d29', R = Math.random, TAU = Math.PI * 2, STEPS = 640, pic = (n) => Object.assign(new Image(), { decoding: 'async', src: `images/robots${n}.png` });
  const FONT = { 0: 'e999e', 1: '26227', 2: 'e12cf', 3: 'e161e', 4: '99f11', 5: 'f8e1e', 6: '68e96', 7: 'f1244', 8: '69696', 9: '6971e', '-': '00f00' }; // five rows of four dots each
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ── the rules ── A robot has health and a hit, and what it wears changes them. Oops trips: its second swing, and every third after that, goes into itself at half strength, and each blow it feels makes it hit harder
  const full = (b) => b.health + (b.part === 'bat' ? 5 : b.part === 'door' ? 2 : b.part === 'cactus' ? 1 : 0);
  function bout(kept, gave) {
    const two = [{ health: 12, hit: 2, part: kept }, { health: 9, hit: 2, part: gave }], wears = (i, p) => two[i].part === p, hp = two.map(full), log = [], fist = [wears(0, 'spring'), wears(1, 'spring')], lives = [wears(0, 'cat'), wears(1, 'cat')]; let mad = 0;
    for (let n = 1; hp[0] > 0 && hp[1] > 0; n++) {
      const s = n % 2 ? 0 : 1, nth = Math.ceil(n / 2), self = s === 1 && nth % 3 === 2, t = self ? 1 : 1 - s, bird = wears(s, 'clock') && nth % 3 === 0, twice = fist[s] || bird; let hurt = Math.max(1, two[s].hit + wears(s, 'arm') + (s ? mad : 0) - wears(t, 'door'));
      if (fist[s]) { hurt *= 2; fist[s] = false; } if (self) hurt = Math.ceil(hurt / 2); if (bird) hurt *= 2; hp[t] -= hurt; const prick = wears(t, 'cactus') ? 1 : 0; hp[s] -= prick; if (t) mad = Math.min(3, mad + 1);
      let saved = -1; for (const i of [0, 1]) if (hp[i] <= 0 && lives[i]) { hp[i] = 1; lives[i] = false; saved = i; }
      log.push({ s, t, self, hurt, twice, prick, saved, hp: [...hp] });
    }
    return { log, of: two.map(full), won: hp[0] > 0 };
  }

  return {
    bout, DROPS, // for the test, and for still.mjs
    mount(el, pt) {
      const { $ } = pt; Object.assign(this, { pt, el, pic: $('.pic', el), lot: $('.lot', el), can: $('.lot canvas', el), air: $('.air', el), desk: $('.desk', el), ask: $('.ask', el), drop: $('.drop', el), talk: $('.talk', el), rows: pt.$$('.bars p', el), note: $('.note', el), won: $('.won', el), how: $('.how', el), again: $('[data-again]', el), cat: $('[data-cat]', el), news: $('[role=status]', el) });
      this.g = this.can.getContext('2d'); this.a = this.air.getContext('2d'); this.icons = pic('-parts'); this.icons.addEventListener('load', () => this.draw()); this.sheets = {}; this.tints = {};
      this.drop.addEventListener('click', (e) => { const k = e.target.closest('.part'); if (k) this.pick([...this.drop.children].indexOf(k), true); });
      this.again.addEventListener('click', () => { pt.sfx('tick'); this.touched = true; this.round = (this.round + 1) % DROPS.length; const kept = document.activeElement === this.again; this.lay(); if (pt.calm()) this.draw(); else this.busy = this.enter(); if (kept) this.drop.firstElementChild.focus({ preventScroll: true }); this.news.textContent = this.spoken(); });
      this.cat.addEventListener('click', () => { try { sessionStorage.removeItem('pt.friend'); } catch { /* it never was there */ } });
      new ResizeObserver(() => { this.fit(); this.draw(); }).observe(this.lot); this.fit(); this.open();
    },
    pics() { const z = this.pt.wide ? 'l' : 's'; if (!this.sheets[z]) { const add = z === 'l' ? '-wide' : '', s = this.sheets[z] = { all: pic(add), yard: pic(`-yard${add}`) }; for (const i of [s.all, s.yard]) i.addEventListener('load', () => this.draw()); } this.at = AT[z]; this.z = z; Object.assign(this, this.sheets[z]); },
    fit() { // in dots: how much room there is, where the ground begins, and where everybody stands. On a phone the cards lie on the ground in front of them, on a computer to their left
      const { pt, lot, can, air } = this, d = pt.dot, W = Math.ceil(lot.clientWidth / d - 0.02), H = Math.round(lot.clientHeight / d); if (W < 60 || H < 60) return; this.pics(); this.W = W; this.H = H; const tall = !pt.wide && H >= 166;
      for (const c of [can, air]) { if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.style.width = `${W * d}px`; c.style.height = `${H * d}px`; }
      this.pic.classList.toggle('tall', tall); const right = (this.desk.offsetLeft + this.desk.offsetWidth) / d, gy = this.gy = H - (pt.wide ? Math.round(pt.clamp(H * 0.13, 18, 28)) : Math.round(this.desk.offsetHeight / d) + 5); this.pic.classList.toggle('short', !pt.wide && gy < 100); this.pic.style.setProperty('--sign', pt.clamp(gy - 104, -3, 8));
      this.cx = pt.wide ? Math.round(Math.min(W - 84, Math.max(W * 0.7, right + 88))) : W >> 1; this.off = pt.wide ? 50 : Math.round(pt.clamp(W * 0.25, 31, 46)); this.low = pt.wide ? 26 : 17; const oops = W - this.cx - this.off; this.talk.style.setProperty('--right', pt.wide ? oops - 24 : (W - 111) >> 1); this.talk.style.setProperty('--tail', pt.wide ? 18 : oops - ((W - 111) >> 1) - 3); this.sky(); this.pebbles = []; let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < W * (H - gy) / 170; i++) this.pebbles.push([Math.floor(r() * W), gy + 5 + Math.floor(r() * (H - gy - 6)), 2 + Math.floor(r() * 4)]);
    },
    sky() { // for each dot of it: which way it lies from the sun, and its colour in a ray and between two
      const { W, gy, cx } = this, n = W * gy, hex = (c) => 0xff000000 | parseInt(c.slice(5), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16), r0 = this.pt.wide ? 60 : 40, sy = gy - r0 * 0.62, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; this.way = new Uint16Array(n); this.ray = new Uint32Array(n); this.gap = new Uint32Array(n);
      for (let y = 0; y < gy; y++) for (let x = 0; x < W; x++) { const i = y * W + x, u = x - cx + 0.5, v = y - sy + 0.5, r = Math.hypot(u, v), b = (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16, far = this.pt.clamp((r - r0) / (r0 * 2.6)); this.way[i] = Math.floor((Math.atan2(v, u) / TAU + 1) * STEPS) % STEPS; const sun = r < r0 ? '#effbff' : r < r0 + 5 ? '#c4f1ff' : ''; this.ray[i] = hex(sun || (b > far ? '#93e6ff' : '#6fdcff')); this.gap[i] = hex(sun || (b > far * 1.3 ? '#55d4ff' : '#33ccff')); }
      this.back = this.g.createImageData(W, gy); this.dots = new Uint32Array(this.back.data.buffer);
    },

    // ── one turn ──
    open() { this.round = 0; this.touched = false; Object.assign(this, { t: 0, acc: 0, spin: 0, wait: 4.2, pan: 0 }); this.lay(); },
    lay() { // three parts, two bare robots
      this.bots = [0, 1].map(() => ({ part: '', x: 0, y: 0, mood: 'ok', flash: 0, gone: false })); Object.assign(this, { busy: null, hold: 0, next: null, kept: '', crushed: '', gave: '', shake: 0, jaw: 0, inside: '', flat: false, cube: null, flying: [], sparks: [], stars: [], counts: [], bits: [] }); this.quiet();
      this.drop.replaceChildren(...DROPS[this.round].map((id) => { const k = document.createElement('button'), i = document.createElement('i'), b = document.createElement('b'), e = document.createElement('em'); k.type = 'button'; k.className = 'part pxb'; i.style.setProperty('--n', ICON.indexOf(id)); b.textContent = PARTS[id][0]; e.textContent = PARTS[id][1]; k.append(i, b, e); return k; })); this.say('keep', 'Keep one.');
    },
    say(at, words) { this.desk.dataset.at = this.stage = at; if (words) this.ask.textContent = words; },
    spoken() { return `Keep one: ${DROPS[this.round].map((id) => PARTS[id].slice(0, 2).join(', ')).join('; ')}.`; },
    tell(words, up = 0) { const { talk, pt, H, gy } = this; talk.textContent = words; talk.classList.toggle('up', !pt.wide); if (pt.wide) talk.style.setProperty('--over', H - gy + 104 - up); else if (this.stage !== 'give') return; talk.classList.add('on'); }, // on a phone there is only room for it where the cards were
    quiet() { this.talk.classList.remove('on'); },
    pick(n, mine) {
      const k = this.drop.children[n]; if (!k || k.disabled || !/keep|crush/.test(this.stage)) return; if (mine) this.touched = true; if (this.busy) { this.next = n; return; } const { pt } = this, id = DROPS[this.round][n], here = document.activeElement === k; pt.sfx('tick'); k.disabled = true; // (a quick thumb: its card waits its turn)
      if (this.stage === 'keep') { this.kept = id; if (pt.calm()) { k.classList.add('gone'); this.bots[0].part = id; this.bots[0].mood = 'glad'; this.say('crush', 'Crush one.'); this.draw(); } else this.busy = this.take(k, id); this.news.textContent = `You keep the ${PARTS[id][0].toLowerCase()}. Now crush one.`; if (here) this.drop.querySelector('.part:not(:disabled)')?.focus({ preventScroll: true }); return; }
      this.crushed = id; const last = this.drop.querySelector('.part:not(:disabled)'); this.gave = DROPS[this.round][[...this.drop.children].indexOf(last)]; last.disabled = true; this.end = bout(this.kept, this.gave); this.focus = here;
      if (pt.calm()) { this.bots[1].part = this.gave; this.finish(); this.draw(); } else this.busy = this.crush(k, id, last);
    },

    // what happens, as a list of moments: each yield is how long to hold it
    spot(k) { const d = this.pt.dot, a = k.firstElementChild.getBoundingClientRect(), o = this.can.getBoundingClientRect(); return [Math.round((a.left + a.width / 2 - o.left) / d), Math.round((a.top + a.height / 2 - o.top) / d)]; },
    home(i) { return this.cx + (i ? this.off : -this.off); }, chest() { return this.gy - (this.pt.wide ? 48 : 32); },
    *throw(id, [x0, y0], [x1, y1], s, turns = 4) { const f = { id, x: x0, y: y0, q: 0 }; this.flying.push(f); const n = Math.round(s / 0.034), up = 16 + Math.abs(y1 - y0) * 0.3; for (let i = 1; i <= n; i++) { const k = i / n; f.x = Math.round(x0 + (x1 - x0) * k); f.y = Math.round(y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * up); f.q = Math.floor(k * turns) % 4; yield 0.034; } this.flying.splice(this.flying.indexOf(f), 1); },
    *enter() { // the parts fall out of the sky, one after the other, each onto its card
      const cards = [...this.drop.children]; for (const k of cards) k.classList.add('out'); yield 0.12; let n = 0;
      for (const k of cards) { const id = DROPS[this.round][n++], [x, y] = this.spot(k), f = { id, x, y: -18, q: 0 }; this.flying.push(f); for (let v = 5; f.y < y; v += 1.6) { f.y = Math.min(y, Math.round(f.y + v)); f.q = Math.floor((y - f.y) / 40) % 4; yield 0.02; } this.pt.sfx('key'); this.jolt(1); this.puff(x, y + 14, 6); for (const h of [-3, -5, -4, -2, 0]) { f.y = y + h; yield 0.022; } this.jolt(0); this.flying.splice(this.flying.indexOf(f), 1); k.classList.remove('out'); yield 0.05; }
      yield 0.2; this.tell(HELLO[this.round]);
    },
    *bolt(i, id) { // it holds, with a bang
      const b = this.bots[i], x = this.home(i), y = this.chest(); b.part = id; b.flash = 1; b.mood = 'glad'; this.pt.sfx('gavel'); this.burst(x + (i ? 4 : -4), y, 14); this.stars.push({ x, y, t: 0, r: this.pt.wide ? 17 : 12 }); this.jolt(1); yield 0.05; this.jolt(0); b.flash = 0; for (const h of [-3, -5, -6, -5, -3, 0, -2, -3, -2, 0]) { b.y = h; yield 0.03; }
    },
    *take(k, id) { const from = this.spot(k); k.classList.add('gone'); this.quiet(); yield* this.throw(id, from, [this.home(0), this.chest()], 0.4); yield* this.bolt(0, id); this.say('crush', 'Crush one.'); this.bots[0].mood = 'ok'; },
    *crush(k, id, last) {
      const from = this.spot(k), deep = this.pt.wide ? 33 : 21, mouth = [this.cx, this.gy - (this.pt.wide ? 36 : 24)]; k.classList.add('gone'); this.quiet(); this.say('give', 'Oops gets this.'); last.classList.add('last'); yield* this.throw(id, from, mouth, 0.36); this.inside = id; this.pt.sfx('pop'); yield 0.16;
      for (const j of [0.2, 0.62, 1]) { this.jaw = Math.round(deep * j); yield 0.024; } this.flat = true; this.pt.sfx('door'); this.jolt(2); this.burst(this.cx, this.gy - 10, 26, PARTS[id][2]); this.puff(this.cx - 14, this.gy, 5); this.puff(this.cx + 14, this.gy, 5); yield 0.05; this.jolt(-1); yield 0.05; this.jolt(1); yield 0.04; this.jolt(0); yield 0.2;
      this.inside = ''; this.flat = false; const rest = this.gy - (this.pt.wide ? 13 : 9); this.cube = { x: this.cx, y: rest, c: PARTS[id][2] }; for (const [j, h] of [[0.8, 0], [0.6, 3], [0.4, 5], [0.2, 4], [0, 2], [0, 0]]) { this.jaw = Math.round(deep * j); this.cube.y = rest - h; yield 0.034; } this.pt.sfx('key'); yield 0.16;
      const to = this.spot(last); last.classList.add('gone'); this.pt.sfx('boing'); yield* this.throw(this.gave, to, [this.home(1), this.chest()], 0.5, 6); yield* this.bolt(1, this.gave); this.tell(PARTS[this.gave][3]); yield 1.5; yield* this.fight();
    },
    bars(hp) { [0, 1].forEach((i) => { const of = this.end.of[i], n = Math.max(0, hp[i]), row = this.rows[i]; row.querySelector('i > i').style.setProperty('--n', Math.round(72 * n / of)); row.lastElementChild.textContent = n; row.classList.toggle('low', n / of <= 0.3); }); },
    *fight() {
      const { end, bots, pt } = this, quick = end.log.length > 8 ? 0.72 : 1, reach = Math.round(this.off * (pt.wide ? 0.62 : 0.5)); this.quiet(); this.bars(end.of); this.note.textContent = 'Fight!'; this.say('fight'); bots[0].mood = bots[1].mood = 'mad'; pt.sfx('ding'); for (const x of [2, 4, 6]) { bots[0].x = x; bots[1].x = -x; yield 0.05; } yield 0.3;
      for (const b of end.log) {
        const by = bots[b.s], at = bots[b.t], way = b.s ? -1 : 1, base = 6 * way, high = pt.wide ? 56 : 38; by.mood = at.mood = 'mad'; for (const x of [-2, -4]) { by.x = base + x * way; yield 0.04 * quick; }
        if (b.self) { for (const y of [-4, -8, -6]) { by.y = y; yield 0.03; } } else for (const k of [0.4, 0.8, 1]) { by.x = base + Math.round(reach * k) * way; by.y = -Math.round(Math.sin(k * 2.4) * 4); yield 0.024; }
        by.y = 0; at.flash = 1; at.mood = 'ouch'; pt.sfx(b.twice ? 'gavel' : 'thud'); const hx = this.home(b.t) + at.x + (b.self ? 0 : -way * 6), hy = this.gy - high; this.stars.push({ x: hx, y: hy, t: 0, r: (pt.wide ? 15 : 10) + (b.twice ? 5 : 0) }); this.burst(hx, hy, b.twice ? 22 : 12); const over = (i) => this.gy - (pt.wide ? [104, 100] : [70, 67])[i]; this.counts = this.counts.filter((c) => c.i !== b.t && !(b.prick && c.i === b.s)); this.counts.push({ i: b.t, x: this.home(b.t) + at.x - (b.t ? 4 : 0), y: over(b.t), t: 0, s: `-${b.hurt}`, c: b.t ? '#ffd93b' : '#ff6a5c' }); if (b.prick) this.counts.push({ i: b.s, x: this.home(b.s) + by.x, y: over(b.s), t: -0.12, s: '-1', c: '#8df29b' });
        this.note.textContent = b.self ? 'Oops hits itself.' : b.saved >= 0 ? 'The cat hangs on!' : b.twice ? (by.part === 'clock' ? 'Cuckoo! Double.' : 'Double!') : b.prick ? 'Ouch. Cactus.' : ''; this.bars(b.hp); this.jolt(b.twice ? 2 : 1); yield 0.045; at.flash = 0; this.jolt(0); if (!b.self) for (const x of [4, 6, 5]) { at.x = (b.t ? -6 : 6) + x * way; yield 0.03; }
        yield (b.self || b.saved >= 0 ? 0.34 : 0.1) * quick; for (const k of [0.6, 0.25, 0]) { if (!b.self) { by.x = base + Math.round(reach * k) * way; at.x = (b.t ? -6 : 6) + Math.round(5 * k) * way; } yield 0.03; } at.mood = 'mad'; yield 0.13 * quick;
      }
      const lost = end.won ? 1 : 0, b = bots[1 - lost]; yield 0.12; this.crumble(lost); pt.sfx('door'); this.jolt(3); yield 0.05; this.jolt(-2); yield 0.05; this.jolt(1); yield 0.05; this.jolt(0); yield 0.5; this.finish(); pt.sfx(end.won ? 'right' : 'buzz'); if (this.focus) this.again.focus({ preventScroll: true });
      for (let i = 0; i < 3; i++) for (const h of [-4, -8, -10, -10, -8, -4, 0]) { b.y = h; yield 0.034; } if (!this.touched) { yield 0.4; for (const y of [2, 3, 2, 0]) { this.again.style.translate = y ? `0 calc(${-y} * var(--dot))` : ''; yield 0.05; } }
    },
    finish() { // who won, and why
      const { end, bots, pt } = this, w = end.won, left = end.log[end.log.length - 1].hp[w ? 0 : 1], other = bout(this.kept, this.crushed), low = (id) => PARTS[id][0].toLowerCase(), calm = pt.calm(); bots[w ? 0 : 1].mood = 'glad'; bots[w ? 0 : 1].x = 0; if (calm) bots[w ? 1 : 0].mood = 'ouch';
      this.won.textContent = w ? 'You win!' : 'Oops wins.'; this.how.textContent = w ? (other.won ? `You had ${left} health left.` : `Good thing you crushed the ${low(this.crushed)}.`) : `${BLAME[this.gave]}${other.won ? ' Next time, crush it.' : ''}`; this.say('over'); if (!calm) this.tell(w ? 'Can I keep the parts?' : 'Was that your best robot?', w ? 74 : 0); if (this.touched || calm) this.news.textContent = `${this.won.textContent} ${this.how.textContent}`; if (calm && this.focus) this.again.focus({ preventScroll: true });
      if (this.touched) try { localStorage.setItem('primetime-robot', this.kept); this.cat.hidden = !sessionStorage.getItem('pt.friend'); } catch { /* then the cat stays alone */ } // it sits beside her at the end (src/ch/sign-off)
    },

    // ── what flies about ──
    jolt(n) { this.shake = n; },
    burst(x, y, n, c) { const v0 = this.pt.wide ? 1.4 : 1; for (let i = 0; i < n; i++) { const a = R() * TAU, v = (24 + R() * 80) * v0; this.sparks.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v - 30, t: 0, l: 0.3 + R() * 0.45, c: c && i % 3 ? c : ['#fff6df', '#ffd93b', '#ff8a2b'][i % 3], g: 190, w: 1 + (i % 4 === 0) }); } },
    puff(x, y, n) { for (let i = 0; i < n; i++) this.sparks.push({ x: x + (R() - 0.5) * 12, y, u: (R() - 0.5) * 46, v: -6 - R() * 16, t: 0, l: 0.25 + R() * 0.3, c: '#ffd9bd', g: 0, w: 2 }); },
    crumble(i) { // the loser comes apart: its own picture, cut into blocks
      const b = this.bots[i], [sx, sy, w, h, dx, dy] = this.at[`${'yo'[i]}-${b.part}`], x0 = this.home(i) + b.x, s = this.pt.wide ? 9 : 7; b.gone = true; this.burst(x0, this.gy - h / 2, 30); this.puff(x0, this.gy, 10);
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const W = Math.min(s, w - x), H = Math.min(s, h - y), k = R(); this.bits.push({ sx: sx + x, sy: sy + y, w: W, h: H, x: i ? x0 - dx - x - W : x0 + dx + x, y: this.gy + dy + y, u: (i ? 1 : -1) * (R() * 40 - 14) + (R() - 0.5) * 36, v: -30 - R() * 90 - (h - y) * 0.3, to: this.gy + 5 - Math.floor(k * k * (this.pt.wide ? 20 : 13)), back: i, up: 2 }); }
    },
    step(s) {
      this.t += s; this.spin = (this.spin + s * 22) % STEPS; const { point } = this.pt, pan = point.h > 0.03 ? (0.5 - point.x) * 7 : 0; this.pan += Math.max(-0.4, Math.min(0.4, pan - this.pan));
      for (const p of this.sparks) { p.t += s; p.x += p.u * s; p.y += p.v * s; p.v += p.g * s; } this.sparks = this.sparks.filter((p) => p.t < p.l); for (const p of [...this.stars, ...this.counts]) p.t += s; this.stars = this.stars.filter((p) => p.t < 0.17); this.counts = this.counts.filter((p) => p.t < 0.75);
      for (const p of this.bits) { if (p.lies) continue; p.v += 260 * s; p.x += p.u * s; p.y += p.v * s; if (p.y + p.h >= p.to && p.v > 0) { p.y = p.to - p.h; if (p.up-- && p.v > 40) { p.v *= -0.34; p.u *= 0.5; } else p.lies = true; } }
    },
    frame(el, pt, { dt }) {
      if (this.busy) { pt.point.h = Math.max(pt.point.h, 0.06); this.hold -= dt; while (this.busy && this.hold <= 0) { const s = this.busy.next(); if (s.done) { this.busy = null; this.hold = 0; } else this.hold += s.value; } if (!this.busy && this.next !== null) { const n = this.next; this.next = null; this.pick(n, true); } } // (so the engine keeps drawing at full speed)
      else if (!this.touched && this.landed && this.stage !== 'over' && (this.wait -= dt) < 0) { this.pick(this.stage === 'keep' ? 0 : 2, false); this.wait = 1.1; } // nobody plays: it plays one turn itself, once
      this.acc += dt; if (this.acc < (this.busy ? 0.03 : 0.045)) return; const s = Math.min(this.acc, 0.1); this.acc = 0; this.step(s); this.draw();
    },

    // ── the picture ──
    put(name, x, y, flip, tint) {
      const { g, all } = this, [sx, sy, w, h, dx, dy] = this.at[name]; let from = all, fx = sx, fy = sy; if (tint) { from = this.tints[this.z + name] ??= (() => { const c = sheet(w, h), q = c.getContext('2d'); q.drawImage(all, sx, sy, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.fillStyle = tint; q.fillRect(0, 0, w, h); return c; })(); fx = fy = 0; }
      g.save(); g.translate(x, 0); if (flip) g.scale(-1, 1); g.drawImage(from, fx, fy, w, h, dx, y + dy, w, h); g.restore();
    },
    robot(i) {
      const { g, all, low, t } = this, b = this.bots[i]; if (b.gone) return; const name = `${'yo'[i]}-${b.part}`, [sx, sy, w, h, dx, dy] = this.at[name], x = this.home(i) + b.x, y = this.gy + 3 + b.y, nod = b.y ? 0 : Math.sin(t * (b.mood === 'mad' ? 9 : 3.4) + i * 1.7) > 0.2 ? 1 : 0, r = this.pt.wide ? 27 : 18, s = b.y ? 3 : 0; // it breathes: everything above its legs goes down one dot
      g.fillStyle = '#b5552b'; g.fillRect(x - r + s, this.gy + 3, 2 * r - 2 * s, 1); g.fillRect(x - r + 3 + s, this.gy + 4, 2 * r - 6 - 2 * s, 1); if (b.flash) { this.put(name, x, y, i, '#ffffff'); return; }
      g.save(); g.translate(x, 0); if (i) g.scale(-1, 1); g.drawImage(all, sx, sy + h - low, w, low, dx, y + dy + h - low, w, low); g.drawImage(all, sx, sy, w, h - low, dx, y + dy + nod, w, h - low); if (b.mood !== 'ok') { const [fx, fy, fw, fh, ex, ey] = this.at[`${'yo'[i]}!${b.mood}`]; g.drawImage(all, fx, fy, fw, fh, ex, y + ey + nod, fw, fh); } g.restore();
    },
    icon(g, id, x, y, q = 0, w = 30, h = 30) { g.save(); g.translate(x, y); g.rotate(q * Math.PI / 2); g.drawImage(this.icons, ICON.indexOf(id) * 30, 0, 30, 30, -(w >> 1), -(h >> 1), w, h); g.restore(); },
    draw() {
      const { g, a, W, H, gy, cx, all, yard, dots, way, ray, gap } = this; if (!W || !all?.complete || !yard.complete || !all.naturalWidth || !yard.naturalWidth) return; g.imageSmoothingEnabled = a.imageSmoothingEnabled = false; const spin = Math.floor(this.spin), big = this.pt.wide, base = gy + 2;
      for (let i = 0; i < dots.length; i++) dots[i] = ((way[i] + spin) & 63) < 32 ? ray[i] : gap[i]; g.putImageData(this.back, 0, 0); g.save(); g.translate(0, this.shake);
      const w = yard.naturalWidth, x0 = Math.round(cx - w / 2 + this.pan), y0 = gy - yard.naturalHeight, F = (c, x, y, ww, hh = 1) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); }; g.drawImage(yard, x0, y0); for (const [x, on] of [[x0, x0 > 0], [x0 + 2 * w, x0 + w < W]]) if (on) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(yard, 0, y0); g.restore(); } // where the yard ends it goes on the other way round
      F('#ee8f5e', 0, gy, W, H - gy + 4); F(INK, 0, gy, W); F('#c9653a', 0, gy + 1, W, 2); for (let x = 0; x < W; x += 2) F('#c9653a', x + ((x >> 1) & 1), gy + 3, 1); for (const [x, y, n] of this.pebbles) { F('#c9653a', x, y, n); F('#ffb68c', x, y - 1, n - 1); }
      // the crusher, from the back to the front, and what lies in it
      this.put('posts', cx, base); if (this.inside) { const n = big ? 24 : 17; this.icon(g, this.inside, cx, base - (this.flat ? (big ? 15 : 11) : big ? 25 : 18), 0, n, this.flat ? 5 : n); } this.put('jaw', cx, base + this.jaw); this.put('frame', cx, base);
      if (this.cube) { const { x, y, c } = this.cube, n = big ? 12 : 9, l = x - (n >> 1), u = y - n + 1; F(INK, l - 1, u - 1, n + 2, n + 2); F(c, l, u, n, n); F('#ffffff', l, u, n); F(INK, l + 2, u + 3, n - 5); F(INK, l + 4, u + 6, n - 5); }
      for (const p of this.bits) { g.save(); g.translate(Math.round(p.x) + (p.back ? p.w : 0), Math.round(p.y)); if (p.back) g.scale(-1, 1); g.drawImage(all, p.sx, p.sy, p.w, p.h, 0, 0, p.w, p.h); g.restore(); } this.robot(1); this.robot(0);
      g.restore();
      // in front of everything, the cards too: what is on its way, sparks, stars and numbers
      a.clearRect(0, 0, W, H); for (const p of this.sparks) { a.fillStyle = p.c; a.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.w); }
      for (const s of this.stars) { const r = Math.round(s.r * (s.t < 0.06 ? 0.7 : 1)), late = s.t >= 0.11; for (let y = -r - 3; y <= r + 3; y++) for (let x = -r - 3; x <= r + 3; x++) { const q = Math.hypot(x, y), edge = r * (0.56 + 0.88 * Math.abs(((Math.atan2(y, x) / TAU * 9 + 9.3) % 1) - 0.5)); if (q > edge + 1.6 || (late && q < edge * 0.55)) continue; a.fillStyle = q > edge ? INK : q > edge * 0.62 ? '#ffc42e' : '#fffdf4'; a.fillRect(s.x + x, s.y + y, 1, 1); } }
      const u = big ? 3 : 2; for (const c of this.counts) if (c.t >= 0) for (const pass of [0, 1]) [...c.s].forEach((ch, i) => { const X = Math.round(c.x - c.s.length * 2.5 * u) + i * 5 * u, Y = Math.round(c.y - Math.min(c.t * 60, 10)); a.fillStyle = pass ? c.c ?? '#fffdf4' : INK; [...FONT[ch]].forEach((v, r) => { for (let k = 0; k < 4; k++) if (parseInt(v, 16) >> (3 - k) & 1) a.fillRect(X + k * u - (pass ? 0 : 1), Y + r * u - (pass ? 0 : 1), u + (pass ? 0 : 2), u + (pass ? 0 : 2)); }); });
      for (const f of this.flying) this.icon(a, f.id, f.x, f.y, f.q);
    },

    show() { this.open(); this.fit(); if (!this.pt.calm()) for (const k of this.drop.children) k.classList.add('out'); this.draw(); },
    land() { this.landed = true; if (!this.pt.calm()) this.busy = this.enter(); },
    leave() { this.landed = false; this.open(); if (!this.pt.calm()) for (const k of this.drop.children) k.classList.add('out'); },
  };
})());
