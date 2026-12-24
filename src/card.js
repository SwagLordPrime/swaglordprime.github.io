// ── the first channel: SWAG, LORD, PRIME. Thirteen letters, thirteen doors ───────────────────────
const doors = $$('#card a.bar').map((el, i) => ({ el, i, path: $('path', el), svg: $('svg', el), c: all.find((c) => c.id === el.hash.slice(1)), size: 1, want: 1, own: 1, line: el.parentElement, m: 0.5 }));
const lines = [...new Set(doors.map((d) => d.line))].map((el) => { const l = { el, set: doors.filter((d) => d.line === el), y: 0, h: 0, tall: 0 }; for (const d of l.set) d.row = l; return l; });
const [LEFT, HOLE] = lines[1].set; // the L and the O she lies on
function layCard() { // three rows of whole pixels of the art; the strip takes what is left over
  const scene = all[0].scene, strip = $('.third', scene); for (const l of lines) { l.el.classList.remove('set'); l.el.style.height = ''; }
  const o = scene.getBoundingClientRect(); if (!o.height) return; strip.style.flex = 'none';
  const free = Math.floor((o.height - strip.getBoundingClientRect().height) / U + 0.01), side = Math.round(free * 0.31), tall = reel ? [side, free - side * 2, side] : [40, 40, 40]; strip.style.flex = '';
  lines[1].set.forEach((d, i) => { d.own = wide ? 1 : [1.34, 1, 0.87, 0.87][i]; }); // on a phone the L is wide enough for her head
  lines.forEach((l, i) => { l.el.classList.add('set'); l.el.style.height = `${tall[i] * U}px`; }); for (const l of lines) { const r = l.el.getBoundingClientRect(); l.y = r.top - o.top; l.h = r.height; l.tall = Math.round(r.height / U); }
  for (const d of doors) d.a = d.w = -1; rise(0, true);
  for (const l of lines) { l.pad = clamp(Math.round(W / U / l.set.length * 0.06), 2, 4); l.full = l.tall - l.pad * 2; [l.s, l.b] = weigh(Math.min(...l.set.map((d) => width(d))), l.full); } // one weight for a whole line, whatever its letters measure
  letters(0); const cat = wide ? { w: 114, h: 50, x: 24.5, y: 26, gap: 13, tail: [20, 5, 19] } : { w: 66, h: 38, x: 18.5, y: 20, gap: 3, tail: [10, 1, 9] }, ends = (d, w = width(d)) => [d.a + Math.floor((d.w - w) / 2), d.a + Math.floor((d.w + w) / 2)]; // how big she is, where her eyes are, how much of the foot of the L stays free, and how wide her tail is: the picture, and what is painted of it
  const [P, R, I, M] = lines[2].set, stem = ends(I, lines[2].s), from = ends(LEFT)[0] + lines[1].s + cat.gap, room = Math.round(LEFT.w * (wide ? 0.8 : 0.32)), [tw, t0, t1] = cat.tail; let best = null; // she lies on the edge of the row below, beside the stem of the L, or as much further along as it takes for her tail to hang beside the letters of PRIME and not on them
  for (const [l, r] of [[ends(R)[1] + (wide ? 3 : 1), stem[0] - 1], [stem[1] + 1, ends(M)[0] - 1]]) for (let s = 0; s <= room; s++) {
    const end = from + s + cat.w - tw, t = Math.round(clamp(clamp(end, l - t0, Math.max(l - t0, r - t1)), end - cat.w * 0.25, end)), miss = Math.max(0, l - t - t0) + Math.max(0, t + t1 - r), bad = miss * 9 + s + (end - t) * 0.8; if (!best || bad < best.bad) best = { bad, a: from + s, t };
  }
  lie.a = best.a; const drop = best.t - best.a, bed = $('.bed', scene); // a creature from an earlier visit has the free corner under the bowl of the P
  bed.style.left = `${Math.round((ends(P)[0] + lines[2].s + ends(R)[0]) / 2 - 17) * U}px`; bed.style.bottom = `${o.height - lines[2].y - lines[2].h}px`;
  star.style.setProperty('--x', `${lie.a * U}px`); star.style.setProperty('--tail', `${drop * U}px`); lie.ex = (lie.a + cat.x) * U; lie.ey = lines[1].y + lines[1].h - (cat.h - cat.y) * U; lie.on = true;
}
const width = (d) => Math.min(d.w - d.row.pad * 2, Math.round(d.row.full * 2.4)); // how wide its letter is
function rise(dt, now) { // the tiles change width, a whole pixel at a time
  bars = []; const across = Math.ceil(W / U - 0.01);
  for (const l of lines) {
    let sum = 0; for (const d of l.set) { d.size = now ? d.want : lerp(d.size, d.want, 1 - Math.exp(-dt * 9)); sum += d.size * d.own; }
    let x = 0, a = 0; l.set.forEach((d, i) => {
      x += d.size * d.own / sum * across; const end = i === l.set.length - 1 ? across : Math.round(x), w = end - a; if (a !== d.a || w !== d.w) { d.a = a; d.w = w; d.el.style.left = `${a * U}px`; d.el.style.width = `${w * U}px`; }
      bars.push({ x: a * U, w: w * U, y: l.y, h: l.h, c: d.c, i: d.i }); a = end;
    });
  }
}
let astir = 1; // for how many more seconds something about them may still be moving
function letters(dt = 0) { // they stand still, until a finger or a pointer comes near
  for (const d of doors) {
    const { tall, pad, full, s, b } = d.row, w = width(d); if (w < 6 || full < 6) continue;
    const mid = d.a + d.w / 2, near = clamp(1.15 - Math.abs(point.x * W / U - mid) / (W / U * 0.26)) * point.h, hand = clamp((point.y * H - d.row.y) / d.row.h, 0.1, 0.9); d.m = dt && d !== LEFT && d !== HOLE ? lerp(d.m, lerp(0.5, hand, near * 0.85), 0.22) : 0.5; // the two under her keep still
    const box = `0 0 ${d.w} ${tall}`, at = `translate(${Math.floor((d.w - w) / 2)} ${pad})`, path = glyph(d.c.letter, w, full, d.c.letter === 'I' ? s + (w - s) % 2 : s, b, clamp(d.m, 0.22, 0.78)); // only what changed is written
    if (box !== d.box) d.svg.setAttribute('viewBox', d.box = box); if (at !== d.at) d.path.setAttribute('transform', d.at = at); if (path !== d.d) d.path.setAttribute('d', d.d = path);
  }
}
for (const d of doors) {
  const open = () => { astir = 1.5; for (const o of doors) o.want = o.row !== d.row ? 1 : o === d ? 1.45 : 0.93; }, shut = () => { astir = 1.5; for (const o of doors) o.want = 1; };
  d.el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return; sign.done = true; if (d.want <= 1) open(); }); d.el.addEventListener('pointerleave', shut); d.el.addEventListener('focus', open); d.el.addEventListener('blur', shut);
  // a door gives way before it opens: its tile is down for at least an eighth of a second, however short the tap. The second click is this one's own, and that opens it
  let down = 0, going = false; const press = (yes) => d.el.classList.toggle('press', yes);
  d.el.addEventListener('pointerdown', (e) => { if (e.button) return; down = performance.now(); press(true); }); for (const e of ['pointercancel', 'pointerleave']) d.el.addEventListener(e, (e) => { if (!going && (e.type !== 'pointerleave' || e.pointerType === 'mouse')) press(false); }); d.el.addEventListener('dragstart', (e) => e.preventDefault()); addEventListener('pointerup', () => { if (d.el.classList.contains('press')) setTimeout(() => { if (!going) press(false); }, 90); });
  d.el.addEventListener('click', (e) => {
    if (going || calm.matches || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { going = false; setTimeout(press, 240, false); return; }
    e.preventDefault(); e.stopPropagation(); press(true); going = true; setTimeout(() => { if (going) d.el.click(); }, clamp(down + 130 - performance.now(), 0, 130)); down = Infinity;
  });
}

