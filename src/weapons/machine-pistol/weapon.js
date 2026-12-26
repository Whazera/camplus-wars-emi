weapon({
  order: 10, name: 'Machine Pistol', slot: 'secondary', note: 'Fast, only up close',
  dmg: 13, head: 1.5, fall: [9, 22, .5],
  mag: 20, reload: 1.5, rate: .06, auto: true,
  spread: .045, kick: .007, move: 1.1,
  pve: 1.4, unlock: 6,
  col: 0xff8adf, snd: [4600, 2000, .055, 220, .1, .42], base: [.19, -.19, -.42], muzzleZ: -.21, hands: [.05, [0, -.07, -.085]],
  model: g => solidGun(g, [
    cube(.048, .062, .24, 0, .012, 0, BLACK),
    cube(.044, .018, .22, 0, .05, 0, STEEL),
    tube(.012, .07, 0, .012, -.15, STEEL),
    cube(.038, .115, .052, 0, -.08, .05, BLACK, .14),
    cube(.028, .13, .038, 0, -.17, .038, STEEL, .14),
    cube(.028, .08, .028, 0, -.06, -.085, BLACK, -.12),
    cube(.01, .02, .01, 0, .068, -.1, SILVER),
    cube(.026, .02, .01, 0, .068, .09, BLACK),
    cube(.012, .012, .2, -.03, .03, .12, SILVER),
    cube(.05, .012, .012, -.01, .03, .22, SILVER)
  ])
});
