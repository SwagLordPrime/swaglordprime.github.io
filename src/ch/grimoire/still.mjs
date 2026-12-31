// One still of the mage in his hall, drawn by set.js itself, a pixel for every dot: node still.mjs [OUT]
//   images/grimoire-still.png   the whole hall, for browsers without scripts        OUT/NAME.png   any other size asked for in STILLS
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), at = (p) => fileURLToPath(new URL(p, import.meta.url)), root = at('../../../'), out = process.argv[2], data = (n) => `data:image/png;base64,${readFileSync(`${root}images/grimoire-${n}.png`).toString('base64')}`;
const STILLS = { still: { W: 540, H: 252, cx: 362, cy: 118 }, ...(out ? JSON.parse(process.env.STILLS || '{}') : {}) };
const b = await chromium.launch(), p = await b.newPage(); await p.setContent(readFileSync(at('index.html'), 'utf8')); await p.addStyleTag({ content: '.court { position: relative; }' });
await p.evaluate(() => { let s = 7; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.PT = { set: (id, x) => { window.S = x; } }; });
await p.addScriptTag({ content: readFileSync(at('set.js'), 'utf8').replace('`images/grimoire-${n}.png`', '({ hall: window.HALL, mage: window.MAGE })[n]').replace(/^/, `window.HALL = '${data('hall')}'; window.MAGE = '${data('mage')}';\n`) });
await p.evaluate(async () => { const el = document.querySelector('#grimoire'), $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)]; window.pt = { $, $$, dot: 1, wide: false, width: 400, height: 400, point: { x: 0.5, y: 0.5, h: 0 }, calm: () => true, sfx() {} }; S.mount(el, pt); await Promise.all([S.hall.decode(), S.mage.decode()]); });
for (const [name, s] of Object.entries(STILLS)) {
  const png = await p.evaluate((s) => { const c = document.querySelector('.court'); c.style.cssText = `width: ${s.W}px; height: ${s.H}px`; S.open(); S.fit(); Object.assign(S, { cx: s.cx, cy: s.cy, nap: 9 }); for (let i = 0; i < 46; i++) { S.nap = 9; S.page = 9; S.step(0.05); } Object.assign(S, { gaze: s.gaze || [0, 0], pan: 0 }, s.set || {}); S.draw(); S.g.drawImage(S.air, 0, 0); return S.can.toDataURL('image/png'); }, s);
  writeFileSync(name === 'still' ? `${root}images/grimoire-still.png` : `${out}/${name}.png`, Buffer.from(png.split(',')[1], 'base64')); console.log(name, s.W, s.H); }
await b.close();
// a quarter of the size: the 256 colours it uses most, and every other one becomes the nearest of those
execFileSync('python3', ['-c', `import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); c, i, n = np.unique(a.reshape(-1, 3), axis=0, return_inverse=True, return_counts=True); top = c[np.argsort(-n)[:256]]
near = np.array([((top - x) ** 2).sum(1).argmin() for x in c]); im = Image.fromarray(near[i].reshape(a.shape[:2]).astype(np.uint8), 'P'); im.putpalette(top.astype(np.uint8).tobytes()); im.save(sys.argv[1], optimize=True)`, `${root}images/grimoire-still.png`], { stdio: 'inherit' });
