// Puts the site together: node build.mjs
//   --out=DIR   writes somewhere else (pictures, fonts and the game are linked in), for trying things out
//   --mine=a,b  only these channels; the rest are stubs, so nobody else's half-finished work gets in the way
// src/page.html + one folder per channel in src/ch/ → index.html, prime.css, prime.js (what the first screen needs) and sets.js (the channels' own scripts, which follow it).
import { readFileSync as read, writeFileSync as write, existsSync as has, mkdirSync, readdirSync, symlinkSync, lstatSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import CH from './src/channels.mjs';
import * as cat from './src/art/cat.mjs';

const at = (p) => new URL(p, import.meta.url), text = (p) => has(at(p)) ? read(at(p), 'utf8') : '';
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3), mine = arg('mine')?.split(','), dir = arg('out');
const part = (id, f) => mine && !mine.includes(id) ? '' : text(`src/ch/${id}/${f}`);
const lazy = (html) => html.replace(/<img (?![^>]*\bloading=)/g, '<img loading="lazy" '); // a picture is fetched when its channel, or its sheet, is about to be seen
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const glsl = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').replace(/ ?([=+*\/,;(){}<>?:]) ?/g, '$1').trim();
const tile = (c) => c.tile ?? [c.bg, c.ink], alive = (c) => !!part(c.id, 'world.glsl'), vars = (c, [g, l] = tile(c)) => `--c:${g};--i:${l}`; // on the first screen a channel with a world of its own keeps its own ground
// a channel's colour on the black of the dial: lightened until it can be read, and a grey gives way to the page's own colour or to ivory
const lum = (v) => { const [r, g, b] = v.map((x) => (x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const bytes = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), grey = (hex) => Math.max(...bytes(hex)) - Math.min(...bytes(hex)) < 32;
// a sheet's colours: its ground, its words, a thin line between two things, and the channel's own colour pulled towards the words until it can be read there
const near = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }, hex = (v) => '#' + v.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
const paper = (c) => { const [g, i] = (c.page ?? [c.bg, c.ink]).map(bytes); let t = bytes(c.tone ?? c.key); for (let n = 0; n < 40 && near(t, g) < 4.6; n++) t = t.map((v, k) => v + (i[k] - v) * 0.06); return `--page:${hex(g)};--say:${hex(i)};--tone:${hex(t)};--thin:rgb(${i.join(' ')} / 0.28)`; };
const lit = (c) => { if (c.lit) return c.lit; let v = bytes(!grey(c.key) ? c.key : !grey(c.bg) ? c.bg : '#f3f1ea'); while (lum(v) < 0.2) v = v.map((x) => Math.min(255, Math.round(x + (255 - x) * 0.08 + 1))); return '#' + v.map((x) => x.toString(16).padStart(2, '0')).join(''); };

// ── every rule in a channel's stylesheet has to live under that channel ──
function scoped(id, css) {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, ''), bad = []; let depth = 0, from = 0; const stack = [];
  for (let i = 0; i < bare.length; i++) {
    if (bare[i] === '{') { const sel = bare.slice(from, i).trim(), at = sel.startsWith('@'), inside = stack.some((s) => s === 'rule' || s === 'frames');
      if (!at && !inside) for (const s of sel.split(/,(?![^(]*\))/)) if (!s.includes('#' + id)) bad.push(s.trim());
      stack.push(/^@(-webkit-)?keyframes|^@font-face|^@property/.test(sel) ? 'frames' : at ? 'at' : 'rule'); from = i + 1; }
    else if (bare[i] === '}') { stack.pop(); from = i + 1; } else if (bare[i] === ';' && !stack.includes('rule')) from = i + 1;
  }
  if (stack.length) bad.push('a bracket is left open'); for (const m of bare.matchAll(/@keyframes\s+([\w-]+)/g)) if (!m[1].startsWith(id)) bad.push(`@keyframes ${m[1]} (start its name with ${id})`);
  if (bad.length) throw new Error(`src/ch/${id}/style.css reaches outside its channel: ${bad.slice(0, 6).join(' · ')}`);
  return css;
}

