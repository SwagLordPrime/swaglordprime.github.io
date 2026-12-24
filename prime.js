/* The same with its notes: github.com/SwagLordPrime/swaglordprime.github.io, in src/ */
const PT = window.PT = (() => {
  const CH = [{"id":"scoria","letter":"S","name":"SCORIA","key":"#ff5a1f","bg":"#140a08","ink":"#fbe9d2","into":"melt","lit":"#ff5a1f","tile":"#ff5a1f"},{"id":"workbench","letter":"W","name":"Up next","key":"#ffcc00","bg":"#221100","ink":"#fff6df","into":"melt","lit":"#ffcc00","tile":"#ffcc00"},{"id":"common-room","letter":"A","name":"Common Room","key":"#33ccff","bg":"#33ccff","ink":"#0a1838","into":"melt","lit":"#33ccff","tile":"#33ccff"},{"id":"grimoire","letter":"G","name":"GRIMOIRE","key":"#00bb66","bg":"#03160d","ink":"#eef6dc","into":"melt","lit":"#00bb66","tile":"#00bb66"},{"id":"live-translator","letter":"L","name":"Live Translator","key":"#ff3388","bg":"#ff3388","ink":"#22020f","into":"zap","lit":"#ff3388","tile":"#ff3388"},{"id":"estate-memory","letter":"O","name":"Estate Memory","key":"#ff9955","bg":"#221155","ink":"#fff6df","into":"zap","lit":"#ff9955","tile":"#ff9955"},{"id":"vault","letter":"R","name":"The Vault","key":"#3355ff","bg":"#1128d6","ink":"#ffffff","into":"zap","lit":"#5471ff","tile":"#1128d6"},{"id":"mylife","letter":"D","name":"MyLife Hub","key":"#f2382c","bg":"#f2382c","ink":"#140303","into":"zap","lit":"#f2382c","tile":"#f2382c"},{"id":"proof","letter":"P","name":"Proof","key":"#fffdf4","bg":"#eeeedd","ink":"#111111","into":"feed","lit":"#f3f1ea","tile":"#eeeedd"},{"id":"rules","letter":"R","name":"House rules","key":"#cc1111","bg":"#ddddcc","ink":"#111111","into":"feed","lit":"#da4848","tile":"#cc1111"},{"id":"infomercial","letter":"I","name":"39 questions","key":"#ffaa00","bg":"#1b0f04","ink":"#fff6df","into":"feed","lit":"#ffaa00","tile":"#ffaa00"},{"id":"contact","letter":"M","name":"Mail","key":"#88ddcc","bg":"#88ddcc","ink":"#16101c","into":"feed","lit":"#88ddcc","tile":"#88ddcc"},{"id":"sign-off","letter":"E","name":"Good night","key":"#8866ff","bg":"#0e0626","ink":"#fff6df","into":"off","lit":"#8866ff","tile":"#8866ff"}], WORLD = {"scoria":"vec3 world(vec2 p,vec2 uv){\n vec2 q=floor(pix())/11.0,i=floor(q),f=fract(q);float a=9.0,b=9.0;vec2 who=vec2(0.0);\n for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){\n vec2 g=vec2(float(x),float(y)),d2=g+0.12+0.76*hash2(i+g)- f;float d=length(d2);if(d<a){b=a;a=d;who=i+g;}else if(d<b)b=d;\n}\n float hot=0.5+0.5*sin(uT*0.7+6.283*hash(floor(who/3.0)));\n if(b - a<0.09)return mix(vec3(0.722,0.224,0.059),vec3(1.0,0.353,0.122),step(0.5,hot));\n return hash(who)>0.62?vec3(0.204,0.114,0.090):vec3(0.141,0.075,0.059);\n}"}, COMMON = "precision highp float;\nuniform vec2 uR;\nuniform float uT;\nvarying vec2 vUv;\nfloat hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nvec2 hash2(vec2 p){float n=hash(p);return vec2(n,hash(p+n+17.13));}\nvec2 pix(){return vUv*uR;}\n";
  const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
  const args = new URLSearchParams(location.search), testing = args.has('still'), plain = args.has('plain');
  const device = matchMedia('(prefers-reduced-motion: reduce)'), calm = { get matches() { return device.matches || root.classList.contains('still'); } };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  if (plain) { // everything under each other, as with no script at all: the toys are pictures, and the clip gets the browser's own keys
    for (const e of $$('.scene button')) e.disabled = true; for (const e of $$('.scene [tabindex]')) e.removeAttribute('tabindex'); for (const e of $$('video')) e.controls = true;
    return { set() {}, start() {}, watch() {} };
  }
  const bend = (r) => Array.from({ length: r }, (_, i) => r - Math.round(Math.sqrt(r * r - (r - i - 0.5) ** 2))).filter((n) => n > 0); // a round corner as steps: how far in each row starts
  const rr = (x, y, w, h, a = 0, b = 0, c = 0, d = 0) => {
    if (w < 1 || h < 1) return ''; const k = Math.min(w, h), [A, B, C, D] = [a, b, c, d].map((r) => bend(Math.min(r, k))), X = x + w, Y = y + h;
    let p = `M${x + (A[0] ?? 0)} ${y}H${X - (B[0] ?? 0)}`; B.forEach((_, i) => { p += `V${y + i + 1}H${X - (B[i + 1] ?? 0)}`; }); p += `V${Y - C.length}`;
    for (let i = C.length; i--;) p += `H${X - C[i]}V${Y - i}`; p += `H${x + (D[0] ?? 0)}`; D.forEach((_, i) => { p += `V${Y - i - 1}H${x + (D[i + 1] ?? 0)}`; }); p += `V${y + A.length}`;
    for (let i = A.length; i--;) p += `H${x + A[i]}V${y + i}`; return p + 'Z';
  };
  const weigh = (w, h) => { let s = Math.round(clamp(w * 0.28, 2, h * 0.26)); s += (w - s) % 2; return [s, Math.round(clamp(h * 0.09, Math.min(s * 0.8, h * 0.17), Math.max(s, h * 0.12)))]; };
  function glyph(ch, w, h, s, b, m = 0.5) {
    const r = Math.min(s, b); let t = Math.max(2, Math.round(s * 0.6)); t -= (w - t) % 2; const thin = Math.min(s, Math.floor((w - t) / 2) - Math.max(2, Math.round(w * 0.11))), in3 = (w - t) / 2; // M and W stand on three legs: the middle one is thinner, and there is always air between them
    const my = Math.round(clamp(m * h - b / 2, b * 1.5, h - b * 2.5)), mid = (w - s) / 2, end = Math.round(b * 1.8), k = Math.round((m - 0.5) * b * 0.9);
    const L = (a = 0, d = 0) => rr(0, 0, s, h, a, 0, 0, d), T = (a = 0, c = 0, t = b) => rr(0, 0, w, t, a, c, 0, 0), B = (c = 0, d = 0, t = b) => rr(0, h - t, w, t, 0, 0, c, d);
    switch (ch) {
      case 'S': { const gap = Math.round(h * 0.13), e = Math.round(b * 1.45), y = Math.round(clamp(m * h - b / 2, e + gap, h - e - gap - b)); return T(r, r) + rr(0, 0, s, y + b, r, 0, 0, r) + rr(0, y, w, b, 0, r, 0, r) + rr(w - s, y, s, h - y, 0, r, r, 0) + B(r, r) + rr(w - s, 0, s, e, 0, r, 0, 0) + rr(0, h - e, s, e, 0, 0, 0, r); }
      case 'W': return rr(0, 0, thin, h, 0, 0, 0, r) + rr(w - thin, 0, thin, h, 0, 0, r, 0) + B(r, r) + rr(in3, my, t, h - my);
      case 'A': return L(r, 0) + rr(w - s, 0, s, h, 0, r, 0, 0) + T(r, r) + rr(0, my, w, b);
      case 'G': { const x = Math.round(w * 0.5), y = Math.round(clamp(my, end + h * 0.18, h - b * 2.2)); return L(r, r) + T(r, r) + B(r, r) + rr(w - s, y, s, h - y, 0, 0, r, 0) + rr(x, y, w - x, b) + rr(w - s, 0, s, end, 0, r, 0, 0); }
      case 'L': { const x = Math.round(s * 0.8); return L(0, r) + B(0, r, b - k) + rr(w - x, h - end + k * 2, x, end - k * 2); }
      case 'O': return L(r, r) + rr(w - s, 0, s, h, 0, r, r, 0) + T(r, r, b + k) + B(r, r, b - k);
      case 'R': { const bite = my + b + Math.round(Math.min(b * 0.5, s * 0.8)), x = Math.round(s * 0.45); return L() + T(0, r) + rr(w - s, 0, s, my + b, 0, r, r, 0) + rr(0, my, w, b, 0, 0, r, 0) + rr(w - s, my, x, h - my) + rr(w - s, bite, s, h - bite, 0, r, 0, 0); }
      case 'D': { const R = Math.min(s, h >> 1, Math.round(Math.min(w * 0.5, r * 1.7))); return L() + rr(0, 0, w - R, b + k) + rr(0, h - b + k, w - R, b - k) + rr(w - s, 0, s, h, 0, R, R, 0); } // the bars end where the curve begins, or their corners would stick out of it
      case 'P': return L() + T(0, r) + rr(w - s, 0, s, my + b, 0, r, r, 0) + rr(0, my, w, b, 0, 0, r, 0);
      case 'I': return rr(mid, 0, s, h) + T(0, 0, b + k) + B(0, 0, b - k);
      case 'M': return rr(0, 0, thin, h, r, 0, 0, 0) + rr(w - thin, 0, thin, h, 0, r, 0, 0) + T(r, r) + rr(in3, 0, t, my + b);
      case 'N': { const n = w - s, y = (i) => Math.round(i * h / (n + 1)); let p = L() + rr(n, 0, s, h); for (let i = 0; i <= n; i++) p += rr(i, y(i), s, y(i + 1) - y(i)); return p; } // the slope goes down in stairs
      case 'E': return L() + T() + B() + rr(0, my, Math.round(w * 0.86), b);
    }
    return '';
  }
  const all = [{ id: 'card', letter: '', name: 'SwagLordPrime', lit: '#f3f1ea', key: '#f3f1ea', bg: '#080808', ink: '#f3f1ea', into: 'zap', el: $('#card') }, ...CH.map((c) => ({ ...c, el: document.getElementById(c.id) }))];
  for (const c of all) { c.scene = $('.scene', c.el); c.i = all.indexOf(c); if (c.id === 'card' || WORLD[c.id]) c.scene.classList.add('world'); }
  let W = 0, H = 0, U = 3, P = 1.5, unit = 1, reel = false, wide = false; // the window, one pixel of the art, one of the small type, and one channel's length of page
  let here = all[0], next = null, f = 0, high = 0; // what is on, what is coming in, how far in (0 to 1), and how many pixels of the art the scene is high
  const canvas = $('#tube'), targets = [], programs = {};
  let gl = null, quad = null, blocks = null, screen = null;
  const VERT = 'attribute vec2 a;varying vec2 vUv;uniform float uFlip;void main(){vUv=vec2(a.x*.5+.5,uFlip>0.?.5-a.y*.5:a.y*.5+.5);gl_Position=vec4(a,0.,1.);}';
  const MAIN = '\nvoid main(){gl_FragColor=vec4(world((vUv-.5)*uR/min(uR.x,uR.y),vUv),1.);}', FLAT = 'precision highp float;uniform vec4 uK;void main(){gl_FragColor=uK;}';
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
    const v = [], w = canvas.width, h = canvas.height, rect = (x0, y0, x1, y1) => { const [l, r] = [x0, x1].map((x) => x / w * 2 - 1), [t, m] = [y0, y1].map((y) => 1 - y / h * 2); v.push(l, t, r, t, l, m, l, m, r, t, r, m); };
    if (cut.box) rect(...cut.box); else cut.at.forEach((y, i) => { if (y > 0) rect(i * cut.w, 0, (i + 1) * cut.w, y); });
    if (!v.length) return; gl.bindBuffer(gl.ARRAY_BUFFER, blocks); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STREAM_DRAW); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, a); gl.drawArrays(gl.TRIANGLES, 0, v.length / 2);
  }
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
  let bars = [];
  function measure() {
    const m = PTfit(), was = reel; U = m.dot; P = m.half; wide = m.wide; reel = m.reel; W = root.clientWidth; H = innerHeight; unit = all[1].el.getBoundingClientRect().height || H;
    if (reel && !was) for (const c of all) if (c.on && c !== here) on(c, false); // as a plain page several channels are on at once, as a television only this one
    const r = here.scene.getBoundingClientRect(); high = Math.round((reel ? r.height : Math.min(r.height, H)) / U);
    const w = Math.ceil(W / U), h = Math.ceil(Math.max(H, m.h) / U) + 1; for (const c of [canvas, over]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = `${w * U}px`; c.style.height = `${h * U}px`; }
    if (!reel) { next = null; f = 0; for (const c of all) c.scene.style.clipPath = ''; } layCard(); dial(); for (const c of all) if (c.on) seat(c.scene); const d = $('dialog[open]'); if (d) { seat(d); fits(d); if (d === guide) stage(); }
  }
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
    let down = 0, going = false; const press = (yes) => d.el.classList.toggle('press', yes);
    d.el.addEventListener('pointerdown', (e) => { if (e.button) return; down = performance.now(); press(true); }); for (const e of ['pointercancel', 'pointerleave']) d.el.addEventListener(e, (e) => { if (!going && (e.type !== 'pointerleave' || e.pointerType === 'mouse')) press(false); }); d.el.addEventListener('dragstart', (e) => e.preventDefault()); addEventListener('pointerup', () => { if (d.el.classList.contains('press')) setTimeout(() => { if (!going) press(false); }, 90); });
    d.el.addEventListener('click', (e) => {
      if (going || calm.matches || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { going = false; setTimeout(press, 240, false); return; }
      e.preventDefault(); e.stopPropagation(); press(true); going = true; setTimeout(() => { if (going) d.el.click(); }, clamp(down + 130 - performance.now(), 0, 130)); down = Infinity;
    });
  }
  const SIGNS = [[0, 3, 11], [1, 6, 8], [2, 7, 10], [4, 9, 12]], sign = { turn: 0, t: 0, up: null, done: testing && !args.has('signs') };
  function signs(dt) {
    const show = (d) => { if (sign.up === d) return; sign.up?.el.classList.remove('sign'); sign.up = d; d?.el.classList.add('sign'); };
    if (!all[0].live || root.classList.contains('boot') || calm.matches) { show(null); if (sign.t) { sign.t = 0; sign.turn++; sign.done = testing && !args.has('signs'); } return; }
    if (sign.done) return show(null); sign.t += dt; const s = sign.t - 0.7, n = Math.floor(s / 1.4); if (n > 2) sign.done = true; show(s > 0 && n < 3 && s - n * 1.4 < 1.2 ? doors[SIGNS[sign.turn % 4][n]] : null);
  }
  for (const e of ['pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { sign.done = true; }, { capture: true, passive: true });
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
  addEventListener('click', (e) => {
    const t = e.target.closest?.('a[href^="#"], [data-flip], [data-more], .x'); if (!t || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (t.matches('.x')) return t.closest('dialog')?.close(); /* the paper on Mail has a cross too, and shuts itself */ if (t.dataset.flip) return flip(Number(t.dataset.flip));
    if ('more' in t.dataset) { const s = $(t.dataset.more ? `#${t.dataset.more}` : 'dialog.sheet', t.closest('.ch')); open(s, e); s.scrollTop = 0; sfx('pop'); return; }
    e.preventDefault(); travel(t.hash.slice(1) || 'card');
  });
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
    function shape(src, t, dur, vol, keep, up = 0.004) {
      const g = ctx.createGain(), v = g.gain; v.setValueAtTime(0, t); v.linearRampToValueAtTime(vol, t + up); v.exponentialRampToValueAtTime(vol * Math.max(keep, 0.004), t + Math.max(dur, up + 0.01)); v.linearRampToValueAtTime(0, t + dur + 0.012);
      src.connect(g).connect(out); src.start(t); src.stop(t + dur + 0.03); return g;
    }
    function note(kind, t, dur, vol, at, { to, arp, wob = 0, keep = 0, up } = {}) {
      const o = ctx.createOscillator(), f = hertz(at), end = to && hertz(to); o.setPeriodicWave(m[kind]); o.frequency.setValueAtTime(f, t);
      if (end || arp || wob) for (let k = 1, n = Math.ceil(dur * 60); k <= n; k++) o.frequency.setValueAtTime((end ? f * (end / f) ** (k / n) : f) * (arp ? 2 ** (arp[(k >> 1) % arp.length] / 12) : 1) * (1 + (dur < 0.25 || k > 12 ? wob * Math.sin(k * 0.72) : 0)), t + k / 60);
      return shape(o, t, dur, vol, keep, up);
    }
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
    'common-room'(x, t) { // slap bass and two pairs of hands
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
    mylife(x, t) { // it means well
      for (const d of [0, 0.11, 0.22, 0.33]) x.note('p50', t + d, 0.065, 0.26, 'B5', { keep: 0.8 }); for (const [d, n, l] of [[0.6, 'B5', 0.065], [0.73, 'Bb5', 0.075], [0.89, 'A5', 0.1]]) x.note('p50', t + d, l, 0.25, n, { keep: 0.8 });
      x.note('p50', t + 1.08, 0.62, 0.24, 'G#5', { to: 'C3', keep: 0.12 }); x.noise(t + 1.66, 0.24, 0.16, 5200, { to: 1500, up: 0.05 });
    },
    proof(x, t) { for (const d of [0, 0.1, 0.18, 0.31]) TOYS.key(x, t + d); TOYS.till(x, t + 0.44); }, // three of these and one of those
    rules(x, t) { // this is a safety announcement. It is late
      [['C5', 0], ['E5', 0.25], ['A4', 0.5]].forEach(([n, d]) => { x.note('tri', t + d, 0.6, 0.5, n); x.note('p12', t + d, 0.4, 0.1, n, { arp: CHORDS.o }); }); x.note('p25', t + 0.92, 0.32, 0.12, 1700, { to: 420, keep: 0.9, up: 0.05 }); TOYS.thud(x, t + 1.25); TOYS.boing(x, t + 1.33);
    },
    infomercial(x, t) { // brass, and more brass
      const s = 0.098; for (const [w, v, l] of [['p25', 0.2, 'Eb4! . . F4 . G4 . Bb4! - - - - . .'], ['p25', 0.18, 'G4! . . Ab4 . Bb4 . Eb5! - - - - . .'], ['p12', 0.18, 'C5! . . D5 . Eb5 . G5! - - - - . .']]) x.line(w, t, s, v, l, { keep: 0.5, wob: 0.012 });
      x.line('tri', t, s, 0.5, 'Eb3 . . F3 . G3 . Eb2 - - - - . .', { keep: 0.4 }); x.line('drum', t, s, 0.52, 'K . s k . k s Y . . . . . .'); x.note('p25', t + s * 12, 0.2, 0.16, 'Bb4', { to: 'Bb3' });
    },
    contact(x, t) { // two post horns in F, with only the notes a bare pipe has
      const s = 0.1; x.line('p50', t, s, 0.27, 'A4 C5 F5 - C5 . A5 - . G5 . F5 - - - -', { keep: 0.6, wob: 0.007 }); x.line('tri', t, s, 0.32, 'F4 A4 C5 - A4 . F5 - . C5 . A4 - - - -', { keep: 0.6 }); x.line('drum', t, s, 0.5, 'o . a o . a o . a o . a o . . .');
    },
    'sign-off'(x, t) { // four chords, and then the tone that means go to bed
      const s = 0.145; for (const [w, v, l] of [['p25', 0.18, 'B4 - C5 - A4 - G4 - -'], ['p50', 0.1, 'G4 - E4 - F#4 - D4 - -'], ['p50', 0.1, 'D4 - G4 - D4 - B3 - -'], ['tri', 0.46, 'G2 - C3 - D3 - G2 - -']]) x.line(w, t, s, v, l, { keep: 0.75, gap: 0.004 });
      x.note('tri', t + 1.33, 0.65, 0.2, 1000, { keep: 0.98 });
    },
  };
  const LEVEL = { card: 1.4, scoria: 0.47, workbench: 1.8, 'common-room': 0.98, grimoire: 0.78, 'live-translator': 1.06, 'estate-memory': 0.82, vault: 0.88, mylife: 1.05, proof: 1.05, rules: 1.1, infomercial: 0.64, contact: 0.76, 'sign-off': 0.63 }; // so that no channel is louder than the next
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
    purr: (x, t) => { for (const [from, n, rate, vol, hum] of [[0, 18, 25, 1, 88], [0.78, 13, 27, 0.72, 104]]) for (let i = 0; i < n; i++) { const at = t + from + i / rate, v = vol * Math.sin(Math.PI * (i + 1) / (n + 1)) ** 0.6; x.noise(at, 0.03, 0.62 * v, 4600 * luck(0.14), { to: 2600 }); x.note('tri', at, 0.03, 0.42 * v, hum * luck(0.03), { to: hum * 0.8 }); x.note('p50', at, 0.026, 0.3 * v, hum * 2.5 * luck(0.03)); } },
  };
  var ac = null; let main = null, air = null, toys = null, bench = null, song = null, played = ''; // (var: a channel may be left before the page has come this far)
  const speaker = $('#sound'), mute = $('#mute');
  function desk(ctx) {
    const vol = ctx.createGain(), soft = ctx.createBiquadFilter(), cap = ctx.createDynamicsCompressor(), lid = ctx.createWaveShaper(); vol.gain.value = 0.5; soft.type = 'lowpass'; soft.frequency.value = 9500; soft.Q.value = 0.3;
    cap.threshold.value = -9; cap.knee.value = 4; cap.ratio.value = 20; cap.attack.value = 0.002; cap.release.value = 0.09; lid.curve = Float32Array.from({ length: 1025 }, (_, i) => 0.85 * Math.tanh(i / 512 - 1)); // the limiter needs two thousandths of a second to wake up; the lid doesn't
    vol.connect(soft).connect(cap).connect(lid).connect(ctx.destination); return vol;
  }
  function tap() { const g = ac.createGain(); g.connect(main); return g; }
  function shut(g, now) { if (!g) return; if (now) return g.disconnect(); const t = ac.currentTime; g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + 0.14); setTimeout(() => g.disconnect(), 260); }
  function hush(now) { if (!ac) return; shut(song, now); shut(bench, now); song = bench = null; }
  function sfx(kind) {
    if (!ac || document.hidden || !TOYS[kind]) return; const t = ac.currentTime + 0.004; if (kind === 'snow') return TOYS.snow(air, t); // the static between two channels belongs to neither
    if (!bench) toys = chip(ac, bench = tap()); TOYS[kind](toys, t);
  }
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
  const sets = {}, state = {}, guests = []; // guests: PT.watch(fn) is told whenever any channel lands, leaves or draws: fn(what, channel, api, more)
  const api = { $, $$, clamp, sfx, flip, open, cover, uncover, seat, hash, calm: () => calm.matches, point, get width() { return W; }, get height() { return H; }, get dot() { return U; }, get half() { return P; }, get wide() { return wide; } };
  function set(id, s) { const c = all.find((x) => x.id === id); if (!c) return; sets[id] = Object.assign(s, { c }); if (c.on) { call(c, 'show'); if (c.live) call(c, 'land'); if (c === here) root.classList.remove('there'); } else if (s.early) spare(() => mount(id), 200); } // on a slow line the reader can be there before the script is
  function call(c, what, ...more) { if (what === 'land' || what === 'leave' || what === 'frame') for (const g of guests) try { g(what, c, api, ...more); } catch (e) { console.error('watch', e); guests.splice(guests.indexOf(g), 1); }
    const s = sets[c.id]; if (!s) return; if (!(state[c.id] ??= {}).up) { if (what === 'hide' || what === 'leave') return; mount(c.id); } try { s[what]?.(c.el, api, ...more); } catch (e) { console.error('set', c.id, e); delete sets[c.id]; } }
  function mount(id) { const s = sets[id], is = (state[id] ??= {}); if (!s) { if (id !== 'card') scripts(); return; } if (is.up) return; is.up = true; up(s.c); try { s.mount?.(s.c.el, api); } catch (e) { console.error('set', id, e); delete sets[id]; } }
  function up(c) { if (!c.up) { c.up = true; c.el.classList.add('up'); } }
  function scripts() { if (scripts.sent) return; scripts.sent = true; const s = document.createElement('script'); s.src = 'sets.js'; document.body.append(s); }
  const spare = (f, ms) => setTimeout(() => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 900 }) : f(), ms), far = (c) => Math.abs(c.i - here.i - 0.1);
  function follow() { const c = all.filter((c) => !c.up).sort((a, b) => far(a) - far(b))[0]; if (c) { up(c); spare(follow, 90); } }
  const others = () => { scripts(); spare(follow, 60); };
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
  let paper = null; addEventListener('beforeprint', () => { if (paper !== null) return; paper = root.className; root.className = 'plain'; });
  addEventListener('afterprint', () => { if (paper === null) return; root.className = paper; paper = null; measure(); jump(rest); });
  addEventListener('scroll', () => { wake(); if (calm.matches && !testing) once(); }, { passive: true });
  function start() {
    measure(); const id = location.hash.slice(1); if (id) { jump((all.find((c) => c.id === id) ?? all[0]).i); idle = 1; } place(); root.classList.remove('front'); if (testing || !here.i) root.classList.remove('there'); measure(); turn(0); rest = here.i;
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
(() => {
  const root = document.documentElement, box = document.getElementById('boot'), film = new URLSearchParams(location.search).has('boot'); if (film) root.classList.add('boot');
  if (!root.classList.contains('boot')) return box.remove();
  if (!film && document.visibilityState === 'visible' && box.getAnimations && (box.getAnimations()[0]?.currentTime ?? 0) > 1500) { root.classList.remove('boot'); return box.remove(); } // this script came late: enough waited, straight to the page
  const room = box.firstElementChild, glass = box.querySelector('.n-glass'), card = document.getElementById('card'), row = card.querySelector('.r3'), words = [...card.querySelectorAll('.line b, .hire')], star = document.getElementById('star'), dial = document.getElementById('dial'), arrow = card.querySelector('.next');
  const put = (el, k, v) => { if ((el.getAttribute(k) ?? null) !== v) v === null ? el.removeAttribute(k) : el.setAttribute(k, v); }, during = (t, a, b) => t >= a && t < b;
  const EYE = 0.3, DOWN = 0.66, CLICK = 0.8, DEAL = CLICK + 0.22, EACH = 0.034, HOT = 0.05, IN = DEAL + 13 * EACH + 0.2, FRAME = 0.05, ZOOM = [0.14, 0.34, 0.62, 1], CUT = IN + ZOOM.length * FRAME, CAT = CUT + 0.09, SAY = CUT + 0.25, END = CUT + 0.8; let over = false, first = 0, was = '', paper = null, home = null;
  function picture(k, n, hot) {
    const key = [k, n, hot].join(); if (key === was) return; was = key; const { u, w, h, high } = PTtiles(); if (!u) return;
    if (!paper) { paper = document.createElement('canvas'); paper.width = w; paper.height = h; paper.style.cssText = `width:${w * u}px;height:${h * u}px`; glass.querySelector('.n-show').append(paper); }
    home ??= glass.getBoundingClientRect(); const all = Math.max(w * u / home.width, h * u / home.height) * 1.02, mix = (a, b) => a + (b - a) * k;
    if (k) { room.style.setProperty('--d', `${mix(1, all) * home.width / 108}px`); room.style.setProperty('--cx', `${mix(home.left + home.width / 2, w * u / 2)}px`); room.style.setProperty('--cy', `${mix(home.top + home.height / 2, h * u / 2)}px`); }
    const r = glass.getBoundingClientRect(), x = Math.max(0, Math.ceil(r.left / u)), y = Math.max(0, Math.ceil(r.top / u)); paper.style.left = `${-r.left}px`; paper.style.top = `${-r.top}px`; const g = paper.getContext('2d'); g.clearRect(0, 0, w, h);
    PTtiles(g, k === 1 ? null : { x, y, w: Math.min(w, Math.floor(r.right / u)) - x, h: Math.min(k ? high : h, Math.floor(r.bottom / u)) - y }, n, hot);
  }
  function at(t) {
    if (t < CUT) {
      put(box, 'data-eye', t >= EYE ? '' : null); put(box, 'data-tail', during(t, DOWN, DOWN + 0.07) || during(t, CLICK + 0.14, CLICK + 0.2) ? '1' : during(t, DOWN + 0.07, CLICK + 0.14) ? '2' : null); const s = t - CLICK - 0.2; put(box, 'data-swing', s < 0 ? null : s < 0.09 ? '1' : s < 0.2 ? '2' : s < 0.3 ? '1' : null); put(box, 'data-press', during(t, CLICK, CLICK + 0.09) ? '' : null); put(box, 'data-on', t >= CLICK ? '' : null);
      const k = t - CLICK - 0.03; put(room, 'data-tv', k < 0 ? 'off' : k < 0.05 ? 'dot' : k < 0.1 ? 'line' : k < 0.16 ? 'slit' : 'on'); put(room, 'data-dark', k < 0.1 ? '' : null); put(box, 'data-in', t < IN ? null : '');
      if (t >= DEAL) { const n = Math.min(13, Math.floor((t - DEAL) / EACH + 1e-6) + 1); picture(t < IN ? 0 : ZOOM[Math.min(ZOOM.length - 1, Math.floor((t - IN) / FRAME + 1e-6))], n, n - Math.min(13, Math.max(0, Math.floor((t - HOT - DEAL) / EACH + 1e-6) + 1))); } return;
    }
    if (!root.classList.contains('boot-in')) { root.classList.add('boot-in'); box.style.display = 'none'; }
    const c = t - CAT; star.classList.toggle('in', c >= 0); star.classList.toggle('s0', during(c, 0, 0.045)); star.classList.toggle('s1', during(c, 0.045, 0.09)); star.classList.toggle('s2', during(c, 0.09, 0.15)); row.classList.toggle('jolt', during(c, 0.09, 0.15));
    words.forEach((w, i) => w.classList.toggle('in', t >= SAY + i * 0.16)); dial.classList.toggle('in', t >= SAY + 0.38); arrow.classList.toggle('in', t >= SAY + 0.48);
  }
  const GESTURES = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'click'];
  const skip = (e) => { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return e.key === 'Tab' && done(); e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'pointerdown' || e.type === 'touchstart') { done(true); } else done(); }; // the first touch is for the skip alone: it opens nothing and flips nothing
  function done(touch) {
    if (over) return; over = true; root.classList.remove('boot', 'boot-in'); box.remove(); for (const el of [star, dial, arrow, row, ...words]) el.classList.remove('in', 's0', 's1', 's2', 'jolt'); removeEventListener('resize', turned);
    const off = () => { for (const g of GESTURES) removeEventListener(g, skip, true); }; if (touch) setTimeout(off, 350); else off();
  }
  const turned = () => { if (paper && PTtiles().w !== paper.width) done(); }; // the window has another shape now: the page is ready, the film is not
  if (film) { PT.boot = at; return at(0); }
  for (const g of GESTURES) addEventListener(g, skip, { capture: true, passive: false }); addEventListener('resize', turned);
  const pictures = ['room', 'set', 'cat', 'tail', 'knob', 'window', 'lamp', 'reach', 'peek'].map((n) => { const i = new Image(); i.src = `images/night-${n}.png`; return i.decode().catch(() => {}); }); let ready = false; Promise.all(pictures).then(() => { ready = true; });
  const born = performance.now(), tick = (now) => {
    if (over) return; if (!ready && !first) { if (now - born > 1600) return done(); return requestAnimationFrame(tick); } // a slow line: straight to the page
    if (!first) { first = now; box.style.animation = 'none'; setTimeout(done, 5000); } const t = (now - first) / 1000; if (t >= END) return done(); at(t); requestAnimationFrame(tick);
  }; requestAnimationFrame(tick);
})();
PT.start();
