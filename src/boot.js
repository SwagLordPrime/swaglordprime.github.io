// The set switches on: under three seconds, once, for somebody who comes in at the front door (src/head.js puts `boot` on <html>).
// The room at night, the cat on the television. One eye opens, the tail comes down on the red knob, and the thirteen tiles are dealt on the glass. Then the camera
// goes in, and the picture on the glass grows until it is the page: the same tiles in the same places, and nothing in between. Last comes the cat, on the spot she keeps.
// Any touch, key or turn of the wheel and it is over. at(t) says what there is to see after t seconds and nothing else decides, so it can be filmed (?still&boot).
(() => {
  const root = document.documentElement, box = document.getElementById('boot'), film = new URLSearchParams(location.search).has('boot'); if (film) root.classList.add('boot');
  if (!root.classList.contains('boot')) return box.remove();
  if (!film && document.visibilityState === 'visible' && box.getAnimations && (box.getAnimations()[0]?.currentTime ?? 0) > 1500) { root.classList.remove('boot'); return box.remove(); } // this script came late: enough waited, straight to the page
  const room = box.firstElementChild, glass = box.querySelector('.n-glass'), card = document.getElementById('card'), row = card.querySelector('.r3'), words = [...card.querySelectorAll('.line b, .hire')], star = document.getElementById('star'), dial = document.getElementById('dial'), arrow = card.querySelector('.next');
  const put = (el, k, v) => { if ((el.getAttribute(k) ?? null) !== v) v === null ? el.removeAttribute(k) : el.setAttribute(k, v); }, during = (t, a, b) => t >= a && t < b;
  const EYE = 0.3, DOWN = 0.66, CLICK = 0.8, DEAL = CLICK + 0.22, EACH = 0.034, HOT = 0.05, IN = DEAL + 13 * EACH + 0.2, FRAME = 0.05, ZOOM = [0.14, 0.34, 0.62, 1], CUT = IN + ZOOM.length * FRAME, CAT = CUT + 0.09, SAY = CUT + 0.25, END = CUT + 0.8; let over = false, first = 0, was = '', paper = null, home = null;

  // the glass, k of the way from where it stands in the room (0) to all of the screen (1), and on it the first n tiles, the last of them still in the wrong colours
  function picture(k, n, hot) {
    const key = [k, n, hot].join(); if (key === was) return; was = key; const { u, w, h, high } = PTtiles(); if (!u) return;
    if (!paper) { paper = document.createElement('canvas'); paper.width = w; paper.height = h; paper.style.cssText = `width:${w * u}px;height:${h * u}px`; glass.querySelector('.n-show').append(paper); }
    home ??= glass.getBoundingClientRect(); const all = Math.max(w * u / home.width, h * u / home.height) * 1.02, mix = (a, b) => a + (b - a) * k;
    if (k) { room.style.setProperty('--d', `${mix(1, all) * home.width / 108}px`); room.style.setProperty('--cx', `${mix(home.left + home.width / 2, w * u / 2)}px`); room.style.setProperty('--cy', `${mix(home.top + home.height / 2, h * u / 2)}px`); }
    const r = glass.getBoundingClientRect(), x = Math.max(0, Math.ceil(r.left / u)), y = Math.max(0, Math.ceil(r.top / u)); paper.style.left = `${-r.left}px`; paper.style.top = `${-r.top}px`; const g = paper.getContext('2d'); g.clearRect(0, 0, w, h);
    PTtiles(g, k === 1 ? null : { x, y, w: Math.min(w, Math.floor(r.right / u)) - x, h: Math.min(k ? high : h, Math.floor(r.bottom / u)) - y }, n, hot);
  }
  function at(t) {
    if (t < CUT) {
      put(box, 'data-eye', t >= EYE ? '' : null); put(box, 'data-tail', during(t, DOWN, DOWN + 0.07) || during(t, CLICK + 0.14, CLICK + 0.2) ? '1' : during(t, DOWN + 0.07, CLICK + 0.14) ? '2' : null); const s = t - CLICK - 0.2; put(box, 'data-swing', s < 0 ? null : s < 0.09 ? '1' : s < 0.2 ? '2' : s < 0.3 ? '1' : null); put(box, 'data-press', during(t, CLICK, CLICK + 0.09) ? '' : null); put(box, 'data-on', t >= CLICK ? '' : null);
      const k = t - CLICK - 0.03; put(room, 'data-tv', k < 0 ? 'off' : k < 0.05 ? 'dot' : k < 0.1 ? 'line' : k < 0.16 ? 'slit' : 'on'); put(room, 'data-dark', k < 0.1 ? '' : null); put(box, 'data-in', t < IN ? null : '');
      if (t >= DEAL) { const n = Math.min(13, Math.floor((t - DEAL) / EACH + 1e-6) + 1); picture(t < IN ? 0 : ZOOM[Math.min(ZOOM.length - 1, Math.floor((t - IN) / FRAME + 1e-6))], n, n - Math.min(13, Math.max(0, Math.floor((t - HOT - DEAL) / EACH + 1e-6) + 1))); } return;
    }
    if (!root.classList.contains('boot-in')) { root.classList.add('boot-in'); box.style.display = 'none'; }
    const c = t - CAT; star.classList.toggle('in', c >= 0); star.classList.toggle('s0', during(c, 0, 0.045)); star.classList.toggle('s1', during(c, 0.045, 0.09)); star.classList.toggle('s2', during(c, 0.09, 0.15)); row.classList.toggle('jolt', during(c, 0.09, 0.15));
    words.forEach((w, i) => w.classList.toggle('in', t >= SAY + i * 0.16)); dial.classList.toggle('in', t >= SAY + 0.38); arrow.classList.toggle('in', t >= SAY + 0.48);
  }
  const GESTURES = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'click'];
  const skip = (e) => { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return e.key === 'Tab' && done(); e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'pointerdown' || e.type === 'touchstart') { done(true); } else done(); }; // the first touch is for the skip alone: it opens nothing and flips nothing
  function done(touch) {
    if (over) return; over = true; root.classList.remove('boot', 'boot-in'); box.remove(); for (const el of [star, dial, arrow, row, ...words]) el.classList.remove('in', 's0', 's1', 's2', 'jolt'); removeEventListener('resize', turned);
    const off = () => { for (const g of GESTURES) removeEventListener(g, skip, true); }; if (touch) setTimeout(off, 350); else off();
  }
  const turned = () => { if (paper && PTtiles().w !== paper.width) done(); }; // the window has another shape now: the page is ready, the film is not
  if (film) { PT.boot = at; return at(0); }
  for (const g of GESTURES) addEventListener(g, skip, { capture: true, passive: false }); addEventListener('resize', turned);
  // it waits for its pictures, but not for long
  const pictures = ['room', 'set', 'cat', 'tail', 'knob', 'window', 'lamp', 'reach', 'peek'].map((n) => { const i = new Image(); i.src = `images/night-${n}.png`; return i.decode().catch(() => {}); }); let ready = false; Promise.all(pictures).then(() => { ready = true; });
  const born = performance.now(), tick = (now) => {
    if (over) return; if (!ready && !first) { if (now - born > 1600) return done(); return requestAnimationFrame(tick); } // a slow line: straight to the page
    if (!first) { first = now; box.style.animation = 'none'; setTimeout(done, 5000); } const t = (now - first) / 1000; if (t >= END) return done(); at(t); requestAnimationFrame(tick);
  }; requestAnimationFrame(tick);
})();
