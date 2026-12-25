// Mail. The cat in the mailbox holds up a sign. You write on a sheet, the sheet comes back to it as an envelope, the flag goes up, and your email app opens with your words in it.
// Nothing is sent before you press send there, so the envelope waits in its paws, marked "Send it", until you have been to your email. Then the cat takes it in.
// A page can't find out whether an email app opened. So the strip also says where to write, and has a key that copies the letter.
// Without this script there is no sheet, and the key is a link to an empty email.
PT.set('contact', {
  mount(el, pt) {
    const $ = (s) => pt.$(s, el), pic = $('.pic'), form = $('.paper'), text = $('textarea'), link = $('.third .key[href]'), html = document.documentElement;
    Object.assign(this, { el, pt, pic, form, text, link, box: $('.box'), note: $('.note'), paws: pt.$$('.paw', el), take: $('.take'), air: $('.air'), arm: $('.arm'), eye: $('.eye'), pupils: pt.$$('.eye i', el), line: $('.line'), why: $('.why'), where: form.action, to: form.action.slice(7), letter: '', more: $('.third [data-more]'), said: $('.line').innerHTML, reason: $('.why').innerHTML, asked: $('.note').textContent, sign: $('.take').textContent, t: -1, back: -1, born: -1, no: -1, tap: null, idle: 0, wink: 3, roam: 0, heard: 0, gaze: [0, 0], dots: 0 });
    // "Write to me" writes here instead of leaving for an empty email
    const here = (a) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: a.className, textContent: a.textContent }); a.before(b); a.hidden = true; b.addEventListener('click', () => { b.closest('dialog')?.close(); this.fresh(); this.write(); }); return b; };
    this.key = here(link); here($('.sheet .keys a')); link.addEventListener('click', () => { this.opened = true; });
    this.copy = Object.assign(document.createElement('button'), { type: 'button', className: 'key', textContent: 'Copy letter', hidden: true }); this.more.after(this.copy); this.copy.addEventListener('click', () => this.keep());
    this.box.addEventListener('click', () => { if (this.mail) link.click(); else this.write(); });
    const shut = this.shut = () => { this.away(); this.still(); (this.key.hidden ? link : this.key).focus({ preventScroll: true }); };
    $('.paper .x').addEventListener('click', shut);
    form.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pic.classList.contains('open')) shut(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) this.send(e); });
    form.addEventListener('submit', (e) => this.send(e));
    form.addEventListener('input', () => { this.idle = 0; this.note.textContent = this.asked; text.style.overscrollBehavior = text.scrollHeight > text.clientHeight + 1 ? 'contain' : ''; }); // only a long letter keeps the finger for itself
    text.addEventListener('wheel', (e) => { if (text.scrollHeight > text.clientHeight + 1) e.stopPropagation(); }, { passive: true });
    pic.addEventListener('scroll', () => { pic.scrollLeft = pic.scrollTop = 0; }); // the picture never moves, not even in a browser that doesn't know overflow: clip
    for (const kind of ['pointermove', 'pointerdown']) el.addEventListener(kind, () => { this.heard = 3; }, { passive: true });
    addEventListener('resize', () => { if (this.t >= 0) this.play(9); this.still(); if (pic.classList.contains('open')) this.tilt(); });
    // off to the email app, and back again
    const off = () => { if (this.mail && this.opened) this.went = true; }, on = () => { if (this.went && this.on && !document.hidden && this.back < 0) this.taken(); };
    document.addEventListener('visibilitychange', () => (document.hidden ? off() : on())); addEventListener('blur', off); addEventListener('focus', on);
    this.small = () => !pt.wide || html.classList.contains('low'); // no room for the sheet beside the mailbox: then it lies on top, and the cat holds up a sign
  },
  is(name, yes) { this.box.classList.toggle(name, yes); },
  move(e, x, y) { const u = this.pt.dot; e.style.translate = `${Math.round(x) * u}px ${Math.round(y) * u}px`; },
  put(left, right = left, held = left) { [...this.paws, this.take].forEach((e, i) => { const y = [left, right, held][i]; e.style.visibility = y === null ? 'hidden' : 'visible'; if (y !== null) this.move(e, 0, y); }); }, // both paws and what they hold, in dots below where they hold it. null: out of sight
  still() { const up = this.mail || (this.small() && !this.pic.classList.contains('open')), slim = this.slim = this.small() && this.pic.offsetHeight < (this.pt.wide ? 134 : 147) * this.pt.dot; this.pic.classList.toggle('slim', slim); if (!this.mail) this.take.textContent = slim ? 'Write' : this.sign; this.is('in', false); this.put(up ? 0 : 7, up ? 0 : 7, up ? 0 : null); this.tall = Math.round(this.take.offsetHeight / this.pt.dot) - 9; }, // tall: how far it has to go up to clear the edge
  cue(a, b, list) { for (const [t, kind] of list) if (a < t && b >= t) this.pt.sfx(kind); },

  write() { if (this.t >= 0 || this.back >= 0) return; this.fresh(); if (this.small() && !this.pic.classList.contains('open')) { this.pic.classList.add('open'); this.pt.cover(() => this.shut()); this.born = -1; this.is('dark', false); this.still(); this.tilt(); this.pt.sfx('pop'); } this.text.focus({ preventScroll: true }); },
  away() { if (this.t < 0) this.pt.uncover(); this.pic.classList.remove('open', 'gone', 'fresh'); this.form.style.clipPath = this.form.style.translate = ''; this.note.textContent = this.asked; },
  tilt() { const u = this.pt.dot; this.pic.style.setProperty('--tilt', `${this.pt.wide ? 0 : Math.max(0, Math.ceil((this.form.offsetTop + this.form.offsetHeight - this.box.offsetTop) / u) - 21) * u}px`); }, // the mailbox goes down until its eyes are clear of the sheet
  fresh() { // the strip as it was, and no letter
    if (this.mail) { this.mail = false; this.is('mail', false); this.is('up', false); this.take.textContent = this.sign; this.pic.classList.remove('gone'); this.still(); } this.went = this.opened = false;
    if (this.key.hidden) { this.line.innerHTML = this.said; this.why.innerHTML = this.reason; this.why.style.minHeight = ''; this.key.hidden = this.more.hidden = false; this.link.hidden = this.copy.hidden = true; this.pt.seat(this.key.parentElement); }
  },

  send(e) {
    e.preventDefault(); if (this.t >= 0) return; const body = this.text.value.trim(), first = body.split('\n')[0];
    if (!body) { this.note.textContent = 'It’s empty. Write a line first.'; this.text.focus({ preventScroll: true }); if (!this.pt.calm()) { this.pt.sfx('buzz'); if (this.small()) this.no = 0; else this.poke(); } return; }
    this.letter = body;
    this.link.href = `${this.where}?${String(new URLSearchParams({ subject: first.length > 50 ? `${first.slice(0, 50).replace(/\s+\S*$/, '')}…` : first, body: body.replace(/\r?\n/g, '\r\n') })).replaceAll('+', '%20')}`; // an email app shows a plus as a plus
    this.keyed = !document.documentElement.classList.contains('hand'); document.activeElement?.blur?.(); this.tap = null; this.arm.style.visibility = ''; this.no = -1;
    if (this.pt.calm()) { this.t = 0; this.caught(); this.t = -1; this.is('up', true); this.leaveFor(); return; }
    const u = this.pt.dot, d = (px) => Math.round(px / u), { form, box } = this, w = d(form.offsetWidth), h = d(form.offsetHeight), x = d(form.offsetLeft), y = d(form.offsetTop), top = (h - 36) >> 1, left = (w - 50) >> 1, cat = this.pt.wide ? [10, 79] : [5, 63]; if (this.slim) cat[1] -= 10; // where it will hold it
    this.path = { fold: [top, w - 50 - left, h - 36 - top, left], from: [x + left, y + top], to: [d(box.offsetLeft) + cat[0], d(box.offsetTop) + cat[1]] };
    this.t = 0; setTimeout(() => this.leaveFor(), 820); // in the same press, and within the second a phone allows for it
  },
  leaveFor() { // the visitor's own email app. The envelope and the key under the picture are the same link
    this.tell('Now press send in your email app.', `Nothing opened? Copy the letter and send it to <b>${this.to}</b>`); if (this.keyed) this.link.focus({ preventScroll: true }); this.link.click();
    setTimeout(() => this.pt.uncover(), 1500); // not at once: where the email opens on a website, stepping back too soon would call it off
  },
  async keep() { // no email app here? Then the address and the words, to paste into any mailbox
    const all = `${this.to}\n\n${this.letter}`, word = (t) => { this.copy.textContent = t; this.pt.seat(this.copy); }; let done = false;
    try { await navigator.clipboard.writeText(all); done = true; } catch { /* a page inside a frame may not be allowed to: the old way */
      const t = Object.assign(document.createElement('textarea'), { value: all, className: 'sr' }); this.el.append(t); t.select(); try { done = document.execCommand('copy'); } catch { /* then by hand */ } t.remove(); this.copy.focus({ preventScroll: true }); }
    word(done ? 'Copied' : 'Not copied'); clearTimeout(this.wait); this.wait = setTimeout(word, 1800, 'Copy letter');
  },
  tell(words, more) { if (!this.key.hidden) this.both = this.line.offsetHeight + this.why.offsetHeight; this.line.innerHTML = words; this.why.innerHTML = more; this.why.style.minHeight = `${this.both - this.line.offsetHeight}px`; /* the strip keeps its height, or the picture would jump */ this.link.textContent = 'Open email'; this.link.hidden = this.copy.hidden = false; this.key.hidden = this.more.hidden = true; this.pt.seat(this.link.parentElement); },
  caught() { this.away(); this.air.style.visibility = ''; this.is('catch', false); this.mail = true; this.is('mail', true); this.take.textContent = 'Send it'; this.pic.classList.add('gone'); this.text.value = ''; this.still(); this.idle = 0; },
  taken() { if (this.pt.calm()) { this.done(); this.still(); } else this.back = 0; },
  done() { const had = document.activeElement === this.link; this.fresh(); this.tell('I answer by email.', `Not sent yet? Open it again, or copy it and send it to <b>${this.to}</b>`); if (had) this.link.focus({ preventScroll: true }); },
  poke() { this.tap = { t: 0 }; },

  // from the sheet to the paws: it folds, hangs for a moment, and falls
  play(dt) {
    const a = this.t, t = this.t += dt, { path: p } = this, k = this.pt.clamp((t - 0.2) / 0.18, 0, 1); this.cue(a, t, [[0.001, 'snow'], [0.38, 'thud'], [0.56, 'tick']]);
    if (t < 0.1) { this.form.style.clipPath = `inset(${p.fold.map((n) => `${Math.round(n * (t < 0.05 ? 0.45 : 0.8)) * this.pt.dot}px`).join(' ')})`; return; }
    if (t < 0.38) { if (a < 0.1) { this.away(); this.pic.classList.add('gone'); this.air.style.visibility = 'visible'; this.is('catch', true); this.put(-7, -7, null); } this.move(this.air, p.from[0] + (p.to[0] - p.from[0]) * k, p.from[1] + (p.to[1] - p.from[1]) * k * k - 4 * (this.pt.wide ? 16 : 3) * k * (1 - k) - (k ? 0 : t < 0.14 ? 1 : 3)); return; }
    if (a < 0.38) this.caught(); this.put(t < 0.43 ? 3 : t < 0.47 ? -1 : 0); this.is('jolt', t < 0.43); this.is('half', t > 0.5 && t < 0.56); this.is('up', t >= 0.56); this.is('glad', t < 1.1);
    if (t >= 1.1) this.t = -1;
  },
  // you have been to your email: up over the edge, down into the box, and the flag with it
  gulp(dt) {
    const a = this.back, t = this.back += dt, h = this.tall, at = (from, to) => this.pt.clamp((t - from) / (to - from), 0, 1); this.cue(a, t, [[0.6, 'pop'], [0.9, 'gulp'], [0.98, 'tick']]);
    if (t < 0.9) { this.is('in', t >= 0.74); this.put(t < 0.52 ? 0 : t < 0.6 ? 3 : t < 0.74 ? -h * at(0.6, 0.7) : -h + (h + 16) * at(0.74, 0.9) ** 2); return; }
    if (a < 0.9) { this.done(); this.is('in', false); this.put(null); if (!this.small()) this.pic.classList.add('fresh'); } this.is('jolt', t < 0.95); this.is('half', t < 0.98); this.is('glad', t < 1.7);
    if (t >= 1.7) { this.back = -1; this.born = 0.36; }
  },
  // it wakes: the eyes, one paw, the other, down, and up with the sign
  wake(dt) {
    const a = this.born, b = this.born += dt, h = this.tall, sign = this.small(), slap = (at) => (b < at ? null : b < at + 0.05 ? 2 : 7), k = this.pt.clamp((b - 0.92) / 0.1, 0, 1); this.cue(a, b, [[0.42, 'tick'], [0.58, 'tick'], [0.92, sign ? 'pop' : ''], [1.06, sign ? 'thud' : '']].filter((c) => c[1]));
    this.is('dark', b < 0.12); this.is('shut', b >= 0.12 && b < 0.28); this.is('in', sign && b >= 0.84 && b < 1.02); this.is('jolt', (b >= 0.47 && b < 0.51) || (b >= 0.63 && b < 0.67) || (sign && b >= 1.06 && b < 1.1));
    if (!sign || b < 0.84) this.put(slap(0.42), slap(0.58), null); else if (b < 0.92) this.put(16, 16, null); else this.put(b < 1.02 ? 16 - (16 + h) * k : b < 1.06 ? -h / 2 : b < 1.1 ? 1 : 0);
    if (b > 1.1) { this.born = -1; this.still(); if (!sign && !this.text.value) this.poke(); this.idle = 0; }
  },
  // round the edge of the box, two taps on the sheet, and back
  knock(dt) {
    const p = this.tap, a = p.t, t = p.t += dt, n = Math.floor((t - 0.2) / 0.22), on = n >= 0 && n < 2 && t - 0.2 - n * 0.22 < 0.1, x = t < 0.14 ? 22 * (1 - t / 0.14) ** 2 : t > 0.68 ? 22 * ((t - 0.68) / 0.14) ** 2 : 0; this.cue(a, t, [[0.2, 'tick'], [0.42, 'tick']]);
    this.arm.style.visibility = 'visible'; this.move(this.arm, Math.min(22, x), on ? 0 : t > 0.68 ? -2 : -5); this.move(this.form, 0, on ? 1 : 0); this.put(null, 7, null);
    if (t > 0.82) { this.tap = null; this.arm.style.visibility = this.form.style.translate = ''; this.still(); }
  },
  shake(dt) { const n = Math.floor((this.no += dt) / 0.05); this.move(this.form, [2, -2, 1, -1, 0][n] ?? 0, 0); if (n > 4) { this.no = -1; this.form.style.translate = ''; } }, // an empty sheet, on top of the box

  show() { this.on = true; this.reset(); if (!this.pt.calm() && !this.mail) { this.is('dark', true); this.put(null); } }, // nobody to be seen yet
  land() { if (this.pt.calm() || this.mail) return; this.born = 0; },
  leave() { this.on = false; if (this.form.contains(document.activeElement)) document.activeElement.blur(); this.reset(); },
  reset() { // a letter that has not been to an email app yet still waits when you come back
    this.t = this.back = this.born = this.no = -1; this.tap = null; this.idle = 0; this.away(); this.air.style.visibility = this.arm.style.visibility = ''; if (!this.mail || this.went) this.fresh(); this.box.className = this.mail ? 'box mail up' : 'box'; this.pic.classList.toggle('gone', !!this.mail); this.still();
  },
  frame(el, pt, { dt }) {
    const writing = this.form.contains(document.activeElement), busy = this.t >= 0 || this.back >= 0 || this.born >= 0; if (this.dots !== pt.dot) { this.dots = pt.dot; this.gaze = [9, 9]; }
    if (this.t >= 0) this.play(dt); else if (this.back >= 0) this.gulp(dt); else if (this.born >= 0) this.wake(dt); else if (this.tap) this.knock(dt); else if (this.no >= 0) this.shake(dt);
    else if (writing || this.pic.classList.contains('open')) this.idle = Math.min(this.idle, 0);
    else if ((this.idle += dt) > 5.5) { // now and then it asks again
      const k = this.idle - 5.5; if (this.mail || this.small()) { this.put(k < 0.1 || (k > 0.2 && k < 0.3) ? -3 : 0); if (k > 0.4) this.idle = 0; } else { this.idle = 0; if (!this.text.value) this.poke(); }
    }
    if ((this.wink -= dt) < 0) this.wink = 2.2 + Math.random() * 3.4; if (!busy) this.is('shut', this.wink < 0.12);
    this.heard -= dt; this.watch(writing, dt);
  },
  watch(writing, dt) { // the eyes: on the letter, on your line as it grows, on your finger, or wherever
    let to = null; const { pt, text } = this, r = this.eye.getBoundingClientRect(), cx = r.right + r.width * 0.25, cy = r.top + r.height / 2, on = this.t >= 0 && this.t < 0.38 ? this.air : this.tap ? this.arm : this.t >= 0 || this.back >= 0 ? this.take : null;
    if (on) { const h = on.getBoundingClientRect(); to = [h.left + h.width * (on === this.arm ? 0.2 : 0.5), h.top + h.height / 2]; }
    else if (writing) { const f = text.getBoundingClientRect(), row = f.height / (this.slim || document.documentElement.classList.contains('low') ? 4 : 5), n = Math.max(12, f.width / (3.7 * pt.dot)), all = text.value.slice(0, text.selectionEnd).split('\n'), rows = all.reduce((s, l) => s + Math.floor(l.length / n), all.length - 1); to = [f.left + f.width * ((all.at(-1).length % n) / n), f.top + Math.min(f.height, row * (rows + 0.5))]; }
    else if (this.heard > 0) to = [pt.point.x * pt.width, pt.point.y * pt.height];
    if (to) { const dx = to[0] - cx, dy = to[1] - cy, far = Math.max(Math.hypot(dx, dy), 14 * pt.dot), n = pt.wide ? 3 : 2; this.turn(Math.round(dx / far * n), Math.round(dy / far * n)); this.roam = 1; return; }
    if ((this.roam -= dt) < 0) { const [x, y] = [[0, 0], [-2, 0], [2, 1], [0, 2], [-2, -1], [2, -2]][Math.floor(Math.random() * 6)]; this.roam = 1 + Math.random() * 1.8; this.turn(x, y); }
  },
  turn(x, y) { if (x === this.gaze[0] && y === this.gaze[1]) return; this.gaze = [x, y]; for (const p of this.pupils) this.move(p, x, y); },
});
