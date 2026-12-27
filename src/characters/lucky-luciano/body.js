// Lucky Luciano: headphones the colour of the team, a hooded top, thin arms
const build = ({ col, arms }) => {
  const sk = 0xeebb98;
  const body = [
    ...face(1.68, .235, sk, { hair: INK }), ...glasses(1.68, .235), [BALL, [0, 1.8, -.045], AS_IS, [.25, .2, .245], INK, 0],
    [BOX, [-.07, 1.88, .165], [.35, 0, .35], [.24, .1, .12], INK, 0], [BOX, [.1, 1.885, .16], [.35, 0, -.25], [.15, .09, .11], INK, 0],
    [hoop(.275, .032, Math.PI), [0, 1.7, -.01], AS_IS, [1, 1.08, 1], INK, 0],
    ...both(q => [[pipe(.115, .115, .09, 14), [q * .27, 1.68, 0], [0, 0, QUARTER], 1, INK, 0], [pipe(.08, .08, .1, 14), [q * .28, 1.68, 0], [0, 0, QUARTER], 1, col, 1.6]]),
    [pipe(.25, .2, .58), [0, 1.16, 0], AS_IS, [1, 1, .7], 0x2c313c, 0], [BOX, [0, 1.24, .17], AS_IS, [.32, .1, .03], col, .35],
    [hoop(.12, .05), [0, 1.43, -.04], [QUARTER, 0, 0], 1, 0x3c4250, 0], ...both(q => [[pipe(.008, .008, .16), [q * .05, 1.33, .185], AS_IS, 1, WHITE, 0]]),
    [pipe(.2, .2, .1), [0, .87, 0], AS_IS, [1, 1, .7], 0x1c1e26, 0], ...arms(sk, 0x2c313c, .31, 1.37, .068)
  ];
  return { body, legs: leg(0x3a3f4c, col, .9) };
};