// the letters, drawn once at a middling size so they are there before (and without) the script
const [glyph, weigh] = new Function('clamp', text('src/letters.js') + '; return [glyph, weigh];')((v, a = 0, b = 1) => Math.min(b, Math.max(a, v)));
const plain = (l) => `<svg data-l="${l}" viewBox="0 0 24 40" aria-hidden="true" preserveAspectRatio="none"><path d="${glyph(l, 24, 40, ...weigh(24, 40))}"/></svg>`;
const letter = (c, W, H) => { const p = 2, w = W - p * 2, h = H - p * 2; return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" preserveAspectRatio="none"><path transform="translate(${p} ${p})" d="${glyph(c.letter, w, h, ...weigh(w, h))}"/></svg>`; };
const link = (c, cls, inner, own) => `<a${cls ? ` class="${cls}"` : ''} href="#${c.id}" style="${vars(c, own)}">${inner}</a>`;
const WORDS = [[0, 4, 66], [4, 8, 81], [8, 13, 66]]; // SWAG, LORD, PRIME, and how many pixels high each line is on a phone
const STAR = '<button id="star" class="star" type="button" aria-label="The station cat, lying on the name"><i class="tail"></i><i class="paws"></i><span class="look"><i></i><i></i></span><i class="lids"></i></button>';
const row = ([from, to, high], n) => `<div class="row r${n + 1}">${CH.slice(from, to).map((c) => link(c, 'bar', `${letter(c, Math.round(130 / (to - from)), high)}<span class="sr">${esc(c.name)}</span>`, alive(c) ? [c.bg, c.ink] : undefined)).join('')}</div>`;
const listing = `<ol class="listing">${CH.map((c) => `<li>${link(c, '', `<i aria-hidden="true">${c.letter}</i><b>${esc(c.name)}</b><span>${esc(c.what)}<em>${esc(c.state)}</em></span>`)}</li>`).join('')}</ol>`;
const stub = (c) => `<section class="ch" id="${c.id}" aria-labelledby="${c.id}-t"><div class="scene"><div class="pic"><h2 id="${c.id}-t" style="padding:calc(10 * var(--dot)) var(--m);font:400 var(--huge)/1 var(--pixel)">${esc(c.name)}</h2></div><div class="third"><p class="line">${esc(c.line)}</p><div class="keys"><button class="key main" type="button" data-more>More</button></div></div></div><dialog class="sheet" aria-labelledby="${c.id}-m"><h3 id="${c.id}-m">${esc(c.name)}</h3><div><p>${esc(c.line)}</p></div></dialog></section>`;

const face = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cat.w} ${cat.w}" shape-rendering="crispEdges"><g transform="translate(0 ${Math.floor((cat.w - cat.h) / 2)})">${cat.face}</g></svg>`; // the station cat, for the browser's tab
let page = text('src/page.html').replace('<!--LISTING-->', () => listing).replace('<!--BOOT-->', () => text('src/boot.html').trim()).replace('<!--BARS-->', () => WORDS.map(row).map((r, n) => n === 1 ? r.replace(/<\/div>$/, () => STAR + '</div>') : r).join('\n    ')).replace('/*HEAD*/', () => text('src/head.js').replace('/*NIGHT*/[]', () => JSON.stringify([...new Set((text('src/room.css') + text('src/boot.css')).match(/(?<=url\()images\/[\w-]+\.png/g))])).replace(/^\s*\/\/.*$/gm, '').replace(/ +\/\/ .*$/gm, '').replace(/\n\s*/g, '\n').trim());
page = page.replace('<!--DIAL-->', () => CH.map((c, i) => `<a${i === 4 || i === 8 ? ' class="split"' : ''} href="#${c.id}" style="--c:${lit(c)}"><span aria-hidden="true">${c.letter}</span><span class="sr">${esc(c.name)}</span></a>`).join(''));
page = page.replace('<!--CHANNELS-->', () => CH.map((c) => lazy(part(c.id, 'index.html').trim()) || stub(c)).join('\n\n'));
const css = [text('src/base.css'), text('src/card.css'), text('src/room.css'), text('src/boot.css'), text('src/plain.css'), ...CH.map((c) => `#${c.id}{--key:${c.key};--bg:${c.bg};--ink:${c.ink};--on:${lum(bytes(c.key)) > 0.2 ? '#16101c' : '#fff6df'};${paper(c)}}${lum(bytes((c.page ?? [c.bg])[0])) < 0.05 ? ` #${c.id} .sheet :is(.key, .x){--line:var(--cap);--in:0px} #${c.id} .sheet .key.main{--cap:var(--tone);--capc:var(--page)}` : ''}`), ...CH.map((c) => scoped(c.id, part(c.id, 'style.css')))].filter(Boolean).join('\n');
const worlds = Object.fromEntries(CH.filter((c) => part(c.id, 'world.glsl')).map((c) => [c.id, glsl(part(c.id, 'world.glsl'))]));
const lean = CH.map((c) => { const { id, letter, name, key, bg, ink, into, rim } = c; return { id, letter, name, key, bg, ink, into, rim, lit: lit(c), tile: tile(c)[0], bare: !part(id, 'set.js') || undefined }; }); // bare: a picture and no script of its own
const js = [text('src/engine.js').replace('/*LETTERS*/', () => text('src/letters.js').trim().split('\n').join('\n  ')).replace('/*CARD*/', () => text('src/card.js').trim().split('\n').join('\n  ')).replace('/*SOUND*/', () => text('src/sound.js').trim().split('\n').join('\n  ')).replace('/*CHANNELS*/[]', () => JSON.stringify(lean)).replace('/*WORLDS*/{}', () => JSON.stringify(worlds)).replace("/*COMMON*/''", () => JSON.stringify(glsl(text('src/glsl/common.glsl')) + '\n')),
  text('src/boot.js'), 'PT.start();'].join('\n'), sets = CH.map((c) => part(c.id, 'set.js')).filter(Boolean).join('\n');
const to = dir ? (f) => `${dir}/${f}` : at;
if (dir) { mkdirSync(dir, { recursive: true }); for (const f of ['fonts', 'images', 'media', 'scoria', 'hub', 'grimoire.html', 'grimoire.css']) if (has(at(f)) && !has(to(f))) symlinkSync(fileURLToPath(at(f)), to(f)); }
if (dir) for (const f of ['404.html', 'index.html', 'prime.css', 'prime.js', 'sets.js', 'favicon.svg']) try { if (lstatSync(to(f)).isSymbolicLink()) unlinkSync(to(f)); } catch {} // a trial build never writes through to the real page
// ── the page for a wrong address: everything it needs is inside it, and its links start at the root because it answers at any depth ──
const away = (html) => html.replace(/href="#([\w-]+)"/g, (_, id) => `data-l="${CH.find((c) => c.id === id).letter}" href="/#${id}"`);
const lost = text('src/404.html').replace('<!--WORDS-->', () => ['NO', 'SIGNAL'].map((w) => `<span>${[...w].map(plain).join('')}</span>`).join('')).replace('<!--BARS-->', () => away(WORDS.map(row).join('')))
  .replace('/*LETTERS*/', () => text('src/letters.js').trim().split('\n').join('\n  ')).replace('/*COLORS*/[]', () => JSON.stringify(CH.slice(0, 8).map((c) => bytes(lit(c)))));
// "Motion off" in the guide puts the class "still" on <html>. The styles then do what they do for a device that asks for less motion:
// every rule for "reduce" is said again under html.still, and every rule for "no-preference" stops there.
const shut = (s, i) => { for (let n = 0; ; i++) if (s[i] === '{') n++; else if (s[i] === '}' && !--n) return i; };
const each = (s, f) => { let out = '', i = 0; for (let a; (a = s.indexOf('{', i)) >= 0;) { const b = shut(s, a), sel = s.slice(i, a).trim(), body = s.slice(a + 1, b); out += /^@(media|supports)/.test(sel) ? `${sel} {${each(body, f)}}` : sel.startsWith('@') ? `${sel} {${body}}` : `${sel.split(/,(?![^(]*\))/).map((x) => f(x.trim())).join(', ')} {${body}}`; i = b + 1; } return out; };
const under = (is) => (sel) => /^(html|:root)\b/.test(sel) ? sel.replace(/^(html|:root)/, `$1${is}`) : `${is.startsWith('.') ? `html${is}` : `:where(html${is.replace(/^:where\((.*)\)$/, '$1')})`} ${sel}`;
function holds(css) {
  let out = '', i = 0; for (const m of css.matchAll(/@media ([^{}]*)\(prefers-reduced-motion: (reduce|no-preference)\)([^{}]*)\{/g)) {
    const a = m.index + m[0].length, b = shut(css, a - 1), rules = css.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, ''), rest = (m[1] + m[3]).split(/\band\b/).map((x) => x.trim()).filter(Boolean).join(' and ');
    out += css.slice(i, a); if (m[2] === 'reduce') { const twin = each(rules, under('.still')); out += css.slice(a, b + 1) + (rest ? ` @media ${rest} {${twin}}` : ` ${twin}`); } else out += each(rules, under(':where(:not(.still))')) + '}'; i = b + 1;
  } return out + css.slice(i);
}
const inside = (s) => s.replace(/url\(art\/([\w/-]+\.png)\)/g, (_, f) => `url(data:image/png;base64,${read(at(`src/art/${f}`)).toString('base64')})`); // the shell's little pictures travel inside the stylesheet
// What a visitor downloads leaves out the notes; they are for whoever reads src/.
const NOTE = '/* The same with its notes: github.com/SwagLordPrime/swaglordprime.github.io, in src/ */\n';
const css1 = (s) => NOTE + s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*\n+/g, '\n').trim() + '\n';
const js1 = (s) => { let text = false; return NOTE + s.split('\n').filter((l) => { if (!text && /^\s*(\/\/|$)/.test(l)) return false; if (l.replace(/\\`/g, '').split('`').length % 2 === 0) text = !text; return true; }).join('\n') + '\n'; }; // (a line inside a `text` stays, whatever it looks like)
write(to('404.html'), inside(lost));
write(to('favicon.svg'), face); write(to('index.html'), page); write(to('prime.css'), css1(inside(holds(css)))); write(to('prime.js'), js1(js)); write(to('sets.js'), js1(sets));
console.log(`${['index.html', 'prime.css', 'prime.js', 'sets.js'].map((f) => { const b = read(to(f)); return `${f} ${(b.length / 1024).toFixed(0)} KB (${(gzipSync(b).length / 1024).toFixed(0)} sent)`; }).join(', ')}; channels with a world: ${Object.keys(worlds).join(', ') || 'none'}`);
