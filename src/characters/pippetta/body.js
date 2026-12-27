// Pippetta: a big belly in a striped shirt, glasses, a snack always in hand
const build = ({ col, arms }) => {
  const sk = 0xe9b48e;
  const body = [
    ...face(1.69, .25, sk, { hair: INK }), ...glasses(1.69, .25), [BALL, [0, 1.8, -.045], AS_IS, [.262, .205, .255], INK, 0],
    ...[-2, -1, 0, 1, 2].map(k => [BALL, [k * .075, 1.915 - Math.abs(k) * .018, .12], AS_IS, [.07, .06, .1], INK, 0]),
    [BALL, [0, 1.5, .08], AS_IS, [.16, .07, .13], 0xdca47e, 0], [BALL, [0, 1.08, .06], AS_IS, [.42, .4, .42], col, 0],
    [pipe(.24, .34, .3), [0, 1.32, 0], AS_IS, [1.1, 1, .82], col, 0], [pipe(.42, .42, .055, 18), [0, 1.03, .06], AS_IS, 1, WHITE, 0],
    [pipe(.41, .41, .045, 18), [0, 1.16, .062], AS_IS, 1, WHITE, 0], [pipe(.31, .29, .13, 14), [0, .81, .02], AS_IS, 1, 0x4c4238, 0], ...arms(sk, col, .4, 1.34, .088),
    [pipe(.028, .028, .16), [.25, 1.16, .52], [.5, 0, .5], 1, WHITE, 0], [BALL, [.3, 1.25, .56], AS_IS, [.075, .095, .075], 0xb5652c, 0]
  ];
  return { body, legs: leg(0x4c4238, 0xc8442f, 1.25), stance: .17 };
};

// Pippetta as an ogre
const ogre = ({ col, ears }) => {
  const sk = 0x7a6cb0, dk = 0x574a8c, hair = INK;
  const body = forge([
    ...face(1.68, .27, sk, { hair, nose: 0x9a82c8, lip: 0x3a2c5c }), ...glasses(1.68, .27),
    ...(ears ? both(q => [limb([q * .5, 1.4, 0], [q * .72, 1.4, .2], .17, .15, sk), limb([q * .72, 1.4, .2], [q * .36, 1.64, .08], .15, .12, dk), [BALL, [q * .33, 1.7, .04], AS_IS, [.08, .15, .13], sk, 0]]) : []),
    ...both(q => [[cone(.05, .17), [q * .11, 1.53, .27], [.15, 0, q * -.12], 1, 0xfff0cc, 0], [cone(.07, .3), [q * .2, 1.98, .02], [0, 0, q * -.55], 1, 0xd8c8a0, 0], [BALL, [q * .5, 1.4, 0], AS_IS, [.24, .22, .24], sk, 0], [pipe(.16, .14, .42), [q * .6, 1.14, .1], [-.3, 0, q * .16], 1, sk, 0], [pipe(.15, .19, .4), [q * .58, .9, .34], [QUARTER - .5, 0, q * .1], 1, dk, 0], [BALL, [q * .56, .84, .58], AS_IS, [.2, .19, .2], sk, 0], [BOX, [q * .56, .9, .77], AS_IS, [.24, .06, .03], 0xfff0cc, 0], [BALL, [q * .3, 1.5, -.2], AS_IS, .1, 0x4f7a5c, 0]]).filter(q => !ears || Math.abs(q[1][0]) <= .5),
    [BALL, [0, 1.93, -.05], AS_IS, [.17, .09, .18], hair, 0], [BALL, [0, 1.14, .02], AS_IS, [.5, .47, .44], col, 0], [BALL, [0, 1.0, .12], AS_IS, [.44, .33, .42], sk, 0],
    [BALL, [0, .98, .53], AS_IS, .035, dk, 0], [pipe(.36, .38, .1, 14), [0, .82, .02], AS_IS, 1, 0x4a2f20, 0], [BOX, [0, .82, .4], AS_IS, [.14, .12, .04], 0xffc83a, .5]
  ]);
  const legs = forge([[pipe(.19, .17, .44), [0, -.2, 0], AS_IS, 1, 0x3a2c2c, 0], [pipe(.16, .15, .4), [0, -.55, 0], AS_IS, 1, sk, 0], [BOX, [0, -.8, .08], AS_IS, [.28, .13, .42], sk, 0]]);
  return { body, legs, size: 1.42, stance: .22 };
};
