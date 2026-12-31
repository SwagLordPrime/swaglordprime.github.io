/* A stand-in for each app behind the hub (?ch=01 to 08, and chat). None of the real ones is here, so each of these is a small one that
   does something: log a workout, share out coins, wake a server and dig, show a mage a plan, clear the fog off a map, see who starts,
   swap a meal, spin a shelf, say yes.
   All of it is made up. What was done with the first and the third is kept by in-frame.js, because the hub asks for them.
   Each app below: its name, the line under it, ground and ink, the picture, what stands under it, and what happens. The things in the
   pictures are on apps.png (src/art/hub-apps.py draws them); whatever covers a whole picture is drawn here. */
(() => {
  const app = document.getElementById('app'), root = document.documentElement, did = DEMO.did;
  const $ = (s) => app.querySelector(s), $$ = (s) => [...app.querySelectorAll(s)], wait = (ms) => new Promise((k) => setTimeout(k, ms)), time = (t) => new Date(t).toTimeString().slice(0, 5);
  const calm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('wyrd.motion') === 'reduced'; } catch { return false; } })();
  const px = (name, more = '') => `<i class="px px-${name}" ${more}></i>`, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  const lines = (words) => words.match(/[^.?!]+[.?!]/g).map((s) => `<span>${s.trim()}</span>`).join(' '), say = (words) => { $('.words').innerHTML = lines(words); }; // a line breaks between sentences first
  const stamp = (word) => { const b = $('.stamp'); b.hidden = !word; b.textContent = word || ''; };
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  /* puts a thing in another place. It is there at once, and is seen hopping over */
  const move = (el, to) => {
    const held = document.activeElement === el, a = el.getBoundingClientRect(); to.append(el); const b = el.getBoundingClientRect();
    el.style.setProperty('--dx', `${a.left - b.left}px`); el.style.setProperty('--dy', `${a.top - b.top}px`); again(el, 'hop'); if (held) el.focus({ preventScroll: true });
  };
  /* the keys at the foot: [word, what it does or where it leads], and the first one is the dark one. Whoever held one of them holds the first of the new ones */
  const keys = (...list) => {
    const ways = $('.ways'), held = ways.contains(document.activeElement);
    ways.replaceChildren(...list.map(([word, to], i) => {
      const link = typeof to === 'string', k = document.createElement(link ? 'a' : 'button'); k.className = i ? 'key' : 'key main'; k.innerHTML = `<span>${word}</span>`;
      if (link) { k.href = to; if (to.startsWith('../')) k.target = '_parent'; } else { k.type = 'button'; k.addEventListener('click', to); } return k;
    }));
    ways.classList.toggle('three', list.length > 2); if (held) ways.firstChild.focus();
  };
  /* a canvas as large as the picture, in dots. draw(brush, width, height, tick) is called twelve times a second, and once more after every touch; only then where motion is off */
  const stage = (draw) => {
    const c = $('.picture canvas.all'), g = c.getContext('2d'), box = $('.picture'), b = brush(g); let f = 0, d = 3; const paint = () => draw(b, c.width, c.height, f, g);
    const fit = () => { d = parseFloat(getComputedStyle(root).getPropertyValue('--d')); c.width = Math.max(1, Math.ceil(box.clientWidth / d)); c.height = Math.max(1, Math.ceil(box.clientHeight / d)); c.style.width = `${c.width * d}px`; c.style.height = `${c.height * d}px`; paint(); };
    addEventListener('resize', fit); setTimeout(fit); if (!calm) setInterval(() => { f++; paint(); }, 83);
    return { c, paint: () => { if (c.width > 1) paint(); }, at: (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; } };
  };
  const back = [DEMO.from.startsWith('home') ? 'Back<span class="more"> to the hub</span>' : 'Back', DEMO.from], see = (name, channel) => [`<span class="more">See </span>${name}`, `../#${channel}`];

  const APPS = {
    /* ── three moves and a coach, who does the one you tap (app-gym.js draws him). The number on the wall counts along ── */
    '01': { name: 'Gym', line: 'Mine has my real workouts. Tap one and he shows you.', ground: '#ffcc00', ink: '#221100',
      picture: `<b class="load" aria-hidden="true"></b><canvas class="him" aria-hidden="true"></canvas>`,
      under: `<div class="sets" role="group" aria-label="Today’s workout, made up">${[['Squats', '3 × 5'], ['Rows', '3 × 8'], ['Plank', '1 min']].map(([a, b]) => `<button type="button" role="checkbox" aria-checked="false"><i></i><span>${a}</span><em>${b}</em></button>`).join('')}</div>`,
      run() {
        const MOVE = ['squat', 'row', 'plank'], HOW = ['Feet flat. Sit back and down, then stand.', 'Back flat. Pull the bar to your belly.', 'One straight line. Hold it.'];
        const sets = $$('.sets button'), ticked = (b) => b.getAttribute('aria-checked') === 'true', tick = (b, on) => b.setAttribute('aria-checked', on), wall = (n) => { $('.load').textContent = n; if (n) again($('.load'), 'jump'); };
        const him = Coach($('.him'), { calm, count: wall }), some = (n) => `${['None', 'One', 'Two'][n]} of three`;
        if (did.gym) { // what was logged today, and nothing else
          const was = did.sets || [1, 1, 1], n = was.filter(Boolean).length; sets.forEach((b, i) => { if (was[i]) tick(b, true); b.disabled = true; }); him.pose('win');
          stamp(`Logged at ${time(did.gym)}`); say(n < 3 ? `${some(n)} today.` : 'That was today’s workout.'); return keys(back);
        }
        let busy = false; him.rest();
        const log = async () => {                                                // only what is ticked, the way the hub only believes a check. Then his arms go up, and the phone goes back to the hub, which has seen it
          const n = sets.filter(ticked).length; if (busy) return; if (!n) { say('Nothing is ticked yet. Tap what you did.'); return again($('.sets'), 'ask'); }
          busy = true; if (n < 3) say(`${some(n)}. Only what you ticked.`); did.sets = sets.map(ticked);
          wall(''); him.win(); await wait(calm ? 180 : 500); stamp('Logged'); app.classList.add('over'); DEMO.done('gym'); DEMO.tell('done'); await wait(n < 3 ? 1700 : 1300); location.href = 'home.html';
        };
        sets.forEach((b, i) => b.addEventListener('click', async () => {         // a tick, and he does the move once through. Tap another and he changes over
          if (busy) return; wall(''); tick(b, !ticked(b)); if (!ticked(b)) { say(APPS['01'].line); return him.rest(); }
          say(HOW[i]); if (!(await him.show(MOVE[i])) || busy) return; if (sets.every(ticked)) return log(); if (!calm) { wall(''); him.rest(); }
        }));
        keys(['Log it', log], back);
      } },

    /* ── twelve coins and four jars: a budget is that every coin has its place before it is spent ── */
    '02': { name: 'Finance', line: 'Mine is private. Here, give every coin a job.', ground: '#00bb66', ink: '#03160d',
      picture: `<div class="tray">${times(12, (i) => px('coin', `style="--i: ${i}"`))}</div>${[[['Rent', 5, '#cc1111'], ['Food', 3, '#ff8a1f']], [['Fun', 2, '#ff3388'], ['Later', 2, '#3355ff']]].map((row) => `<div class="shelf">${row.map(([word, n, lid]) => `<button type="button" class="jar" aria-pressed="false" aria-label="${word}, ${n} coins" style="--lid: ${lid}"><span class="glass"><i class="lid"></i>${{ 5: [[0, 0], [11, 0], [22, 0], [6, 9], [17, 9]], 3: [[5, 0], [17, 0], [11, 9]], 2: [[5, 0], [17, 0]] }[n].map(([x, y]) => `<i class="place" style="--px: ${x - 16.5}; --py: ${y}">${px('slot')}</i>`).join('')}</span><b>${word}</b></button>`).join('')}</div>`).join('')}`,
      run() {
        const tray = $('.tray'), jars = $$('.jar'), full = (j) => j.getAttribute('aria-pressed') === 'true';
        const fill = async (jar) => {
          if (full(jar) || jar.dataset.busy) return; jar.dataset.busy = 1; jar.setAttribute('aria-pressed', true);
          for (const place of jar.querySelectorAll('.place')) { move(tray.lastElementChild, place); await wait(80); }
          await wait(160); jar.classList.add('shut'); delete jar.dataset.busy;
          if (jars.every((j) => j.classList.contains('shut'))) { say('Every coin has a job.'); stamp('Nothing left over'); again(app, 'over'); keys(['Again', () => jars.forEach(empty)], back); }
        };
        const empty = async (jar) => {
          if (!full(jar) || jar.dataset.busy) return; jar.dataset.busy = 1; jar.classList.remove('shut'); jar.setAttribute('aria-pressed', false); stamp(); say(APPS['02'].line); keys(share, back);
          for (const coin of [...jar.querySelectorAll('.px-coin')].reverse()) { move(coin, tray); await wait(60); } delete jar.dataset.busy;
        };
        const share = ['Share them out', async () => { for (const j of jars) if (!full(j)) { fill(j); await wait(jar(j) * 80 + 60); } }], jar = (j) => j.querySelectorAll('.place').length;
        for (const j of jars) j.addEventListener('click', () => (full(j) ? empty(j) : fill(j)));
        keys(share, back);
      } },

    /* ── a world made of blocks, fast asleep. Wake it, and dig for what glitters ── */
    '03': { name: 'Minecraft', line: 'My friends play on mine. This server is asleep.', ground: '#141d5c', ink: '#ffffff', picture: '<canvas class="all dig" aria-hidden="true"></canvas>',
      run() {
        const SKY = ['#141d5c', '#2b2a86', '#6b3a92', '#c4507a', '#ff8f5a', '#ffc985', '#a8e2ff', '#86d8ff'], GEM = ['#33e0ff', '#ff3388', '#ffcc00'], SPECK = [[2, 3], [9, 2], [13, 5], [5, 7], [11, 9], [1, 11], [7, 13], [14, 12], [4, 14], [10, 5]];
        let grid = [], cols = 0, rows = 0, day = did.server ? 7 : 0, got = [], bits = [], X = 0, Y = 0, hop = 0;
        const lay = (W, H) => { // the ground: grass, earth, stone, and three gems, never in one line
          const c = Math.ceil(W / 16), r = Math.max(2, Math.min(5, Math.floor((H - 40) / 16))); X = Math.floor((W - c * 16) / 2); Y = H - r * 16; if (c === cols && r === rows) return; cols = c; rows = r; got = [];
          grid = Array.from({ length: r }, (_, y) => Array.from({ length: c }, (_, x) => (y === 0 ? 'grass' : y === 1 || (x * 7 + y * 5) % 6 === 0 ? 'earth' : 'stone')));
          [[1, r - 1], [c - 2, Math.max(1, r - 2)], [c >> 1, r - 1 - (r > 3)]].forEach(([x, y], i) => { grid[y][x] = i; });
        };
        const block = ({ r }, x, y, kind) => {
          const gem = typeof kind === 'number', [a, light, dark] = gem || kind === 'stone' ? ['#8d93ab', '#b4b9cc', '#666c84'] : ['#93603a', '#b57e4e', '#6d4225'];
          r(x, y, 16, 16, a); SPECK.forEach(([u, v], i) => r(x + u, y + v, 2, 1, i % 2 ? light : dark)); r(x, y + 15, 16, 1, dark); r(x + 15, y, 1, 16, dark); r(x, y, 1, 15, light); if (kind !== 'grass') r(x, y, 15, 1, light);
          if (kind === 'grass') { r(x, y, 16, 5, '#5fcf4a'); r(x, y, 16, 1, '#b4f59a'); [1, 2, 0, 1, 3, 1, 2, 0].forEach((k, i) => r(x + i * 2, y + 5, 2, k, '#3fa83a')); }
          if (gem) for (const [u, v, w] of [[4, 4, 5], [9, 8, 4], [3, 10, 4]]) { r(x + u - 1, y + v - 1, w + 2, 5, RIM); r(x + u, y + v, w, 3, GEM[kind]); r(x + u, y + v, 2, 1, WHITE); }
        };
        const dim = (c) => { const k = Math.max(0, 0.55 - day * 0.11), n = parseInt(c.slice(1), 16), m = [12, 14, 64]; return `rgb(${[16, 8, 0].map((s, i) => Math.round(((n >> s) & 255) * (1 - k) + m[i] * k))})`; }; // by night everything is bluer
        const cat = ({ r }, x, y, f) => { // a cat has no blocks
          const K = '#0a0712', L = '#7f92f0', up = day > 3; if (!up) { r(x + 1, y - 7, 15, 1, L); r(x + 2, y - 9, 11, 1, L); r(x - 3, y - 3, 3, 1, L); r(x + 9, y - 11, 3, 1, L); r(x + 13, y - 10, 3, 1, L); r(x, y - 6, 16, 6, K); r(x + 2, y - 8, 11, 2, K); r(x + 10, y - 10, 2, 3, K); r(x + 14, y - 9, 2, 3, K); r(x - 2, y - 2, 12, 2, K); return [0, 1, 2].forEach((i) => { const t = (f / 9 + i * 1.4) % 4; if (t < 3) r(x + 15 + t * 4 + (Math.floor(t * 2) % 2), y - 13 - t * 5, 3 + (t > 1.5), 1, WHITE); }); }
          const t = [0, 1, 2, 1][(f >> 2) % 4]; r(x + 3, y - 11, 10, 11, K); r(x + 2, y - 20, 12, 9, K); r(x + 2, y - 23, 3, 4, K); r(x + 11, y - 23, 3, 4, K); r(x + 13, y - 3, 4, 2, K); r(x + 16, y - 6 - t, 2, 4 + t, K); if (f % 34 > 1) { r(x + 4, y - 17, 3, 3, '#88ff66'); r(x + 9, y - 17, 3, 3, '#88ff66'); r(x + 5, y - 17, 1, 3, K); r(x + 10, y - 17, 1, 3, K); }
        };
        const S = stage((b, W, H, f, g) => {
          const { r, o } = b; lay(W, H); g.clearRect(0, 0, W, H); const p = day / 7;
          if (day < 4) for (let i = 0; i < 16; i++) if ((f + i * 7) % 29 > 3) r((i * 47) % W, (i * 29) % Math.max(8, Y - 12), 1, 1, CREAM);
          { const y = Math.round(14 + p * Y); o(W - 24, y, 7, '#dfe6ff'); r(W - 27, y - 3, 3, 3, '#a9b4e0'); } if (day > 3) { const y = Math.round(Y + 8 - (day - 3) * (Y - 14) / 4); o(W - 26, y, 11, '#fff3b0'); o(W - 26, y, 8, '#ffcc00'); r(((f >> 2) % (W + 40)) - 34, 12, 26, 5, WHITE); r(((f >> 2) % (W + 40)) - 28, 8, 14, 4, WHITE); }
          const T = X + 16 * (cols - 3); if (Y > 52) { r(T + 6, Y - 26, 5, 26, dim('#6d4225')); r(T + 6, Y - 26, 1, 26, dim('#93603a')); r(T - 7, Y - 42, 31, 18, dim('#2f8a34')); r(T - 1, Y - 50, 19, 8, dim('#2f8a34')); for (let i = 0; i < 12; i++) { const u = (i * 11) % 27, v = (i * 7) % 22; if (v > 7 || (u > 5 && u < 21)) r(T - 6 + u, Y - 49 + v, 3, 2, dim(i % 3 ? '#4fb84a' : '#1f6a2c')); } }
          grid.forEach((row, y) => row.forEach((k, x) => { const u = X + x * 16, v = Y + y * 16; if (k !== null) return block(b, u, v, k); r(u, v, 16, 16, y ? '#2c1a12' : SKY[day]); if (y) { r(u, v, 16, 2, '#1a0e0a'); } else if (rows > 1 && row) r(u, v + 14, 16, 2, '#4a2c1a'); }));
          if (day < 5) { g.fillStyle = `rgba(12,14,64,${0.55 - day * 0.11})`; g.fillRect(0, Y, W, H - Y); }
          const at = X + 16, stands = grid[0][1] !== null && grid[0][2] !== null; cat(b, at + 4, (stands ? Y : Y + 16) - (hop > 0 ? hop-- * 2 : 0), f);
          bits = bits.filter((q) => (q.t += 1) < 9); for (const q of bits) r(q.x + q.u * q.t, q.y + q.v * q.t + q.t * q.t * 0.4, 3, 3, q.c);
          if (day > 6) GEM.forEach((c, i) => { const x = Math.floor(W / 2) - 25 + i * 17; r(x, 1, 16, 16, RIM); r(x + 1, 2, 14, 14, '#4a5a8a'); if (got.includes(i)) { r(x + 4, 5, 8, 8, RIM); r(x + 5, 6, 6, 6, c); r(x + 5, 6, 2, 1, WHITE); } });
        });
        const light = () => { root.style.setProperty('--ground', SKY[day]); root.style.setProperty('--ink', day > 4 ? '#0c1240' : '#ffffff'); }, count = ['One of three.', 'Two of three.'];
        const dig = (x, y) => {
          const k = grid[y]?.[x]; if (k === undefined || k === null || day < 7) return; grid[y][x] = null; const c = typeof k === 'number' ? GEM[k] : k === 'stone' ? '#8d93ab' : k === 'grass' ? '#5fcf4a' : '#93603a';
          for (let i = 0; i < 9; i++) bits.push({ x: X + x * 16 + 6, y: Y + y * 16 + 6, u: (i % 3 - 1) * 1.6, v: -1 - Math.floor(i / 3) * 1.3, t: 0, c });
          if (typeof k === 'number') { got.push(k); hop = 3; if (got.length < 3) say(count[got.length - 1]); else { say('All three. The cat takes a cut.'); stamp('All three'); app.classList.add('over'); keys(['Again', again3], back); } } S.paint();
        };
        const next = () => { // for whoever has no finger on it: straight down to the nearest gem
          for (let i = 0; i < 3; i++) if (!got.includes(i)) for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) if (grid[y][x] === i) { for (let k = 0; k <= y; k++) if (grid[k][x] !== null) return dig(x, k); }
        }, again3 = () => { cols = 0; got = []; stamp(); app.classList.remove('over'); ready(); S.paint(); };
        const ready = () => { say('It’s up. Tap a block to dig. Three gems are down there.'); keys(['Dig', next], back); };
        const wake = async () => { if (day) return; while (day < 7) { day++; light(); S.paint(); await wait(calm ? 0 : 130); } DEMO.done('server'); DEMO.tell('done'); hop = 3; ready(); };
        S.c.addEventListener('pointerdown', (e) => { if (!day) return wake(); const [x, y] = S.at(e); dig(Math.floor((x - X) / 16), Math.floor((y - Y) / 16)); });
        light(); if (did.server) ready(); else keys(['Wake it up', wake], back);
      } },

    /* ── the mage from the site's own channel. Three plans, and what the app says to each ── */
    '04': { name: 'GRIMOIRE', line: 'Mine checks my plans. Show him one.', ground: '#0a0a14', ink: '#eafff0', picture: '<i class="mage"></i><canvas class="all" aria-hidden="true"></canvas>', under: '<div class="asks" role="group" aria-label="Three plans"></div>',
      run() {
        const PLANS = [['Buy it on a hot tip', 'Refused', 'A tip has to wait 48 hours.', '#e0322b'], ['Skip the last review', 'Refused', 'Do that one first. Nothing new until then.', '#e0322b'], ['Sell if sales drop', 'Noted', 'Good. I’ll ask again in 30 days.', '#e8a01f']];
        const asks = $('.asks'); let hue = '#2be08a', hot = 0, dust = Array.from({ length: 14 }, (_, i) => [(i * 37) % 130, (i * 53) % 100, 0.2 + (i % 4) * 0.12]);
        const S = stage(({ r }, W, H, f, g) => { g.clearRect(0, 0, W, H); if (hot > 0) { hot--; const cx = W / 2; for (let k = 0; k < 2; k++) { let x = cx + (k ? 47 : -47), y = H * 0.66; for (let i = 0; i < 9; i++) { const nx = x + (k ? -5 : 5), ny = y + ((i * 7 + f * 5) % 9) - 3; r(Math.min(x, nx), Math.min(y, ny), 6, Math.abs(ny - y) + 2, i % 2 ? WHITE : hue); x = nx; y = ny; } } } for (const d of dust) { d[1] -= d[2]; if (d[1] < 0) d[1] = H; r(d[0] / 130 * W + Math.sin((f + d[0]) / 9) * 2, d[1], 1, 1, hue); } });
        const slip = (words, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = words; b.addEventListener('click', f); return b; };
        const list = (at = -1) => { hue = '#2be08a'; $('.mage').className = 'mage'; stamp(); say(APPS['04'].line); asks.replaceChildren(...PLANS.map((q, i) => slip(q[0], () => ask(i)))); if (at >= 0) asks.children[at].focus(); }; let busy = false;
        const ask = async (i) => {
          if (busy) return; busy = true; const [q, word, answer, c] = PLANS[i], held = asks.contains(document.activeElement); asks.children[i].classList.add('asked'); say(q + '.'); await wait(calm ? 0 : 380); hue = c; hot = calm ? 0 : 7; $('.mage').className = `mage ${word === 'Refused' ? 'no' : 'note'}`; S.paint(); await wait(calm ? 0 : 420);
          const card = document.createElement('p'); card.className = 'card'; card.style.setProperty('--c', c); card.innerHTML = `<b>${word}</b><span>${answer}</span>`; card.setAttribute('role', 'status'); asks.replaceChildren(card, slip('Another plan', () => list(i))); if (held) asks.lastChild.focus({ preventScroll: true }); busy = false;
        };
        list(); keys(see('GRIMOIRE', 'grimoire'), back);
      } },

    /* ── a map under fog. It lifts where you touch it ── */
    '05': { name: 'Bone Chalice', line: 'My D&amp;D players clear the fog. This map is made up.', ground: '#4a1430', ink: '#fff6df', picture: '<canvas class="all map" aria-hidden="true"></canvas>',
      run() {
        const FINDS = [['A ship. Somebody is late.', 0.17, 0.7], ['A tower. The light is on.', 0.62, 0.3], ['A dragon. Asleep, for now.', 0.86, 0.72]]; let fog = [], found = [], land = null, eye = 0;
        const make = (W, H) => { // drawn once: sea, an island, a river, woods, mountains, a road, and what there is to find
          const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), { r, o } = brush(g), at = (u, v) => [Math.round(u * W), Math.round(v * H)]; land = c;
          const inside = (x, y) => { const u = (x - W * 0.58) / (W * 0.46), v = (y - H * 0.5) / (H * 0.47), a = Math.atan2(v, u); return Math.hypot(u, v) - 1 - 0.09 * Math.sin(a * 5 + 1) - 0.06 * Math.sin(a * 9); };
          for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = inside(x, y); r(x, y, 1, 1, k > 0.16 ? '#2f7fd6' : k > 0.05 ? '#4a9ae6' : k > -0.03 ? '#f6e6b8' : k > -0.06 ? '#d9c386' : (x * 3 + y * 7) % 31 === 0 ? '#93d46c' : '#7fbf5a'); }
          for (let i = 0; i < 26; i++) { const x = (i * 41) % W, y = (i * 23) % H; if (inside(x, y) > 0.2) r(x, y, 5, 1, '#8cc4f6'); }
          let x = W * 0.66; for (let y = Math.round(H * 0.34); y < H; y++) { x += Math.sin(y / 7) * 0.9; if (inside(x, y) < 0.05) { r(x - 1, y, 4, 1, '#2f7fd6'); r(x, y, 1, 1, '#8cc4f6'); } }
          for (const [u, v, k] of [[0.7, 0.24, 11], [0.8, 0.3, 14], [0.9, 0.36, 10]]) { const [cx, cy] = at(u, v); for (let i = 0; i < k; i++) { r(cx - i, cy - k + i, i, 1, i < 4 ? WHITE : '#a9a0bc'); r(cx, cy - k + i, i + 1, 1, i < 3 ? '#dfe6ff' : '#6f6688'); } }
          for (let i = 0; i < 22; i++) { const [cx, cy] = at(0.36 + ((i * 17) % 22) / 100, 0.24 + ((i * 29) % 34) / 100); if (inside(cx, cy) < -0.1) { r(cx, cy + 2, 1, 2, '#4e240c'); o(cx, cy, 2, i % 3 ? '#2f7a3a' : '#3f9448'); r(cx - 1, cy - 1, 1, 1, '#8fd07a'); } }
          for (let i = 0; i < 26; i++) { const t = i / 26, cx = W * (0.36 + t * 0.42), cy = H * (0.72 + Math.sin(t * 6) * 0.07); if (i % 2) r(cx, cy, 2, 1, '#cc1111'); }
          { const [cx, cy] = at(0.46, 0.63); for (const [u, v] of [[-8, 0], [0, -4], [8, 1]]) { r(cx + u - 1, cy + v - 1, 8, 7, RIM); r(cx + u, cy + v, 6, 5, '#fff6df'); r(cx + u - 1, cy + v - 3, 8, 3, '#cc1111'); r(cx + u + 2, cy + v + 2, 2, 3, '#7c3d17'); } }
          { const [cx, cy] = at(FINDS[0][1], FINDS[0][2]); r(cx - 10, cy + 2, 21, 2, RIM); r(cx - 9, cy + 2, 19, 5, '#7c3d17'); r(cx - 7, cy + 7, 15, 1, RIM); r(cx, cy - 13, 1, 15, RIM); for (let i = 0; i < 11; i++) { r(cx + 2, cy - 11 + i, 1 + i * 0.7, 1, '#fff6df'); r(cx - 1 - i * 0.6, cy - 11 + i, i * 0.6, 1, '#d8cbb0'); } r(cx + 1, cy - 15, 5, 2, '#cc1111'); }
          { const [cx, cy] = at(FINDS[1][1], FINDS[1][2]); r(cx - 5, cy - 16, 11, 23, RIM); r(cx - 4, cy - 12, 9, 18, '#c3cce4'); r(cx + 2, cy - 12, 3, 18, '#8b96b8'); for (const k of [-5, -1, 3]) r(cx + k, cy - 18, 3, 5, RIM); for (const k of [-4, 0, 4]) r(cx + k, cy - 16, 1, 3, '#c3cce4'); r(cx - 2, cy - 9, 3, 4, '#ffcc00'); r(cx - 2, cy + 1, 4, 5, RIM); }
        };
        const DRAGON = ['..............KK............', '.............KYK..KK........', '..........KKKKKKKKYK........', '........KKRRRRRRRKKKK.......', '.......KRRRRRRRRRRRRRK......', '......KRRRRRRRRRRRRRRRK.....', '.....KRRRDDDDDRRRRRRRRRK....', '..K..KRRDKKKKKDRRRRRRRRK....', '.KYK.KRDKDDDDDKDRRRRRRRRK...', '.KYYKKKKDDDDDDDKRRRRRRRRK...', '.KRRRRRRKDDDDDDKRRRRRRRRK.K.', 'KRRRRRRRRKDDDDKRRRRRRRRRKKRK', 'KRKKRRRRRRKKKKRRRRRRRRRKKRRK', 'KRRRRRRRRRRRRRRRRRRRRRKKRRK.', '.KYWYWKKRRRRRRRRRRRRRRRRRK..', '..KKKKK..KKKKKKKKKKKKKKKK...'], SKIN = { K: RIM, R: '#e2352a', D: '#8a0f08', Y: '#ffcc00', W: WHITE };
        const dragon = ({ r }, W, H) => { const x = Math.min(W - 29, Math.round(FINDS[2][1] * W) - 14), y = Math.round(FINDS[2][2] * H) - 8; DRAGON.forEach((row, v) => [...row].forEach((c, u) => { if (c !== '.') r(x + u, y + v, 1, 1, SKIN[c]); })); if (eye) { r(x + 2, y + 11, 3, 2, '#ffcc00'); r(x + 3, y + 11, 1, 2, RIM); } };
        const S = stage((b, W, H, f, g) => {
          const { r, o } = b; if (W < 9) return; if (!land || land.width !== W || land.height !== H) { make(W, H); const old = found.length; fog = []; for (let y = -4, k = 0; y < H + 10; y += 9, k++) for (let x = (k % 2) * 5 - 4, i = 0; x < W + 10; x += 10, i++) { const z = Math.floor(Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5) % 11); fog.push({ x: x + z % 5 - 2, y: y + z % 4 - 1, on: 1, d: 8 + z % 4, z }); } lift(W * 0.46, H * 0.62, 20, true); if (old) FINDS.forEach(([, u, v], i) => { if (found.includes(i)) lift(u * W, v * H, 22, true); }); }
          g.drawImage(land, 0, 0); dragon(b, W, H); for (const q of fog) if (!q.on && q.d > 0) q.d -= 2; const up = Math.sin(f / 9);
          for (const q of fog) if (q.d > 0) o(q.x, q.y + 1, q.d + 1, '#4c3a63'); for (const q of fog) if (q.d > 0) o(q.x, q.y, q.d, '#7f6c9a');
          for (const q of fog) if (q.d > 4) { const s = q.z % 2 ? up : -up; o(q.x - 1 + s, q.y - 2, q.d - 4, q.z % 3 ? '#9a88b4' : '#8d7aa6'); if (q.z % 3 === 1) { o(q.x - 2 + s, q.y - 4, q.d - 7, '#b9abcf'); r(q.x - 4 + s, q.y - 6, 4, 1, '#d8cfe6'); } }
        });
        const lift = (x, y, far, quiet) => { let n = 0; for (const q of fog) if (q.on && Math.hypot(q.x - x, q.y - y) < far) { q.on = 0; if (quiet || calm) q.d = 0; n++; } return n; };
        const look = () => { // what has just come out of the fog
          const { width: W, height: H } = S.c; for (let i = 0; i < 3; i++) { if (found.includes(i)) continue; const [words, u, v] = FINDS[i], near = fog.filter((q) => Math.hypot(q.x - u * W, q.y - v * H) < 13); if (near.length && near.every((q) => !q.on)) { found.push(i); say(words); if (found.length === 3) end(); break; } }
        };
        const end = async () => { await wait(calm ? 0 : 900); eye = 1; for (const q of fog) { q.on = 0; if (calm) q.d = 0; } S.paint(); say('And now it’s awake.'); stamp('All found'); app.classList.add('over'); keys(['Again', () => { found = []; eye = 0; land = null; stamp(); app.classList.remove('over'); say(APPS['05'].line); start(); S.paint(); }], back); };
        const start = () => keys(['Lift the fog', () => { const { width: W, height: H } = S.c, i = [0, 1, 2].find((k) => !found.includes(k)); if (i === undefined) return; lift(FINDS[i][1] * W, FINDS[i][2] * H, 24); look(); S.paint(); }], back);
        let down = false; const touch = (e) => { const [x, y] = S.at(e); if (lift(x, y, 15)) { look(); S.paint(); } };
        S.c.addEventListener('pointerdown', (e) => { down = true; touch(e); }); S.c.addEventListener('pointermove', (e) => { if (down) touch(e); }); addEventListener('pointerup', () => { down = false; }); addEventListener('pointercancel', () => { down = false; }); start();
      } },

    /* ── one phone in the middle of a table. It turns, and points at whoever starts ── */
    '06': { name: 'Game Night', line: 'These games are real, and free. First: who starts?', ground: '#2a1440', ink: '#fff6df', picture: '<canvas class="all" aria-hidden="true"></canvas>',
      run() {
        const WHO = [['Red', '#e2352a', '#ff8a78', '#8a0f08'], ['Blue', '#3355ff', '#9ab0ff', '#1a32b8'], ['Yellow', '#ffcc00', '#fff3b0', '#c98a00'], ['Pink', '#ff3388', '#ff9ac4', '#b01255']], TAU = Math.PI * 2; let a = -0.5, v = 0, win = -1, hop = 0, last = -1;
        const S = stage(({ r, o }, W, H, f, g) => {
          g.clearRect(0, 0, W, H); const cx = Math.floor(W / 2), cy = Math.floor(H * 0.52), rx = Math.min(56, W / 2 - 8), ry = Math.min(rx * 0.8, H * 0.36);
          for (let y = -ry - 2; y <= ry + 6; y++) { const w = (k, d) => Math.round(k * Math.sqrt(Math.max(0, 1 - ((y - d) / (k * ry / rx)) ** 2))); let q = w(rx + 2, 4); if (q) r(cx - q, cy + y, 2 * q, 1, RIM); q = w(rx, 3); if (q) r(cx - q, cy + y, 2 * q, 1, '#04593a'); q = w(rx, 0); if (q) r(cx - q, cy + y, 2 * q, 1, '#0a8a52'); q = w(rx - 5, 0); if (q) r(cx - q, cy + y, 2 * q, 1, '#12a565'); }
          if (v > 0) { a += v; v *= 0.92; if (v < 0.035) { v = 0; settle(); } }
          const s = Math.sin(a), c = Math.cos(a); for (let y = -30; y <= 30; y++) for (let x = -30; x <= 30; x++) { const u = x * c + y * s, w = -x * s + y * c, U = Math.abs(u), V = Math.abs(w); if (U > 11 || V > 19 || (U > 10 && V > 18)) continue; let k = RIM; if (U < 10 && V < 18) k = u < -7 ? WHITE : u > 7 ? '#bdb4a2' : CREAM; if (U < 8 && V < 14) k = '#8866ff'; if (w < 9 && w > -12 && U < (w + 12) * 0.62 && w < -3) k = CREAM; if (w >= -3 && w < 8 && U < 2.4) k = CREAM; if (V > 15 && V < 17 && U < 2 && w > 0) k = '#8a7f6a'; r(cx + x, cy + y - 3, 1, 1, k); }
          WHO.forEach(([, base, light, dark], i) => { const t = seat(i), x = Math.round(cx + Math.cos(t) * (rx + 1)), y = Math.round(cy + Math.sin(t) * (ry + 4)) - (i === win && hop > 0 ? [0, 5, 8, 9, 8, 5, 0][hop % 7] : 0), on = i === win; for (let k = 0; k < 13; k++) { const w = 3 + k * 0.42; r(x - w - 1, y - 4 + k, 2 * w + 3, 1, RIM); r(x - w, y - 4 + k, 2 * w + 1, 1, base); r(x - w, y - 4 + k, 1, 1, light); r(x + w - 1, y - 4 + k, 2, 1, dark); } r(x - 9, y + 9, 19, 1, RIM); o(x, y - 9, 7, RIM); o(x, y - 9, 6, base); r(x - 4, y - 13, 3, 2, light); r(x - 3, y - 10, 2, f % 40 > 1 ? 3 : 1, RIM); r(x + 2, y - 10, 2, f % 40 > 1 ? 3 : 1, RIM); if (on) r(x - 2, y - 6, 5, 2, RIM); });
          if (hop > 0) hop--;
        });
        const seat = (i) => -Math.PI / 2 + TAU * (i + 0.5) / 4, settle = () => { const at = ((a % TAU) + TAU) % TAU; win = 0; let best = 9; WHO.forEach((_, i) => { const t = ((seat(i) + Math.PI / 2) % TAU + TAU) % TAU, d = Math.min(Math.abs(at - t), TAU - Math.abs(at - t)); if (d < best) { best = d; win = i; } }); last = win; hop = calm ? 0 : 13; say(`${WHO[win][0]} starts.`); };
        const play = ['Play<span class="more"> the real ones</span>', '../tap/play/party/'], spin = () => { if (v > 0) return; win = -1; say('Round it goes.'); let to; do { to = Math.floor(Math.random() * 4); } while (to === last); const t = seat(to) + Math.PI / 2; if (calm) { a = t; settle(); return S.paint(); } let sum = 0, q = 0.95; while (q >= 0.035) { sum += q; q *= 0.92; } a = t - sum + (Math.random() - 0.5) * 0.5; v = 0.95; };
        S.c.addEventListener('pointerdown', spin); keys(play, ['Spin it', spin], back);
      } },

    /* ── three meals, two dishes for each, and a cover that lifts ── */
    '07': { name: 'Meal', line: 'Mine sits in the gym app. Swap what you don’t like.', ground: '#ff3388', ink: '#22020f',
      picture: `<div class="times" role="group" aria-label="Three meals">${['8 am', 'Noon', '7 pm'].map((t) => `<button type="button" aria-pressed="false">${t}</button>`).join('')}</div><canvas class="clock" width="41" height="41" aria-hidden="true"></canvas><div class="plate-up" aria-hidden="true">${px('plate')}<div class="dish">${px('pancakes')}</div><div class="steam">${px('steam1')}${px('steam2')}</div>${px('cover')}</div>`,
      run() {
        const MEALS = [['Breakfast', ['pancakes', 'Pancakes'], ['eggs', 'Eggs on toast']], ['Lunch', ['burger', 'Burger'], ['ramen', 'Ramen']], ['Dinner', ['tacos', 'Tacos'], ['pizza', 'Pizza']]];
        const tabs = $$('.times button'), up = $('.plate-up'), pick = [0, 0, 0], face = brush($('.clock').getContext('2d')); let at = 0, n = 0, hour = 8;
        const hand = (turn, long, w) => { for (let k = -3; k <= long; k++) face.r(20 + Math.sin(turn * 6.2832) * k - (w >> 1), 20 - Math.cos(turn * 6.2832) * k - (w >> 1), w, w, RIM); };
        const clock = async (to) => {                                            // the hands run to the meal's hour
          const from = hour, me = n; for (let i = calm || from === to ? 8 : 1; i <= 8; i++) { hour = from + (to - from) * i / 8; face.o(20, 20, 20, RIM); face.o(20, 20, 19, '#ffcc00'); face.o(20, 20, 16, RIM); face.o(20, 20, 15, CREAM); for (let k = 0; k < 12; k++) face.r(20 + Math.sin(k * 0.5236) * 13, 20 - Math.cos(k * 0.5236) * 13, k % 3 ? 1 : 2, k % 3 ? 1 : 2, RIM); hand(hour / 12, 7, 3); hand(hour % 1, 11, 2); face.r(19, 19, 3, 3, '#cc1144'); if (i < 8) await wait(45); if (me !== n) return; }
        };
        const serve = async (first) => {                                         // the cover comes down, the dish under it changes, and the cover goes
          const me = ++n, [meal, ...two] = MEALS[at], [dish, word] = two[pick[at]]; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === at)); clock([8, 12, 19][at]);
          if (!first) { up.className = 'plate-up down'; await wait(calm ? 0 : 260); if (me !== n) return; } $('.dish').innerHTML = px(dish); if (!first) say(`${meal}. ${word}.`);
          if (!calm) await wait(first ? 420 : 160); if (me === n) up.className = 'plate-up off';
        };
        tabs.forEach((b, i) => b.addEventListener('click', () => { if (i !== at) { at = i; serve(); } })); keys(['Swap it', () => { pick[at] = 1 - pick[at]; serve(); }], back); serve(true);
      } },

    /* ── a shelf that turns under a lamp: four things, one at a time ── */
    '08': { name: 'Builds', line: 'My shelf of small tools. This one translates, live.', ground: '#88ddcc', ink: '#16101c',
      picture: `<canvas class="light" width="92" aria-hidden="true"></canvas>${px('lamp')}<div class="things">${['translator', 'robot', 'card', 'console'].map((t) => `<button type="button" class="thing" data-t="${t}">${px(`${t}1`)}</button>`).join('')}</div><div class="board"><button type="button" class="turn" data-by="-1" aria-label="The one before"><i></i></button><b></b><button type="button" class="turn fwd" data-by="1" aria-label="The next one"><i></i></button></div>`,
      run() {
        const next = see('Up next', 'workbench'), THINGS = [['Live Translator', 'An iPhone widget. It starts a live translation.', see('Live Translator', 'live-translator')], ['Robot fight', 'A game built from scrap. You can play it here.', see('Robot fight', 'robots')], ['Tap card', 'Touch it with a phone, and my page opens.', ['<span class="more">See </span>my page', '../tap/']], ['Game console', 'Not built yet. The screen will sit in its lid.', next]];
        const things = $$('.thing'), light = $('.light'); let at = 0, turned = 0;
        const shine = () => { const h = light.height = Math.max(1, Math.round(light.clientHeight / parseFloat(getComputedStyle(root).getPropertyValue('--d')))), { r } = brush(light.getContext('2d')); for (let y = 0; y < h; y++) { const w = Math.round(18 + 28 * y / h); r(46 - w, y, 2 * w, 1, '#fff3b0'); } };
        shine(); addEventListener('resize', shine);
        const lift = (b, on) => { b.dataset.up = on ? 1 : ''; b.firstChild.className = `px px-${b.dataset.t}${on ? 2 : 1}`; };
        const place = async (by) => {
          const me = ++turned; things.forEach((b, i) => { const k = (i - at + 5) % 4 - 1; b.dataset.at = k; b.style.setProperty('--from', `${by * 48}px`); b.setAttribute('aria-label', THINGS[i][0]); b.tabIndex = k === 2 ? -1 : 0; lift(b, false); if (by) again(b, k ? 'slid' : 'came'); });
          $('.board b').textContent = THINGS[at][0]; if (by) { say(THINGS[at][1]); keys(THINGS[at][2], back); } await wait(calm ? 0 : 700); if (me === turned) lift(things[at], true);
        };
        const go = (by) => { at = (at + by + 4) % 4; place(by); };
        things.forEach((b) => b.addEventListener('click', () => { const k = Number(b.dataset.at); if (k) go(k); else { turned++; lift(b, !b.dataset.up); } }));
        for (const b of $$('.turn')) b.addEventListener('click', () => go(Number(b.dataset.by)));
        keys(THINGS[0][2], back); place(0);
      } },

    /* ── an agent has one question, and nothing happens before the answer ── */
    chat: { name: 'Chat', line: 'Mine has real agents. This one has one question.', ground: '#8866ff', ink: '#0e0626',
      picture: `<div class="talk"><p class="says" aria-live="polite">${lines('The new clock works. A second agent checked it. Put it live?')}</p><p class="mine" hidden></p></div><div class="desk" aria-hidden="true">${px('builder')}</div>`,
      run() {
        const says = $('.says'), mine = $('.mine'), agent = $('.px-builder');
        const answer = (word, reply, line) => async () => {
          mine.textContent = word; mine.hidden = false; keys(see('House rules', 'rules'), back); says.innerHTML = '<i></i><i></i><i></i>'; says.classList.add('typing'); await wait(calm ? 0 : 900);
          says.classList.remove('typing'); says.innerHTML = lines(reply); again(says, 'said'); again(agent, 'busy'); say(line);
        };
        keys(['Yes', answer('Yes.', 'Done. The new clock is live.', 'Nothing goes live without my yes.')], ['Not yet', answer('Not yet.', 'Then it waits. Nothing changes.', 'Nothing goes live without my yes.')], back);
      } }
  };

  /* ── a brush for the pictures that are drawn here, in dots ── */
  function brush(c) {
    const r = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const o = (cx, cy, k, f, foot = 99) => { for (let y = -k; y <= Math.min(k, foot); y++) { const w = Math.round(Math.sqrt((k + 0.4) ** 2 - y * y)); r(cx - w, cy + y, 2 * w + 1, 1, f); } };
    return { r, o };
  }
  const RIM = '#16101c', CREAM = '#fff6df', WHITE = '#ffffff';
  const n = new URLSearchParams(location.search).get('ch'), id = APPS[n] ? n : '01', a = APPS[id];
  root.style.setProperty('--ground', a.ground); root.style.setProperty('--ink', a.ink); root.classList.toggle('rm', calm); document.title = `${a.name}, a stand-in`; app.dataset.app = id;
  app.innerHTML = `<h1>${a.name}</h1><p class="words" aria-live="polite">${lines(a.line)}</p><div class="picture">${a.picture}<b class="stamp" hidden></b></div>${a.under || ''}<div class="ways"></div>`; a.run();
})();
