weapon({
  order: 9, name: 'Deagle', slot: 'secondary', note: 'One head shot kills, any range',
  dmg: 40, head: 3, fall: [22, 45, .85],
  mag: 7, reload: 1.9, rate: .36, auto: false,
  spread: .013, kick: .055, move: 1.03,
  pve: 2, unlock: 58,
  col: 0xffd23a, snd: [2800, 1000, .18, 125, .45, .95], base: [.19, -.19, -.44], muzzleZ: -.27, hands: [.075, null],
  model: g => solidGun(g, [
    cube(.05, .05, .33, 0, .028, -.05, SILVER),
    cube(.036, .022, .32, 0, .06, -.05, SILVER),
    cube(.048, .036, .24, 0, -.014, -.02, STEEL),
    tube(.015, .03, 0, .03, -.222, BLACK),
    cube(.045, .14, .066, 0, -.095, .075, 0x4a2a18, .2),
    cube(.049, .06, .04, 0, -.09, .075, 0xb8913e, .2),
    ...[0, 1, 2, 3, 4].map(k => cube(.053, .04, .006, 0, .028, .05 + k * .012, STEEL)),
    cube(.01, .018, .014, 0, .078, -.19, BLACK),
    cube(.034, .018, .014, 0, .078, .1, BLACK),
    cube(.012, .022, .055, 0, -.045, .0, STEEL),
    cube(.016, .026, .02, 0, .05, .125, STEEL)
  ])
});
