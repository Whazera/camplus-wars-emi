weapon({
  order: 3, name: 'Auto Shotgun', slot: 'primary', note: 'Two hits up close',
  dmg: 9, head: 1.25, pellets: 8, fall: [8, 20, .35],
  mag: 8, reload: 2.4, rate: .34, auto: true,
  spread: .09, kick: .04, move: 1,
  pve: 1.5, unlock: 16,
  col: 0xff5a2c, snd: [2300, 850, .18, 120, .42, .9], base: [.2, -.21, -.4], muzzleZ: -.66, hands: [.13, [0, -.075, -.26]],
  model: g => solidGun(g, [
    cube(.07, .09, .32, 0, 0, .02, BLACK),
    tube(.024, .46, 0, .022, -.38, BLACK),
    tube(.034, .22, 0, .022, -.27, STEEL, .034, 8),
    ...[0, 1, 2, 3].map(k => cube(.07, .008, .014, 0, .022, -.19 - k * .05, BLACK)),
    tube(.03, .05, 0, .022, -.61, STEEL),
    cube(.06, .05, .18, 0, -.034, -.25, 0x3a4038),
    [new THREE.CylinderGeometry(.088, .088, .066, 16), [0, -.125, -.07], [0, 0, Math.PI / 2], 1, BLACK, 0],
    [new THREE.CylinderGeometry(.03, .03, .072, 10), [0, -.125, -.07], [0, 0, Math.PI / 2], 1, 0xd9502c, 0],
    cube(.045, .12, .052, 0, -.1, .13, BLACK, .3),
    cube(.05, .07, .26, 0, -.012, .3, 0x3a4038),
    cube(.055, .12, .02, 0, -.03, .435, BLACK),
    cube(.02, .03, .2, 0, .065, .02, STEEL),
    cube(.012, .024, .012, 0, .07, -.56, 0xd9502c)
  ])
});
