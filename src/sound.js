// Sound, off until asked for. build.mjs puts this inside the engine, so it can use what the engine has ($, here).
// Nothing here is a recording. Every note is worked out on the spot, the way a games console of the eighties did it:
// square voices of three widths, a triangle in sixteen steps, and noise from a shift register.

// ── the chip ──
const NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, CHORDS = { M: [0, 4, 7], m: [0, 3, 7], o: [0, 12] };
const hertz = (n) => { if (typeof n === 'number') return n; const [, l, a, o] = /^([A-G])([#b]?)(\d)/.exec(n); return 440 * 2 ** ((NOTES[l] + (a === '#') - (a === 'b') + o * 12 - 57) / 12); };
const shapes = new WeakMap();
function moulds(ctx) { // the voices' shapes, made once
  if (shapes.has(ctx)) return shapes.get(ctx); const N = 56, turn = 2 * Math.PI;
  const wave = (f) => { const re = new Float32Array(N), im = new Float32Array(N); for (let n = 1; n < N; n++) [re[n], im[n]] = f(n); return ctx.createPeriodicWave(re, im); };
  const square = (d) => wave((n) => [Math.sin(turn * n * d) / n, (1 - Math.cos(turn * n * d)) / n]);
  const stairs = Array.from({ length: 32 }, (_, i) => (i < 16 ? 15 - i : i - 16) / 7.5 - 1), tri = wave((n) => { let a = 0, b = 0; stairs.forEach((v, i) => { a += v * Math.cos(turn * n * (i + 0.5) / 32); b += v * Math.sin(turn * n * (i + 0.5) / 32); }); const s = Math.sin(turn * n / 64) / (turn * n / 64); return [a * s, b * s]; });
  const shift = (tap) => { const b = ctx.createBuffer(1, 32767, ctx.sampleRate), a = b.getChannelData(0); let r = 1; for (let i = 0; i < a.length; i++) { r = (r >> 1) | (((r ^ (r >> tap)) & 1) << 14); a[i] = r & 1 ? 0.8 : -0.8; } return b; };
  const m = { p12: square(0.125), p25: square(0.25), p50: square(0.5), tri, hiss: shift(1), clank: shift(6) }; shapes.set(ctx, m); return m;
}
function chip(ctx, out) {
  const m = moulds(ctx);
  // loudness over a note: up at once, down to `keep` of itself, and gone at the end without a click
  function shape(src, t, dur, vol, keep, up = 0.004) {
    const g = ctx.createGain(), v = g.gain; v.setValueAtTime(0, t); v.linearRampToValueAtTime(vol, t + up); v.exponentialRampToValueAtTime(vol * Math.max(keep, 0.004), t + Math.max(dur, up + 0.01)); v.linearRampToValueAtTime(0, t + dur + 0.012);
    src.connect(g).connect(out); src.start(t); src.stop(t + dur + 0.03); return g;
  }
  // a note: voice, when, how long, how loud, pitch. `to` slides there, `arp` rattles through a chord, `wob` shakes it
  function note(kind, t, dur, vol, at, { to, arp, wob = 0, keep = 0, up } = {}) {
    const o = ctx.createOscillator(), f = hertz(at), end = to && hertz(to); o.setPeriodicWave(m[kind]); o.frequency.setValueAtTime(f, t);
    if (end || arp || wob) for (let k = 1, n = Math.ceil(dur * 60); k <= n; k++) o.frequency.setValueAtTime((end ? f * (end / f) ** (k / n) : f) * (arp ? 2 ** (arp[(k >> 1) % arp.length] / 12) : 1) * (1 + (dur < 0.25 || k > 12 ? wob * Math.sin(k * 0.72) : 0)), t + k / 60);
    return shape(o, t, dur, vol, keep, up);
  }
  // noise: `rate` is how fast the register is clocked, so high is a hiss and low is gravel. The short register rings like metal
  function noise(t, dur, vol, rate, { to, keep = 0, metal, up } = {}) {
    const n = ctx.createBufferSource(), r = (v) => Math.min(4, v / ctx.sampleRate); n.buffer = metal ? m.clank : m.hiss; n.loop = true; n.playbackRate.setValueAtTime(r(rate), t); if (to) n.playbackRate.exponentialRampToValueAtTime(r(to), t + dur); return shape(n, t, dur, vol, keep, up);
  }
  const drums = {
    k: (t, v) => { note('tri', t, 0.16, v, 190, { to: 46 }); noise(t, 0.03, v * 0.35, 2400); }, // kick
    t: (t, v) => { note('tri', t, 0.3, v, 150, { to: 62, keep: 0.05 }); note('p50', t, 0.12, v * 0.16, 150, { to: 75 }); noise(t, 0.05, v * 0.3, 1500); }, // a big drum
    s: (t, v) => { noise(t, 0.13, v * 0.6, 9000); note('tri', t, 0.06, v * 0.6, 240, { to: 150 }); }, // snare
    h: (t, v) => noise(t, 0.028, v * 0.3, 30000), // hat
    c: (t, v) => { for (const d of [0, 0.012, 0.024]) noise(t + d, 0.02, v * 0.42, 7000); noise(t + 0.034, 0.12, v * 0.4, 6500); }, // hands
    x: (t, v) => { noise(t, 0.09, v * 0.3, 9500, { metal: 1 }); note('p12', t, 0.07, v * 0.4, 1480, { to: 1390 }); note('p12', t, 0.05, v * 0.25, 2217); }, // hammer on steel
    o: (t, v) => note('p12', t, 0.035, v * 0.5, 820, { to: 700 }), a: (t, v) => note('p12', t, 0.035, v * 0.5, 610, { to: 520 }), // hooves
    n: (t, v) => { noise(t, 0.012, v * 0.34, 26000); note('p12', t, 0.02, v * 0.2, 2600, { to: 1500 }); },
    y: (t, v) => noise(t, 0.6, v * 0.34, 17000, { keep: 0.02 }), // cymbal
  };
  // a line of music, a step at a time: a note or a drum, "-" holds it, "." is silence, a capital drum or a "!" is louder
  function line(kind, t, step, vol, text, o = {}) {
    const beats = text.trim().split(/\s+/);
    beats.forEach((b, i) => {
      if (b === '.' || b === '-') return; let n = 1; while (beats[i + n] === '-') n++; const at = t + i * step;
      if (kind === 'drum') { const loud = b !== b.toLowerCase(); return drums[b.toLowerCase()](at, vol * (loud ? 1.35 : 1)); }
      const loud = b.endsWith('!') ? 1.3 : 1, c = CHORDS[b.replace('!', '').at(-1)]; note(kind, at, n * step - (o.gap ?? 0.012), vol * loud, b, { ...o, arp: o.arp ?? (c && /\d[Mmo]/.test(b) ? c : undefined), wob: n > 3 ? o.wob ?? 0 : 0 });
    });
    return t + beats.length * step;
  }
  return { note, noise, line, drums, out };
}

// ── thirteen idents and a power switch: what a channel plays when you stop on it ──
const IDENT = {
  card(x, t) { // the switch, the static, and the tube singing its way up
    x.drums.k(t, 0.9); x.noise(t, 0.05, 0.4, 5200); x.noise(t + 0.09, 0.6, 0.12, 15000, { to: 26000, keep: 0.2 });
    x.note('tri', t + 0.14, 1.05, 0.26, 262, { to: 3136, keep: 0.25, up: 0.2 }); x.note('p12', t + 0.14, 0.95, 0.07, 131, { to: 1568, keep: 0.3, up: 0.25 });
    x.note('p25', t + 1.22, 0.09, 0.3, 'D5'); x.note('p25', t + 1.33, 0.34, 0.3, 'A5'); x.note('tri', t + 1.33, 0.34, 0.4, 'D4');
  },
  scoria(x, t) { // an organ in a ruin, D with a flat second, and something heavy walking
    const s = 0.122; x.line('p12', t, s, 0.12, 'D5 - - Eb5 - D5 - . A4 - - - - -', { keep: 0.7, wob: 0.006 }); x.line('p50', t, s, 0.17, 'D4 - - Eb4 - D4 - . A3 - - - - -', { keep: 0.8, wob: 0.006 }); x.line('p25', t, s, 0.15, 'A3 - - Bb3 - A3 - . F3 - - - - -', { keep: 0.8 }); x.line('p50', t, s, 0.13, 'D3 - - Eb3 - D3 - . D3 - - - - -', { keep: 0.7 });
    x.line('tri', t, s, 0.42, 'D2 - - Eb2 - D2 - . D2 - - - - -', { keep: 0.6 }); x.line('drum', t, s, 0.8, 'T . . t . T . . T . t T . .');
  },
  workbench(x, t) { // hammers, three against the beat
    const s = 0.104; x.line('drum', t, s, 0.95, 'X . . x . . X . x . x . X . . .'); x.line('drum', t, s, 0.42, 'k . . k . . k . . k . . K . . .');
    x.line('p25', t, s, 0.24, 'C3 . . G2 . . C3 . . Eb3 . D3 C3 - - .', { keep: 0.15 }); x.line('p12', t, s, 0.22, 'C5 . . G4 . . C5 . . Eb5 . D5 C5 - - .', { keep: 0.1 }); for (let i = 0; i < 7; i++) x.noise(t + s * 13.4 + i * 0.03, 0.014, 0.3, 12000, { metal: 1 }); // a ratchet
  },
  robots(x, t) { // slap bass and two pairs of hands
    const s = 0.112; x.line('p25', t, s, 0.3, 'E3! . . E4! D4 . B3 . A3 . Bb3 B3 . E4! E3! .', { gap: 0.03 }); x.line('tri', t, s, 0.5, 'E2 - . E3 D3 . B2 . A2 . Bb2 B2 . E3 E2 -', { keep: 0.3 });
    x.line('p12', t, s, 0.24, 'E4! . . E5! D5 . B4 . A4 . Bb4 B4 . E5! E4! .', { gap: 0.05 }); x.line('drum', t, s, 0.8, 'n . h n c . h . n . h n C n n .'); // n: the string snaps back on the neck
  },
  grimoire(x, t) { // all rise. Then the hammer comes down, twice
    const s = 0.098; x.line('p25', t, s, 0.2, 'F4 . F4 F4 A4 - . G4 Bb4 - A4! - - - -', { keep: 0.55, wob: 0.008 }); x.line('p25', t, s, 0.16, 'C4 . C4 C4 F4 - . E4 G4 - F4! - - - -', { keep: 0.55 }); x.line('tri', t, s, 0.5, 'F3 . . . F3 . . C3 C3 . F3 - - - -', { keep: 0.4 });
    x.line('drum', t, s, 0.36, 's . s s S . . s S'); for (const d of [1.56, 1.78]) TOYS.gavel(x, t + d);
  },
  'live-translator'(x, t) { // somebody asks, somebody answers, and they agree
    x.note('p50', t, 0.11, 0.28, 'C4', { to: 'D4', keep: 0.6 }); x.note('p50', t + 0.14, 0.1, 0.28, 'E4', { keep: 0.6 }); x.note('p50', t + 0.27, 0.27, 0.28, 'D4', { to: 'A4', keep: 0.5 });
    x.note('p12', t + 0.64, 0.1, 0.3, 'G5', { to: 'F5', keep: 0.6 }); x.note('p12', t + 0.77, 0.1, 0.3, 'E5', { keep: 0.6 }); x.note('p12', t + 0.9, 0.27, 0.3, 'F5', { to: 'C5', keep: 0.5 });
    for (const [d, a, b, n] of [[1.27, 'E4', 'G5', 0.08], [1.39, 'C4', 'C6', 0.34]]) { x.note('p50', t + d, n, 0.24, a, { keep: 0.3 }); x.note('p12', t + d, n, 0.24, b, { keep: 0.3 }); }
  },
  'estate-memory'(x, t) { // fingers on buzzers
    const s = 0.088; x.line('p25', t, s, 0.24, 'F4 A4 C5 Eb5 C5 Eb5 F5 - . D5 . Bb4 D5 F5 Bb5! - - -', { keep: 0.3, wob: 0.006 }); x.line('p12', t, s, 0.13, 'A3 C4 Eb4 A4 Eb4 A4 C5 - . Bb4 . F4 Bb4 D5 F5! - - -', { keep: 0.3 });
    x.line('tri', t, s, 0.5, 'F3 . F2 . F3 . F2 . . Bb2 . . F3 . Bb2 - - -', { keep: 0.3 }); x.line('drum', t, s, 0.34, 's s s s s s S . . k . . s s Y . . .');
  },
  vault(x, t) { // a line that is open, and then a door that is not
    x.note('tri', t, 0.42, 0.26, 350, { keep: 0.95 }); x.note('tri', t, 0.42, 0.26, 440, { keep: 0.95 }); x.noise(t + 0.45, 0.02, 0.5, 8000);
    x.noise(t + 0.52, 0.52, 0.3, 2600, { to: 700, keep: 0.6, up: 0.06 }); x.note('p50', t + 0.52, 0.52, 0.12, 74, { to: 46, keep: 0.8, up: 0.06 }); TOYS.door(x, t + 1.08); x.noise(t + 1.44, 0.03, 0.34, 6000, { metal: 1 }); x.noise(t + 1.53, 0.05, 0.4, 4200, { metal: 1 });
  },
  wyrd(x, t) { // it means well
    for (const d of [0, 0.11, 0.22, 0.33]) x.note('p50', t + d, 0.065, 0.26, 'B5', { keep: 0.8 }); for (const [d, n, l] of [[0.6, 'B5', 0.065], [0.73, 'Bb5', 0.075], [0.89, 'A5', 0.1]]) x.note('p50', t + d, l, 0.25, n, { keep: 0.8 });
    x.note('p50', t + 1.08, 0.62, 0.24, 'G#5', { to: 'C3', keep: 0.12 }); x.noise(t + 1.66, 0.24, 0.16, 5200, { to: 1500, up: 0.05 });
  },
  party(x, t) { // brass, and more brass
    const s = 0.098; for (const [w, v, l] of [['p25', 0.2, 'Eb4! . . F4 . G4 . Bb4! - - - - . .'], ['p25', 0.18, 'G4! . . Ab4 . Bb4 . Eb5! - - - - . .'], ['p12', 0.18, 'C5! . . D5 . Eb5 . G5! - - - - . .']]) x.line(w, t, s, v, l, { keep: 0.5, wob: 0.012 });
    x.line('tri', t, s, 0.5, 'Eb3 . . F3 . G3 . Eb2 - - - - . .', { keep: 0.4 }); x.line('drum', t, s, 0.52, 'K . s k . k s Y . . . . . .'); x.note('p25', t + s * 12, 0.2, 0.16, 'Bb4', { to: 'Bb3' });
  },
  rules(x, t) { // this is a safety announcement. It is late
    [['C5', 0], ['E5', 0.25], ['A4', 0.5]].forEach(([n, d]) => { x.note('tri', t + d, 0.6, 0.5, n); x.note('p12', t + d, 0.4, 0.1, n, { arp: CHORDS.o }); }); x.note('p25', t + 0.92, 0.32, 0.12, 1700, { to: 420, keep: 0.9, up: 0.05 }); TOYS.thud(x, t + 1.25); TOYS.boing(x, t + 1.33);
  },
  console(x, t) { TOYS.key(x, t); x.note('tri', t + 0.06, 0.62, 0.3, 90, { to: 240, keep: 0.9, up: 0.05 }); TOYS.thud(x, t + 0.7); [['C5', 0.95], ['E5', 1.05], ['G5', 1.15], ['C6', 1.25]].forEach(([n, d]) => x.note('p25', t + d, 0.09, 0.2, n, { keep: 0.6 })); }, // a latch, a hinge, and it is on
  contact(x, t) { // two post horns in F, with only the notes a bare pipe has
    const s = 0.1; x.line('p50', t, s, 0.27, 'A4 C5 F5 - C5 . A5 - . G5 . F5 - - - -', { keep: 0.6, wob: 0.007 }); x.line('tri', t, s, 0.32, 'F4 A4 C5 - A4 . F5 - . C5 . A4 - - - -', { keep: 0.6 }); x.line('drum', t, s, 0.5, 'o . a o . a o . a o . a o . . .');
  },
  'sign-off'(x, t) { // four chords, and then the tone that means go to bed
    const s = 0.145; for (const [w, v, l] of [['p25', 0.18, 'B4 - C5 - A4 - G4 - -'], ['p50', 0.1, 'G4 - E4 - F#4 - D4 - -'], ['p50', 0.1, 'D4 - G4 - D4 - B3 - -'], ['tri', 0.46, 'G2 - C3 - D3 - G2 - -']]) x.line(w, t, s, v, l, { keep: 0.75, gap: 0.004 });
    x.note('tri', t + 1.33, 0.65, 0.2, 1000, { keep: 0.98 });
  },
};

const LEVEL = { card: 1.4, scoria: 0.47, workbench: 1.8, robots: 0.98, grimoire: 0.78, 'live-translator': 1.06, 'estate-memory': 0.82, vault: 0.88, wyrd: 1.05, party: 0.64, rules: 1.1, console: 1.05, contact: 0.76, 'sign-off': 0.63 }; // so that no channel is louder than the next

// ── the toys ──
const luck = (by) => 1 + (Math.random() * 2 - 1) * by; // no two taps are quite the same
const TOYS = {
  tick: (x, t) => { x.note('p12', t, 0.022, 0.3, 1900 * luck(0.04), { to: 1300 }); x.noise(t, 0.008, 0.2, 20000); },
  pop: (x, t) => x.note('p25', t, 0.075, 0.3, 400 * luck(0.05), { to: 900, keep: 0.5 }),
  ding: (x, t) => { x.note('p12', t, 0.09, 0.22, 'E6'); x.note('p12', t + 0.07, 0.42, 0.24, 'B6'); x.note('tri', t + 0.07, 0.5, 0.34, 'B5'); },
  thud: (x, t) => { x.note('tri', t, 0.24, 0.9, 170, { to: 36, keep: 0.03 }); x.note('p50', t, 0.1, 0.4, 400, { to: 70 }); x.noise(t, 0.12, 0.6, 5200, { to: 900 }); },
  buzz: (x, t) => { x.note('p50', t, 0.4, 0.19, 116, { keep: 0.85 }); x.note('p25', t, 0.4, 0.19, 123, { keep: 0.85 }); },
  zap: (x, t) => { x.note('p25', t, 0.17, 0.24, 2300 * luck(0.05), { to: 95, keep: 0.4 }); x.noise(t, 0.06, 0.16, 16000); },
  print: (x, t) => { x.noise(t, 0.018, 0.24, 14000 * luck(0.1), { metal: 1 }); x.noise(t + 0.024, 0.016, 0.18, 11000, { metal: 1 }); },
  snow: (x, t) => x.noise(t, 0.38, 0.3, 21000, { to: 12000 }),
  key: (x, t) => { x.noise(t, 0.012, 0.42, 9000); x.note('p50', t, 0.03, 0.26, 330 * luck(0.05), { to: 180 }); x.noise(t + 0.045, 0.01, 0.2, 13000); },
  gavel: (x, t) => { for (const [d, v] of [[0, 1], [0.085, 0.26]]) { x.note('tri', t + d, 0.09, v * 0.9, 330, { to: 120 }); x.note('p50', t + d, 0.05, v * 0.42, 980, { to: 420 }); x.noise(t + d, 0.05, v * 0.55, 9000, { to: 3000 }); } },
  door: (x, t) => { for (const [d, v] of [[0, 1], [0.15, 0.32]]) { x.note('tri', t + d, 0.32, v * 0.9, 128, { to: 33, keep: 0.05 }); x.note('p50', t + d, 0.18, v * 0.36, 300, { to: 46 }); x.noise(t + d, 0.22, v * 0.6, 4600, { to: 600 }); x.noise(t + d, 0.34, v * 0.24, 6800, { metal: 1 }); } },
  till: (x, t) => { x.note('tri', t, 0.07, 0.8, 240, { to: 90 }); x.noise(t, 0.03, 0.4, 4000); for (const [d, v] of [[0.07, 0.7], [0.15, 1]]) { x.noise(t + d, 0.03, 0.2 * v, 30000); x.note('p12', t + d, 0.4, 0.17 * v, 2093); x.note('p12', t + d, 0.5, 0.15 * v, 2794); x.note('tri', t + d, 0.6, 0.3 * v, 4186); } x.noise(t + 0.2, 0.2, 0.2, 3000, { to: 6000, keep: 0.4 }); [2637, 3136, 2349, 2794, 3520].forEach((f, i) => x.note('p12', t + 0.44 + i * 0.045, 0.05, 0.12, f)); },
  boing: (x, t) => { for (let i = 0; i < 11; i++) x.note('p25', t + i * 0.042, 0.044, 0.34 * (1 - i / 11), 330 * 2 ** ((i % 2 ? -5 : 4) * (1 - i / 11) / 12), { keep: 0.9 }); }, // a spring
  right: (x, t) => ['Bb4', 'D5', 'F5', 'Bb5'].forEach((n, i) => x.note('p25', t + i * 0.055, i === 3 ? 0.34 : 0.05, 0.24, n, { keep: 0.1 })),
  gulp: (x, t) => { x.note('tri', t, 0.12, 0.42, 520, { to: 150, keep: 0.6 }); x.note('p25', t, 0.11, 0.14, 520, { to: 150, keep: 0.5 }); x.note('tri', t + 0.16, 0.09, 0.4, 190, { to: 420, keep: 0.5 }); x.note('p25', t + 0.16, 0.08, 0.11, 190, { to: 420 }); },
  claps: (x, t) => { for (let i = 0; i < 46; i++) x.noise(t + (i / 46) ** 0.8 * 1.25 + Math.random() * 0.03, 0.02, 0.26 * (1 - (i / 46) ** 2) * luck(0.4), 5200 * luck(0.4)); },
  fire: (x, t) => { x.noise(t, 0.3, 0.26, 3600, { to: 9000, keep: 0.1, up: 0.05 }); for (const d of [0.05, 0.13, 0.2]) x.noise(t + d * luck(0.2), 0.012, 0.3, 15000); },
  water: (x, t) => { [523, 698, 622, 880].forEach((f, i) => x.note('tri', t + i * 0.05, 0.05, 0.42, f * luck(0.06), { to: f * 1.5 })); x.noise(t, 0.2, 0.1, 9000, { to: 4000 }); },
  roar: (x, t) => { x.note('p50', t, 0.5, 0.24, 138, { to: 52, keep: 0.4, wob: 0.09 }); x.note('p25', t, 0.42, 0.16, 98, { to: 41, keep: 0.4, wob: 0.13 }); x.noise(t, 0.45, 0.24, 2600, { to: 900, keep: 0.3 }); },
  // twenty-five little puffs a second: longer and lower breathing out, shorter and lighter breathing in
  purr: (x, t) => { for (const [from, n, rate, vol, hum] of [[0, 18, 25, 1, 88], [0.78, 13, 27, 0.72, 104]]) for (let i = 0; i < n; i++) { const at = t + from + i / rate, v = vol * Math.sin(Math.PI * (i + 1) / (n + 1)) ** 0.6; x.noise(at, 0.03, 0.62 * v, 4600 * luck(0.14), { to: 2600 }); x.note('tri', at, 0.03, 0.42 * v, hum * luck(0.03), { to: hum * 0.8 }); x.note('p50', at, 0.026, 0.3 * v, hum * 2.5 * luck(0.03)); } },
};

// ── the desk: a gentle volume, and a limiter that nothing gets past ──
var ac = null; let main = null, air = null, toys = null, bench = null, song = null, played = ''; // (var: a channel may be left before the page has come this far)
const speaker = $('#sound'), mute = $('#mute');
function desk(ctx) {
  const vol = ctx.createGain(), soft = ctx.createBiquadFilter(), cap = ctx.createDynamicsCompressor(), lid = ctx.createWaveShaper(); vol.gain.value = 0.5; soft.type = 'lowpass'; soft.frequency.value = 9500; soft.Q.value = 0.3;
  cap.threshold.value = -9; cap.knee.value = 4; cap.ratio.value = 20; cap.attack.value = 0.002; cap.release.value = 0.09; lid.curve = Float32Array.from({ length: 1025 }, (_, i) => 0.85 * Math.tanh(i / 512 - 1)); // the limiter needs two thousandths of a second to wake up; the lid doesn't
  vol.connect(soft).connect(cap).connect(lid).connect(ctx.destination); return vol;
}
// What a channel plays runs through a tap of its own: `song` for its ident, `bench` for its toys. Leaving the channel shuts both, in a seventh of a second and without a click.
function tap() { const g = ac.createGain(); g.connect(main); return g; }
function shut(g, now) { if (!g) return; if (now) return g.disconnect(); const t = ac.currentTime; g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + 0.14); setTimeout(() => g.disconnect(), 260); }
function hush(now) { if (!ac) return; shut(song, now); shut(bench, now); song = bench = null; }
function sfx(kind) {
  if (!ac || document.hidden || !TOYS[kind]) return; const t = ac.currentTime + 0.004; if (kind === 'snow') return TOYS.snow(air, t); // the static between two channels belongs to neither
  if (!bench) toys = chip(ac, bench = tap()); TOYS[kind](toys, t);
}
// the reader has stopped on a channel: never the same ident twice running
function ident(id) {
  if (!ac || document.hidden || id === played || !IDENT[id]) return; played = id; shut(song);
  song = tap(); const lift = ac.createGain(); lift.gain.value = LEVEL[id] ?? 1; lift.connect(song); IDENT[id](chip(ac, lift), ac.currentTime + 0.05);
}
function sound(on) {
  if (ac) { hush(); const was = ac; setTimeout(() => was.close(), 300); ac = main = air = toys = null; }
  if (on) try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); main = desk(ac); air = chip(ac, main); played = ''; ident(here.id); } catch { ac = null; }
  const said = ac ? 'Sound on' : 'Sound off'; root.toggleAttribute('data-sound', !!ac); speaker.setAttribute('aria-label', said); speaker.title = said; mute.textContent = ac ? 'Sound: on' : 'Sound: off';
}
for (const b of [speaker, mute]) b.addEventListener('click', () => sound(!ac));
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { hush(true); ac.suspend(); } else ac.resume(); });
addEventListener('pointerdown', () => { if (ac && ac.state !== 'running') ac.resume(); }, { passive: true }); // a phone call stops the sound; the next tap brings it back
