/* A stand-in for each app behind the hub (?ch=01 to 07, and chat). None of the real ones is here, so each of these is a small one that
   does something: log a workout, share out coins, watch a film, ask the memory, spin a shelf, let two agents work, swap a meal, say yes.
   All of it is made up. What was done with the first and the third is kept by in-frame.js, because the hub asks for them.
   Each app below: its name, the line under it, ground and ink, the picture, what stands under it, and what happens. The things in the
   pictures are on apps.png (src/art/hub-apps.py draws them); the films are drawn here. */
(() => {
  const app = document.getElementById('app'), root = document.documentElement, did = DEMO.did;
  const $ = (s) => app.querySelector(s), $$ = (s) => [...app.querySelectorAll(s)], wait = (ms) => new Promise((k) => setTimeout(k, ms)), time = (t) => new Date(t).toTimeString().slice(0, 5);
  const calm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('mylife.motion') === 'reduced'; } catch { return false; } })();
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

    /* ── a television, and a shelf of films to slide along ── */
    '03': { name: 'Jellyfin', line: 'Mine only plays at home. Turn this one on.', ground: '#1128d6', ink: '#ffffff',
      picture: `<div class="set">${px('ears')}${px('tv')}<canvas width="78" height="44" aria-hidden="true"></canvas></div><div class="films" role="group" aria-label="The shelf">${[['Roof cat', 36, 22], ['Tin boat', 31, 24], ['Far rocket', 22, 24], ['Snow train', 35, 24], ['Low drums', 1, 22]].map(([name, x, y]) => `<button type="button" aria-pressed="false" data-x="${x}" style="--cy: ${y}"><span><canvas width="38" height="44"></canvas></span><b>${name}</b></button>`).join('')}</div>`,
      run() {
        const LINES = ['Every night, the same roof.', 'One boat, one gull, no hurry.', 'Nine months out. One seat.', 'The last train over the pass.', 'Eight songs for a late drive.'];
        const films = $$('.films button'), tube = $('.set canvas').getContext('2d'); let now = 0, f = 0, on = false, held = false, cut = 0;
        films.forEach((b, i) => { const c = b.querySelector('canvas').getContext('2d'); c.translate(-b.dataset.x, 0); FILMS[i](brush(c), 6); });
        const draw = () => {
          const { r } = brush(tube); if (!on) return;
          if (cut > 0 && !calm) {                                                // a set warming up: a line, a field, the test card. Another film: the line only
            const k = cut--; r(0, 0, 78, 44, '#0a0712'); if (k > 7) return r(20, 21, 38, 2, '#ffffff'); if (k > 5) return r(0, 21, 78, 2, '#ffffff'); if (k > 4) return r(0, 0, 78, 44, '#ffffff');
            if (k > 1) return ['#fff6df', '#ffcc00', '#33ccff', '#00bb66', '#ff3388', '#cc1111', '#3355ff'].forEach((c, i) => r(i * 11, 0, 12, 44, c)); return r(0, 21, 78, 2, '#ffffff');
          }
          FILMS[now](brush(tube), f); if (calm) return; if (!held) f++; else { r(33, 15, 5, 14, '#fff6df'); r(41, 15, 5, 14, '#fff6df'); }
        };
        const show = (i) => {
          held = on && i === now && !held && !calm; if (i !== now || !on) { now = i; f = calm ? 6 : 0; cut = on ? 1 : 9; } if (!on) turn(true);
          films.forEach((b, k) => b.setAttribute('aria-pressed', k === now && !held)); say(held ? 'Paused.' : LINES[now]); draw();
          films[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
        };
        const turn = (told) => { on = true; $('.set').classList.add('on'); if (!did.jellyfin) { DEMO.done('jellyfin'); DEMO.tell('done'); } keys(back, see('The Vault', 'vault')); if (!told) { cut = 9; films[0].setAttribute('aria-pressed', true); say('It’s on. Pick something.'); draw(); } };
        films.forEach((b, i) => b.addEventListener('click', () => show(i))); setInterval(draw, 125);
        if (did.jellyfin) { turn(); cut = 0; say(`On since ${time(did.jellyfin)}. Pick something.`); draw(); } else keys(['Turn it on', () => turn()], back);
      } },

    /* ── a wall of drawers. A question goes through it, and one drawer has the answer ── */
    '04': { name: 'Memory', line: 'Mine knows my projects. Ask this one.', ground: '#ff9955', ink: '#221155',
      picture: `<div class="wall" aria-hidden="true">${times(9, (y) => `<div>${times(7, (x) => px('drawer', `style="--i: ${x + (8 - y)}"`))}</div>`)}</div><div class="pulled" hidden>${px('drawer-in')}<i class="note"></i>${px('drawer-front')}</div>${px('lock', 'hidden')}`,
      under: '<div class="asks" role="group" aria-label="Three questions"></div>',
      run() {
        const ASKS = [['Who checks the work?', 'A second agent, never the builder.', 'house-rules.md'], ['When does the hub sleep?', 'From ten at night until six.', 'hub.md'], ['What’s in the diary?', 'Private folders never go in.', 'memory-exclude.txt']];
        const asks = $('.asks'), wall = $('.wall'), pulled = $('.pulled'), lock = $('.px-lock'); let busy = false;
        const slip = (words, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = words; b.addEventListener('click', f); return b; };
        const list = (at = -1) => { pulled.hidden = lock.hidden = true; say(APPS['04'].line); asks.replaceChildren(...ASKS.map((q, i) => slip(q[0], () => ask(i)))); if (at >= 0) asks.children[at].focus(); };
        const ask = async (i) => {
          if (busy) return; busy = true; const [q, answer, file] = ASKS[i], held = asks.contains(document.activeElement); say(q); asks.dataset.asked = i; asks.children[i].classList.add('asked');
          again(wall, 'rattle'); await wait(calm ? 0 : 620); if (i < 2) { pulled.hidden = false; pulled.style.setProperty('--at', i ? 1 : -1); } else lock.hidden = false; await wait(calm ? 0 : 420);
          const card = document.createElement('p'); card.className = 'card'; card.innerHTML = `<b>${file}</b><span>${answer}</span>`; card.setAttribute('role', 'status');
          asks.replaceChildren(card, slip('Ask something else', () => list(i))); if (held) asks.lastChild.focus({ preventScroll: true }); busy = false;
        };
        list(); keys(see('Estate Memory', 'estate-memory'), back); wall.classList.add('rattle');
      } },

    /* ── a shelf that turns under a lamp: four things, one at a time ── */
    '05': { name: 'Builds', line: 'My shelf of small tools. This one translates, live.', ground: '#88ddcc', ink: '#16101c',
      picture: `<canvas class="light" width="92" aria-hidden="true"></canvas>${px('lamp')}<div class="things">${['translator', 'party', 'map', 'console'].map((t) => `<button type="button" class="thing" data-t="${t}">${px(`${t}1`)}</button>`).join('')}</div><div class="board"><button type="button" class="turn" data-by="-1" aria-label="The one before"><i></i></button><b></b><button type="button" class="turn fwd" data-by="1" aria-label="The next one"><i></i></button></div>`,
      run() {
        const next = see('Up next', 'workbench'), THINGS = [['Live Translator', 'An iPhone widget. It starts a live translation.', see('Live Translator', 'live-translator')], ['Party games', 'Six games for one phone. It goes around the table.', next], ['Living map', 'For my D&D group. The fog lifts as they explore.', next], ['Game console', 'Not built yet. The screen will sit in its lid.', next]];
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

    /* ── a board, one agent that builds and one that checks ── */
    '06': { name: 'Room', line: 'Mine ran on my PC. Here, tap a job.', ground: '#33ccff', ink: '#0a1838',
      picture: `<div class="cork">${['To do', 'Check', 'Done'].map((w, i) => `<div class="col"><b>${w}</b>${i ? '' : [['Icon', 'star'], ['Clock', 'clock'], ['Find', 'lens']].map(([j, p]) => `<button type="button" class="job">${px(p)}${j}</button>`).join('')}</div>`).join('')}</div><div class="crew" aria-hidden="true">${px('builder')}${px('checker')}</div>`,
      run() {
        const [todo, check, done] = $$('.col'), builder = $('.px-builder'), checker = $('.px-checker'), jobs = $$('.job'); let busy = false, n = 0;
        const look = (at) => { for (const who of [builder, checker]) { const a = who.getBoundingClientRect(), b = at.getBoundingClientRect(), dx = b.left + b.width / 2 - a.left - a.width / 2; who.style.setProperty('--ex', Math.abs(dx) < 24 ? 0 : Math.sign(dx) * 2); who.style.setProperty('--ey', -1); } };
        const work = async (job) => {                                            // built, then checked by the other one. The second job fails its check once
          const word = job.textContent, fails = ++n === 2, build = async () => { say(`${word} is being built.`); look(job); builder.classList.add('busy'); await wait(620); builder.classList.remove('busy'); move(job, check); look(job); say('The other one checks it.'); checker.classList.add('busy'); await wait(780); checker.classList.remove('busy'); };
          await build(); if (fails) { say('Not good enough. Back it goes.'); job.classList.add('no'); await wait(900); job.classList.remove('no'); move(job, todo); await wait(360); await build(); }
          move(job, done); look(job); job.setAttribute('aria-disabled', true); say(`${word} is done.`); await wait(420);
        };
        const end = () => { if (jobs.some((j) => j.parentNode !== done)) return; say('The builder never checks its own work.'); stamp('All checked'); again(app, 'over'); keys(see('Common Room', 'common-room'), back); };
        const one = async (j) => { if (busy || j.parentNode === done) return; busy = true; await work(j); busy = false; end(); };
        const all = async () => { if (busy) return; busy = true; for (const j of jobs) if (j.parentNode !== done) await work(j); busy = false; end(); };
        for (const j of jobs) j.addEventListener('click', () => one(j)); keys(['Let them work', all], back); wait(500).then(() => { if (!busy) look(jobs[1]); });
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

    /* ── an agent has one question, and nothing happens before the answer ── */
    chat: { name: 'Chat', line: 'Mine has real agents. This one has one question.', ground: '#8866ff', ink: '#0e0626',
      picture: `<div class="talk"><p class="says" aria-live="polite">${lines('The new clock works. A second agent checked it. Put it live?')}</p><p class="mine" hidden></p></div><div class="desk" aria-hidden="true">${px('builder')}</div>`,
      run() {
        const says = $('.says'), mine = $('.mine'), agent = $('.px-builder');
        const answer = (word, reply, line) => async () => {
          mine.textContent = word; mine.hidden = false; keys(see('Common Room', 'common-room'), back); says.innerHTML = '<i></i><i></i><i></i>'; says.classList.add('typing'); await wait(calm ? 0 : 900);
          says.classList.remove('typing'); says.innerHTML = lines(reply); again(says, 'said'); again(agent, 'busy'); say(line);
        };
        keys(['Yes', answer('Yes.', 'Done. The new clock is live.', 'Nothing goes live without my yes.')], ['Not yet', answer('Not yet.', 'Then it waits. Nothing changes.', 'Nothing goes live without my yes.')], back);
      } }
  };

  /* ── the films: 78 dots by 44, eight pictures a second ── */
  function brush(c) {
    const r = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const o = (cx, cy, k, f, foot = 99) => { for (let y = -k; y <= Math.min(k, foot); y++) { const w = Math.round(Math.sqrt((k + 0.4) ** 2 - y * y)); r(cx - w, cy + y, 2 * w + 1, 1, f); } };
    return { r, o };
  }
  const RIM = '#16101c', CREAM = '#fff6df', wrap = (v, n) => ((v % n) + n) % n;
  const FILMS = [
    ({ r, o }, f) => {                                                           // a cat on a roof, in front of the moon
      r(0, 0, 78, 44, '#182668'); r(0, 19, 78, 25, '#23358f'); [[6, 5], [17, 11], [27, 4], [36, 10], [72, 5], [67, 24], [12, 20], [31, 18]].forEach(([x, y], i) => { if ((f + i * 5) % 23 > 2) r(x, y, 1, 1, CREAM); }); if (f % 72 > 63) r(4 + (f % 72 - 64) * 5, 3 + (f % 72 - 64) * 2, 5, 1, CREAM);
      o(54, 16, 12, '#fff1a0'); o(46, 13, 2, '#ffdf7a'); o(61, 22, 2, '#ffdf7a'); r(62, 11, 2, 2, '#ffdf7a');
      [[0, 27, 9], [9, 31, 8], [17, 24, 10], [27, 29, 12], [39, 33, 9], [58, 31, 9], [67, 26, 11]].forEach(([x, y, w], b) => { r(x, y, w, 44, '#101a52'); for (let i = 0; y + 2 + i * 3 < 40; i++) for (let k = 0; k < (w - 2) / 3 - 0.4; k++) if ((b * 7 + i * 3 + k * 5 + (f >> 5)) % 5 < 2) r(x + 2 + k * 3, y + 2 + i * 3, 1, 1, '#ffcc00'); });
      for (let i = 0; i < 10; i++) r(32 - i * 2, 34 + i, 78, 1, i % 3 === 2 ? '#4a1430' : '#7a2c4a'); r(32, 34, 46, 1, '#b8557a'); r(67, 25, 7, 10, '#5a1c36'); r(66, 23, 9, 3, '#b8557a');
      const K = '#0a0712', t = [0, 1, 2, 1][(f >> 2) % 4]; r(50, 25, 9, 9, K); r(51, 22, 7, 3, K); r(49, 34, 11, 1, K); r(49, 16, 10, 7, K); r(50, 15, 8, 1, K); r(49, 13, 2, 3, K); r(57, 13, 2, 3, K); r(59, 32, 3, 2, K); r(61, 30 - t, 2, 3 + t, K); r(62, 27 - t, 2, 4, K); if (f % 38 > 1) { r(51, 18, 2, 2, '#88ff66'); r(55, 18, 2, 2, '#88ff66'); }
    },
    ({ r, o }, f) => {                                                           // a boat, the sun, one gull
      r(0, 0, 78, 8, '#e8475a'); r(0, 8, 78, 8, '#ff7a5c'); r(0, 16, 78, 9, '#ffac66'); o(20, 24, 10, '#fff1a0', 0); r(wrap(60 - (f >> 3), 110) - 24, 5, 20, 2, '#ff9a78'); r(wrap(66 - (f >> 3), 110) - 24, 3, 12, 2, '#ff9a78');
      r(0, 25, 78, 19, '#1f69ab'); r(0, 31, 78, 13, '#185590'); r(0, 38, 78, 6, '#114072'); for (let i = 0; i < 14; i++) r(wrap(i * 23 + (f >> 1) * (i % 2 ? 1 : -1), 90) - 6, 26 + i * 1.3, 5, 1, i % 3 ? '#4a9ad8' : '#7cc0f0'); [16, 11, 13, 7, 9, 4].forEach((w, i) => r(20 - w / 2 + ((f >> 2) + i) % 2, 25 + i * 2.6, w, 1, '#ffd98a'));
      const b = [0, 0, 1, 1][(f >> 2) % 4]; r(49, 9 + b, 1, 20, '#3a1c14'); for (let i = 0; i < 16; i++) { r(51, 11 + i + b, 1 + i * 0.75, 1, i > 12 ? '#d8cbb0' : CREAM); if (i > 2) r(48 - i * 0.55, 11 + i + b, i * 0.55, 1, '#ffd98a'); } r(49, 7 + b, 5, 2, '#cc1111');
      r(36, 29 + b, 27, 1, '#ff8a78'); r(37, 30 + b, 25, 2, '#cc1111'); r(39, 32 + b, 21, 2, '#8a0f08'); r(35, 34, 30, 1, '#7cc0f0'); const x = wrap(f, 130) - 14, y = 12 + [0, 0, 1, 1][(f >> 3) % 4]; if ((f >> 1) % 4 < 2) { r(x, y - 1, 2, 1, RIM); r(x + 2, y, 2, 1, RIM); r(x + 4, y - 1, 2, 1, RIM); } else { r(x, y + 1, 2, 1, RIM); r(x + 2, y, 2, 1, RIM); r(x + 4, y + 1, 2, 1, RIM); }
    },
    ({ r, o }, f) => {                                                           // a rocket, a long way out
      r(0, 0, 78, 44, '#150a44'); r(0, 30, 78, 14, '#1f1060'); for (let i = 0; i < 22; i++) { const s = i % 3 + 1; r(wrap(i * 31 - f * s, 84) - 3, (i * 17) % 43, s * 1.6, 1, s > 2 ? '#ffffff' : s > 1 ? '#a99cff' : '#5f4fc0'); }
      const X = wrap(66 - (f >> 3), 130) - 20; o(X, 11, 8, '#ff3388'); r(X - 7, 8, 15, 2, '#ff8ab8'); r(X - 6, 14, 13, 2, '#b01255'); r(X - 13, 11, 27, 1, '#ffd98a');
      const b = [0, 0, 1, 1][(f >> 2) % 4], L = [10, 14, 8, 12][f % 4]; r(22 - L, 22 + b, L, 6, '#ff5a1f'); r(22 - L * 0.6, 23 + b, L * 0.6, 4, '#ffcc00'); r(20, 13 + b, 9, 6, RIM); r(21, 14 + b, 7, 5, '#cc1111'); r(20, 31 + b, 9, 6, RIM); r(21, 31 + b, 7, 5, '#8a0f08');
      r(21, 18 + b, 30, 14, RIM); r(22, 19 + b, 29, 12, CREAM); r(22, 28 + b, 29, 3, '#c9bda2'); r(29, 19 + b, 3, 12, '#cc1111'); for (let i = 0; i < 6; i++) { r(51 + i * 1.6, 18 + i + b, 3, 14 - i * 2, RIM); r(50 + i * 1.6, 19 + i + b, 2.4, 12 - i * 2, i > 0 ? '#cc1111' : CREAM); } o(42, 24 + b, 4, RIM); o(42, 24 + b, 3, '#33ccff'); r(40, 22 + b, 2, 1, '#ffffff');
    },
    ({ r, o }, f) => {                                                           // a train in the snow
      r(0, 0, 78, 44, '#101a52'); o(12, 9, 4, '#fff1a0'); for (let m = 0; m < 4; m++) { const x = wrap(m * 34 - f / 4, 136) - 30; for (let i = 0; i < 18; i++) r(x - i, 14 + i, 2 * i + 1, 1, i < 5 + (m % 2) ? '#dfeaff' : '#2c3f94'); }
      r(0, 30, 78, 14, '#c4d6ff'); r(0, 30, 78, 1, '#ffffff'); for (let i = 0; i < 5; i++) { const x = wrap(i * 23 - f, 115) - 14; for (let k = 0; k < 11; k++) r(x - (k % 4) - (k >> 2), 19 + k, 2 * ((k % 4) + (k >> 2)) + 1, 1, k % 4 === 0 ? '#ffffff' : '#1a6a5a'); }
      for (let i = 0; i < 5; i++) { const a = (f + i * 5) % 25; o(61 - a * 1.8, 14 - a * 0.4, 1 + (a >> 3), ['#ffffff', '#c4d6ff', '#7f93d8'][a >> 3 > 2 ? 2 : a >> 3]); }
      r(-2, 19, 37, 14, RIM); r(-2, 20, 36, 12, '#3355ff'); r(-2, 29, 36, 3, '#1a32b8'); r(-2, 18, 37, 2, '#ffffff'); for (let i = 0; i < 4; i++) { r(2 + i * 8, 22, 6, 5, RIM); r(3 + i * 8, 23, 4, 3, '#ffcc00'); } r(34, 30, 6, 2, RIM);
      r(39, 17, 12, 16, RIM); r(40, 18, 10, 14, '#cc1111'); r(38, 15, 14, 3, RIM); r(39, 15, 12, 1, '#ffffff'); r(42, 20, 6, 5, RIM); r(43, 21, 4, 3, '#ffcc00'); r(50, 22, 18, 11, RIM); r(50, 23, 17, 9, '#cc1111'); r(50, 23, 17, 1, '#ff8a78'); r(50, 29, 17, 3, '#8a0f08'); r(59, 15, 5, 8, RIM); r(58, 14, 7, 2, RIM); r(60, 16, 3, 6, '#5a4c80'); r(67, 25, 3, 4, '#ffcc00'); r(67, 31, 6, 4, RIM); r(68, 32, 4, 2, '#8a7fa0');
      [2, 10, 20, 28, 43, 52, 61].forEach((x, i) => { o(x + 1, 34, i > 3 ? 3 : 2, RIM); r(x + 1 + (f % 2 ? -1 : 1), 34 + ((f >> 1) % 2 ? -1 : 1), 1, 1, CREAM); }); r(0, 38, 78, 1, '#5b6fb8'); for (let i = 0; i < 12; i++) r(wrap(i * 8 - f * 3, 96) - 6, 39, 3, 1, '#5b6fb8'); for (let i = 0; i < 20; i++) r(wrap(i * 37 - f * 2, 80) - 1, wrap(i * 13 + f, 44), 1, 1, '#ffffff');
    },
    ({ r, o }, f) => {                                                           // a record, and what is on it
      r(0, 0, 78, 44, '#ff5a1f'); r(0, 34, 78, 10, '#c93a0c'); r(2, 3, 36, 38, '#7a1f04'); r(1, 2, 36, 38, '#ffcc00'); r(1, 2, 36, 1, '#fff3b0'); o(19, 21, 16, RIM); o(19, 21, 13, '#2c2440'); o(19, 21, 12, RIM); o(19, 21, 9, '#2c2440'); o(19, 21, 8, RIM); o(19, 21, 5, '#ff3388'); r(19, 21, 1, 1, CREAM);
      const a = (f % 16) / 16 * 6.283; for (const k of [7, 10, 14]) { r(19 + Math.cos(a) * k, 21 + Math.sin(a) * k, 1, 1, '#a99cff'); r(19 - Math.cos(a) * k, 21 - Math.sin(a) * k, 1, 1, '#a99cff'); } r(19 + Math.cos(a) * 3, 21 + Math.sin(a) * 3, 1, 1, CREAM); r(32, 4, 3, 3, RIM); r(33, 6, 1, 12, CREAM); r(31, 17, 3, 3, CREAM);
      [0, 3, 1, 5, 2, 6, 4].forEach((k, i) => { const h = 4 + (7 - (f + k * 3) % 8) * [2.6, 2, 3, 2.2, 3, 1.8, 2.4][i]; r(42 + i * 5, 34 - h, 4, h, i % 2 ? '#fff6df' : '#ffcc00'); r(42 + i * 5, 34 - h, 4, 1, '#ffffff'); }); r(42, 38, 34, 2, '#7a1f04'); r(42, 38, wrap(f / 6, 34), 2, CREAM);
    }
  ];

  const n = new URLSearchParams(location.search).get('ch'), id = APPS[n] ? n : '01', a = APPS[id];
  root.style.setProperty('--ground', a.ground); root.style.setProperty('--ink', a.ink); root.classList.toggle('rm', calm); document.title = `${a.name}, a stand-in`; app.dataset.app = id;
  app.innerHTML = `<h1>${a.name}</h1><p class="words" aria-live="polite">${lines(a.line)}</p><div class="picture">${a.picture}<b class="stamp" hidden></b></div>${a.under || ''}<div class="ways"></div>`; a.run();
})();
