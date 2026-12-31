// The Vault. Somebody tries the wheel from this side: a jerk, a harder one, and then the answer is no. After that it is the visitor's: the wheel turns in the
// hand, a hard step at a time, and almost half way round the answer is the same; "Open it" turns it for you. The third time the slot shuts as well, for a while.
PT.set('vault', (() => {
  const MOOD = { open: 0, half: 1, dark: 2, wide: 3, cross: 4 }, LOOKS = [[0, 1], [-1, 0], [1, 0], [0.7, 0.8], [-0.8, 0.6], [0, 0.2]], HOT = '#ff3b4a';
  let scene, door, slot, wheel, irises, say, pt, lamp, letter, cool, hand = null, pulled = false, times = 0, busy = false, acting = false, timers = [], plan = [], clock = 0, eyes = null, size = '', next = 0, rest = 0, blink = 0, idle = [0, 1];
  const later = (ms, fn) => (pt.calm() ? timers.push(setTimeout(fn, ms)) : plan.push([clock + ms / 1000, fn])), stop = () => { timers.forEach(clearTimeout); timers = []; plan = []; acting = false; };
  const mood = (m) => { door.style.setProperty('--mood', MOOD[m]); blink = Math.max(blink, 1.5); }, turn = (n) => door.style.setProperty('--turn', n), push = (yes) => scene.classList.toggle('push', yes);
  const look = (x, y, s = 1) => { idle = [x, y]; rest = clock + s; };
  // red light, down to this channel's letter and the lamp over it
  function hot(yes) { scene.classList.toggle('no', yes); letter?.style.setProperty('--c', yes ? HOT : cool); if (yes || lamp?.style.getPropertyValue('--lit') === HOT) lamp?.style.setProperty('--lit', yes ? HOT : cool); }
  const quiet = () => { stop(); hand = null; busy = false; hot(false); push(false); say.textContent = ''; turn(0); mood('open'); };
  function no(mine = true) {
    busy = true; times++; const shut = times === 3; hot(true); mood('cross'); push(false); turn(2); pt.sfx('buzz'); if (mine) say.textContent = 'No.';
    if (shut) later(pt.calm() ? 0 : 650, () => { scene.classList.add('shut'); pt.sfx('thud'); });
    later(shut ? 2000 : 1500, () => {
      busy = acting = false; hot(false); say.textContent = ''; mood('open'); if (pt.calm()) turn(0); else { turn(1); later(130, () => turn(0)); }
      if (shut) later(3500, () => { times = 1; mood('half'); look(0, 0, 2); scene.classList.remove('shut'); later(1400, () => mood('open')); }); else if (!mine) later(2500, rock);
    });
  }
  const spin = (at) => { for (const n of [1, 2, 3]) later(at + n * 150 - 150, () => { turn(n); push(true); pt.sfx('tick'); }); return at + 520; };
  function press() { if (busy) return; stop(); busy = true; push(false); if (pt.calm()) return no(); mood('wide'); later(spin(0), () => no()); }

  // milliseconds, which of the wheel's six pictures (5 is a little to the left, 1 to 3 are to the right), and whether somebody leans on it
  const go = (at, list) => { for (const [ms, n, hit] of list) later(at + ms, () => { turn(n); if (hit !== undefined) push(!!hit); if (hit) pt.sfx('tick'); }); };
  function somebody() {
    acting = true; look(0, 1, 9);
    go(750, [[0, 5], [90, 1, 1], [120, 2], [270, 1, 0], [310, 0], [350, 5], [410, 0]]); later(840, () => mood('wide')); later(1250, () => mood('open'));
    go(1600, [[0, 5], [60, 4], [170, 5], [200, 0], [230, 1, 1], [260, 2], [290, 3, 1], [380, 2], [430, 3, 1], [480, 2], [530, 3, 1], [650, 2, 0], [690, 1], [730, 0], [770, 5], [810, 4], [880, 5], [940, 0]]);
    later(1830, () => mood('wide')); later(2300, () => { mood('half'); look(0, 0, 9); }); later(3180, () => mood('wide')); later(spin(2800), () => no(false));
  }
  function rock() { look(0, 1, 0.9); go(250, [[0, 1], [90, 0], [180, 5], [270, 0]]); later(7000, rock); }

  // the wheel in the hand: 12 degrees a step, six steps and it looks the same again
  function grab(e) {
    pulled = false; if (e.button || hand || busy) return; const r = wheel.getBoundingClientRect(), R = r.width / 2, x = r.left + R, y = r.top + R; if (Math.hypot(e.clientX - x, e.clientY - y) > R * 1.08) return;
    if (plan.length) { stop(); push(false); turn(0); mood('open'); }
    hand = { id: e.pointerId, x, y, R, from: e, at: null, sum: 0, n: 0 }; door.setPointerCapture(e.pointerId); pull(e);
  }
  function pull(e) {
    if (e.pointerId !== hand?.id || busy) return; const dx = e.clientX - hand.x, dy = e.clientY - hand.y; if (Math.hypot(dx, dy) < hand.R * 0.22) return; /* over the hub no direction means anything */
    const a = Math.atan2(dy, dx), by = hand.at === null ? 0 : Math.atan2(Math.sin(a - hand.at), Math.cos(a - hand.at)); hand.at = a; if (Math.abs(by) < 1.2) hand.sum += by; /* straight across is not a turn */
    const n = Math.round(hand.sum * 15 / Math.PI); if (n === hand.n) return; pulled = true; hand.n = n; turn((n % 6 + 6) % 6); mood('wide'); pt.sfx('tick'); if (Math.abs(n) > 12) no();
  }
  function drop(e) {
    if (e.pointerId !== hand?.id) return; const { from, n } = hand, dx = e.clientX - from.clientX, dy = e.clientY - from.clientY; hand = null;
    if (pulled && !busy) { let k = (n % 6 + 6) % 6; const on = n > 0 ? -1 : 1, back = () => { if (k % 6 === 0) { turn(0); return mood('open'); } k += on; turn(k % 6); later(40, back); }; back(); } // let go too early, it springs back
    if (e.type === 'pointerup' && e.pointerType === 'touch' && e.timeStamp - from.timeStamp < 380 && Math.abs(dy) > 45 && Math.abs(dy) > 2.2 * Math.abs(dx)) { pulled = true; pt.flip(dy < 0 ? 1 : -1); } // a flick is meant for the channel
  }
  const over = (e, n) => { if (e.pointerType !== 'mouse' || busy || hand || acting) return; stop(); turn(n); if (!n) later(6000, rock); }; // a mouse on it moves it a step
  return {
    mount(el, api) {
      pt = api; [scene, door, slot, wheel, say] = ['.scene', '.door', '.slot', '.wheel', '[role=status]'].map((s) => pt.$(s, el)); irises = pt.$$('.iris', el);
      lamp = pt.$('#pin'); letter = pt.$('#dial a[href="#vault"]'); cool = letter?.style.getPropertyValue('--c');
      door.addEventListener('click', (e) => { if (!pulled || !e.detail) press(); }); pt.$('.try', el).addEventListener('click', press);
      door.addEventListener('pointerdown', grab); door.addEventListener('pointermove', pull); door.addEventListener('pointerup', drop); door.addEventListener('pointercancel', drop);
      wheel.addEventListener('pointerenter', (e) => over(e, 1)); wheel.addEventListener('pointerleave', (e) => over(e, 0));
    },
    show() { if (!pt.calm()) { mood('dark'); blink = 9; } },
    land() { if (pt.calm()) return mood('open'); mood('dark'); blink = 0.42; somebody(); look(-1, 0, 0.6); later(600, () => look(0, 1, 9)); },
    leave() { quiet(); times = 0; scene.classList.remove('shut'); },
    hide() { stop(); },
    frame(el, _, { t, f }) {
      clock = t; if (f < 1) return; for (let i = 0; i < plan.length; i++) if (plan[i][0] <= t) plan.splice(i--, 1)[0][1]();
      if (t < next) return; next = t + 0.066;
      const { width: W, height: H, dot, wide, point } = pt, key = `${W} ${H}`; if (key !== size) { const r = slot.getBoundingClientRect(), a = (wide ? 30 : 21) * dot; size = key; eyes = [r.left + r.width / 2 - a, r.left + r.width / 2 + a, r.top + r.height / 2]; }
      if (!busy && !(hand && pulled)) { if (t > rest) look(...LOOKS[Math.random() * LOOKS.length | 0], 1.1 + Math.random() * 1.8); const was = Math.ceil(blink / 0.08), is = Math.ceil((blink -= 0.066) / 0.08); if (is !== was && is < 4) door.style.setProperty('--mood', [0, 1, 2, 1][Math.max(0, is)]); if (blink < 0) blink = 2.5 + Math.random() * 3.5; }
      const [mx, my] = wide ? [10, 7] : [7, 5];
      irises.forEach((el, i) => {
        const dx = point.x * W - eyes[i], dy = point.y * H - eyes[2], far = Math.hypot(dx, dy) || 1, q = Math.min(1, far / (34 * dot)), [gx, gy] = point.h > 0.06 && !acting ? [dx / far * q * mx, dy / far * q * my] : [idle[0] * mx, idle[1] * my];
        const p = el.at ??= [3, 1], step = (a, b) => a + Math.sign(b - a) * Math.min(3, Math.abs(b - a)), x = step(p[0], Math.round(gx)), y = step(p[1], Math.round(gy)); if (x === p[0] && y === p[1]) return;
        el.at = [x, y]; el.style.setProperty('--x', x); el.style.setProperty('--y', y);
      });
    },
  };
})());
