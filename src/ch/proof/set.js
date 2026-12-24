// PROOF: the split-flap board. The page already shows the numbers; here the flaps get their size and learn to count: every row goes from its first test up to its last. All flaps of
// a row that change turn together, so what it shows is a number at every moment, and never a larger one than its own. When all rows lie still, the amber one says by itself
// why it isn't all of them. After that one row counts again now and then. A row that is tapped shows its command.
PT.set('proof', (() => {
  const DIGITS = '1234567890 ', BLANK = 10, QUICK = [1, 3], LAST = [1, 2, 3, 4, 0], FAST = 0.026, SLOW = 0.042, STOPS = [0.45, 0.7, 0.95, 1.2]; // a flap tips over (1), is seen from its edge (2), comes down (3), bounces (4), lies flat (0). Seconds: one of these at full speed, one of the last turn, and when each row has stopped
  const WHY = [['130', 'didn’t', 'pass', 1.2], ['62', 'need my', 'files', 1.9, 'need files', 'I left out'], ['68', 'need my', 'setup', 2.1, 'need my', 'own setup']], REST = 7; // the amber row: what it turns to, what it says beside its name on a phone, for how long, and what it says where there is room for two lines. REST: seconds without a move
  const half = (t) => t < 13 ? t - 1 : t - 2; // art.py: how high half a digit is on a flap of t dots
  let board = null, rows = [], busy = [], quiet = 0, amber = null, plan = [], rests = 0; // plan: what comes next, [seconds of stillness before it, what]
  // the largest flaps this screen has room for. t: half a flap, in dots
  function fit(pt) {
    const high = Math.floor(board.parentElement.clientHeight / pt.dot + 0.01); let first = 10, last = 22, lab = 0, gap = 1, t = Math.floor((high - 47) / 8);
    if (!pt.wide) { first = 8; last = 17; lab = 9; gap = 3; t = Math.floor((high - 84) / 8); if (t < 12) { lab = 8; gap = 2; t = Math.floor((high - 76) / 8); } }
    t = pt.clamp(t, first, last); let y = 0; for (let i = first; i < t; i++) y += 2 * half(i) + 4;
    board.dataset.size = pt.wide ? 'w' : t < 12 ? 's' : 'l'; for (const [k, v] of Object.entries({ t, k: half(t), y, lab, gap, c: Math.round(t / 3) })) board.style.setProperty(`--${k}`, v);
    for (const r of rows) snap(r, pt);
    for (const { back } of rows) { back.classList.remove('only'); back.classList.toggle('only', [...back.children].reduce((h, e) => h + e.offsetHeight, 0) + 2 * pt.dot > back.clientHeight); } // no room for both sentences: one of them
  }
  const snap = ({ em }, pt) => { em.style.width = ''; if (!pt.wide) em.style.width = `calc(${Math.ceil(em.getBoundingClientRect().width / pt.dot - 0.02)} * var(--dot))`; }; // so that its first letter stands on a whole dot
  const put = (c, a, b, f) => { if (c.a !== a) c.el.style.setProperty('--a', c.a = a); if (c.b !== b) c.el.style.setProperty('--b', c.b = b); if (c.f !== f) { c.f = f; if (f) c.el.dataset.f = f; else delete c.el.dataset.f; if (c.lead) c.lead.dataset.w = f % 4; } }; // lead: the empty flaps beside the board turn with the row's first
  // a row counts to its number in so many seconds: quickly at first, then test by test
  function count(row, secs) {
    const end = Number(row.text), n = Math.min(end, Math.round((secs - LAST.length * SLOW) / (QUICK.length * FAST))), at = new Set();
    for (let i = 1; i <= n; i++) at.add(n === end ? i : Math.round(end * (1 - (1 - i / n) ** 2))); turnTo(row, [...at].map((v) => String(v).padStart(4)));
  }
  function turnTo(row, texts) { row.li.classList.add('turns'); row.next = texts; row.now = null; row.wait = 0; if (!busy.includes(row)) busy.push(row); }
  function turn(row) { // one phase further, for all its flaps that change
    if (!row.now) { const text = row.next.shift(); row.step = 0; row.now = row.cells.filter((c, i) => { c.to = DIGITS.indexOf(text[i]); if (c.f && c.to === c.a) put(c, c.a, c.a, 0); return c.to !== c.a; }); }
    const order = row.next.length ? QUICK : LAST, f = order[row.step]; for (const c of row.now) put(c, c.to, f === 4 || f === 0 ? c.to : c.b, f); row.wait += order === LAST ? SLOW : FAST;
    if (++row.step < order.length) return 0; for (const c of row.now) put(c, c.to, c.to, c.f); const n = row.now.length; row.now = null; return n;
  }
  const say = (row, words, pt) => { row.says.forEach((e, i) => { e.textContent = words[i]; }); snap(row, pt); }, plate = (row, yes) => { row.li.classList.toggle('open', yes); row.a.setAttribute('aria-expanded', yes); };
  // the row turns to another number and says what it is; without one it goes back to its own
  function show(row, why, pt) {
    const { classList } = row.li; if (!why) { classList.remove('told'); say(row, row.words, pt); } classList.add('tells'); turnTo(row, [why ? why[0].padStart(4) : row.text]);
    row.then = () => { classList.toggle('tells', !!why); classList.toggle('told', !!why && why !== WHY[0]); say(row, !why ? row.words : pt.wide && why[4] ? why.slice(4) : why.slice(1), pt); };
  }
  const tell = (pt) => { plan = [...WHY, null].map((why, i) => [i ? WHY[i - 1][3] : 0.45, () => show(amber, why, pt)]); rest(pt); };
  const rest = (pt) => plan.push([REST, () => { if (++rests % 3) { count(rows[rests % 3 === 1 ? 3 : 0], 0.6); rest(pt); } else tell(pt); }]);
  function still(pt) { busy = []; plan = []; for (const r of rows) { r.li.classList.remove('turns', 'tells', 'told'); r.then = r.now = null; r.next = []; say(r, r.words, pt); r.cells.forEach((c, i) => { c.to = DIGITS.indexOf(r.text[i]); put(c, c.to, c.to, 0); }); } }
  function tap(row, pt) {
    const yes = !row.li.classList.contains('open'); if (amber.li.classList.contains('tells')) still(pt); plan = []; for (const r of rows) if (r !== row) plate(r, false);
    plate(row, yes); pt.sfx(yes ? 'thud' : 'tick'); if (pt.calm()) return; if (!yes) count(row, 0.6); rest(pt);
  }
  async function copy(b, pt) {
    const pre = b.closest('section').querySelector('pre'), word = (t) => { b.textContent = t; pt.seat(b); }, said = (t) => { word(t); clearTimeout(b.wait); b.wait = setTimeout(word, 1800, 'Copy'); };
    try { await navigator.clipboard.writeText(pre.textContent); said('Copied'); return; } catch { /* a page inside a frame may not be allowed to: select it and copy the old way */ }
    const r = document.createRange(), s = getSelection(); r.selectNodeContents(pre); s.removeAllRanges(); s.addRange(r); let done = false; try { done = document.execCommand('copy'); } catch { /* then it stays selected */ } said(done ? 'Copied' : 'Selected');
  }
  return {
    mount(el, pt) {
      board = pt.$('.board', el); rows = pt.$$('.board li', el).map((li) => ({ li, a: pt.$('a', li), back: pt.$('.back', li), em: pt.$('em', li), says: pt.$$('em span', li), then: null, now: null, next: [], step: 0, wait: 0, cells: pt.$$('.flaps i', li).map((e, i) => { const n = Number(e.style.getPropertyValue('--n')); e.append(document.createElement('u')); return { el: e, lead: i ? null : li, to: n, a: n, b: n, f: 0 }; }) }));
      for (const r of rows) { r.text = r.cells.map((c) => DIGITS[c.to]).join(''); r.words = r.says.map((e) => e.textContent); } amber = rows.find((r) => r.li.classList.contains('short'));
      fit(pt); new ResizeObserver(() => fit(pt)).observe(board.parentElement);
      for (const row of rows) {
        row.a.setAttribute('role', 'button'); plate(row, false); row.a.addEventListener('click', (e) => { e.preventDefault(); tap(row, pt); });
        row.a.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); tap(row, pt); } });
      }
      for (const b of pt.$$('[data-copy]', el)) b.addEventListener('click', () => copy(b, pt));
    },
    show(el, pt) { still(pt); if (!pt.calm()) for (const r of rows) for (const c of r.cells) put(c, BLANK, BLANK, 0); },
    land(el, pt) { if (pt.calm()) return; rests = 0; rows.forEach((r, i) => count(r, STOPS[i])); tell(pt); },
    frame(el, pt, { dt }) {
      if (!busy.length) { if (plan.length && !rows.some((r) => r.li.classList.contains('open')) && !pt.$('dialog[open]', el) && (plan[0][0] -= Math.min(dt, 0.1)) <= 0) plan.shift()[1](); return; }
      let ticks = 0; quiet -= dt;
      for (const r of [...busy]) {
        r.wait -= Math.min(dt, 0.1); while (r.wait <= 0 && (r.now || r.next.length)) ticks += turn(r); if (r.now || r.next.length) continue;
        busy = busy.filter((o) => o !== r); r.li.classList.remove('turns'); if (r.then) r.then(); r.then = null; pt.sfx('thud');
      }
      if (ticks && quiet <= 0) { quiet = 0.045; pt.sfx('tick'); }
    },
    leave(el, pt) { still(pt); for (const r of rows) plate(r, false); },
    hide(el, pt) { still(pt); for (const r of rows) plate(r, false); },
  };
})());
