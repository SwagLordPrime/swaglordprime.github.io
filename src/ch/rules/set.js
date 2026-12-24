// HOUSE RULES: a crate goes from station to station by itself, and at the last one it stands still. Only YES lets it out. Everything moves by whole dots.
// Whoever lands here first sees both answers happen: NO sends it back to be built again, YES lets it go live. From the next crate on it waits for the visitor.
PT.set('rules', (() => {
  const PLAN = 0, BUILT = 3, SEEN = 4, YES = 5, BROKEN = 6, BENT = 7, FIXED = 8, LAST = 3, HOVER = -2, UP = [-2, -2, -14, -14], HANG = [16, 11, 12, 20]; // the crate's drawings (art.py), the last station, how high the stamp waits, how high each tool is when the crate comes, and how much lower it hangs while there is none
  const LOOKS = { // from roomy to tight. ty: the title, g: under it, kh: the keys, gp and bo: above and below them, lh, y, lt: which letters are on them and where
    low: [{ ty: 53, g: 5, kh: 42, gp: 4, bo: 5, lh: 26, y: 19, lt: 6 }, { ty: 53, g: 4, kh: 29, gp: 4, bo: 4, lh: 17, y: 0, lt: 4 }, { ty: 17, g: 5, kh: 42, gp: 4, bo: 5, lh: 26, y: 19, lt: 6 }, { ty: 17, g: 5, kh: 33, gp: 4, bo: 5, lh: 17, y: 0, lt: 6 }, { ty: 17, g: 4, kh: 29, gp: 3, bo: 4, lh: 17, y: 0, lt: 4 }],
    wide: [{ ty: 27, g: 4, kh: 43, gp: 4, bo: 5, lh: 27, y: 85, lt: 6 }, { ty: 27, g: 4, kh: 32, gp: 3, bo: 4, lh: 20, y: 63, lt: 4 }, { ty: 27, g: 4, kh: 26, gp: 3, bo: 4, lh: 14, y: 47, lt: 4 }, { ty: 20, g: 4, kh: 26, gp: 3, bo: 4, lh: 14, y: 47, lt: 4 }] };
  let pic, works, crate, walls, steps, tools, belt, rail, plates, say, lamps = [], keys = [], pitch = 161, end = 483, wide = false;
  let seq = [], now = 'wait', fast = 1, idle = 0, mended = false, auto = false, timer = 0, ran = 0, lit = 0;
  const S = { at: 3, cam: 0, cy: 0, s: SEEN, cut: 0, u: [...UP], v: [9, 0, 0, 0], d: [0, 1, 3, 5], low: [0, 0, 0, 0], jolt: 0 }, was = new Map(); // where everything is: at in stations, the rest in dots. low: how much lower than u a tool hangs
  const put = (el, k, v) => { let m = was.get(el); if (!m) was.set(el, m = {}); if (m[k] !== v) { m[k] = v; el.style.setProperty(k, v); } }, soft = (p) => p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), mix = (a, b, p) => a + (b - a) * p;
  const mark = (k, on = true) => { if (on) pic.dataset[k] = on; else delete pic.dataset[k]; }, fx = (k) => { if (k) crate.dataset.fx = k; else delete crate.dataset.fx; };

  function draw() {
    const at = Math.round(S.at * pitch), cam = wide ? 0 : Math.round(Math.min(S.at, LAST) * pitch), on = Math.max(0, Math.min(LAST, Math.round(S.at))), roll = Math.round(ran * pitch), turn = (n, m) => ((n % m) + m) % m;
    put(pic, '--at', at); put(pic, '--cam', cam); put(crate, '--s', S.s); put(crate, '--cy', S.cy); put(crate, '--cut', S.cut); put(rail, '--slip', turn(cam, 12)); put(belt, '--b', turn(roll - cam, 12)); put(belt, '--c', turn(-cam, 12)); put(belt, '--r', turn(Math.floor(roll / 3), 4)); put(walls, '--gear', turn(Math.floor(roll / 7), 2));
    put(works, 'margin-top', S.jolt ? `calc(${S.jolt} * var(--dot))` : '0px'); put(works, 'margin-bottom', S.jolt ? `calc(${-S.jolt} * var(--dot))` : '0px');
    tools.forEach((t, i) => { put(t, '--u', S.u[i] + Math.round(S.low[i])); put(t, '--v', S.v[i]); put(t, '--s', S.d[i]); }); const bright = now === 'live' ? (i) => i < lit : (i) => i === on, key = `${now === 'live' && lit} ${on}`; if (draw.key !== key) { draw.key = key; for (const l of [steps, [...walls.children]]) l.forEach((e, i) => e.classList.toggle('on', bright(i))); }
  }
  // which title and which keys leave the machine enough room
  function fit(pt) {
    wide = pt.wide; const high = Math.floor(pic.clientHeight / pt.dot + 0.01), sh = wide ? 16 : 10, all = wide ? LOOKS.wide : LOOKS.low, room = (k) => high - 7 - k.ty - k.g - sh - 12 - k.gp - k.kh - k.bo, k = all.find((k) => room(k) >= 64) || all.at(-1);
    const see = room(k) - 5, q = see >= 56 ? 44 : 34; // what can be seen of the machine under its rail, and which LIVE fits in there
    for (const [n, v] of Object.entries({ ...k, sh, q, lv: Math.floor((see - q) / 2), ly: (wide ? 0 : 82) + (q > 40 ? 0 : 46) })) pic.style.setProperty(`--${n}`, v); pic.dataset.title = { 53: 'high', 20: 'short' }[k.ty] || 'low'; pitch = wide ? 71 : 161; end = Math.ceil(pic.clientWidth / pt.dot) / pitch; draw();
  }

  const far = (i) => Math.abs(S.at - i) < 0.98 ? 0 : HANG[i], hang = (dt) => { for (let i = 0; i < 4; i++) { const to = far(i), d = to - S.low[i]; S.low[i] = dt === undefined ? to : S.low[i] + Math.sign(d) * Math.min(Math.abs(d), dt * (d < 0 ? 190 : 80)); } }; // a tool lifts before the crate is under it, and sinks again once it has gone

  // what happens, one after the other: how long, what to do meanwhile (from 0 to 1), what to do when it is over
  const then = (secs, during, after) => seq.push({ secs, t: 0, during, after });
  const next = (...a) => { for (let i = a.length - 2; i >= 0; i -= 2) seq.unshift({ secs: a[i], t: 0, during: null, after: a[i + 1] }); }; // before all that is still to come
  function run(dt) { while (seq.length) { const s = seq[0]; s.t += dt; if (s.t < s.secs) { s.during?.(s.t / s.secs); return; } dt = s.t - s.secs; s.during?.(1); if (seq[0] === s) seq.shift(); s.after?.(); } }
  function travel(from, to, secs, pt, meanwhile) { let last = from; then(secs, (p) => { const over = 2 / pitch * Math.sign(to - from); S.at = p < 0.86 ? mix(from, to + over, soft(p / 0.86)) : mix(to + over, to, (p - 0.86) / 0.14); ran += S.at - last; last = S.at; meanwhile?.(p); }); }
  function bang(pt, sound = 'thud', high = 2) { pt.sfx(sound); S.jolt = high; fx('dust'); idle = 0; next(0.04, () => { S.jolt = -1; }, 0.05, () => { S.jolt = 0; fx(); }); }

  function plan(pt) { // the pencil draws it, from left to right
    then(0.14, (p) => { S.u[0] = Math.round(mix(-2, 32, p)); S.v[0] = Math.round(mix(9, 4, p)); }, () => { S.s = PLAN; });
    let n = 0; then(0.5, (p) => { const x = p * 41, y = 3 + 28 * Math.abs(((p * 7) % 2) - 1); S.cut = Math.max(0, 41 - Math.round(x)); S.u[0] = Math.round(y) + 1; S.v[0] = Math.round(x) + 4; if (Math.floor(p * 7) > n) { n = Math.floor(p * 7); pt.sfx('tick'); } }, () => { S.cut = 0; });
    travel(0, 1, 0.34, pt, (p) => { S.u[0] = Math.round(mix(32, -2, Math.min(1, p * 2.5))); S.v[0] = Math.round(mix(45, 9, p)); });
  }
  function build(pt, drawings) { // three blows
    S.d[1] = 1; for (const s of drawings) { then(0.09, null, () => { S.d[1] = 2; S.s = s; bang(pt); }); then(0.05, null, () => { S.d[1] = 1; }); }
    then(0.04); travel(1, 2, 0.34, pt, (p) => { S.u[2] = Math.round(mix(-14, 0, Math.max(0, p * 2 - 1))); });
  }
  function check(pt) { // lifted, shaken and dropped: it holds
    then(0.06, null, () => { S.d[2] = 4; pt.sfx('tick'); }); const lift = (y) => { S.cy = S.u[2] = -y; };
    then(0.13, (p) => lift(Math.round(12 * soft(p)))); then(0.2, (p) => { const x = p < 1 ? [2, 0, -2, 0][Math.floor(p * 8) % 4] : 0; S.v[2] = x; S.at = 2 + x / pitch; });
    then(0.04, null, () => { S.d[2] = 3; S.at = 2; }); then(0.08, (p) => { S.cy = Math.round(-12 * (1 - p * p)); }, () => { S.s = mended ? FIXED + 1 : SEEN; bang(pt); }); then(0.06);
    travel(2, 3, 0.36, pt, (p) => { S.u[2] = Math.round(mix(-12, -14, p)); S.u[3] = Math.round(mix(-14, HOVER, Math.max(0, p * 2 - 1))); });
  }
  const poke = (b) => { clearTimeout(b.up); b.classList.add('down'); b.up = setTimeout(() => b.classList.remove('down'), 170); };
  function wait(pt) { then(0, null, () => { now = 'wait'; fast = 1; idle = 0; mark('now', 'wait'); pt.sfx('pop'); if (!auto) { mark('hop'); then(0.4, null, () => mark('hop', false)); } if (auto) then(0.25, null, () => { auto = false; poke(keys[1]); yes(pt); }); else say.textContent = mended ? 'The AI fixed it. Yes or no?' : 'It waits for a decision. Yes or no?'; }); }
  function first(pt) { rest(); auto = true; then(0.3, null, () => { poke(keys[0]); no(pt); }); }
  function start(pt) { rest(); now = 'run'; mark('now', 'run'); Object.assign(S, { at: 0, s: PLAN, cut: 41 }); S.u[3] = UP[3]; S.low[3] = HANG[3]; draw(); then(0.15); plan(pt); build(pt, [1, 2, BUILT]); check(pt); wait(pt); }

  function stamp(pt, s) { // it winds up, comes down on the crate and leaves its mark
    now = 'go'; mark('now', 'go'); say.textContent = ''; then(0.12, (p) => { S.u[3] = Math.round(mix(HOVER, -14, p)); });
    then(0.06, (p) => { S.u[3] = Math.round(mix(-14, 24, p * p)); }, () => { S.s = s; S.cy = 2; bang(pt, 'thud', 3); }); then(0.12, null, () => { S.cy = 0; }); then(0.14, (p) => { S.u[3] = Math.round(mix(24, -22, p)); });
  }
  function yes(pt) {
    stamp(pt, mended ? FIXED + 2 : YES); then(0.08); then(0.1, (p) => { S.at = 3 - 5 * soft(p) / pitch; }, () => { fx('fast'); pt.sfx('zap'); });
    then(0.24, (p) => { const go = 3 - 5 / pitch, to = wide ? end + 0.2 : 3 + end * 0.5 + 0.8; ran += (mix(go, to, p * p) - S.at); S.at = mix(go, to, p * p); }, () => { fx(); live(pt); });
  }
  function live(pt) {
    now = 'live'; if (!auto) say.textContent = 'Yes. It is live.';
    for (let i = 1; i <= 4; i++) then(i > 1 ? 0.08 : 0, null, () => { plates.dataset.n = lit = i; if (i > 3) mark('lit'); S.jolt = 2; pt.sfx(i < 4 ? 'thud' : 'ding'); next(0.05, () => { S.jolt = 0; }); });
    lamps.forEach((a) => then(0.045, null, () => { a.style.color = 'var(--c)'; })); then(1.7); for (let i = 3; i >= 0; i--) then(0.05, null, () => { plates.dataset.n = i; }); then(0, null, () => { dark(); start(pt); });
  }
  const dark = () => { for (const a of lamps) a.style.removeProperty('color'); plates.dataset.n = lit = 0; mark('lit', false); };
  function no(pt) { // back to Build with a cross on it
    stamp(pt, BROKEN); mended = true; then(0.12, null, () => { if (!auto) say.textContent = 'No. The AI builds it again.'; now = 'run'; mark('now', 'run'); });
    travel(3, 1, 0.52, pt, null); build(pt, auto ? [BENT, FIXED] : [BENT, BENT, FIXED]); check(pt); wait(pt);
  }
  function press(b, pt) {
    const ok = b.classList.contains('yes'); poke(b); auto = false; // from here on it is the visitor's
    if (pt.calm()) { // nothing travels: each press simply shows what comes of it
      clearTimeout(timer); const back = (s) => { rest(); S.s = s; draw(); say.textContent = 'It waits for a decision. Yes or no?'; }; if (now !== 'wait') return back(SEEN);
      if (ok) { now = 'live'; S.at = 9; hang(); plates.dataset.n = lit = 4; mark('lit'); draw(); for (const a of lamps) a.style.color = 'var(--c)'; say.textContent = 'Yes. It is live.'; timer = setTimeout(back, 3000, SEEN); } else { S.s = BROKEN; draw(); say.textContent = 'No. The AI builds it again.'; timer = setTimeout(back, 1400, FIXED + 1); } return;
    }
    if (now === 'live') { dark(); start(pt); } else if (now === 'run') { fast = 3; pt.sfx('tick'); } else if (now === 'wait') { seq = []; if (ok) yes(pt); else no(pt); } // too early: the belt hurries, but nobody has decided anything yet
  }
  function rest() { clearTimeout(timer); seq = []; fast = 1; idle = 0; mended = auto = false; now = 'wait'; dark(); fx(); mark('hop', false); mark('now', 'wait'); say.textContent = ''; Object.assign(S, { at: 3, cy: 0, s: SEEN, cut: 0, u: [UP[0], UP[1], UP[2], HOVER], v: [9, 0, 0, 0], d: [0, 1, 3, 5], jolt: 0 }); hang(); draw(); }
  return {
    mount(el, pt) {
      pic = pt.$('.pic', el); works = pt.$('.works', el); crate = pt.$('.crate', el); walls = pt.$('.walls', el); steps = pt.$$('.steps li', el); tools = pt.$$('.tools i', el); belt = pt.$('.belt', el); rail = pt.$('.rail', el); plates = pt.$('.plates', el); say = pt.$('[role=status]', el); keys = pt.$$('.ask button', el); lamps = [...document.querySelectorAll('#dial a')];
      rest(); fit(pt); new ResizeObserver(() => fit(pt)).observe(pic); for (const b of keys) b.addEventListener('click', () => press(b, pt));
    },
    show: rest, land(el, pt) { if (!pt.calm()) first(pt); },
    frame(el, pt, { dt }) {
      if (pt.calm()) return; run(Math.min(dt, 0.05) * fast); hang(dt * fast); if (now === 'wait' && !seq.length) { idle += dt; S.u[3] = HOVER - (idle % 5 > 4.75 ? 3 : 0); } draw(); // now and then the stamp twitches
    },
    leave: rest, hide: rest,
  };
})());
