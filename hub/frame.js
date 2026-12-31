/* The page around the hub. It fits everything to whole pixels, puts the real hub (home.html and its other screens) into
   the phone, and works what stands around it. An address such as ./#signal.html?ch=01 opens that screen. What the demo does
   inside the phone is in in-frame.js. */
(() => {
  const root = document.documentElement, $ = (s) => document.querySelector(s), px = (k, v) => root.style.setProperty(k, `${v}px`); root.classList.add('js');
  try { if (localStorage.getItem('primetime-still')) root.classList.add('still'); } catch { /* "Motion off" on the site counts here too, where the browser remembers */ }

  // --dot, --half, --high: the same sums as src/head.js. --sw, --sh: the phone's screen, whole dots. --s: how much larger
  // than life the hub is in it, a whole or a half step. frame.css asks the same questions about the window.
  const fit = () => {
    const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;width:0;height:100vh;height:100svh;visibility:hidden'; root.append(probe);
    const w = root.clientWidth || innerWidth, h = probe.offsetHeight || innerHeight, r = devicePixelRatio || 1, wide = w / h >= 0.9, bar = w < 640 || (!wide && w < 700), tablet = !wide && !bar, low = wide && !bar && h < 460; probe.remove();
    const p = Math.max(1, Math.floor((tablet ? Math.min(w / 190, h / 250) : wide ? Math.min(w / 320, low || bar ? 9 : h / 189) : Math.min(w / 125, h / 206)) * r + 0.02)), dot = p / r, up = (v) => Math.ceil(v / dot - 0.001);
    const high = Math.max(wide ? 13 : 16, up(44)), key = Math.max(13, up(44)), tall = Math.floor(h / dot) - 12 - 10 - 4 - (key + 6) - (tablet ? 36 : 0); // a tablet has the name above the phone
    let s = 3; while (s > 1 && (tall * dot / s < 620 || up(390 * s) + 18 > 0.45 * w / dot)) s -= 0.5;
    const sw = up(390 * s) * dot, sh = low ? h : Math.min(tall, up(844 * s)) * dot;
    px('--dot', dot); px('--half', Math.max(1, Math.floor(p * (tablet ? 3 / 8 : 1 / 2))) / r); px('--high', high * dot); px('--mid', Math.floor((high - 9) / 2) * dot); px('--press', key * dot); px('--sw', sw); px('--sh', sh); px('--iw', sw / s); px('--ih', sh / s); root.style.setProperty('--s', s);
    root.classList.remove('snug'); if ($('.say')?.offsetHeight > h - 12 * dot + 1) root.classList.add('snug'); // too many words for the window at this size: the three big ones go small
    for (const k of document.querySelectorAll('.bar .key:not(.x)')) { // the key's edge and its word on whole pixels, as src/engine.js seats them
      if (!k.offsetWidth) continue; k.classList.add('bare'); const word = k.getBoundingClientRect().width; k.classList.remove('bare');
      const all = k.id ? high * dot : up(word + 10 * dot) * dot, left = Math.round((all - word) / 2 * r) / r; k.style.setProperty('--l', `${left}px`); k.style.setProperty('--r', `${all - word - left}px`);
    }
  };
  fit(); addEventListener('resize', fit);

  addEventListener('DOMContentLoaded', () => {
    const page = () => (/^#((?:home|guide|signal|brief|projects|settings|app)\.html(?:\?[\w=&]*)?)$/.exec(location.hash) || [])[1] || 'home.html';
    const hub = document.createElement('iframe'), what = $('#what'), notes = $('#notes'), hour = new Date().getHours();
    hub.title = 'Wyrd, running'; hub.src = page(); hub.addEventListener('load', () => root.classList.add('on'), { once: true }); $('.view').append(hub);
    addEventListener('hashchange', () => hub.contentWindow.location.replace(page()));
    const go = (to) => { hub.contentWindow.location.href = to; };
    $('.home').addEventListener('click', () => go('home.html'));
    for (const t of document.querySelectorAll('dt[data-go]')) { // a word on the left, and the phone shows where it stands
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t.textContent; t.replaceChildren(b); b.addEventListener('click', () => { if (root.classList.contains('open')) { open(false); hub.focus(); } go(t.dataset.go); });
    }
    $('.late').hidden = hour >= 6 && hour < 22;

    const wear = () => { let a; try { a = localStorage.getItem('wyrd.accent'); } catch { /* no memory here: it stays red */ } root.dataset.accent = a || 'red'; };
    wear(); addEventListener('storage', wear); // the phone wears the colour picked in the hub's own settings

    // on a phone the words wait behind a key; on a wide window they stand beside the phone
    const open = (yes) => { root.classList.toggle('open', yes); what.setAttribute('aria-expanded', yes); what.classList.toggle('x', yes); what.classList.toggle('key', !yes); }; // ? becomes the site's ✕
    what.addEventListener('click', () => { hush(); open(!root.classList.contains('open')); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open')) { open(false); what.focus(); } });
    // what the hub says (in-frame.js): touched, or a check that has just got too old
    const hush = () => root.classList.remove('hello', 'old'); let bye = setTimeout(hush, 5200);
    addEventListener('message', (e) => {
      const word = e.source === hub.contentWindow && e.data?.wyrd;
      if (word === 'touch') { hush(); if (root.classList.contains('open')) open(false); }
      if (word === 'old') { root.classList.add('old'); clearTimeout(bye); bye = setTimeout(hush, 5000); }
    });
    if (!/app\.html/.test(location.hash)) root.classList.add('hello'); // the small apps say what they are themselves
    fit(); document.fonts.ready.then(fit);
  });
})();
