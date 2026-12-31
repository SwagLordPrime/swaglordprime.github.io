// The picture a shared link shows, and the icon on a phone's home screen, both taken from the real page:
//   node build.mjs && node tools/card.mjs            writes images/card.png and images/icon.png
//   node tools/card.mjs SITE OUT                     from another build, into another folder
// images/card.png is the opening as it looks at 1200 by 630, without the dial. images/icon.png is the station cat's face.
// Take them again whenever the letters, the cat or the first line change. It needs Playwright and its Chromium; the site itself doesn't.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cat from '../src/art/cat.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const root = fileURLToPath(new URL('..', import.meta.url)), site = resolve(process.argv[2] ?? root), out = resolve(process.argv[3] ?? join(root, 'images'));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
// in a chat this picture is small, so the sentence is said in the bigger size, and only as much of it as fits
const SMALL = '\n#card .third { padding-inline: calc(8 * var(--dot)); } #card .line { font-size: var(--big) !important; } #card .line b:nth-child(3), #card .next { display: none; } #dial { visibility: hidden !important; }';

const server = createServer((q, r) => {
  let p = join(site, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }); r.end(p.endsWith('prime.css') ? b + SMALL : b); });
});
await new Promise((k) => server.listen(0, '127.0.0.1', k));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

const page = await browser.newPage({ viewport: { width: 1200, height: 669 } }); // the dial takes the last 39
await page.goto(`http://127.0.0.1:${server.address().port}/?still=3`); await page.evaluate(() => document.fonts.ready); await page.mouse.move(600, 666); await page.waitForTimeout(500);
for (let i = 0; i < 30; i++) { await page.evaluate(() => PT.step(0.05, 2)); await page.waitForTimeout(60); } // the backgrounds arrive one by one
await page.screenshot({ path: join(out, 'card.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });

const k = 12, mid = (n) => (180 - n * k) / 2; await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(`<style>body{margin:0;background:#ffd02e}svg{display:block;position:absolute;left:${mid(cat.w)}px;top:${mid(cat.h)}px}</style><svg width="${cat.w * k}" height="${cat.h * k}" viewBox="0 0 ${cat.w} ${cat.h}" shape-rendering="crispEdges">${cat.face}</svg>`);
await page.screenshot({ path: join(out, 'icon.png') });
await browser.close(); server.close();
for (const f of ['card.png', 'icon.png']) console.log(join(out, f), statSync(join(out, f)).size, 'bytes');
