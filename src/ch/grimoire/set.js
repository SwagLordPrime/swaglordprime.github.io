// A plan slides in, the judge reads it and rules. The plans are made up, the rules are the app's real ones.
{
  const PLANS = [
    ['Buy on a hot tip?', 'Wait 2\u00a0days.'],
    ['Same tip, 2\u00a0days later?', 'OK.', true],
    ['A tip with no source?', 'Never.'],
    ['Skipped a review?', 'Do it first.'],
  ], CENTRE = 4, LEFT = 3, LOW = 6, BLINK = 9, READ = 10, RULE = 11, PASS = 12, HALF = 13;   // the pictures of his face (art.py: LOOKS). 0 to 8 look around, three by three
  PT.set('grimoire', {
    mount(el, pt) {
      const { $ } = pt; this.court = $('.court', el); this.paper = $('.paper', el); [this.ask, this.answer] = $('.ask', el).children; this.stamp = $('.stamp', el); this.key = $('[data-rule]', el); this.face = $('.judge i', el); this.pic = $('.pic', el); this.say = $('[role=status]', el);
      this.key.addEventListener('click', () => { pt.sfx('tick'); this.asked = true; this.rest(); this.i = (this.i + 1) % PLANS.length; if (pt.calm()) { this.lay(); this.rule(); } else this.busy = this.sitting(pt); }); // it always listens: pressed too early, it is simply the next plan's turn
      this.open(pt);
    },
    // before anybody looks: the bench is empty. Without motion the first plan lies there, refused
    open(pt) { this.rest(); this.i = 0; this.nap = 3; this.asked = false; this.lay(); if (pt.calm()) { this.at(0, 0, 0); this.rule(); } else this.at(-999, 0, -999); },
    rest() { this.busy = null; this.hold = 0; this.arm(0); this.pic.style.translate = this.pic.dataset.hit = ''; this.set({ lift: 0, nod: 0, wig: 0, hop: 0, k: 0 }); this.look(CENTRE); },
    set(v) { for (const k in v) this.court.style.setProperty(`--${k}`, v[k]); },
    at(x, y, k = 0) { this.set({ x, y, k }); },   // the plan, and the key when it comes in with the first one
    arm(n) { this.court.dataset.arm = n; },
    look(n) { if (n !== this.now) this.face.style.setProperty('--look', this.now = n); },
    jolt(y) { this.pic.style.translate = y ? `0 calc(${y} * var(--dot))` : ''; },
    lay() { [this.ask.textContent, this.answer.textContent] = PLANS[this.i]; this.court.dataset.ruling = ''; this.stamp.setAttribute('aria-label', 'No ruling yet'); },
    rule() { const [ask, answer, ok] = PLANS[this.i], word = ok ? 'Passed' : 'Refused'; this.court.dataset.ruling = ok ? 'yes' : 'no'; this.stamp.setAttribute('aria-label', word); if (this.asked) this.say.textContent = `${ask} ${word}. ${answer}`; },
    // one plan, as a list of moments: each yield is how long to hold the picture
    *sitting(pt, first) {
      if (first) yield 0.08; else { this.look(7); for (const y of [2, 7, 17, 32, 52]) { this.at(0, y); yield 0.02; } }   // the last one falls off the bench
      const from = -Math.ceil((this.paper.offsetLeft + this.paper.offsetWidth) / pt.dot) - 1, ok = PLANS[this.i][2]; this.lay();
      for (let n = 1; n <= 16; n++) { const x = Math.round(from * (1 - n / 16) ** 2.4); this.at(x, 0, first ? x : 0); if (n === 4) this.look(LEFT); if (n === 9) this.look(LOW); yield 0.018; }
      this.look(READ); yield first ? 0.8 : 0.55; this.look(CENTRE); yield first ? 0.32 : 0.2;   // he looks up: at you
      this.arm(1); this.set({ lift: 4, nod: -1 }); yield 0.034; this.set({ lift: 8 }); yield 0.1; this.set({ lift: 0 }); this.arm(2); this.look(ok ? PASS : RULE); yield 0.05;
      this.arm(3); this.rule(); pt.sfx('gavel'); this.pic.dataset.hit = ok ? 'yes' : 'no'; this.jolt(2); this.set({ nod: 2, wig: -3 }); yield 0.034; this.set({ wig: -6 }); yield 0.056;   // everything on one picture
      this.pic.dataset.hit = ''; this.arm(4); this.jolt(-1); this.set({ nod: 0, wig: -5 }); yield 0.05; this.jolt(0); for (const wig of [-3, 0, 1, 0]) { this.set({ wig }); yield 0.04; }
      yield 0.22; this.arm(5); yield 0.06; this.arm(1); yield 0.06; this.arm(0); if (ok) pt.sfx('print'); yield 0.45; this.look(HALF); yield 0.08; this.look(CENTRE);
      if (first) { yield 0.25; for (const hop of [2, 3, 2, 0]) { this.set({ hop }); yield 0.05; } }   // and now the key is yours
    },
    frame(el, pt, { dt }) {
      if (this.busy) { pt.point.h = Math.max(pt.point.h, 0.06); this.hold -= dt; while (this.hold <= 0) { const s = this.busy.next(); if (s.done) { this.rest(); break; } this.hold += s.value; } return; } // (so the engine keeps drawing at full speed)
      this.nap -= dt; if ((this.pause = (this.pause || 0) - dt) > 0) return; this.pause = 0.09;
      if (this.nap < 0) { const k = -this.nap; if (k < 0.62) return this.look(k < 0.12 || k > 0.44 ? HALF : BLINK); this.nap = 3.5 + Math.random() * 3.5; } // slowly, the way a cat does it
      const { point, width, height } = pt, r = this.face.getBoundingClientRect(), x = (point.x * width - r.left - r.width / 2) / r.width, y = (point.y * height - r.top - r.height * 0.4) / r.height, s = (v, k) => (v < -k ? 0 : v > k ? 2 : 1);
      this.look(s(y, 0.55) * 3 + s(x, 0.35));
    },
    show(el, pt) { this.open(pt); },
    land(el, pt) { if (!pt.calm()) this.busy = this.sitting(pt, true); },
    leave(el, pt) { this.open(pt); },
  });
}
