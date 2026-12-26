// ================= Weapon kit =================
// What the folders in src/weapons are made with. See "Adding a weapon" in GUIDE.md for what each number does.
const BLACK = 0x23272c, STEEL = 0x59626b, SILVER = 0x9aa4ac, WOOD = 0x9c5429, WALNUT = 0x6e3818, GLOVE = 0x2a333b, KNUCKLE = 0x55646f;
const steelMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .55, envMapIntensity: .75 });
const gloveMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .35 });
// the pieces of a weapon: x to the right, y up, the barrel points to -z, sizes in metres
const cube = (w, h, d, x, y, z, c, tilt = 0) => [BOX, [x, y, z], [tilt, 0, 0], [w, h, d], c, 0];
const tube = (r, len, x, y, z, c, r2 = r, sides = 10) => [new THREE.CylinderGeometry(r2, r, len, sides), [x, y, z], [-Math.PI / 2, 0, 0], 1, c, 0];   // along the barrel, r2 at the muzzle end
const solidGun = (g, parts, x = 0) => { const m = new THREE.Mesh(forge(parts), steelMat); m.position.x = x; g.add(m); return m; };
// gloves and sleeves: the right hand on a grip at z (side -1 is its mirror image), the left one holding a long gun or wrapping a pistol
const rightHand = (z, side = 1) => {
  const s = side, F = [cube(.075, .1, .05, .004 * s, -.11, z + .045, GLOVE, .1)];
  for (let k = 0; k < 3; k++) F.push(cube(.03, .026, .085, -.036 * s, -.085 - k * .03, z, KNUCKLE, .1), cube(.026, .026, .08, .034 * s, -.085 - k * .03, z - .005, GLOVE, .1));
  F.push(limb([.02 * s, -.15, z + .09], [.12 * s, -.36, z + .5], .046, .064, GLOVE), limb([.02 * s, -.155, z + .1], [.045 * s, -.2, z + .19], .058, .06, KNUCKLE)); return F;
};
const leftHand = ([x, y, z]) => {
  const F = [[BOX, [x - .012, y - .028, z], [0, 0, .1], [.085, .034, .1], GLOVE, 0], [BOX, [x - .05, y + .012, z], [0, 0, .15], [.024, .06, .09], GLOVE, 0]];
  for (let k = 0; k < 4; k++) F.push([BOX, [x + .038, y + .006, z - .036 + k * .024], [0, 0, -.12], [.022, .05, .02], KNUCKLE, 0]);
  F.push(limb([x - .05, y - .05, z + .03], [x - .3, y - .3, z + .42], .042, .06, GLOVE), limb([x - .05, y - .05, z + .03], [x - .11, y - .11, z + .13], .055, .058, KNUCKLE)); return F;
};
// how it sits in the hands of your character, as the others see it
const HELD = { size: 1.25, at: [-.12, 0, .2] };
// what a weapon is like when its file doesn't say
function weapon(def) {
  const g = shelve(GUNS, { name: '?', slot: '', note: '', dmg: 20, head: 2, pellets: 1, fall: [100, 100, 1], mag: 1, reload: .01, rate: .2, auto: false, spread: 0, kick: .01, move: 1, pve: 1, unlock: Infinity, col: 0xffffff, base: [.2, -.2, -.42], muzzleZ: -.6, hands: [.13, null], held: HELD, reach: 90 }, def);
  g.flare ??= g.pellets > 1 || g.zoom ? 1.7 : 1;   // how big the flash at the muzzle is
  return g;
}

