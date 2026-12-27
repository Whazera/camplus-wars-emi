// Emilio: a head full of curls, a beer in his left hand, a rotor on his belt
const build = ({ col, arms }) => {
  const sk = 0xe6b08a, curls = [], I = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 92; i++) { const y = 1 - i / 91 * 1.35, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .42 && y < .5) continue; const q = .057 + (i * 7 % 5) * .006; curls.push([I, [x * .245, 1.72 + y * .25, z * .24 - .02], [i, i * 2, i * 3], q, i % 4 ? 0x17141a : 0x2a242c, 0]); }
  const body = [
    ...face(1.68, .235, sk, { hair: INK }), ...curls, [pipe(.27, .22, .58), [0, 1.16, 0], AS_IS, [1, 1, .72], col, 0],
    [BOX, [0, 1.27, .19], AS_IS, [.3, .05, .02], WHITE, 0], [BOX, [0, 1.17, .185], AS_IS, [.3, .05, .02], WHITE, 0],
    [pipe(.215, .215, .1), [0, .87, 0], AS_IS, [1, 1, .74], 0x2f3b52, 0], [pipe(.225, .225, .055), [0, .93, 0], AS_IS, [1, 1, .76], 0x4a2f20, 0],
    [pipe(.06, .06, .08), [0, .92, .19], AS_IS, 1, 0xc4d2da, 0], [pipe(.03, .03, .1), [0, .95, .19], AS_IS, 1, 0xffb01e, 1], ...arms(sk, col, .33, 1.36),
    [pipe(.042, .042, .16), [.17, 1.21, .5], AS_IS, 1, 0x7a3f14, .12], [pipe(.016, .036, .06), [.17, 1.32, .5], AS_IS, 1, 0x7a3f14, .12],
    [pipe(.015, .015, .06), [.17, 1.37, .5], AS_IS, 1, 0x7a3f14, .12], [pipe(.018, .018, .015), [.17, 1.405, .5], AS_IS, 1, 0xffc83a, .5],
    [pipe(.0435, .0435, .07), [.17, 1.2, .5], AS_IS, 1, 0xfff0c8, .1]
  ];
  return { body, legs: leg(0x2f3b52, 0x8a4a2a) };
};
