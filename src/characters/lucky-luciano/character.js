// Lucky Luciano. body.js is what he looks like, scroll.js and picci.js are his abilities
const me = character({
  order: 3, name: 'Lucky Luciano', photo: { tint: 0xff5ea8, turn: -.22 },
  look: { skin: 0xeebb98, ears: .345, build },
  base: { name: 'Doomscroll', wait: 10, about: 'Stuns everyone close by, even through walls', use: scroll },
  special: {
    name: 'Picci', time: 20, about: 'A robot friend who shoots for you, until someone shoots it down', tip: 'Picci has your back',
    start: callPicci, end: sendPicciHome, pet: { name: 'Picci', hp: 75 }
  },
  own: { picT: 0 }, timers: ['phoneT'],
  step: stepPicci,
  view: holdPhone,
  clear() { picci.visible = false; },
  onOthers: othersPicci,
  bot: { base: botScroll, sees: botPicci }
});
