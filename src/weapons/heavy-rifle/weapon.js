weapon({
  order: 6, name: 'Heavy Rifle', slot: 'primary', note: 'Precise, one head shot kills',
  dmg: 45, head: 2.5, fall: [60, 90, .85],
  mag: 12, reload: 2.4, rate: .27, auto: false,
  spread: .004, kick: .03, ads: 24, eye: .102, move: .96,
  pve: 1.6, unlock: 94,
  col: 0x4f9dff, snd: [3600, 1050, .17, 130, .5, .9], base: [.2, -.2, -.41], muzzleZ: -.86, hands: [.14, [0, -.045, -.32]],
  model: g => solidGun(g, [
    cube(.06, .09, .36, 0, 0, .02, 0x3d4650),
    cube(.054, .06, .34, 0, .006, -.32, 0xb59a6c),
    ...[0, 1, 2, 3].map(k => cube(.058, .014, .04, 0, .008, -.21 - k * .072, BLACK)),
    tube(.015, .3, 0, .012, -.62, BLACK),
    tube(.024, .09, 0, .012, -.8, STEEL, .02),
    cube(.03, .014, .56, 0, .052, -.13, BLACK),
    cube(.046, .012, .08, 0, .066, .02, BLACK),
    cube(.008, .06, .06, -.026, .1, .02, BLACK),
    cube(.008, .06, .06, .026, .1, .02, BLACK),
    cube(.058, .008, .07, 0, .132, .02, BLACK),
    cube(.042, .11, .07, 0, -.095, -.06, BLACK, -.08),
    cube(.045, .12, .052, 0, -.1, .14, BLACK, .3),
    cube(.046, .06, .1, 0, -.01, .24, BLACK),
    cube(.05, .11, .18, 0, -.03, .36, 0xb59a6c),
    cube(.054, .13, .02, 0, -.035, .46, BLACK),
    cube(.007, .034, .012, 0, .075, -.44, BLACK)
  ])
});