// Whose door is it? Somebody who has read one sign looks for the next. When the name stands three of them come out by themselves, one after the other, and that was it; whoever comes
// back sees three others. A finger, a key or a mouse on the letters, and the rest stay in
const SIGNS = [[0, 3, 11], [1, 6, 8], [2, 7, 10], [4, 9, 12]], sign = { turn: 0, t: 0, up: null, done: testing && !args.has('signs') };
function signs(dt) {
  const show = (d) => { if (sign.up === d) return; sign.up?.el.classList.remove('sign'); sign.up = d; d?.el.classList.add('sign'); };
  if (!all[0].live || root.classList.contains('boot') || calm.matches) { show(null); if (sign.t) { sign.t = 0; sign.turn++; sign.done = testing && !args.has('signs'); } return; }
  if (sign.done) return show(null); sign.t += dt; const s = sign.t - 0.7, n = Math.floor(s / 1.4); if (n > 2) sign.done = true; show(s > 0 && n < 3 && s - n * 1.4 < 1.2 ? doors[SIGNS[sign.turn % 4][n]] : null);
}
for (const e of ['pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { sign.done = true; }, { capture: true, passive: true });

// the same thirteen tiles painted on a sheet of dots, for the opening: the television shows them first (src/boot.js). Into any box, or with null on their own places; the first n, the last `hot` of them in the wrong colours
window.PTtiles = (g, to, n, hot) => {
  const across = Math.ceil(W / U - 0.01), high = Math.round((lines[2].y + lines[2].h) / U); if (!g) return { u: lines[2].h ? U : 0, w: across, h: Math.ceil(H / U - 0.01), high };
  const q = to ?? { x: 0, y: 0, w: across, h: high }, X = (v) => q.x + Math.round(v / across * q.w), Y = (v) => q.y + Math.round(v / U / high * q.h); g.fillStyle = '#080808'; g.fillRect(0, 0, across, Math.ceil(H / U));
  for (const l of lines) {
    const pad = Math.max(1, Math.round(l.pad * q.w / across)), y = Y(l.y), full = Y(l.y + l.h) - y - pad * 2, at = l.set.map((d) => { const x = X(d.a), w = X(d.a + d.w) - x; return [d, x, w, Math.min(w - pad * 2, Math.round(full * 2.4))]; }), [s, b] = weigh(Math.min(...at.map((a) => a[3])), full);
    for (const [d, x, w, wide] of at) {
      if (d.i >= n) continue; const flip = d.i >= n - hot, hue = [d.el.style.getPropertyValue('--c'), getComputedStyle(d.el).color], lava = !d.i && !flip; g.fillStyle = lava ? '#241412' : hue[flip ? 1 : 0]; g.fillRect(x, y, w, full + pad * 2);
      if (lava) { g.fillStyle = '#ff5a1f'; const P = Array.from({ length: 12 }, (_, i) => [(i % 4 + 0.3 + (i * 7 % 5) / 9) * w / 4, ((i >> 2) + 0.2 + (i * 11 % 7) / 9) * (full + pad * 2) / 3]); for (let j = full + pad * 2; j--;) for (let i = w; i--;) { let m = 1e9, k = 1e9; for (const [u, v] of P) { const r = Math.hypot(i - u, j - v); if (r < m) { k = m; m = r; } else if (r < k) k = r; } if (k - m < 1.1) g.fillRect(x + i, y + j, 1, 1); } } // the cracks in the rock
      g.save(); g.translate(x + Math.floor((w - wide) / 2), y + pad); g.fillStyle = hue[flip ? 0 : 1]; g.fill(new Path2D(glyph(d.c.letter, wide, full, d.c.letter === 'I' ? s + (wide - s) % 2 : s, b, 0.5))); g.restore();
    }
  }
};

// the big black cat lying on the name. Her eyes follow you, a little; pressed, she closes them slowly, which is as friendly as a cat gets
const star = $('#star'), pupils = $$('.look i', star), lie = { on: false, a: 0, ex: 0, ey: 0, look: '', blink: 3, turn: 2, gx: 0, gy: 0, slow: 0 };
function lounge(dt) {
  signs(dt);
  if (!lie.on || !dt || calm.matches) return; lie.slow = Math.max(0, lie.slow - dt); if ((lie.blink -= dt) < -0.13) lie.blink = 2.5 + Math.random() * 4.5; star.classList.toggle('shut', !lie.slow && lie.blink < 0);
  if (point.h > 0.12) { const dx = point.x * W - lie.ex, dy = point.y * H - lie.ey; lie.gx = Math.abs(dx) < 14 * U ? 0 : Math.sign(dx); lie.gy = dy > 14 * U ? 1 : dy < -30 * U ? -1 : 0; lie.turn = 1.5; }
  else if ((lie.turn -= dt) < 0) { lie.turn = 1.8 + Math.random() * 3.4; [lie.gx, lie.gy] = [[0, 0], [0, 0], [0, 0], [-1, 0], [1, 0], [1, 1]][Math.floor(Math.random() * 6)]; }
  const look = `translate(${lie.gx * (wide ? 2 : 1) * U}px,${lie.gy * U}px)`; if (look !== lie.look) { lie.look = look; for (const p of pupils) p.style.transform = look; }
}
star.addEventListener('click', () => { sfx('purr'); star.classList.remove('slow', 'shut'); void star.offsetWidth; if (calm.matches) { star.classList.add('shut'); setTimeout(() => star.classList.remove('shut'), 1100); return; } lie.slow = 1.5; star.classList.add('slow'); });
star.addEventListener('animationend', (e) => { if (e.animationName === 'star-slow') star.classList.remove('slow'); });
