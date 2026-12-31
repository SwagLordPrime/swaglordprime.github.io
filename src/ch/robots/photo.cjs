// node src/ch/robots/photo.cjs OUT : everything the robot channel shows, drawn by the game's own code (tap/play/robots.html), eight samples to a dot. dots.py makes dots of it, art.py the pictures.
// Needs playwright, and the sign's typeface (Londrina Solid, SIL Open Font License) as a woff2 file: FONT=…
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const OUT = process.argv[2], K = 8, KEY = '#ff00ff';
const game = fs.readFileSync(path.join(__dirname, '../../../tap/play/robots.html'), 'utf8'), art = game.slice(game.indexOf('const shape = (d, fill'), game.indexOf('/* ART END */')), ink = game.match(/const INK = [^;\n]+;/)[0];
const KEEP = ['', 'door', 'spring', 'cactus', 'arm', 'cat', 'bat', 'clock'], MOODS = ['ok', 'glad', 'ouch', 'mad'], SIZES = [['s', 0.29, 1.12], ['l', 0.44, 1]]; // how large on a phone and on a computer, and how much thicker the ink has to be there
const PAINT = { sky: KEY, ray: KEY, orb: KEY, far: '#2aa7de', near: '#1b84c0', deep: '#14669a', dirt: '#ee8f5e', dirt2: '#d97744', dots: '#43b9ea' };
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), size = {}; p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 300))); fs.mkdirSync(OUT, { recursive: true });
  await p.setContent('<body style="margin:0;background:#f0f"></body>'); await p.addScriptTag({ content: `${art.includes('const INK') ? '' : ink}\n${art}\nwindow.ART = { PART_ART, robotArt, crusherArt, yard };` });
  await p.addStyleTag({ content: `@font-face { font-family: Sign; src: url(data:font/woff2;base64,${fs.readFileSync(process.env.FONT).toString('base64')}); font-weight: 900; } * { box-sizing: border-box; }` }); await p.evaluate(() => document.fonts.load('900 40px Sign'));
  const thick = (x, t) => x.replace(/stroke-width="([\d.]+)"/g, (m, n) => `stroke-width="${(+n * t).toFixed(2)}"`), bare = (x) => x.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const shot = async (html, w, h, name) => { size[name] = [w, h]; await p.setViewportSize({ width: w * K, height: h * K }); await p.evaluate((x) => { document.body.innerHTML = x; }, html); await p.screenshot({ path: `${OUT}/${name}.png` }); };
  const svg = (name, [x, y, w, h], s, a, t = 1) => { const W = Math.ceil(w * s), H = Math.ceil(h * s); return shot(`<svg viewBox="${x} ${y} ${W / s} ${H / s}" width="${W * K}" height="${H * K}">${thick(a, t)}</svg>`, W, H, name); };
  const robot = (who, wears, mood) => p.evaluate(([w, a, m]) => ART.robotArt(w, a, { mood: m }), [who, wears, mood]);
  for (const k of KEEP) for (const m of k ? ['ok'] : MOODS) await svg(`you-${k || 'none'}-${m}-n`, [-24, -14, 268, 262], 0.2, await robot('you', k ? { [k]: 1 } : {}, m), 1.3); // the small one that sits beside the cat at the end
  if (process.env.ONLY === 'night') process.exit();
  for (const [z, s, t] of SIZES) {
    for (const [who, own] of [['you', {}], ['oops', { screw: 1 }]]) for (const k of KEEP) for (const m of k ? ['ok'] : MOODS) await svg(`${who}-${k || 'none'}-${m}-${z}`, [-24, -14, 268, 262], s, await robot(who, k ? { ...own, [k]: 1 } : own, m), t);
    const x = bare(await p.evaluate(() => ART.crusherArt([], '', false))), i = x.indexOf('<g class="jaw">'), j = x.indexOf('</g>', i) + 4; // the posts, the jaw, and what stands before it
    await svg(`posts-${z}`, [-4, -4, 148, 222], s, x.slice(0, i), t); await svg(`jaw-${z}`, [-4, -60, 148, 166], s, x.slice(i, j), t); await svg(`frame-${z}`, [-4, -4, 148, 222], s, x.slice(j), t);
    await svg(`yard-${z}`, [0, 0, 800, 340], z === 's' ? 0.34 : 0.56, bare(await p.evaluate((q) => ART.yard(q), PAINT)));
  }
  for (const id of await p.evaluate(() => Object.keys(ART.PART_ART))) await svg(`part-${id}`, [-45, -45, 90, 90], 30 / 90, await p.evaluate((i) => ART.PART_ART[i](), id), 1.05);
  for (const [who, wears] of [['oops', { screw: 1 }], ['doubt', { door: 1 }], ['regret', { bump: 1 }]]) await svg(`face-${who}`, [30, -14, 160, 124], 0.44, await robot(who, wears, 'ok'));
  const sign = (name, w, h, one, two, gap) => shot(`<div style="width:${w * K}px;height:${h * K}px;background:#fff;color:#1a1d29;text-align:center;font:900 ${one * K}px/1 Sign;overflow:hidden;white-space:nowrap"><div style="margin-top:${gap[0] * K}px;line-height:${one * 0.8 * K}px;letter-spacing:${0.3 * K}px">Your Leftovers</div><div style="margin-top:${gap[1] * K}px;color:#d3262b;font-size:${two * K}px;line-height:${two * 0.8 * K}px;letter-spacing:${0.5 * K}px">Fight Back</div></div>`, w, h, name);
  await sign('sign-s', 108, 34, 17.6, 18, [1.6, 1]); await sign('sign-l', 146, 48, 23.8, 24.5, [2.6, 1.6]); await sign('sign-t', 80, 25, 13, 13.4, [1.4, 0.9]); if (process.env.ONLY === 'sign') process.exit();
  fs.writeFileSync(`${OUT}/size.json`, JSON.stringify({ K, size, sizes: SIZES })); await b.close(); console.log(Object.keys(size).length, 'photos');
})();
