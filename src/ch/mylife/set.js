// MyLife Hub. A check is good for one day. Four apps report, then a day goes by on the clock on the wall, and each reading goes when its day is over, because
// nobody asked again; the clock stands still for a moment, so that you see it happen. Then somebody asks again, one after the other, the way a tap does it, and
// everything rests: two are fine, one is off, and one nobody ever asked. A tap asks. Six seconds after the last one another day goes by.
// The time is the visitor's own; the readings are made up, and the page says so. The station's cat sleeps on the clock through all of it. It breathes, and that is all it does.
// Whoever let a creature go in the Common Room meets it here once more, when everything rests: there is no way across this channel, so it looks out of the app nobody checks.
PT.set('mylife', (() => {
  const DAY = 1440, STEP = 10, PACE = DAY / STEP / 3, INK = '#140303', RED = '#ff5545', SAYS = { ok: 'OK', off: 'off', nil: 'no reading', blank: '', ask: 'checking' };
  let pic, box, cv, cat, g, note, tiles, pt, was = '', tick = 0, day = 0, t = 0, plan = [], hold = 0, beat = 0, real = 0, going = false, again = Infinity, sky = 0, turns = 0, told = '';
  const wait = (s, fn) => plan.push([t + s, fn]);

  // digits out of thick bars, in whole dots: [uprights: left top, left bottom, right top, right bottom], [bars: top, middle, bottom]
  const BARS = { 0: ['1111', '101'], 2: ['0110', '111'], 3: ['0011', '111'], 4: ['1011', '010'], 5: ['1001', '111'], 6: ['1101', '111'], 7: ['0011', '100'], 8: ['1111', '111'], 9: ['1011', '111'] };
  function draw(ch, x, w, h, s, b) {
    const R = (a, y, ww, hh) => g.fillRect(x + a, y, ww, hh), mid = (h - b) >> 1, cut = (a, y, dx, dy, n) => { for (let i = 0; i < n; i++) g.clearRect(dx > 0 ? x + a : x + a - (n - i) + 1, y + dy * i, n - i, 1); };
    if (ch === ':') { const q = Math.max(2, Math.round((h - 2 * w) / 3.2)); g.fillRect(x, q, w, w); g.fillRect(x, h - q - w, w, w); return; }
    if (ch === '1') { const m = (w - s) >> 1; R(m, 0, s, h); R(1, 0, m, b); R(0, h - b, w, b); return; }
    const [v, f] = BARS[ch], half = mid + b; if (v[0] === '1') R(0, 0, s, half); if (v[1] === '1') R(0, mid, s, h - mid); if (v[2] === '1') R(w - s, 0, s, half); if (v[3] === '1') R(w - s, mid, s, h - mid);
    if (f[0] === '1') R(0, 0, w, b); if (f[1] === '1') R(0, mid, w, b); if (f[2] === '1') R(0, h - b, w, b);
    if (ch === '4') return; const n = s > 9 ? 4 : h < 20 ? 2 : 3; cut(0, 0, 1, 1, ch === '7' ? 0 : n); cut(w - 1, 0, -1, 1, ch === '7' || ch === '5' ? 0 : n); cut(0, h - 1, 1, -1, ch === '2' ? 0 : n); cut(w - 1, h - 1, -1, -1, ch === '2' || ch === '7' ? 0 : n);
  }
  function clock(now) { // now: night and day come at once, not in three steps
    const d = new Date(), m = (d.getHours() * 60 + d.getMinutes() + day) % DAY, night = m >= 22 * 60 || m < 6 * 60 ? 3 : 0; if (now || pt.calm()) sky = night; else if (sky !== night && t >= turns) { sky += Math.sign(night - sky); turns = t + 0.08; }
    const on = going || pt.calm() || t % 2 < 1, text = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const dot = pt.dot, wide = pt.wide, W = wide ? 152 : 111, H = Math.floor(box.clientHeight / dot + 0.02), key = `${text} ${H} ${dot} ${on} ${sky}`; if (key === was || H < 8) return; was = key; pic.classList.add('told'); pic.classList.toggle('tight', dot < 2.5); pic.dataset.sky = sky;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } cv.style.width = `${W * dot}px`; cv.style.height = `${H * dot}px`; box.style.setProperty('--tall', H); g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.fillStyle = sky > 1 ? RED : INK;
    const w = wide ? 32 : 23, gap = wide ? 4 : 3, s = wide ? 11 : 8, b = Math.min(wide ? 13 : 9, Math.max(3, Math.round(H * 0.2))); let x = 0;
    for (const ch of text) { const c = ch === ':' ? (wide ? 8 : 7) : w; if (ch !== ':' || on) draw(ch, x, c, H, s, b); x += c + gap; }
  }
  const room = () => { pic.classList.remove('cat'); pic.classList.toggle('cat', pt.wide || box.clientHeight / pt.dot >= 28); clock(true); }; // the cat only where the digits stay large under it
  const DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '); // the browser's own words for it take ten times as long as the rest of the channel
  const today = () => { const d = new Date(); return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`; }, tell = (s) => { if (s !== told) note.textContent = told = s; };

  // a tile: what it says, and since when. made is the minute of its check, counted from now
  const alive = (q) => q.is === 'ok' || q.is === 'off';
  function age(q) { const m = day - q.made, h = m / 60 | 0, says = q.is === 'nil' ? q.asked ? 'too old' : 'never' : !alive(q) ? '' : m < 1 ? 'now' : m < 60 ? `${m}&nbsp;min${m < 10 ? '<s> ago</s>' : ''}` : `${h}&nbsp;h<s> ago</s>`; if (says !== q.old) q.em.innerHTML = q.old = says; q.el.style.setProperty('--left', alive(q) ? Math.max(0, Math.ceil(54 * (1 - m / DAY))) : 0); }
  function put(q, is) { q.is = is; q.el.className = `tile ${is}`; q.sr.textContent = SAYS[is]; if (alive(q)) q.asked = true; age(q); }
  const pose = (q, n) => { if (n) q.el.dataset.f = n; else delete q.el.dataset.f; };
  function flap(q, is, sound, pace = 0.05) { if (sound) pt.sfx(sound); const turn = typeof is === 'function' ? is : () => put(q, is); if (pt.calm()) return turn(); pose(q, 1); wait(pace, () => pose(q, 2)); wait(2 * pace, turn); wait(3 * pace, () => pose(q, 1)); wait(4 * pace, () => pose(q, 0)); }
  function start() { for (const q of tiles) { pose(q, 0); q.made = q.from === undefined ? 0 : -q.from; q.asked = false; put(q, q.first); } }
  function check(q, done) { put(q, 'ask'); [1, 2, 3].forEach((n) => (n < 2 ? q.el.style.setProperty('--n', n) : wait(n * 0.14 - 0.14, () => q.el.style.setProperty('--n', n)))); wait(0.46, () => { q.made = day; flap(q, q.says, 'ding'); done?.(); }); }
  function ask(q) {
    if (q.is === 'ask' || q.is === 'blank' || q.el.dataset.f) return; pt.sfx('tick'); clearTimeout(q.end); if (guest?.q === q) shoo();
    if (pt.calm()) { q.made = day; put(q, q.says); tell('Checked just now.'); q.end = setTimeout(() => tell('A check lasts one day.'), 5000); return; }
    again = Infinity; hold = 1.6; check(q, () => { tell('Checked just now.'); again = t + 6; wait(1.1, visit); });
  }
  const pass = () => { shoo(); going = true; again = Infinity; beat = hold = 0; tell('A day goes by.'); };
  // the creature: up to its eyes, a look to both sides, then all of it, and gone again. A hand near it, and it looks there
  let guest = null, met = null;
  const shoo = () => { guest?.hole.remove(); guest?.q.el.classList.remove('peek'); guest = null; };
  function visit() {
    const who = typeof CRITTER === 'undefined' ? null : CRITTER.who?.(), q = [...tiles].reverse().find((q) => q.is === 'nil' && !q.el.dataset.f); let here = false; try { here = !!sessionStorage.getItem('primetime-critter'); } catch { /* then it isn't about */ }
    if (guest || going || !who || !here || met === who || !q || pt.calm()) return;
    const a = CRITTER.actor(), hole = document.createElement('span'), me = guest = { q, hole, a, free: false, shut: 0 }, soon = (s, fn) => wait(s, () => guest === me && fn()), y = (n) => { a.el.style.translate = `0 calc(${n} * var(--dot))`; }, look = (x, y = 0, mood = 'calm') => { a.look = { mood, x, y }; a.draw(); };
    hole.className = 'hole'; hole.append(a.el); again = again < Infinity ? Math.max(again, t + 6.5) : again; let s = 0.3; /* the next day waits for it */ const move = (list, pace = 0.045) => { for (const n of list) soon(s += pace, () => y(n)); };
    flap(q, () => {
      if (guest !== me) return; q.el.classList.add('peek'); q.el.append(hole); const room = Math.floor(hole.clientHeight / pt.dot + 0.02), all = who.high, up = Math.max(6, all - room), eyes = Math.max(up, who.B.h + 4 - who.B.face.y - (who.B.face.size >> 1)), hop = up > 6 ? 0 : 3; y(all + 2); look(0); // how deep it stands: to its eyes, and then to its legs, which nobody would see on this black, or as far as its head finds room
      move([all - 2, eyes + 5, eyes + 1, eyes]); soon(s + 0.25, () => look(-1)); soon(s + 0.85, () => look(1)); soon(s + 1.4, () => { look(0); me.shut = 0.12; }); s += 1.65;
      if (up < eyes || hop) move([eyes + 2, Math.round((up + eyes) / 2), up - hop, up - hop, up]); soon(s, () => { met = who; me.free = true; me.blink = 0.9; });
      soon(s += 2.3, () => { me.free = false; look(0, 1); }); s += 0.25; move([up + 2, eyes, eyes + 8, all + 2]); soon(s + 0.15, () => flap(q, () => { if (guest !== me) return; shoo(); put(q, 'nil'); }, 'gulp'));
    }, 'tick');
  }
  function mind(dt) { // while it stands there
    const { a, free } = guest; if (free) { const r = a.el.getBoundingClientRect(), d = pt.dot, p = pt.point, dx = (p.x * pt.width - r.left) / d - 30, dy = (p.y * innerHeight - r.top) / d - 26, near = p.h > 0.15, side = (v, k) => near && Math.abs(v) >= k ? Math.sign(v) : 0; a.look = { mood: 'happy', x: side(dx, 8), y: side(dy, 8) }; if ((guest.blink -= dt) <= 0) { guest.blink = 1.3; guest.shut = 0.12; } }
    if ((guest.shut -= dt) > 0) a.look = { ...a.look, shut: true }; else if (a.look.shut) a.look = { ...a.look, shut: false }; a.draw();
  }
  function on() { // ten minutes pass
    day += STEP; let k = 0;
    for (const q of tiles) if (alive(q)) {
      if (day - q.made < DAY) { age(q); continue; } const at = 0.08 * k++; q.is = 'going'; q.el.style.setProperty('--left', 0); hold = 0.45 + at; tell('A check lasts one day.'); // its day is over: it starts, it goes, and the clock waits
      wait(at, () => pose(q, 'l')); wait(at + 0.045, () => pose(q, 'r')); wait(at + 0.09, () => flap(q, 'nil', 'gulp', 0.034));
    }
    if (day < DAY) return; going = false; day = 0; if (again < Infinity) again = t + 7.5; for (const q of tiles) q.made -= DAY; // a check made on the way has its own day to last
    let s = 0.5; for (const q of tiles) if (q.first !== 'nil') { wait(s, () => { if (q.is === 'nil' && !q.el.dataset.f && guest?.q !== q) pose(q, 'd'); }); wait(s + 0.11, () => { if (q.el.dataset.f !== 'd') return; pose(q, 0); check(q); }); s += 0.42; }
    wait(s + 0.5, () => { tell('Tap one to check it.'); wait(0.7, visit); });
  }
  return {
    mount(el, api) {
      pt = api; pic = pt.$('.pic', el); box = pt.$('.clock', el); cv = pt.$('canvas', el); cat = pt.$('.nap', el); note = pt.$('.note span', el);
      tiles = pt.$$('.tile', el).map((el) => ({ el, em: pt.$('em', el), sr: pt.$('.sr', el), first: el.classList[1], says: el.classList[1] === 'nil' ? 'ok' : el.classList[1], from: el.dataset.age && Number(el.dataset.age) }));
      for (const q of tiles) q.el.addEventListener('click', () => ask(q)); addEventListener('resize', () => requestAnimationFrame(room)); start(); tell(today()); room();
    },
    show() { plan = []; shoo(); day = 0; going = false; again = Infinity; start(); tell(today()); if (!pt.calm()) for (const q of tiles) put(q, 'blank'); clock(true); },
    land() {
      clock(true); if (pt.calm()) { tick = setInterval(clock, 5000, true); return; } plan = []; tiles.forEach((q, i) => wait(0.15 + i * 0.15, () => flap(q, q.first, q.first === 'nil' ? 'gulp' : 'tick', 0.034))); wait(1.7, () => pass());
    },
    leave() { clearInterval(tick); for (const q of tiles) clearTimeout(q.end); plan = []; shoo(); day = 0; going = false; again = Infinity; start(); tell(today()); clock(true); },
    hide() { plan = []; shoo(); },
    frame(el, _, { dt, f }) {
      if (f < 1) return; t += dt; for (let i = 0; i < plan.length; i++) if (plan[i][0] <= t) plan.splice(i--, 1)[0][1]();
      if (hold > 0) hold -= dt; else if (going) for (beat += dt * PACE; beat >= 1 && going && hold <= 0; beat--) on(); else if (t >= again) pass();
      if (!going && (real += dt) >= 60) { real = 0; for (const q of tiles) if (alive(q)) { q.made--; age(q); } } if (guest) mind(dt); clock(); const up = t % 5 > 4; if (cat.up !== up) cat.classList.toggle('up', cat.up = up);
    },
  };
})());
