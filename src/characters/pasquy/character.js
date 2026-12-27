// Pasquy. body.js is what he looks like, gas.js and carbonara.js are his abilities
const me = character({
  order: 5, name: 'Pasquy', photo: { tint: 0xc8443a, turn: .22 },
  look: { skin: 0xefc09a, build },
  base: { name: 'Toxic fart', wait: 12, about: 'A thick wall of gas: no one sees, others choke, you heal', use: fart },
  special: {
    name: 'Carbonara', time: 20, about: 'Three plates that explode near enemies', tip: 'Fire to throw a plate',
    start() { state.fireCd = .4; sfx('unlock'); },
    shoot: serve, every: .7, shots: 3, tail: .4, held: PLATE_GEO, shown: s => s.shotsLeft > 0
  },
  timers: ['throwP'],
  step(dt) { stepPlates(dt); stepGas(dt); drawGas(); },
  view: holdPlate,
  clear() { clearGas(); plates.forEach(gone); },
  bot: { base: botFart, fight: botServe }
});
