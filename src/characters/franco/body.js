// Franco: black hair, a proud belly, a ham sandwich that never leaves his hand
const build = ({ col, dim, pose, ears, cover, earArms }) => {
  const sk = 0xe8b18c, JN = 0x33415c, hair = [], sing = pose === 'sing', HAM = 0xd9505f, FAT = 0xf2b3ad, CR = 0xd2934a, lock = (x, y, z, a, b, w, l) => [BALL, [x, y, z], [a, 0, b], [w, .05, l], (x * 90 | 0) % 2 ? 0x24222b : INK, 0];
  for (let i = 0; i < 9; i++) { const x = (i - 4) * .05; hair.push(lock(x, 1.955 - x * x * 1.3, .1, .5, -x * 2.4, .042, .13), lock(x * 1.05, 1.985 - x * x * 1.6, -.05, .06, -x * 2.6, .045, .15)); }
  const bun = (x, y, z, rx, rz) => {   // the sandwich: two halves of crusty bread, ham spilling out all round
    const e = new THREE.Euler(rx, 0, rz), at = (a, b, c) => { const v = new THREE.Vector3(a, b, c).applyEuler(e); return [x + v.x, y + v.y, z + v.z]; }, R = [rx, 0, rz], o = [[BALL, at(0, .058, 0), R, [.185, .068, .095], CR, 0], [BALL, at(0, .078, .012), R, [.15, .055, .07], 0xe6b069, 0], [BALL, at(0, -.052, 0), R, [.18, .05, .092], 0xc08440, 0], [BOX, at(0, .018, 0), R, [.32, .016, .165], 0xf6e6c2, 0], [BOX, at(0, -.02, 0), R, [.32, .016, .165], 0xf6e6c2, 0]];
    for (let k = 0; k < 7; k++) { const u = (k - 3) * .046; o.push([BALL, at(u, -.002 - (k % 2) * .012, .085 + (k % 3) * .012), [rx + .5, 0, rz + (k % 2 ? .3 : -.3)], [.036, .017, .042], HAM, .06], [BALL, at(u + .012, .008 - (k % 2) * .014, .108 + (k % 3) * .012), [rx + .5, 0, rz], [.026, .005, .01], FAT, 0], [BALL, at(u, -.002, -.085), R, [.036, .015, .035], HAM, .06]); }
    for (const q of [-1, 1]) o.push([BALL, at(q * .175, -.004, .01), R, [.04, .016, .06], HAM, .06]); for (const k of [-1, 0, 1]) o.push([BOX, at(k * .085, .131, .012), [rx, .5, rz], [.012, .008, .075], 0x9c6228, 0]); return o; };
  const L = ears || cover ? [] : sing ? [[BALL, [.42, 1.34, 0], AS_IS, .15, col, 0], limb([.42, 1.34, 0], [.52, 1.2, .26], .115, .1, col), limb([.52, 1.2, .26], [.2, 1.42, .43], .085, .07, sk), [BALL, [.17, 1.45, .43], AS_IS, .085, sk, 0], ...bun(.06, 1.545, .43, .3, 1.15)] : [[BALL, [.42, 1.34, 0], AS_IS, .15, col, 0], limb([.42, 1.34, 0], [.56, 1.13, .24], .115, .1, col), limb([.56, 1.13, .24], [.35, 1.24, .56], .085, .07, sk), [BALL, [.32, 1.26, .6], AS_IS, .082, sk, 0], ...bun(.29, 1.35, .62, .12, .16)];
  const RA = ears ? earArms(sk, col, .42, 1.34, .088) : [[BALL, [-.42, 1.34, 0], AS_IS, .15, col, 0], limb([-.42, 1.34, 0], [-.54, 1.1, .24], .115, .1, col), limb([-.54, 1.1, .24], [-.28, 1.13, .56], .085, .07, sk), [BALL, [-.25, 1.14, .6], AS_IS, .08, sk, 0]];
  const body = [
    ...face(1.7, .25, sk, { hair: INK, nose: 0xe39d80 }), [BALL, [0, 1.555, .05], AS_IS, [.215, .12, .19], sk, 0],
    [BALL, [0, 1.49, .07], AS_IS, [.2, .08, .16], 0xdca27c, 0], ...both(q => [[BALL, [q * .13, 1.62, .185], AS_IS, [.06, .05, .045], 0xf0a58c, 0]]),
    ...(sing ? [[BALL, [0, 1.585, .215], AS_IS, [.075, .07, .05], 0x4a1418, 0], [BALL, [0, 1.55, .235], AS_IS, [.045, .025, .03], 0xe0606a, 0]] : []),
    [BALL, [0, 1.83, -.045], AS_IS, [.262, .185, .258], INK, 0], ...hair, ...both(q => [[BOX, [q * .228, 1.74, .05], AS_IS, [.035, .15, .11], INK, 0]]),
    [BALL, [0, 1.1, .1], AS_IS, [.47, .43, .47], col, 0], [pipe(.25, .4, .32), [0, 1.32, .01], AS_IS, [1.12, 1, .84], col, 0],
    [BALL, [0, .93, .17], AS_IS, [.4, .22, .37], sk, 0], [BALL, [0, .925, .532], AS_IS, [.022, .022, .012], 0xa8694c, 0],
    [pipe(.35, .32, .13, 16), [0, .8, .03], AS_IS, [1, 1, .92], JN, 0], [pipe(.358, .358, .045, 18), [0, .85, .035], AS_IS, [1, 1, .94], 0x4a2f20, 0],
    [BOX, [0, .845, .378], AS_IS, [.1, .07, .03], 0xd8b45a, .3],
    ...[1.36, 1.24, 1.12].map((y, k) => [BALL, [0, y, [.375, .475, .565][k]], AS_IS, [.02, .02, .014], WHITE, 0]),
    ...both(q => [[BOX, [q * .07, 1.455, .2], [.7, 0, q * .5], [.13, .035, .07], dim, 0]]), [BOX, [-.2, 1.27, .42], [-.35, -.42, 0], [.12, .1, .02], dim, 0], ...RA, ...L
  ];
  return { body, legs: leg(JN, 0xf1efe8, 1.28), stance: .18 };
};
