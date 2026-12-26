weapon({
  order: 7, name: 'Burst Rifle', slot: 'primary', note: 'Three rounds per pull',
  dmg: 21, head: 1.9, fall: [38, 65, .8],
  mag: 30, reload: 2, rate: .36, auto: true, burst: 3, gap: .055,
  spread: .009, kick: .009, ads: 18, eye: .168, move: 1,
  pve: 1.6, unlock: 42,
  col: 0x7fd4ff, snd: [3500, 1500, .09, 170, .24, .62], base: [.2, -.2, -.4], muzzleZ: -.7, hands: [0, [0, -.055, -.22]],
  model: g => solidGun(g, [
    cube(.062, .1, .5, 0, 0, .12, 0xd6dade),
    cube(.05, .06, .24, 0, -.004, -.22, BLACK),
    tube(.015, .34, 0, .01, -.48, BLACK),
    tube(.022, .07, 0, .01, -.66, STEEL),
    cube(.026, .02, .4, 0, .1, .02, BLACK),
    cube(.026, .05, .024, 0, .07, -.16, BLACK),
    cube(.026, .05, .024, 0, .07, .2, BLACK),
    cube(.007, .05, .012, 0, .137, -.15, BLACK),
    cube(.064, .03, .3, 0, -.03, .12, 0x3f7fae),
    cube(.04, .15, .072, 0, -.115, .2, BLACK, -.1),
    cube(.045, .11, .05, 0, -.1, .0, BLACK, .22),
    cube(.012, .03, .07, 0, -.056, -.06, BLACK),
    cube(.064, .12, .024, 0, -.01, .38, BLACK),
    cube(.02, .014, .04, .036, .03, .1, SILVER)
  ])
});
