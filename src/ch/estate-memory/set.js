// O, Estate Memory. A question sends the archive wall past, along and then up. It stops hard at one drawer, the drawer lights up and comes out, and the answer stands up in it.
// Questions, answers and files are those of the sample notes in the public copy: its tests ask the same three. Untouched, it asks each of them once and then rests. Without motion the answers just change.
{
  const WIDE = 220, TALL = 162, ALONG = 44, DOWN = 27; // memory-wall.png, and one drawer of it, in dots
  const NOTES = [ // x and y: which of the thirty drawers it is. long: how many dots its file's name takes. The answers stand in memory-words.png in this order
    { x: 1, y: 1, ask: ['Do we need', 'a printer?'], says: 'No.', then: 'March 3.', file: 'decisions.md', long: 81 },
    { x: 3, y: 4, ask: ['Where’s the', 'spare key?'], says: 'Hook 3.', then: 'Tool room.', file: 'keys.md', long: 50 },
    { x: 1, y: 3, ask: ['How long do', 'backups stay?'], says: '14 days.', then: 'Then gone.', file: 'backups.md', long: 75 },
  ];
  const FITS = [ // a phone's room in dots: from here on, the letters, where they start in the picture, what is above them, the card, the files before it, all of it with the question, and how that is set
    [154, 40, 156, 7, 66, 5, 107, 'two'], [130, 30, 66, 6, 56, 5, 97, 'two'], [107, 30, 66, 6, 56, 5, 75, 'one'], [101, 30, 66, 6, 50, 5, 69, 'one thin'], [0, 22, 0, 5, 38, 5, 57, 'one thin']];
  const mod = (a, n) => ((a % n) + n) % n, part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const swing = (t, by) => by * (t < 0 ? 0 : t < 0.045 ? 1 : t < 0.085 ? 0.5 : t < 0.12 ? -0.25 : 0); // past where it should stop, back too far, there

  PT.set('estate-memory', {
    mount(el, pt) {
      const { $, $$ } = pt, room = $('.room', el), can = document.createElement('canvas'), art = {};
      for (const k of ['wall', 'rush', 'fall']) { art[k] = new Image(); art[k].onload = () => this.draw(); art[k].src = `images/memory-${k}.png`; } $('.wall', el).after(can);
      const eyes = document.createElement('canvas'); eyes.width = 41; eyes.height = 8; eyes.className = 'eyes'; $('.dusk', el).after(eyes);
      Object.assign(this, { el, pt, room, can, eyes, art, g: can.getContext('2d'), pic: $('.pic', el), heavy: $('.heavy', el), box: $('.drawer', el), then: $('.then', el), file: $('.file', el), lines: $$('.ask span', el), plate: $('.ask', el), status: $('[role=status]', el), keys: $$('.asks .key', el), bits: [], was: {}, hole: [0, 0], now: 2, over: null });
      this.keys.forEach((k, i) => k.addEventListener('click', () => this.press(i)));
      room.addEventListener('click', () => this.press((this.now + 1) % 3)); // the wall itself is a key too: the next question
      room.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') this.hover(e); }); room.addEventListener('pointerleave', () => { this.over = null; if (!this.busy) this.draw(); });
      new ResizeObserver(() => { this.fit(); this.draw(); }).observe(room); this.fit(); this.close();
    },
    fit() { // how big it can be here
      const { pt, pic, room, can, box } = this, d = pt.dot, high = Math.floor(room.clientHeight / d + 0.05), wide = pt.wide, s = pic.style; if (!high) return;
      const f = wide ? [0, 46, 276, 8, 78, 6, 96] : FITS.find((x) => high >= x[0]), left = high - f[6], low = wide ? (left < 56 ? 43 : Math.min(64, left)) : left < 47 ? Math.min(36, left) : Math.min(62, left); // the pull of the drawer: enough of it to see what it is, or none
      ['--h', '--from', '--p', '--ch', '--back'].forEach((k, i) => s.setProperty(k, f[i + 1])); s.setProperty('--low', low); if (wide) s.setProperty('--at', `${Math.floor((room.clientWidth / d - 133) / 2 + 0.05) * d}px`); else s.removeProperty('--at'); for (const c of ['one', 'two', 'thin']) pic.classList.toggle(c, (f[7] || '').split(' ').includes(c));
      const w = Math.ceil(room.clientWidth / d) + 2, h = high + 3; if (can.width !== w || can.height !== h) { can.width = w; can.height = h; } can.style.width = `${w * d}px`; can.style.height = `${h * d}px`;
      this.out = wide ? 133 : 111; this.front = [Math.round(box.offsetLeft / d) + 1, high - low + 1]; this.hole = [this.front[0] + (this.out - 41) / 2, this.front[1] - (wide ? 38 : 34)]; this.deep = f[4] + 6;
    },

    // ── what there is to see ──
    put(k, v, on = this.box) { if (this.was[k] !== v) { this.was[k] = v; on.style.setProperty(k, v); } },
    pose(n, up, give, shake) { // n: the drawer's picture, -1 is shut. up: how far the card is down in it
      const c = `drawer${n < 0 ? ' shut' : ''}${n === 6 ? ' full' : ''}${up >= this.deep ? ' empty' : ''}`; if (this.was.c !== c) this.box.className = this.was.c = c;
      Object.assign(this, { n, up }); if (n >= 0) this.put('--n', n); this.put('--up', Math.round(up)); this.put('--give', give); this.put('--shake', shake, this.heavy);
    },
    type(c) { const { ask } = NOTES[this.now]; if (this.was.t === `${this.now} ${c}`) return; this.was.t = `${this.now} ${c}`; this.lines[0].textContent = ask[0].slice(0, c); this.lines[1].textContent = ask[1].slice(0, Math.max(0, c - ask[0].length)); this.plate.classList.toggle('none', !c); this.lines[1].hidden = c <= ask[0].length; },
    draw(face = 'wall') {
      const { g, can, art, hole, x, y } = this, a = art[face].naturalWidth ? art[face] : art.wall; if (!a.naturalWidth) return;
      for (let u = mod(Math.round(hole[0] - x), WIDE) - WIDE; u < can.width; u += WIDE) for (let v = mod(Math.round(hole[1] - y), TALL) - TALL; v < can.height; v += TALL) g.drawImage(a, u, v);
      if (this.over && face === 'wall') { const [i, j] = this.over, u = hole[0] - x + i * ALONG, v = hole[1] - y + j * DOWN; g.fillStyle = '#0e0626'; g.fillRect(u, v, 41, 3); g.fillStyle = '#a394dd'; g.fillRect(u + 3, v + 1, 35, 1); g.drawImage(a, mod(i, 5) * ALONG, mod(j, 6) * DOWN, 41, 22, u, v + 2, 41, 22); g.drawImage(a, mod(i, 5) * ALONG, mod(j, 6) * DOWN + 22, 41, 2, u, v + 24, 41, 2); } // the drawer under the mouse comes a little way out
      if (this.spy?.k && face === 'wall') { const { u, v, i, j, k } = this.spy; g.fillStyle = '#05020f'; g.fillRect(u, v, 41, k + 2); g.drawImage(a, mod(i, 5) * ALONG, mod(j, 6) * DOWN, 41, 22, u, v + k, 41, 22); g.fillStyle = '#0e0626'; g.fillRect(u, v + 22 + k, 41, 2); }
      for (const b of this.bits) { g.fillStyle = b.c; g.fillRect(Math.round(b.x), Math.round(b.y), b.s, 1); }
    },
    hover(e) { const r = this.can.getBoundingClientRect(), d = this.pt.dot, i = Math.floor(((e.clientX - r.left) / d - this.hole[0] + this.x) / ALONG), j = Math.floor(((e.clientY - r.top) / d - this.hole[1] + this.y) / DOWN), was = this.over; if (this.busy || (was && was[0] === i && was[1] === j)) return; this.over = [i, j]; this.draw(); },
    // ── somebody lives in there ── At rest, now and then, a drawer opens a crack. Two eyes look out, left and right, and it shuts again. They are on a canvas of their own, over the dusk: eyes shine
    free() { // a drawer whose upper half nothing stands in front of
      const { can, hole, x, y, pt } = this, o = can.getBoundingClientRect(), d = pt.dot, box = (s) => { const e = pt.$(s, this.el), r = e.getBoundingClientRect(); return r.width && !e.classList.contains('none') ? [(r.left - o.left) / d - 1, (r.top - o.top) / d - 1, (r.right - o.left) / d + 1, (r.bottom - o.top) / d + 1] : [0, 0, 0, 0]; };
      const front = [box('.ask'), box('.card'), box('.drawer'), pt.wide ? [0, 0, 0, 0] : box('h2')], fits = []; for (let i = -8; i < 9; i++) for (let j = -8; j < 9; j++) { const u = Math.round(hole[0] - x) + (i + Math.round(x / ALONG)) * ALONG, v = Math.round(hole[1] - y) + (j + Math.round(y / DOWN)) * DOWN;
        if (u + 9 > 0 && u + 33 < can.width && v > -2 && v + 24 < can.height && !front.some((r) => u + 8 < r[2] && u + 33 > r[0] && v < r[3] && v + 14 > r[1])) fits.push({ u, v, i: i + Math.round(x / ALONG), j: j + Math.round(y / DOWN), k: 0, t: 0 }); }
      return fits.length ? fits[Math.floor(pt.hash(this.seen = (this.seen ?? 0) + 1, 7) * fits.length) % fits.length] : null;
    },
    peek(dt) {
      if (!this.spy) { if (this.idle < this.wait) return; this.spy = this.free(); this.idle = 0; this.wait = 6 + this.pt.hash(this.seen ?? 0, 3) * 5; if (!this.spy) return; }
      const s = this.spy, t = (s.t += dt), k = t < 0.09 ? 1 : t < 0.18 ? 3 : t < 2.72 ? 6 : t < 2.78 ? 3 : 0, look = t < 0.55 || t > 2.66 ? '' : t < 0.63 || (t > 1.9 && t < 2) || t > 2.6 ? 'slit' : t < 1.05 ? 0 : t < 1.5 ? -1 : t < 1.9 ? 1 : 0;
      if (s.k !== k) { s.k = k; this.draw(); } if (s.look !== look) { s.look = look; this.stare(look); } if (t > 2.8) this.gone();
    },
    stare(look) { // '', 'slit', or which way: -1, 0, 1
      const g = this.eyes.getContext('2d'), { u, v } = this.spy, s = this.eyes.style, d = this.pt.dot; g.clearRect(0, 0, 41, 8); if (look === '') return; s.translate = `${u * d}px ${v * d}px`;
      for (const e of [11, 24]) { g.fillStyle = '#c6f03f'; if (look === 'slit') g.fillRect(e, 5, 6, 1); else { g.fillRect(e, 3, 6, 3); g.fillRect(e + 1, 2, 4, 5); g.fillStyle = '#0d0820'; g.fillRect(e + 2 + look, 2, 2, 5); } }
    },
    gone() { if (!this.spy) return; this.spy.k = 0; this.stare(''); this.spy = null; this.idle = 0; },
    dust(n, sides) { // off the edges of the drawers when the wall stops, and from both sides of the one that comes out
      const { hash } = this.pt, { can, front, out } = this, r = (k) => hash(k * 7.3 + this.x, k * 3.1 + this.y + n);
      for (let k = 0; k < n; k++) { const at = k % 2, x = sides ? front[0] + (at ? out + 1 : -2) : r(k) * can.width, y = sides ? front[1] - 8 + r(k + 40) * 40 : Math.floor(r(k + 40) * can.height / DOWN) * DOWN + mod(this.hole[1] - this.y, DOWN) - 3;
        this.bits.push({ x, y, vx: sides ? (at ? 1 : -1) * (12 + r(k + 80) * 46) : (r(k + 80) - 0.5) * 12, vy: sides ? -14 - r(k + 120) * 40 : 0, life: 0.45 + r(k + 160) * 0.5, s: 1 + (k % 3 === 0), c: k % 3 ? '#8b77e0' : '#cabcf2' }); }
    },

    // ── a question ──
    press(i) { this.gone(); this.touched = true; this.ask(i, true); if (this.pt.calm()) this.rest(); const n = NOTES[i]; this.status.textContent = `${n.ask.join(' ')} ${n.says} ${n.then} From ${n.file}.`; },
    ask(i, loud) {
      const n = NOTES[i], way = i < this.now ? -1 : 1, { x, y } = this, far = (from, to, tile, least, way) => from + way * (least + mod(way * (to - from) - least, tile)); // the same drawer of the pattern again, at least this far along
      this.gone(); Object.assign(this, { now: i, loud, busy: true, clock: 0, idle: 0, over: null, asked: this.asked + 1, way, from: { x, y, n: this.n, up: this.up }, to: { x: far(x, n.x * ALONG, WIDE, 11 * ALONG, way), y: far(y, n.y * DOWN, TALL, 6 * DOWN, -1) } });
      this.keys.forEach((k, j) => k.setAttribute('aria-pressed', j === i)); let t = 0; const open = this.n >= 0, T = this.T = [open ? 0.26 : 0.04, loud ? 0.05 : 1.05, 0.62, 0.07, 0.6, 0.14, 0.16, 0.2, 0.05, 0.24].map((d) => (t += d)); // nobody pressed: the question stands there alone for a moment before the wall sets off
      const thud = (dust, sides) => { this.jolt = this.clock; if (this.loud) this.pt.sfx('thud'); if (dust) this.dust(dust, sides); }, say = (k) => () => this.loud && this.pt.sfx(k);
      this.next = [[T[0], () => { this.fill(i); if (open) thud(); }], [T[2], () => thud(6)], [T[4], () => thud(22)], [T[5], say('ding')], [T[6], say('door')], [T[7], () => thud(18, true)], [T[8], say('pop')]];
    },
    fill(i) { const n = NOTES[i]; this.then.textContent = n.then; this.file.textContent = n.file; this.put('--name', (this.out - n.long) >> 1); this.put('--k', i); },
    rest() { Object.assign(this, { busy: false, x: this.to.x, y: this.to.y, idle: 0, rested: 0, wait: 1.8, bits: [] }); this.fill(this.now); this.type(99); this.pose(6, 0, 0, 0); this.draw(); },
    close() { this.gone(); const n = NOTES[2]; Object.assign(this, { busy: false, touched: false, asked: 0, idle: 0, now: 2, jolt: -1, bits: [], over: null, x: n.x * ALONG, y: n.y * DOWN }); this.keys.forEach((k, j) => k.setAttribute('aria-pressed', !j)); this.type(0); this.pose(-1, 999, 0, 0); this.draw(); },

    show() { if (this.pt.calm()) { this.ask(0); this.rest(); } else this.close(); },
    land() { if (!this.busy && !this.asked) this.ask(0); },
    leave() { this.gone(); if (this.busy) this.rest(); else this.draw(); }, hide() { this.close(); },
    frame(el, pt, { dt }) {
      for (const b of this.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 150 * dt; b.vx *= 1 - 2 * dt; b.life -= dt; } const dusty = this.bits.length; if (dusty) this.bits = this.bits.filter((b) => b.life > 0);
      if (!this.busy) { if (dusty) this.draw(); this.idle += dt; this.rested += dt; if (this.asked) this.peek(dt); if (!this.touched && this.asked && this.asked < 3 && this.rested > 5.8 && !this.spy) this.ask(this.asked); return; }
      const t = (this.clock += dt), { T, from, to, way } = this; while (this.next.length && t >= this.next[0][0]) this.next.shift()[1]();
      if (t >= T[9] + 0.02) return this.rest();
      // the wall: along, getting faster until it is stopped. Then up, slower and slower. Both times it goes a little too far
      const a = part(t, T[1], T[2]), b = part(t, T[3], T[4]), along = a < 0.35 ? a * a / 0.7 / 0.825 : (a - 0.175) / 0.825, up = 1 - (1 - b ** 1.5) ** 2.2, wasX = this.x, wasY = this.y;
      this.x = Math.round(from.x + (to.x - from.x) * along + swing(t - T[2], 3 * way)); this.y = Math.round(from.y + (to.y - from.y) * up + swing(t - T[4], -4)); const vx = Math.abs(this.x - wasX) / dt, vy = Math.abs(this.y - wasY) / dt;
      if (this.loud && Math.floor(this.x / 88) + Math.floor(this.y / 54) !== Math.floor(wasX / 88) + Math.floor(wasY / 54)) pt.sfx('tick');
      this.draw(t < T[2] && vx > 380 ? 'rush' : t > T[3] && vy > 240 ? 'fall' : 'wall');
      // the drawer: in and shut, lit, out. The card: down into it, and up with a spring
      const n = t < T[0] ? Math.round(from.n * (1 - part(t, 0.08, T[0]) ** 1.6)) : t < T[5] ? -1 : t < T[6] ? 0 : Math.floor(6 * part(t, T[6], T[7]) ** 1.5), c = part(t, T[8], T[9]), deep = this.deep, s = t - this.jolt;
      this.pose(from.n < 0 && t < T[0] ? -1 : n, t < T[8] ? (t < 0.1 && from.up < deep ? from.up + deep * (t / 0.1) ** 2 : 999) : Math.round(c < 0.6 ? deep * (1 - c / 0.6) ** 1.6 - 3 * (c / 0.6) : -3 * (1 - (c - 0.6) / 0.4)), t >= T[7] ? (t < T[7] + 0.05 ? 2 : t < T[7] + 0.1 ? 1 : 0) : 0, this.jolt < 0 || s > 0.13 ? 0 : s < 0.05 ? 1 : s < 0.09 ? -1 : 1);
      this.type(Math.floor(t * 46));
    },
  });
}
