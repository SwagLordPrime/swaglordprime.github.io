// PRIME TIME. A television in a web page: one swipe, one channel.
// The page is as long as there are channels, and the browser's own scrolling, snapping from one to the next, is the
// channel knob. The channels themselves don't scroll: they lie on top of each other, and where the page has scrolled
// to decides how far the next one has come in over the last (see "the edge").
// Without scripts, without WebGL, with less motion or in a very low window it is an ordinary page and still says everything.
const PT = window.PT = (() => {
  const CH = /*CHANNELS*/[], WORLD = /*WORLDS*/{}, COMMON = /*COMMON*/'';
  const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
  const args = new URLSearchParams(location.search), testing = args.has('still'), plain = args.has('plain');
  // Less motion: the device's own setting, or "Motion off" in the guide. Everything here and in the sets asks calm; build.mjs gives the styles the same two answers.
  const device = matchMedia('(prefers-reduced-motion: reduce)'), calm = { get matches() { return device.matches || root.classList.contains('still'); } };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  if (plain) { // everything under each other, as with no script at all: the toys are pictures, and the clip gets the browser's own keys
    for (const e of $$('.scene button')) e.disabled = true; for (const e of $$('.scene [tabindex]')) e.removeAttribute('tabindex'); for (const e of $$('video')) e.controls = true;
    return { set() {}, start() {}, watch() {} };
  }

  /*LETTERS*/

  // ── the channels, and which of them is on ───────────────────────────────────────────────────────
  const all = [{ id: 'card', letter: '', name: 'SwagLordPrime', lit: '#f3f1ea', key: '#f3f1ea', bg: '#080808', ink: '#f3f1ea', into: 'zap', el: $('#card') }, ...CH.map((c) => ({ ...c, el: document.getElementById(c.id) }))];
  for (const c of all) { c.scene = $('.scene', c.el); c.i = all.indexOf(c); if (c.id === 'card' || WORLD[c.id]) c.scene.classList.add('world'); }
  let W = 0, H = 0, U = 3, P = 1.5, unit = 1, reel = false, wide = false; // the window, one pixel of the art, one of the small type, and one channel's length of page
  let here = all[0], next = null, f = 0, high = 0; // what is on, what is coming in, how far in (0 to 1), and how many pixels of the art the scene is high

  // ── the picture ─────────────────────────────────────────────────────────────────────────────────
  const canvas = $('#tube'), targets = [], programs = {};
  let gl = null, quad = null, blocks = null, screen = null;
  const VERT = 'attribute vec2 a;varying vec2 vUv;uniform float uFlip;void main(){vUv=vec2(a.x*.5+.5,uFlip>0.?.5-a.y*.5:a.y*.5+.5);gl_Position=vec4(a,0.,1.);}';
  const MAIN = '\nvoid main(){gl_FragColor=vec4(world((vUv-.5)*uR/min(uR.x,uR.y),vUv),1.);}', FLAT = 'precision highp float;uniform vec4 uK;void main(){gl_FragColor=uK;}';
  // the last step to the glass: sixteen steps of every colour, woven where one step runs into the next. A flat colour (alpha 0) stays exactly what its channel says
  const GLASS = 'precision highp float;uniform sampler2D uA;varying vec2 vUv;float w2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}void main(){vec4 t=texture2D(uA,vUv);if(t.a<.5){gl_FragColor=vec4(t.rgb,1.);return;}vec3 c=t.rgb*15.;vec3 f=clamp((fract(c)-.5)*1.9+.5,0.,1.);gl_FragColor=vec4((floor(c)+step(w2(gl_FragCoord.xy*.5)*.25+w2(gl_FragCoord.xy)+.03,f))/15.,1.);}';
  function build(frag) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); p['s' + type] = s; }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, u: null };
  }
  const later = () => gl.getExtension('KHR_parallel_shader_compile');
  function ready(o) { // is it linked yet? never waits when the browser can say so
    if (o.u) return true; if (o.dead) return false;
    if (o.ext && !gl.getProgramParameter(o.p, o.ext.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { o.dead = true; console.error('world', o.id, gl.getShaderInfoLog(o.p['s' + gl.FRAGMENT_SHADER]) || gl.getProgramInfoLog(o.p)); return false; }
    o.u = {}; const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const { name } = gl.getActiveUniform(o.p, i); o.u[name] = gl.getUniformLocation(o.p, name); }
    return true;
  }
  let budget = 2; // new programs this frame
  function program(id) {
    if (!programs[id]) { if (id !== 'flat' && budget-- <= 0) return { dead: true }; const o = programs[id] = build(WORLD[id] ? COMMON + WORLD[id] + MAIN : FLAT); o.id = id; o.ext = later(); }
    return programs[id];
  }
  function tune3d() {
    if (args.has('flat')) return;
    try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: testing }); } catch { gl = null; }
    if (!gl) return;
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); blocks = gl.createBuffer(); gl.enableVertexAttribArray(0);
    screen = build(GLASS); screen.id = 'glass'; screen.ext = later(); program('flat'); root.classList.add('gl');
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.classList.remove('gl'); gl = null; });
  canvas.addEventListener('webglcontextrestored', () => { for (const k in programs) delete programs[k]; targets.length = 0; tune3d(); go(); });
  tune3d(); // before anything asks how big something is: the class it sets changes every channel, and the browser should work that out only once

  function target(n) {
    const w = canvas.width, h = canvas.height; let t = targets[n]; if (t && t.w === w && t.h === h) return t;
    if (!t) t = targets[n] = { tex: gl.createTexture(), fb: gl.createFramebuffer() };
    t.w = w; t.h = h; gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0); return t;
  }
  const point = { x: 0.5, y: 0.4, h: 0 };
  function paint(c, w, h, time, ground = c.bg) { // the world of channel c into whatever is bound
    let o = program(WORLD[c.id] ? c.id : 'flat'); if (!ready(o)) { o = program('flat'); if (!ready(o)) return; }
    gl.useProgram(o.p); const u = o.u; gl.uniform1f(u.uFlip, 0); // rows run top to bottom in every texture
    if (u.uR) gl.uniform2f(u.uR, w, h); if (u.uT) gl.uniform1f(u.uT, time); if (u.uK) gl.uniform4f(u.uK, ...rgb(ground), 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function world(c, time, n) { // → a texture with this channel's world on it
    const t = target(n); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, t.w, t.h); if (c.id !== 'card') { paint(c, t.w, t.h, time); return t.tex; }
    // the first channel shows all the others at once, each behind its own letter
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, t.w, t.h); gl.clearColor(8 / 255, 8 / 255, 8 / 255, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const b of bars) { const x = Math.round(b.x / U), w = Math.round((b.x + b.w) / U) - x, y = Math.round(b.y / U), h = Math.round((b.y + b.h) / U) - y; if (w < 1) continue; gl.scissor(x, y, w, h); paint(b.c, t.w, t.h, time + b.i * 3, b.c.tile); }
    gl.disable(gl.SCISSOR_TEST); return t.tex;
  }
  const worldly = (c) => c && c.scene.classList.contains('world');
  function draw(time) { // (nothing, while a channel without a world of its own fills the screen)
    if (!gl || !reel || !(worldly(here) || worldly(next)) || !ready(screen)) return; budget = screen.ext ? 4 : 1;
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const a = world(here, time, here.i % 2), b = next && world(next, time, next.i % 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(screen.p); gl.uniform1i(screen.u.uA, 0); gl.uniform1f(screen.u.uFlip, 1);
    gl.bindTexture(gl.TEXTURE_2D, b || a); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!b) return;
    // what is left of the old channel, laid over the new one: the same blocks that cut the words
    const v = [], w = canvas.width, h = canvas.height, rect = (x0, y0, x1, y1) => { const [l, r] = [x0, x1].map((x) => x / w * 2 - 1), [t, m] = [y0, y1].map((y) => 1 - y / h * 2); v.push(l, t, r, t, l, m, l, m, r, t, r, m); };
    if (cut.box) rect(...cut.box); else cut.at.forEach((y, i) => { if (y > 0) rect(i * cut.w, 0, (i + 1) * cut.w, y); });
    if (!v.length) return; gl.bindBuffer(gl.ARRAY_BUFFER, blocks); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STREAM_DRAW); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, a); gl.drawArrays(gl.TRIANGLES, 0, v.length / 2);
  }

  // ── the edge: how one channel takes over from another ───────────────────────────────────────────
  // It comes up from the bottom with your finger. Both channels stay where they are: the old one is cut off above the edge and the new
  // one below it, words and all, in blocks on the grid. On top of that a small canvas draws what the edge is made of:
  //   melt  the new world burns its way up        zap   the signal breaks up in blocks, and it is there
  //   feed  a new sheet, holes down both sides     off   somebody switches the set off
  const over = $('#edge'), ox = over.getContext('2d'), cut = { w: 4, at: [], box: null }; let img = null, px = null, dirty = false, fuzz = 0;
  const hash = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }, soft = (v) => v * v * (3 - 2 * v);
  const ink = (hex, a = 1) => { const [r, g, b] = rgb(hex).map((v) => Math.round(v * 255)); return (Math.round(a * 255) << 24 | b << 16 | g << 8 | r) >>> 0; }, mix = (hex, to, k) => '#' + rgb(hex).map((v, i) => Math.round(lerp(v, rgb(to)[i], k) * 255).toString(16).padStart(2, '0')).join('');
  const jolt = (k) => clamp(k * 7) * clamp((1 - k) * 7);
  function slice(kind, k) { // where the edge is, block by block, in pixels of the art from the top
    const w = canvas.width, h = high; cut.w = Math.max(4, Math.round(w / 40)); const n = Math.ceil(w / cut.w); cut.box = null; cut.at.length = n;
    if (kind === 'off') { // to a line, to a dot, gone
      const a = clamp(k / 0.5), b = clamp((k - 0.5) / 0.4), hh = Math.max(1, Math.round(h / 2 * (1 - soft(a)) ** 1.6)), hw = Math.max(k > 0.92 ? 0 : 1, Math.round(w / 2 * (1 - soft(b)))), cy = Math.round(h * 0.5), cx = Math.round(w / 2); cut.box = [cx - hw, cy - hh, cx + hw, cy + hh]; return;
    }
    for (let i = 0; i < n; i++) {
      if (kind === 'melt') { const r = 0.55 * hash(i, 1) + 0.45 * hash(Math.floor(i / 3), 2); cut.at[i] = Math.round(h * (1 - clamp(k * 1.42 - r * 0.42))); }
      else if (kind === 'feed') cut.at[i] = Math.round(h * (1 - k) / 4) * 4;
      else { const now = Math.floor(performance.now() / 70), b = Math.floor((i + hash(now, 3) * 6) / 5), r = hash(b, now); cut.at[i] = clamp(Math.round(h * (1 - k)) + (r > 0.42 ? Math.round((hash(b, now + 7) - 0.5) * 9) * Math.round(6 * jolt(k)) : 0), 0, h); }
    }
  }
  function clip() { // the same cut for the words
    const X = (v) => `${(v * U).toFixed(2)}px`, a = here.scene.style, b = next.scene.style, w = canvas.width, far = high + 40;
    if (cut.box) { const [x0, y0, x1, y1] = cut.box.map(X); a.clipPath = `polygon(${x0} ${y0},${x1} ${y0},${x1} ${y1},${x0} ${y1})`; b.clipPath = `polygon(evenodd,0 0,${X(w)} 0,${X(w)} ${X(far)},0 ${X(far)},0 0,${x0} ${y0},${x0} ${y1},${x1} ${y1},${x1} ${y0},${x0} ${y0})`; a.zIndex = 2; return; }
    const line = []; for (let i = 0; i < cut.at.length; i++) { const y = X(cut.at[i]), l = X(i * cut.w), r = X(Math.min(w, (i + 1) * cut.w)); if (i && cut.at[i] === cut.at[i - 1]) line[line.length - 1] = `${r} ${y}`; else line.push(`${l} ${y}`, `${r} ${y}`); }
    a.clipPath = `polygon(0 0,${line.join(',')},${X(w)} 0)`; b.clipPath = `polygon(0 ${X(far)},${line.join(',')},${X(w)} ${X(far)})`;
  }
  function rim(kind, k, time) { // what the edge is made of
    const w = over.width, h = high, now = Math.floor(time * 14), c = next, set = (x, y, v) => { if (x >= 0 && x < w && y >= 0 && y < h) px[y * w + x] = v; };
    if (kind === 'melt') {
      const hot = c.rim ?? ['#fff6df', mix(c.key, '#fff6df', 0.45), c.key, mix(c.key, '#16101c', 0.45), '#16101c'], T = hot.map((v) => ink(v)), g = clamp(k * 6) * clamp((1 - k) * 6);
      for (let x = 0; x < w; x++) { const y = cut.at[Math.floor(x / cut.w)]; if (y >= h) continue; const tall = Math.round(g * (3 + 11 * hash(Math.floor(x / 2), now) * (0.4 + 0.6 * hash(Math.floor(x / 7), now >> 1))));
        for (let j = -2; j < tall; j++) set(x, y - 1 - j, T[j < 1 ? 0 : j < tall * 0.4 ? 1 : j < tall * 0.72 ? 2 : j < tall - 1 ? 3 : 4]); }
      for (let i = 0; i < w / 7; i++) { const x = Math.floor(hash(i, 5) * w), up = (time * (0.5 + hash(i, 6)) + hash(i, 7)) % 1, y = Math.round(cut.at[Math.floor(x / cut.w)] - 8 - up * 34 * g); if (up < 0.8 && g > 0.2) { set(x, y, T[up < 0.4 ? 1 : 2]); set(x + 1, y, T[up < 0.4 ? 1 : 2]); } }
    } else if (kind === 'zap') {
      const g = jolt(k), key = ink(mix(c.key, '#ffffff', 0.35)), white = ink('#ffffff'), dark = ink('#16101c'), tall = Math.round(18 * g);
      const snow = (x0, x1, y, up, down) => { for (let x = x0 & ~1; x < x1; x += 2) for (let j = -down; j < up; j++) { const r = hash(x + now * 3.7, y - j + now), on = j < 0 ? 0.4 : 1 - j / up * 0.75; if (r > on) continue; const v = hash(x * 1.7, r) > 0.72 ? key : r < on * 0.46 ? white : dark; set(x, y - j, v); set(x + 1, y - j, v); } };
      for (let i = 0; i < cut.at.length; i++) { const x = i * cut.w, y = cut.at[i], b = cut.at[i - 1] ?? y; snow(x, x + cut.w, y, tall, 3); for (let j = 0; j < cut.w; j++) { set(x + j, y, white); set(x + j, y - 1, key); } for (let j = Math.min(y, b); j < Math.max(y, b); j++) { set(x, j, white); set(x - 1, j, key); } }
      for (let i = 0; i < 4; i++) if (hash(i, now) > 0.35) { const x = Math.floor(hash(i, now + 4) * w * 0.8), y = Math.floor(hash(i, now + 9) * h); snow(x, x + w * (0.08 + 0.3 * hash(i, now + 2)), y, Math.ceil(5 * g), 0); }
    } else if (kind === 'feed') {
      const y = cut.at[0], dark = ink('#16101c'), paper = ink('#fffdf4'), shade = ink('#ccc8b8'), s = Math.round(8 * clamp(k * 7) * clamp((1 - k) * 5)); if (y >= h) return;
      for (let x = 0; x < w; x++) { const tooth = [0, 1, 2, 1][x & 3]; set(x, y - 6 + tooth, dark); for (let j = -5 + tooth; j < 0; j++) set(x, y + j, paper); set(x, y - 1, shade); }
      for (let j = y - 1; j < h; j++) { const m = (j - y + 80) % 8; for (let i = 0; i < s; i++) { const v = i === s - 1 ? shade : m > 1 && m < 5 && i - s > -7 && i - s < -3 ? dark : paper; set(i, j, v); set(w - 1 - i, j, v); } }
    } else if (kind === 'off' && cut.box) {
      const [x0, y0, x1, y1] = cut.box, a = clamp((k - 0.3) / 0.2), white = ink('#ffffff'), blue = ink('#99bbff'), deep = ink('#4466dd'), gone = clamp((k - 0.9) / 0.1);
      if (gone < 1) for (let x = x0 - 1; x <= x1; x++) { for (const [j, v] of [[-1, white], [0, white], [-2, blue], [1, blue], [-3, deep], [2, deep]]) { if (Math.abs(j + 0.5) > 1 && a < 1) continue; set(x, Math.round((y0 + y1) / 2) + j, a > 0 ? v : 0); } if (a < 1) { set(x, y0, white); set(x, y1 - 1, white); } }
    }
  }
  function edges(time, dt) {
    if (fuzz > 0) fuzz = Math.max(0, fuzz - dt / 0.26); const on = !!next || fuzz > 0; if (!on) { if (dirty) { over.style.display = 'none'; dirty = false; } return; }
    if (!img || img.width !== over.width || img.height !== over.height) { img = ox.createImageData(over.width, over.height); px = new Uint32Array(img.data.buffer); }
    px.fill(0); if (fuzz > 0) { const w = over.width, h = Math.min(high, over.height), white = ink('#f3f1ea'), dark = ink('#16101c'), lit = ink(here.lit), roll = Math.random() * h; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const r = Math.random(), band = Math.abs((y - roll + h) % h - h / 2) < h * 0.07; if (r > fuzz * 1.7 + (band ? 0.2 : 0)) continue; const v = Math.random(), t = v > 0.55 ? white : v > 0.1 ? dark : lit; px[y * w + x] = px[y * w + x + 1] = t; if (y + 1 < h) px[(y + 1) * w + x] = px[(y + 1) * w + x + 1] = t; } }
    if (next) rim(next.into, f, time); ox.putImageData(img, 0, 0); if (!dirty) { over.style.display = 'block'; dirty = true; }
  }

  // ── where everything is ─────────────────────────────────────────────────────────────────────────
  let bars = [];
  function measure() {
    const m = PTfit(), was = reel; U = m.dot; P = m.half; wide = m.wide; reel = m.reel; W = root.clientWidth; H = innerHeight; unit = all[1].el.getBoundingClientRect().height || H;
    if (reel && !was) for (const c of all) if (c.on && c !== here) on(c, false); // as a plain page several channels are on at once, as a television only this one
    const r = here.scene.getBoundingClientRect(); high = Math.round((reel ? r.height : Math.min(r.height, H)) / U);
    const w = Math.ceil(W / U), h = Math.ceil(Math.max(H, m.h) / U) + 1; for (const c of [canvas, over]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = `${w * U}px`; c.style.height = `${h * U}px`; }
    if (!reel) { next = null; f = 0; for (const c of all) c.scene.style.clipPath = ''; } layCard(); dial(); for (const c of all) if (c.on) seat(c.scene); const d = $('dialog[open]'); if (d) { seat(d); fits(d); if (d === guide) stage(); }
  }
  // A key ends on the grid, and its word starts on a pixel. Left alone, a browser puts both wherever the middle happens to be, and the letters blur.
  // Keys that share out a row between them get whole dots each, and the last of them what is over: so the row is never too long for itself, which would break it in two
  function seat(el) {
    const set = (el.matches('.key') ? [el] : $$('.key', el)).filter((k) => k.offsetParent); if (!set.length) return; const box = (k) => k.getBoundingClientRect(), rows = [];
    for (const k of set) { k.style.flex = k.style.minWidth = k.style.justifyContent = ''; k.classList.add('bare'); } const words = set.map((k) => box(k).width);
    for (const k of set) { k.classList.remove('bare'); k.style.setProperty('--l', `${5 * U}px`); k.style.setProperty('--r', `${5 * U}px`); }
    const now = set.map(box), fills = set.map((k, i) => now[i].width > words[i] + 10 * U + 0.6 || getComputedStyle(k).flexGrow > 0); // (its width comes from the row or the column, not from its word)
    set.forEach((k, i) => { const r = rows[rows.length - 1], o = r?.[0]; if (r && k.parentElement === set[o].parentElement && Math.abs(now[i].top - now[o].top) < 1 && getComputedStyle(k.parentElement).display.includes('flex')) r.push(i); else rows.push([i]); });
    for (const r of rows) {
      const last = r.filter((i) => fills[i]).pop(), from = last === undefined ? 0 : now[r[0]].left, d = devicePixelRatio; let over = 0;
      const put = (i, free, less = 0) => { const l = Math.max(0, Math.round((from + Math.round(free / 2 / P) * P) * d) / d - from); set[i].style.setProperty('--l', `${l}px`); set[i].style.setProperty('--r', `${Math.max(0, free - l - less)}px`); };
      for (const i of r) if (i !== last) { const w = fills[i] ? Math.floor((now[i].width + 0.05) / U) * U : Math.ceil((now[i].width - 0.05) / U) * U; over += now[i].width - w; if (fills[i]) set[i].style.flex = 'none'; else if (w - now[i].width > 0.05) set[i].style.minWidth = `${w}px`; put(i, w - words[i]); }
      if (last !== undefined) { set[last].style.justifyContent = 'flex-start'; put(last, now[last].width + over - words[last], 0.1); }
    }
  }
  function on(c, yes) { if (!c || c.on === yes) return; c.on = yes; if (yes) up(c); c.scene.classList.toggle('on', yes); if (yes && !c.seated) { c.seated = true; seat(c.scene); } if (!yes) { hush(); c.scene.style.clipPath = ''; c.scene.style.zIndex = ''; if (c.live) { c.live = false; c.scene.classList.remove('live'); call(c, 'leave'); root.classList.remove('there'); } } call(c, yes ? 'show' : 'hide'); }
  function place() { // what is on, from where the page has scrolled to
    if (!reel) return flow(); const s = clamp(scrollY / unit, 0, all.length - 1); let i = Math.floor(s + 1e-3), k = clamp((s - i - 0.02) / 0.93); if (k >= 1) { i++; k = 0; } /* a phone takes its time over the last few pixels: by then the channel is already here */ if (calm.matches) { i = Math.round(s); k = 0; }
    const a = all[i], b = k ? all[i + 1] ?? null : null; f = k; if (a !== here || b !== next) { const was = [here, next]; here = a; next = b; for (const c of was) if (c && c !== a && c !== b) on(c, false); mount(a.id); if (b) mount(b.id); if (!b) { a.scene.style.clipPath = ''; a.scene.style.zIndex = ''; } }
    on(a, true); if (b) { on(b, true); slice(b.into, k); clip(); } worn();
  }
  function flow() { // the plain page: whatever is on the screen is on
    let now = all[0]; for (const c of all) { const r = c.el.getBoundingClientRect(), see = r.bottom > 0 && r.top < H; if (see) mount(c.id); on(c, see); if (r.top < H * 0.5) now = c; } here = now; next = null; f = 0; worn();
  }
  const wears = ['#pin', '#name'].map((s) => $(s)); let dressed = '';
  function worn() { const c = next && f > 0.5 ? next : here; if (dressed === c.id) return; dressed = c.id; for (const el of wears) el.style.setProperty('--lit', c.lit); $('meta[name=theme-color]').content = c.id === 'card' ? '#080808' : c.bg; root.dataset.on = c.id; keys.forEach((k, n) => { if (n === c.i - 1) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); }); }

  /*CARD*/

  // ── changing channel ────────────────────────────────────────────────────────────────────────────
  let trip = 0, goal = -1, held = null; // goal: the channel on its way in while a change runs by itself. held: see refit
  const jump = (i) => { trip++; goal = -1; held = null; rest = i; root.classList.add('free'); root.style.scrollBehavior = 'auto'; scrollTo(0, reel ? i * unit : all[i].el.getBoundingClientRect().top + scrollY); requestAnimationFrame(() => root.classList.remove('free')); };
  function glide(i, ms = 460) { // one channel up or down, for wheels, keys and buttons. A finger does it by itself
    const mine = ++trip, from = scrollY, to = i * unit; goal = -1; held = null; if (Math.abs(to - from) < 2) return; goal = i; root.classList.add('free'); let t0 = 0;
    const tick = (now) => { if (mine !== trip) return; t0 ||= now; const k = clamp((now - t0) / ms); scrollTo(0, from + (to - from) * soft(k ** 0.8)); /* it answers at once and lands softly, so most of the half second is the show */ if (k < 1) requestAnimationFrame(tick); else { scrollTo(0, to); goal = -1; root.classList.remove('free'); } }; requestAnimationFrame(tick);
  }
  const nearest = () => all[clamp(Math.round(scrollY / unit), 0, all.length - 1)];
  const bound = () => goal >= 0 ? all[goal] : !reel ? here : next && !touching ? all[went > 0 ? next.i : here.i] : nearest(); // where this is going, or stands
  function tune(id, { focus = true, quiet = false } = {}) {
    const c = all.find((c) => c.id === id); if (!c) return false; const from = bound(); held = null;
    if (!reel || calm.matches || quiet) jump(c.i); else if (c !== from) { if (Math.abs(c.i - from.i) === 1 || Math.abs(c.i - scrollY / unit) < 1) glide(c.i); else { fuzz = 1; sfx('snow'); jump(c.i); } }
    address(id); if (focus) { if (!c.el.hasAttribute('tabindex')) c.el.tabIndex = -1; c.el.focus({ preventScroll: true }); } return true;
  }
  let aim = -1, aimed = 0; const flip = (by) => { const now = performance.now(), from = now - aimed < 500 && aim >= 0 ? aim : bound().i, to = clamp(from + by, 0, all.length - 1); aim = to; aimed = now; if (!reel || calm.matches) jump(to); else glide(to); }; // two quick presses are two channels
  const busyWith = () => !!$('dialog[open]');
  // A wheel or two fingers on a trackpad: one push, one channel, however long it coasts. A new push comes after a pause, turns round, or swells again after it had died
  // down. A wheel with clicks sends the same number every time: it changes a channel every quarter of a second for as long as it is turned.
  let sum = 0, size = 0, top = 0, low = 0, spun = 0, flipped = 0, done = false;
  addEventListener('wheel', (e) => {
    if (!reel || e.ctrlKey || busyWith() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); // (sideways is the browser's own way back)
    const d = e.deltaY * (e.deltaMode ? 30 : 1), raw = Math.abs(d), now = performance.now(), gap = now - spun, n = gap > 170 ? raw : raw / Math.max(1, gap / 17), turned = d * sum < 0 && raw > 2, swells = low < top * 0.6 && n > low * 1.5 + 6, click = gap > 45 && raw >= 50 && raw === size; spun = now; size = raw; // (n: how fast. A busy page gets several pushes added up in one)
    if (gap > 170 || turned || swells || click) { sum = 0; top = low = raw; done = false; } else if (n > top) top = low = n; else low = Math.min(low, raw);
    sum += d; if (!done && Math.abs(sum) > 20 && now - flipped > 240) { flip(Math.sign(sum)); done = true; flipped = now; }
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!reel || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || busyWith()) return; const field = e.target.closest?.('textarea, input, select, [contenteditable]'), page = { PageDown: 1, PageUp: -1 }[e.key];
    if (field && page) { e.preventDefault(); field.scrollTop += page * field.clientHeight * 0.8; } // a page further in what you are writing, never to another channel
    if (field || e.target.closest?.('video[controls], [data-keys]')) return; const press = e.target.closest?.('a, button, summary');
    const by = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key] ?? (e.key === ' ' && !press ? (e.shiftKey ? -1 : 1) : 0); if (by) { e.preventDefault(); flip(by); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); tune(all[e.key === 'Home' ? 0 : all.length - 1].id); }
  });
  let touching = false, idle = 0, went = 0, lastY = 0; addEventListener('touchstart', () => { touching = true; trip++; goal = -1; held = null; root.classList.remove('free'); }, { passive: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { touching = false; idle = 0; }, { passive: true });
  function settle(dt) { // a browser that doesn't snap by itself is helped the last bit
    const y = scrollY; if (y !== lastY) { went = Math.sign(y - lastY); lastY = y; idle = 0; return; } idle += dt; if (!reel || touching || root.classList.contains('free')) return;
    if (next && idle > 0.16) glide(clamp(went > 0 ? here.i + 1 : here.i, 0, all.length - 1), 260);
  }
  function landed(dt) { // the reader has stopped here
    for (const c of all) if (c.on && !c.live && (reel ? c === here && !next : true) && (idle > 0.05 || calm.matches)) { c.live = true; c.scene.classList.add('live'); call(c, 'land'); }
    if ((idle > 0.25 || calm.matches) && !next && settled !== here.id) { settled = here.id; address(here.id); ident(here.id); }
    if (!next && idle > 0.05) rest = here.i;
    if (idle > 1.2 && !next && met !== here.i && !testing) { met = here.i; for (const c of [all[met + 1], all[met - 1]]) if (c) spare(() => mount(c.id), 60); } // the neighbours get dressed while nobody is waiting for them
  }
  let settled = '', met = -1, rest = 0; // rest: the channel to come back to when the phone is turned
  // ── the address, and the browser's own Back ──
  // The address follows the channel you are on, so a copied link or a trip to the game and back lands there. While you swipe it only follows. A letter, a row of
  // the list or a link is a step: Back takes you to where you were. A sheet and the list are a step too, so that Back closes them: { open: its id } says which.
  let extra = false, leaving = -1e9, origin = null; const hashOf = (id) => id === 'card' ? '' : '#' + id;
  function note(how, id, state = null) { try { history[how](state, '', hashOf(id) || location.pathname + location.search); return true; } catch { return false; /* a page inside a frame may not be allowed to */ } }
  function address(id) { if (!extra && !origin && hashOf(id) !== location.hash) note('replaceState', id); }
  const after = (f) => { if (performance.now() - leaving > 500) f(); else addEventListener('popstate', () => setTimeout(f), { once: true }); }; // a step back is under way: first that
  const away = (d) => { d.classList.remove('came'); d.close(); }; // shut, and off the screen at once: where another channel comes, or a finger has already pulled it down
  function travel(id) { // by a letter, a row or a link
    const c = all.find((c) => c.id === id), from = origin ?? bound(), open = $$('dialog[open]'); if (!c) return;
    if (c !== from && !testing) {
      if (extra) { extra = false; note('replaceState', id); } // the step that the sheet was becomes the channel
      else if (!open.length) return after(() => { address(from.id); note('pushState', id); tune(id); });
    }
    const near = !tv; origin = null; for (const d of open) away(d); tune(id, { quiet: !near && bound() === c });
  }
  // What a channel lays over its own picture (the sheet of paper on Mail) is a step like that too: cover(shut) when it comes, uncover() when it goes, and Back calls shut().
  // It waits a moment, because the key that brings it may have closed a sheet, and that takes its own step back first
  let lid = null;
  function cover(shut) { const mine = lid = { shut, at: here.id, step: false }, free = () => lid === mine && !extra; if (!testing) setTimeout(() => { if (free()) after(() => { if (!free()) return; address(mine.at); mine.step = extra = note('pushState', mine.at, { open: '' }); }); }, 60); }
  function uncover() { const was = lid; lid = null; if (!was?.step || !extra || $('dialog[open]')) return; extra = false; if (bound().id === was.at) { leaving = performance.now(); history.back(); } } // gone because you went on to another channel: then the step becomes that one
  function visit() { // Back, Forward, or somebody has changed the address
    if (lid?.step) { const was = lid; lid = null; was.shut(); }
    leaving = -1e9; const id = location.hash.slice(1) || 'card', open = history.state?.open, d = open && document.getElementById(open); extra = !!d; for (const o of $$('dialog[open]')) if (o !== d) o.close();
    if (all.some((c) => c.id === id) && bound().id !== id) tune(id); if (d && !d.open) show(d);
  }
  try { history.scrollRestoration = 'manual'; } catch { /* the same */ }
  addEventListener('popstate', visit); addEventListener('hashchange', visit);
  addEventListener('focusin', (e) => { const c = reel && all.find((c) => c.el.contains(e.target) && c.el !== e.target); if (c && c !== nearest() && !root.classList.contains('free')) tune(c.id, { focus: false }); });

  // ── buttons every channel can use: data-flip="1" is the next one, data-more opens the channel's sheet ──
  addEventListener('click', (e) => {
    const t = e.target.closest?.('a[href^="#"], [data-flip], [data-more], .x'); if (!t || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (t.matches('.x')) return t.closest('dialog')?.close(); /* the paper on Mail has a cross too, and shuts itself */ if (t.dataset.flip) return flip(Number(t.dataset.flip));
    if ('more' in t.dataset) { const s = $(t.dataset.more ? `#${t.dataset.more}` : 'dialog.sheet', t.closest('.ch')); open(s, e); s.scrollTop = 0; sfx('pop'); return; }
    e.preventDefault(); travel(t.hash.slice(1) || 'card');
  });
  // A sheet opens, or the guide. From the keyboard its first key is lit; a finger or a mouse needs no ring around anything, so then the sheet itself is where the reader is.
  // (Safari also rings the key a finger opened a sheet with, once the sheet is shut. html.hand says the last thing that happened was a finger or a mouse)
  for (const [e, yes] of [['pointerdown', true], ['keydown', false]]) addEventListener(e, () => { if (root.classList.contains('hand') !== yes) root.classList.toggle('hand', yes); }, { capture: true, passive: true });
  function open(d, e, first) { if (testing) return show(d, e, first); after(() => { if (!extra) { address(here.id); extra = note('pushState', here.id, { open: d.id }); } show(d, e, first); }); }
  function show(d, e, first = $('.x', d)) { if (d === guide) first = list(); else if (!d.open) { d.showModal(); d.classList.add('came'); } const h = $('h3:not(.mark)', d); if (h) { h.classList.remove('long'); h.classList.toggle('long', h.scrollWidth > h.clientWidth + 1); } seat(d); fits(d); if (e?.detail) { d.tabIndex = -1; first = d; } first.focus({ preventScroll: true }); }
  function fits(d) { // half a title above a sheet looks like rubble: a sheet that would reach into it takes the whole screen
    if (!d.matches('.sheet')) return; d.classList.remove('full'); d.style.bottom = ''; const c = all.find((c) => c.el.contains(d)), t = c && $('h2', c.scene), r = d.getBoundingClientRect(), top = H - r.height, D = devicePixelRatio || 1; if (r.width < W - 1 || top <= 0) return;
    if (reel && t && top < t.getBoundingClientRect().bottom + 5 * U) d.classList.add('full'); else d.style.bottom = `${(top - Math.ceil(top * D - 0.02) / D).toFixed(3)}px`; // text has any height it likes: the sheet still begins on a whole pixel of the screen, and so does all that is drawn in it
  }
  for (const d of $$('dialog')) { d.id ||= d.closest('.ch').id + '-sheet'; d.addEventListener('close', () => { setTimeout(() => { if (!d.open) d.classList.remove('came'); }, 200); if (extra && !$('dialog[open]') && !lid?.step) { extra = false; leaving = performance.now(); history.back(); } }); }
  for (const d of $$('dialog')) { // a tap beside it closes it (Safari only tells the sheet itself), and a finger or a wheel beside it, or on one with nothing to scroll, leaves the channel behind it alone
    const beside = (p) => { const r = d.getBoundingClientRect(); return p.clientX < r.left || p.clientX > r.right || p.clientY < r.top || p.clientY > r.bottom; }, stuck = (e, p) => beside(p) || (d.scrollHeight <= d.clientHeight && !e.target.closest('pre')); let loose = false, pull = null;
    d.addEventListener('click', (e) => { if (e.target === d && beside(e)) d.close(); });
    d.addEventListener('wheel', (e) => { if (!e.ctrlKey && stuck(e, e)) e.preventDefault(); }, { passive: false });
    // What came up from the bottom goes back down with your finger: from its header at any time, from anywhere while it stands at its top. Far enough or fast enough, and it is shut
    const slide = (y, how = '') => { d.style.transition = how; d.style.transform = y ? `translateY(${typeof y === 'number' ? `${Math.round(y / U) * U}px` : y})` : ''; d.style.setProperty('--dim', typeof y === 'number' ? (0.72 * (1 - clamp(y / d.offsetHeight))).toFixed(2) : 0); };
    const free = () => { slide(0); d.style.removeProperty('--dim'); };
    d.addEventListener('touchstart', (e) => { const p = e.touches[0]; loose = stuck(e, p); pull = e.touches.length < 2 && !beside(p) && d.offsetWidth > W - 1 && (d.scrollTop < 1 || e.target.closest('header, .top')) && !e.target.closest('input, textarea') && getComputedStyle(e.target).touchAction !== 'none' ? { x: p.clientX, y: p.clientY, at: 0, t: e.timeStamp, v: 0 } : null; }, { passive: true });
    d.addEventListener('touchmove', (e) => {
      const p = e.touches[0]; if (pull && e.touches.length > 1) { if (pull.on) free(); pull = null; }
      if (pull && !pull.on) { const x = p.clientX - pull.x, y = p.clientY - pull.y; if (y > 0 && y >= Math.abs(x) && e.cancelable) pull.on = true; else if (x || y) pull = null; } // the first move says which way: down is ours, the rest is the browser's
      if (pull) { e.preventDefault(); const y = Math.max(0, p.clientY - pull.y - 6), dt = Math.max(1, e.timeStamp - pull.t); pull.v = lerp(pull.v, (y - pull.at) / dt, 0.6); pull.at = y; pull.t = e.timeStamp; slide(y); return; }
      if (loose && e.touches.length < 2 && e.cancelable) e.preventDefault();
    }, { passive: false });
    for (const end of ['touchend', 'touchcancel']) d.addEventListener(end, (e) => {
      const was = pull; pull = null; if (!was?.on || !was.at) return; const go = end === 'touchend' && (was.at > Math.min(150, d.offsetHeight * 0.3) || (was.v > 0.3 && was.at > 24 && e.timeStamp - was.t < 120));
      if (calm.matches) { if (go) away(d); return free(); } slide(go ? '100%' : 0, `transform ${go ? '0.16s steps(5)' : '0.14s steps(4)'}`); setTimeout(() => { if (go) away(d); free(); }, go ? 170 : 150);
    }, { passive: true });
  }
  for (const s of $$('dialog.sheet')) { const h = $('h3', s); if (h && !h.parentElement.matches('header')) { const top = document.createElement('header'); h.replaceWith(top); top.append(h); } const top = $('header', s); if (top && !$('.x', top)) { const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.setAttribute('aria-label', 'Close'); top.append(x); } }

  // ── the dial ────────────────────────────────────────────────────────────────────────────────────
  const dialEl = $('#dial'), rail = $('#dial .row'), keys = $$('#dial a'), pin = $('#pin'), tab = $('#tab'), tag = $('#name'), guide = $('#guide'); let needle = 0;
  const loose = (el) => parseFloat(getComputedStyle(el).fontSize) * 3 / 56, whole = (v) => Math.round(v * devicePixelRatio) / devicePixelRatio; // loose: after every letter the pixel face leaves one of its own pixels free, so the middle of a letter is not the middle of its box
  function dial() { // where every letter is, and its middle; each is moved the last half pixel, so that it stands on whole ones
    for (const k of keys) { k.x = k.offsetLeft; k.w = k.offsetWidth; k.firstElementChild.style.translate = ''; }
    const at = keys.map((k) => k.firstElementChild.getBoundingClientRect()), left = rail.getBoundingClientRect().left, gap = loose(keys[0]);
    keys.forEach((k, i) => { const x = Math.round(at[i].left / P) * P; k.firstElementChild.style.translate = `${(x - at[i].left).toFixed(3)}px 0`; k.mid = whole(x + (at[i].width - gap) / 2 - 4 * U) + 4 * U - left; });
  }
  function turn(dt) { // the light over the letters goes where the page goes
    const mid = (i) => i < 1 ? -9 * U : keys[i - 1].mid, from = mid(here.i), x = lerp(from, mid(Math.min(here.i + 1, all.length - 1)), f); needle = dt && !next ? lerp(needle, x, 1 - Math.exp(-dt * 22)) : x; const at = `translateX(${(from + Math.round((needle - from) / U) * U).toFixed(3)}px)`; if (at !== pin.at) pin.style.transform = pin.at = at; pin.hidden = here.i === 0 && !next;
  }
  // slide a thumb along it: the channels fly by, each with a burst of static, and the name stands over your thumb
  const named = (c, small = false) => { $('b', tag).textContent = c.name; tag.style.setProperty('--lit', c.lit); tag.classList.toggle('small', small); tag.classList.add('on'); }, stand = (x) => { const w = tag.offsetWidth; tag.style.transform = `translateX(${(Math.round(clamp(x - w / 2, 2 * U, W - w - 2 * U) / U) * U).toFixed(2)}px)`; };
  const read = (k) => { if (grab?.moved) return; if (!k) return tag.classList.remove('on'); const r = k.getBoundingClientRect(); named(all[keys.indexOf(k) + 1], true); stand(r.left + r.width / 2); };
  rail.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') read(e.target.closest('a')); }); rail.addEventListener('pointerleave', () => read());
  rail.addEventListener('focusin', (e) => { if (!root.classList.contains('hand')) read(e.target.closest('a')); }); rail.addEventListener('focusout', () => read());
  let grab = null; const under = (x) => { let best = 0; keys.forEach((k, i) => { if (Math.abs(k.x + k.w / 2 - x) < Math.abs(keys[best].x + keys[best].w / 2 - x)) best = i; }); return best + 1; };
  rail.addEventListener('pointerdown', (e) => { if (e.button) return; grab = { x: e.clientX, moved: false, at: here.i, left: rail.getBoundingClientRect().left }; });
  addEventListener('pointermove', (e) => {
    if (!grab) return; if (!grab.moved) { if (Math.abs(e.clientX - grab.x) < 7) return; grab.moved = true; try { rail.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ } }
    const i = under(e.clientX - grab.left), c = all[i]; if (i !== grab.at || !tag.classList.contains('on')) { grab.at = i; if (i !== nearest().i) { if (!calm.matches) fuzz = 0.8; sfx('tick'); jump(i); } named(c); }
    stand(e.clientX);
  });
  const drop = () => { if (!grab) return; const was = grab; grab = null; tag.classList.remove('on'); if (was.moved) { address(all[was.at].id); const eat = (e) => { e.preventDefault(); e.stopPropagation(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 60); } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop); rail.addEventListener('dragstart', (e) => e.preventDefault());
  dialEl.addEventListener('keydown', (e) => { const i = keys.indexOf(document.activeElement), to = { ArrowLeft: i - 1, ArrowRight: i + 1 }[e.key]; if (i >= 0 && keys[to]) { e.preventDefault(); keys[to].focus(); } });
  // ── the list of all channels, and on a wide screen the set beside it ──
  // The set is no picture: the channel you point at plays in it, as small as the glass is, and when you choose it, it grows. origin: the channel you came from, where ✕ and Back return to
  const rows = $$('.listing a', guide), glass = $('#tv .glass'), about = $('#about'); let tv = null, dwell = 0;
  tab.addEventListener('click', (e) => { sfx('snow'); open(guide, e); });
  function list() { // → the row that is lit first
    origin = bound(); if (!guide.open) guide.showModal(); for (const a of rows) a.toggleAttribute('aria-current', a.hash === `#${origin.id}`); const at = rows[origin.i - 1]; guide.scrollTop = 0; stage(); if (tv) { fuzz = calm.matches ? 0 : 1; shine(origin); } else if (at && at.getBoundingClientRect().bottom > H) at.scrollIntoView({ block: 'center' }); return at ?? $('#shut');
  }
  function tiles() { // each letter in the middle of its tile, on whole pixels of the screen. (It stands on a line three quarters down its box, and is 10 of its own pixels high)
    const box = rows.map((a) => a.firstElementChild), word = document.createRange(), g = loose(box[0]), px = (v) => `${Math.max(0, 2 * v).toFixed(3)}px`; for (const i of box) i.style.padding = '';
    const by = box.map((i) => { word.selectNodeContents(i); const r = i.getBoundingClientRect(), w = word.getBoundingClientRect(); return [whole(r.left + (r.width - w.width + g) / 2) - w.left, whole(r.top + (r.height - 10 * g) / 2) - w.top - Math.round(w.height * 0.75) + 10 * g]; });
    box.forEach((i, n) => { const [x, y] = by[n]; i.style.padding = `${px(y)} ${px(-x)} ${px(-y)} ${px(x)}`; }); // (what stands in the middle goes half as far as it is pushed)
  }
  function stage() { // how big the set can be, and still every pixel of the art is a whole number of the screen's
    const room = reel && wide && !root.classList.contains('low'); guide.classList.toggle('room', room); if (!room) { tiles(); tv = null; root.classList.remove('tv'); return; }
    const px = Math.round(U * devicePixelRatio), w = W / U, k = Math.max(1, Math.floor(px * Math.min((w - 160) / w, (H / U - 88) / high) + 0.01)) / px, whole = (v) => Math.floor(v * k / P + 0.01) * P;
    guide.style.setProperty('--tw', `${whole(W)}px`); guide.style.setProperty('--th', `${whole(high * U)}px`); glass.parentElement.style.translate = ''; const r = glass.getBoundingClientRect(), x = Math.round(r.left / P) * P, y = Math.round(r.top / P) * P; glass.parentElement.style.translate = `${x - r.left}px ${y - r.top}px`; tiles();
    tv = { k, x, y }; root.style.setProperty('--tv', `translate(${x}px, ${y}px) scale(${k})`); root.classList.add('tv');
  }
  function shine(c) { // its row lights up, it says what it is, and the room takes its light
    for (const a of rows) a.classList.toggle('at', a.hash === `#${c.id}`); const [b, s] = about.children, a = rows[c.i - 1]; b.textContent = a ? $('em', a).textContent : ''; s.textContent = $('.third .line', c.el).textContent.trim();
    [['--glow', 0.5], ['--dusk', 0.64], ['--wall', 0.76]].forEach(([n, k]) => guide.style.setProperty(n, mix(c.key, '#0d0820', k)));
  }
  const zap = (a) => { const c = a && all[rows.indexOf(a) + 1]; if (!tv || !c || a.classList.contains('at')) return; shine(c); clearTimeout(dwell); dwell = setTimeout(() => { if (!tv || c === nearest()) return; fuzz = calm.matches ? 0 : 1; sfx('tick'); jump(c.i); }, 70); };
  guide.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') zap(e.target.closest('.listing a')); }); guide.addEventListener('focusin', (e) => zap(e.target.closest('.listing a')));
  guide.addEventListener('close', () => { // chosen, or not: then the channel you came from is on again
    clearTimeout(dwell); const from = origin, was = tv; origin = tv = null; if (from && from !== bound()) { fuzz = calm.matches ? 0 : 1; jump(from.i); } if (!was) return;
    root.classList.add('grow'); root.classList.remove('tv'); setTimeout(() => root.classList.remove('grow'), 230); wake();
  });
  guide.addEventListener('keydown', (e) => { // up and down through the list; left and right to the other column, where there is one
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return; const i = rows.indexOf(document.activeElement), tall = rows.filter((r) => r.offsetLeft === rows[0].offsetLeft).length, side = tall < rows.length ? tall : 1;
    const by = { ArrowDown: 1, ArrowUp: -1, ArrowRight: side, ArrowLeft: -side }[e.key]; if (!by) return; e.preventDefault(); if (i >= 0 && by === -side && side > 1 && i < side) return; const to = i < 0 ? here.i - 1 : i + by; rows[clamp(to, 0, rows.length - 1)].focus();
  });

  /*SOUND*/

  // ── each channel's own script: PT.set(id, { mount, show, land, frame, leave, hide }) ─────────────
  //   mount  once, just before it is first seen     show / hide   it is (no longer) on the screen, wholly or partly
  //   land   the reader has stopped here             leave         and has gone again
  //   frame  every picture while it is on, unless motion is off: { t, dt, f } with f 1 when it fills the screen
  const sets = {}, state = {}, guests = []; // guests: PT.watch(fn) is told whenever any channel lands, leaves or draws: fn(what, channel, api, more)
  const api = { $, $$, clamp, sfx, flip, open, cover, uncover, seat, hash, calm: () => calm.matches, point, get width() { return W; }, get height() { return H; }, get dot() { return U; }, get half() { return P; }, get wide() { return wide; } };
  function set(id, s) { const c = all.find((x) => x.id === id); if (!c) return; sets[id] = Object.assign(s, { c }); if (c.on) { call(c, 'show'); if (c.live) call(c, 'land'); if (c === here) root.classList.remove('there'); } else if (s.early) spare(() => mount(id), 200); } // on a slow line the reader can be there before the script is
  function call(c, what, ...more) { if (what === 'land' || what === 'leave' || what === 'frame') for (const g of guests) try { g(what, c, api, ...more); } catch (e) { console.error('watch', e); guests.splice(guests.indexOf(g), 1); }
    const s = sets[c.id]; if (!s) return; if (!(state[c.id] ??= {}).up) { if (what === 'hide' || what === 'leave') return; mount(c.id); } try { s[what]?.(c.el, api, ...more); } catch (e) { console.error('set', c.id, e); delete sets[c.id]; } }
  function mount(id) { const s = sets[id], is = (state[id] ??= {}); if (!s) { if (id !== 'card') scripts(); return; } if (is.up) return; is.up = true; up(s.c); try { s.mount?.(s.c.el, api); } catch (e) { console.error('set', id, e); delete sets[id]; } }

  // ── what can wait ───────────────────────────────────────────────────────────────────────────────
  // The first screen comes alone. When it stands, the channels' scripts follow, and the channels themselves with their pictures and the typeface of
  // their words, the nearest first, one at a time (base.css keeps a channel out of the page until it is `up`). Whoever is faster gets the one they go to at once.
  function up(c) { if (!c.up) { c.up = true; c.el.classList.add('up'); } }
  function scripts() { if (scripts.sent) return; scripts.sent = true; const s = document.createElement('script'); s.src = 'sets.js'; document.body.append(s); }
  const spare = (f, ms) => setTimeout(() => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 900 }) : f(), ms), far = (c) => Math.abs(c.i - here.i - 0.1);
  function follow() { const c = all.filter((c) => !c.up).sort((a, b) => far(a) - far(b))[0]; if (c) { up(c); spare(follow, 90); } }
  const others = () => { scripts(); spare(follow, 60); };

  // ── the clock ───────────────────────────────────────────────────────────────────────────────────
  let last = 0, clock = 0, slow = 0, nap = 0, busy = 1;
  function frame(dt) {
    if (tv) root.classList.remove('tv'); // (what measures itself in here finds everything at its own size: nothing is painted before the last line)
    clock += dt; if (held && (touching || performance.now() > held.till)) held = null; if (held && reel && Math.abs(scrollY - held.i * unit) > 1) { const h = held; jump(h.i); held = h; } const y = lastY; settle(dt); if (scrollY !== y) busy = 1.2; point.h *= Math.exp(-dt * 0.9); busy -= dt; place(); landed(dt);
    if (all[0].on) { if (point.h > 0.02) astir = 1.5; if ((astir -= dt) > 0) { rise(dt); letters(dt); } lounge(dt); }
    if (dt && !calm.matches) for (const c of all) if (c.on) call(c, 'frame', { t: clock, dt, f: c === next ? f : 1 - f });
    turn(dt); edges(clock, dt || 1); draw(clock); if (tv) root.classList.add('tv');
  }
  const resting = () => busy < 0 && point.h < 0.05 && !next && !fuzz, wake = () => { busy = 1.2; if (nap) { clearTimeout(nap); nap = 0; requestAnimationFrame(loop); } };
  function loop(ms) { // sixty pictures a second, or whatever the screen does; thirty while nothing happens, and in between the browser may sleep
    if (!(running = !calm.matches)) return; const raw = (ms - last) / 1000, rested = resting(); last = ms;
    if (raw < 0.2) { slow = lerp(slow, rested ? raw / 2 : raw, 0.04); if (slow > 0.075 && gl) { root.classList.remove('gl'); gl = null; } } // too slow even for this few pixels: flat colour
    frame(Math.min(0.06, raw)); if (resting()) nap = setTimeout(() => { nap = 0; requestAnimationFrame(loop); }, 25); else requestAnimationFrame(loop);
  }
  const heat = (e) => { const o = tv ?? { k: 1, x: 0, y: 0 }; point.x = (e.clientX - o.x) / o.k / W; point.y = (e.clientY - o.y) / o.k / H; point.h = 1; wake(); };
  addEventListener('pointermove', heat, { passive: true }); addEventListener('pointerdown', heat, { passive: true });
  // ── holding still: without motion nothing runs, and the picture is drawn again when the page has moved ──
  const hold = $('#hold'), STILL = 'primetime-still'; let running = false, wait = 0, soon = 0;
  const unlinked = () => Object.values(programs).some((o) => !ready(o) && !o.dead), once = () => { clock ||= 4; idle = 1; frame(0); clearTimeout(soon); if (gl && unlinked()) soon = setTimeout(once, 250); };
  function go() {
    clearInterval(wait); hold.hidden = device.matches; hold.textContent = calm.matches ? 'Motion: off' : 'Motion: on'; if (testing) return;
    if (calm.matches) { once(); wait = setInterval(() => { once(); if (!gl || !unlinked()) clearInterval(wait); }, 250); }
    else if (!running) { running = true; requestAnimationFrame((ms) => { last = ms; loop(ms); }); }
  }
  function motion(change) { const live = all.filter((c) => c.on); for (const c of live) { if (c.live) call(c, 'leave'); call(c, 'hide'); } change(); for (const c of live) { call(c, 'show'); if (c.live) call(c, 'land'); } go(); }
  hold.addEventListener('click', () => motion(() => { const still = root.classList.toggle('still'); try { if (still) localStorage.setItem(STILL, '1'); else localStorage.removeItem(STILL); } catch { /* then it lasts as long as the page */ } }));
  device.addEventListener?.('change', () => motion(() => {}));
  // on paper it is the plain page (src/plain.css), whatever is on the screen
  let paper = null; addEventListener('beforeprint', () => { if (paper !== null) return; paper = root.className; root.className = 'plain'; });
  addEventListener('afterprint', () => { if (paper === null) return; root.className = paper; paper = null; measure(); jump(rest); });
  addEventListener('scroll', () => { wake(); if (calm.matches && !testing) once(); }, { passive: true });
  function start() {
    measure(); const id = location.hash.slice(1); if (id) { jump((all.find((c) => c.id === id) ?? all[0]).i); idle = 1; } place(); root.classList.remove('front'); if (testing || !here.i) root.classList.remove('there'); measure(); turn(0); rest = here.i;
    // a turned phone or a resized window: the same channel stays on, or the one a swipe was going to. The browser may still be scrolling towards where that was, so it is held there for a moment
    const refit = () => { const i = held?.i ?? (goal >= 0 ? goal : next ? (touching ? f > 0.5 : went > 0) ? next.i : here.i : rest), was = unit, set = reel; root.classList.remove('tv'); measure(); if (reel !== set || (reel && Math.abs(unit - was) > 1)) { jump(i); held = { i, till: performance.now() + 700 }; } if (calm.matches && !testing) once(); };
    addEventListener('resize', refit); const eye = new ResizeObserver(refit); eye.observe(all[0].scene); eye.observe($('.line', all[0].el)); // and when the typeface comes late: then the words get taller
    document.fonts?.ready.then(() => { measure(); if (id && !lastY) jump(all.find((c) => c.id === id)?.i ?? 0); });
    if (testing) { all.forEach(up); scripts(); clock = Number(args.get('still')) || 0; return; } go();
    const was = history.state?.open, d = was && !root.classList.contains('boot') && document.getElementById(was); if (d) { extra = true; show(d); } else if (was) note('replaceState', here.id); // the sheet you had open when you went off to the game is open when you come back
    if (id) scripts(); if (document.readyState === 'complete') others(); else addEventListener('load', others, { once: true });
  }
  const step = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) frame(dt); return { on: here.id, f, waiting: Object.values(programs).filter((o) => !ready(o) && !o.dead).map((o) => o.id), dead: Object.values(programs).filter((o) => o.dead).map((o) => o.id) }; };
  return { set, watch: (fn) => guests.push(fn), start, step, api, all, sets, jump, flip, tune, go: () => ({ here: here.id, next: next?.id, f, U, W, H, high, reel, unit }) };
})();
