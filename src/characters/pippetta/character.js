// Pippetta. body.js is what she looks like, as herself and as an ogre; theft.js and ogre.js are her abilities
const me = character({
  order: 2, name: 'Pippetta', photo: { tint: 0xe0702c, turn: .28 },
  look: { skin: 0xe9b48e, cover: { width: .4, skin: 0xeebb98 }, build, special: ogre },
  base: { name: 'Food theft', wait: 9, about: 'Steal a snack and half a magazine: hurt them, heal you', use: steal },
  special: {
    name: 'Ogre', time: 12, about: 'Huge jumps that crush what’s below', tip: 'Jump to crush, fire to punch',
    start: wake, end() { column(player.pos.x, player.y, player.pos.z, 0xb08cff); },
    shoot: hit, every: .5, landed: slam, takes: .5,
    body: { duck: false, load: 1.15, jump: 9.6, tall: .55 }, near: true, column: 0xb08cff
  },
  own: { hand: 0 }, timers: ['punch'],
  step: stepSnacks,
  view: holdFists,
  clear: clearSnacks,
  bot: {
    base: botSteal, special(b) { b.hp += 40; }, load: 1.25,
    fight(b, { t, d3 }) { if (d3 >= 3.4) return; b.shotCd = .5; botDeal(b, t.id, 51, 0, crushed); _ab.set(t.pos.x, t.y + 1.1, t.pos.z); burst(_ab, 'flesh', 5); sfx('smack', 0, _ab); }
  }
});
