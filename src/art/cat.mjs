// The station cat's face: the same animal as the big one on the name (src/art/star), nearly black with a purple edge, pink ears and lime eyes.
// It looks out of the All channels button and the browser's tab. One letter is one pixel of the art.
// k black, u the purple edge, p pink, e eyes, w the glint in them, . nothing
const INK = { k: '#16101c', u: '#6b52a0', p: '#ff8ccb', e: '#c6f03f', w: '#fff6df' };
const FACE = `
.u.........u.
.uu.......uu.
.uku.....uku.
.ukpu...upku.
.ukppkkkppku.
ukkkkkkkkkkku
ukkeekkkeekku
ukewkekewkeku
ukekkekekkeku
ukkeekpkeekku`.trim().split('\n');
const by = {}; // a picture made of squares: one path per colour, no gaps between pixels
FACE.forEach((row, y) => { for (let x = 0; x < row.length;) { const c = row[x]; let n = 1; while (row[x + n] === c) n++; if (INK[c]) (by[c] ??= []).push(`M${x} ${y}h${n}v1.04h-${n}z`); x += n; } });
export const w = Math.max(...FACE.map((row) => row.length)), h = FACE.length;
export const face = Object.entries(by).map(([c, d]) => `<path fill="${INK[c]}" d="${d.join('')}"/>`).join('');
