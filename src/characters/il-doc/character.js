// Il Doc. body.js is what he looks like, dash.js and polenta.js are his abilities
const me = character({
  order: 1, name: 'Il Doc', photo: { tint: 0x2f9fb0, turn: -.3 },
  look: { skin: 0xf3c3a0, build },
  base: { name: 'Bionic dash', wait: 5, about: 'Bionic knee: dash through anything', use: dash },
  special: {
    name: 'Polenta cannon', time: 15, about: 'Five sticky shots that slow enemies', tip: 'Fire to launch',
    start() { state.fireCd = .4; sfx('unlock'); },
    shoot: shootCannon, every: .65, shots: 5, held: CANNON_GEO, shown: s => s.shotsLeft > 0
  },
  step(dt) { stepDash(); stepPolenta(dt); },
  view: holdCannon,
  clear: clearPolenta,
  bot: { base: botDash, fight: botCannon, after(b) { if (b.dashT > 0) botTouch(b, 27, dashed); } }
});
