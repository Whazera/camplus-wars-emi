// Emilio. body.js is what he looks like, helicopter.js and beer.js are his abilities
const me = character({
  order: 4, name: 'Emilio', photo: { tint: 0x3f8f5a, turn: .26 },
  look: { skin: 0xe6b08a, build },
  base: {
    name: 'Helicopter', wait: 6, about: 'Blades on the belt: a high, fast leap', use: takeOff,
    on: s => s.rotor > 0, body: { air: 1.7, gravity: 12, fall: 3 }
  },
  special: {
    name: 'Cold beer', time: 15, about: 'No reloading, +25% damage, kills refill you to 125 health', tip: 'No reloading, harder hits',
    start: drink, maxHp: 125, freeAmmo: true, boost: 1.25, killHeals: true, body: { sway: .012 }, glow: 0x4a2600
  },
  timers: ['rotor', 'drinkT'],
  step() { if (playing(me)) touchDown(state, state.onGround); },
  view(dt) { showRotor(dt); holdBottle(); },
  wears: beltRotor, onOthers: othersRotor,
  bot: {
    base: botTakeOff, after(b) { touchDown(b, b.ground); },
    special(b) { b.hp += 25; b.mag = GUNS[b.wp].mag; b.reT = 0; }
  }
});
