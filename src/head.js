// Runs before anything is drawn, and stands in front of the stylesheet in src/page.html: behind it, it would have to wait for it. How big is one pixel of the art here, and is this a television or a plain page?
(() => {
  const root = document.documentElement, args = new URLSearchParams(location.search), plain = args.has('plain');
  // --dot  one pixel of the art: a whole number of the screen's own pixels, so every edge is sharp.
  //        A tall screen is at least 125 of them across, a wide one 320, and what a channel needs in height always fits.
  // --half a pixel of the small type, again whole.   --m the margin on the left, on the grid, and --e what is left over on the right.
  // --high how tall a key is: whole dots, and never less than a finger needs.   --mid, --out what is before and after the ✕ or the arrow in one.
  // data-say  how much of a channel's reason is read under its picture, on a phone: all of it (3), without its last part (2), only its first sentence (1), nothing (0).
  //           The picture comes first: the strip gives up its air where the picture would get less than 152 dots, the last part where it would get less than 144, the rest at 136.
  window.PTfit = () => {
    const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;width:0;height:100vh;height:100svh;visibility:hidden'; root.append(probe);
    const w = root.clientWidth || innerWidth, h = probe.offsetHeight || innerHeight, r = devicePixelRatio || 1, set = (k, v) => root.style.setProperty(k, `${v}px`); probe.remove();
    const wide = w / h >= 0.9, reel = !root.classList.contains('plain') && h >= (wide ? 320 : 460), whole = (px, dot) => Math.ceil(px / dot - 0.001), foot = (dot) => Math.max(wide ? 13 : 18, whole(34, dot)), low = wide && reel && h < 460; // low: a phone on its side
    let px = Math.max(1, Math.floor((wide ? Math.min(w / 320, reel && !low ? h / 189 : 9) : Math.min(w / 125, reel ? h / 206 : 9)) * r + 0.02));
    while (low && px > 1 && (144 + Math.max(24, whole(54, px / r)) + foot(px / r)) * px / r > h) px--; // the picture, its strip and the dial, each as low as it goes
    const dot = px / r, half = Math.max(1, Math.floor(px / 2)) / r, col = wide ? 284 : 111, high = Math.max(wide ? 13 : 16, whole(44, dot)), mid = Math.floor((high - 9) / 2), m = Math.max(3, Math.floor((w / dot - col) / 2)) * dot;
    set('--dot', dot); set('--half', half); set('--m', m); set('--e', Math.max(3 * dot, w - m - col * dot)); set('--high', high * dot); set('--mid', mid * dot); set('--out', (high - 9 - mid) * dot); set('--dial', foot(dot) * dot);
    root.classList.toggle('reel', reel); root.classList.toggle('low', low);
    const type = Math.min(18, Math.max(15, 5 * dot)), lead = Math.max(24, 9 * dot) * (col * dot < 290 ? 2 : 1), lines = (pic, air) => Math.floor((h - (foot(dot) + high + pic + air) * dot - lead) / (type * 1.4) + 0.01), tight = !wide && reel && lines(152, 18.5) < 4; // 18.5 and 11.5 dots: what .third has around and between its words in src/base.css
    const fits = (pic, n) => wide || !reel || lines(pic, tight ? 11.5 : 18.5) * Math.floor(col * dot / type / 0.475) > n; root.classList.toggle('tight', tight); root.dataset.say = low ? 0 : fits(144, 155) ? 3 : fits(136, 118) ? 2 : fits(136, 74) ? 1 : 0; return { w, h, dot, half, wide, reel };
  };
  if (plain) { root.classList.add('plain'); return PTfit(); } root.classList.add('js'); PTfit();
  if (location.hash === '#mylife') try { history.replaceState(null, '', '#wyrd'); } catch { location.hash = 'wyrd'; } // that channel's name until December 2026. Links to it still arrive
  const there = location.hash.length > 1; root.classList.add(there ? 'there' : 'front'); // where the reader comes in; src/engine.js takes the class away
  const early = (href, as) => { const l = document.createElement('link'); l.rel = 'preload'; l.as = as; if (as === 'font') l.crossOrigin = ''; l.href = href; document.head.append(l); };
  if (there) { early('fonts/archivo-var.woff2', 'font'); early('sets.js', 'script'); } // the first screen can do without the typeface for reading and the channels' scripts, a channel can't
  try { if (localStorage.getItem('primetime-still')) root.classList.add('still'); } catch { /* "Motion off" from the last visit, where the browser remembers */ }
  const back = /back/.test((performance.getEntriesByType('navigation')[0] || {}).type), calm = root.classList.contains('still') || !matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if (!calm && !there && !args.has('still') && !back && root.classList.contains('reel') && !root.classList.contains('low')) { root.classList.add('boot'); for (const f of /*NIGHT*/[]) early(f, 'image'); } // the set switches on, once, for somebody who arrives at the front door. Its room is asked for now, not when the stylesheet has come
})();
