// ── a creature that was put live in the Common Room, and its life afterwards ──
// It runs through every channel that comes after, once, over whatever stands in its way: never in front of a word or a key, and where there is no way
// through it stays out. Whoever has eyes looks after it. It sleeps beside the cat on the first screen and at the end (src/ch/sign-off/set.js), on the next visit too: its line stays in this browser.
(() => {
  // When it comes, in seconds after somebody has landed: every channel has its own best moment first. (The first channel after it left its card is another matter: there it is only just ahead of whoever follows.)
  const WHEN = { grimoire: 3.4, 'live-translator': 5.8, 'estate-memory': 4, vault: 5, rules: 4.7, infomercial: 5.2, contact: 3.4 }, AHEAD = 0.35;
  const OVER = { vault: '.door' }; // what it may cross there, though it can be pressed. Proof is full from edge to edge, no way in; so is MyLife, where it looks out of one of the apps instead (its own set.js)
  const KEY = 'primetime-critter', W = 60, H = 44, MID = 30, FOOT = 41, LEG = 5, DUCK = 3; // the paper it is drawn on, where on it it stands, and how far it can duck
  const been = new Set(); let who = null, runs = false, now = null, nest = null;
  const keep = (store, d) => { try { if (d) window[store].setItem(KEY, JSON.stringify(d)); else window[store].removeItem(KEY); } catch { /* then it lives as long as the page */ } }, find = (store) => { try { const d = JSON.parse(window[store].getItem(KEY)); return d?.p?.length && d.l?.length ? d : null; } catch { return null; } };
  function wake(d) { // from its line, small enough for the spot beside the cat
    try { const B = CRITTER.body(d.p, 26, 22, 15), l = (d.l.length > 3 && B.w < 25) || (d.l.length > 2 && B.w < 19) ? [d.l[0], d.l[d.l.length - 1]] : d.l; who = { B, line: d.p, all: d.l, legs: l.map(([a, o]) => [a, Math.sign(o) * Math.min(2, Math.abs(o))]), left: Math.ceil(B.cx) + 2, right: Math.ceil(B.w - B.cx) + 3, high: B.h + LEG + 2 }; } catch { who = null; }
  }
  CRITTER.pack = (B) => { const p = B.P, m = Math.max(1, ...p.map((q) => Math.max(q[0], q[1]))); return p.map((q) => [Math.round(q[0] / m * 200), Math.round(q[1] / m * 200)]); };
  CRITTER.home = (d) => { stop(); nest?.remove(); nest = null; been.clear(); who = null; runs = !!d; keep('localStorage', d); keep('sessionStorage', d); if (d) wake(d); };
  CRITTER.step = (n, s) => { const k = s % 4; if (n === 1) return { bob: [0, 3, 4, 2][k] }; const up = [], go = []; for (let i = 0; i < n; i++) { const q = (k + (i % 2) * 2) % 4; go.push([1, 0, -1, 0][q]); up.push(q === 3 ? 2 : 0); } return { up, go, bob: k % 2 }; };
  CRITTER.who = () => who;

  // one creature on its own small piece of paper. Whoever has it says how it stands (low, pose, a), where it looks and how much light falls on it, and calls draw
  CRITTER.actor = () => {
    const el = document.createElement('canvas'), cx = el.getContext('2d'), img = cx.createImageData(el.width = W, el.height = H), px = new Uint32Array(img.data.buffer); let was = '';
    el.className = 'guest'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;max-width:none;image-rendering:pixelated;pointer-events:none;width:calc(60 * var(--dot));height:calc(44 * var(--dot))';
    return { el, x: 0, y: 0, a: 0, low: false, pose: null, light: 1, look: { mood: 'calm', x: 1, y: 0 },
      draw() {
        const { low, pose, light, look, a } = this, s = JSON.stringify([low, pose, light, look, a]); if (s === was || !who) return; was = s; px.fill(0);
        const long = low ? 2 : LEG - (pose?.crouch ?? 0), f = CRITTER.map(who.B, who.legs, long, low ? null : pose), k = light;
        CRITTER.stamp((x, y, v) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const m = v[0] + v[1] + v[2] > 740 ? 1 : k; px[y * W + x] = 0xff000000 | v[2] * m << 16 | v[1] * m << 8 | v[0] * m; }, f, MID, FOOT - 2 - (pose?.bob ?? 0) - long - who.B.h + 1 + who.B.cy, a, look); // in the dark only the white of its eyes is left
        cx.putImageData(img, 0, 0);
      } };
  };

  // ── running through ──
  function ground(c, pt) { // how high the ground is, for every place from the left edge to the right one, in pixels of the art above the strip, and how far it has to duck there
    const d = pt.dot, pic = pt.$('.pic', c.scene); if (!pic) return null; const o = pic.getBoundingClientRect(), wide = Math.ceil(o.width / d), no = [], seen = (e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.opacity !== '0' && s; };
    const add = (r, edge, lid = 0) => { if (r.width > 2 && r.height > 2 && r.bottom > o.top && r.top < o.bottom) no.push([(r.left - o.left) / d - 1, (r.right - o.left) / d + 1, (o.bottom - r.bottom) / d - 1 + lid, (o.bottom - r.top) / d + (edge ? -1 : 1)]); };
    const walk = document.createTreeWalker(pic, NodeFilter.SHOW_TEXT), range = document.createRange(), boxes = new Set();
    for (let t; (t = walk.nextNode());) { // a word, with the box it stands in
      let e = t.parentElement, box = null; if (!t.data.trim() || !seen(e)) continue; if (e.matches('.sr')) { const word = e; box = e = e.parentElement; if (e === pic) continue; for (const k of e.children) if (k !== word && seen(k)) boxes.add(k); } /* a word that is drawn: the drawing stands beside it */ for (; e && e !== pic; e = e.parentElement) { const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width < o.width * 0.97 && r.height < o.height * 0.7 && (parseFloat(s.borderTopWidth) > 0 || !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(s.backgroundColor) || /^(a|button)$/i.test(e.tagName))) box = e; }
      if (box) boxes.add(box); else { range.selectNodeContents(t); add(range.getBoundingClientRect()); }
    }
    for (const e of pic.querySelectorAll('a, button, input, h2, .eye, canvas:not(.guest)')) if (seen(e) && (e.tagName !== 'CANVAS' || e.offsetHeight < o.height * 0.6)) boxes.add(e); /* a small canvas is a clock or a sign, and nobody runs across an eye: along its lower lid is as near as it gets */ for (const e of boxes) if (!OVER[c.id] || !e.matches(OVER[c.id])) add(e.getBoundingClientRect(), true, e.matches('.eye') ? 5 : 0);
    const tall = who.high + 1, top = Math.floor(o.height / d), way = [], duck = []; for (let x = -who.right; x <= wide + who.left; x++) { let y = -1, low = 0; for (let again = true; again;) { again = false; for (const [l, r, lo, hi] of no) if (x + who.right > l && x - who.left < r && lo < y + tall && hi > y) { if (lo >= y + tall - DUCK) low = Math.max(low, Math.ceil(y + tall - lo)); else { y = Math.ceil(hi - 0.01); low = 0; again = true; } } } if (y + tall > top || y > 62) return null; way.push(y); duck.push(low); }
    return { way, duck };
  }
  function stop() { if (now?.a) { now.a.el.remove(); const { eye, was } = now, p = PT.api.point; if (p.x === eye?.x && p.y === eye.y) Object.assign(p, was); } now = null; }
  function enter(n, pt) { // the words have all been written by now
    const { c } = n, found = ground(c, pt); if (!found) return stop(); const { way, duck } = found, d = pt.dot, a = CRITTER.actor(), o = c.scene.getBoundingClientRect(), p = pt.$('.pic', c.scene).getBoundingClientRect();
    Object.assign(a.el.style, { zIndex: 6, inset: 'auto', left: 0, bottom: `${o.bottom - p.bottom - (H - FOOT) * d}px`, transform: `translate(${-W * d}px, 0)` }); c.scene.append(a.el); Object.assign(n, { a, way, duck, d, x: -who.right, y: way[0], v: 0, t: 0, hop: null, speed: (pt.wide ? 150 : 84) * (n.first ? 1.7 : 1), was: { x: pt.point.x, y: pt.point.y, h: 0 } }); return true;
  }
  function seen(n, pt) { // the eyes of a channel follow a finger or the mouse. While nobody moves one they follow this
    const p = pt.point, { eye, d } = n; if (p.h > 0.3 && !(p.x === eye?.x && p.y === eye.y)) return; const r = n.a.el.getBoundingClientRect(); p.x = (r.left + MID * d) / pt.width; p.y = (r.top + (FOOT - 12) * d) / pt.height; p.h = 0.3; n.eye = { x: p.x, y: p.y };
  }
  function run(dt, pt) {
    const n = now; if ((n.wait -= dt) > 0 || (!n.a && !enter(n, pt))) return; const { way, duck, d } = n; n.t += dt; if (n.gone) { if ((n.gone -= dt) <= 0) stop(); else seen(n, pt); return; } n.x += n.speed * dt; const i = Math.min(way.length - 1, Math.round(n.x) + who.right), here = way[Math.max(0, i)]; if (n.x > way.length - who.right) { n.gone = 0.6; return; } // they look after it for a moment
    if (!n.hop && n.y <= here) for (let k = 1; k < 34 && i + k < way.length; k++) { const up = way[i + k] - n.y; if (up > 0.5 && k <= 7 + up * 0.4) { n.hop = { x: n.x, y: n.y, k, up: up + 4 }; break; } } // something in the way: over it
    if (n.hop) { const q = Math.min(1, (n.x - n.hop.x) / n.hop.k); n.y = n.hop.y + n.hop.up * (1 - (1 - q) ** 2); if (q === 1) { n.hop = null; n.v = 0; } } else if (n.y > here) { n.v += 760 * dt; n.y = Math.max(here, n.y - n.v * dt); if (n.y === here) n.v = 0; } else n.y = here;
    const air = n.hop || n.y > here, s = Math.floor(n.t * (n.first ? 20 : 13)), low = Math.max(...duck.slice(i, i + 4)); n.a.pose = air ? { up: who.legs.map((_, j) => j % 2 ? 1 : 2), go: who.legs.map((_, j) => j % 2 ? 1 : -1) } : { ...CRITTER.step(who.legs.length, s), ...(low && { crouch: low, bob: 0 }) }; n.a.draw(); n.a.el.style.transform = `translate(${(Math.round(n.x) - MID) * d}px, ${-Math.round(n.y) * d}px)`; seen(n, pt);
  }

  // ── asleep on the first screen: src/card.css says where (.bed). A hand near it, and it opens its eyes ──
  function tuck(c) {
    if (nest || !who) return; const bed = c.scene.querySelector('.bed[data-guest-bed]'); if (!bed) return; const a = nest = CRITTER.actor(); nest.remove = () => a.el.remove(); a.low = true; a.look = { mood: 'sleep', shut: true };
    a.el.style.left = `calc(50% - ${MID + Math.round(who.B.w / 2 - who.B.cx)} * var(--dot))`; a.el.style.bottom = `calc(${FOOT - H} * var(--dot))`; bed.append(a.el); a.draw();
  }
  function stir(pt) {
    const r = nest.el.getBoundingClientRect(), d = pt.dot, dx = (pt.point.x * pt.width - r.left) / d - MID, dy = (pt.point.y * innerHeight - r.top) / d - FOOT + 12, near = pt.point.h > 0.15 && Math.hypot(dx, dy) < 46, side = (v, k) => Math.abs(v) < k ? 0 : Math.sign(v);
    nest.look = near ? { mood: 'calm', x: side(dx, 8), y: side(dy, 8) } : { mood: 'sleep', shut: true }; nest.draw();
  }

  const old = find('localStorage') ?? find('sessionStorage'); runs = !!find('sessionStorage'); if (old) wake(old); if (PT.all[0].live) tuck(PT.all[0]);
  PT.watch((what, c, pt, more) => {
    if (c.id === 'card') { if (what !== 'leave') tuck(c); if (what === 'frame' && nest) stir(pt); return; }
    if (what === 'leave') { if (now?.c === c) stop(); return; }
    if (what === 'land') {
      if (!who || !runs || !WHEN[c.id] || been.has(c.id) || pt.calm()) return; const first = !been.size; been.add(c.id); stop(); now = { c, first, wait: first ? AHEAD : WHEN[c.id] }; return;
    }
    if (now?.c === c) run(more.dt, pt);
  });
})();
