// A character to copy, see GUIDA.md ("Aggiungere un personaggio"). body.js is what it looks like, abilities.js what it can do.
// Everything else that can be said here is in src/engine/characters/character-kit.js
const me = character({
  name: 'New hero', photo: { tint: 0xd8862c, turn: -.25 },   // the picture in the menu: colour of the clothes, which way it looks
  look: { skin: 0xeebb98, build },
  // F: wait is how many seconds before it can be used again
  base: {
    name: 'Springs', about: 'Jump twice as high for 4 seconds', wait: 8, use: jumpHigh,
    on: s => s.springT > 0, body: { jump: 8 }                // while this is true, this is how they move
  },
  // X: time is how many seconds it lasts. shoot takes the place of the gun
  special: {
    name: 'Gong', about: 'Three strokes that hurt everyone within 6 metres', tip: 'Fire to strike', time: 12,
    shoot: strike, every: .9, shots: 3, held: GONG, shown: s => s.shotsLeft > 0
  },
  timers: ['springT'],                                       // values that count down to 0 by themselves, for you (state) and for bots (b)
  view: holdGong,                                            // at every frame while you are this character
  bot: { base: botJumpHigh, fight: botStrike }
});
