// a magazine that bends forward the further down it goes
const curvedMag = (z, colour, n = 5) => Array.from({ length: n }, (_, k) => cube(.04, .062, .078, 0, -.072 - k * .05, z - .006 * k * k * 1.15, colour, -(.06 + k * .13)));
weapon({
  order: 1, name: 'AK-47', slot: 'primary', note: 'Good at every range',
  dmg: 22, head: 2.2, fall: [30, 55, .75],
  mag: 30, reload: 2.1, rate: .105, auto: true,
  spread: .017, kick: .013, ads: 16, move: 1,
  pve: 1.35, unlock: 28,
  col: 0xffa53a, snd: [3000, 1250, .12, 150, .3, .7], base: [.2, -.2, -.4], muzzleZ: -.78, hands: [.13, [0, -.05, -.26]],
  model: g => solidGun(g, [
    cube(.058, .08, .34, 0, 0, .02, BLACK),
    cube(.05, .032, .3, 0, .05, .03, STEEL),
    cube(.054, .056, .2, 0, -.004, -.25, WOOD),
    cube(.04, .034, .19, 0, .046, -.25, WALNUT),
    tube(.013, .22, 0, .046, -.42, STEEL),
    tube(.013, .52, 0, .006, -.46, BLACK),
    cube(.03, .06, .03, 0, .026, -.5, BLACK),
    cube(.01, .05, .014, 0, .06, -.66, BLACK),
    tube(.019, .06, 0, .006, -.74, STEEL),
    cube(.028, .022, .04, 0, .075, -.12, BLACK),
    ...curvedMag(-.08, WALNUT),
    cube(.042, .12, .05, 0, -.1, .13, WOOD, .32),
    cube(.012, .03, .07, 0, -.056, .06, BLACK),
    cube(.046, .07, .12, 0, -.018, .24, WOOD, .1),
    cube(.046, .1, .2, 0, -.05, .38, WOOD, .12),
    cube(.05, .11, .015, 0, -.06, .485, BLACK, .12),
    cube(.02, .012, .05, .036, .03, 0, SILVER)
  ])
});
