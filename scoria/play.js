// Starts the game, passes on what the visitor asked for, and says the one thing to know next.
const $ = (id) => document.getElementById(id), all = (q) => [...document.querySelectorAll(q)], root = document.documentElement;
const wait = $('wait'), first = $('first'), say = $('say'), touch = () => root.classList.contains('touch');

// Some places let a page keep nothing: a frame shut off from its storage, a browser told to block it. The game saves by asking localStorage, so there it gets a stand-in that lasts until the page is closed.
try { localStorage.setItem('scoria.keeps', '1'); localStorage.removeItem('scoria.keeps'); } catch {
  const kept = new Map();
  try { Object.defineProperty(window, 'localStorage', { configurable: true, value: { get length() { return kept.size; }, key: (i) => [...kept.keys()][i] ?? null, getItem: (k) => kept.get(String(k)) ?? null, setItem: (k, v) => { kept.set(String(k), String(v)); }, removeItem: (k) => { kept.delete(String(k)); }, clear: () => kept.clear() } }); } catch { /* then without saving */ }
  $('keeps').textContent = 'Nothing can be saved here, so a game lasts until you close the page.';
}

// ── one line that always names the next key, and never one you already know ──
const key = (k) => `<b>${k}</b>`;
function hint(s) {
  const { did = {} } = s;
  switch (s.screen) {
    case 'title': return /Continue/.test(s.lit) ? `${key('Enter')} goes on from there.` : /New/.test(s.lit) ? `${key('Enter')} starts the story.` : /Pick/.test(s.lit) ? `${key('Enter')} lets you pick who fights.` : /^(No|Yes)/.test(s.lit) ? 'Up and down to choose.' : `${key('Enter')} starts the fight.`;
    case 'fight': return s.called || (s.wild ? `A wild ${s.foe}.` : `${s.foe}.`); // in a fight your eyes are on the picture, so that is where it is said
    case 'over': return s.won ? `You won! ${key('Enter')} for the next one.` : `It got you. ${key('R')} goes again.`;
    case 'pause': return `Paused. ${key('Enter')} goes on.`;
    case 'practice': return `Arrows change it. ${key('R')} fights.`;
    case 'walk': return !did.walk ? `Walk with ${key('WASD')} or the arrows.` : !s.has ? `Go to the table, press ${key('Space')}` : s.road || `${key('Esc')} opens your menu, and saves.`;
    case 'talk': return `${key('Space')} reads on.`;
    case 'menu': return `${key('Enter')} takes it, ${key('Esc')} closes.`;
    case 'turns': return `Arrows and ${key('Enter')} choose.`;
  }
  return '';
}
// ── in a fight: large, in the bottom of the picture, and never two at once. The game says which (coach.js in its build), these are the words ──
const TELL = {
  you: (s) => s.words, hold: (s) => (touch() ? `Hold ${s.move}` : `Hold ${key(s.slot)}`), loose: () => 'Let go to strike', near: () => (touch() ? 'Get closer' : `Get closer ${key('WASD')}`),
  red: () => (touch() ? 'Red hits. Tap Dodge!' : `Red hits. ${key('Space')}`), pool: () => 'Out of the water!', fire: () => 'Out of the fire!',
  worse: (s) => s.words, burning: (s) => s.words, wet: () => 'It’s in the water. Strike!', dry: () => 'Dry grass burns.', walk: () => (touch() ? 'Slide your thumb to walk' : `Walk with ${key('WASD')}`),
  core: () => (touch() ? 'It’s weak. Throw a core!' : `It’s weak. ${key('R')} throws a core`), closer: () => 'It’s weak. Get closer',
  water: () => 'Water slows you', briar: () => 'Thorns hold you', murk: () => 'The dark slows you', grave: () => 'The earth holds you', spores: () => 'Poison air. Get out!',
};
const seen = {};
let said = '', told = '';
window.addEventListener('scoria', ({ detail: s }) => {
  wait.hidden = true;
  root.dataset.screen = s.screen;
  for (const b of all('[data-sound]')) { b.hidden = false; b.textContent = `Sound ${s.sound ? 'on' : 'off'}`; b.setAttribute('aria-pressed', s.sound); }
  const tell = TELL[s.tip]?.(s) ?? '';
  if (tell !== told) { told = tell; if (tell) say.innerHTML = tell; say.hidden = !tell; }
  root.dataset.press = { hold: `move${s.slot - 1}`, red: 'dodge', core: 'core' }[s.tip] ?? ''; // on a touch screen the button that is meant lights up
  if (touch()) return;
  if (s.screen === 'pause') seen.pause = true;
  if (s.screen === 'menu') seen.menu = true;
  for (const el of all('[data-did]')) el.classList.toggle('did', !!(s.did[el.dataset.did] || seen[el.dataset.did]));
  const story = ['walk', 'talk', 'menu'].includes(s.screen) || (s.screen === 'title' && /Continue|New/.test(s.lit));
  document.querySelector('.fights').hidden = story;
  document.querySelector('.story').hidden = !story;
  const next = hint(s);
  if (next && next !== said) { said = next; first.innerHTML = next; }
});

