// The thirteen channels. The handle is the dial: one letter, one channel.
//   line    what it is, in one sentence: the page without pictures says it
//   what    the same in a few words, and state, where it stands: for the list of all channels
//   key     the channel's own colour: its strip under the picture, its letter on the dial, the edge it comes in with
//   bg, ink the ground of its picture and what is drawn on it
//   tile    [ground, letter] of its letter in SWAG LORD PRIME and in the list. SCORIA's own is alive on the first screen: there it is lava
//   page    [ground, words] of its sheet, where that isn't bg and ink
//   tone    what may be coloured in its sheet, where that isn't the key
//   into    how it takes over from the one before: melt, zap, feed or off (see src/engine.js)
export default [
  { id: 'scoria',          letter: 'S', name: 'SCORIA',          what: 'A monster game',        state: 'Playable',       key: '#ff5a1f', bg: '#140a08', ink: '#fbe9d2', tile: ['#ff5a1f', '#140a08'], into: 'melt', line: 'A monster-collecting game you can play right here.' },
  { id: 'workbench',       letter: 'W', name: 'Up next',         what: 'What I’m making now',        state: 'Being built',    key: '#ffcc00', bg: '#221100', ink: '#fff6df', tile: ['#ffcc00', '#221100'], into: 'melt', line: 'What I’m making now. This is a SCORIA test fight.' },
  { id: 'common-room',     letter: 'A', name: 'Common Room',     what: 'Agents check agents',    state: 'Draw a line', key: '#33ccff', bg: '#33ccff', ink: '#0a1838', into: 'melt', line: 'AI agents pick up jobs. A different agent has to check them.' },
  { id: 'grimoire',        letter: 'G', name: 'GRIMOIRE',        what: 'An investing app',       state: 'Being built',    key: '#00bb66', bg: '#03160d', ink: '#eef6dc', tile: ['#00bb66', '#03160d'], into: 'melt', line: 'An investing app that holds me to my own rules. No AI can place a trade.' },
  { id: 'live-translator', letter: 'L', name: 'Live Translator', what: 'An iPhone widget',       state: 'Free to copy',   key: '#ff3388', bg: '#ff3388', ink: '#22020f', tile: ['#ff3388', '#fff6df'], into: 'zap',  line: 'An iPhone widget that starts a live translation.' },
  { id: 'estate-memory',   letter: 'O', name: 'Estate Memory',   what: 'A memory for AI tools',  state: 'Built',          key: '#ff9955', bg: '#221155', ink: '#fff6df', tile: ['#ff9955', '#221155'], into: 'zap',  line: 'One memory for my AI tools. It names the file it read.' },
  { id: 'vault',           letter: 'R', name: 'The Vault',       what: 'My home server',         state: 'Private',        key: '#3355ff', bg: '#1128d6', ink: '#ffffff', into: 'zap',  line: 'The home server my apps run on. Strangers stay out.' },
  { id: 'mylife',          letter: 'D', name: 'MyLife Hub',      what: 'A home screen for my apps',  state: 'Try it',         key: '#f2382c', bg: '#f2382c', ink: '#140303', page: ['#140303', '#ffe9e2'], into: 'zap',  line: 'A home screen that admits what it doesn’t know.' },
  { id: 'proof',           letter: 'P', name: 'Proof',           what: 'Tests you can run',      state: 'Check it',       key: '#fffdf4', bg: '#eeeedd', ink: '#111111', tone: '#111111', into: 'feed', line: 'How many tests pass. Any programmer can run them.' },
  { id: 'rules',           letter: 'R', name: 'House rules',     what: 'Which steps are mine',   state: 'Always on',      key: '#cc1111', bg: '#ddddcc', ink: '#111111', tile: ['#cc1111', '#fff6df'], into: 'feed', line: 'How a build runs, and which steps are mine.' },
  { id: 'infomercial',     letter: 'I', name: '39 questions',    what: 'A test for an AI', state: 'June 2026',   key: '#ffaa00', bg: '#1b0f04', ink: '#fff6df', tile: ['#ffaa00', '#1b0f04'], into: 'feed', line: 'I quizzed an AI on long documents. I knew the answers.' },
  { id: 'contact',         letter: 'M', name: 'Mail',            what: 'Work with me',           state: 'Open',           key: '#88ddcc', bg: '#88ddcc', ink: '#16101c', tone: '#9c1c12', into: 'feed', line: 'Need an AI tool built, or kept running? I work remotely.' },
  { id: 'sign-off',        letter: 'E', name: 'Good night',      what: 'Credits, and the switch', state: 'The end',       key: '#8866ff', bg: '#0e0626', ink: '#fff6df', tile: ['#8866ff', '#0e0626'], into: 'off',  line: 'Credits, and the switch.' },
];
