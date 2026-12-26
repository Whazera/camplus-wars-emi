const OLIVE = 0x59603f;
weapon({
  order: 5, name: 'Minigun', slot: 'primary', note: 'Heavy, spins up for 0.6 s',
  dmg: 13, head: 1.3, fall: [22, 45, .6],
  mag: 150, reload: 4.2, rate: .05, auto: true, spin: .6,
  spread: .042, kick: .003, move: .7,
  pve: 1.5, unlock: 136,
  col: 0xff3a2c, snd: [4800, 2100, .05, 230, .07, .36], base: [.24, -.3, -.5], muzzleZ: -.55, hands: [.2, [-.03, .16, .1]],
  model: g => {
    solidGun(g, [
      cube(.16, .16, .28, 0, 0, .12, BLACK),
      cube(.17, .05, .22, 0, -.02, .12, OLIVE),
      tube(.085, .09, 0, 0, -.05, STEEL, .075, 12),
      cube(.03, .1, .03, 0, .12, .02, STEEL),
      cube(.03, .1, .03, 0, .12, .2, STEEL),
      cube(.034, .03, .24, 0, .175, .11, BLACK),
      cube(.1, .16, .2, -.16, -.05, .1, OLIVE),
      ...[0, 1, 2, 3, 4].map(k => cube(.03, .026, .07, -.1 + k * .012, .055 + Math.sin(k * .8) * .02, .05, 0xc9973a)),
      cube(.05, .13, .05, 0, -.13, .2, BLACK, .2)
    ]);
    // the six barrels turn on their own
    const barrels = g.userData.barrels = new THREE.Group(); barrels.position.set(0, 0, -.2); g.add(barrels);
    solidGun(barrels, [
      ...Array.from({ length: 6 }, (_, i) => tube(.017, .52, Math.cos(i * 1.047) * .052, Math.sin(i * 1.047) * .052, -.08, STEEL, .017, 7)),
      tube(.078, .03, 0, 0, -.3, BLACK, .078, 12),
      tube(.076, .025, 0, 0, -.06, BLACK, .076, 12),
      tube(.02, .4, 0, 0, -.05, BLACK)
    ]);
  },
  animate: (g, dt) => { g.userData.barrels.rotation.z += dt * state.spin * 40; }
});
