const uzi = [
  cube(.056, .085, .26, 0, 0, 0, BLACK),
  cube(.05, .02, .24, 0, .05, 0, STEEL),
  tube(.013, .1, 0, .008, -.17, STEEL),
  tube(.022, .03, 0, .008, -.135, BLACK),
  cube(.042, .12, .052, 0, -.095, .02, BLACK, .08),
  cube(.03, .17, .04, 0, -.17, .025, STEEL, .08),
  cube(.01, .03, .012, 0, .072, -.11, BLACK),
  cube(.03, .028, .014, 0, .072, .1, BLACK),
  cube(.02, .02, .05, 0, .068, .0, SILVER),
  cube(.012, .03, .07, 0, -.06, -.03, BLACK)
];
const aside = (parts, x) => parts.map(([shape, at, ...rest]) => [shape, [at[0] + x, at[1], at[2]], ...rest]);

weapon({
  order: 2, name: 'Twin SMGs', slot: 'primary', note: 'Best on the run, up close',
  dmg: 13, head: 1.5, fall: [11, 26, .5],
  mag: 64, reload: 2.5, rate: .05, auto: true,
  spread: .05, kick: .004, move: 1.1,
  pve: 1.35, unlock: 76,
  col: 0xd8ff3a, snd: [4400, 1900, .06, 210, .1, .42], base: [0, -.21, -.42], muzzleZ: -.3, twin: .2,
  model: g => { solidGun(g, uzi, -.2); solidGun(g, uzi, .2); },
  hands: () => [...aside(rightHand(.02), .2), ...aside(rightHand(.02, -1), -.2)],
  // one in front of the other, so the picture shows both
  photo: g => { g.children[1].position.set(0, -.03, .3); g.children[0].position.x = 0; }, photoSize: .7
});
