# My site

The source of [swaglordprime.github.io](https://swaglordprime.github.io): what I'm building with AI agents, what checked it, and what went wrong.

My name is the menu. Thirteen letters, thirteen channels, and each one is a drawn picture with one sentence under it. One swipe, one channel. The longer story is behind its button. Everything is drawn in fat pixels on one grid, and a black cat runs the place.

I decided what the pages say. AI agents wrote the code.

There's no framework and nothing to install. No trackers. The robot fight and the party games fetch their fonts from Google, and nothing else is loaded from another site. It holds still if your device asks for less motion, or if you switch **Motion** off in the list of channels. **Read it all as plain text**, in the same list, turns the whole site into one page of words. It prints that way too. Without JavaScript the channels stand one under the other, with every story open.

## On your own machine

Open `index.html` in a browser. The game and the hub want a web server. This starts one in the folder:

```
python3 -m http.server
```

Then go to `localhost:8000`.

## Changing it

```
node build.mjs
```

That joins the parts in `src/` into `index.html`, `404.html`, `prime.css`, `prime.js`, `sets.js` and `favicon.svg`, and leaves the notes out. Edit `src/`, not those. If one channel's styles reach into another's, the build stops and says where.

| Where | What it is |
|---|---|
| [`src/channels.mjs`](src/channels.mjs) | The thirteen channels: name, sentence, colors, and how each one takes over from the one before |
| [`src/ch/`](src/ch/) | One folder per channel: its words, its styles, its script, and the script that draws its pictures (`art.py` in most of them) |
| `src/page.html`, `head.js`, `base.css`, `engine.js`, `sound.js` | The frame: the page itself, the grid, swiping, the dial, the list, the sheets, the sounds |
| `src/boot.*`, `card.*`, `letters.js` | The first screen, which loads before everything else: a television switches on, and there is my name |
| `src/room.css` | The room at the end, where the robot you built sits beside the cat |
| `src/plain.css`, `404.html` | The page of plain text, and the page for a wrong address |
| [`src/art/`](src/art/), `glsl/` | The cat, the pictures in the hub's stand-in apps, and what moving ground is made with |
| [`tools/`](tools/) | `card.mjs` takes the picture a shared link shows. `pack.py` makes the drawings small without changing a pixel |
| [`scoria/`](scoria/) | The page around the game, and a built copy of its new version. The new version's source is private for now. The first version's is [in a repo of its own](https://github.com/SwagLordPrime/scoria-game) |
| [`hub/`](hub/) | [Wyrd](https://github.com/SwagLordPrime/wyrd) in a drawn phone, with made-up readings and small stand-ins for the apps it opens |
| `grimoire.html` | The GRIMOIRE story, a page of its own |
| `tap/` | The page my printed cards open, and the two games it holds: the robot fight and six party games |
| `fonts/`, `images/` | Fonts and pictures |

The drawing scripts want Python with Pillow and numpy. GRIMOIRE's also wants fontTools with Brotli, the one for Party games the Bowlby One font, and the one for Indie Box the Big Shoulders Stencil font and the 3D model of the case, which isn't here. The site itself needs none of it.

## Fonts

All of them are under the SIL Open Font License. The licenses are in [`fonts/`](fonts/) and [`scoria/`](scoria/), and [`hub/fonts/FONTS.md`](hub/fonts/FONTS.md) covers the three in `hub/`.
