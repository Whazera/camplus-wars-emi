// Everyone carries this one, in every mode. Same damage wherever it lands, no ammo, the quickest on your feet
weapon({
  order: 99, name: 'Knife', slot: 'knife', note: 'Two stabs',
  dmg: 50, head: 1, melee: 2.5,
  rate: .55, auto: true,
  spread: .012, kick: 0, move: 1.15,
  pve: 1.8,
  col: 0xdfe9ee, base: [.21, -.1, -.52], muzzleZ: -.3,
  held: { size: 1.55, at: [-.17, .14, .26] },
  model: g => solidGun(g, [
    cube(.036, .046, .15, 0, -.1, .05, 0x2b2119),
    ...[-1, 0, 1].map(i => cube(.04, .05, .012, 0, -.1, .05 + i * .036, 0x4a3524)),
    cube(.04, .054, .02, 0, -.1, .13, STEEL),
    cube(.044, .1, .02, 0, -.095, -.034, STEEL),
    cube(.012, .054, .23, 0, -.088, -.155, 0xc4d0d8),
    cube(.006, .022, .23, 0, -.121, -.153, 0xf0f6f9),
    cube(.01, .042, .07, 0, -.092, -.292, 0xc4d0d8, -.12),
    cube(.006, .02, .075, 0, -.113, -.29, 0xf0f6f9, .28),
    cube(.014, .01, .15, 0, -.074, -.14, STEEL)
  ]),
  // a closed fist round the handle
  hands: () => [
    cube(.034, .085, .11, .03, -.1, .05, GLOVE),
    cube(.075, .03, .108, -.002, -.138, .05, GLOVE),
    limb([.025, -.115, .1], [.1, -.42, .5], .036, .052, GLOVE),
    limb([.025, -.113, .1], [.043, -.19, .185], .045, .048, KNUCKLE),
    limb([-.02, -.066, .075], [-.012, -.062, .0], .017, .014, GLOVE),
    ...[0, 1, 2, 3].map(k => cube(.03, .062, .022, -.03, -.105, .012 + k * .026, KNUCKLE))
  ]
});
