// Il Doc: a boy with fair hair in tufts, freckles and a knee made of metal
const build = ({ col, dim, arms }) => {
  const sk = 0xf3c3a0, hair = 0xf4cc52, fr = 0xb96a34, tufts = [];
  for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283, q = k % 2 ? 1 : .8; tufts.push([cone(.085, .24 * q + .05, 5), [Math.sin(a) * .15, 1.9 - Math.max(0, Math.cos(a)) * .0, Math.cos(a) * .14 - .02], [Math.cos(a) * .85, 0, -Math.sin(a) * .85], 1, k % 3 ? hair : 0xe0ae34, 0]); }
  const freck = [[.07, 0], [.11, .018], [.15, -.004], [.09, -.03], [.13, -.028], [.03, .012]];
  const body = [
    ...face(1.68, .24, sk, { hair: 0xd9a93c }), ...tufts, [BALL, [0, 1.82, -.04], AS_IS, [.225, .15, .225], hair, 0],
    [cone(.09, .26, 5), [.03, 2.0, .06], [.5, 0, -.2], 1, hair, 0],
    ...both(q => freck.map(([x, y]) => [BOX, [q * x, 1.655 + y, .24 * Math.sqrt(Math.max(.1, 1 - (x / .24) ** 2)) + .004], AS_IS, [.014, .014, .012], fr, 0])),
    [pipe(.27, .22, .56), [0, 1.16, 0], AS_IS, [1, 1, .72], col, 0], [hoop(.12, .05), [0, 1.42, -.03], [QUARTER, 0, 0], 1, dim, 0],
    [BOX, [0, 1.16, .195], AS_IS, [.025, .5, .02], WHITE, 0], [BOX, [0, 1.0, .19], AS_IS, [.28, .13, .03], dim, 0],
    [pipe(.215, .215, .1), [0, .87, 0], AS_IS, [1, 1, .72], 0x31466e, 0], ...arms(sk, col, .33, 1.36)
  ];
  const right = leg(0x31466e, 0xe8e8e8), left = forge([   // the left one is the bionic knee
    [pipe(.115, .105, .3), [0, -.14, 0], AS_IS, 1, 0x31466e, 0], [pipe(.12, .12, .05), [0, -.29, 0], AS_IS, 1, 0x8fa4b0, 0],
    [pipe(.1, .1, .2, 14), [0, -.41, 0], [0, 0, QUARTER], 1, 0xc4d2da, 0], [pipe(.055, .055, .22, 12), [0, -.41, 0], [0, 0, QUARTER], 1, 0x2ff0dc, 4.5],
    [BOX, [0, -.41, .1], AS_IS, [.07, .13, .03], 0x2ff0dc, 3], [pipe(.05, .045, .34), [-.04, -.62, -.02], AS_IS, 1, 0xc4d2da, 0],
    [pipe(.03, .03, .34), [.05, -.62, .02], AS_IS, 1, 0x65757f, 0], [BOX, [0, -.81, .05], AS_IS, [.17, .1, .33], 0x9fb2bc, 0],
    [BOX, [0, -.79, .2], AS_IS, [.1, .03, .05], 0x2ff0dc, 2.4]
  ]);
  return { body, legs: [right, left] };
};
