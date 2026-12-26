weapon({
  order: 8, name: 'Pistol', slot: 'secondary', note: 'Quick, steady backup',
  dmg: 25, head: 2, fall: [20, 40, .7],
  mag: 15, reload: 1.3, rate: .155, auto: false,
  spread: .01, kick: .016, move: 1.08,
  pve: 1.35, unlock: 0,
  col: 0x2ff0dc, snd: [3600, 1500, .1, 190, .22, .62], base: [.19, -.19, -.44], muzzleZ: -.2, hands: [.065, null],
  model: g => solidGun(g, [
    cube(.044, .05, .25, 0, .02, -.02, STEEL),
    cube(.04, .03, .22, 0, -.016, -.02, BLACK),
    tube(.011, .03, 0, .02, -.155, BLACK),
    cube(.04, .125, .058, 0, -.085, .065, BLACK, .2),
    ...[0, 1, 2, 3].map(k => cube(.047, .036, .006, 0, .022, .06 + k * .012, BLACK)),
    cube(.008, .016, .01, 0, .052, -.13, SILVER),
    cube(.03, .016, .012, 0, .052, .09, BLACK),
    cube(.01, .02, .05, 0, -.045, .0, BLACK),
    cube(.02, .012, .05, .014, .026, -.03, BLACK)
  ])
});