// ── the keys of this page ──
async function wide() { // as much screen as there is
  try { await root.requestFullscreen(); if (!touch()) await navigator.keyboard?.lock?.(['Escape']); /* Escape is the game's menu */ } catch { /* fine as it is */ }
}
if (document.fullscreenEnabled) for (const b of all('[data-full]')) { b.hidden = false; b.addEventListener('click', () => { b.blur(); if (document.fullscreenElement) document.exitFullscreen(); else wide(); }); }
document.addEventListener('fullscreenchange', () => { for (const b of all('[data-full]')) b.textContent = document.fullscreenElement ? 'Small screen' : 'Full screen'; });
for (const b of all('[data-sound]')) b.addEventListener('click', () => { b.blur(); window.SCORIA?.sound(b.getAttribute('aria-pressed') !== 'true'); });
function go(what) { root.classList.remove('before'); if (window.SCORIA) window.SCORIA.go(what); else window.SCORIA_GO = what; }
for (const b of all('[data-go]')) b.addEventListener('click', () => go(b.dataset.go));
try { if (localStorage.getItem('scoria.save')) document.querySelector('[data-go=story]').textContent = 'Continue the story'; } catch { /* nothing kept */ }
if (location.hash === '#fight') go('fight'); // one press on the poster is enough for whoever is sent here with it

// the game listens to the whole page; a link or button that has the focus still needs Enter and Space for itself, and a press on one is not a blow
document.addEventListener('keydown', (e) => {
  const on = e.target.closest?.('a,button');
  if (!on) return;
  if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); else if (e.key !== 'Tab' && e.key !== 'Shift') on.blur(); // back to the game with any other key
}, true);
for (const t of ['pointerdown', 'mousedown', 'mouseup', 'touchstart', 'touchend']) for (const el of [$('card'), $('bar')]) el.addEventListener(t, (e) => { if (e.target.closest('a,button')) e.stopPropagation(); }, { passive: true });

window.addEventListener('resize', fit);
if (!touch()) window.addEventListener('touchstart', () => { root.classList.add('touch'); fit(); }, { once: true, passive: true });

// words on the canvas are measured once, so their fonts have to be ready before the game starts
try { await Promise.race([Promise.all([document.fonts.load('16px Consolas'), document.fonts.load('16px Consolas', '→▸'), document.fonts.load('37px "Jersey 10"')]), new Promise((r) => setTimeout(r, 4000))]); } catch { /* the system font will do */ }
try { await import('./assets/scoria-daf4cddf.js'); } catch {
  wait.classList.add('bad');
  wait.textContent = 'The game didn’t load. Check the connection and reload the page.';
}
