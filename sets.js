/* The same with its notes: github.com/SwagLordPrime/swaglordprime.github.io, in src/ */
{
  const R = Math.random, FIRE = ['#fff6df', '#ffd05a', '#ff8f2e', '#e0450f', '#7a1c0c', '#33110c'], VOLT = ['#ffffff', '#9fe8ff', '#3f9fe0', '#4e4474'], LEAF = ['#efffb8', '#b9dc5a', '#7fa838', '#47691f'], WIND = ['#ffffff', '#d2cdf0', '#8f86c4', '#4e4474'], STONE = ['#c9ab95', '#7d5a49', '#33201a'];
  const CREW = [
    { name: 'Warkiln', moves: ['Kiln Burst', 'Emberlash', 'Overheat Slam'], mouth: [60, 21], hand: [78, 18], foot: [64, 2], chest: [32, 23], from: [7, 7, 6, 8], left: 4 },
    { name: 'Voltwraith', moves: ['Static Lash', 'Gust', 'Deadband Howl'], mouth: [81, 31], hand: [74, 20], foot: [64, 2], chest: [31, 26], from: [6, 6, 5, 7], left: 3 },
    { name: 'Snarebriar', moves: ['Barbed Kick', 'Spore Bash', 'Barbed Kick'], mouth: [79, 35], hand: [50, 5], foot: [58, 2], chest: [33, 20], from: [4, 4, 0, 7], left: 0 },
  ];
  const CAST = `Bonemarch|It does not walk so much as process, tolling. Old graves fall in step behind it.
The Barrow-King|A towering bone-titan, reassembled over centuries in the dark.
Borck|Stone grew into the gaps, and now it stands where it’s told like something quarried, not born.
Slagling|A molten scrap-frame on a burning core. Scavenged, scorched, never shiny.
Forgewrought|The scrap has been rebuilt into armor. It walks like something forged on purpose.
Warkiln|A walking kiln, chimney-crowned. The heat off it warps the air a stride away.
Ashwhelp|A whelp-shaped knot of char and wire that trails anything warm.
Murkmaw|A patch of dark down where no lantern reaches, cast by nothing.
Staticur|A dire wolf grafted with dead tech that never stopped transmitting.
Voltwraith|It walks upright because the graft prefers it. The wolf inside has stopped arguing.
Fenmoth|Ash-winged and jittery, gone before the eye can settle on it.
Marrowling|A small clatter of bone, patiently reassembling itself into something worse.
Ossclad|The clatter found its shape: bone lapped over bone like armor grown, not worn.
Sistern|A drowned bell-shape that tolls, slow, under still black water.
Fenlight|Follow it and the water gets deeper. It knows.
Young marsh-grazer|Long legs lift a young grazer from the wet ground.
Marsh-grazer|A weather-marked neck stands above the reeds.
Snarebriar|It snares ankles, and is elsewhere by the time you look down.
Ashcap|It does not move out of the way, because nothing has ever made it.
Mycolith|A standing stone that breathes. Travelers stack offerings at its base without knowing why.
Mireling|Fungal muscle knotted around old bog-iron. It breathes wet.
Sporemote|Not one creature. A drift of spores that votes.
Mycelegion|It is very large, and it is still deciding.`.split('\n').map((l) => l.split('|'));
  const disc = (c, x, y, r, col) => { c.fillStyle = col; x = Math.round(x); y = Math.round(y); for (let j = -r; j <= r; j++) { const i = Math.round(Math.sqrt(r * r + r * 0.8 - j * j)); c.fillRect(x - i, y + j, 2 * i + 1, 1); } };
  const line = (c, pts, wide, col, flat = 1) => { c.fillStyle = col; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)))); for (let j = 0; j <= n; j++) { const k = j / n, w = Math.max(1, Math.round((a.w ?? 1) * wide * (1 - k) + (b.w ?? 1) * wide * k)), h = Math.max(1, Math.round(w * flat)); c.fillRect(Math.round(a.x + (b.x - a.x) * k - w / 2), Math.round(a.y + (b.y - a.y) * k - h / 2), w, h); } } };
  const hash = (n) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); }, pt01 = (k) => Math.min(1, Math.max(0, k)), between = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }), jag = (a, b, wild, step = 7) => { const n = Math.max(3, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / step)), p = [a]; for (let i = 1; i < n; i++) { const q = between(a, b, i / n); p.push({ x: q.x + (R() - 0.5) * wild, y: q.y + (R() - 0.5) * wild }); } return p.concat(b); };
  const curve = (a, q, b) => Array.from({ length: 13 }, (_, i) => { const k = i / 12, u = between(a, q, k), v = between(q, b, k); return { ...between(u, v, k), w: 1 - k * 0.55 }; }), arc = (c, x, y, r, col, from, to, wide = 2, flat = 1) => { c.fillStyle = col; for (let q = from; q <= to; q += 0.8 / r) c.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * flat), wide, 2); };
  PT.set('scoria', {
    mount(el, pt) {
      const $ = (s) => pt.$(s, el); Object.assign(this, { pt, pic: $('.pic'), field: $('.field'), name: $('.name'), low: $('.low'), air: $('.air'), floor: $('.land'), hero: $('.hero'), foe: $('.foe'), life: $('.life'), tip: $('.tip'), news: $('.news'), near: 0, far: 1, left: 3, turn: 0, won: 0, hold: 0, todo: [], fx: [], bits: [], moves: new Map(), age: 0, due: 0, busy: false, again: false });
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) this.tip.textContent = 'Click to attack'; $('.go').addEventListener('click', () => this.tap()); this.meet($('.crew'), $('figcaption'));
    },
    meet(crew, words) { // the sheet: tap one and it says who it is. The king does more than that
      const { pt } = this, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches, [name, line] = [pt.$('b', words), pt.$('span', words)], ask = pt.$('.ask', words); ask.hidden = false; if (mouse) ask.textContent = 'Point at\u00a0one.'; crew.setAttribute('role', 'group'); crew.dataset.keys = '';
      const all = [...crew.children].map((i, n) => { const b = document.createElement('button'); b.type = 'button'; b.className = i.className; b.style.cssText = i.style.cssText; b.setAttribute('aria-label', CAST[n][0]); b.tabIndex = n === 1 ? 0 : -1; const r = n < 3 ? 0 : 1 + Math.floor((n - 3) / 5), c = n < 3 ? n * 2 : (n - 3) % 5; b.style.setProperty('--late', r * 40 + Math.abs(c - 3) * 25); i.replaceWith(b); return b; }), king = all[1]; let busy = 0;
      const show = (b, hop) => { const n = all.indexOf(b); for (const o of all) { o.classList.toggle('on', o === b); o.tabIndex = o === b ? 0 : -1; } if (name.textContent !== CAST[n][0]) { name.textContent = CAST[n][0]; line.textContent = CAST[n][1]; ask.hidden = true; } if (!hop) return; if (b !== king) { pt.sfx('boing'); b.style.setProperty('--late', 0); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); return; }
        if (busy) return; busy = 1; pt.sfx('roar'); king.style.setProperty('--k', 1); setTimeout(() => { pt.sfx('thud'); king.style.setProperty('--k', 2); for (const o of all) o.classList.remove('hop'); crew.classList.add('slam'); }, 380); setTimeout(() => { king.style.setProperty('--k', 0); crew.classList.remove('slam'); busy = 0; }, 1500); };
      crew.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(b, true); }); crew.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') show(b); });
      crew.addEventListener('keydown', (e) => { const to = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key], b = e.target.closest('button'); if (!to || !b) return; e.preventDefault(); e.stopPropagation(); const at = (o) => { const r = o.getBoundingClientRect(); return [r.x + r.width / 2, r.bottom]; }, [x, y] = at(b); let best, near = 1e9; for (const o of all) { const [u, v] = at(o), on = (u - x) * to[0] + (v - y) * to[1], off = Math.abs((u - x) * to[1]) + Math.abs((v - y) * to[0]); if (on > 4 && on + off * 3 < near) { near = on + off * 3; best = o; } } if (best) { best.focus(); show(best); } });
    },
    show(el, pt) { this.rest(); if (this.came || pt.calm()) return; this.hero.classList.add('off'); this.glow(1); this.say(this.pair()); },
    land(el, pt) { if (this.came || pt.calm()) { this.came = true; return this.rest(); } this.came = this.busy = true; this.at(0.08, () => this.drop(this.hero, 3)); this.at(0.75, () => { this.busy = false; this.attack(); }); },
    leave() { this.rest(); },
    rest() { // everybody stands where they belong, whatever was going on
      if (this.left < 1) this.next(); this.todo.length = this.fx.length = this.bits.length = this.hold = 0; for (const e of this.moves.keys()) e.style.translate = ''; this.moves.clear(); this.busy = this.again = false; delete this.pic.dataset.flash; delete this.pic.dataset.lit; clearTimeout(this.later);
      for (const e of [this.hero, this.foe]) { e.classList.remove('off', 'white'); e.style.setProperty('--sunk', 0); } this.dress(); this.glow(3); this.say(''); this.size(); this.paint();
    },
    pair() { return `${CREW[this.near].name} against ${CREW[this.far].name}.`; },
    next() { this.left = 3; this.won++; if (this.won % 2) this.far = 3 - this.near - this.far; else this.near = (this.near + 1) % 3; this.turn = this.won % 2; }, // the third of them; or, after two wins, somebody new on our side
    dress() { this.hero.style.setProperty('--n', this.near); this.hero.style.setProperty('--l', CREW[this.near].left); this.foe.style.setProperty('--n', this.far); this.pose(this.hero, 0); this.pose(this.foe, 0); this.life.dataset.left = this.left; },
    at(s, fn) { this.todo.push({ at: this.age + s, fn }); },
    pose(e, f) { e.style.setProperty('--f', f); },
    glow(n) { if (n !== this.heat) this.name.style.setProperty('--heat', this.heat = n); },
    say(words) { this.news.textContent = words; this.tip.hidden = !!words; },
    move(e, ms, steps) { // steps: [up, across], in dots. Nobody on our side leans back further than there is room
      if (e === this.hero) { const room = Math.round(e.offsetLeft / this.pt.dot) + CREW[this.near].from[e.style.getPropertyValue('--f') || 0]; steps = steps.map(([y, x = 0]) => [y, Math.max(x, -room)]); } this.moves.set(e, { t: 0, ms: ms / 1000, steps });
    },
    shake(e, n) { const q = Math.ceil(n / 2); this.move(e, 60 * n + 180, [[-n, 1], [n, -1], [-1, -q], [n - 1, q], [-1, -1], [1, 0], [0, 0]]); },
    drop(e, power) { // somebody comes down from above
      e.classList.remove('off'); const high = Math.round(this.pic.clientHeight / this.pt.dot); this.move(e, 230, [high, high * 0.62, high * 0.3, high * 0.08].map((y) => [Math.round(y)]));
      this.at(0.23, () => { this.pt.sfx('thud'); this.move(e, 260, [[-2], [-2], [1], [2], [1]]); this.shake(this.field, power - 1); this.shake(this.name, power); this.glow(3); const s = this.spots(), p = e === this.hero ? { x: s.H.x, y: s.H.y } : s.F; this.dust(p, e === this.hero ? 40 : 26, power * 9); if (power > 2) this.split(p, null, 5, 0.09); });
    },
    size() { // both canvases lie on the grid everybody stands on
      const d = this.pt.dot, w = Math.ceil(this.pic.clientWidth / d) + 1, h = Math.ceil(this.pic.clientHeight / d) + 1; if (this.d === d && this.low.width === w && this.low.height === h) return; this.d = d;
      for (const c of [this.low, this.air]) { c.width = w; c.height = h; Object.assign(c.style, { width: `${w * d}px`, height: `${h * d}px` }); }
      const { floor } = this; this.ground = { x: Math.round((floor.offsetLeft + parseFloat(getComputedStyle(floor).backgroundPositionX)) / d), y: h - Math.round((this.pic.clientHeight - floor.offsetTop) / d) };
    },
    spots() { // where things leave and where they arrive, in dots of the canvas
      this.size(); const d = this.pt.dot, h = this.low.height, H = this.pic.clientHeight, put = (e, [x, y]) => ({ x: Math.round(e.offsetLeft / d) + x, y: h - Math.round((H - e.offsetTop - e.offsetHeight) / d) - y }), a = CREW[this.near], b = CREW[this.far];
      return { mouth: put(this.hero, a.mouth), hand: put(this.hero, a.hand), foot: put(this.hero, a.foot), H: put(this.hero, [46, 2]), B: put(this.foe, b.chest), F: put(this.foe, [32, 1]) };
    },
    tap() {
      const { pt } = this; if (!pt.calm()) return this.busy ? void (this.again = true) : this.attack();
      if (this.left < 1) { this.next(); this.dress(); } const a = CREW[this.near], b = CREW[this.far], move = a.moves[this.turn++ % 3]; clearTimeout(this.later); this.left--; this.life.dataset.left = this.left; this.pose(this.hero, 3); this.pose(this.foe, 2); // without motion: the same fight in stills
      this.say(`${a.name} used ${move}.`); this.later = setTimeout(() => { if (this.left) { this.pose(this.hero, 0); this.pose(this.foe, 0); this.later = setTimeout(() => this.say(''), 1500); } else { this.say(`${b.name} is down.`); this.later = setTimeout(() => this.rest(), 1500); } }, 1100);
    },
    attack() {
      const a = CREW[this.near], move = a.moves[this.turn++ % 3], s = this.spots(); this.todo.length = 0; this.busy = true; this.again = false; this.pose(this.foe, 0); this.pose(this.hero, 2); const shot = move === 'Kiln Burst'; this.move(this.hero, 300, shot ? [[1, 0], [2, 1], [2, 2], [2, 2], [2, 2]] : [[0, -1], [0, -3], [-1, -4], [-1, -4], [0, -3]]); this.say(`${a.name} used ${move}.`);
      this.at(0.28, () => { this.pose(this.hero, 3); if (shot) { this.move(this.hero, 460, [[-2, -4], [-2, -5], [-1, -5], [0, -4], [0, -3], [0, -2], [0, -1]]); this.dust(s.H, 38, 14); } else if (move !== 'Overheat Slam' && move !== 'Barbed Kick') this.move(this.hero, 420, [[1, 3], [0, 5], [0, 4], [0, 4], [0, 3], [0, 1]]); }); ACTS[move].call(this, s);
    },
    hit(s, { push = 5, up = 2, hue = 'fire', power = 3, split = 16, chips = FIRE, leaves = { fire: 'burn', volt: 'live', leaf: 'grow' }[hue] } = {}) {
      const { foe, field, pic } = this; this.pt.sfx('thud'); this.hold = 0.05 + power * 0.012; pic.dataset.lit = 2; this.at(0.16, () => { pic.dataset.lit = 1; }); this.at(0.42, () => delete pic.dataset.lit); if (leaves) this[leaves](s.F, power); this.left--; this.life.dataset.left = this.left; this.pose(foe, 2); foe.classList.add('white'); pic.dataset.flash = hue; this.at(0.07, () => delete pic.dataset.flash); this.at(0.13, () => foe.classList.remove('white'));
      this.move(foe, 520, [[up, push], [up * 2, push + 2], [up * 2, push + 3], [up, push + 3], [0, push + 3], [0, push + 1], [0, push - 1], [0, 2]]); this.shake(this.name, power); this.shake(field, power - 1); this.glow(4); this.at(0.7, () => this.glow(3)); if (split) this.split(s.F, null, 6, 0.08, split); this.spray(s.B, 34, chips, 120); this.dust(s.F, 24, 14);
      this.at(0.45, () => this.pose(this.hero, 0)); if (this.left < 1) return this.at(0.6, () => this.fall());
      this.at(0.42, () => { this.busy = false; if (this.again) this.attack(); }); this.at(0.95, () => this.pose(foe, 0)); this.at(2.1, () => this.say(''));
    },
    fall() { // it goes down into the fire. The winner stays where it is, and the next one drops in
      const { foe, hero, pt } = this, s = this.spots(); this.say(`${CREW[this.far].name} is down.`); pt.sfx('roar'); this.fx.push({ low: true, t: 0, for: 1.35, draw: (c, t) => { const k = t < 0.2 ? t / 0.2 : t > 1.1 ? (1.35 - t) / 0.25 : 1; for (const [r, col] of [[31, '#120605'], [28, '#b8390f'], [24, '#ff8f2e'], [17, '#ffd05a']]) for (let j = -7; j <= 7; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / (r / 4.4)) ** 2)) * r * k); if (w) { c.fillStyle = col; c.fillRect(s.F.x - w, s.F.y + j, 2 * w + 1, 1); } } } });
      for (let i = 1; i <= 9; i++) this.at(0.18 + i * 0.075, () => { foe.style.setProperty('--sunk', i * 7); this.spray({ x: s.F.x + (R() - 0.5) * 34, y: s.F.y - 2 }, 5, FIRE, 60); });
      this.at(0.95, () => { foe.classList.add('off'); foe.style.setProperty('--sunk', 0); this.pose(hero, 3); this.move(hero, 420, [[3], [6], [7], [5], [0], [-1], [0]]); }); this.at(1.2, () => this.dust(s.H, 34, 10)); this.at(1.55, () => this.pose(hero, 0)); // that one is ours
      const out = this.won % 2, late = out ? 1.1 : 0; if (out) { this.at(1.7, () => { this.pose(hero, 2); this.move(hero, 160, [[-1], [-2]]); }); this.at(1.86, () => { this.pose(hero, 3); pt.sfx('boing'); this.dust(s.H, 36, 20); const h = this.low.height; this.move(hero, 240, [0.1, 0.3, 0.6, 0.95].map((k) => [Math.round(k * h), 0])); }); this.at(2.1, () => hero.classList.add('off')); } // two wins: somebody new on our side
      this.at(1.65, () => { this.next(); if (!out) this.dress(); this.say(out ? `${CREW[this.near].name} takes over.` : `${CREW[this.far].name} is next.`); }); if (out) this.at(2.15, () => { this.dress(); foe.classList.add('off'); this.drop(hero, 3); }); this.at(1.75 + late, () => this.drop(foe, 2)); this.at(2.2 + late, () => { this.busy = false; if (this.again) this.attack(); }); this.at(3.7 + late, () => this.say(''));
    },
    spray(p, n, cols, v) { for (let i = 0; i < n; i++) { const q = -Math.PI * (0.05 + 0.9 * R()), k = v * (0.35 + R()); this.bits.push({ x: p.x, y: p.y, a: Math.cos(q) * k, b: Math.sin(q) * k, g: 190, for: 0.4 + R() * 0.7, s: R() < 0.35 ? 2 : 1, c: cols }); } },
    dust(p, wide, n) { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; this.bits.push({ x: p.x + s * wide * (0.3 + 0.7 * R()), y: p.y - 1, a: s * (10 + R() * 46), b: -14 - R() * 56, g: 170, for: 0.35 + R() * 0.45, s: R() < 0.4 ? 2 : 1, c: STONE }); } },
    split(from, to, arms, run, reach = 20) { // the ground opens: from here to there, or like a star. Wide where it begins, forked, and a hair at every end
      const paths = [], crack = (a, b, w, end, wild, forks) => { const p = jag(a, b, wild, 5), n = p.length - 1; p.forEach((q, i) => { q.w = w + (end - w) * i / n; }); paths.push(p); if (forks) for (let i = 1; i < n; i += 2) { const q = Math.atan2((b.y - a.y) * 1.8, b.x - a.x) + (i % 4 === 1 ? 1 : -1) * (0.5 + R() * 0.6), r = (0.5 + R() * 0.6) * (to ? 19 : reach * 0.6); crack({ ...p[i] }, { x: p[i].x + Math.cos(q) * r, y: p[i].y + Math.sin(q) * r * 0.55 }, p[i].w * 0.55, 0.12, 4); } };
      if (to) { const m = this.bend(from, to); crack({ ...from }, m, 1, 0.8, 6, true); const at = paths.length; crack({ ...m }, { ...to }, 0.8, 0.45, 7, true); for (const p of paths.slice(at)) p.late = run * 0.5; } else for (let i = 0; i < arms; i++) { const q = (i + 0.2 + R() * 0.6) / arms * 6.283, r = reach * (0.75 + R() * 0.6); crack({ ...from }, { x: from.x + Math.cos(q) * r * 1.3, y: from.y + Math.sin(q) * r * 0.42 }, 0.9, 0.12, 5, r > 16); }
      const wide = to ? 7 : 5; this.fx.push({ low: true, t: 0, for: 1.8, draw: (c, t) => { const o = t < 0.8 ? 1 : 1 - (t - 0.8), heat = t < 0.4 ? 0 : t < 0.75 ? 1 : t < 1.1 ? 2 : 3; for (const [k, col] of [[1.5, '#0d0504'], [1, FIRE[Math.min(4, heat + 2)]], [0.45, FIRE[heat]]]) for (const p of paths) { const n = Math.ceil(p.length * pt01((t - (p.late ?? 0)) / (to ? run / 2 : run))); if (n > 1) line(c, p.slice(0, n), wide * o * k, col, 0.6); } } });
    },
    bend(a, b) { const [u, v] = this.pt.wide ? [0.26, 0.85] : [0.72, 0.22]; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * v }; }, // where everybody can see it, and not under the words
    blast(p, big = 1) { this.fx.push({ t: 0.05, for: 0.62, draw: (c, t) => { const r = (n) => Math.round(n * big), u = (i) => p.y - Math.round((t - 0.2) * 34) - i; if (t < 0.05) disc(c, p.x, p.y, r(13), FIRE[0]); else if (t < 0.11) { disc(c, p.x, p.y, r(21), FIRE[1]); disc(c, p.x, p.y, r(14), FIRE[0]); } else if (t < 0.19) { disc(c, p.x, p.y, r(26), FIRE[2]); disc(c, p.x - 2, p.y + 2, r(19), FIRE[1]); disc(c, p.x - 3, p.y + 3, r(10), FIRE[0]); }
      else for (const [x, y, n, l] of [[-15, 4, 9, 0.36], [13, 7, 8, 0.32], [-6, -10, 11, 0.44], [9, -7, 10, 0.4], [0, 8, 8, 0.3], [-19, -6, 6, 0.3], [19, -4, 6, 0.28]]) { const k = 1 - (t - 0.19) / l; if (k > 0) { disc(c, p.x + x * big * (1.3 - k * 0.3), u(-y), r(n * k), FIRE[k > 0.75 ? 2 : k > 0.45 ? 3 : 4]); if (k > 0.55) disc(c, p.x + x * big - 1, u(-y) + 2, r(n * k * 0.55), FIRE[k > 0.75 ? 1 : 2]); } } } }); },
    lamp(hue) { // the ground's own picture again, brighter: a little, more, all the way
      this.lamps ??= {}; if (this.lamps[hue]) return this.lamps[hue]; if (!this.plates) { this.plates = new Image(); this.plates.src = getComputedStyle(this.floor).backgroundImage.slice(5, -2); } const im = this.plates; if (!im.complete || !im.naturalWidth) return [];
      return this.lamps[hue] = (hue === 'fire' ? ['#5a2d0c', '#965a1e', '#be8c32'] : ['#1e2850', '#3c5a96', '#6e96cd']).map((col) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = im.naturalWidth; c.height = im.naturalHeight; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'color-dodge'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; });
    },
    shine(c, x, y, wide, hue = 'fire') { // light lies on it, in three rings
      this.lamp(hue).forEach((im, i) => { const r = Math.round(wide * [1, 0.74, 0.46][i]), h = Math.round(r * 0.32); if (h < 1) return; c.save(); c.beginPath(); for (let j = -h; j <= h; j++) { const w = Math.round(Math.sqrt(1 - (j / (h + 0.6)) ** 2) * r) + ((j * 7 + i * 3) & 3); c.rect(Math.round(x) - w, Math.round(y) + j, 2 * w + 1, 1); } c.clip(); for (let u = this.ground.x; u < c.canvas.width; u += im.width) c.drawImage(im, u, this.ground.y); c.restore(); });
    },
    burn(p, power = 3) { // it catches fire from the middle outwards, and from the outside it goes out again
      const secs = 2 + power * 0.14, wide = 30 + power * 3, n = 8 + power * 2, all = Array.from({ length: n }, (_, i) => { const q = (i + R() * 0.7) / n * 6.283, r = (i % 3 ? 1 : 0.5) * (0.72 + R() * 0.34); return { x: Math.round(p.x + Math.cos(q) * wide * r), y: Math.round(p.y + Math.min(3, 1 + Math.sin(q) * wide * 0.2 * r)), h: 13 - r * 6 + R() * 5, w: r < 0.6 ? 3 : 2 + Math.round(R()), on: 0.03 + r * 0.26, off: secs - 0.45 - r * 0.8 - R() * 0.25, n: i * 7 }; }).sort((a, b) => a.y - b.y);
      const beat = (t, n) => hash(Math.floor(t * 11) * 13 + n), size = (t) => (t < 0.1 ? 1.5 : t < 0.2 ? 1.25 : 1) * Math.min(1, (secs - t) / 0.7) * (0.9 + 0.16 * beat(t, 3)); this.fx.push({ first: true, low: true, t: 0, for: secs, draw: (c, t) => this.shine(c, p.x, p.y + 1, (wide + 22) * size(t)) });
      for (const low of [true, false]) { const own = all.filter((f) => (f.y <= p.y) === low); this.fx.push({ low, t: 0, for: secs, draw: (c, t) => { for (const f of own) { const k = Math.min(1, (t - f.on) / 0.1) * (t > f.off ? 1 - (t - f.off) / 0.3 : 1); if (k <= 0) continue; const b = beat(t, f.n), h = f.h * k * (0.72 + 0.5 * b), lean = Math.round((b - 0.5) * 3); for (const [q, col] of [[1, FIRE[3]], [0.7, FIRE[2]], [0.4, FIRE[1]]]) { const g = Math.round(h * q); c.fillStyle = col; for (let y = 0; y < g; y++) { const v = y / g, w = Math.round((f.w + 0.6) * q * (v < 0.25 ? 0.8 + v : (1 - v) ** 0.7 * 1.1)); c.fillRect(f.x - w + Math.round(lean * v * v), f.y - y, 2 * w + 1, 1); } } if (R() < 0.012) this.bits.push({ x: f.x, y: f.y - h, a: (R() - 0.5) * 16, b: -26 - R() * 26, g: -14, for: 0.7 + R() * 0.6, s: 1, c: FIRE }); } } }); }
    },
    live(p, power = 3) { // the sparks do not leave the floor at once
      const secs = 0.9 + power * 0.12, wide = 30 + power * 3; this.fx.push({ first: true, low: true, t: 0, for: secs, draw: (c, t) => { const k = [1.4, 0, 1.1, 0.9, 0, 0.8, 0.7, 0, 0.6, 0, 0.5, 0.4][Math.floor(t / secs * 12)]; if (k) this.shine(c, p.x, p.y + 1, (wide + 14) * k, 'volt'); } });
      this.fx.push({ low: true, t: 0, for: secs, draw: (c, t) => { const n = Math.ceil((1 - t / secs) * 5); for (let i = 0; i < n; i++) { const q = R() * 6.283, r = 0.3 + R() * 0.7, a = { x: p.x + Math.cos(q) * wide * r, y: p.y + 2 + Math.sin(q) * wide * 0.2 * r }, w = 10 + R() * 14; const z = jag({ x: a.x - w, y: a.y }, { x: a.x + w, y: a.y + (R() - 0.5) * 6 }, 7, 5); line(c, z, 3, VOLT[2]); line(c, z, 1, VOLT[i % 2]); } } });
    },
    grow(p, power = 3) { // something takes root, and dries up
      const secs = 2.1, wide = 28 + power * 3, all = Array.from({ length: 26 }, (_, i) => { const q = (i + R()) / 26 * 6.283, r = 0.45 + R() * 0.65; return { x: Math.round(p.x + Math.cos(q) * wide * r), y: Math.round(p.y + Math.min(3, 1 + Math.sin(q) * wide * 0.2 * r)), h: 4 + R() * 9, lean: Math.cos(q) * 2.4 + (R() - 0.5) * 2, on: 0.05 + r * 0.22, off: secs - 0.3 - r * 0.45 }; }).sort((a, b) => a.y - b.y);
      for (const low of [true, false]) { const own = all.filter((f) => (f.y <= p.y) === low); this.fx.push({ low, t: 0, for: secs, draw: (c, t) => { for (const f of own) { const k = Math.min(1, (t - f.on) / 0.12) * (t > f.off ? 1 - (t - f.off) / 0.3 : 1), h = Math.round(f.h * k); if (h < 1) continue; const dry = t > f.off - 0.25; for (let y = 0; y < h; y++) { const v = y / f.h; c.fillStyle = dry ? (v > 0.6 ? '#b79a62' : '#73502f') : LEAF[v > 0.75 ? 0 : v > 0.35 ? 1 : 2]; c.fillRect(f.x + Math.round(f.lean * v * v), f.y - y, v < 0.4 ? 2 : 1, 1); } } } }); }
    },
    flame(p, high, wide, life = 0.4) { this.fx.push({ t: 0, for: life, draw: (c, t) => { const k = t / life, h = high * Math.min(1, k * 4) * (k > 0.6 ? 1 - (k - 0.6) : 1); for (const [q, col] of [[1, FIRE[3]], [0.72, FIRE[2]], [0.45, FIRE[1]], [0.2, FIRE[0]]]) for (let y = 0; y < h * (0.4 + q * 0.6); y += 3) { const r = Math.round(wide * q * (1 - y / h) ** 0.7 * (k > 0.6 ? 1.6 - k : 1)); if (r > 0) disc(c, p.x + Math.sin(y * 0.4 + t * 40) * 1.6, p.y - y, r, col); } } }); },
    paint() {
      const a = this.low.getContext('2d'), b = this.air.getContext('2d'), w = this.low.width, h = this.low.height, s = this.spots(); a.clearRect(0, 0, w, h); b.clearRect(0, 0, w, h); for (const f of this.fx) if (f.first && f.t >= 0) f.draw(a, f.t); const lift = (e) => (e.classList.contains('off') ? 99 : this.moves.get(e)?.now ?? 0);
      for (const [e, p, r] of [[this.hero, s.H, 38], [this.foe, s.F, 26]]) { const k = 1 - Math.min(1, Math.max(0, lift(e)) / 70); if (k > 0.1 && !(e.style.getPropertyValue('--sunk') > 0)) for (let j = -3; j <= 3; j++) { const q = Math.round(Math.sqrt(1 - (j / 3.6) ** 2) * r * k); a.fillStyle = '#140907'; a.fillRect(p.x - q, p.y + j, 2 * q + 1, 1); } }
      for (const f of this.fx) if (!f.first && f.t >= 0) f.draw(f.low ? a : b, f.t); for (const p of this.bits) { b.fillStyle = p.c[Math.min(p.c.length - 1, Math.floor(p.t / p.for * p.c.length))]; b.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
    },
    frame(el, pt, { dt }) {
      if (this.hold > 0) return void (this.hold -= dt * (this.again ? 2 : 1)); // the moment it hits, everything stands still
      if ((this.due += dt) < (this.busy || this.fx.length || this.bits.length || this.moves.size ? 0.04 : 0.12)) return; const s = this.due * (this.again && this.busy ? 1.9 : 1); this.due = 0; this.age += s; this.size();
      for (const j of this.todo.filter((j) => j.at <= this.age)) if (this.todo.includes(j)) { this.todo.splice(this.todo.indexOf(j), 1); j.fn(); }
      for (const [e, m] of this.moves) { m.t += s; const i = Math.floor(m.t / m.ms * m.steps.length), [y, x = 0] = m.steps[i] ?? [0]; m.now = y; e.style.translate = i < m.steps.length ? `${x * pt.dot}px ${-y * pt.dot}px` : ''; if (i >= m.steps.length) this.moves.delete(e); }
      if (!this.busy && !this.todo.some((j) => j.at - this.age < 1.2)) { const b = Math.floor(this.age / 1.3); this.pose(this.hero, b % 2); this.pose(this.foe, Math.floor(this.age / 1.3 + 0.5) % 2); } // the one slow thing: they breathe
      const was = this.drew; for (const f of this.fx) f.t += s; const over = this.fx.filter((f) => f.t >= f.for); this.fx = this.fx.filter((f) => f.t < f.for); for (const f of over) f.done?.(); for (const p of this.bits) { p.t = (p.t ?? 0) + s; p.b += p.g * s; if (p.drag) { p.a *= p.drag; p.b *= p.drag; } p.x += p.a * s; p.y += p.b * s; } this.bits = this.bits.filter((p) => p.t < p.for && p.y < this.low.height + 3);
      this.drew = !!(this.fx.length || this.bits.length || this.moves.size); if (was || this.drew) this.paint();
    },
  });
  const ACTS = {
    'Kiln Burst'(s) {
      const { mouth: a, B: b } = s; for (let i = 0; i < 16; i++) this.at(i * 0.016, () => { const q = R() * 6.283, r = 20 + R() * 12; this.bits.push({ x: a.x + Math.cos(q) * r, y: a.y + Math.sin(q) * r, a: -Math.cos(q) * r * 5, b: -Math.sin(q) * r * 5, g: 0, for: 0.18, s: 1, c: ['#ff8f2e', '#ffd05a', '#fff6df'] }); }); // it draws breath
      this.at(0.3, () => { this.pt.sfx('fire'); const fly = 0.25; this.fx.push({ first: true, low: true, t: 0, for: fly, draw: (c, t) => { const p = between(s.H, s.F, t / fly); this.shine(c, p.x, p.y, 30); } }); this.fx.push({ t: 0, for: fly, done: () => { this.blast(b, 1.15); this.hit(s, { push: 6, up: 3, power: 4, split: 20 }); }, draw: (c, t) => { for (let i = 7; i >= 0; i--) { const k = t / fly - i * 0.075; if (k < 0) continue; const p = between(a, b, k); p.y -= Math.sin(k * Math.PI) * 10; disc(c, p.x + (i ? (R() - 0.5) * 3 : 0), p.y + (i ? (R() - 0.5) * 3 : 0), Math.max(1, 9 - i), FIRE[i ? Math.min(5, 2 + (i >> 1)) : 2]); if (i < 3) disc(c, p.x + 1, p.y, 6 - i * 2, FIRE[1]); if (!i) disc(c, p.x + 2, p.y, 4, FIRE[0]); } } }); });
    },
    Emberlash(s) {
      const { hand: a, B: b } = s, over = Math.min(a.y, b.y) - 34; this.at(0.24, () => { this.pt.sfx('fire'); this.fx.push({ t: 0, for: 0.44, draw: (c, t) => { // up and back, over the top, and it cracks
        const k = Math.min(1, t / 0.3), lash = (k) => { const q = -2.5 + k * 2.5, far = Math.hypot(b.x - a.x, b.y - a.y), tip = k < 1 ? { x: a.x + Math.cos(q) * far * (0.45 + 0.55 * k), y: a.y + Math.sin(q) * far * 0.62 + (b.y - a.y) * k } : b; return curve(a, { x: a.x + (tip.x - a.x) * 0.45 - 8, y: Math.min(a.y, tip.y) - 26 * (1 - k * 0.5) }, tip); };
        if (t > 0.3) { const p = lash(1); if (t < 0.4) { line(c, p, 5, FIRE[3]); line(c, p, 3, FIRE[2]); } else line(c, p, 2, FIRE[4]); return; } line(c, lash(Math.max(0, k - 0.24)), 3, FIRE[4]); line(c, lash(Math.max(0, k - 0.12)), 4, FIRE[3]); const p = lash(k); line(c, p, 7, FIRE[2]); line(c, p, 4, FIRE[1]); line(c, p, 2, FIRE[0]); } }); });
      this.at(0.54, () => { this.fx.push({ t: 0, for: 0.13, draw: (c, t) => { for (const q of [0.4, 1.2, 2, 2.8, 3.6, 4.4, 5.2, 6]) line(c, [{ x: b.x + Math.cos(q) * (4 + t * 90), y: b.y + Math.sin(q) * (4 + t * 90) }, { x: b.x + Math.cos(q) * (14 + t * 120), y: b.y + Math.sin(q) * (14 + t * 120) }], 2, FIRE[t < 0.06 ? 0 : 1]); disc(c, b.x, b.y, 9, FIRE[0]); } }); this.hit(s, { push: 7, up: 1, power: 3, split: 14 }); });
    },
    'Overheat Slam'(s) { // it jumps, it lands, and the ground runs away from it
      const a = { x: s.foot.x, y: s.foot.y }, b = s.F; this.at(0.24, () => { this.pt.sfx('fire'); this.move(this.hero, 330, [[8, 1], [18, 2], [26, 3], [30, 4], [30, 5], [22, 5], [8, 5]]); }); const run = 0.24;
      this.at(0.57, () => { this.pt.sfx('thud'); this.move(this.hero, 460, [[-2, 4], [-2, 4], [0, 4], [0, 4], [0, 3], [0, 2], [0, 1]]); this.shake(this.field, 3); this.shake(this.name, 3); this.dust(s.H, 42, 34); this.split(a, b, 0, run); for (let i = 1; i < 6; i++) this.at(run * i / 6, () => { const m = this.bend(a, b), p = i < 4 ? between(a, m, i / 4) : between(m, b, (i - 4) / 2.4); this.flame({ x: p.x + (R() - 0.5) * 5, y: p.y + 1 }, 20 + R() * 8 - i, 6, 0.36); }); });
      this.at(0.57 + run, () => { this.pt.sfx('fire'); this.flame({ x: b.x, y: b.y + 2 }, 74, 17, 0.6); this.hit(s, { push: 3, up: 9, power: 5, split: 26 }); });
    },
    'Static Lash'(s) {
      const { hand: a, B: b } = s; this.fx.push({ t: -0.05, for: 0.24, draw: (c) => { for (let i = 0; i < 3; i++) { const q = R() * 6.283; line(c, jag(a, { x: a.x + Math.cos(q) * 13, y: a.y + Math.sin(q) * 13 }, 6, 4), 1, VOLT[i % 2]); } } });
      this.at(0.28, () => { this.pt.sfx('zap'); this.fx.push({ t: 0, for: 0.3, draw: (c, t) => { const e = between(a, b, Math.min(1, t / 0.07)); for (let i = 0; i < 2; i++) { const p = jag(a, e, 20, 8); line(c, p, 5 - i * 2, VOLT[2]); line(c, p, 3 - i, VOLT[1]); if (!i) line(c, p, 1, VOLT[0]); } } }); });
      this.at(0.35, () => { this.fx.push({ t: 0, for: 0.5, draw: (c) => { for (let i = 0; i < 3; i++) line(c, jag({ x: b.x - 22 + R() * 44, y: b.y - 22 }, { x: b.x - 22 + R() * 44, y: b.y + 22 }, 14, 6), 1, VOLT[i]); } }); this.hit(s, { push: 4, up: 1, hue: 'volt', split: 12, chips: VOLT }); });
    },
    Gust(s) {
      const { mouth: a, B: b } = s; this.at(0.26, () => { this.pt.sfx('snow'); for (let i = 0; i < 5; i++) this.fx.push({ t: -0.055 * i, for: 0.42, draw: (c, t) => { const k = t / 0.42, p = between({ x: a.x - 6, y: a.y }, { x: b.x + 34, y: b.y - 3 }, k), r = 9 + Math.round(k * 13), y = p.y + [0, -9, 8, -4, 5][i]; arc(c, p.x - r, y, r, WIND[2], -1.1, 1.1, 5); arc(c, p.x - r + 2, y, r, WIND[1], -0.9, 0.9, 3); arc(c, p.x - r + 4, y, r, WIND[0], -0.6, 0.6, 2); } });
        for (let i = 0; i < 40; i++) this.at(R() * 0.3, () => this.bits.push({ x: a.x + R() * 20, y: a.y + (R() - 0.3) * 44, a: 190 + R() * 160, b: (R() - 0.6) * 24, g: 0, for: 0.35 + R() * 0.3, s: R() < 0.3 ? 2 : 1, c: R() < 0.5 ? WIND : STONE })); });
      this.at(0.55, () => this.hit(s, { push: 12, up: 2, hue: 'volt', power: 2, split: 0, chips: WIND, leaves: null }));
    },
    'Deadband Howl'(s) { // first the voice, then what it called
      const { mouth: a, B: b } = s; const way = Math.atan2(b.y - a.y, b.x - a.x), far = Math.hypot(b.y - a.y, b.x - a.x) + 20; this.at(0.26, () => { this.pt.sfx('roar'); for (let i = 0; i < 6; i++) this.fx.push({ t: -0.07 * i, for: 0.46, draw: (c, t) => { const r = 6 + Math.round(t / 0.46 * far); for (const [o, col] of [[0, WIND[2]], [2, WIND[1]], [4, WIND[0]]]) arc(c, a.x + o - 3, a.y, r, col, way - 0.5, way + 0.5, 3); } }); this.move(this.foe, 420, [[0, 1], [0, -1], [0, 1], [0, -1], [0, 2], [0, -1], [0, 2], [0, 0]]); });
      this.at(0.74, () => { this.pt.sfx('zap'); this.fx.push({ t: 0, for: 0.34, draw: (c, t) => { const p = jag({ x: b.x + 10, y: -4 }, { x: s.F.x, y: s.F.y }, 26, 11), w = t < 0.2 ? 1 : 0.5; line(c, p, 11 * w, VOLT[3]); line(c, p, 7 * w, VOLT[1]); line(c, p, 4 * w, VOLT[0]); for (let i = 2; i < p.length - 2; i += 3) line(c, jag(p[i], { x: p[i].x + (R() < 0.5 ? -1 : 1) * (12 + R() * 20), y: p[i].y + 12 + R() * 12 }, 8, 6), 2, VOLT[1]); disc(c, s.F.x, s.F.y - 2, 9, VOLT[0]); } }); this.hit(s, { push: 2, up: 6, hue: 'volt', power: 5, split: 28, chips: VOLT }); });
    },
    'Barbed Kick'(s) { // it goes over there itself
      const { hero } = this, { B: b, F: f, H: h } = s, x = f.x - h.x - 30, y = h.y - f.y + 6; this.at(0.26, () => { this.pt.sfx('boing'); this.dust(s.H, 30, 18); this.move(hero, 640, [[y * 0.4 + 14, x * 0.24], [y * 0.8 + 20, x * 0.6], [y + 10, x], [y + 6, x + 4], [y + 8, x], [y + 14, x * 0.72], [y * 0.6 + 16, x * 0.42], [y * 0.3 + 9, x * 0.18], [-2, 0], [-1, 0]].map((q) => q.map(Math.round))); });
      this.at(0.42, () => { this.fx.push({ t: 0, for: 0.14, draw: (c, t) => { const r = t < 0.07 ? 24 : 16; for (const [q, w] of [[0.3, 5], [1.87, 5], [1.08, 3], [2.65, 3]]) line(c, [{ x: b.x - Math.cos(q) * r, y: b.y - Math.sin(q) * r, w: 0.2 }, { x: b.x, y: b.y }, { x: b.x + Math.cos(q) * r, y: b.y + Math.sin(q) * r, w: 0.2 }], w, LEAF[0]); } }); // and thorns come up where it landed
        const thorns = [-23, -12, 0, 11, 22].map((o, i) => ({ x: f.x + o, h: [15, 26, 34, 25, 16][i], lean: o * 0.3, late: Math.abs(o) * 0.002 })); this.fx.push({ t: 0, for: 0.95, draw: (c, t) => { for (const q of thorns) { const u = Math.max(0, t - q.late), k = Math.min(1, u / 0.09) * (t > 0.7 ? 1 - (t - 0.7) / 0.25 : 1), g = q.h * k; if (g < 2) continue; for (const [w, o, col] of [[8, 0, '#16101c'], [6, 0, '#73502f'], [3, -1, '#e2cf9c']]) line(c, [{ x: q.x + o, y: f.y + 2, w: 1 }, { x: q.x + o + q.lean * 0.5, y: f.y + 2 - g * 0.6, w: 0.55 }, { x: q.x + o + q.lean * 1.6, y: f.y + 2 - g, w: 0.12 }], w, col); } } });
        this.hit(s, { push: 6, up: 5, hue: 'leaf', split: 18, chips: LEAF }); });
    },
    'Spore Bash'(s) {
      const { mouth: a, B: b } = s; this.move(this.hero, 280, [[0, -2], [1, 1], [0, -2], [1, 1], [0, -2], [1, 1]]); this.at(0.26, () => { this.pt.sfx('snow'); for (let i = 0; i < 30; i++) { const o = { x: b.x + (R() - 0.5) * 50, y: b.y + (R() - 0.5) * 40 }, r = 3 + Math.floor(R() * 5), late = R() * 0.16; this.fx.push({ t: -late, for: 0.85 + R() * 0.4, draw: (c, t) => { const k = Math.min(1, t / 0.28), p = between(a, o, 1 - (1 - k) ** 2), d = t > 0.6 ? Math.max(0, 1 - (t - 0.6) / 0.5) : 0.4 + 0.6 * k, q = Math.round(r * d); if (q > 0) { disc(c, p.x, p.y - t * 6, q, LEAF[i % 3 === 0 ? 2 : i % 3 === 1 ? 1 : 3]); if (q > 2) disc(c, p.x - 1, p.y - t * 6 - 1, q - 2, LEAF[i % 3 === 0 ? 1 : i % 3 === 1 ? 0 : 2]); } } }); } });
      this.at(0.56, () => this.hit(s, { push: 5, up: 2, hue: 'leaf', power: 2, split: 10, chips: LEAF }));
    },
  };
}
PT.set('workbench', (() => {
  const BARE = 0, GRASS = 1, FLAT = 2, FIRE = 3, ASH = 4, WATER = 5, LIVE = 6, CELL = 5, TICK = 1 / 30;
  const KING = /*KING*/[{w: 44, h: 46, eyes: [[18, 17], [25, 17]], body: [298, 194, 43, 39, 0, 7], l: [513, 194, 12, 15, 4, 1], c: [535, 194, 6, 11, 19, 0], r: [495, 194, 11, 17, 28, 0], open: [525, 194, 10, 13, 16, 21]}, {w: 70, h: 74, eyes: [[29, 27], [41, 27]], body: [130, 194, 68, 62, 1, 12], l: [445, 194, 16, 25, 7, 1], c: [506, 194, 7, 17, 32, 0], r: [461, 194, 15, 25, 47, 1], open: [476, 194, 19, 19, 26, 35]}, {w: 106, h: 113, eyes: [[44, 41], [62, 41]], body: [0, 194, 101, 94, 2, 19], l: [356, 194, 26, 37, 12, 2], c: [434, 194, 11, 26, 48, 0], r: [382, 194, 29, 37, 65, 2], open: [411, 194, 23, 31, 42, 51]}, {w: 154, h: 164, eyes: [[64, 60], [90, 60]], body: [293, 0, 146, 137, 4, 27], l: [198, 194, 35, 55, 18, 3], c: [341, 194, 15, 38, 70, 0], r: [233, 194, 34, 55, 102, 3], open: [267, 194, 31, 46, 61, 75]}, {w: 317, h: 252, eyes: [[133, 123], [185, 123]], body: [0, 0, 293, 194, 11, 58], l: [439, 0, 73, 110, 37, 8], c: [101, 194, 29, 78, 145, 1], r: [512, 0, 73, 110, 207, 8]}]/*END*/;
  const SHEET = /*SHEET*/'data:image/webp;base64,UklGRoo0AABXRUJQVlA4TH40AAAvf8JHEJ+gKJKkhpwxEAXwRjRKKIQgIqNDUSRJzQVyevIGDdEU+hCDFYoqpZFsNf+Tc9AUgaR1hj6oAYtNYv6DGJ37jDIhkrSfZz1F7Td/4bLwxTKhyRWlchhXlfak1VWY2t3GefoejMKgbSNJE/NnvXMvgoiYgHmVJsxjyJ1UzAszqA2dL8iaBlpls7mZPUcxytzqwSVkdhcDJd1Kd6LT5cU8JIRCTCPeaZWYt29AzAdnKmevTXW4WlGpulAlbdla55kj0mYeL23VvN7lfL/MD5Nk22rdSstO/VTLyx1n/oO1EFLydAGrxY3oPyxItqI6wz1yuaAxRt8CarY/TwIgSZIkSZKwqoirkBorhaqw/v+vwQgAiMxi6w0wov+wINlqKg3cFTE8dFEJF+OfLQtsw0aSerxd3fYk8cys6/6HTSQQgFL1+pOI6L8syLarVFqcY96oTASSnCDO/Xubk/YmpVOpf/r/GMyekW4lkmeWzD8HPdq6HWv1Z16dvDJPQmy+6zy8MrLI9IdiPm8csVL3aVVJIuiGu29eTWJJvjhyre4TkwWBM/NwySjaDqTdk80qV+a0HAWF+vn5I+k5Zq3W5ItTwgsLj4y35xybksN+0inGzQ383yua+qpt1tZIVHterN0wMpmPhGHv5YjsiaYy61ISCH+M17BYdi86vCm64OhyaOlhkMNygO6tak7OpgOHg/THeF4Hx7wbB7w6yQnZ3wDUutMl8nbEW1PZltU77CXVwvg+qZIDq/lUOeUXCcJcCjX7x0HKps0bVGshqvnZF4OqF7OX1t3jG+T0CKo7Q9a2p8mvbnL8qn2cdri6hFrEun0GGtL8QceBedktHVnObHNkUiLbOheIpuvRFSZTsWU39cQG6SuD4oIsgBcqxRlYtJ2Dtg4cQaZgiFkE1jQtCpdEC0vzhVkTo4lBjeIkjfNUtOdhmI5HHyoCllJycx6mTb1fxLQjF3g9ERutdRIHw26GFx4HSSca5/IvJ+3DEzZhM34eQEwJ2U5yrSBJf4A8xBPh1QVrxoqfXrOLGBbsnNeTOYSPn34emhCx3J6+dZhl/V/G+eO5DG3wQwXfhtANwX/IGrcA0lQ4Ff03LKK7eDcKFMrATPSQlYxeozyuE57Zf7RAzWiXxbBc7YBU2V2XX/jEMDf1bl8T8MIOPUzBJQw2tIpa8aC9CcGb0RrSplrdK13BF1INECrysZsfoafGZtYiK4AhSrHgNY/E+Mnl1QXGrGqcHIaYs9fS6vpKoKDchYV8wtx8EIwtR/Gtb8kQ8a1x9hobc+W67rOpyPUN5B02MDw24CAj4QoQ3+9kbuPy8nxzqEVrrlx/k7Cq30BuAwC7PYU2ZnB3Kwz0+BSWpmjOjS2U2NUosS9IdOAJ5o8Os/vZ97c1s/lcYIRZc+HwZ97PltPu5kNgXLQcUHaIXUxR7t0vbQwjFpSFGpOTxwRlXZEjXQyC170YH2H3dIULJqZYjl8SZ07EpqrUjnUBLA+a+8/y585mc7nIE4sY2CWnyA2yCTkPvOXfuwP7REYCzDzkBMtroAYG2baZ0QhyYLq74ZWzcYIgQK5/B8BaqdMlEdwZbZ1gDbw0CLPmtkVHj0lkEGSz4hrMVZtVKg072DolQauje2LlyRLK0y+Q6UX3qCiKakG9vU5CIOSzFTV37dz2dgwZ5MKkH07AKiwp5sS8OvAn5nSyBSU/4TUpo4+FbZgM1nKtyb2L3NyvfFskmwd0iklkl4kzVnnqqbcN9mm7u3ktWQiC2lohqpB8Nvhlo0nYbMpc7Rhw15jNSqYkFAFnm0zSUIU5yqqWWyKpkscX79RHgumZZ4FvCsW8hmIQFnlAogE2Kfbi2Xfv9gS0yVO+LUj7mNdiw//1CD/YUrdXbgYrZV4YLRjmkmQwQk3oFKfBzf4MZtVOlGdqbbcvO5sFwqaA1s39IINUriHYYBpTmq73JD9kUh9D19kOPLdjXHY+gORHSv2jfBfwSoOKv2ROeQ3aDGSuCzbY/YxpT3XgETEVSSTvvezgQqgQM5kwwrMHwcb9ekUb0a7/cYnoE0UqNbo1EKc6MMfqPoKHiC4g3Rx4gOadCRLiUlGdO+QBYlNhmHxGAybjLmSaypMlVcLP3/2BPxjxUWBlYEMQUPl8ijO0kXwOW10q6oteIY89WdHzmIAXDJkVjhzLEz/BYG4JLJqpl17Io3QaIuv1e8npGjobNJ2PJotXJGUxQpRZKbsFnnNOOwDqzEuYPZbsb+/IvZXIEdfmLZ459IcF7DcArzSJA9IT9GKxUAR5BcrlZ5VbmHSMmvQDVHyogQHSMWyVXYVRSn/wOhx0KmBqjKHRHGBUcYHQu1sz/smpHKMR25msGbK0JOFHDqjuZVZrG/xWPCeq8RlLd1M4FkLmvCsQ0k2CIA7WmtjXavLikp6fvWoo4TC326sHE+yV4hsDKY8BG4H1QF4rCdVFG7BPrugocTAoK68NMfUOTMlHS/Anj5PurwK7wlDfCbF/H5xpBCmm3YJ97RaxfSGNOkpMQuJYB7RLlAFOROl4b6o7ScBovR2xNPlZdAqY+gBn7B9rBdRCmb7DP2eqfwvBHhfNQQWALTz4407mHsfi8T4Si7k4YvYx2JSK0G9UkIF7v69I9A2oC9YjDoUf3VXWEZ9iOVeB528pnkdjBtJMVkaTY1SpXg0b8GuzP7Rd7ZZcPkTVn2j3hKxgFXgBiHUoHwJ10WMSCDCC2l8IaCj/A03RMQHJquVC6hK0JocjthNTAmmkCFvQinmREES023FieaCSYKtPTbEMo9+d6ShP7Wh1flZ13ueBvOyy0jSvmL1LTGIfRi7BQTWepl8owRXf54+BEyb2Q9hinFtHO3nGiKofFdvSuU5FLEZPItU6VHxtaDtjOKPRt0Bh+38KNcSZVaAL9oOkKv8rUzRKCtr4nR1qy3sk1BHqM8gnMTsxI3hYAZmdegOoG5ms4pnWzNxRhMjtWdm/GKH2/EmUbLllkSePWrCNcF3nFaW/pi1H87r/YciyNzZbKd8GOk5ELmnHUAeYqGVMe3+d1ln2kYfvhTJYJReVes+Q7se0C6CA3aZOT9xD0jWkhTMLuNMR+ZiS5P7uC6LlAcuqQnlQlMdg9tX91V2EBf4nWXFF3voz16i1CYpacBWpnn0T7JmAxafIpW4fyJ+kmRHEKn+sklVBtUsGyh4iv6NbIANEwZAChmg0z3LaW+wR7Qm5qwktvtJMfn6OaZ+JsYGNlNDTloIiJKOkeJjMv9AC2cJs36GPHBw40oBYBo0s+6DdJr16HcKqan8hWWBzjd7HNis+hYrWD1tRWu26wlY8zGzOpKHzVSJ5NRrPUaK3Mq/pVO/jS/GIIVMZuWzGHUUCuWMkzgIurP4BJ5rJBSqlLWr+CuuJY7m5aVOVLyIcEhp5UIzNna/PqB4clLLI6F+1eBORkeFh0x7WRKc6kuKncqtqWzi2rbyECJKvkIuXGcotJZ7Rjol+V1jXgWKnsjBPt/mjb2YBqFyQCMNPPMyjYgqzMq5dRe0zREyTiwad9/fEBOE9rYs9aCB/NqFeg1EpGDMW8jk3H3gcSe4OQeO45HPnKwzG7SCfFoIVbC5YzG+rmMZXZso7Hs9i35D64MhLQEmwyVYQoyYSsBHGPeMaRHS8Mfmp1PGr/48w//O0ku5HK/HmWeiAQ7gFdsWrAlo87+ADVodUoZ8F9zoOoL3o+zEUfGAviu+s+NHRsVT4LU77+7ASD+kOuglYjFHZbYjuSuYmVW+gnKYMi3yaQuVjDS+40exJSYL+aRZgUylnxVLBJEdjboGMNjiMaPvYEUkCilXDei0xWUS7adV/HGXyuCNS+PCVRMFh6nIHHj8uFShrOsurHnkgwmsds0TNH4lwPEAaxycX/FSJtVtjiTEKbQHf5Jvym8nPjuAIPdQMsTzduK1eYs/Sft2TCsPy8ZZga1QkQvmJ5gGm0VCQwIXK6QJpdaP21ueg9kdNb9OzhZ8bA/q+IGTi0FnAIipBXFq9T1nLaxksQEsNe+VLAYiavzBfDfEI8zk8jKLQBYJRqKO8gavQ2bgb8dR12gKAmd6KgeDqBpxfXjvSMJ9FzRI8533Cnlqyk1T2VEZhXXftG+D3WIVHvhtrteFQQvRCs5Gzl73HmV6Xx+1PRBL4zRbMnxHCh+iDdK6rW2jq4hUyYmZNCf1AX/VTdw/JsXgroFtyrWJuLStd9MocSWN92hF38yy6W/aeQMcI1gP0fPYlKFQjcHZZxwpGVrijOebEXAyetS2jyHXLZiPtZi64xshkm9f88eaSl3+rGeym0lsYMG4i8wpweBi7mUUvadSD1LRe9izTZeEsJqZaLmqK+FEsUD+bf+gNGMwWPDKvtTi27UWsTeFQo+bR5sFmS8SL73rErgwYNxC1Ak8enu4R2geqCUMMPNNDKAIq89nKJVi1jzzyrKHEPI6AuesOYcLK52ovenMWlssexYp7JEbcMfQF5a3tm7IH4FbgZJ4LUQWoe74JCwOuh5mUUTpCXTJBGHSPi6bwyD4g+5WP33bDVqw3lE80K7mgRlq67Dl8EfR1d9hy5IRp67hWQP0bH4XyQSs35ikV2z694t2QaIhnPAW3M0WcSDnjEqo0+3Sbmrrr9Uf8z6rcMSAXs1403h2uFT1iGYEqkQVi94nwA6GcZr1PVl6eJ9F1N4CmzBwAtNEL4AQfPx3ZIvMTmjzsQAx9201Ocrh9GIEVizth9tl/ZMOpWQK0hjWSrHgsohLEVhwGeEMjQlihqj5xW43KajyTowLTG/efhbm/QF99ivDid1uhetMSF6x5EYeVr25d6UJzKoD+ae+RDTM+YkRZ/KgoaYGSOIlByUqqQOhH988DNoJwckUpwau2mwtdkrNE60oXnpoEINsdy7WedmLp+B4Syl1yxENTChtDI3Tdw8hVsZdAR+YDSLQsjB++1NgkUAUVq1vVsYcsdxRX/tJSoYOrk96DK2UR5QuKSOiqsPc46hrYMXe1lVTA6tCLWpnbCrvaObLSQowuUxnMa5ZLvV2JP5nUQKsCDKhycKv/tD1IlOwAeKbD2kAa3370bBFAqQZWsUKwMGduddneP5HbJnnVUrTDfiuS2VZVLxEn82YnJSFHCxauFoiwLkctvuL8Ijy6A8jonXu5LT4BuLw5RyF84CLp6B3dRGubXovtTl8wHxN+NboT273p+r+8xdM0iUAaWwELe8pJBRMIeqb1JGKtG0dM4WJEK7kosnYaOoLGdqMlsHc0ulWkxQzOo2bQt7vrojubTzypZXB9VQqeS+IJjvW5kH0VBNWC0HW+Oh5BHzM/XFtt01NaccQirav4ZlLdjHKcCCHtSs+2Z/x8C2paczHmwT0RalEUGXJSaE5Y0KezaMv4cM5FSfXVs+/E+xE7JsVYq3Jug4OO40PLW1eAGU+zX59lDxyRxSS4Uvtwo1awdUB1itZWcoqZM4QLlFuLaNxIkiyEJcGWWJxuIS139LZD88jc7y50Wi1qi5noqy+WlWT2l4+CwboGeOrUYiSDZUxwaFOWDzNdIX95oO36GE4pNES7EqmEzX+n83JHqGsOOYVVicCw+roGn0bJB/MakyL2QRzp5cGMqQNcQ0sh9lsVLwU4lpu7nt/Z45WOVaBPuXAKBiq7MhwpERHyvLd1ave02Be6BX0Cyep5Y0U7D5bieErSDWNAN9D7UB2JllC/qnSyiOmUTFKrlCTa3Xlxt5QDXFVdj9j72SLJ5bNPmuFvMf5YFA3u4lq1+TJ1GHVBKhTTkcEucPQUvB9gSbxEDcwhWSSpVaIioDGyOXri7K4xjIuvPJWtVnPfSpkXNMaZCQBPhklfglDLxR8Y7wxhxXTkflt7JEopREF6kVa2vYuIvjOFnEAqoubFGEkCgwekYdRRD0IkUtVCX3bPENgwP0bxvAf7PxEdY/cKsozqovWK2F0yTjCv6FxvPANDMLyT2gblGzWTugznvVepZksYpXNMQ46JTPALqNd5sJguLviUCmyDkwuCsr1RHc4GCUEJW5D/QDGBZF9D48l8lS3REDeTmYMjOVvcyIYaGLsUmCzsstIJjvBJ5LiH9bHUD8BHlwMvY01ibCAUqpgB5ygsMKt1zVii7nLuapsc+3sWSL+HFlZajMdwhGVHOhZd/VGMn85tMbkKiKHkQqzLrQd7GF2RGfCwdIsXVEfgiZ2uQse3tmhl6gmiPaiVlJRCatdjqMBKZjqxsqvia6hFWFpbtjtOpzIFNAn+1Q42O5Grz6cdpwETg5DBl0SXf3xn4nJDCE1ZyO5CWO2mnmScmQHRn24AJEIxViAtRY6sycz3l5BcXAq/0V1xOXQMwaUsHO6vJrESwaoIyt4cnxNHS/I7UxPi7WXwRDsW1MoBA226TpG9VtTE6xU+c7oy5oUA3YpVhhu+pII3YlG2mwvCU3D14W7S0ibziTCJYu0U2t/u/kp20Kw5FN/10X6ieeSmB/tG1tU0T8O+jOD1fI700GAak8xuxdV2Krpg4slmWgUs+xC9188pOH8zSIOaJm1yUQzGWmUO46JRq1+UAy6Cp7NqwagsrEMFSj7eYhIbTBN3j0Oh/nWs214tmFqwg7wF3AO+18QaKNSh05RISRFJTHbskyqjKwoHBTEhW/08lADBdUXR0f2TeAl4qAdU8URwxNnCHmy7LCPOP+FJ4VYEOfv1MX0nivphNVQYrZk2WIXt171v3WMrxFmgUqytT36yatvTOYvF5vPiPRZ8ZJdJTGBuBA+FMr8Jj5NQ5JiZK8Tja4F+WBkHVTDpWpJ/2H2FPSVqOahSxcGG4vird/9h1ehEL87aJMjCvOGP3v/9oA7d4pi88LhcljjglQL0Wnz06QRClKTD9jryneOmwHTpMLago1W5iPgOIWFvSsOORTBZWUf+ICdg/3RUXd8yWSPKeJBFJjCL53QSYAHVbbgUGDBVk6WLYomBa0qsMDHZbqELCHXXCAT0UGkOtmtq2kZYQiGx03W9uUlpdiMgikxOZjhrEHHuyNo5DcFqMo8x++iaEPyueF+yLqwvgallCpQdipW3BLAhaJq6LBCMXNxjWnNB4RCQ6pTApfL0j88aMTePqF88tvwh2SgovibgAUWAR+totKTW3gAWpf6/ANc4unOXH2GvGZQGxXwCz/jUsI3ouNXtULnTTHjt5Ae6EfUDSkrE8c1j2sL3e/MPUSTbpbaL22EQytisjMrQ0H4Yt5FErLuNmhldYyqr0W1TND8Zq9NFH2ZmrH2E6Z6Firq+AM6G3ARXCRvbwQsLIcP5U6t1yj8jYkMQwCYSuSAL2Shp3Y6Q/FXxasKth2GycH0Kdn7K8tNYg4oo9yy0p2Z3Exe9QWzn8TyuRotcGdDUIcF4LkqFGJuLtKmofNmCfXmgWJJFJT2D6euGgJga8lBXZUZOSlG9T2P4tVsqTGEirJ9W2uJBXRHBXBEccCXbS6gLCig4KAIMSM5GGXD8FRif8bIhgr3HL4Gxioknc5fUCN9OmAmrQLgqvU1S5tpj1YBzTYp6Xc1A3MUdJNa7YAzv4JqwUMaaQrJbDkgCZIjgZJpv8CsdG1bC5hxFVS+VKVhpeCyP5VaQDkGa3yHwTpnqEAXw02VBW6fq9lbxlLCt0JjJMXfgQEKimCjXWCQs4N8D90f9c8NUMSXyIHlSC44uMW3hqW6Mrki30pnKACfKqSiaQf62NptCgrtQmg7sdAEoBFJQOFKUIDjtXwBjeYn2aInPlqPwqDNDuQSPCpNnx1J9AKKeEy/hqhkKTFRKVHQVcPTNSeUoLpnF0BDIiXQzuXxlTHfVrIS4ZjTrlDtZb8EVXIF1MGSJkSDy1QI2FZacJUXJfGauRThAzNnhq/CZwvOt9sCvCrpmKjBX9+oDWYwPmT6iBiL+IYutGNg5i8If6kamnURAbmq/t1sUZThgZVLFK4FQvBibdiKCmOVrz5PpgkGRh2D3E5JCC1jR3bm3nSB6NdTFRVD9xiySWuEpXEdPxV1BK8knQTVgJzBSmnoYi9bYh/ya6PXmWIAtAQcIK1iEkajAaIZkYa7LKC41QUqC+xezffAA5yttroUgaz+DRwDlKnurXsuHe7xv2j4oWQcPzlHhImALZljFa20tJquAwS2w/JGpxzGOUAz9UU/C2PyjzAvL5cGi6DJnNIf09nkP20gW/h9hj6gZyv5OY9oVE0yvlcPolU1LBc+6vV+xLC2ohM1xI+eczMt/ASJyRyTSfK9MmG7FAcURo5rOaTSxTlvYGkAyyiDMK2FeF0l3ypZ+Eelqq6AXmQ+lFKFyMIgmJ/8lq3gIlJJi2l4fjlOiE1C5rFI02aqSm8KssE0DLVLsyJXN9A1Wiiqt2CXmoyiN8BiTpOg7C/kUqUfK1RNQn0EyC5vTWXVELJ2PVWxRzZTNNYv67SL3Tn+kpj6HU+Z8So8xqbvb8EXzWgrPoFRbY3X2pXSFWlZssyGO9xyAX2P45D/e4du92jTprq8xyaxZUxWhvAxTOc9ObwlXqeJAHnbzKBL8ebk2b1LE/3pmtpNEnL12husWfdKxbHU31N4YtIZuk4tnrDqz+xzQCqhI6dtJqbvmNGmkZKaXk+zEWkwCL+wnKDalSDlZQjIRGbZayxM6QkNxgfALO2n+vNgTADZuImWGaH1k/KmTTyYb1KfVn4ZMNn0yXBp28AjoX0ois+E0nJw4HVomh4b8lNwipVfSWMYX3NL2ykjtoqSJpgwcnjMZPrH4O18VasOjvhMHEtyUR2E9v7M+LK/Rk1fX3I/qqkafKbPGpO7OxxWK2LJMvQaoPjNJI+f7nz1B7AVXoZ5rcijtLj4k8rRP1fC4yCpweJaLfcCkO/pmlIJHL/coK6CiIK1cr7strBpuWFQetm53DIqWN3vhRNQ/I9vDKMxJxOaUQormXMaZVEN9MJud7p7qy4DoD/QICmJQcQGZJSouHn1GB+vQTy/FyfKiUn/sJLh6VCjL9Kvodn5W6jZf/8dZOQy7W1H9rDomHx4hmk67UKq2UQaZG7ziLxsnLa5M0MbFBbwXZ8aj+uRNhD2JHVBZmUAYA9gwY9MBvJ7dQipZ1N0RcvgorwONZPPHKagD+ry2gvlGxoIPHsBVboJt/toHcL4pB7x2Sj47PjlQ3eeLpMbm4Hjpt1ZI7HHkB7tAChsIxWJMPYAr3ALg8YFaOzamv7qAvitxpOiLN4l9ADoF/zk0F8Lzl3WtIKOcwQfErujAuAsrhgUldzocR8QOd1m6FtzKBnGedolGzM5czWpJZsBJxgCkFkMEs3rF5BAcByQ6XfUDDdmyC26bg+edTnVztY72j3wChEakztzIqpUqZEeZcnap8ZFh+DD3EsQ9IfzhY1Q7mcrMw1WxD0n3UResjDMR9A+dDmpuTy+AhA+ObjyCzOGMQ/ZRgfbZLs85a6QQlFoGexeuhpoEFptdFY/FTUG3YQsPLXXHAwWs5iJ8VVu3xniG4zacIILdy/aDDLOICh9kbdZu0Dr/6FGiOytu/FRGPSQK7/NlfpQoSMb/jxVO4We6m8e3ogi8wiLOizkPrW+dt7zTEnF7d9CxXfr8T9rNR1yO4m+pa1OjZ0rkIM9pwlzTnbnf24gkyWFz2NJRa3m3j6viNm0C2ohwpC8+pPbhaRhyytjsbsZ5iTjCA53+fLAI/uAFHcXZ8HifArWPlYM2JxcJOymfKUwarSOe9/yxQ7QYDLk9Xoznl8TRjJg1hSDdu2IRpQhI3uKz9FmUf2eKXhGFKkwTYKtVxxDFoh2uDRLj5c3aMSSSsm7iQws8A5pKkZkMptQToJXSBOTPP2H78GCPZFByBoaamndt+YmfLSgDl/+uOBRJB8d6vSNcbWGcV+jtvLRbabl2Ox8UlCUpTfPrqSeFgpdFhwWdBvUFBwmyiW7KVKuUHHlpNxbmjCPNP13W8wFlBXNYRn1xgZiCJfJYw/JyEbE6qW8mjwPNP6tqPkfCm2JjPQsNE4U9JTxdjyGnczOu1fINm7UmxdTepNz8s/rAG/qsu4brqL+SM6ucTFxB3owo2u6uaRt8aEfBPtgUm3/WssF0mqjylpp0AsUWZIk8693uBvdZVR0rNyOZNPURyxLrINQLPkCPWJgN9BVmc6UoMa8rc+Nbfi1NJKFkQHcXLVFW8QEl7iXxkKO1ob8+cXZLTOHqlxf9KOSgp1C7aTScySlixk/Hv5O9qyFbeSuT6Og2j/3ddBRqLJ2Ox3xCCEbixCO1n9JgMhTqbHxDgW3+gVL0z7/I7M1nLoGns7OupupT/e6JbBZ5aU7mpbVrvjo/2v/Lg33XrCzdzWTvFrsedcXa8sqppZd9aOxdkIpDqhcKdS+RGZosDxF87JRB1O4xe2HQoIz9DRDsYGIq3UQMFbStpPybn8IWno4Ww/oa5fmhUWSfrmukBTsKd9Aw5tJ1muRsVbzNA8DTUSpcjE2jd3WPBsru6Hos0adVwvGqQMOdB61ks/JgWLkfWB0yWlpGHHBVSamlP0O+/aMtXY+R128NvHbucLfNM2Jwq8MeCV+td6lnKqXmnEA92gE4A20YHK1oFHMUxeje/WRQh1OpSS54eEr9fsH4xskJT8jqH6UezdMYuHx0C13fkv3W0yj/LG59bhGjUxWHSVuBtdTYDlX0ctSlVN6Zf0xPd8PMhd4ajT1twRIcX7kS15s/2eXXs1byyVGqDeJ+JCTjB6HQ1zSlS5gG/kTkOtD8aRZvO1ChdcGQNlQP9d1vKJm3/VHkx+Qi1gjP7iiSGMsMkt5PZ5vgMKOcqwYyQwbLo+C+HuJI3+T0J5E1z5e3k/ZOh8RGMsmA1PUY9da/pXSMU7zmFkw9wVm7rPXaoqndyUJLMqEGGXm00gXiSlShpp4c13rNFCIYtcIE/yUGBPcrR3D/1pGFm3qSpAYOXnzErQmmFq4sM/JU5gT3wjWSyBJ26ontEy58UxQC0pOKBGXmMiZ9WNiDXj676n0+ehGqJGjqyWkmV7vB1tYE/NJNAHxcACoCcafqfcbV62fBYhn6EqtZeOeMK5+VVlYNMjMVOiUJ7rsY86Uyg2+zW9A6kgz7TWka3h6CensnrmfGuhQQpBWdZfjiD7AqIFkj6fsX/79/kVpegv6OCJYZWeOT8AjyWX7WtB9XiF2lmhfv67+sZJCiJCNu0n/2TukOrJJRGG8RHrXgBabImKBYDlUYeLit6ygpLOw6icuclngcToZmrGSpSy1wGqQkvJr6g5DEUVWPTS9QYzGvrWlavZd4hh07J/KPAnax1IUHdXpT6nlN+ibQ0iRbuSjv/+tHVspeT6RbEeOTg2KmM1xSu3UrO5LDon+3QJ0sz3ooV4iy/x7m6ff901n0Tn/m5VLhFC8D5Ox1cuIqSNZuuhWnKwUt0tbklTiK4epyyM+sfdA0SuPJX7Snt17wP+547nLmsv9zZXbqOn+d9KFVnIfDNvhQDd/0TmURcoXfmmtv+HjBpXCJEBeiuPhp5itWib7N3DPrte/bkr9oyMuJdNwjTW7J+evxtbtMbwXuPtw/AesLMR10n4dcRcPgT+f7KwE3ZD7OIlcfvZJdStvAPPxYtd1l1n55EmtnzGE4bgeDtu71RS2OQPhI7aksXLhl5iHnXGV9mjDJmr5e7vokegO8L7qbtGC6z+oe9k9VrIaEaTUdxp2KTT+fVy0t3nNbx0u2SbrQBU6bLRd8nogIutJoKzHXnC9oKn63q4epRTQ/F9ETgYAbaV0Y2qcs12ImHiUjruvIDqzpW67PWgR29542PsqwSWzOeNEuGw/b7aAT+nrVT8HxZVvp72X7/dPdqk7iOb/TM7qHgfwDnX0Cr4fuug9VghWgFbGdJE3vVdhOQO/Sc1kxMtjFJnn/J602J/p8BqG/Of2yh55mp+A7CpdrY9QdkfSe8ClYRnRbPBRaBmtk/RKaGisohleG+BUV07ob/gwn2Z2AL9jTl83jtUsMzeGEVsWWyrBgHccZObCS1K69iH83HP1YcDN5d24++hXUW9prQYyPoXSY005nBS8ikWR319lLYYqtAc+s08YaJcfr7D1ArjVAxYBsk6Aw0ZuOMnnSgrYeOJY2jy3CeGNBRNZEVyLitF+lcsQWH4dOfDmdLkAfqPEJK7nWMPVgSuetGaVXEnXvxs8IQjEF7kXuo18KJCmSBecil6QVTgREbN9NnHcWDNmjSE8J2eY1L6rlYz7huxj/U66KWMu4O7QUO6W34ctJrKUO0G+HHpwm9HSsy+/QH+HZ8h1AvuiDAGxRy+C9ZpQdDlPfxZtepMOMMpB7GI2pV8ZmsqEe8OjQF5QCV7m7ufiLverKHBbM503awaW8mF6p+yaF1zAsRs6m3YVdQ12gD4Ga73UG8oS0LxqZOuxzGXtc576McQ5rCTh8MauwVOd0ZipdRPh5r7MsmBHZLPnl5FBI983/gYKOeh938xMUdxQJ574DrjZ81g8oIcAr214ggPImPcSO9pkInbN190mxFSIFQG1NZKydQu26INC0906dimfDf3IDvptKGTPHPYP7P51Zpq5XNzvDF2FvGc/wwjH8g64IqF7xePKpXCxWy/0Hn/t4OugeP8Q9uoWVW2GO1zkDEWEj7brTeU2r/7vaMBs08H5P3zFyet2OWlvgl8PgzkhIaLVbu1lixQ3c9uUWrk99CfcCf0cKzyPGI3+Ib0Ja3MLvJbbHsD+6BftAWcTAqcNVjJLmpvauW2rvLk+zaxMVeyyAeD8O9u8KnKAO7qXEn/M4ODq59Y8q6mrCt2xE2I3Y4wB5/agvjOYyAIi6Rb6bbejZQ0NJBHlhTwXu4iZOM7zFFBBJWrI9K5bUvwIquqjXOiAO8OWyHTsKr4aeqb4RiC6HtjHRj/x3Zs8QpFXiCoOZ/g4474Bzx8kG5C0MDiieF9xb2GfT1NbnIDiitN3KpT239272QwtGTPs3p95Kn3DD29Rv6wLRScHVxu55jEFSE5x7yy8EVkuudeAzsVPB2cXpo9/xyGq9m4t+4qpb/U+84Jp45DzqbBYFN/qGbN4VRDh+t7rV8B03Bem59Gftwwf8n0gLtsqR3s5hi3t4/Ehb9/TGz7e8BXOyERrz8jlRJ+0Bz/96c43OBg/Uzk/iCawqy4KHREfRFFy+ufvMtv6GNfs/WmV/nQJFQZnlK3XAvRtt0ZmC2i+P1JfGjMUecdjKZP5lSDi8Cryfkv4oIoC+HRRoi7o23PpHpEbVxITo5DqdJMfto2QvnXIL0GX7bXNaPIA1pfFPgG4BVGWITSg//FVEa7hqGLL2jrh1WdzK/SqM7+Dmzcbl9YWvmfzYzQeVFXgtMvXN9mZS6A+mc+90FWd2dBzkrVe68CTJJ1C4ycRNDMwJ9C+vwsiNoCAo5c+xletdOHi+gXtH2gK3PNkuelKCGO4oT7My8xKLqvVQuJrZhm9MkcKmyw4ob/NNLpoffSrDH6rPwUGQjO/uVhig+9suf5zAGwASLOzLNsBtfitfDwgz3mZFMCoU0qcI7zmhs8m6P+sX06p2HU11RdGbPjQ7l1EimyHLSDmYKx8gCMBs/mXM4PIp98t4pA11My8EBDXchOk5DgwBhgH2AldyAigC84gDnshG4SM32Ci1JjZiGN9cpl7HkLFGfPgF5NICmMKb3FJjV74aoyCkRkYhy1PwlpJ/8O1p67MtMMk0zJaimfEe/J/nQYEM4P4aktOSRAcuaLf/EQcCNaCUPuBKBHkIvjfs76iwi9lp7g0hifoT0nbRI9jImBw2R0v11l42SpkpoeYmnxKphi0Yb6yxTbgOtDbWgeduiOo+cfHu6N1Dg88qZeym3FP9J1SXXXm2OdE5EZhm+6e6ActCAUyv3Yot0BKUbm1o40gG1AGeyurLuUTdYvfc/0ZsuIiCvwGumyXZ/K6Tngp08kncL0hPO0Gs32DgAB6TimmjftiTRfmJpvhcw/9HvAHk1l1txWkD6aynsiha34bWx7RH3IgUzUEAPgym7by9Mt0XKF7e0ftj6H5idzH/FxChJK5YDTXQN+SdXvjPvgCUDk6OBCkZUE8CmWcIhV0Qi9PQUeur0X8ytlA/fkpeo3zY6dmpmsuieXzNICyjVoiRcG7mvIV6HPCB1Rv64blKgKxxR87mu71VKIH3XuiwE4ckRfxR6+FbU96F0phSF4HpRIwxnZoe9DgjT/OnmVvhHiq5GEbxWZhn8atBuZJTGCJq/Pagihm2tziwwvjr62jHQfYjf6xWBG7Zet0S0V0cFhgL2GmS4QAOSAv+UedvBYIjMAondCo8gkph/mGlZURWX1AQm1skZI/0VvRJs8wZkfuRbmbyrbNTvGwwIn0aY4veF2uEaOiu3VW2QU/fCqGMfewAB/rQe5uCkmd6KD06DiT1IxX1xGbq0i3TQ5G/fUpELfyCeCSay2fyxifdeRg2BiAHAiJzhEoHn+7VMjnXoC55jBSEohKvWse2GYXMoGadaD98m1g2emk6S8PVmXyFl9y1hAQL0luFThRHl+O/fNJQFnaAWQQuMAl8AY+QVCw/t9tGMWWsaEiR6nlhqQrFSyrgiw4tJoZ/TyA8g4x4NcEmhZsiC723lasxoYmXZIHLuEO8tcJTjlgMkAgUxwUgzh27U9CuRJJYKH4pQe6BhOOxyOvjXb9DWo4L+AJVKrkHfv+lybFLCGWcEwV+gitWeuzzDWIYQtctW6hHUQyPBF1Eoaa5v5PbuhGVF3IzBSAuDNeIwFKhtAZOQNypPOgmi5rwfhQeVt9oZtiSlXh27FESg69PE98JvQdi7qPvXK0YXtZuBT/QVZ5q3MLi+ze7S9ne4dirRbG2iC6XvSq4tM2UUgZgQkGkL/meuo0FTZjV16rroHottRKjEhhAeCQfo5LccM8+5G1n7d3GuMBi7/5j73XDmFdDB8sLK3nmW+7TROZSxPUgoUAXr8DUMy14HN2flkHWpYYBxjM1XDA+jwSDSi0trg471UW+0PNykx3U82Olk0g5gKZsx/Dq2bvLNiY3EzxwQH8fU3oeNhv/Wpyf5wOP/yYPb0HljjlW3JspnlEAH+X63tE/dmwvptflSDoFg8ecpve2dlO9iHuo2zvauuwiOpqFVTGd1/PwCg/fTziAcQWwHaTMv64nLxwRJcsJEcU354BJbvVe0RLMtyr0BuDdW16NzU3GFI98Jj6QBr8owptF7wbbFASXMzAloeiKr6lYn3aym6DYHXOo8b7z7NfCEYSJKOrJXpXxCF5BD2GCHgISdXGMqH8RKTKWM7UjJyEqdVesGoMrj3xBNJ4Oy+/2j3qrXpWKZ+g7hfgZYTndnZz4EkLW/bd809tj0zkjNBBIB0EBVcEXoy5C7R64h0wyMBi7t13e6MI01EuldPJ67BcGSgBx510IkZhkPUZ+3Z26tQupmeaSQPUeRL//coG+ezpHm4gbcEq/HNkDgHFzpp13wdVExuqaMW+tsNfkBhXUcGT3HxvWalSiwh3pFk/WLgXhr5gxeG+NzXz1NI3v3Y++3BfQzeT9lHZzYGRcAmXBz/sgNY0GO4kqtivodxiz8nl+/5YlQRQiLz+3Yz9ysDBa7bSrDxa/1RQJs0J4FpZ3vGidfvIBJe9k4RWaQW8pIviKloKCrsHfOUnmo0sdH9PECjwcwVm1KoISinOCSWiI3QBJo5X5+yhmz7hupl5aPhlsQg+/+9C/ZElY60FV7Ig6WFlhMYUAMk2JPhbWZKvNrolgv9ESSRagcFvHECwALtmKIxKSCIiahk/5/C1PPVRLofOQP8fF9NCFdSIzLFupcJChFJEfW7qg6HKB0JYVaK2+FdUdhYS2VXD1YpLFRSv5Hi70f2GcN9JlqFN9zY/h/OLYmeJX07pjCxQWr7AAMDFNEN1QzLNzdexXwaEHagVTuGC/Er/UXwB/iczF91MA2J0O1TXNw/jy4LsxXpWom4fWKKGn6K4DMgqFUnFXFOrlS0IFjNXbEh3THSwWe+5iNUfLj7BQoaQWfQgg9yxt/3jML2Fs/Q5qsDpuJVVtPmOviNncAK/sdqwyco3u+6QNA6F5Jq94g1t9NIadxC9H3z67g9nISFXPgh0ZwYOobBCo3j+M5K9ABzTBBsKzEIlThrujQRjsdyAszB55HQ3vom6P3O+o3/wWmf5FiEHtvlzN27SHJWSWWm32LGxHczCyLtx7IjrgtQ3QA4mKW5LVyg/YWEVE6pvPBVTqhV2iFtpQGjmgzjtU/FZo9UutoEAkRf2+5goURXuG3+Pg7NlNWDGW0UGZE6A0DI/Nl3ghHZJVGCp5LLodmYTmijwRGKhYdswy9rTXNwjoAlzdBIh3Z30PGquNyTT8ngk4rH8Lv+GSyMRS03XI9XbzV1sSJ9/iJiGsFS3HnNwyQbOtoNW9cONyjOPLPt/X2TvXBaTj9C6hDPEWHH0RwDdWnkkb7z4Mm1LmcOHh9WhGrWrhOr0NRXjWsobwZr2lKYtgxYBv1LjslogjfQB72XeI5nG4n2Onib1z0kuuvd3/YewDu9ZPkbQ2WTlIzZRcVDCDxUXQe4ii57siFgt86U1vvQPXnQGz905IQwB7IGfqmf7LsMOU7DsaUeGdeFIVMYylm+tE4OE+VK9oFeIhovS2xvwmW2rPy3rNBHaXHv+UdLKjcPoUSZDMxBHUE4DoZxGYfOafpof7EL09DnDH7FMSjuG92MiS4p0lAI/+h6QDUvZhS/IUSdgihJ+EAX5yAps6j6XAMLru3T4LPruG5gVNxxmK7ynqjSA5cGM7j39GpnBUqyU30IvBydrddTdObJxGcoVRRcyuaF2z8CtsmstZDMT/joDwu1OGqelHovZFsTYRtqpeuEdB65UiShmDKzJ8CvBL3f+MBNjT/LSCB68wZLjyXGYkGd2sxKArdyXE+/DGYdflLCCE/3o2PyjHtzTKEHbjhwcm4Xvg1cLlN++LqYSyF6H1eoAlkJqLsxeoAX4r2BEBK9ykJxR/X3KgxBqTse7Ota4n5SnmAmmzL2AhinqgzcmOFNEBIlgYubNi7wLLQBwrrwkWdu3Zst6Pf+hiwXsC6dB2j2PVflwFTNBjmAolyibaCjj3wbx1gvpwAD0Y0T9w5vUaMNFW970K3wMMjlkRsISU4R2aV9mWFUC/ydOxKLiBL3mR8iGce7IjAFrSznWGW2Oma+9FQI9VOAUxnf6AHqtSf2137yLnMBI2C8FZ9UzedJemZUCvykqwAbBywOEe1Q6V7Ay3RoUNCqWBb6tue0eD8l4HvNvKZodxaP+Rf4kc9ZNQYSxCCncyTiOBXC2wM793JlcB/D09KFLHflPtRiEaixGo3k+6IpDMFQobnQjiMJWbmqysACFx6gP1WAzpR/RY2FzgR8Rr1B0QrIWRN1mjmsUp2UonGHovBHYrn3sq+YgUOh7bpmoW8QmXmOQaDctBjob3Eqhhruosf91XAs7zFq0/PCA643mJwHQ3nIOQ6LjYpBwKSogInUhc09wIYR3QiD5nPf7hL+hBCQD6lCMcLMhgE0l7EvCl7ySDbLvkf3IdQPUlU8ATLAZt7OsOFQtd6dtRrKjgAE0yxWVPVwDFotNq7JaULIZJw8ylAYYd0BE9mqFzyc6yEwlSkmHJL8nAWanLgw1V+rcBNTF7zDbo5O9/KAEKTEqMUsvMK4uqlm7/TthrhHcBvE5sOKvHHr+7EWiBjg9ohAd0UusfAR/d8SxYePNTrKVNZYnIRibgGB/SAIuvyG4hiYntmjBtKVjoJGwwuN6Ug2XVEGWIkzF4XdlCAlScj6NRFIthUtGOKwaYklkmTiuhWMzAJiAZjul60KBFw1VhZEmw5U7YVrjB7y2o8UVDxFLCq8BeaqAVgIIXTJTS2BqZ87oEw0vSGSaSl7fPMTqlNe2Bskh4a36f57z/xJGTUyBob0LsXDOosUomVyND4oQkEEloSjT/fIVtnRQg/mJcB3C8JwDTVpp7YiksEsEZr34C8mzgMiHSjQmbDdvAExiSXyWXCUtutvG8FxkPlHaFVwkuvW74Z7+u+IHVXhsy'/*END*/;
  const WORDS = /*WORDS*/'data:image/png;base64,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'/*END*/, PLAN = /*PLAN*/[[0, 111, 26, 21], [26, 111, 17, 13], [43, 129, 34, 28]]/*END*/; // PLAN: a tall phone, a short one, a wide screen: [where it starts, width, height, how high the letters are]
  const ink = (hex) => { const v = parseInt(hex, 16); return (0xff000000 | (v & 255) << 16 | (v & 0xff00) | v >> 16) >>> 0; }, inks = (s) => Uint32Array.from(s.split(' '), ink);
  const mix = (hex, to, k) => [0, 2, 4].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const BONES = '080409 130b1a 16101c 1f1230 241823 2a1f33 301c4a 33242f 463650 4a2c6e 4a3437 6b566f 8b7468 8f240a 958097 c8b492 d9400f fbecc4 ff7a1f ffd24a'.split(' ');
  const light = (h) => parseInt(h.slice(0, 2), 16) + parseInt(h.slice(2, 4), 16) + parseInt(h.slice(4), 16), WORN = { // the king as he is, lit by fire, hit, and with lightning in him
    plain: BONES, glow: BONES.map((h) => ({ '8f240a': 'd9400f', d9400f: 'ff7a1f', ff7a1f: 'ffd24a' })[h] ?? h), lit: BONES.map((h) => light(h) < 90 ? h : mix(h, 'ff7a1f', 0.2)), hit: BONES.map((h) => light(h) < 90 ? 'b3a78c' : 'fff6df'), shock: BONES.map((h) => light(h) < 90 ? '2a1266' : light(h) < 330 ? '8d6bff' : 'ffffff') };
  for (const k in WORN) WORN[k] = Uint32Array.from(['000000', ...WORN[k]], ink);
  const SKY = inks('221100 421704 6f230a a23812'), MOON = inks('ffcc00 ffb01e ff861f ff5a1f'), PIT = inks('e3a800 e0901a d4621a b83c12'), HILL = ink('180b02'), STAR = ink('8a6420'); // the sky by how much of the field is burning
  const INK = ink('16101c'), FLAME = inks('000000 8f240a ff5a1f ffb52e fff6cf'), EYES = inks('ff7a1f ffd24a fff6cf'), RAGE = inks('c81a0a ff4a1f ffd24a');
  const BLADE = ['000000 3d2a05 6b4c08 94700b c99a10', '000000 4a3305 7d5a08 b0820c eebb1c', '000000 553b06 8f680a cf9a10 ffe067'].map((far) => [far, '000000 5a3206 8a560a c07c12 f0c040', '000000 5a2206 98400c cc7014 f5ac30'].map(inks)); // by distance, then by how near the fire is
  const SOIL = [['3a2606 3a2606 3a2606 4a3208', '5a3b14 5a3b14 5a3b14 6e4b1c'], ['4a2606 4a2606 4a2606 6b3a0a', '74461a 74461a 74461a 8f5a24'], ['6b2a06 6b2a06 8f3a0a 8f3a0a', '935222 935222 935222 b86c30']].map((r) => r.map(inks)), CINDER = inks('140c0a 140c0a 1d1310 2c221e'), COAL = inks('2c0f06 4a1606 8f240a ff5a1f');
  const WET = inks('0b3f78 0f62b4 2b97ec 8ed8ff'), LIT = inks('4a2be0 8d6bff d9ceff ffffff'), STUB = inks('0a0605 3a302c'), BOLT = inks('8d6bff ffffff');
  const CHIPS = inks('000000 fbecc4 c8b492 8b7468 8b7468'), LIGHTS = inks('000000 d9ceff ffffff 8d6bff 8d6bff'), DUST = inks('000000 8a6420 a87c0a 5a3b14 5a3b14'), DROPS = inks('000000 8ed8ff 2b97ec e9f8ff 2b97ec');
  const STONE = inks('000000 16101c a8927c d3bfa2 e6d5b8 fbecc4 fff6df 8b7468 6b566f 4a3437'), LAVA = inks('000000 b8390f ff5a1f ff8f2e ffc74a'), STEAM = inks('fff6df d9ccb8 9c8c86'), EARTH = inks('d9a958 9c6f30 5f4118'), CHAFF = inks('000000 c99a10 eebb1c ffe067 8a6420'), GUM = inks('33090f 5e1418 8f2420 c2453a'), FANG = inks('fff6df fbecc4 c8b492 8b7468');
  const STICK = ['..........kk', '.........kWk', '.........kwk', '........kWsk', '........kwk.', '.......kWsk.', '.......kwk..', '......kWsk..', '......kwk...', '.....kWsk...', '.....kwk....', '....kWsk....', '....kwk.....', '..kkWsk.....', '.krrkk......', 'krRrrk......', 'krRrrk......', 'krrrrk......', '.krrk.......', '..kk........'], WOOD = { k: '16101c', W: 'fff0c0', w: 'f0c060', s: 'b07a30', r: 'c8240f', R: 'ff8a5c' }; // a match. Its head is at 3, 16
  const TATTER = [0, 2, 3, 1, 0, 0, 1, 4, 5, 2, 0, 1, 3, 1, 0, 3];
  const SIN = Float32Array.from({ length: 256 }, (_, i) => Math.sin(i / 128 * Math.PI)), wave = (v) => SIN[v * 40.74 & 255];
  let seed = 11; const dice = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296, rand = Math.random, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k);
  let sheet = null, words = null; // his drawings and the title, once they have been read
  function blades(w, h, sway) { // one tuft: thin stems that bend, dark at the root, pale at the tip, an ear on some of them
    const m = 3, W = w + m * 2, b = new Uint8Array(W * h), n = Math.max(3, Math.round(w * 0.75)); const put = (x, y, v) => { if (x >= 0 && x < W && y >= 0 && y < h) b[y * W + x] = v; };
    for (let s = 0; s < n; s++) {
      const tall = Math.max(3, h * (0.5 + 0.5 * dice())), x0 = m + dice() * w, lean = (dice() - 0.5) * w * 0.55, ear = h > 9 && dice() < 0.4, front = s > n * 0.4;
      for (let j = 0; j < tall; j++) { const k = j / tall, x = Math.round(x0 + lean * k * k + sway * (j / h) ** 2 * (h > 12 ? 2 : 1)), y = h - 1 - j; put(x, y, k < 0.3 ? 1 : k < 0.6 ? 2 : front && k > 0.88 ? 4 : front || k > 0.8 ? 3 : 2); if (ear && k > 0.72 && k < 0.97) put(x + 1, y, j % 2 ? 4 : 3); }
    }
    return { w: W, h, b };
  }
  function flames(w, h) { // tongues with a dark rim, so that a hundred of them side by side still read as fire. Six pictures of it
    return Array.from({ length: 6 }, (_, f) => {
      const top = h + 3, b = new Uint8Array(w * top), turn = f / 6 * Math.PI * 2; const put = (x, y, v) => { if (x >= 0 && x < w && y >= 0 && y < top && v > b[y * w + x]) b[y * w + x] = v; };
      const tongue = (x0, wide, tall, lag) => { for (let j = 0; j < tall; j++) { const u = j / tall, half = wide / 2 * (u < 0.22 ? 0.78 + u : (1 - u) ** 0.85 * 1.24) * (j < 1 ? 0.5 : j < 2 ? 0.8 : 1), c = x0 + Math.sin(u * 4.2 - turn + lag) * u * wide * 0.3; for (let x = Math.floor(c - half); x <= c + half; x++) { const e = Math.abs(x + 0.5 - c) / Math.max(0.7, half); put(x, top - 1 - j, e < 0.42 && u < 0.42 ? 4 : e < 0.66 && u < 0.62 ? 3 : e < 0.9 && u < 0.9 ? 2 : 1); } } };
      tongue(w * 0.5, w * 0.62, h * (0.86 + 0.14 * Math.sin(turn)), 0); if (w > 6) { tongue(w * 0.24, w * 0.4, h * (0.5 + 0.12 * Math.sin(turn + 2)), 2); tongue(w * 0.77, w * 0.4, h * (0.44 + 0.14 * Math.sin(turn + 4)), 4); }
      if (f % 3 === 1) put(Math.round(w * 0.6), 0, 2); if (f % 3 === 2) put(Math.round(w * 0.42), 1, 3); return { w, h: top, b };
    });
  }
  function* field(canvas, W, H, edge) { // edge: where the title's drawing starts, from the left
    const wide = W > 200, low = !wide && H < 150, [from, tw, th, tall] = PLAN[wide ? 2 : low ? 1 : 0], title = { x: edge, y: low ? 6 : 7, w: tw, h: th }, under = title.y + th; // the title stands in the sky
    const hz = wide ? Math.max(48, Math.round(H * 0.3)) : Math.max(Math.round(H * 0.385), under + 40), deep = H - hz, z0 = wide ? 0.13 : Math.max(0.13, clamp((under + 48 - hz) / deep) ** (1 / 1.35)); // z0: how far away he starts, so that his horns are under the title
    const R = Math.round(clamp(deep / 7.4, 13, 20)), C = Math.ceil(W / CELL) + 1, N = R * C, off = Math.floor((C * CELL - W) / 2), mid = Math.round(W * (wide ? 0.58 : 0.5));
    const yOf = (d) => hz + deep * clamp(d) ** 1.35, rowAt = (y) => clamp(Math.floor(clamp((y - hz) / deep) ** (1 / 1.35) * R), 0, R - 1), colAt = (x) => clamp(Math.floor((x + off) / CELL), 0, C - 1);
    const cx = canvas.getContext('2d'); canvas.width = W; canvas.height = H; const img = cx.createImageData(W, H), px = new Uint32Array(img.data.buffer), sort = new Uint8Array(W * hz), skies = [], map = new Uint16Array(W * deep), grain = new Uint8Array(W * deep), rim = new Uint8Array(W * deep);
    const kind = new Uint8Array(N + 1), first = new Uint8Array(N + 1), /* the one too many is the bank of the pool */ life = new Float32Array(N), fuse = new Float32Array(N), age = new Float32Array(N), grow = new Float32Array(N).fill(1), warm = new Uint8Array(N + 1), vary = new Uint8Array(N), done = new Uint8Array(N), base = Int16Array.from({ length: R }, (_, r) => Math.round(yOf((r + 1) / R) + 7 * (r / R) ** 2));
    seed = 11; const most = deep * 0.16, SIZE = []; yield;
    for (let s = 0; s < 6; s++) { const k = (s + 0.5) / 6, w = Math.round(lerp(4, 9, k)), h = Math.round(lerp(4, most, k)); SIZE.push({ tufts: Array.from({ length: 5 }, () => { const at = seed; return [-1, 0, 1].map((v) => { seed = at; return blades(w, h, v); }); }), get fire() { return this.lit ??= flames(Math.round(lerp(5, 15, k)) | 1, Math.round(lerp(7, most * 1.45, k))); }, stub: Math.round(lerp(1, 4, k)) }); yield; } // nobody needs flames before something burns
    const size = Array.from({ length: R }, (_, r) => Math.min(5, Math.floor((r + 0.5) / R * 6)));
    const pool = { x: mid, d: 0.565, rx: Math.min(W * 0.31, 64), rd: 0.12 }, lane = (c, at) => Math.round(R * at + 0.5 * Math.sin(c * 0.3 + at * 9) + 0.4 * Math.sin(c * 0.137 + at * 4));
    for (let i = 0; i < N; i++) { const c = i % C, r = Math.floor(i / C), x = (c + 0.5) * CELL - off, d = (r + 0.5) / R; vary[i] = Math.floor(dice() * 5); const wet = ((x - pool.x) / pool.rx) ** 2 + ((d - pool.d) / pool.rd) ** 2 < 1;
      first[i] = wet ? WATER : [[0.33, 1], [0.71, 1]].some(([at, n]) => { const a = lane(c, at), b = lane(c + 1, at); return r >= Math.min(a, b) && r <= Math.max(a, b) + n; }) ? BARE : GRASS; }
    for (let i = 0; i < N; i++) if (first[i] === GRASS && [i - 1, i + 1, i - C, i + C].filter((j) => j >= 0 && j < N && first[j] === GRASS).length < 2) first[i] = BARE; // no lonely tufts
    yield;
    const rowOf = Uint8Array.from({ length: deep }, (_, y) => rowAt(hz + y)), colOf = Uint16Array.from({ length: W }, (_, x) => colAt(x)); // which cell each pixel belongs to, through a wobble, so that nothing is ever a square
    const bed = rowAt(yOf(pool.d)) * C + colAt(pool.x), top = yOf(pool.d - pool.rd) - hz, half = (yOf(pool.d + pool.rd) - hz - top) / 2;
    const w1 = Float32Array.from({ length: W }, (_, x) => wave(x * 0.23)), w2 = Float32Array.from({ length: W }, (_, x) => wave(x * 0.17) + wave(x * 0.41 + 2));
    for (let y = 0, i = 0; y < deep; y++) { if (y % 16 === 15) yield; const k = 0.6 + 1.4 * y / deep, v = (y - top - half) / half; for (let x = 0; x < W; x++, i++) { const a = Math.round(x + (wave(y * 0.31 + x * 0.05) + w1[x]) * 1.6), b = Math.round(y + w2[x] * k), c = rowOf[b < 0 ? 0 : b >= deep ? deep - 1 : b] * C + colOf[a < 0 ? 0 : a >= W ? W - 1 : a], u = (x - pool.x) / pool.rx, far = u * u + v * v;
      let wet = far < 0.84; if (!wet && far < 1.16) { const turn = Math.atan2(v, u); wet = far < 1 + (wave(turn * 3 + 1) * 0.5 + wave(turn * 7)) * 0.1; } map[i] = wet ? bed : first[c] === WATER ? N : c; } } // only the bank itself is ragged
    yield; for (let y = 0; y < deep; y++) for (let x = 0; x < W; x += 2) { const v = Math.floor(dice() * 256); grain[y * W + x] = v; if (x + 1 < W) grain[y * W + x + 1] = v; }
    yield; const wetAt = (i) => first[map[i]] === WATER; for (let i = W; i < W * (deep - 1); i++) if (wetAt(i)) rim[i] = !wetAt(i - W) ? 1 : !wetAt(i + W) ? 2 : !wetAt(i - 1) || !wetAt(i + 1) ? 1 : 0;
    yield; const mx = Math.round(W * (wide ? 0.72 : 0.64)), my = hz - 6, mr = Math.min(40, wide ? Math.round(hz * 0.62) : my - under - 4); // sort: 0 is sky, 1 a star, 2 a hill, 3 the moon, 4 the pits in it
    for (let n = 0; n < W * hz / 420; n++) { const x = Math.floor(dice() * W), y = Math.floor(dice() * (hz - 14)); if (Math.hypot(x - mx, y - my) > mr + 6 && (y > under + 1 || x < title.x - 3 || x > title.x + tw + 2)) sort[y * W + x] = 1; }
    for (let y = Math.max(0, my - mr - 1); y < hz; y++) for (let x = Math.max(0, mx - mr - 1); x < Math.min(W, mx + mr + 1); x++) { const d = Math.hypot(x + 0.5 - mx, y + 0.5 - my); if (d < mr) sort[y * W + x] = [[-0.42, -0.5, 0.2], [0.34, -0.62, 0.12], [0.02, -0.2, 0.1], [0.55, -0.16, 0.17]].some(([a, b, r]) => Math.hypot(x - mx - a * mr, y - my - b * mr) < r * mr) ? 4 : 3; }
    for (let x = 0; x < W; x++) { const h = Math.round(5 + 3 * Math.sin(x * 0.045 + 1) + 2 * Math.sin(x * 0.11)); for (let y = hz - Math.max(1, h); y < hz; y++) sort[y * W + x] = 2; }
    const above = (level) => skies[level] ??= (() => { const s = new Uint32Array(W * hz); for (let y = 0, i = 0; y < hz; y++) for (let x = 0; x < W; x++, i++) { const e = hz - y + wave(x * 0.07) * 2 + wave(x * 0.21 + 1), t = Math.max(0, (e < 13 ? 3 : e < 27 ? 2 : e < 45 ? 1 : 0) + level - 3), k = sort[i]; s[i] = k === 2 ? HILL : k === 1 && !t ? STAR : (k === 3 ? MOON : k === 4 ? PIT : SKY)[t]; } return s; })(); // the light of the fire climbs in flat steps
    const g = { W, H, hz, R, C, N, z0, under, title, wide, kind, first, life, fuse, age, grow, warm, base, pool, yOf, rowAt, colAt, off, tick: 0, dots: [], puffs: [], bolt: null, glare: 0, bang: 0, shake: 0, level: 0, wait: 0, heat: 0.3, back: true, match: null, sway: 0, calm: false };
    g.fresh = () => { kind.set(first); life.fill(0); fuse.fill(0); age.fill(0); grow.fill(1); warm.fill(0); done.fill(0); g.dots.length = g.puffs.length = 0; g.back = true; g.hot = g.level = g.wait = 0; };
    g.burn = (i) => { if ((kind[i] !== GRASS && kind[i] !== FLAT) || grow[i] < 0.4) return false; const d = i / N; kind[i] = FIRE; life[i] = 0.8 + rand() * 0.7 + d * 0.6; fuse[i] = 0.08 + rand() * 0.13; age[i] = 0; return true; };
    g.sweep = (x0, y0, far) => { for (let i = 0; i < N; i++) if (!done[i] && kind[i] !== WATER && kind[i] !== LIVE) { const x = (i % C) * CELL - off - x0, y = (base[Math.floor(i / C)] - y0) * 1.7; if (x * x + y * y < far * far) { done[i] = 1; kind[i] = FIRE; life[i] = 0.95 + rand() * 0.5; fuse[i] = age[i] = 0; } } }; // everything burns, whatever it was
    g.charge = () => { for (let i = 0; i < N; i++) if (kind[i] === WATER || kind[i] === LIVE) { kind[i] = LIVE; life[i] = 1.3; } };
    g.dot = (x, y, vx, vy, secs, pal, fall = 0, floor = 9999) => { if (g.dots.length < 190) g.dots.push({ x, y, vx, vy, secs, all: secs, pal, fall, floor }); };
    g.puff = (x, y, r, vx = (rand() - 0.5) * 0.5, vy = -0.7 - rand() * 0.7, pal = STEAM, all = 13 + rand() * 9) => { if (g.puffs.length < 40) g.puffs.push({ x, y, r, vx, vy, pal, t: 0, all }); };
    g.step = () => {
      g.tick++; if (!g.calm) g.sway++; let hot = 0; const near = (i, dc, dr, odds) => { const c = i % C + dc, r = Math.floor(i / C) + dr; if (c >= 0 && c < C && r >= 0 && r < R && rand() < odds) g.burn(r * C + c); };
      for (let i = 0; i < N; i++) {
        const k = kind[i]; if (k === FIRE) {
          hot++; age[i] += TICK; if (fuse[i] > 0 && (fuse[i] -= TICK) <= 0) { near(i, 0, -1, 0.95); near(i, -1, 0, 0.66); near(i, 1, 0, 0.66); near(i, -1, -1, 0.4); near(i, 1, -1, 0.4); near(i, 0, 1, 0.3); } // the wind blows away from you
          if (rand() < 0.035) { const r = Math.floor(i / C); g.dot((i % C + rand()) * CELL - off, base[r] - rand() * most * r / R, 0.15 + rand() * 0.5, -0.5 - rand() * (0.5 + r / R), 0.6 + rand() * 0.9, FLAME); }
          if ((life[i] -= TICK) <= 0) { kind[i] = ASH; life[i] = 1.2 + rand() * 1.8; grow[i] = -(2.6 + rand() * 1.6); }
        } else if (k === ASH) { if (life[i] > 0) life[i] -= TICK; if (g.back && (grow[i] += TICK) >= 0) { kind[i] = first[i]; grow[i] = 0.02; } } else if (k === LIVE) { if ((life[i] -= TICK) <= 0) kind[i] = WATER; } else if (k === GRASS && grow[i] < 1) grow[i] = Math.min(1, grow[i] + TICK * 1.6); // it grows back in a few seconds, so there is always something to burn
      }
      if (g.tick % 3 === 0 && (hot || g.lit)) { g.lit = hot > 0; warm.fill(0); for (let i = 0; i < N; i++) if (kind[i] === FIRE) { const c = i % C, r = Math.floor(i / C); for (let b = -2; b <= 2; b++) for (let a = -4; a <= 4; a++) { const u = c + a, v = r + b; if (u < 0 || u >= C || v < 0 || v >= R) continue; const j = v * C + u, w = Math.abs(a) + Math.abs(b) * 1.5 < 2.6 ? 2 : 1; if (warm[j] < w) warm[j] = w; } } }
      g.hot = hot; const part = hot / N, want = part > 0.42 ? 3 : part > 0.2 ? 2 : part > 0.07 ? 1 : 0, to = clamp((g.back ? 0.3 : 0) + part * (g.back ? 0.9 : 1.5)); if (want === g.level) g.wait = 0; else if (++g.wait > 2) { g.level += Math.sign(want - g.level); g.wait = 0; } g.heat += (to - g.heat) * (to > g.heat ? 0.12 : 0.045);
      for (const p of g.dots) { p.x += p.vx; p.y += p.vy; p.vy += p.fall; if (p.y > p.floor) { p.y = p.floor; p.vy *= -0.4; p.vx *= 0.6; } p.secs -= TICK; } g.dots = g.dots.filter((p) => p.secs > 0); if (g.bolt && --g.bolt.left <= 0) g.bolt = null; if (g.glare > 0) g.glare--; if (g.bang > 0) g.bang--;
      for (const p of g.puffs) { p.t++; p.x += p.vx; p.y += p.vy; if (p.pal !== STEAM) p.vx *= 0.8; p.r += 0.22; } g.puffs = g.puffs.filter((p) => p.t < p.all);
    };
    const set = (x, y, v) => { if (x >= 0 && x < W && y >= 0 && y < H) px[y * W + x] = v; };
    const stamp = (s, X, Y, pal, tall = s.h) => { for (let j = 0; j < tall; j++) { const y = Y - tall + j; if (y < 0 || y >= H) continue; for (let i = 0, q = j * s.w, o = y * W + X; i < s.w; i++, q++) { const v = s.b[q]; if (v && X + i >= 0 && X + i < W) px[o + i] = pal[v]; } } };
    g.part = (sheet, [sx, sy, w, h, dx, dy], X, Y, pal, floor = 9999, rag = 0, lean = 0, full = 1) => { const y0 = Y + dy, e = Math.min(h, Math.min(H, floor) - y0); for (let j = Math.max(0, -y0); j < e; j++) { const x0 = X + dx + Math.round(lean * Math.max(0, 1 - (dy + j) / full)), a = Math.max(0, -x0), b = Math.min(w, W - x0); for (let i = a, q = (sy + j) * sheet.w + sx + a, o = (y0 + j) * W + x0, low = floor - y0 - j; i < b; i++, q++) { const v = sheet.b[q]; if (v && (low > 7 || low > TATTER[(dx + i) >> rag & 15])) px[o + i] = pal[v]; } } };
    g.bent = (sheet, [sx, sy, w, h, dx, dy], X, Y, m, tall, pal, floor) => { // squashed or stretched, from his feet up. Whole pixels, some of them twice or not at all
      const broad = 1 + (1 - tall) * 0.55, foot = Y + m.h, cx = X + m.w / 2, x0 = Math.max(0, Math.floor(cx + (dx - m.w / 2) * broad)), x1 = Math.min(W, Math.ceil(cx + (dx + w - m.w / 2) * broad));
      for (let y = Math.max(0, Math.floor(foot - (m.h - dy) * tall)), e = Math.min(H, floor, foot); y < e; y++) { const j = Math.floor(m.h - (foot - y - 0.5) / tall) - dy; if (j >= 0 && j < h) for (let x = x0; x < x1; x++) { const i = Math.floor((x + 0.5 - cx) / broad + m.w / 2) - dx, v = i >= 0 && i < w ? sheet.b[(sy + j) * sheet.w + sx + i] : 0; if (v) px[y * W + x] = pal[v]; } }
    };
    g.spun = (sheet, [sx, sy, w, h], X, Y, turn, pal) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = sheet.b[(sy + j) * sheet.w + sx + i]; if (!v) continue; const a = i - (w >> 1), b = j - (h >> 1), [x, y] = turn === 0 ? [a, b] : turn === 1 ? [-b, a] : turn === 2 ? [-a, -b] : [b, -a]; set(X + x, Y + y, pal[v]); } };
    g.set = set; const FAR = size.map((s) => s < 2 ? 0 : s < 4 ? 1 : 2);
    function letters() { // cold stone, and the fire comes up in it as the field burns
      const line = 1.3 - 1.42 * g.heat, t = g.sway >> 2; for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const q = (from + j) * words.w + i, k = words.k[q]; if (!k) continue; const v = (j - 1) / tall - line - 0.16 * words.n[q] - SIN[i * 9 + t * 23 & 255] * 0.025, o = (title.y + j) * W + title.x + i;
        px[o] = v < 0 || k === 1 ? STONE[k] : k === 7 ? LAVA[4] : k > 7 ? LAVA[k === 8 ? 2 : 1] : k === 2 ? LAVA[v > 0.35 ? 2 : 1] : LAVA[v < 0.12 ? 2 : v < 0.42 ? 3 : 4]; }
    }
    const PUFF = [[2, 0, 1, 0], [1, 0, 0, 1], [0, -0.22, -0.3, 0.58]]; // all of them together are one cloud: dark underneath, then its body, then where the moon is on it
    function steam() { for (const [n, u, v, k] of PUFF) for (const p of g.puffs) { const end = p.t / p.all, r = Math.max(0, p.r * (end < 0.55 ? 1 : 1 - (end - 0.55) * 2.1) * (k || 1)), X = p.x + u * p.r, Y = p.y + v * (k < 1 && k ? p.r : 1); if (r > 0.6) for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) if (a * a + b * b < r * r) set(Math.round(X) + a, Math.round(Y) + b, p.pal[n]); } }
    const LONG = wide ? 34 : low ? 25 : 34, BROAD = wide ? 22 : 18, BACK = 30, bite = Math.round((H - 38) / 2); g.shut = bite + Math.round(LONG * 0.42);
    const row = (shift) => { const b = new Uint32Array(W * (BACK + LONG + 3)); for (let y = -BACK, i = 0; y < LONG + 3; y++) for (let x = 0; x < W; x++, i++) {
      const n = Math.floor((x + shift) / BROAD), u = ((x + shift - n * BROAD) + 0.5) / BROAD * 2 - 1, long = LONG * (0.84 + 0.16 * wave(n * 2.3 + shift)), edge = 3 - 7 * (1 - u * u), p = (y + 4) / (long + 4), wideAt = p < 1 ? 0.97 * (1 - p ** 1.7) : -1, a = Math.abs(u);
      b[i] = y < edge ? GUM[clamp((y > edge - 2 ? 3 : y > -12 ? 2 : y > -22 ? 1 : 0) - (a > 0.86 && y < edge - 2 ? 1 : 0), 0, 3)] : a < wideAt ? FANG[y < edge + 2 ? 3 : u > wideAt * 0.4 ? 2 : u > -wideAt * 0.35 ? 1 : 0] : a < wideAt + 2.6 / BROAD || (p < 1 + 1.6 / long && a < 2 / BROAD) ? INK : 0; } return b; };
    g.jaws = (k, bob = 0) => { // k: how far they are shut
      if (k <= 0) return; g.rows ??= [row(0), row(BROAD >> 1)]; const [a, b] = g.rows, gap = Math.round(LONG * 0.42), up = Math.round(lerp(-LONG - 4, bite - gap, k)) + bob, down = Math.round(lerp(H + LONG + 4, bite + gap, k)) - bob;
      if (k >= 1) px.fill(INK, Math.max(0, up) * W, Math.max(0, down) * W); for (let y = 0; y < H; y++) { const i = y - up + BACK, j = down - 1 - y + BACK; if (i < 0) px.fill(GUM[0], y * W, (y + 1) * W); else if (i < BACK + LONG + 3) for (let x = 0; x < W; x++) { const v = a[i * W + x]; if (v) px[y * W + x] = v; } if (j < 0) px.fill(GUM[0], y * W, (y + 1) * W); else if (j < BACK + LONG + 3) for (let x = 0; x < W; x++) { const v = b[j * W + x]; if (v) px[y * W + x] = v; } }
    };
    g.draw = (row, king) => { // king draws himself once everything behind him is there
      const { tick } = g, t = tick * TICK, gust = g.sway * TICK * 1.5; px.set(above(g.level)); if (g.glare || g.bang) { const c = g.bang ? FLAME[2] : g.glare > 2 ? LIT[1] : LIT[0]; for (let i = 0; i < W * hz; i++) if (!sort[i]) px[i] = c; } if (words) letters();
      for (let i = 0, o = hz * W; i < map.length; i++, o++) {
        const c = map[i], k = kind[c], n = grain[i];
        if (k === WATER || k === LIVE) { const x = i % W, y = i / W | 0, w = wave(y * 0.9 + wave(x * 0.08 + t * 0.7) * 1.5 + t * 1.3) + wave(x * 0.12 - t * 1.6 + y * 0.31) * 0.8, live = k === LIVE; px[o] = rim[i] ? live ? LIT[3] : rim[i] === 1 ? WET[3] : WET[0] : live ? LIT[(n + tick * 71 & 255) < 30 ? 3 : w > 0.7 ? 2 : w > -0.3 ? 1 : 0] : WET[w > 1.35 ? 3 : w > 0.75 ? 2 : w > -0.9 ? 1 : 0]; }
        else if (k === FIRE) px[o] = COAL[(n + (tick >> 1) * 29 & 255) >> 6]; else if (k === ASH) px[o] = life[c] > 0 && (n + (tick >> 2) * 53 & 255) < life[c] * 26 ? COAL[2 + (n & 1)] : CINDER[n >> 6];
        else px[o] = SOIL[warm[c]][k === BARE ? 1 : 0][n >> 6];
      }
      for (let r = 0; r < R; r++) {
        const s = SIZE[size[r]], y = base[r];
        for (let c = 0, i = r * C; c < C; c++, i++) {
          const k = kind[i], x = c * CELL - off, v = vary[i]; if (k === GRASS) { const w = wave(gust - c * 0.3 + r * 0.45), b = s.tufts[v][w > 0.6 ? 2 : w < -0.75 ? 0 : 1], full = grow[i]; if (full > 0) stamp(b, x - 3 + (v & 1), y + (v % 3), BLADE[FAR[r]][warm[i]], Math.max(1, Math.round(b.h * full))); }
          else if (k === FLAT) { const p = BLADE[FAR[r]][warm[i]]; for (let n = 0; n < 3; n++) { const a = (v * 3 + n * 4) % 6 - 1, l = 2 + (v + n) % 4; for (let j = 0; j < l; j++) set(x + a + j, y - n * 2 + (j > 1 ? 0 : 1), p[j === l - 1 ? 3 : n === 1 ? 2 : 1]); } }
          else if (k === ASH && first[i] === GRASS) { for (let j = 0; j < s.stub; j++) { set(x + v, y - j, STUB[0]); if (j < s.stub - 1) set(x + (v + 3) % 5, y - j + 1, STUB[v === 2 && j === s.stub - 2 ? 1 : 0]); } }
        }
        for (let c = 0, i = r * C; c < C; c++, i++) if (kind[i] === FIRE) { const f = s.fire[(Math.floor(tick / 3) + vary[i] + c * 5) % 6], up = Math.min(1, 0.35 + age[i] * 5) * (life[i] < 0.4 ? 0.35 + life[i] * 1.6 : 1) * (vary[i] & 1 ? 1 : 0.82); stamp(f, c * CELL - off + 2 - (f.w >> 1) + (vary[i] % 3) - 1, y + 2 + ((c * 5 + vary[i]) % 5 - 2) * (r > R * 0.6 ? 2 : 1) * 0.5 | 0, FLAME, Math.max(2, Math.round(f.h * up))); }
        if (r === row) king();
      }
      for (const p of g.dots) { const n = p.pal === FLAME ? p.secs > p.all * 0.6 ? 4 : p.secs > p.all * 0.3 ? 3 : 2 : 1 + (p.x * 7 & 1), x = Math.round(p.x), y = Math.round(p.y); set(x, y, p.pal[n]); if (p.fall) { set(x + 1, y, p.pal[n]); set(x, y + 1, p.pal[1]); } }
      if (g.bolt && g.bolt.left % 4 !== 1) for (const [x, y, w] of g.bolt.at) for (let i = -w - 1; i <= w + 1; i++) set(x + i, y, BOLT[Math.abs(i) <= w ? 1 : 0]);
      if (g.puffs.length) steam();
      if (g.match?.t > 8) { const x = Math.round(g.match.x), y = Math.round(g.match.y), f = SIZE[4].fire[(tick >> 1) % 6]; if (g.match.t > 25) stamp(f, x - (f.w >> 1), y + 5, FLAME); STICK.forEach((l, j) => [...l].forEach((c, i) => { if (WOOD[c]) for (let q = 0; q < 4; q++) set(x + (i - 3) * 2 + (q & 1), y + (j - 16) * 2 + (q >> 1), STICKS[c]); })); } // twice the size, or nobody sees it
    };
    g.show = (bite) => { const s = g.shake > 0 ? Math.ceil(g.shake / 4) : 0; if (g.shake > 0) g.shake--; const a = Math.min(3, s), way = g.tick & 1 ? a : -a; cx.putImageData(img, 0, 0); if (a) cx.putImageData(img, bite ? 0 : way, bite ? way : (g.tick & 2 ? a : -a) >> (a > 1 ? 0 : 1)); }; // a bite shakes up and down only: sideways the teeth would not go on at the edge of the screen
    g.fresh(); return g;
  }
  const STICKS = Object.fromEntries(Object.entries(WOOD).map(([k, v]) => [k, ink(v)]));
  const FAR = [[0, 0.34, 0.5, 0.72], [0, 0.2, 0.42, 0.68]], HINT = ['Drag to set fire', 'Tap the water'];
  const DUCK = 3, LAND = 7, STAND = 27; // a leap, in beats of a thirtieth: he ducks, he is in the air, he lands a size bigger, and then he stands there for nearly a second
  const POOL = 30, UNDER = 60, WON = 100; // the end of him: he is in the pool, he is under, and the word has stood long enough
  const LUNGE = 4, SNAP = 24, GULP = 36, EATEN = 42, LOST = 100; // the end of you
  const REST = 130; // and then nothing moves but the water, so that the words can be read
  let el, api, pic, canvas, press, title, hint, down, eaten, told, list, g = null, K, phase = 'walk', beat = 0, round = 0, acc = 0, live = false, touched = false, struck = false, still = false, seen = false, clean = false, fly = [], stops = [], lastBolt = -99, lastFire = -99, lastTouch = -999, glow = 0, meals = 0; // meals: how often he has eaten you since you last touched anything. clean: nothing has happened yet, so there is nothing to put back
  const begin = (how = 'walk') => { K = { z: g.z0, x: 0, y: 0, s: 0, horns: { l: true, c: true, r: true }, safe: 0, push: 0, open: 0, flash: 0, how: 'hit', stop: 0, sunk: how === 'rise' ? 1 : 0, hop: 0, foot: 0, bob: 0, wink: 70, on: true, wet: false, leap: 0, tall: 1 }; phase = how; beat = 0; fly = []; place(); };
  const cellAt = (x, y) => g.rowAt(y) * g.C + g.colAt(x), cell = () => cellAt(K.x, g.yOf(K.z) - 1), left = () => K.horns.l + K.horns.c + K.horns.r;
  const sizeAt = (z) => { const y = Math.round(g.yOf(Math.min(1, z))), far = FAR[g.wide ? 1 : 0]; let s = 0; for (let i = 1; i < 4; i++) if (z >= far[i] && KING[i].h + 3 <= y) s = i; return s; }; // the biggest drawing that fits into the picture
  function place() { // where he stands. How big he is changes in a leap, or when he is thrown back, and never on its own
    const { W, pool, z0, wide } = g, z = Math.min(1, K.z); K.y = Math.round(g.yOf(z)); K.x = Math.round(lerp(W * (wide ? 0.72 : 0.64), pool.x, clamp((z - z0) / 0.3)) + Math.sin(K.foot * Math.PI) * lerp(1, 3, z)); const k = g.kind[cell()]; K.wet = k === WATER || k === LIVE;
  }
  const say = (n) => { const text = HINT[n] ?? ''; if (hint.textContent !== text) hint.textContent = text; hint.hidden = !text; }, tell = (text) => { if (told.textContent !== text && (touched || !text || !told.textContent)) told.textContent = text; }; // to whoever only listens: everything you do, and of what goes on by itself the first thing only
  const splash = (n, wide, up, pal) => { for (let i = 0; i < n; i++) g.dot(K.x + (rand() - 0.5) * wide, K.y, (rand() - 0.5) * (1 + up), -0.5 - rand() * up, 0.3 + rand() * 0.2 * (1 + up), pal, 0.09 + up * 0.035, K.y + 6); };
  function hit(how, side) {
    const horn = (side < 0 ? ['l', 'r', 'c'] : ['r', 'l', 'c']).find((h) => K.horns[h]); if (!horn) return; const m = KING[K.s], [, , w, h, dx, dy] = m[horn], x = K.x - (m.w >> 1) + dx + (w >> 1), y = K.y - m.h + dy + (h >> 1);
    K.horns[horn] = false; K.how = how; K.stop = 2; K.flash = 6; K.safe = 48; K.push = 0.15; K.open = 24; K.leap = K.hop = 0; K.tall = 1; g.shake = 9; if (phase === 'charge') phase = 'walk'; if (how === 'shock') struck = true; api.sfx('thud'); api.sfx('roar'); tell(['', 'One horn left.', 'Two horns left.'][left()]);
    fly.push({ part: m[horn], x, y, vx: (horn === 'l' ? -1 : horn === 'r' ? 1 : rand() < 0.5 ? -0.6 : 0.6) * (1.6 + rand()), vy: -3.4, t: 0, floor: K.y + 5 });
    for (let i = 0; i < 16; i++) g.dot(x + (rand() - 0.5) * w * 0.6, y + h * 0.3, (rand() - 0.5) * 4, -1 - rand() * 2.4, 0.5 + rand() * 0.7, CHIPS, 0.2, K.y + 4);
    if (!left()) { phase = 'fall'; beat = 0; K.stop = 7; K.push = 0; g.shake = 26; g.bang = 3; g.match = null; say(-1); }
  }
  function bolt(x, y) { // out of the sky, into the pool, and the whole pool is live
    if (g.tick - lastBolt < 27) return; lastBolt = g.tick; g.charge(); g.glare = 4; api.sfx('zap'); const at = [], from = x + (rand() - 0.5) * 40; let jag = 0, to = (rand() - 0.5) * 18, n = 0;
    for (let v = 0; v <= y; v++) { if (n-- <= 0) { n = 5 + Math.floor(rand() * 8); to = (rand() - 0.5) * 22 * (1 - v / y); } jag += Math.sign(to - jag) * Math.min(2, Math.abs(to - jag)); at.push([Math.round(lerp(from, x, v / y) + jag * Math.min(1, (y - v) / 8)), v, 1]); } g.bolt = { at, left: 7 };
    for (let i = 0; i < 12; i++) g.dot(x, y, (rand() - 0.5) * 3.4, -1 - rand() * 2, 0.35 + rand() * 0.4, LIGHTS, 0.18);
  }
  function spark(x, y) { // fire, where the ground is touched
    const r = g.rowAt(y), c = g.colAt(x), i = r * g.C + c; let lit = 0; for (let a = -1; a <= 1; a++) if (c + a >= 0 && c + a < g.C) lit += g.burn(i + a); if (r > 0) lit += g.burn(i - g.C);
    if (lit) { if (g.tick - lastFire > 16) { lastFire = g.tick; api.sfx('fire'); } } else for (let n = 0; n < 2; n++) g.dot(x, y, (rand() - 0.5) * 1.6, -0.6 - rand(), 0.25 + rand() * 0.3, FLAME);
  }
  function act(x, y) { // touch him, and it lands in front of his feet
    if (!K) return; clean = false; lastTouch = g.tick; if (phase === 'fall' || phase === 'face') { if (phase === 'fall' && beat > UNDER + 20) beat = Math.max(beat, WON - 5); if (phase === 'face' && beat > EATEN + 42) beat = Math.max(beat, LOST - 4); return; } // the word has stood for a second: enough of it
    touched = true; meals = 0; g.match = null; if (phase === 'rest') phase = 'walk'; if (hint.textContent === HINT[0]) say(-1); const m = KING[K.s]; if (K.on && Math.abs(x - K.x) < m.w * 0.3 && y < K.y + 2 && y > K.y - m.h * 0.86) y = K.y + (K.wet ? 0 : g.H / g.R * 0.45);
    y = clamp(y, g.hz + 2, g.H - 1); const k = g.kind[cellAt(x, y)]; if (k === WATER || k === LIVE) bolt(Math.round(x), Math.round(y)); else spark(x, y);
  }
  const show = () => { if (!touched) g.match = { t: 0, x: -99, y: 0, from: K.x, at: g.yOf(g.z0 + 0.11) }; };
  function strike() { // nobody has touched anything yet: a match shows how it is done
    const m = g.match, k = (++m.t - 26) / 26; m.x = m.from + lerp(-44, 26, soft(clamp(k))); m.y = m.at + (k < 0 ? Math.round(k * 26) : k > 1 ? -(k - 1) * 90 : Math.sin(k * 5) * 1.5); if (k > 1.7) g.match = null; else if (k >= 0 && k <= 1) spark(m.x, m.y);
  }
  function step() { clean = false;
    if (K.stop > 0) return void K.stop--; beat++; g.calm = phase === 'rest'; g.step(); if (g.calm) return void rest(beat);
    if (K.flash > 0) K.flash--; if (K.safe > 0 && (touched || K.safe !== 27 || g.hot < 6)) K.safe--; /* one match, one horn: he waits until it has burnt out */ if (K.open > 0) K.open--; if (K.bob > 0) K.bob--; if (--K.wink < -3) K.wink = 60 + rand() * 90;
    for (const f of fly) { f.t++; f.x += f.vx; f.y += f.vy; f.vy += 0.24; if (f.y > f.floor) { f.y = f.floor; if (f.vy > 1) f.vy *= -0.4; else f.vy = 0; f.vx *= 0.5; } } fly = fly.filter((f) => f.t < 64);
    if (phase === 'walk') walk(); else if (phase === 'charge') charge(beat); else if (phase === 'fall') fall(beat); else if (phase === 'face') eat(beat);
    else if (phase === 'grow') { if (beat > 42) begin('rise'); } else if (phase === 'rise') { K.sunk = clamp(1 - Math.floor(beat / 3) / 8); if (beat > 26) settle(); }
  }
  function charging() { phase = 'charge'; beat = 0; stops = []; for (let s = 1, z = g.z0; z < 0.97; z += 0.01) if (sizeAt(z) >= s) { stops.push(z + 0.02); s = sizeAt(z) + 1; } } // one leap for every size there is
  const settle = () => { phase = 'rest'; beat = 0; say(touched && meals < 2 ? -1 : 0); };
  function rest(b) { if (meals < 2 && b > (g.tick - lastTouch < 180 ? 24 : REST)) { phase = 'walk'; beat = 0; show(); } } // whoever is playing doesn't want to wait. Whoever has only watched has seen it twice: from then on he stands there until somebody touches something
  function charge(b) { // the first thing anybody sees: he roars, he comes in a few leaps, and he eats the screen. Then it is their turn
    if (b === 3) { K.open = 14; g.shake = 5; api.sfx('roar'); } if (K.leap) leap(); else if (b > 9) { if (touched) phase = 'walk'; else if (stops.length) jump(stops.shift(), 8); else reach(); } if (touched) burnt();
  }
  const reach = () => { phase = 'face'; beat = 0; K.leap = K.hop = 0; say(-1); api.sfx('roar'); tell('He has reached you.'); };
  const jump = (to, stand = STAND) => { K.leap = 1; K.from = K.z; K.to = Math.min(0.98, to); K.stand = stand; };
  function leap() { // down, up, and there he is, a size bigger
    const n = K.leap++, i = n - DUCK; if (n <= DUCK) { K.tall = [0.95, 0.86, 0.84][n - 1]; return; }
    if (n < LAND) { K.z = lerp(K.from, K.to, i / (LAND - DUCK)); if (i === 2) K.s = Math.max(K.s, sizeAt(K.to)); place(); K.hop = Math.round(KING[K.s].h * [0.12, 0.15, 0.06][i - 1]); K.tall = [1.09, 1.05, 1][i - 1]; return; }
    if (n === LAND) { K.z = K.to; place(); K.hop = 0; K.tall = 0.88; thud(); return; } K.tall = n === LAND + 1 ? 0.93 : 1; if (n === LAND + 3 && phase === 'walk') { K.open = 14; api.sfx('roar'); } if (n >= LAND + K.stand) K.leap = 0;
  }
  function thud() { // all of him comes down at once
    const w = KING[K.s].w; g.shake = 4 + K.s * 2; api.sfx('thud'); trample(); if (K.wet) splash(18 + K.s * 8, w * 0.9, 2 + K.s * 0.6, DROPS); else { splash(14 + K.s * 6, w, 1.6 + K.s * 0.5, CHAFF); for (let i = 0; i < 8 + K.s * 4; i++) { const side = i & 1 ? 1 : -1, far = rand(); g.puff(K.x + side * w * (0.2 + far * 0.3), K.y + 1 - rand() * 3, 1.5 + (1 - far) * (1.5 + K.s * 1.4), side * (1 + far * (2 + K.s * 1.6)), -0.15 - rand() * 0.45, EARTH, 9 + rand() * 9); } }
  }
  function trample() { const { C, kind } = g, i0 = cell(), r0 = Math.floor(i0 / C), c0 = i0 % C, n = Math.round(KING[K.s].w * 0.275 / CELL); for (let c = Math.max(0, c0 - n); c <= Math.min(C - 1, c0 + n); c++) if (kind[r0 * C + c] === GRASS) kind[r0 * C + c] = FLAT; }
  function burnt() { // is there fire or lightning where he stands?
    if (K.safe || K.hop) return; const { C, R, kind } = g, i0 = cell(), r0 = Math.floor(i0 / C), c0 = i0 % C, far = Math.max(1, Math.round(KING[K.s].w * 0.3 / CELL));
    for (let r = Math.max(0, r0 - 1); r <= Math.min(R - 1, r0 + 1); r++) for (let n = 0; n <= far; n++) for (const c of n ? [c0 - n, c0 + n] : [c0]) if (c >= 0 && c < C && (kind[r * C + c] === FIRE || (kind[r * C + c] === LIVE && r === r0))) return void hit(kind[r * C + c] === LIVE ? 'shock' : 'hit', c - c0 || (rand() - 0.5));
  }
  function walk() {
    const { kind, pool } = g, pace = (K.s > 2 ? 0.1 : 0.05) * Math.min(1.6, 1.12 ** round) * (1 + 0.13 * (3 - left())) * (K.wet ? 0.66 : kind[cell()] === BARE || kind[cell()] === ASH ? 1.4 : 1), was = Math.floor(K.foot); if (g.match) strike();
    if (K.push > 0) { K.push = Math.max(0, K.push - 0.02); K.z = Math.max(0.1, K.z - 0.02); K.s = Math.min(K.s, sizeAt(K.z - K.push)); K.hop = Math.round(Math.sin(K.push / 0.15 * Math.PI) * KING[K.s].h * 0.13); if (K.push < 1e-6) { K.push = K.hop = 0; place(); thud(); } } // thrown back, through the air. He shrinks while he is white
    else if (K.leap) leap(); else if (K.safe < 26) { K.foot += TICK * 1.9 * (K.wet ? 0.75 : 1); K.z += pace * TICK * (1 + 0.85 * Math.cos(K.foot * 2 * Math.PI)); if (sizeAt(K.z + 0.06) > K.s) jump(K.z + 0.08); }
    place(); if (Math.floor(K.foot) !== was) { K.bob = 4; if (K.s > 1 && !g.shake) g.shake = 2; splash(5, KING[K.s].w * 0.7, 0.7, K.wet ? DROPS : DUST); } if (!K.hop) trample(); burnt(); if (phase !== 'walk') return;
    if (!struck && K.z > pool.d - pool.rd - 0.14 && K.z < pool.d + pool.rd * 0.6 && !g.match) say(1); else if (hint.textContent === HINT[1]) say(touched ? -1 : 0); // from the moment he comes near it until he climbs out
    if (K.z >= 1) reach();
  }
  const spell = (band, b, from, every, end) => { const all = band.children.length, n = b < from || b >= end ? 0 : Math.min(all, 1 + Math.floor((b - from) / every)); if (n && Number(band.dataset.n) !== n) { g.shake = n < all ? 8 : 16; api.sfx(n < all ? 'thud' : 'gavel'); } band.dataset.n = n; band.style.marginTop = g.shake > 6 ? 'calc(2 * var(--dot))' : ''; };
  function fall(b) { // the fire runs out from him over everything there is, he stumbles into the pool, and with every step he sinks a letter comes down
    const { pool, W } = g; if (b === 1) { K.was = [K.z, K.x, K.y]; K.foot = 0; g.back = false; api.sfx('fire'); tell('The king is down.'); }
    if (b < 48) g.sweep(K.was[1], K.was[2], b * Math.max(8, W / 32));
    if (b > 8 && b <= POOL) { const u = (b - 8) / (POOL - 8) * 3, n = Math.min(2, Math.floor(u)), k = u >= 3 ? 1 : (n + soft(u - n)) / 3; K.z = lerp(K.was[0], pool.d, k); place(); K.x = Math.round(lerp(K.was[1], pool.x, k)); K.hop = u >= 3 ? 0 : Math.round(Math.sin((u - n) * Math.PI) * (3 + K.s * 2)); if (K.hop > 2) K.s = sizeAt(K.z); if (Math.floor(u) !== Math.floor((b - 9) / (POOL - 8) * 3)) { g.shake = 7; api.sfx('thud'); splash(8, KING[K.s].w * 0.8, 1.6, K.wet ? DROPS : DUST); } }
    const w = KING[K.s].w, fog = (n, r) => { for (let i = 0; i < n; i++) g.puff(K.x + (rand() - 0.5) * w * 0.85, K.y - rand() * 5, r + rand() * 4); };
    if (b === POOL) { g.shake = 14; splash(34, w * 0.9, 3.4, DROPS); fog(8, 4); }
    if (b > POOL && b < UNDER) { K.sunk = Math.floor((b - POOL) / 3) / 10; if (b % 3 === 0) { if (g.shake < 3) g.shake = 3; fog(b < UNDER - 9 ? 3 : 1, 3); splash(3, w * 0.8, 1.2, DROPS); } if (b % 12 === 0) api.sfx('fire'); }
    spell(down, b, UNDER - 15, 5, WON - 4); if (b === UNDER) { K.on = false; K.stop = 9; splash(6, w * 0.4, 1.6, DROPS); } if (b >= WON) again(round + 1); // the last letter, and for a moment everything stops
  }
  function eat(b) { // he has reached the glass, and he is hungry
    if (b < LUNGE) K.tall = [0.95, 0.86, 0.82][b - 1]; if (b === LUNGE) { K.on = false; K.tall = 1; } if (b === LUNGE + 2) { g.shake = 13; api.sfx('thud'); } if (b === SNAP) { g.shake = 20; api.sfx('thud'); } if (b === GULP) api.sfx('gulp');
    spell(eaten, b, EATEN, 3, LOST - 3); if (b === LOST) { meals++; round = 0; g.fresh(); begin('face'); beat = LOST; } if (b > LOST + 5) settle();
  }
  function again(n) { // what burnt grows back, from the far side towards you, and then he comes again
    round = n; phase = 'grow'; beat = 0; K.on = false; g.back = true; const { C, kind, first, grow, life } = g; for (let i = 0; i < g.N; i++) if (kind[i] !== first[i] && kind[i] !== LIVE) { kind[i] = first[i] === GRASS ? ASH : first[i]; life[i] = 0; grow[i] = -(0.1 + Math.floor(i / C) * 0.045 + rand() * 0.3); }
  }
  const EYE = [[0, 1, 0], [1, 1, 1], [2, 2, 1], [3, 4, 2], [7, 10, 7]]; // how big, and how far they can look
  function gaze(X, Y) { const p = api.point, r = canvas.getBoundingClientRect(), u = r.width / g.W; if (p.h < 0.06 || still) return [0, 0.35]; return [clamp((p.x * api.width - r.left - X * u) / (r.width * 0.36), -1, 1), clamp((p.y * api.height - r.top - Y * u) / (r.height * 0.36), -1, 1)]; }
  function eyes(n, X, Y, floor, tall = 1) { const [half, lx, ly] = EYE[n], m = KING[n], [gx, gy] = gaze(X + m.w / 2, Y + m.eyes[0][1]), ey = m.h - Math.round((m.h - m.eyes[0][1]) * tall); for (const [ex] of m.eyes) for (let b = -half; b <= half; b++) for (let a = Math.abs(b) - half; a <= half - Math.abs(b); a++) { const y = Y + ey + Math.round(gy * ly) + b, d = Math.abs(a) + Math.abs(b); if (y < floor) g.set(X + ex + Math.round(gx * lx) + a, y, (left() < 2 ? RAGE : EYES)[d <= half * 0.35 ? 2 : d <= half * 0.75 ? 1 : 0]); } }
  function ring(k, wide) { const rx = wide * (0.36 + 0.3 * k), ry = Math.max(2, rx * 0.16), y0 = g.yOf(K.z); for (let a = 0; a < 6.28; a += 1 / rx) { const x = Math.round(K.x + Math.cos(a) * rx), y = Math.round(y0 + Math.sin(a) * ry); if (y >= y0 - (K.on ? 1 : 99) && y < g.H && (a * 7 | 0) % 3 && x >= 0 && x < g.W && g.kind[cellAt(x, y)] === WATER) g.set(x, y, k < 0.5 ? DROPS[1] : DROPS[2]); } }
  function king() {
    if (!K.on || !sheet) return; const m = KING[K.s], X = K.x - (m.w >> 1), Y = K.y - m.h + Math.round(m.h * (K.sunk + (K.wet && !K.hop ? 0.07 : 0))) + (K.bob > 2 ? 1 : 0) - K.hop, floor = K.y - K.hop, pal = WORN[K.flash || g.bang ? K.how : g.level > 1 || g.warm[cell()] ? 'lit' : g.sway % 26 < 9 ? 'glow' : 'plain'];
    const lean = phase === 'walk' && !K.leap ? K.push > 0 ? (K.x > g.W * 0.55 ? 2 : -2) : Math.sin(K.foot * Math.PI) * [0.8, 1.4, 2.2, 3][K.s] : K.hop ? (beat & 8 ? 3 : -3) : 0, part = (name, rag) => K.tall === 1 ? g.part(sheet, m[name], X, Y, pal, floor, rag, lean, m.h * 0.8) : g.bent(sheet, m[name], X, Y, m, K.tall, pal, floor);
    part('body', K.s > 1 ? 1 : 0); for (const h of ['l', 'r', 'c']) if (K.horns[h]) part(h); if (K.open > 0 || (phase === 'fall' && K.sunk < 0.4)) part('open');
    if (K.sunk < 0.45 && (K.wink > 0 || K.open)) eyes(K.s, X + Math.round(lean * (1 - m.eyes[0][1] / (m.h * 0.8))), Y, floor, K.tall); if (K.wet && !K.hop && K.sunk < 1) for (let n = 0; n < 2; n++) ring((g.tick / 22 + n / 2) % 1, m.w);
  }
  function face() {
    const { W, H } = g, m = KING[4], up = [0.34, 0.08][beat - LUNGE] ?? (beat >= SNAP - 4 ? 0.03 : 0), X = (W >> 1) - 159, Y = Math.round(H * 0.44) - m.eyes[0][1] + Math.round(H * up); // two pictures, and there he is. Then he draws back a little
    g.part(sheet, m.body, X, Y, WORN.plain); for (const h of ['l', 'r', 'c']) if (K.horns[h]) g.part(sheet, m[h], X, Y, WORN.plain); eyes(4, X, Y, H);
  }
  const shut = (b) => b < SNAP - 4 ? 0 : b < SNAP - 1 ? 0.16 : b < SNAP ? 0.6 : b < LOST + 1 ? 1 : b < LOST + 3 ? 0.72 : b < LOST + 5 ? 0.3 : 0; // the tips of the teeth, and then all of them
  function draw() {
    g.draw(K.on ? Math.floor(cell() / g.C) : -1, king); if (words) pic.classList.add('own'); if (sheet) { for (const f of fly) if (f.t < 46 || f.t & 2) g.spun(sheet, f.part, Math.round(f.x), Math.round(f.y), f.vy === 0 ? 1 : (f.t >> 2) % 4, WORN.plain); if (phase === 'face') { if (beat >= LUNGE && beat < LOST) face(); g.jaws(shut(beat), beat >= GULP && beat < GULP + 4 ? 2 : 0); } }
    if (g.level !== glow) { glow = g.level; el.style.setProperty('--strip', ['', '', '#ffb01e', '#ff9a2a'][glow]); } // a field on fire lights the words under it too
    if (phase === 'fall' && beat >= UNDER) ring((beat - UNDER) / 40, KING[K.s].w); g.show(phase === 'face' && beat >= SNAP - 4);
  }
  let making = null, size = '';
  function fit() {
    const U = api.dot, W = Math.ceil(pic.clientWidth / U - 0.02), H = Math.ceil(pic.clientHeight / U - 0.02), now = `${W} ${H}`; if (W < 60 || H < 60 || now === size) return; size = now; making = field(canvas, W, H, Math.round((title.getBoundingClientRect().left - pic.getBoundingClientRect().left) / U)); canvas.style.width = `calc(${W} * var(--dot))`; canvas.style.height = `calc(${H} * var(--dot))`; build(seen);
  }
  function build(all) { // a few thousandths of a second at a time, unless somebody is waiting for it
    if (!making) return; const t = performance.now(); let r; do r = making.next(); while (!r.done && (all || performance.now() - t < 4)); if (!r.done) return void setTimeout(build, 30);
    making = null; g = r.value; clean = false; const more = g.H - pic.clientHeight / api.dot; pic.style.setProperty('--sky', g.hz - more); down.style.top = `calc(${Math.min(g.H - 40, Math.round(g.yOf(g.pool.d + g.pool.rd)) - 2)} * var(--dot))`; eaten.style.top = `calc(${Math.min(g.H - 40, g.shut + 7)} * var(--dot))`; dress(); reset(); if (seen || sheet) draw();
  }
  function dress() { // whoever has a mouse holds a match
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return; const U = clamp(Math.round(api.dot), 2, 6), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 12 * U; c.height = 20 * U; STICK.forEach((l, j) => [...l].forEach((k, i) => { if (WOOD[k]) { x.fillStyle = `#${WOOD[k]}`; x.fillRect(i * U, j * U, U, U); } })); pic.style.setProperty('--match', `url(${c.toDataURL()}) ${3 * U} ${16 * U}, crosshair`);
  }
  function reset() { if (!g || clean) return; clean = true; round = meals = 0; acc = 0; lastBolt = lastFire = -99; lastTouch = -999; g.tick = g.sway = 0; g.bolt = g.match = null; g.glare = g.bang = g.shake = 0; g.heat = 0.3; g.fresh(); down.dataset.n = eaten.dataset.n = 0; tell(''); begin(); if (still) pose(); }
  function pose() { // the one picture for whoever wants no motion: him, you, and a line of fire in between
    K.z = api.print ? 0.78 : 0.74; K.foot = 0.3; place(); K.s = 0; for (let i = 1; i < (api.print ? 2 : 4); i++) if (KING[i].h + (g.wide ? 3 : g.under + 2) <= K.y) K.s = i; const { C, R } = g;
    for (let c = 0; c < C; c++) g.burn(Math.min(R - 1, Math.round(R * 0.92 + Math.sin(c * 0.4))) * C + c); for (let i = 0; i < 13; i++) g.step(); K.safe = 1; g.heat = 0.55; g.level = 1;
  }
  const spot = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * g.W, (e.clientY - r.top) / r.height * g.H]; };
  function hands() { // a finger that starts on the grass draws fire, whichever way it goes. Only quick and straight up or down it means what it means everywhere else: the next channel. On the sky the page has it (style.css)
    const held = new Map(), drop = (id) => { clearTimeout(held.get(id)?.wait); held.delete(id); };
    const draw = (h, [x, y]) => { const [a, b] = h.at, n = Math.ceil(Math.hypot(x - a, y - b) / 4); for (let i = 1; i <= n; i++) act(lerp(a, x, i / n), lerp(b, y, i / n)); h.at = [x, y]; }, light = (h) => { if (h.on) return; h.on = true; clearTimeout(h.wait); act(...(h.at = h.path[0])); for (const p of h.path) draw(h, p); };
    const steep = (dx, dy) => Math.abs(dy) > 1.5 * Math.abs(dx); // a thumb leans
    pic.addEventListener('pointerdown', (e) => { if (!live || !g || e.button) return; const h = { x: e.clientX, y: e.clientY, t: e.timeStamp, path: [spot(e)], on: false, finger: e.pointerType !== 'mouse' }; held.set(e.pointerId, h); if (h.finger) h.wait = setTimeout(light, 150, h); else { try { e.target.setPointerCapture(e.pointerId); } catch { /* it has gone */ } light(h); } });
    pic.addEventListener('pointermove', (e) => { const h = held.get(e.pointerId); if (!h) return; const at = spot(e), dx = e.clientX - h.x, dy = e.clientY - h.y; if (h.on) return draw(h, at); h.path.push(at);
      if (Math.abs(dx) > 8 && !steep(dx, dy)) light(h); else if (Math.abs(dy) > 70 && steep(dx, dy) && e.timeStamp - h.t < 140) { drop(e.pointerId); api.flip(dy < 0 ? 1 : -1); } });
    pic.addEventListener('pointerup', (e) => { const h = held.get(e.pointerId); if (!h) return; drop(e.pointerId); const dx = e.clientX - h.x, dy = e.clientY - h.y; if (h.finger && e.timeStamp - h.t < 380 && Math.abs(dy) > 45 && steep(dx, dy)) return api.flip(dy < 0 ? 1 : -1); light(h); }); pic.addEventListener('pointercancel', (e) => drop(e.pointerId));
    press.addEventListener('click', (e) => { if (live && g && !e.detail) act(K.x, K.y - 1); }); // Space and Enter: the ground in front of him
    pic.addEventListener('dragstart', (e) => e.preventDefault()); return () => [...held.keys()].forEach(drop);
  }
  const read = (src, fn) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); fn(new Uint32Array(x.getImageData(0, 0, w, h).data.buffer), w, h); if (g && !making) draw(); }; im.src = src; };
  let letGo = () => {};
  return {
    early: true, // a whole field takes a while, so it is started long before anybody can be here
    mount(e, a) {
      el = e; api = a; const $ = (s) => a.$(s, el); pic = $('.pic'); press = $('.field'); canvas = $('canvas'); title = $('h2'); hint = $('.hint'); down = $('.band'); eaten = $('.eaten'); told = $('.sr'); list = $('.sheet') ?? {}; still = a.calm(); fit(); letGo = hands(); new ResizeObserver(() => fit()).observe(pic);
      read(WORDS, (d, w, h) => { const k = new Uint8Array(w * h), n = new Float32Array(w * h); for (let i = 0; i < k.length; i++) if (d[i] >>> 24) { k[i] = Math.round((d[i] & 255) / 25); n[i] = Math.round((d[i] >> 8 & 255) / 30) / 3.5 - 1; } words = { w, h, k, n }; });
      read(SHEET, (d, w, h) => { const b = new Uint8Array(w * h), known = new Map(), rgb = BONES.map((v) => [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16))); // as numbers of colours
        const look = (k) => { let n = 0, best = 1e9; if (k >>> 24 >= 128) rgb.forEach(([r, g, l], j) => { const far = (r - (k & 255)) ** 2 + (g - (k >> 8 & 255)) ** 2 + (l - (k >> 16 & 255)) ** 2; if (far < best) { best = far; n = j + 1; } }); known.set(k, n); return n; };
        for (let i = 0, was = 0, n = 0; i < b.length; i++) { if (d[i] !== was) n = known.get(was = d[i]) ?? look(was); b[i] = n; } sheet = { w, b }; });
    },
    show() { if (still !== api.calm()) { still = !still; clean = false; } press.inert = still; seen = true; fit(); build(true); reset(); if (g) draw(); },
    hide() { seen = false; },
    land() { live = !still; hint.hidden = true; if (live && g && !touched) charging(); },
    leave() { live = false; letGo(); hint.hidden = true; reset(); },
    frame(e, a, { dt }) { if (!live || !g || !sheet || list.open) return; acc = Math.min(acc + dt, TICK * 3); let n = 0; while (acc >= TICK - 0.002) { acc -= TICK; step(); n++; } if (n && (phase !== 'rest' || beat < 3 || beat % 3 === 0)) draw(); },
    peek: () => ({ phase, beat, round, z: K?.z, size: K?.s, on: K?.on, hop: K?.hop, tall: K?.tall, leap: K?.leap, sunk: K?.sunk, horns: K && left(), wet: K?.wet, x: K?.x, y: K?.y, hot: g?.hot, level: g?.level, heat: g?.heat, W: g?.W, H: g?.H, hz: g?.hz, under: g?.under, row: g && g.rowAt(K.y - 1), R: g?.R, match: g?.match?.t, touched, words: [down?.dataset.n, eaten?.dataset.n], kind: g ? [...g.kind] : [], first: g ? [...g.first] : [], C: g?.C, off: g?.off }), act,
  };
})());
PT.set('robots', (() => {
  const AT = {'s':{'o-':[0,0,44,68,-23,-68],'o-door':[44,0,51,68,-30,-68],'o-spring':[95,0,54,68,-23,-68],'o-cactus':[149,0,44,68,-23,-68],'o-arm':[193,0,52,68,-23,-68],'o-cat':[0,68,44,68,-23,-68],'o-bat':[44,68,44,68,-23,-68],'o-clock':[88,68,44,68,-23,-68],'frame':[132,68,37,59,-18,-61],'y-':[169,68,42,57,-21,-57],'y-door':[0,136,51,57,-30,-57],'y-spring':[51,136,52,57,-21,-57],'y-cactus':[103,136,42,57,-21,-57],'y-arm':[145,136,50,57,-21,-57],'y-cat':[195,136,42,57,-21,-57],'y-bat':[0,193,42,57,-21,-57],'y-clock':[42,193,42,57,-21,-57],'posts':[84,193,27,48,-13,-55],'jaw':[111,193,23,44,-11,-77],'y!mad':[134,193,16,10,-8,-55],'o!glad':[150,193,15,10,-8,-56],'o!mad':[165,193,14,10,-8,-56],'y!glad':[179,193,14,9,-7,-54],'y!ouch':[193,193,14,9,-7,-54],'o!ouch':[207,193,15,9,-8,-56]},'l':{'o-':[0,0,67,103,-35,-103],'o-door':[67,0,78,103,-46,-103],'o-spring':[145,0,82,103,-35,-103],'o-cactus':[227,0,67,103,-35,-103],'o-arm':[294,0,80,103,-35,-103],'o-cat':[0,103,67,103,-35,-103],'o-bat':[67,103,67,103,-35,-103],'o-clock':[134,103,67,103,-35,-103],'frame':[201,103,56,88,-28,-92],'y-':[257,103,64,87,-32,-87],'y-door':[321,103,78,87,-46,-87],'y-spring':[0,206,79,87,-32,-87],'y-cactus':[79,206,64,87,-32,-87],'y-arm':[143,206,77,87,-32,-87],'y-cat':[220,206,64,87,-32,-87],'y-bat':[284,206,64,87,-32,-87],'y-clock':[0,293,64,87,-32,-87],'posts':[64,293,41,71,-21,-83],'jaw':[105,293,35,66,-18,-117],'o!glad':[140,293,22,15,-12,-85],'o!ouch':[162,293,22,15,-12,-85],'o!mad':[184,293,21,15,-11,-85],'y!glad':[205,293,22,14,-11,-83],'y!ouch':[227,293,22,14,-11,-83],'y!mad':[249,293,24,14,-12,-83]}};
  const PARTS = {
    door: ['Door', 'Blocks 1', '#36a3e8', 'Is this the front or the back?'], spring: ['Fist', '1st hit x2', '#ee3b32', 'It keeps going off by itself.'], cactus: ['Cactus', 'Hurts back', '#3da052', 'Give me a hug.'], arm: ['Arm', '+1 hit', '#ffc22e', 'I needed a hand.'],
    cat: ['Cat', 'Hangs on', '#3a3d52', 'It followed me home.'], bat: ['Battery', '+5 health', '#7b57e0', 'I feel so alive.'], clock: ['Clock', '3rd hit x2', '#8a5a34', 'There is a bird in my chest.'],
  }, ICON = Object.keys(PARTS);
  const DROPS = [['door', 'spring', 'cactus'], ['arm', 'cat', 'door'], ['clock', 'bat', 'cactus']], HELLO = ['Hello. I already lost a screw.', 'Sorry in advance.', 'Sorry in advance. Again.'];
  const BLAME = { door: 'Your door stopped your punches.', spring: 'Your fist did that.', cactus: 'Your cactus did that.', arm: 'Your arm did that.', cat: 'Your cat saved it.', bat: 'Your battery kept it going.', clock: 'Your clock did that.' };
  const INK = '#1a1d29', R = Math.random, TAU = Math.PI * 2, STEPS = 640, pic = (n) => Object.assign(new Image(), { decoding: 'async', src: `images/robots${n}.png` });
  const FONT = { 0: 'e999e', 1: '26227', 2: 'e12cf', 3: 'e161e', 4: '99f11', 5: 'f8e1e', 6: '68e96', 7: 'f1244', 8: '69696', 9: '6971e', '-': '00f00' }; // five rows of four dots each
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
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
      this.put('posts', cx, base); if (this.inside) { const n = big ? 24 : 17; this.icon(g, this.inside, cx, base - (this.flat ? (big ? 15 : 11) : big ? 25 : 18), 0, n, this.flat ? 5 : n); } this.put('jaw', cx, base + this.jaw); this.put('frame', cx, base);
      if (this.cube) { const { x, y, c } = this.cube, n = big ? 12 : 9, l = x - (n >> 1), u = y - n + 1; F(INK, l - 1, u - 1, n + 2, n + 2); F(c, l, u, n, n); F('#ffffff', l, u, n); F(INK, l + 2, u + 3, n - 5); F(INK, l + 4, u + 6, n - 5); }
      for (const p of this.bits) { g.save(); g.translate(Math.round(p.x) + (p.back ? p.w : 0), Math.round(p.y)); if (p.back) g.scale(-1, 1); g.drawImage(all, p.sx, p.sy, p.w, p.h, 0, 0, p.w, p.h); g.restore(); } this.robot(1); this.robot(0);
      g.restore();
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
{
  const ASKS = [ // what he asks; what you can say; how he rules (no, yes, note) and what then stands on the paper: 31 letters at most, or it leaves a phone
    ['Who told you to buy it?', ['A stranger', 'no', 'A stranger? Wait 48 hours.'], ['No idea', 'no', 'No name? Then never.']],
    ['Did you check your last buy?', ['Not yet', 'no', 'Do that first. Nothing new.'], ['Yes', 'yes', 'Good. Go on.']],
    ['What would prove you wrong?', ['Nothing', 'note', 'Nothing? I write: MISSING.'], ['Sales drop', 'note', 'Good. I ask in 30 days.']],
    ['How badly do you want it?', ['1', 'note', 'A 1. Calm. I write it down.'], ['2', 'note', 'A 2. Calm. I write it down.'], ['3', 'note', 'A 3. Hm. I write it down.'], ['4', 'note', 'A 4. Careful. It is noted.'], ['5', 'note', 'A 5? That is FOMO. Noted.']],
    ['So. Buy it?', ['Yes', 'note', 'Your call. No AI can buy.'], ['No', 'note', 'Your call. I only ask.']],
  ], WORD = { no: 'Refused', yes: 'Passed', note: 'Noted' };
  const // where each picture lies on the sheet, its size, where its corner stands from the middle of his face; for an arm also where its flame stands (sheet.py writes this)
    ROBE = [[0,255,126,127,-58,-15],[399,128,129,127,-58,-15],[267,128,132,127,-62,-15],[0,128,134,127,-67,-15],[134,128,133,127,-71,-15],[126,255,131,126,-73,-14],[257,255,130,126,-70,-14],[528,128,127,127,-63,-15],[507,0,147,127,-66,-15],[342,0,165,127,-77,-15],[0,0,172,128,-84,-16],[172,0,170,127,-92,-15]],
    HEAD = [[596,255,70,68,-35,-56],[326,382,70,66,-35,-54],[552,382,70,65,-35,-53],[622,382,70,65,-35,-53],[396,382,70,66,-35,-54],[0,382,70,68,-35,-56],[70,382,70,68,-35,-56],[140,382,70,68,-35,-56],[526,255,70,74,-35,-62],[387,255,69,78,-34,-66],[210,382,71,67,-35,-55],[456,255,70,77,-34,-65]],
    BOOK = [[54,575,54,30,-27,-14],[586,515,54,37,-27,-21],[404,515,54,43,-27,-27],[458,515,54,42,-27,-26],[640,515,54,37,-27,-21],[0,575,54,32,-27,-16]], BIRD = [[[692,382,19,19,-9,-9],[108,575,23,16,-11,-8],[177,575,23,16,-11,-8],[246,575,20,16,-10,-8]],[[698,450,19,19,-9,-9],[131,575,23,16,-11,-8],[200,575,23,16,-11,-8],[266,575,20,16,-10,-8]],[[694,515,19,19,-9,-9],[154,575,23,16,-11,-8],[223,575,23,16,-11,-8],[286,575,20,16,-10,-8]]],
    ARMS = {h0: [[520,450,45,61,-67,5,-55,17],[565,450,45,61,22,5,55,17]], h1: [[176,450,46,63,-68,1,-55,15],[222,450,46,63,22,1,55,15]], h2: [[268,450,42,63,-64,2,-52,14],[310,450,42,63,22,2,52,14]], h3: [[0,515,40,60,-62,7,-49,16],[40,515,40,60,22,7,49,16]], h4: [[438,450,41,62,-63,6,-49,19],[479,450,41,62,22,6,49,19]], h5: [[352,450,43,62,-65,6,-52,19],[395,450,43,62,22,6,52,19]], r0: [[610,450,44,60,-66,-4,-53,7],[654,450,44,60,22,-4,53,7]], r1: [[86,450,45,64,-67,-17,-54,-4],[131,450,45,64,22,-17,54,-4]], u0: [[466,382,43,66,-65,-22,-51,-9],[509,382,43,66,22,-22,51,-9]], u1: [[666,255,45,67,-67,-23,-54,-10],[281,382,45,67,22,-23,54,-10]], u2: [[0,450,43,65,-65,-20,-49,-8],[43,450,43,65,22,-20,49,-8]], w: [[654,0,50,71,-72,-30,-58,-18],[655,128,50,71,22,-30,58,-18]], t0: [[512,515,37,39,-59,10,-40,18],[549,515,37,39,22,10,40,18]], t1: [[80,515,40,56,-52,20,-26,60],[120,515,40,56,12,20,26,60]], t2: [[160,515,41,53,-52,20,-26,58],[201,515,41,53,11,20,26,58]], b0: [[326,515,39,51,-61,20,-45,43],[365,515,39,51,22,20,45,43]], b1: [[242,515,42,51,-64,18,-53,25],[284,515,42,51,22,18,53,25]]};
  const CANDLES = [[-65,-36],[66,-36],[-165,2],[-264,-36],[-117,-7],[-97,-8],[-213,-11],[101,-10]], HALL = [362, 118]; // the flames in the hall, and his place in it
  const HUE = { idle: ['#04251a', '#0a5a3b', '#12b06a', '#5df2a4', '#eafff0'], no: ['#33070f', '#8a1420', '#e0322b', '#ff9a5c', '#fff3dc'], yes: ['#04251a', '#0f7a4c', '#2be08a', '#a4f5bd', '#ffffff'], note: ['#33200a', '#8a5312', '#e8a01f', '#ffd75e', '#fffbe0'] };
  const SIGNS = [[31,14,4,4,4,14,31],[0,14,17,21,17,14,0],[12,18,12,4,6,4,6],[6,12,24,24,24,12,6],[21,14,27,14,21,0,0],[14,17,31,27,31,0,0],[4,14,21,4,4,4,0],[4,4,4,21,14,4,0],[14,17,21,21,17,14,0],[4,6,12,10,17,21,14],[4,4,14,31,14,4,4],[14,17,2,4,4,0,4]], N = 288, TAU = Math.PI * 2, R = Math.random;
  const EYES = { // the left one; the right one is its mirror. 1 to 4: from its edge to its heart
    open: ['22......', '23322...', '.234432.', '..23332.', '...222..'], wide: ['22.......', '23322....', '2344332..', '.23444332', '..234432.', '...2222..'], half: ['22......', '.223322.', '...2222.'], shut: ['........', '..2222..'], glad: ['..2222..', '.233332.', '2332.232', '22....22'], low: ['.222222.', '2333332.', '.23444 2.'.replace(' ', ''), '..2332..'] };
  const LIGHT = { // his fire lights him: these colours of the sheet, and what they are when it flares up, when it is red, when it is gold
    from: '#14503f #1f7f58 #48c384 #a4f5bd #3a9c74 #86a08a #c6d3b4 #f3f2d6', glow: '#1a6a50 #2fa371 #7be8ab #dcffe8 #5fd09d #a3c4a4 #dff0cc #ffffff', no: '#53212a #a03630 #ee6240 #ffc394 #c94a35 #b0867a #ebc4a8 #fff0dc', note: '#4c3d1b #97711f #eab03c #ffebaa #c08c2c #b0a070 #ecd9a2 #fff9dc' };
  const disc = Array.from({ length: 13 }, (_, r) => Array.from({ length: r * 2 + 1 }, (_, i) => Math.floor(Math.sqrt(Math.max(0, r * r - (i - r) ** 2)) + 0.35)));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16), num = (h) => (0xff000000 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
  const NOISE = (() => { // soft, 64 by 64 and without an edge: whatever burns or drifts asks it where to go
    const a = new Float32Array(4096); for (const [n, k] of [[8, 0.6], [16, 0.4]]) { const q = Array.from({ length: n * n }, R), c = 64 / n, s = (u) => u * u * (3 - 2 * u); for (let i = 0; i < 4096; i++) { const x = (i & 63) / c, y = (i >> 6) / c, X = x | 0, Y = y | 0, u = s(x - X), v = s(y - Y), at = (p, r) => q[(r % n) * n + p % n]; a[i] += k * ((at(X, Y) * (1 - u) + at(X + 1, Y) * u) * (1 - v) + (at(X, Y + 1) * (1 - u) + at(X + 1, Y + 1) * u) * v); } } return a; })();
  const pic = (n) => { const i = new Image(); i.src = `images/grimoire-${n}.png`; return i; }, sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  PT.set('grimoire', {
    mount(el, pt) {
      const { $ } = pt; Object.assign(this, { pt, el, pic: $('.pic', el), name: $('h2', el), court: $('.court', el), can: $('.hall', el), air: $('.air', el), paper: $('.paper', el), ask: $('.ask', el), says: $('.says', el), stamp: $('.stamp', el), next: $('[data-next]', el), news: $('[role=status]', el), lit: {}, lamps: {} });
      this.g = this.can.getContext('2d'); this.a = this.air.getContext('2d'); this.hall = pic('hall'); this.mage = pic('mage'); for (const i of [this.hall, this.mage]) i.addEventListener('load', () => this.draw());
      this.ring = sheet(111, 111); this.band = []; for (let y = 0; y < 111; y++) for (let x = 0; x < 111; x++) { const u = x - 55, v = y - 55, r = Math.round(Math.hypot(u, v)) - 41; if (r >= 0 && r < 13) this.band.push([y * 111 + x, Math.round((Math.atan2(v, u) / TAU + 1.25) * N) % N, r]); }
      this.says.addEventListener('click', (e) => { const k = e.target.closest('.key'); if (k) this.answer([...this.says.children].indexOf(k) + 1, true, k); });
      this.next.addEventListener('click', () => { pt.sfx('tick'); const kept = document.activeElement === this.next; this.i = (this.i + 1) % ASKS.length; this.touched = true; const first = () => { if (kept) this.says.firstElementChild.focus({ preventScroll: true }); }; if (pt.calm()) { this.lay(); first(); this.draw(); } else this.busy = this.turn(first); this.news.textContent = ASKS[this.i][0]; });
      this.court.addEventListener('click', (e) => { if (e.target.closest('.paper, button') || pt.calm() || this.casting) return; const b = this.court.getBoundingClientRect(), d = pt.dot, u = (e.clientX - b.left) / d - this.cx, v = (e.clientY - b.top) / d - this.cy; if (Math.abs(u) < 70 && v > -60 && v < 70) this.act = R() < 0.5 ? this.laugh() : this.toss(); }); // poke him
      new ResizeObserver(() => { this.fit(); this.draw(); }).observe(this.court); this.fit(); this.open();
    },
    fit() { // in dots: how much room there is, and where he floats in it. On a phone between his name and the paper, on a computer to the right of both
      const { pt, court, can, air } = this, d = pt.dot, W = Math.ceil(court.clientWidth / d - 0.02), H = Math.round(court.clientHeight / d); if (W < 60 || H < 60) return;
      if (this.W !== W || this.H !== H) { this.W = W; this.H = H; this.heat = new Float32Array(W * H); this.cold = new Float32Array(W * H); this.hot = [W, H, -1, -1]; this.seen = [0, 0]; this.img = this.a.createImageData(W, H); this.px = new Uint32Array(this.img.data.buffer); this.fog = null; }
      for (const c of [can, air]) { if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.style.width = `${W * d}px`; c.style.height = `${H * d}px`; }
      const name = pt.wide ? this.name.offsetLeft / d + this.name.offsetWidth / d : 0; this.cx = pt.wide ? Math.min(Math.round(Math.max(W * 0.72, name + 61)), W - 66, HALL[0] - 6) : Math.floor(W / 2); this.cy = Math.round(pt.wide ? Math.max(62 + Math.max(0, H - 143) * 0.35, Math.min(118, H - 110)) : H < 182 ? 77 + (H - 145) * 0.32 : 89 + (H - 182) * 0.4);
      const s = this.stamp, p = this.paper; s.style.display = 'block'; this.mark = [Math.round((p.offsetLeft + s.offsetLeft + s.offsetWidth / 2) / d), Math.round((p.offsetTop + s.offsetTop + s.offsetHeight / 2) / d)]; s.style.display = ''; // where the stamp will come down
      const deep = pt.wide ? 46 : Math.max(46, H - Math.round(this.paper.offsetTop / d) + 30); if (!this.fog || this.fog.width !== W || this.fog.height !== deep) { this.fog = sheet(W, deep); this.haze = this.a.createImageData(W, deep); } // how high the mist lies
    },
    open() { this.busy = this.act = this.was = this.blast = null; this.i = 0; this.touched = this.casting = this.kept = this.race = false; this.heat?.fill(0); if (this.heat) this.hot = [this.W, this.H, -1, -1]; Object.assign(this, { t: 0, tick: 0, acc: 0, hold: 0, rest: 0, pose: 'h', up: 0, lean: 0, dim: 0, flash: 0, power: 1, one: [1, 1], spin: 0, speed: 1, page: 9, hue: 'idle', eye: 'open', nap: 3, idle: 2.5, wait: 4.5, gaze: [0, 0], look: null, pan: 0, bolt: 0, gust: 0, wind: 0, charge: 0, fly: 0, burn: 0, comet: null, sparks: [], motes: [], flock: [] }); this.lay(); this.shift(0); },
    shift(x, y = 0) { this.paper.style.translate = this.next.style.translate = x || y ? `calc(${x} * var(--dot)) calc(${y} * var(--dot))` : ''; },
    jolt(y) { this.pic.style.translate = y ? `0 calc(${y} * var(--dot))` : ''; },
    lay() { // a new question, and what you can say to it
      const [ask, ...can] = ASKS[this.i]; this.ruled = null; this.hue = 'idle'; this.court.dataset.ruling = ''; this.ask.textContent = ask; this.stamp.removeAttribute('role'); this.stamp.removeAttribute('aria-label'); this.says.className = `says${can.length > 2 ? ' many' : ''}`;
      this.says.replaceChildren(...can.map(([word]) => { const k = document.createElement('button'); k.type = 'button'; k.className = 'key'; k.textContent = word; return k; }));
    },
    answer(n, mine, key) { if (this.ruled || this.casting) return; const { pt } = this, kept = key && document.activeElement === key; pt.sfx('tick'); if (mine) this.touched = true; if (pt.calm()) { for (let i = 0; i < 40; i++) this.dye(); this.rule(n); this.draw(); } else { key ??= this.says.children[n - 1]; key?.classList.add('down'); this.busy = this.cast(n); this.hold = 0; } this.kept = kept; if (pt.calm() && kept) this.next.focus({ preventScroll: true }); },
    rule(n) { const [, how, words] = ASKS[this.i][n]; this.ruled = how; this.hue = how; this.court.dataset.ruling = how; this.ask.textContent = words; this.stamp.setAttribute('role', 'img'); this.stamp.setAttribute('aria-label', WORD[how]); if (this.touched) this.news.textContent = `${WORD[how]}. ${words}`; },
    *enter() { const from = -Math.ceil((this.paper.offsetLeft + this.paper.offsetWidth) / this.pt.dot) - 2; for (let n = 1; n <= 14; n++) { this.shift(Math.round(from * (1 - n / 14) ** 2.4)); yield 0.018; } },
    *turn(then) { // the paper goes, he turns a page, the next one comes, and a keyboard stands on its first answer
      this.act = null; this.still(); this.eye = 'low'; for (const y of [2, 7, 17, 32, 54]) { this.shift(0, y); yield 0.02; } this.shift(-999); this.lay(); then(); this.page = 0; yield 0.12; yield* this.enter(); this.eye = 'open'; },
    *cast(n) {
      const how = ASKS[this.i][n][1], go = (o) => Object.assign(this, o); this.casting = true; this.act = null; this.still(); this.shift(0); go({ eye: 'low', pose: 'r0', race: true, page: 0 }); yield 0.12;
      go({ eye: 'wide', pose: 'r1', gust: 0.5, up: -2, dim: 1, power: 1.3, speed: 5 }); yield 0.08; // his book wakes: the pages race, the wind out of it lifts his hat and his robe
      go({ pose: 'u', gust: 1, up: -4, dim: 2, power: 1.7, speed: 10 }); for (let i = 1; i <= 9; i++) { this.charge = i / 9; this.up = -4 - (i >> 2); yield 0.045; } // everything runs together over the pages
      go({ pose: 'w', up: -7, power: 2 }); yield 0.08; go({ pose: 't0', up: -2, charge: 0.6 }); yield 0.04; go({ pose: 't', up: 2, hue: how, charge: 0, power: 0.35, dim: 1 }); this.pop();
      if (how === 'no') { this.bolt = 1; yield 0.05; } // no: two bolts. Yes: two balls of fire that spin around each other. Noted: his signs fly out of the circle and onto the paper
      else if (how === 'yes') { for (let k = 0; k <= 1.01; k += 1 / 6) { this.comet = k; yield 0.04; } this.comet = null; }
      else { const to = this.mark; this.flock = Array.from({ length: 9 }, (_, i) => { const w = i / 9 * TAU + this.spin; return { n: i, x: this.cx + Math.sin(w) * 47, y: this.cy - 16 - Math.cos(w) * 47, X: to[0] + (i - 4) * 6, Y: to[1] + (i % 3 - 1) * 5, t: -i * 0.026, l: 0.26 }; }); yield 0.44; }
      this.rule(n); this.pt.sfx('gavel'); const [x, y] = this.mark, away = Math.sign(this.cx - x) * (this.pt.wide ? 1 : 0); go({ flash: 1, dim: 0, burn: 0.7, lean: away * 4, up: 3 }); this.burst(); this.blast = { x, y, r: 6 }; this.shift(0, 2); this.jolt(2); yield 0.05; this.jolt(-1); this.shift(0, 1); yield 0.05; this.jolt(1); yield 0.04; this.jolt(0); this.shift(0); this.lean = away * 2; yield 0.12;
      go({ bolt: 0, up: 0, speed: 1.6, gust: 0.5, race: false, page: 9, lean: away }); yield 0.1; go({ gust: 0, lean: 0, pose: 'b0' }); yield 0.07; this.pose = 'b1'; yield 0.07; go({ pose: 'h', power: 2, eye: how === 'yes' ? 'glad' : how === 'no' ? 'open' : 'half' }); if (how === 'yes') this.pt.sfx('print'); yield 0.22; this.power = 1; yield 0.2; this.casting = false; this.idle = 2; if (this.kept) { this.next.focus({ preventScroll: true }); this.kept = false; }
      if (!this.touched) { yield 0.5; for (const y of [2, 3, 2, 0]) { this.next.style.translate = y ? `0 calc(${-y} * var(--dot))` : ''; yield 0.05; } } // and now the key is yours
    },
    still() { Object.assign(this, { one: [1, 1], look: null, up: 0, lean: 0, gust: 0, power: 1, pose: 'h', ball: null, speed: 1, dim: 0 }); },
    *wake() { // the hall was dark and his eyes were shut: they light up, then one hand, then the other, then everything
      yield 0.1; this.eye = 'half'; yield 0.07; this.eye = 'wide'; this.speed = 7; yield 0.08; for (const i of [0, 1]) { this.one[i] = 2.6; this.dim -= 0.5; this.gust += 0.4; this.up = -2 - i; this.spit(i); yield 0.09; } this.dim = 0.5; yield 0.08; this.dim = 0; yield 0.16; this.one = [1.5, 1.5]; this.speed = 3; this.gust = 0.3; this.up = 0; yield 0.22; this.still(); this.eye = 'open'; },
    spit(i) { const [ax, ay] = this.at.arms, a = this.arm[i]; for (let n = 0; n < 16; n++) this.sparks.push({ x: ax + a[6] + (R() - 0.5) * 6, y: ay + a[7] - 4, u: (R() - 0.5) * 90, v: -40 - R() * 90, g: 150, t: 0, l: 0.4 + R() * 0.6 }); },
    *leaf() { this.page = 0; const e = this.eye; this.eye = 'low'; yield 0.6; this.eye = e; },
    *toss() { // a flame goes from one hand to the other, over his hat
      const s = R() < 0.5 ? -1 : 1, i = s < 0 ? 0 : 1, j = 1 - i; this.eye = 'wide'; this.one[i] = 1.7; yield 0.16; this.spit(i); this.pose = 'r0'; this.one[i] = 0; for (let k = 0; k <= 1.001; k += 1 / 15) { const u = 57 * s * (1 - 2 * k); const y = 8 - 74 * 4 * k * (1 - k); this.ball = [u, y, ...(this.ball?.slice(0, 2) || [u, y])]; this.look = [-Math.sign(-u) * (Math.abs(u) > 16 ? 2 : 0), -1]; if (k > 0.2) this.pose = 'h'; yield 0.036; }
      this.ball = null; this.one[j] = 2.4; this.up = 2; this.spit(j); yield 0.12; this.up = 0; this.one[j] = 1; this.look = null; yield 0.1; for (const p of [0.4, 0.8, 1.5]) { this.one[i] = p; yield 0.09; } this.one[i] = 1; this.eye = this.ruled === 'yes' ? 'glad' : 'open'; },
    *laugh() { this.eye = 'glad'; this.gust = 0.4; this.power = 1.6; for (let i = 0; i < 5; i++) { this.up = -3; yield 0.07; this.up = 0; yield 0.08; } this.still(); yield 0.25; this.eye = this.ruled === 'yes' ? 'glad' : 'open'; },
    *peer() { const s = R() < 0.5 ? -1 : 1; this.eye = 'half'; this.up = 1; for (const d of [s, -s]) { this.look = [d * 2, 0]; this.lean = d * 2; yield 0.55; } this.still(); this.eye = 'open'; },
    pop() { // what is left of the ball over his book flies apart
      const { heat, W, H } = this, X = this.at.book[0], Y = this.at.book[1] - 8; for (let y = -16; y <= 14; y++) for (let x = -14; x <= 14; x++) { const i = (Y + y) * W + X + x; if (Y + y > 0 && Y + y < H - 4 && heat[i] > 0) heat[i] *= Math.max(0, NOISE[((y * 3) & 63) << 6 | ((x * 3) & 63)] * 2.6 - 0.75); }
      for (let i = 0; i < 22; i++) { const a = R() * TAU, v = 40 + R() * 110; this.sparks.push({ x: X + Math.cos(a) * 5, y: Y + Math.sin(a) * 5, u: Math.cos(a) * v, v: Math.sin(a) * v - 20, g: 120, t: 0, l: 0.25 + R() * 0.4 }); } },
    burst() { const [x, y] = this.mark; for (let i = 0; i < 46; i++) { const a = -Math.PI * R(), v = 30 + R() * 120; this.sparks.push({ x: x + (R() - 0.5) * 40, y: y + (R() - 0.5) * 10, u: Math.cos(a) * v, v: Math.sin(a) * v, g: 190, t: 0, l: 0.35 + R() * 0.7 }); } },
    run(what, clock, dt) { this[clock] -= dt; while (this[clock] <= 0) { const s = this[what]?.next(); if (!s || s.done) { this[what] = null; this[clock] = 0; break; } this[clock] += s.value; } },
    frame(el, pt, { dt }) {
      if (this.busy) { pt.point.h = Math.max(pt.point.h, 0.06); this.run('busy', 'hold', dt); } // (so the engine keeps drawing at full speed)
      else if (!this.touched && this.landed && !this.ruled && (this.wait -= dt) < 0) this.answer(1, false); // nobody answers: he takes the first one himself, once
      if (this.act) this.run('act', 'rest', dt); else if (!this.busy && (this.idle -= dt) < 0) { this.idle = 1.8 + R() * 2.6; this.rest = 0; const k = R(); this.act = k < 0.36 ? this.toss() : k < 0.6 ? this.leaf() : k < 0.8 ? this.peer() : this.laugh(); }
      this.acc += dt; if (this.acc < 0.036) return; const s = Math.min(this.acc, 0.1); this.acc = 0; this.step(s); this.draw();
    },
    step(s) {
      this.tick++; this.t += s; this.spin += s * this.speed; this.fly += s * (0.25 + this.wind * 1.5); this.flash = Math.max(0, this.flash - s * 3); this.wind += (this.gust - this.wind) * Math.min(1, s * 13); if (this.page < 6) { this.page += s * (this.race ? 30 : 11); if (this.race && this.page >= 5) this.page = 0; }
      const { point, width, height, dot } = this.pt, { cx, cy, t } = this, u = (point.x * width / dot - cx), v = (point.y * height / dot - cy), sg = (x, k) => (x < -k ? -1 : x > k ? 1 : 0), seen = point.h > 0.03 && !this.casting;
      const want = this.look || (seen ? [sg(u, 14) + sg(u, 60), sg(v, 24)] : [0, 0]); if (this.casting && this.eye === 'low') want[1] = 1; this.gaze = this.gaze.map((g, i) => g + Math.sign(want[i] - g)); const pan = seen ? Math.max(-3, Math.min(3, -u / 40)) : 0; this.pan += Math.max(-0.35, Math.min(0.35, pan - this.pan)); this.nap -= s; if (this.nap < -0.24) this.nap = 2.5 + R() * 4;
      const w = this.wind, at = (lag, a) => Math.round(Math.sin(t * 1.35 - lag) * a + Math.sin(t * 2.3 - lag) * 0.6), side = Math.round(Math.sin(t * 0.62) * 1.6 + this.lean * 0.5), cloth = w > 0.7 ? 9 + Math.floor(t * 11) % 3 : w > 0.28 ? 8 : Math.floor(t * 3.3) % 8;
      this.at = { robe: [cx + side, cy + at(0, 2.2) + this.up], head: [cx + side + Math.round(this.lean * 0.5 + this.gaze[0] * 0.6), cy + at(0.4, 2.4) + this.up - Math.round(w * 1.4)], arms: [cx + side, cy + at(0.2, 2.4) + this.up], book: [cx + side, cy + 44 + at(2.2, 1.8) + (this.pose[0] === 'u' ? 2 : 0)], cloth, hat: w > 0.28 ? cloth : (cloth + 7) % 8 };
      const n = this.pose; this.arm = [0, 1].map((i) => ARMS[n === 'h' ? `h${Math.floor(t * 3.4 + i * 2.6) % 6}` : n === 'u' ? `u${(Math.floor(t * 13) + i) % 3}` : n === 't' ? `t${1 + (Math.floor(t * 12) + i) % 2}` : n][i]);
      this.fire(s); for (let i = 0; i < (s > 0.06 ? 2 : 1); i++) this.glow();
      for (const p of this.sparks) { p.t += s; if (p.to) { const [X, Y] = [cx + side - p.x, this.at.book[1] - 6 - p.y]; p.u += X * s * 40; p.v += Y * s * 40; p.u *= 0.86; p.v *= 0.86; if (Math.abs(X) + Math.abs(Y) < 6) p.t = p.l; } p.x += p.u * s; p.y += p.v * s; p.v += (p.g || 0) * s; p.u *= 0.97; } this.sparks = this.sparks.filter((p) => p.t < p.l);
      while (this.motes.length < this.W * this.H / 1500) this.motes.push({ x: R() * this.W, y: this.t < 0.2 ? R() * this.H : this.H + 2, v: 3 + R() * 7, w: R() * 6, l: R() }); for (const p of this.motes) { p.y -= p.v * s * (1 + this.speed * 0.25); p.x += Math.sin(this.t * 0.8 + p.w) * 3 * s; } this.motes = this.motes.filter((p) => p.y > -2);
      if (!this.lit.done) this.dye();
    },
    warm(x, y, r, v) { const { heat, W, H, hot } = this; x = Math.round(x); y = Math.round(y); if (x + r < 3 || y + r < 1 || x - r > W - 4 || y - r > H - 4) return; for (let j = -r; j <= r; j++) { const Y = y + j; if (Y < 0 || Y > H - 4) continue; const w = disc[r][j + r]; for (let X = Math.max(2, x - w); X <= Math.min(W - 3, x + w); X++) if (heat[Y * W + X] < v) heat[Y * W + X] = v; }
      hot[0] = Math.max(2, Math.min(hot[0], x - r)); hot[1] = Math.max(0, Math.min(hot[1], y - r)); hot[2] = Math.min(W - 3, Math.max(hot[2], x + r)); hot[3] = Math.min(H - 4, Math.max(hot[3], y + r)); },
    fire(s) {
      const { cx, t } = this, [ax, ay] = this.at.arms, orb = [this.at.book[0], this.at.book[1] - 6], hands = this.arm.map((a) => [ax + a[6], ay + a[7]]), thrown = this.pose[0] === 't' || this.pose[0] === 'b';
      hands.forEach(([x, y], i) => { const [X, Y] = this.was?.[i] || [x, y], far = Math.hypot(x - X, y - Y); if (far > 6 && this.one[i] > 0.2) for (let n = 0; n < far / 2; n++) this.warm(X + (x - X) * n * 2 / far + (i ? 1 : -1) * Math.sin(n * 2 / far * Math.PI) * far * 0.2, Y + (y - Y) * n * 2 / far, 2, 0.6 + n / far * 0.7); }); this.was = hands; // a quick hand draws its flame after it
      hands.forEach(([x, y], i) => { const p = this.power * this.one[i] * (0.8 + NOISE[(Math.floor(t * 40) + i * 900) & 4095] * 0.5); if (p < 0.08) return; if (!thrown) { this.warm(x + (R() - 0.5) * 5, y - 1, p > 0.8 ? 4 : 3, 0.72 + p * 0.2); this.warm(x + (R() - 0.5) * 8, y - R() * 4, 2, 0.8 + p * 0.22); if (R() < s * 5 * p) this.sparks.push({ x, y: y - 8, u: (R() - 0.5) * 26, v: -20 - R() * 30, g: -14, t: 0, l: 0.5 + R() * 0.7 }); } else this.warm(x, y, 2, 0.8);
        if (this.charge) for (let n = 0; n < 5; n++) { const k = R(), b = Math.sin(k * Math.PI) * 9; this.warm(x + (orb[0] - x) * k, y + (orb[1] - y) * k - b, 1, 0.45 + 0.4 * this.charge); } });
      if (this.charge) { this.warm(orb[0] + (R() - 0.5) * 4, orb[1], 3 + Math.round(this.charge * 4), 0.55 + this.charge * 0.35); for (let n = 0; n < 4; n++) { const a = R() * TAU, r = 60 + R() * 26; this.sparks.push({ x: orb[0] + Math.cos(a) * r, y: orb[1] + Math.sin(a) * r, u: -Math.sin(a) * 90, v: Math.cos(a) * 90, to: true, t: 0, l: 0.6 }); } }
      if (this.casting && this.eye === 'wide') for (const e of [-9, 9]) this.warm(this.at.head[0] + e + this.gaze[0], this.at.head[1] + 5, 1, 0.52); // his eyes burn too
      if (this.ball) { const [x, y, X, Y] = this.ball; for (let n = 0; n <= 5; n++) this.warm(cx + x + (X - x) * n / 5, this.cy + y + (Y - y) * n / 5, 2, 0.95 - n * 0.03); }
      if (this.comet !== null) for (const i of [0, 1]) for (let n = 0; n <= 20; n++) this.warm(...this.path(i, Math.max(0, this.comet - n / 120)), 2, 1.02 - n * 0.015);
      for (const p of this.flock) { p.t += s; const k = Math.max(0, Math.min(1, p.t / p.l)), e = k * k; p.k = k; p.at = [p.x + (p.X - p.x) * e, p.y + (p.Y - p.y) * e - Math.sin(k * Math.PI) * 12]; if (k > 0 && k < 1) this.warm(...p.at, 1, 0.62); if (k === 1) { this.warm(p.X, p.Y, 3, 0.95); for (let i = 0; i < 3; i++) this.sparks.push({ x: p.X, y: p.Y, u: (R() - 0.5) * 90, v: -30 - R() * 60, g: 190, t: 0, l: 0.4 }); } } this.flock = this.flock.filter((p) => p.k < 1);
      if (this.blast) { const b = this.blast; b.r += (72 - b.r) * 0.2; if (b.r > 66) this.blast = null; else for (let n = 0; n < 7; n++) { const a = R() * TAU; this.warm(b.x + Math.cos(a) * b.r * 1.3, b.y + Math.sin(a) * b.r * 0.6, 1, 0.75 - b.r / 120); } }
      if (this.burn > 0) { this.burn -= s; const [x, y] = this.mark; for (let n = 0; n < 9; n++) { const k = R() * 2 - 1, edge = R() < 0.7; this.warm(x + (edge ? k * 27 : Math.sign(k) * 27), y + (edge ? (R() < 0.5 ? -9 : 9) : (R() * 2 - 1) * 9), 1, 0.45 + this.burn * 0.6); } } // the stamp burns into the paper
    },
    path(i, k) { const [X, Y] = this.mark, a = this.arm[i], x = this.at.arms[0] + a[6], y = this.at.arms[1] + a[7], w = k * 11 + i * Math.PI, r = Math.sin(k * Math.PI) * 15; return [x + (X - x) * k + Math.cos(w) * r * 0.4, y + (Y - y) * k - Math.sin(k * Math.PI) * 16 + Math.sin(w) * r]; }, // two balls of fire spin around each other all the way to the paper
    glow() { // one moment of all that heat
      const { heat: A, cold: B, W, hot, tick } = this; if (hot[2] < 0) return; const x0 = Math.max(2, hot[0] - 2), x1 = Math.min(W - 3, hot[2] + 2), y0 = Math.max(0, hot[1] - 3), y1 = hot[3], up = tick * 4, W2 = W * 2; let l = W, r = -1, o = this.H, u = -1;
      for (let y = y0; y <= y1; y++) { const a = ((y + up) & 63) << 6, b = ((y + up + 23) & 63) << 6; for (let x = x0; x <= x1; x++) { const i = y * W + x; if (A[i + W] + A[i + W2] + A[i + W - 1] + A[i + W + 1] < 0.05) continue; const d = NOISE[b | ((x + (tick >> 1)) & 63)], q = i + W + (d < 0.38 ? -1 : d > 0.62 ? 1 : 0); let v = A[q] * 0.42 + A[q + W] * 0.4 + (A[q - 1] + A[q + 1]) * 0.09; v -= (v > 0.42 ? 0 : 0.018) + NOISE[a | ((x * 2) & 63)] * 0.07; if (v > 0.08) { B[i] = v; if (x < l) l = x; if (x > r) r = x; if (y < o) o = y; if (y > u) u = y; } } }
      A.fill(0, y0 * W, (y1 + 1) * W); this.heat = B; this.cold = A; this.hot = [l, o, r, u]; },
    paint(hue) { // the heat as colour, on the air in front of everything
      const { a, px, heat, W, hot, seen, img } = this, [c0, c1, c2, c3, c4] = hue.map(num), top = Math.max(0, hot[1]), end = hot[3]; px.fill(0, seen[0] * W, seen[1] * W); a.clearRect(0, 0, W, this.H); if (hot[2] < 0) { this.seen = [0, 0]; return; }
      for (let y = top; y <= end; y++) for (let i = y * W + hot[0], e = y * W + hot[2]; i <= e; i++) { const v = heat[i]; if (v > 0.15) px[i] = v > 0.84 ? c4 : v > 0.63 ? c3 : v > 0.43 ? c2 : v > 0.25 ? c1 : c0; } a.putImageData(img, 0, 0, hot[0], top, hot[2] - hot[0] + 1, end - top + 1); this.seen = [top, end + 1]; },
    dye() { // the sheet in other light, a slice at a time while nobody is waiting
      const { mage, lit } = this; if (lit.done || !mage.complete || !mage.naturalWidth) return; const n = ['glow', 'no', 'note'].find((k) => !lit[k]?.done); if (!n) { lit.done = true; return; } const w = mage.naturalWidth, h = mage.naturalHeight, k = lit[n] ??= { c: sheet(w, h), y: 0, map: new Map(LIGHT.from.split(' ').map((c, i) => [num(c), num(LIGHT[n].split(' ')[i])])) };
      try { const g = k.g ??= (() => { const g = k.c.getContext('2d', { willReadFrequently: true }); g.drawImage(mage, 0, 0); return g; })(), m = Math.min(60, h - k.y), d = g.getImageData(0, k.y, w, m), p = new Uint32Array(d.data.buffer); for (let i = 0; i < p.length; i++) { if (p[i] === 0) continue; const q = k.map.get(p[i]); if (q) p[i] = q; } g.putImageData(d, 0, k.y); k.y += m; if (k.y >= h) k.done = true; } catch { lit.done = true; } },
    lamp(c) { return this.lamps[c] ??= (() => { const k = sheet(97, 97), q = k.getContext('2d'), d = q.createImageData(97, 97), p = new Uint32Array(d.data.buffer), v = num(c) & 0xffffff; for (let y = 0; y < 97; y++) for (let x = 0; x < 97; x++) { const m = Math.floor(Math.max(0, 1 - Math.hypot(x - 48, y - 48) / 48) ** 1.5 * 5 + BAYER[(y & 3) * 4 + (x & 3)]); if (m > 0) p[y * 97 + x] = (v | Math.min(255, m * 24) << 24) >>> 0; } q.putImageData(d, 0, 0); return k; })(); },
    draw() {
      const { g, a, W, H, cx, cy, t, hall } = this; if (!W || !this.at || !hall.complete || !this.mage.complete || !hall.naturalWidth || !this.mage.naturalWidth) return; const hue = HUE[this.hue], warm = this.hue === 'idle' ? ['#d9641e', '#ffb43d', '#fff6d0'] : [hue[2], hue[3], hue[4]], pan = Math.round(this.pan);
      const flare = this.power > 1.2 || NOISE[Math.floor(t * 60) & 4095] > 0.6, light = this.lit[this.hue === 'no' || this.hue === 'note' ? this.hue : flare ? 'glow' : 'base'], mage = light?.done ? light.c : this.mage;
      const dotAt = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, put = ([sx, sy, w, h, dx, dy], [x, y]) => g.drawImage(mage, sx, sy, w, h, x + dx, y + dy, w, h);
      const hx = cx - HALL[0] + pan, hy = cy - HALL[1]; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#07060d'; g.fillRect(0, 0, W, H); g.drawImage(hall, hx, hy);
      if (this.dim) { g.fillStyle = '#04030a'; g.globalAlpha = this.dim * 0.3; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      const { robe, head, arms, book, cloth, hat } = this.at, hands = this.arm.map((k) => [arms[0] + k[6], arms[1] + k[7]]); // the walls catch the light of his fire
      g.globalCompositeOperation = 'lighter'; const shine = (c, x, y, r) => g.drawImage(this.lamp(c), Math.round(x - r), Math.round(y - r), r * 2 + 1, r * 2 + 1); hands.forEach(([x, y], i) => { const p = this.power * this.one[i]; if (p > 0.1) shine(hue[1], x, y - 8, 36 + Math.round(Math.min(p, 2) * 12) + (flare ? 4 : 0)); }); if (this.charge) shine(hue[2], ...book, 48 + Math.round(this.charge * 30)); if (this.flash > 0.05) { const [x, y] = this.mark; g.globalAlpha = Math.round(this.flash * 4) / 4; shine(hue[2], x, y, 96); shine(hue[1], cx, cy + 20, 140); g.fillStyle = hue[1]; g.globalAlpha *= 0.3; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } g.globalCompositeOperation = 'source-over';
      CANDLES.forEach(([x, y], i) => { const k = Math.floor(t * 9 + i * 2.7), q = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, 0]][k % 5], X = cx + x + pan, Y = cy + y, l = Math.round(this.wind * 2.4) * Math.sign(x); dotAt(warm[0], X - 1, Y - 2, 3, 3); dotAt(warm[0], X + q[0] + l, Y - 4 - q[1], 1, 2 + q[1]); dotAt(warm[1], X + (l >> 1), Y - 3, 1, 3); dotAt(warm[1], X - 1, Y - 1, 3, 1); dotAt(warm[2], X, Y - 1, 1, 2); });
      for (let n = 0; n < 3; n++) { const w = this.fly + n * TAU / 3 + Math.sin(this.fly * 0.7 + n) * 0.3, x = cx + Math.cos(w) * (W > 200 ? 122 - n * 12 : 62), y = cy - 34 + n * 8 + Math.sin(w * 2 + n * 2) * 15, f = (Math.floor(t * (8 + this.wind * 9)) + n * 2) % 6; put(BIRD[n][f > 3 ? 6 - f : f], [Math.round(x), Math.round(y) - (f === 0 ? 1 : f === 3 ? -1 : 0)]); } // three books have got loose
      this.mist(hue); g.drawImage(this.fog, 0, H - this.fog.height);
      this.circle(hue); g.drawImage(this.ring, robe[0] - 55 + Math.round(this.pan / 2), cy - 16 - 55); this.signs(head, hue, false);
      const k = ROBE[cloth], [sx, sy, w, h, dx, dy] = k; put(k, robe); if (robe[1] + dy + h < H) g.drawImage(mage, sx, sy + h - 2, w, 1, robe[0] + dx, robe[1] + dy + h - 1, w, H - robe[1] - dy - h + 1); const front = this.pose[0] === 't' || this.pose[0] === 'b'; if (!front) this.arm.forEach((k) => put(k, arms));
      put(HEAD[hat], head); this.face(head[0], head[1] + 6, hue); this.signs(head, hue, true); put(BOOK[this.page < 5 ? Math.floor(this.page) + 1 : 0], book); if (front) this.arm.forEach((k) => put(k, arms)); if (this.pt.wide) g.drawImage(this.fog, 0, 0, W - 40, 46, 40, H - 26, W - 40, 46);
      for (const p of this.motes) dotAt(p.l > 0.75 ? hue[3] : p.l > 0.4 ? hue[2] : hue[1], Math.round(p.x), Math.round(p.y));
      this.paint(hue); if (this.bolt) { const to = this.mark; hands.forEach(([x, y], i) => this.zap(a, x, y, to[0] + (i ? 8 : -8), to[1], hue, 3)); a.fillStyle = hue[3]; this.round(a, to[0], to[1], 6 + Math.floor(R() * 4)); a.fillStyle = hue[4]; this.round(a, to[0], to[1], 4); }
      if (this.blast) { const { x, y, r } = this.blast; for (const [q, c] of [[-1.5, 1], [0, r < 30 ? 4 : 3], [1.5, 2]]) { a.fillStyle = hue[c]; const R1 = r + q; if (R1 > 1) for (let w = 0; w < TAU; w += 0.7 / R1) if (r < 48 || NOISE[(w * 90 | 0) & 4095] > (r - 40) / 40) a.fillRect(Math.round(x + Math.cos(w) * R1 * 1.3), Math.round(y + Math.sin(w) * R1 * 0.6), 1, 1); } }
      for (const [x, y] of [...(this.ball ? [[cx + this.ball[0], cy + this.ball[1]]] : []), ...(this.comet === null ? [] : [0, 1].map((i) => this.path(i, this.comet)))]) { a.fillStyle = hue[3]; this.round(a, Math.round(x), Math.round(y), 5); a.fillStyle = hue[4]; this.round(a, Math.round(x), Math.round(y), 4); }
      for (const p of this.flock) if (p.k > 0) this.sign(a, p.n, ...p.at, hue[4], hue[0]);
      for (const p of this.sparks) { const k = p.t / p.l; a.fillStyle = k < 0.35 ? hue[4] : k < 0.7 ? hue[3] : hue[2]; const b = k < 0.3 && !p.to ? 2 : 1; a.fillRect(Math.round(p.x), Math.round(p.y), b, b); if (p.to) for (let n = 1; n < 7; n++) { a.fillStyle = hue[n < 3 ? 3 : 2]; a.fillRect(Math.round(p.x - p.u * 0.011 * n), Math.round(p.y - p.v * 0.011 * n), 1, 1); } }
    },
    round(c, x, y, r) { disc[Math.max(0, Math.min(12, r))].forEach((w, i, d) => c.fillRect(x - w, y + i - (d.length >> 1), w * 2 + 1, 1)); },
    sign(c, n, x, y, ink, edge) { x = Math.round(x) - 2; y = Math.round(y) - 3; const rows = SIGNS[n % 12]; for (const pass of edge ? [0, 1] : [1]) { c.fillStyle = pass ? ink : edge; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (rows[j] >> (4 - i) & 1) { if (pass) c.fillRect(x + i, y + j, 1, 1); else c.fillRect(x + i - 1, y + j - 1, 3, 3); } } },
    signs([x, y], hue, front) { const r = 50 - this.charge * 12, n = 7; if (this.flock.length) return; for (let i = 0; i < n; i++) { const w = this.spin * 0.5 + i / n * TAU, s = Math.sin(w); if (s > 0 === front) this.sign(this.g, i * 5, x + Math.cos(w) * r, y - 34 + s * 9, front ? hue[s > 0.5 ? 3 : 2] : hue[1], front ? hue[0] : null); } }, // seven of them go round his hat
    face(x, y, hue) { const e = this.nap < 0 && !this.casting ? (this.nap > -0.07 || this.nap < -0.17 ? 'half' : 'shut') : this.eye, rows = EYES[e], [gx, gy] = this.gaze, { g } = this, h = rows.length, Y = Math.round(y + gy - h / 2);
      for (const pass of [0, 1]) for (const s of [-1, 1]) rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const v = +r[i]; if (!v) continue; const X = s < 0 ? x - 12 + i : x + 12 - i; g.fillStyle = hue[pass ? v : 0]; if (pass) g.fillRect(X + gx, Y + j, 1, 1); else g.fillRect(X + gx - 1, Y + j - 1, 3, 3); } }); },
    mist(hue) { // two layers of the same noise, going past each other
      const { W, haze, t } = this, p = new Uint32Array(haze.data.buffer), c = num(hue[1]) & 0xffffff, s = this.wind * 24, u = t * (6 + s), v = t * 9; for (let y = 0; y < haze.height; y++) { const d = Math.min(1, (y + 2) / 44), a = ((y * 2 + (t * 2 | 0)) & 63) << 6, b = ((y * 3 + 17 - (t * 1.4 | 0)) & 63) << 6; for (let x = 0; x < W; x++) { const n = (NOISE[a | ((x * 0.6 + u | 0) & 63)] * 0.5 + NOISE[b | ((x * 0.8 - v | 0) & 63)] * 0.5) * (0.5 + d) - 0.46 + d * 0.16, k = Math.floor(n * 11 + BAYER[(y & 3) * 4 + (x & 3)]); p[y * W + x] = k > 0 ? (c | Math.min(4, k) * 29 << 24) >>> 0 : 0; } } this.fog.getContext('2d').putImageData(haze, 0, 0); },
    zap(c, x, y, X, Y, hue, size) { // it finds another way every time, and throws branches
      const n = Math.max(4, Math.round(Math.hypot(X - x, Y - y) / 8)), pts = [[x, y]]; for (let i = 1; i < n; i++) { const k = i / n, off = (R() - 0.5) * 17 * Math.sin(k * Math.PI) + (R() - 0.5) * 5; pts.push([x + (X - x) * k + off * 0.6, y + (Y - y) * k + off]); if (size > 1 && R() < 0.3) { const w = Math.atan2(Y - y, X - x) + (R() - 0.5) * 2.4, l = 9 + R() * 15; this.zap(c, ...pts[i], pts[i][0] + Math.cos(w) * l, pts[i][1] + Math.sin(w) * l, hue, 1); } } pts.push([X, Y]);
      for (const [w, col] of size > 1 ? [[3, hue[2]], [1, hue[4]]] : [[1, hue[3]]]) { c.fillStyle = col; for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]], m = Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1)); for (let j = 0; j <= m; j++) c.fillRect(Math.round(p[0] + (q[0] - p[0]) * j / m) - (w >> 1), Math.round(p[1] + (q[1] - p[1]) * j / m) - (w >> 1), w, w); } } if (size > 1) for (const p of pts) this.warm(...p, 2, 0.8); },
    circle(hue) { // the ring turns one way with his signs in it, the star in it the other way
      const c = this.ring.getContext('2d'), im = this.sheet ??= c.createImageData(111, 111), px = new Uint32Array(im.data.buffer), [k0, k1, k2, k3] = hue.map(num); px.fill(0); const turn = Math.floor(this.spin * 5), hot = Math.floor(this.spin * 1.3) % 12, all = this.speed > 3;
      const dot = (x, y, v) => { if (x >= 0 && y >= 0 && x < 111 && y < 111) px[y * 111 + x] = v; }, line = (x, y, X, Y, v) => { const n = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))); for (let i = 0; i <= n; i++) dot(Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n), v); };
      for (let i = 0; i < 7; i++) { const p = (k) => { const w = -this.spin * 0.12 + k / 7 * TAU; return [55 + Math.sin(w) * 40.5, 55 - Math.cos(w) * 40.5]; }; line(...p(i), ...p(i + 3), all ? k2 : k1); }
      for (const [at, ang, r] of this.band) { const u0 = (ang + turn) % N, cell = Math.floor(u0 / 24), u = u0 % 24; let v = 0; if (r === 0 || r === 10) v = all ? k3 : k2; else if (r === 12) v = u % 4 < 2 ? k1 : 0; else if (r > 0 && r < 10) { v = k0; const row = 8 - r, col = u - 9; if (row >= 0 && row < 7 && col >= 0 && col < 5 && SIGNS[cell][row] >> (4 - col) & 1) v = all || cell === hot ? k3 : k2; else if ((u === 0 && r > 3 && r < 7) || ((u === 1 || u === 23) && r === 5)) v = k1; } if (v) px[at] = v; }
      c.putImageData(im, 0, 0); },
    show() { this.open(); this.fit(); if (!this.pt.calm()) { this.shift(-999); Object.assign(this, { one: [0.5, 0.5], dim: 2, eye: 'shut' }); } for (let i = 0; i < 26; i++) this.step(0.04); this.t = 0.3; this.draw(); }, // his hands burn from the first moment on. With motion off they burn all the same, they just hold still
    land(el, pt) { this.landed = true; if (!pt.calm()) { this.busy = this.enter(); this.act = this.wake(); this.rest = 0; } },
    leave() { this.landed = false; this.open(); if (!this.pt.calm()) this.shift(-999); },
  });
}
PT.set('live-translator', {
  mount(el, pt) {
    const { $, $$, sfx, calm } = pt, put = (e, k, v) => { if (e[k] !== v) e.style.setProperty(k, e[k] = v); };
    const head = (s) => { const h = $(`.head.${s}`, el), pupil = $('.eye i', h), skin = $('.skin', h); return { h, face: (n, x = 0, y = 0) => { put(skin, '--n', n); put(pupil, '--x', x); put(pupil, '--y', y); } }; };
    const card = (s) => { const c = $(`.card.${s}`, el); return { c, at: (x, y, col, row) => { put(c, '--x', x); put(c, '--y', y); put(c, '--c', col); put(c, '--r', row); c.classList.remove('off'); }, off: () => c.classList.add('off'), tail: (on) => c.classList.toggle('bare', !on) }; };
    Object.assign(this, { pt, sfx, heads: [head('a'), head('b')], cards: [card('a'), card('b')], keys: $$('.hellos button', el), now: 0, idle: 0, blink: 2, touched: false }); const status = $('[role=status]', el);
    this.keys.forEach((k, i) => k.addEventListener('click', () => { this.touched = true; status.replaceChildren('“', $('[lang]', k).cloneNode(true), '” becomes “Hello”.'); this.say(i, true); if (calm()) this.rest(); }));
  },
  say(i, loud) { this.now = i; this.loud = loud; this.clock = 0; this.step = -1; this.busy = true; this.keys.forEach((k, j) => k.setAttribute('aria-pressed', j === i)); },
  rest() { this.busy = false; this.idle = 0; this.cards.forEach((c, i) => { c.at(0, 0, 0, i ? 4 : this.now); c.tail(true); }); this.heads.forEach((h) => h.face(0)); },
  show() { this.rest(); }, land() { if (!this.touched) this.idle = 4.1; }, leave() { this.rest(); }, hide() { this.touched = false; this.say(0); this.rest(); },
  places() {
    const { dot, wide } = this.pt, d = (n) => Math.round(n / dot), w = wide ? 170 : 106, mouth = wide ? [152, 88] : [95, 55], ear = wide ? [88, 64] : [55, 40];
    const at = (h, i, [x, y]) => [d(h.offsetLeft) + (i ? w - 1 - x : x), d(h.offsetTop) + y];
    return { faces: this.heads.map(({ h }, i) => ({ mouth: at(h, i, mouth), ear: at(h, i, ear) })), home: this.cards.map(({ c }) => [d(c.offsetLeft) + 27, d(c.offsetTop) + 17]) };
  },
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
      const a = part(t, T[1], T[2]), b = part(t, T[3], T[4]), along = a < 0.35 ? a * a / 0.7 / 0.825 : (a - 0.175) / 0.825, up = 1 - (1 - b ** 1.5) ** 2.2, wasX = this.x, wasY = this.y;
      this.x = Math.round(from.x + (to.x - from.x) * along + swing(t - T[2], 3 * way)); this.y = Math.round(from.y + (to.y - from.y) * up + swing(t - T[4], -4)); const vx = Math.abs(this.x - wasX) / dt, vy = Math.abs(this.y - wasY) / dt;
      if (this.loud && Math.floor(this.x / 88) + Math.floor(this.y / 54) !== Math.floor(wasX / 88) + Math.floor(wasY / 54)) pt.sfx('tick');
      this.draw(t < T[2] && vx > 380 ? 'rush' : t > T[3] && vy > 240 ? 'fall' : 'wall');
      const n = t < T[0] ? Math.round(from.n * (1 - part(t, 0.08, T[0]) ** 1.6)) : t < T[5] ? -1 : t < T[6] ? 0 : Math.floor(6 * part(t, T[6], T[7]) ** 1.5), c = part(t, T[8], T[9]), deep = this.deep, s = t - this.jolt;
      this.pose(from.n < 0 && t < T[0] ? -1 : n, t < T[8] ? (t < 0.1 && from.up < deep ? from.up + deep * (t / 0.1) ** 2 : 999) : Math.round(c < 0.6 ? deep * (1 - c / 0.6) ** 1.6 - 3 * (c / 0.6) : -3 * (1 - (c - 0.6) / 0.4)), t >= T[7] ? (t < T[7] + 0.05 ? 2 : t < T[7] + 0.1 ? 1 : 0) : 0, this.jolt < 0 || s > 0.13 ? 0 : s < 0.05 ? 1 : s < 0.09 ? -1 : 1);
      this.type(Math.floor(t * 46));
    },
  });
}
PT.set('vault', (() => {
  const MOOD = { open: 0, half: 1, dark: 2, wide: 3, cross: 4 }, LOOKS = [[0, 1], [-1, 0], [1, 0], [0.7, 0.8], [-0.8, 0.6], [0, 0.2]], HOT = '#ff3b4a';
  let scene, door, slot, wheel, irises, say, pt, lamp, letter, cool, hand = null, pulled = false, times = 0, busy = false, acting = false, timers = [], plan = [], clock = 0, eyes = null, size = '', next = 0, rest = 0, blink = 0, idle = [0, 1];
  const later = (ms, fn) => (pt.calm() ? timers.push(setTimeout(fn, ms)) : plan.push([clock + ms / 1000, fn])), stop = () => { timers.forEach(clearTimeout); timers = []; plan = []; acting = false; };
  const mood = (m) => { door.style.setProperty('--mood', MOOD[m]); blink = Math.max(blink, 1.5); }, turn = (n) => door.style.setProperty('--turn', n), push = (yes) => scene.classList.toggle('push', yes);
  const look = (x, y, s = 1) => { idle = [x, y]; rest = clock + s; };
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
  const go = (at, list) => { for (const [ms, n, hit] of list) later(at + ms, () => { turn(n); if (hit !== undefined) push(!!hit); if (hit) pt.sfx('tick'); }); };
  function somebody() {
    acting = true; look(0, 1, 9);
    go(750, [[0, 5], [90, 1, 1], [120, 2], [270, 1, 0], [310, 0], [350, 5], [410, 0]]); later(840, () => mood('wide')); later(1250, () => mood('open'));
    go(1600, [[0, 5], [60, 4], [170, 5], [200, 0], [230, 1, 1], [260, 2], [290, 3, 1], [380, 2], [430, 3, 1], [480, 2], [530, 3, 1], [650, 2, 0], [690, 1], [730, 0], [770, 5], [810, 4], [880, 5], [940, 0]]);
    later(1830, () => mood('wide')); later(2300, () => { mood('half'); look(0, 0, 9); }); later(3180, () => mood('wide')); later(spin(2800), () => no(false));
  }
  function rock() { look(0, 1, 0.9); go(250, [[0, 1], [90, 0], [180, 5], [270, 0]]); later(7000, rock); }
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
PT.set('wyrd', (() => {
  const DAY = 1440, STEP = 10, PACE = DAY / STEP / 3, INK = '#140303', RED = '#ff5545', SAYS = { ok: 'OK', off: 'off', nil: 'no reading', blank: '', ask: 'checking' };
  let pic, box, cv, cat, g, note, tiles, pt, was = '', tick = 0, day = 0, t = 0, plan = [], hold = 0, beat = 0, real = 0, going = false, again = Infinity, sky = 0, turns = 0, told = '';
  const wait = (s, fn) => plan.push([t + s, fn]);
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
  const alive = (q) => q.is === 'ok' || q.is === 'off';
  function age(q) { const m = day - q.made, h = m / 60 | 0, says = q.is === 'nil' ? q.asked ? 'too old' : 'never' : !alive(q) ? '' : m < 1 ? 'now' : m < 60 ? `${m}&nbsp;min${m < 10 ? '<s> ago</s>' : ''}` : `${h}&nbsp;h<s> ago</s>`; if (says !== q.old) q.em.innerHTML = q.old = says; q.el.style.setProperty('--left', alive(q) ? Math.max(0, Math.ceil(54 * (1 - m / DAY))) : 0); }
  function put(q, is) { q.is = is; q.el.className = `tile ${is}`; q.sr.textContent = SAYS[is]; if (alive(q)) q.asked = true; age(q); }
  const pose = (q, n) => { if (n) q.el.dataset.f = n; else delete q.el.dataset.f; };
  function flap(q, is, sound, pace = 0.05) { if (sound) pt.sfx(sound); const turn = typeof is === 'function' ? is : () => put(q, is); if (pt.calm()) return turn(); pose(q, 1); wait(pace, () => pose(q, 2)); wait(2 * pace, turn); wait(3 * pace, () => pose(q, 1)); wait(4 * pace, () => pose(q, 0)); }
  function start() { for (const q of tiles) { pose(q, 0); q.made = q.from === undefined ? 0 : -q.from; q.asked = false; put(q, q.first); } }
  function check(q, done) { put(q, 'ask'); [1, 2, 3].forEach((n) => (n < 2 ? q.el.style.setProperty('--n', n) : wait(n * 0.14 - 0.14, () => q.el.style.setProperty('--n', n)))); wait(0.46, () => { q.made = day; flap(q, q.says, 'ding'); done?.(); }); }
  function ask(q) {
    if (q.is === 'ask' || q.is === 'blank' || q.el.dataset.f) return; pt.sfx('tick'); clearTimeout(q.end);
    if (pt.calm()) { q.made = day; put(q, q.says); tell('Checked just now.'); q.end = setTimeout(() => tell('An OK lasts one day.'), 5000); return; }
    again = Infinity; hold = 1.6; check(q, () => { tell('Checked just now.'); again = t + 6; });
  }
  const pass = () => { going = true; again = Infinity; beat = hold = 0; tell('A day goes by.'); };
  function on() { // ten minutes pass
    day += STEP; let k = 0;
    for (const q of tiles) if (alive(q)) {
      if (day - q.made < DAY) { age(q); continue; } const at = 0.08 * k++; q.is = 'going'; q.el.style.setProperty('--left', 0); hold = 0.45 + at; tell('An OK lasts one day.'); // its day is over: it starts, it goes, and the clock waits
      wait(at, () => pose(q, 'l')); wait(at + 0.045, () => pose(q, 'r')); wait(at + 0.09, () => flap(q, 'nil', 'gulp', 0.034));
    }
    if (day < DAY) return; going = false; day = 0; if (again < Infinity) again = t + 7.5; for (const q of tiles) q.made -= DAY; // a check made on the way has its own day to last
    let s = 0.5; for (const q of tiles) if (q.first !== 'nil') { wait(s, () => { if (q.is === 'nil' && !q.el.dataset.f) pose(q, 'd'); }); wait(s + 0.11, () => { if (q.el.dataset.f !== 'd') return; pose(q, 0); check(q); }); s += 0.42; }
    wait(s + 0.5, () => { tell('Tap one to check it.'); });
  }
  return {
    mount(el, api) {
      pt = api; pic = pt.$('.pic', el); box = pt.$('.clock', el); cv = pt.$('canvas', el); cat = pt.$('.nap', el); note = pt.$('.note span', el);
      tiles = pt.$$('.tile', el).map((el) => ({ el, em: pt.$('em', el), sr: pt.$('.sr', el), first: el.classList[1], says: el.classList[1] === 'nil' ? 'ok' : el.classList[1], from: el.dataset.age && Number(el.dataset.age) }));
      for (const q of tiles) q.el.addEventListener('click', () => ask(q)); addEventListener('resize', () => requestAnimationFrame(room)); start(); tell(today()); room();
    },
    show() { plan = []; day = 0; going = false; again = Infinity; start(); tell(today()); if (!pt.calm()) for (const q of tiles) put(q, 'blank'); clock(true); },
    land() {
      clock(true); if (pt.calm()) { tick = setInterval(clock, 5000, true); return; } plan = []; tiles.forEach((q, i) => wait(0.15 + i * 0.15, () => flap(q, q.first, q.first === 'nil' ? 'gulp' : 'tick', 0.034))); wait(1.7, () => pass());
    },
    leave() { clearInterval(tick); for (const q of tiles) clearTimeout(q.end); plan = []; day = 0; going = false; again = Infinity; start(); tell(today()); clock(true); },
    hide() { plan = []; },
    frame(el, _, { dt, f }) {
      if (f < 1) return; t += dt; for (let i = 0; i < plan.length; i++) if (plan[i][0] <= t) plan.splice(i--, 1)[0][1]();
      if (hold > 0) hold -= dt; else if (going) for (beat += dt * PACE; beat >= 1 && going && hold <= 0; beat--) on(); else if (t >= again) pass();
      if (!going && (real += dt) >= 60) { real = 0; for (const q of tiles) if (alive(q)) { q.made--; age(q); } } clock(); const up = t % 5 > 4; if (cat.up !== up) cat.classList.toggle('up', cat.up = up);
    },
  };
})());
PT.set('contact', {
  mount(el, pt) {
    const $ = (s) => pt.$(s, el), pic = $('.pic'), form = $('.paper'), text = $('textarea'), link = $('.third .key[href]'), html = document.documentElement;
    Object.assign(this, { el, pt, pic, form, text, link, box: $('.box'), note: $('.note'), paws: pt.$$('.paw', el), take: $('.take'), air: $('.air'), arm: $('.arm'), eye: $('.eye'), pupils: pt.$$('.eye i', el), line: $('.line'), why: $('.why'), where: form.action, to: form.action.slice(7), letter: '', more: $('.third [data-more]'), said: $('.line').innerHTML, reason: $('.why').innerHTML, asked: $('.note').textContent, sign: $('.take').textContent, t: -1, back: -1, born: -1, no: -1, tap: null, idle: 0, wink: 3, roam: 0, heard: 0, gaze: [0, 0], dots: 0 });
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
  play(dt) {
    const a = this.t, t = this.t += dt, { path: p } = this, k = this.pt.clamp((t - 0.2) / 0.18, 0, 1); this.cue(a, t, [[0.001, 'snow'], [0.38, 'thud'], [0.56, 'tick']]);
    if (t < 0.1) { this.form.style.clipPath = `inset(${p.fold.map((n) => `${Math.round(n * (t < 0.05 ? 0.45 : 0.8)) * this.pt.dot}px`).join(' ')})`; return; }
    if (t < 0.38) { if (a < 0.1) { this.away(); this.pic.classList.add('gone'); this.air.style.visibility = 'visible'; this.is('catch', true); this.put(-7, -7, null); } this.move(this.air, p.from[0] + (p.to[0] - p.from[0]) * k, p.from[1] + (p.to[1] - p.from[1]) * k * k - 4 * (this.pt.wide ? 16 : 3) * k * (1 - k) - (k ? 0 : t < 0.14 ? 1 : 3)); return; }
    if (a < 0.38) this.caught(); this.put(t < 0.43 ? 3 : t < 0.47 ? -1 : 0); this.is('jolt', t < 0.43); this.is('half', t > 0.5 && t < 0.56); this.is('up', t >= 0.56); this.is('glad', t < 1.1);
    if (t >= 1.1) this.t = -1;
  },
  gulp(dt) {
    const a = this.back, t = this.back += dt, h = this.tall, at = (from, to) => this.pt.clamp((t - from) / (to - from), 0, 1); this.cue(a, t, [[0.6, 'pop'], [0.9, 'gulp'], [0.98, 'tick']]);
    if (t < 0.9) { this.is('in', t >= 0.74); this.put(t < 0.52 ? 0 : t < 0.6 ? 3 : t < 0.74 ? -h * at(0.6, 0.7) : -h + (h + 16) * at(0.74, 0.9) ** 2); return; }
    if (a < 0.9) { this.done(); this.is('in', false); this.put(null); if (!this.small()) this.pic.classList.add('fresh'); } this.is('jolt', t < 0.95); this.is('half', t < 0.98); this.is('glad', t < 1.7);
    if (t >= 1.7) { this.back = -1; this.born = 0.36; }
  },
  wake(dt) {
    const a = this.born, b = this.born += dt, h = this.tall, sign = this.small(), slap = (at) => (b < at ? null : b < at + 0.05 ? 2 : 7), k = this.pt.clamp((b - 0.92) / 0.1, 0, 1); this.cue(a, b, [[0.42, 'tick'], [0.58, 'tick'], [0.92, sign ? 'pop' : ''], [1.06, sign ? 'thud' : '']].filter((c) => c[1]));
    this.is('dark', b < 0.12); this.is('shut', b >= 0.12 && b < 0.28); this.is('in', sign && b >= 0.84 && b < 1.02); this.is('jolt', (b >= 0.47 && b < 0.51) || (b >= 0.63 && b < 0.67) || (sign && b >= 1.06 && b < 1.1));
    if (!sign || b < 0.84) this.put(slap(0.42), slap(0.58), null); else if (b < 0.92) this.put(16, 16, null); else this.put(b < 1.02 ? 16 - (16 + h) * k : b < 1.06 ? -h / 2 : b < 1.1 ? 1 : 0);
    if (b > 1.1) { this.born = -1; this.still(); if (!sign && !this.text.value) this.poke(); this.idle = 0; }
  },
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
PT.set('sign-off', (() => {
  const FLOOR = 71, KNOB = 32, CAT = [-10, -49], BED = -42, ARM = 15; // in pixels of the art, from the middle of the glass: what a robot stands on, how far right it can go, the point between the cat's eyes, the place beside her, and how far its own hand is from its middle
  const root = document.documentElement, tint = document.querySelector('meta[name=theme-color]'), wait = function* (s) { while (s > 0) s -= yield; };
  const START = ['That was everything.', 'The red knob turns the TV off.'], DARK = ['The red knob turns the TV on.'], ALONE = ['You could build it a friend.'], SHOWN = ['That’s the part you kept.'], FRIEND = ['The cat has a friend now.', 'The red knob turns the TV off.'];
  const KEPT = ['door', 'spring', 'cactus', 'arm', 'cat', 'bat', 'clock'], pic = (n) => Object.assign(new Image(), { src: `images/${n}.png` }); let bodies, icons;
  const kept = () => { try { const k = localStorage.getItem('primetime-robot'); return KEPT.includes(k) ? k : null; } catch { return null; } };
  function robot(part) {
    const el = document.createElement('canvas'); el.width = 52; el.height = 44; el.className = 'guest'; el.setAttribute('aria-hidden', 'true'); bodies ??= pic('night-robot'); icons ??= pic('robots-parts');
    const a = { el, part, x: 0, y: 0, light: 1, look: {}, pose: null, draw() {
      const g = el.getContext('2d'), { crouch = 0, up = 0, walk = 0 } = a.pose ?? {}, { mood, shut, x = 0, y = 0 } = a.look, cell = KEPT.indexOf(part) * 52, down = 2 + crouch - (walk ? 1 : 0), nod = a.low ? 2 : 0, F = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }, ink = '#1a1d29'; if (!bodies.complete) { bodies.addEventListener('load', () => a.draw(), { once: true }); return; }
      const bit = (sx, sy, w, h, dy) => g.drawImage(bodies, cell + sx, sy, w, h, sx, sy + dy, w, h); g.clearRect(0, 0, 52, 44); bit(0, 28, 26, 12, 2 - (up || walk === 1 ? 2 : 0)); bit(26, 28, 26, 12, 2 - (up || walk === 2 ? 2 : 0)); bit(0, 9, 52, 19, down); bit(0, 0, 52, 9, down + nod); // two legs, what is on them, and the head
      if (a.light < 1) { g.globalCompositeOperation = 'source-atop'; F(`rgb(2 1 10 / ${1 - a.light})`, 0, 0, 52, 44); g.globalCompositeOperation = 'source-over'; } const t = down + nod + 2, l = 21;
      if (shut) { F(ink, l + 1, t + 3, 3, 1); F(ink, l + 5, t + 3, 3, 1); } else if (mood === 'happy') for (const e of [l + 1, l + 5]) { F(ink, e + 1, t + 1, 1, 1); F(ink, e, t + 2, 1, 1); F(ink, e + 2, t + 2, 1, 1); } // asleep, or glad
      else { F(ink, l, t + 1, 9, 3); F(ink, l + 1, t, 3, 5); F(ink, l + 5, t, 3, 5); for (const e of [l + 1, l + 5]) { F('#ffe98a', e, t + 1, 3, 3); F(ink, e + 1 + x, t + 2 + (mood === 'scared' ? 0 : y), 1, 1); } }
    } }; return a;
  }
  return {
    mount(el, pt) {
      const $ = (s) => pt.$(s, el); Object.assign(this, { pt, el, room: $('.n-room'), knob: $('.n-knob'), eyes: $('.n-eyes'), glass: $('.n-show'), said: $('.third .line'), way: $('.third .main'), keep: $('.third [data-more="sign-off-keep"]'), photo: $('#sign-off-keep figure'), guest: null, story: null, off: false, seen: false });
      this.said.setAttribute('aria-live', 'polite'); this.room.addEventListener('click', (e) => { if (e.target.closest('.n-knob') || this.off) this.press(); }); // in the dark the whole room is the switch
      $('[data-save]').addEventListener('click', () => this.save()); this.way.addEventListener('click', () => { if (this.way.hash !== '#robots') return; this.waits = true; try { sessionStorage.setItem('pt.friend', '1'); } catch { /* then the yard doesn't know that she waits */ } }); this.reset();
    },
    light(n, out = n) { // 2 lit, 1 half, 0 dark: the room, and what is outside the picture
      this.room.toggleAttribute('data-dusk', n === 1); this.room.toggleAttribute('data-dark', n === 0); root.classList.toggle('dusk', out === 1); root.classList.toggle('dark', out === 0);
      if (out === 0 && !this.was) { this.was = tint.content; tint.content = '#020106'; } else if (out && this.was) { tint.content = this.was; this.was = ''; }
    },
    tv(v) { this.room.dataset.tv = v; },
    turn(off) { this.off = off; this.room.toggleAttribute('data-off', off); this.knob.setAttribute('aria-label', `Switch the television ${off ? 'on' : 'off'}`); },
    lids(n) { this.eyes.dataset.open = n; }, // 0 shut, 1 a slit, 2 open
    gaze(x, y) { this.eyes.style.setProperty('--gx', x); this.eyes.style.setProperty('--gy', y); },
    watch(x, y) { this.gaze(this.pt.clamp(Math.round((x - CAT[0]) / 14), -2, 2), this.pt.clamp(Math.round((y - CAT[1]) / 34), -1, 1)); },
    say(words, kind = '') { // the strip: what the knob does now, and the key that goes with it
      const span = (t) => Object.assign(document.createElement('span'), { textContent: t }), alone = kind === 'alone', shown = kind === 'shown' || kind === 'friend'; this.said.replaceChildren(...words.flatMap((t) => [span(t), ' ']));
      this.el.classList.toggle('awake', alone); this.way.hidden = shown; this.keep.hidden = !shown; this.way.textContent = alone ? 'Build one' : 'Back to the start'; this.way.setAttribute('href', alone ? '#robots' : '#card'); this.pt.seat(this.way.parentElement);
    },
    put(a = this.guest) { a.el.style.setProperty('--l', Math.round(a.x) - 26); a.el.style.setProperty('--t', Math.round(a.y) - 41); a.draw(); },
    face(x, y, more = {}) { const a = this.guest; a.look = { mood: 'calm', x, y, ...more }; a.draw(); },
    reset() {
      this.story = null; this.light(2); this.tv('on'); this.turn(false); this.lids(0); this.gaze(0, 0); this.seen = false; delete this.room.dataset.show; this.say(START);
      const part = kept(); this.guest?.el.remove(); this.guest = null; this.room.classList.toggle('two', !!part); if (!part) return;
      const a = this.guest = robot(part); Object.assign(a, { x: BED, y: -40, low: true, bed: true, look: { mood: 'sleep', shut: true } }); this.room.append(a.el); this.put(); if (this.waits && !this.pt.calm()) a.el.style.visibility = 'hidden'; // it is on its way
    },
    show() { this.reset(); }, leave() { this.reset(); },
    land() { if (this.guest?.part !== (kept() ?? undefined)) this.reset(); if (!this.guest) return; if (!this.waits) return; this.waits = false; if (this.pt.calm()) { this.say(FRIEND, 'friend'); this.develop(); } else this.story = this.arrive(); },
    frame(el, pt, { dt, f }) { if (this.off && f < 0.95) return this.reset(); if (this.story?.next(dt).done) this.story = null; }, // swiped away in the dark: the light is back at once
    press() { this.pt.sfx('thud'); this.turn(!this.off); if (this.pt.calm()) this.still(); else this.story = this.off ? this.out() : this.on(); },
    still() { // without motion: where each of the two stories ends
      const a = this.guest, off = this.off; this.tv(off ? 'off' : 'on'); this.light(off ? 0 : a ? 1 : 2, off ? 0 : 2); this.lids(off ? 2 : 0); this.gaze(0, 0); if (a) { a.light = off ? 0.14 : 1; this.face(0, 0, { shut: !off, mood: off ? 'calm' : 'sleep' }); if (!off) this.line(1); }
      if (off) { this.say(a ? DARK : ALONE, a ? '' : 'alone'); this.el.classList.add('awake'); } else if (a) { this.say(SHOWN, 'shown'); this.develop(); } else this.say(START);
    },
    *arrive() {
      const { pt } = this, a = this.guest, bed = a.x, o = this.room.getBoundingClientRect(), g = this.glass.getBoundingClientRect(), edge = (o.left - g.left - g.width / 2) / pt.dot - 26, stop = bed + 7, from = Math.round(edge); Object.assign(a, { x: from, y: FLOOR, low: false, bed: false, pose: null }); this.face(1, 0); this.put(); a.el.style.visibility = ''; yield* wait(0.3);
      for (let gone = 0; gone < stop - from;) { gone = Math.min(stop - from, gone + (pt.wide ? 150 : 84) * (yield)); a.x = from + gone; a.pose = { walk: 1 + Math.floor(gone / 6) % 2 }; this.put(); } a.pose = null; this.put(); yield* wait(0.2); this.face(0, -1);
      yield* wait(0.25); this.lids(1); this.watch(a.x, a.y); yield* wait(0.08); this.lids(2); pt.sfx('tick'); yield* wait(0.7); a.pose = { crouch: 3 }; this.put(); yield* wait(0.12); pt.sfx('boing'); yield* this.leap(bed, -40, 125, 760); a.pose = { crouch: 3 }; this.put(); pt.sfx('thud'); this.say(FRIEND, 'friend'); this.develop(); yield* wait(0.1);
      a.pose = null; this.face(1, 0, { mood: 'happy' }); this.gaze(-2, 0); yield* wait(1); this.gaze(0, 0); yield* wait(0.5); this.lids(1); yield* wait(0.1); this.lids(0); yield* wait(0.5); a.low = true; a.bed = true; this.face(0, 0); yield* wait(0.7); this.face(0, 0, { mood: 'sleep', shut: true });
    },
    *out() {
      const { pt } = this, a = this.guest; if (a && !a.bed) { a.y = FLOOR; a.pose = null; this.put(); } this.el.classList.remove('awake'); this.tv('slit'); yield* wait(0.05); this.tv('line'); this.light(1); if (a) { a.light = 0.5; a.draw(); } yield* wait(0.08); this.tv('dot'); yield* wait(0.1); this.light(0); this.lids(0); if (a) { a.light = 0.14; this.face(0, 0, { shut: true }); } yield* wait(0.12); this.tv('off'); this.say(DARK);
      yield* wait(1.1); this.gaze(0, 0); this.lids(1); yield* wait(0.1); this.lids(2); pt.sfx('tick'); yield* wait(0.9); // nothing at all, and then
      if (!a) { for (const [x, s] of [[-2, 0.55], [2, 0.65], [0, 0.6]]) { this.gaze(x, 0); yield* wait(s); } yield* this.blink(); this.say(ALONE, 'alone'); return yield* this.idle(); }
      if (a.low) { this.face(0, 0); pt.sfx('tick'); yield* wait(0.55); this.watch(a.x, a.y - 34); this.face(a.x < CAT[0] ? 1 : -1, a.bed ? 0 : -1); yield* wait(0.85); this.gaze(0, 0); this.face(0, 0); yield* wait(0.8); yield* this.blink(); }
      yield* this.fetch();
    },
    *blink() { for (const [n, s] of [[1, 0.07], [0, 0.1], [1, 0.07], [2, 0.25]]) { this.lids(n); yield* wait(s); } },
    *idle() { // she looks at whoever is there
      for (let next = 2.5; ;) { next -= yield; if (next < 0) { yield* this.blink(); next = 2 + Math.random() * 4; } const { point: p, dot: d } = this.pt; if (p.h < 0.05) continue; const o = this.eyes.getBoundingClientRect(); this.watch(CAT[0] + (p.x * this.pt.width - o.left) / d - 18, CAT[1] + (p.y * innerHeight - o.top) / d - 18); }
    },
    *leap(x1, y1, up, g = 640) { // a little up, and down
      const a = this.guest, x0 = a.x, y0 = a.y, v = Math.sqrt(2 * g * up), T = (v + Math.sqrt(v * v + 2 * g * (y1 - y0))) / g; a.low = false; a.pose = { up: 1 };
      for (let t = 0; t < T;) { t += yield; const k = Math.min(1, t / T); a.x = x0 + (x1 - x0) * k; a.y = k === 1 ? y1 : y0 - v * t + g * t * t / 2; this.put(); this.watch(a.x, a.y - 34); } a.pose = null; this.put();
    },
    *fetch() { // it gets up, goes to the knob and turns it
      const { pt } = this, a = this.guest, goal = KNOB - ARM; a.low = false; a.pose = { crouch: 1 }; this.face(1, a.bed ? 1 : 0); yield* wait(0.3);
      if (a.bed) { a.bed = false; yield* this.leap(a.x + 5, FLOOR, 7); a.pose = { crouch: 3 }; this.face(1, 0); pt.sfx('thud'); yield* wait(0.18); }
      const from = a.x, way = Math.sign(goal - from), long = Math.abs(goal - from); for (let gone = 0; gone < long;) { gone = Math.min(long, gone + 46 * (yield)); a.x = from + way * gone; a.pose = { walk: 1 + Math.floor(gone / 5) % 2 }; this.put(); this.watch(a.x, a.y - 34); }
      a.pose = null; this.face(1, -1); yield* wait(0.45); const x = a.x, y = a.y; let hit = false;
      for (let t = 0; t < 0.36;) { t += yield; const k = Math.min(1, t / 0.36), up = 4 * k * (1 - k); a.x = x + 4 * up; a.y = y - 13 * up; a.pose = up > 0.1 ? { up: 1 } : null; this.put(); if (k > 0.5 && !hit) { hit = true; pt.sfx('thud'); this.turn(false); } } // a hop against it
      yield* wait(0.12); yield* this.air(true); this.say(SHOWN, 'shown'); this.face(-1, -1, { mood: 'happy' }); this.watch(0, 0); for (let t = 0; t < 1.5;) { t += yield; this.line(Math.min(1, t / 1.5)); }
      pt.sfx('ding'); yield* wait(1.4); this.gaze(0, 0); yield* wait(0.6); this.lids(1); yield* wait(0.12); this.lids(0); yield* wait(1.1); a.low = true; this.face(-1, -1); yield* wait(1.3); this.face(0, 0, { mood: 'sleep', shut: true });
    },
    *air(line) { const a = this.guest; this.tv('dot'); this.pt.sfx('zap'); yield* wait(0.07); this.tv('line'); this.light(1); yield* wait(0.07); this.tv('slit'); if (line) { this.line(0); this.develop(); } this.light(this.seen ? 1 : 2, 2); if (a) { a.light = 1; a.draw(); } yield* wait(0.06); this.tv('on'); },
    *on() { // by hand, before anybody got there: caught
      const a = this.guest; this.el.classList.remove('awake'); if (a) { a.pose = null; this.face(0, 0, { mood: a.low ? 'calm' : 'scared' }); } yield* this.air(); this.say(this.seen ? SHOWN : START, this.seen ? 'shown' : ''); this.gaze(0, 0);
      if (a && !a.low && !a.bed && a.y < FLOOR) yield* this.leap(a.x, FLOOR, 0.1); yield* wait(0.7); this.lids(1); yield* wait(0.1); this.lids(0); if (!a) return; if (!a.low) { yield* wait(0.8); a.low = true; a.draw(); } yield* wait(0.5); this.face(0, 0, { mood: 'sleep', shut: true });
    },
    line(k) {
      const c = this.paper ??= this.glass.appendChild(Object.assign(document.createElement('canvas'), { className: 'n-line', width: 108, height: 70 })), x = c.getContext('2d'); this.room.dataset.show = 'line'; this.seen = true; x.clearRect(0, 0, 108, 70); this.part(x, 54, 35, k);
    },
    part(x, cx, cy, k = 1) { const n = Math.round(30 * k); x.imageSmoothingEnabled = false; if (n) x.drawImage(icons, KEPT.indexOf(this.guest.part) * 30, 0, 30, n, cx - 30, cy - 30, 60, n * 2); if (k < 1) { x.fillStyle = '#fff6df'; x.fillRect(cx - 54, cy - 30 + n * 2, 108, 2); } },
    develop() { this.picture().catch(() => { this.keep.hidden = true; }); }, // a drawing that never arrived: no picture, no key
    async picture() {
      const who = this.guest, get = async (n) => { const i = new Image(); i.src = `images/night-${n}.png`; await i.decode(); return i; }, [room, win, set, tail, cat, eyes, pupil, knob] = await Promise.all(['room', 'window', 'set', 'tail', 'cat', 'eyes', 'pupil', 'knob'].map(get)); await Promise.all([bodies.decode(), icons.decode()]); await document.fonts?.load('149px "Jersey 10"').catch(() => {}); if (who !== this.guest) return;
      const W = 135, H = 180, S = 8, paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }, [small, x] = paper(W, H), [big, X] = paper(W * S, H * S), at = (i, l, t, w = i.width) => x.drawImage(i, 0, 0, w, i.height, l, t, w, i.height), flat = (c, ...r) => { x.fillStyle = c; x.fillRect(...r); };
      const L = -67, T = -89, LOW = 62, CAT = -19; x.translate(-L, -T); flat('#130830', L, T, W, H); at(room, -320, -190); at(win, 0, T + 3); flat('#8866ff', -54, -35, 108, 70); this.part(x, 0, 0); at(set, -61, -41); at(tail, CAT + 58, -45, 17); at(cat, CAT, -67, 68); at(eyes, CAT, -67); at(pupil, CAT + 7, -51); at(pupil, CAT + 24, -51); at(knob, 33, 37, 19);
      const own = robot(who.part); own.look = { mood: 'happy' }; own.draw(); x.drawImage(own.el, Math.round((-60 + CAT) / 2) - 26, -82);
      flat('#16101c', L, LOW, W, 1); flat('#8866ff', L, LOW + 1, W, T + H - LOW - 1); X.drawImage(small, 0, 0, W * S, H * S);
      const down = LOW - T; X.fillStyle = '#16101c'; X.textAlign = 'center'; X.font = '149.333px "Jersey 10", sans-serif'; X.fillText('Built from leftovers', W * S / 2, (down + 14) * S, 1016); X.font = '74.667px "Jersey 10", sans-serif'; X.fillText('swaglordprime.github.io', W * S / 2, (down + 23) * S);
      const alt = 'Your robot and the black cat, side by side on the television. The part it kept is on the glass'; let show = big; big.setAttribute('role', 'img'); big.setAttribute('aria-label', alt);
      try { this.file = new File([await new Promise((ok, no) => big.toBlob((b) => b ? ok(b) : no(), 'image/png'))], 'cat-and-robot.png', { type: 'image/png' }); URL.revokeObjectURL(this.url); show = new Image(W * S, H * S); show.alt = alt; show.src = this.url = URL.createObjectURL(this.file); } catch { this.file = null; } // a page inside somebody else's frame may not be allowed to: then it can be looked at
      const key = this.pt.$('[data-save]', this.el); this.photo.replaceChildren(show); key.hidden = !this.file; key.textContent = this.shares() ? 'Share or save' : 'Save the picture';
    },
    shares() { return !!this.file && matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [this.file] }); }, // on a phone: into the photos, or to somebody
    save() {
      const { file } = this; if (!file) return; if (this.shares()) return navigator.share({ files: [file] }).catch(() => {});
      Object.assign(document.createElement('a'), { href: this.url, download: file.name }).click();
    }
  };
})());
