// Schino: a mop of brown curls, a slice of pizza on his shirt, and hearts on his boxers for when the jeans come down
const build = ({ col, dim, pose, arms }) => {
  const sk = 0xe9b48e, JN = 0x3b5a80, SH = 0xf4f1ea, down = pose === 'down', BR = [0x5c3520, 0x734627, 0x4a2a18, 0x65391f], curls = [], S2 = new THREE.SphereGeometry(1, 7, 5), T2_ = new THREE.TorusGeometry(.044, .021, 5, 9);
  for (let i = 0; i < 74; i++) {   // evenly spread over the scalp, thinning out round the face
    const h = 1 - (i + .5) / 74 * 1.42, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - h * h)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .35 && h < .42 || z > .02 && h < .08 && Math.abs(x) < .97) continue; const u = .262 + (i * 7 % 5) * .006, at = [x * u, 1.752 + h * u * 1.02, -.02 + z * u];
    curls.push(i % 2 ? [T2_, [at[0] * 1.03, at[1] + .004, at[2] + z * .008], [Math.PI / 2 - Math.asin(h) + i, a, i * 1.7], 1.18, BR[i % 4], 0] : [S2, at, AS_IS, .058 + (i * 3 % 4) * .006, BR[(i + 1) % 4], 0]);
  }
  for (let k = -3; k <= 3; k++) curls.push([T2_, [k * .062, 1.875 - k * k * .0045 + (k & 1) * .014, .222 - k * k * .006], [.3, k * .3, k], 1.15, BR[(k + 4) % 4], 0]);   // the fringe
  const heart = (x, y, z, r, s) => [[S2, [x - Math.cos(r) * s * .5, y, z + Math.sin(r) * s * .5], [0, r, 0], [s * .62, s * .62, s * .25], 0xe0203a, .15], [S2, [x + Math.cos(r) * s * .5, y, z - Math.sin(r) * s * .5], [0, r, 0], [s * .62, s * .62, s * .25], 0xe0203a, .15], [S2, [x, y - s * .55, z], [0, r, Math.PI / 4], [s * .52, s * .52, s * .22], 0xe0203a, .15]];
  const tada = both(q => [[BALL, [q * .32, 1.36, 0], AS_IS, .125, col, 0], limb([q * .32, 1.36, 0], [q * .52, 1.2, .08], .095, .085, col), limb([q * .52, 1.2, .08], [q * .7, 1.44, .2], .07, .058, sk), [BALL, [q * .72, 1.5, .22], AS_IS, .075, sk, 0], ...[-1, 0, 1].map(k => [S2, [q * (.735 + k * .032), 1.585, .225], [0, 0, -q * k * .3], [.018, .05, .018], sk, 0])]);
  const hips = down ? [[pipe(.215, .235, .2, 16), [0, .87, 0], AS_IS, [1, 1, .78], SH, 0], [pipe(.219, .219, .03, 16), [0, .965, 0], AS_IS, [1, 1, .78], 0xe0203a, .05], ...[-1, 0, 1].flatMap(k => heart(k * .115, .89 - (k ? 0 : .02), .176 - Math.abs(k) * .024, k * .5, .032)), ...[-1, 1].flatMap(k => heart(k * .1, .88, -.176, Math.PI + k * .45, .032))]
    : [[pipe(.215, .21, .12, 14), [0, .87, 0], AS_IS, [1, 1, .74], JN, 0], [pipe(.22, .22, .04, 14), [0, .925, 0], AS_IS, [1, 1, .74], 0x4a2f20, 0], [BOX, [0, .925, .165], AS_IS, [.06, .05, .02], 0xd8b45a, .3]];
  const body = [
    ...face(1.68, .235, sk, { hair: BR[2], nose: 0xe2a27e }), [BALL, [0, 1.79, -.045], AS_IS, [.252, .2, .245], BR[2], 0], ...curls,
    [pipe(.255, .215, .56), [0, 1.18, 0], AS_IS, [1, 1, .73], col, 0], [pipe(.115, .14, .07), [0, 1.45, 0], AS_IS, [1, 1, .88], dim, 0],
    [pipe(.12, .12, .02, 3), [0, 1.24, .185], [QUARTER + .04, 0, Math.PI], [.8, 1, 1.12], 0xffc843, .25], [BOX, [0, 1.312, .19], AS_IS, [.185, .034, .03], 0xc98238, .1],
    ...[[-.032, 1.275], [.034, 1.262], [0, 1.21]].map(([x, y]) => [pipe(.018, .018, .02, 8), [x, y, .194], [QUARTER, 0, 0], 1, 0xd2301f, .3]), ...hips,
    ...(down ? tada : arms(sk, col, .32, 1.36, .072))
  ];
  return { body, legs: down ? forge([[pipe(.125, .13, .2), [0, -.09, 0], AS_IS, 1, SH, 0], [pipe(.1, .085, .3), [0, -.27, 0], AS_IS, 1, sk, 0], [pipe(.08, .062, .3), [0, -.56, 0], AS_IS, 1, sk, 0], [pipe(.13, .15, .07), [0, -.7, .01], AS_IS, 1, JN, 0], [pipe(.155, .165, .05), [0, -.735, .015], AS_IS, 1, 0x456892, 0], [BOX, [0, -.81, .05], AS_IS, [.17, .1, .33], 0xd8382c, 0], [BOX, [0, -.855, .05], AS_IS, [.175, .03, .34], WHITE, 0]]) : leg(JN, 0xd8382c) };
};
