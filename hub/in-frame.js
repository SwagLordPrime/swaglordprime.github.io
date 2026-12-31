/* The demo's own part inside the phone. The app itself (wyrd.js, wyrd.css and its pages) is the one from
   github.com/SwagLordPrime/wyrd, unchanged, and knows nothing about this file. What this one does:
     - whoever opens one of these pages by itself is taken to the page with the phone (index.html), to the same screen;
     - it remembers what a visitor did today: logged the workout, woke the Minecraft server, checked an app;
     - it lets time pass. The gym's check gets a day old while you look, and the app decides by itself that it no longer counts;
     - the hub never checks an app itself, another program has to. In here the visitor can be that program;
     - it gives every line of the project board, which the app only lists, a picture and a key to the thing itself;
     - it writes the English next to the big Japanese words, says two of the app's own words in plain ones, and gives a low
       screen a lower header (in-frame.css).
   Whatever is cream in the phone is the demo speaking, not the app. */
(() => {
  if (window.top === window.self) { location.replace('index.html#' + location.pathname.split('/').pop() + location.search); return; }
  document.documentElement.classList.add('in-phone'); document.write('<link rel="stylesheet" href="in-frame.css">'); // written, so that nothing is shown before it is there

  /* what the visitor did. It travels from page to page in the phone's own name, and stays for the day where the browser keeps things */
  const KEY = 'wyrd-demo', today = new Date().toDateString(), read = (get) => { try { const k = JSON.parse(get()); return k && k.day === today ? k : null; } catch { return null; } };
  let did = read(() => window.name) || { ...read(() => localStorage.getItem(KEY)), day: today, since: Date.now() };
  /* where Back leads from an app: to the screen it was opened from, as far down as it was */
  const here = location.pathname.split('/').pop() + location.search, app = here.startsWith('app.html'), from = did.last || 'home.html', y = did.stood && from === here ? did.y : 0;
  if (app) did.stood = 1; else { did.last = here; delete did.stood; }
  const keep = () => { window.name = JSON.stringify(did); const { since, fresh, last, stood, y, ...rest } = did; try { localStorage.setItem(KEY, JSON.stringify(rest)); } catch { /* then only for this visit */ } };
  keep();
  if (!app) addEventListener('click', () => { did.y = scrollY; keep(); }, true);
  const tell = (word) => parent.postMessage({ wyrd: word }, '*');              // frame.js listens
  addEventListener('pointerdown', () => tell('touch'), true); addEventListener('keydown', () => tell('touch'), true);
  window.DEMO = { get did() { return did; }, from, tell, done(what) { did[what] = Date.now(); did.fresh = what; if (did.checks) delete did.checks[what === 'gym' ? '01' : '03']; keep(); }, again() { did = { day: today, since: Date.now() }; keep(); location.replace('home.html'); } };

  /* the project board: the picture, its two colours, where its key leads, and what the key says */
  const BOARD = [['phone', '#3a0810', '#ff5a4c', 'home.html', 'Go to its first screen'], ['bell', '#ffcc00', '#221100', 'app.html?ch=01', 'Open Gym'], ['jar', '#00bb66', '#03160d', 'app.html?ch=02', 'Open Finance'], ['cube', '#86d8ff', '#0c1240', 'app.html?ch=03', 'Open Minecraft'], ['hat', '#161226', '#5df2a4', 'app.html?ch=04', 'Open GRIMOIRE'],
    ['map1', '#a3245a', '#fff6df', 'app.html?ch=05', 'Open Bone Chalice'], ['party1', '#8866ff', '#0e0626', 'app.html?ch=06', 'Open Game Night'], ['tower', '#cfd6ea', '#132257', '../#vault', 'See The Vault'], ['files', '#ff9955', '#221155', '../#estate-memory', 'See Estate Memory'], ['translator1', '#88ddcc', '#16101c', 'app.html?ch=08', 'Open Builds', ['robot1', 'card1']]];
  if (here.startsWith('projects')) document.write('<link rel="stylesheet" href="apps.css">');

  const ENGLISH = { 本部: 'Headquarters', 緊急: 'Emergency', 待機: 'Standing by', 番組表: 'TV guide', 朝報: 'Morning news', 設定: 'Settings', 掲示: 'Notice board', 鍛錬: 'Training', 財務: 'Finances', 魔導書: 'Book of spells', 魔: 'Magic', 組: 'Team', 部室: 'Clubroom', 情報: 'Information',
    建造: 'Construction', 食事: 'Meals', 定時放送: 'Regular broadcast', 緊急放送: 'Emergency broadcast', 放送休止: 'Off the air' };

  addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('screen'), page = location.pathname.split('/').pop().replace('.html', ''), ask = new URLSearchParams(location.search), standby = ask.get('view') === 'standby';
    if (!root || !window.Wyrd) return;                                         // app.html has its own script
    const $ = (s) => root.querySelector(s), later = (ms, f) => setTimeout(f, ms);

    /* The app draws a screen from the readings. This asks it to draw again: with other readings, and by day also at night, or half of the visitors would find it off the air */
    let mine = false;
    const paint = (as = did) => {
      mine = true;
      const all = () => [...root.querySelectorAll('a, button')], at = all().indexOf(document.activeElement), now = new Date(), feed = Wyrd.readFeed(window.WYRD_FEED = window.DEMO_FEED(as), now), how = { night: false, forceStandby: standby };
      if (page === 'signal') Wyrd.signal(root, now, feed, ask.get('ch'), how); else Wyrd[page](root, now, feed, how);
      if (at >= 0) all()[at]?.focus({ preventScroll: true });
    };
    const dress = () => {
      // left out where the title under it already says the same
      const row = $('.kanji-row'), title = $('h1').textContent.toLowerCase(), say = (s, cls) => { const t = ENGLISH[row.querySelector(s).textContent]; return t && t.toLowerCase() !== title ? `<span class="${cls}">${t}</span>` : ''; };
      row.insertAdjacentHTML('afterend', `<p class="en mono">${say('.kanji', 'big')}${say('.side [lang]', 'small')}</p>`);
      // two of the app's words in plain ones, next to them: the order of the day, and a reading that came back old
      const plain = (at, words) => at?.insertAdjacentHTML('afterend', `<span class="demo-plain">${words}</span>`);
      plain($('a.directive .label > :first-child'), 'today’s one job'); for (const b of root.querySelectorAll('.tile .s-stale + b')) plain(b, 'old news');
      for (const a of root.querySelectorAll('a[target]')) a.removeAttribute('target');   // the apps' stand-ins open in the phone
      if (did.gym && did.server && page === 'home' && root.dataset.mode === 'standby') $('.directive').insertAdjacentHTML('afterend', '<button type="button" class="demo-key" data-again>Start the day over</button>');
      if (page === 'signal' && $('.cells')) $('.cells').insertAdjacentHTML('afterend', `<p class="demo-word" role="status">${why(ask.get('ch'))}</p><button type="button" class="demo-key" data-check>${did.checks?.[ask.get('ch')] ? 'Check it again' : 'Check it now'}</button>`);
      $('[data-check]')?.addEventListener('click', check);
      $('main .example').insertAdjacentHTML('afterend', '<a class="demo-key" href="../#wyrd" target="_parent">Back to the site</a>');
      $('[data-again]')?.addEventListener('click', DEMO.again);
      if (page === 'projects') board();
    };
    /* the board: ten pictures. One that is pressed opens under itself: the app's own line about it, and the key */
    const board = () => {
      const stack = $('.stack'), cards = [...stack.children], more = document.createElement('div'); more.className = 'demo-more'; more.id = 'demo-more'; stack.classList.add('demo-board');
      const open = (i, now) => {
        const was = did.tile; did.tile = i; keep(); cards.forEach((c, k) => c.firstChild.setAttribute('aria-expanded', k === i)); if (i < 0) return more.remove();
        const [, , , to, word] = BOARD[i], line = cards[i].dataset.line; more.innerHTML = `<p class="pline">${line}</p>${to ? `<a class="demo-key" href="${to}"${to.startsWith('../') ? ' target="_parent"' : ''}>${word}</a>` : '<p class="demo-word">It has no screen of its own.</p>'}`;
        more.style.setProperty('--at', i && i % 2 === 0 ? '75%' : '25%'); cards[i].after(more); if (!now) return; more.classList.remove('demo-in'); void more.offsetWidth; more.classList.add('demo-in'); if (was !== i) more.scrollIntoView({ block: 'nearest' });
      };
      cards.forEach((card, i) => {
        const [pic, ground, ink, , , also = i ? [] : ['star', 'coin', 'clock', 'lens', 'lock']] = BOARD[i], tile = document.createElement('button'), [num, name, ja, line] = card.children; tile.type = 'button'; tile.className = 'demo-tile'; tile.style.cssText = `--g: ${ground}; --i: ${ink}; --n: ${i}`; tile.setAttribute('aria-controls', 'demo-more');
        tile.innerHTML = `<span class="demo-shot"><i class="px px-${pic}"></i>${also.map((p) => `<i class="px px-${p}"></i>`).join('')}</span>`; tile.firstChild.append(ja, num); tile.append(name); card.dataset.line = line.innerHTML; card.replaceChildren(tile); if (i && also.length) card.classList.add('demo-wide'); tile.addEventListener('click', () => open(did.tile === i ? -1 : i, true));
      });
      if (did.tile >= 0) open(did.tile); if (!dressed && !y) stack.classList.add('demo-tune'); dressed = true;
    };
    let dressed = false;
    /* one channel's screen: why it says what it says, and a key that does what the hub never does by itself */
    const clock = (t) => new Date(t).toTimeString().slice(0, 5), why = (n) => {
      const mine = did.checks?.[n], since = mine || (n === '01' ? did.gym : n === '03' ? did.server : 0);
      if (n === '03' && !did.server) return mine ? `You checked it at ${clock(mine)} and got no answer. Somebody has to wake it.` : 'The check ran and got no answer.';
      if (since) return `${mine ? 'You checked it' : 'It was checked'} at ${clock(since)}. Good for a day.`;
      return { '01': Date.now() < did.since + window.DEMO_FEED.gone ? 'Its last check turns a day old in a moment.' : 'Its last check is a day old, so it no longer counts.', '02': 'The check ran, but the app last answered two days ago.', '04': 'Checked 26 minutes ago. Good for a day.', '05': 'Its last check is three days old. After one day it stops counting.',
        '08': 'Checked 41 minutes ago. Good for a day.', '06': 'Its last check is dated tomorrow. I broke it on purpose, and the hub won’t count it.', '07': 'Nobody has ever checked it.' }[n];
    };
    const check = () => {
      const n = ask.get('ch'), cells = $('.cells'); if (cells.classList.contains('demo-wait')) return; cells.classList.add('demo-wait');
      later(420, () => { did.checks = { ...did.checks, [n]: Date.now() }; keep(); paint(); $('.cells').classList.add('demo-hit'); });
    };
    const rests = () => standby || !!(did.alarm ? did.server : did.gym);        // it stands by for a reason, and not because of the hour
    new MutationObserver(() => { const again = root.dataset.mode === 'standby' && !rests() && !mine; mine = false; if (again) paint(); else if (!$('.demo-key[target]')) dress(); }).observe(root, { childList: true });
    const hit = (n) => $(`.tile[href$="ch=${n}"]`)?.classList.add('demo-hit'), cut = (...more) => root.classList.add('demo-cut', ...more);

    const eight = (ms) => {                                                      // all eight report, which takes some checking: a wave goes over them, once
      if (did.full || $('.tile .s-none') || !did.checks?.['07']) return; did.full = 1; keep();
      later(ms, () => { paint(); root.querySelectorAll('.tile').forEach((t, i) => { t.style.animationDelay = `${i * 90}ms`; t.classList.add('demo-hit'); }); });
    };

    const fresh = page === 'home' && did.fresh, order = { gym: '01', server: '03' };
    paint(fresh ? { ...did, [fresh]: 0 } : did); if (y && !fresh) { const down = () => scrollTo(0, y); requestAnimationFrame(down); addEventListener('pageshow', down, { once: true }); } // the app goes to its top when it is shown, and this comes after it
    if (page !== 'home' || standby) return;
    if (fresh) {                                                                 // back from the app: the order is crossed out, and then the station stands by. Without an order for it, only its channel changes
      const told = $(`.directive[href$="ch=${order[fresh]}"]`); delete did.fresh; keep();
      if (told) later(450, () => { told.classList.add('demo-struck'); tell('done'); }); later(told ? 1500 : 450, () => { paint(); if (told) cut(); hit(order[fresh]); eight(2000); });
    } else eight(500);
    const left = did.since + window.DEMO_FEED.gone - Date.now();
    if (!did.gym && left > 0) later(left + 40, () => { paint(); hit('01'); tell('old'); });   // the gym's check is a day old now
    if (did.gym && !did.alarm && !did.server) later(fresh ? 6500 : 4000, () => { did.alarm = 1; keep(); paint(); cut(); hit('03'); }); // and then the Minecraft server needs somebody
  });
})();
