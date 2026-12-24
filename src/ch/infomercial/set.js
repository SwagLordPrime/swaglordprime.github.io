// 39 questions. When you stop here they are asked one after the other, quicker and quicker, until only one thing is left to say: how many answers were wrong.
// The key asks the cheaper AI the same ones. Pick a lamp, and the board shows its question and how that went, until you let go of it.
PT.set('infomercial', {
  mount(el, pt) {
    const { $, $$, clamp } = pt, q = (s) => $(s, el), field = q('.lamps'), lamps = $$('i', field);
    // The questions in the order of the lamps, shortened. After the | is how its three tries went: Right, Partly right, or wrong (X). Nothing there: right three times
    this.asked = `What are the/pool hours?;Can I repaint/my balcony?;Are Airbnb stays/allowed?;Can they fine me,/and how much?;Can I put up/an awning?;What is the/shortest lease?;Who repairs the/mailbox?;Can I just swap/my front door?;When is the/annual meeting?;My fence rotted./Can I replace it?;The pool: how/many guests?;Can I drill into/the outside wall?;Mine to fix. Is it/mine to change?;Are the fees/paid monthly?;It’s my window./Can I restyle it?;Can they pick/my door color?|RPR;Can I add a/screen door?;How long is/a board term?;Can I enclose/my balcony?;Who looks after/garage doors?;I tend the patio./Can I replant it?;When does the/fiscal year end?;Are storm doors/allowed?;How many people/sit on the board?;I’m paying for it./Must I still ask?;Who owns patios/and balconies?;Is cumulative/voting allowed?;How much notice/for a meeting?;My door, my job./Can I swap it?;What does the/secretary do?;How many must/be at a meeting?;
Is a doorbell/camera allowed?|PRP;Can they make/me take it down?|PPX;My door is in. Do/I need approval?|PRP;Anything about/EV chargers?|PPP;Who owns the/clubhouse?|PPP;Who approves a/one-time fee?|PRP;Who approves/work outside?|PPP;How many votes/make a quorum?|PPP`.split(';').map((l) => { const [words, tries = 'RRR'] = l.trim().split('|'); return { words: words.split('/'), tries }; });
    Object.assign(this, { el, pt, field, lamps, pic: q('.pic'), board: q('.board'), ask: $$('.quiz span', el), got: q('.got'), none: q('.none'), wrong: q('.none .sr'), model: q('.model'), said: q('.said'), sum: $$('.some b', el), key: q('.other'), on: 0, run: null, cheap: false, idle: 0, peeks: 0 });
    this.names = [this.model.textContent, this.key.textContent]; this.results = [lamps.map((l) => l.className), lamps.map((l, i) => (i < 34 ? 'full' : i < 37 ? 'half' : 'bad'))]; this.now = [...this.results[0]];
    this.key.addEventListener('click', () => this.start(!this.cheap, true));
    for (const [k, v] of Object.entries({ role: 'slider', tabindex: 0, 'data-keys': '', 'aria-label': 'The questions, one by one', 'aria-valuemin': 1, 'aria-valuemax': 39, 'aria-valuenow': 1, 'aria-valuetext': this.aloud(0) })) field.setAttribute(k, v);
    // a finger or a pointer picks the lamp it is nearest to. Up and down stay with the page, so a swipe still changes the channel. What a finger picked stays a while after it is gone
    let down = false; const near = (e) => { const r = field.getBoundingClientRect(); let best = 0, far = 1e9; lamps.forEach((l, i) => { const d = Math.hypot(l.offsetLeft + l.offsetWidth / 2 + r.left - e.clientX, l.offsetTop + l.offsetHeight / 2 + r.top - e.clientY); if (d < far) { far = d; best = i; } }); return best + 1; };
    this.pic.addEventListener('pointerdown', (e) => { if (!field.contains(e.target) && this.on) this.pick(0); });
    field.addEventListener('pointerdown', (e) => { if (e.button) return; down = true; this.pick(near(e)); });
    field.addEventListener('pointermove', (e) => { if (down || (e.pointerType === 'mouse' && !this.run)) this.pick(near(e)); });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (down && e.pointerType !== 'mouse') this.later = setTimeout(() => this.pick(0), 6000); down = false; }, { passive: true });
    field.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !down) this.pick(0); });
    field.addEventListener('focus', () => { if (field.matches(':focus-visible')) this.pick(this.on || 1); }); field.addEventListener('blur', () => this.pick(0));
    field.addEventListener('keydown', (e) => { const row = pt.wide ? 13 : 7, by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: row, ArrowUp: -row, Home: -39, End: 39 }[e.key]; if (!by) return; e.preventDefault(); this.pick(clamp((this.on || 1) + by, 1, 39)); });
  },
  // what the board says about lamp i: the words, how it went, and that in a sentence. Which ones the cheaper one got right was never written down, only the two it got wrong
  about(i) {
    const how = this.results[+this.cheap][i]; if (this.cheap) return how === 'bad' ? { words: this.asked[i === 37 ? 33 : 31].words, how, says: i === 37 ? 'Wrong. The answer is yes.' : 'Wrong. It isn’t in there.' } : { words: how === 'full' ? ['One of the 34', 'it got right'] : ['One of the 3', 'partly right'], how, says: 'I only noted the wrong ones.' };
    const { words, tries } = this.asked[i]; return { words, how, says: { RRR: 'Right, three times out of three', RPR: 'Right, two times out of three', PPP: 'Partly right, all three times', PRP: 'Partly right. Fully right once.', PPX: 'Partly right. Wrong once.' }[tries] };
  },
  aloud(i) { const { words, says } = this.about(i); return `${words.join(' ')} ${says}`; },
  show1(words, how = '', says = '') { this.ask.forEach((s, k) => { s.textContent = words[k]; }); this.got.className = `got ${how}`; this.got.firstChild.className = how; this.got.lastChild.textContent = says; this.board.className = 'board asking'; },
  pick(n, self) { // self: it shows by itself what a lamp is for, as long as nobody has touched one
    clearTimeout(this.later); if (!self) this.peeks = 9; if (this.run) { if (!n) return; this.finish(); } if (n === this.on) return; this.lamps[this.on - 1]?.classList.remove('on'); this.on = n; this.idle = 0; if (!n) { this.board.className = 'board'; return; }
    const { words, how, says } = this.about(n - 1); this.show1(words, how, says); this.lamps[n - 1].classList.add('on'); this.field.setAttribute('aria-valuenow', n); this.field.setAttribute('aria-valuetext', this.aloud(n - 1)); if (!self) this.pt.sfx('tick');
  },
  light(i, how) { if (this.now[i] === how) return; this.now[i] = how; const l = this.lamps[i]; l.classList.remove('full', 'half', 'bad', 'ask'); if (how) l.classList.add(how); },
  move(y, jolt) { const u = this.pt.dot; this.none.style.translate = y ? `0 ${y * u}px` : ''; for (const e of [this.board, this.field]) e.style.translate = jolt ? `0 ${u}px` : ''; },

  start(cheap, pressed) {
    this.pick(0); this.cheap = cheap; this.key.textContent = this.names[+!cheap]; this.pt.seat(this.key); this.model.textContent = this.names[+cheap]; this.peeks = pressed ? 9 : 0; if (this.pt.calm()) { this.finish(); return; }
    this.lamps.forEach((l, i) => this.light(i, '')); this.pic.classList.remove('red', 'alarm'); this.move(0); this.run = { t: 0, i: 0, step: -1, first: pressed ? 0.6 : 0.95 }; this.show1(cheap ? ['The same', '39 questions'] : this.asked[0].words);
  },
  finish() { // where it ends, at once
    this.run = null; const g = this.results[+this.cheap], of = (k) => g.filter((x) => x === k).length, bad = of('bad'); g.forEach((how, i) => this.light(i, how)); this.sum[0].textContent = of('full'); this.sum[1].textContent = of('half'); this.none.className = `none${bad ? ' two-wrong' : ''}`; this.pic.classList.toggle('red', !!bad); this.pic.classList.remove('alarm'); this.move(0);
    this.board.className = 'board'; this.model.textContent = this.names[+this.cheap]; this.wrong.textContent = `${bad} wrong`; this.idle = 0; this.said.textContent = this.key.matches(':focus') || this.cheap ? `${this.names[+this.cheap]}: ${of('full')} right, ${of('half')} partly right, ${bad} wrong.` : '';
  },
  show() { if (!this.pt.calm()) this.start(false); }, // the first question is on the board while the channel comes in
  land() { this.go = true; },
  leave() { this.go = false; if (this.run) this.finish(); this.pick(0); },
  hide() { if (this.cheap) { this.cheap = false; this.key.textContent = this.names[1]; this.pt.seat(this.key); } this.finish(); },
  frame(el, { sfx }, { dt }) { const r = this.run; if (!this.go) return; if (!r) return this.wait(dt); r.t += dt; if (r.end === undefined) (this.cheap ? this.twice : this.once).call(this, r, sfx); if (r.end !== undefined) this.score(r, r.t - r.end, sfx); },
  once(r, sfx) { // the one I picked: every question gets its time, a second for the first one, in the end no more than a blink
    while (r.i < 39) {
      const { i } = r, d = Math.max(0.034, r.first * 0.66 ** i), slow = d > 0.1, how = this.results[0][i];
      if (r.step !== i) { r.step = i; r.told = false; this.show1(this.asked[i].words); if (slow || i % 3 === 0) sfx('tick'); }
      if (!r.told && r.t < d * 0.62) this.light(i, !slow || r.t % 0.18 < 0.12 ? 'ask' : '');
      else if (!r.told) { r.told = true; this.light(i, how); this.show1(this.asked[i].words, how, how === 'full' ? 'Right' : 'Partly right'); if (slow) sfx('pop'); }
      if (r.t < d) return; r.t -= d; r.i++;
    }
    r.end = 0;
  },
  twice({ t }, sfx) { // the cheaper one: 37 lamps at a run, then the two that matter, slowly
    const r = this.run, at = [0.1, 0.95, 1.25, 2.7, 4.5, 5.6, 7.2].findIndex((x) => t < x), step = at < 0 ? 7 : at, new_ = step !== r.step; r.step = step; if (step > 1) for (let i = 0; i < 37; i++) this.light(i, this.results[1][i]);
    if (step === 1) { const n = Math.floor(37 * ((t - 0.1) / 0.85) ** 1.4); for (let i = 0; i < 37; i++) this.light(i, i < n ? this.results[1][i] : i < n + 2 ? 'ask' : ''); if (n > r.i + 2) { r.i = n; sfx('tick'); } }
    if (step === 3 || step === 5) { const i = step === 3 ? 37 : 38, s = t - (step === 3 ? 1.25 : 4.5); if (new_) this.show1(this.about(i).words); const on = s % 0.3 < 0.2; if (on && this.now[i] !== 'ask') sfx('tick'); this.light(i, on ? 'ask' : ''); }
    if (step === 4 || step === 6) { const i = step === 4 ? 37 : 38, s = t - (step === 4 ? 2.7 : 5.6), { words, how, says } = this.about(i); if (new_) { this.light(i, 'bad'); this.show1(words, how, says); this.pic.classList.add('red'); sfx('buzz'); } this.pic.classList.toggle('alarm', s < 0.09); this.move(0, s < 0.05); }
    if (step === 7) r.end = 7.2;
  },
  score(r, s, sfx) { // the board goes empty, the number drops onto it, everything shakes, and a light runs through the lamps
    if (!r.won) { r.won = 1; const bad = this.cheap; this.none.className = `none${bad ? ' two-wrong' : ''}`; const g = this.results[+this.cheap]; this.sum[0].textContent = g.filter((x) => x === 'full').length; this.sum[1].textContent = g.filter((x) => x === 'half').length; }
    this.board.className = s < 0.12 ? 'board blank' : s < 0.4 ? 'board first' : 'board'; this.move(s < 0.12 ? 0 : s < 0.137 ? -34 : s < 0.154 ? -22 : s < 0.171 ? -9 : 0, s >= 0.171 && s < 0.22);
    if (s >= 0.171 && r.won < 2) { r.won = 2; sfx('thud'); if (!this.cheap) sfx('ding'); }
    if (s > 0.75) { this.finish(); return; } if (this.cheap || s < 0.171) return; const at = (s - 0.23) / 0.5 * 44; this.results[0].forEach((how, i) => this.light(i, s < 0.21 || Math.abs(i - at) < 3 ? 'ask' : how));
  },
  wait(dt) { // afterwards it is quiet. Every now and then, three times in all, one lamp shows what is behind it
    const t = this.idle += dt; if (this.on) { if (this.peeks < 9 && t > 3) this.pick(0, true); return; } if (this.peeks < 3 && t > 5) this.pick((this.cheap ? [38, 39, 38] : [32, 3, 34])[this.peeks++], true);
  },
});
