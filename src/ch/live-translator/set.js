// L, Live Translator. The left one says hello in the language you pick. The word leaves its mouth, turns round half way across and is English, and lands
// in the other one's ear. Then the answer goes back the same way, in your language. Left alone, the channel goes through the four by itself until somebody presses one.
PT.set('live-translator', {
  mount(el, pt) {
    const { $, $$, sfx, calm } = pt, put = (e, k, v) => { if (e[k] !== v) e.style.setProperty(k, e[k] = v); };
    const head = (s) => { const h = $(`.head.${s}`, el), pupil = $('.eye i', h), skin = $('.skin', h); return { h, face: (n, x = 0, y = 0) => { put(skin, '--n', n); put(pupil, '--x', x); put(pupil, '--y', y); } }; };
    const card = (s) => { const c = $(`.card.${s}`, el); return { c, at: (x, y, col, row) => { put(c, '--x', x); put(c, '--y', y); put(c, '--c', col); put(c, '--r', row); c.classList.remove('off'); }, off: () => c.classList.add('off'), tail: (on) => c.classList.toggle('bare', !on) }; };
    Object.assign(this, { pt, sfx, heads: [head('a'), head('b')], cards: [card('a'), card('b')], keys: $$('.hellos button', el), now: 0, idle: 0, blink: 2, touched: false }); const status = $('[role=status]', el);
    this.keys.forEach((k, i) => k.addEventListener('click', () => { this.touched = true; status.replaceChildren('“', $('[lang]', k).cloneNode(true), '” becomes “Hello”.'); this.say(i, true); if (calm()) this.rest(); }));
  },
  say(i, loud) { this.now = i; this.loud = loud; this.clock = 0; this.step = -1; this.busy = true; this.keys.forEach((k, j) => k.setAttribute('aria-pressed', j === i)); },
  // the finished picture: both words up, both mouths shut
  rest() { this.busy = false; this.idle = 0; this.cards.forEach((c, i) => { c.at(0, 0, 0, i ? 4 : this.now); c.tail(true); }); this.heads.forEach((h) => h.face(0)); },
  show() { this.rest(); }, land() { if (!this.touched) this.idle = 4.1; }, leave() { this.rest(); }, hide() { this.touched = false; this.say(0); this.rest(); },

  // in dots of the picture: where the cards rest, where the mouths and the ears are
  places() {
    const { dot, wide } = this.pt, d = (n) => Math.round(n / dot), w = wide ? 170 : 106, mouth = wide ? [152, 88] : [95, 55], ear = wide ? [88, 64] : [55, 40];
    const at = (h, i, [x, y]) => [d(h.offsetLeft) + (i ? w - 1 - x : x), d(h.offsetTop) + y];
    return { faces: this.heads.map(({ h }, i) => ({ mouth: at(h, i, mouth), ear: at(h, i, ear) })), home: this.cards.map(({ c }) => [d(c.offsetLeft) + 27, d(c.offsetTop) + 17]) };
  },
  // one word on its way, picture by picture, 18 a second: `from` says it, the other one hears it
  word(from, n) {
    const { faces, home } = this.where, to = 1 - from, dir = from ? -1 : 1, card = this.cards[from], said = from ? 4 : this.now, heard = from ? this.now : 4, puff = from ? 6 : 5, puffs = from ? 5 : 6, up = this.pt.wide ? 0 : -1;
    const between = ([x0, y0], [x1, y1], f, col, row) => card.at(Math.round(x0 + (x1 - x0) * f) - home[from][0], Math.round(y0 + (y1 - y0) * f) - home[from][1], col, row);
    const turn = [[1, said], [2, said], [0, 5], [2, heard], [1, heard], [0, heard]]; let after = 0, wait = 0, high = up, hears = false;
    card.tail(n > 1 && n < 11);
    if (n === 0) between(faces[from].mouth, home[from], 0, 2, puff);
    else if (n === 1) between(faces[from].mouth, home[from], 0.45, 1, puff);
    else if (n < 11) card.at(0, n === 2 ? -2 : 0, 0, said);
    else if (n < 14) card.at(dir * [7, 18, 26][n - 11], -1, 0, said);
    else if (n < 20) { card.at(dir * 28, 0, turn[n - 14][0], turn[n - 14][1]); after = 1; }
    else if (n < 24) { card.at(dir * 28, 0, 0, heard); after = 1; }
    else if (n < 27) { card.at(dir * [38, 50, 57][n - 24], n === 26 ? 0 : -1, 0, heard); after = 2; }
    else if (n < 31) { card.at(dir * 57, 0, 0, heard); after = 2; }
    else if (n === 31) { between(home[to], faces[to].ear, 0.5, 1, puffs); after = 2; wait = 1; }
    else if (n === 32) { between(home[to], faces[to].ear, 1, 2, puffs); after = 2; wait = 2; high = 0; }
    else { if (n < 35) between(home[to], faces[to].ear, 1, 0, 7 - from); else if (n < 37) between(home[to], faces[to].ear, 1, 2 - from, 7); else card.off(); hears = true; }
    if (this.loud && (n === 2 || n === 16 || n === 33)) this.sfx(n === 16 ? 'tick' : 'pop');
    // the speaker's eyes go after the word, the other one's wait for it, and then it has understood
    const talks = [1, 2, 2, 1, 2, 2, 1, 0, 1, 2, 1];
    this.heads[from].face(talks[n] ?? 0, hears ? 0 : dir * Math.min(1, after), hears ? 0 : high); this.heads[to].face(hears ? 4 : 0, hears ? 0 : wait ? dir * wait : after < 2 ? -dir : 0, hears ? 0 : high);
  },
  frame(el, pt, { dt }) {
    if (!this.busy) {
      this.idle += dt; this.smile = Math.max(0, (this.smile || 0) - dt); if ((this.blink -= dt) < 0) this.blink = 3.4; const calmly = this.smile ? 5 : 0;
      this.heads[0].face(this.blink < 0.12 ? 3 : calmly); this.heads[1].face(this.blink > 1.6 && this.blink < 1.72 ? 3 : calmly);
      if (!this.touched && this.idle > 4.4) this.say(this.shown ? (this.now + 1) % 4 : 0); return;
    }
    this.clock += dt; const n = Math.floor(this.clock * 18), one = 44; if (n === this.step) return;
    if (this.step < 0) { this.where = this.places(); this.cards[1].off(); }
    this.step = n; this.shown = true;
    if (n < one) this.word(0, n); else if (n < one * 2) { this.cards[0].off(); this.word(1, n - one); } else { this.rest(); this.smile = 1.6; }
  },
});
