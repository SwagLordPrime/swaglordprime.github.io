// SCORIA. A fight: one creature in front, one further back, and every tap is an attack out of the game. Three hits and the other one is down; the winner stays
// and somebody new drops in over there. Whoever has beaten both others makes room for the next of the three. What hits leaves something on the ground: fire,
// live sparks, thorns. Everything moves on one clock, in whole dots and few frames.
{
  const R = Math.random, FIRE = ['#fff6df', '#ffd05a', '#ff8f2e', '#e0450f', '#7a1c0c', '#33110c'], VOLT = ['#ffffff', '#9fe8ff', '#3f9fe0', '#4e4474'], LEAF = ['#efffb8', '#b9dc5a', '#7fa838', '#47691f'], WIND = ['#ffffff', '#d2cdf0', '#8f86c4', '#4e4474'], STONE = ['#c9ab95', '#7d5a49', '#33201a'];
  // in the order of images/scoria-near.png and scoria-far.png: where a mouth, a hand and a chest are, in dots from the left and from below. from: where its paint begins in each of the four moments, and left: how far it moves out for that on a narrow phone, so that no tail is cut off
  const CREW = [
    { name: 'Warkiln', moves: ['Kiln Burst', 'Emberlash', 'Overheat Slam'], mouth: [60, 21], hand: [78, 18], foot: [64, 2], chest: [32, 23], from: [7, 7, 6, 8], left: 4 },
    { name: 'Voltwraith', moves: ['Static Lash', 'Gust', 'Deadband Howl'], mouth: [81, 31], hand: [74, 20], foot: [64, 2], chest: [31, 26], from: [6, 6, 5, 7], left: 3 },
    { name: 'Snarebriar', moves: ['Barbed Kick', 'Spore Bash', 'Barbed Kick'], mouth: [79, 35], hand: [50, 5], foot: [58, 2], chest: [33, 20], from: [4, 4, 0, 7], left: 0 },
  ];
  // everybody in the sheet, in the order they stand there, and what the game itself says about them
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
  // drawing, a dot at a time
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
    // it arrives. push and up: how the other one is thrown; hue: what the whole sky turns into for a moment; split: how far the ground opens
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

    // ── what flies ──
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
    // ── what stays on the ground ──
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

  // ── the attacks, by the names they have in the game. this: the set above; s: where things leave and arrive ──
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
