neonWeapon({
  order: 15, name: 'Launcher', note: 'One big blast',
  dmg: 150, rocket: true, radius: 5,
  mag: 4, reload: 2.3, rate: .9, kick: .05, move: .85, unlock: 150, grip: .02,
  col: 0xffc21e, snd: [900, 420, .26, 95, .45, .9], base: [.28, -.2, -.45], muzzleZ: -.62,
  pieces: (g, accent, N) => {
    cyl(g, .08, .9, 0, .02, -.1, N.olive, 10);
    cyl(g, .092, .07, 0, .02, -.56, N.dark, 10);
    cyl(g, .09, .05, 0, .02, .33, N.dark, 10);
    box(g, .05, .13, .07, 0, -.12, .02, N.dark);
    box(g, .1, .025, .12, 0, .02, -.2, accent);
    box(g, .03, .06, .1, 0, .12, -.05, N.mid);
  }
});
