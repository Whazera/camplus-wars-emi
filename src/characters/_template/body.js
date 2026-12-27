// What the character looks like: simple shapes welded together, see src/engine/characters/bodies.js and graphics/shapes.js.
// The feet are at height 0, the face looks towards +z, sizes are in metres. col is the colour of the player, dim the same darker
const build = ({ col, dim, arms }) => {
  const skin = 0xeebb98, hair = 0x3a2418, trousers = 0x31466e, shoes = 0xe8e8e8;
  const body = [
    ...face(1.68, .24, skin, { hair }),                                               // the head: how high, how big
    // one shape: [shape, [x, y, z], [rotations], size or [width, height, depth], colour, how much it glows]
    [BALL, [0, 1.83, -.04], AS_IS, [.25, .15, .24], hair, 0],
    ...both(side => [[BALL, [side * .2, 1.72, -.08], AS_IS, [.07, .16, .15], hair, 0]]),   // the same on the left and on the right
    [pipe(.27, .22, .56), [0, 1.16, 0], AS_IS, [1, 1, .72], col, 0],                  // the chest
    [BOX, [0, 1.2, .19], AS_IS, [.2, .2, .03], dim, .3],                              // a badge on it
    [pipe(.215, .215, .1), [0, .87, 0], AS_IS, [1, 1, .72], trousers, 0],             // the belt
    ...arms(skin, col, .33, 1.36)                                                     // how far out and how high the shoulders are
  ];
  return { body, legs: leg(trousers, shoes) };
};
