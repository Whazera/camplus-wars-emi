// ================= Bodies =================
// A character is welded from simple shapes into three pieces: the body, and two legs that swing by themselves. The feet are at
// height 0, the eyes at about 1.7, the face looks towards +z, and x grows towards the character's left hand. The pieces are
// lists of parts, see forge() in graphics/shapes.js; what nearly everybody has in common is made here.

// a head of size r with its middle at height y. hair is for the eyebrows
const face = (y, r, skin, { hair = INK, nose = skin, lip = 0x9c4a3c } = {}) => [[BALL, [0, y, 0], AS_IS, [r, r * 1.1, r], skin, 0],
  ...both(s => [
    [BALL, [s * r * .38, y + r * .12, r * .84], AS_IS, [r * .17, r * .2, r * .12], WHITE, .12], [BALL, [s * r * .38, y + r * .1, r * .95], AS_IS, r * .085, 0x2a1c14, 0],
    [BOX, [s * r * .4, y + r * .46, r * .86], [0, 0, s * -.12], [r * .34, r * .08, r * .1], hair, 0], [BALL, [s * r * .99, y, 0], AS_IS, [r * .14, r * .22, r * .18], skin, 0]]),
  [BALL, [0, y - r * .12, r * 1.0], AS_IS, [r * .13, r * .15, r * .14], nose, 0], [BOX, [0, y - r * .5, r * .85], AS_IS, [r * .4, r * .07, r * .1], lip, 0],
  ...both(s => [[BOX, [s * r * .27, y - r * .44, r * .82], [0, s * .3, s * .75], [r * .2, r * .07, r * .1], lip, 0]])];
const glasses = (y, r) => [...both(s => [
  [hoop(r * .27, r * .055), [s * r * .38, y + r * .1, r * 1.03], AS_IS, 1, INK, 0], [BOX, [s * r * .86, y + r * .14, r * .52], [0, s * -.36, 0], [r * .06, r * .07, r * 1.02], INK, 0]]),
  [BOX, [0, y + r * .14, r * 1.06], AS_IS, [r * .24, r * .07, r * .06], INK, 0]];
// w: how thick
const leg = (trouser, shoe, w = 1) => forge([
  [pipe(.115 * w, .1 * w, .44), [0, -.2, 0], AS_IS, 1, trouser, 0], [pipe(.095 * w, .085 * w, .42), [0, -.58, 0], AS_IS, 1, trouser, 0],
  [BOX, [0, -.81, .05], AS_IS, [.17 * w, .1, .33], shoe, 0], [BOX, [0, -.855, .05], AS_IS, [.175 * w, .03, .34], WHITE, 0]]);

// What build() in a character's look is given: col, the colour of the player, and dim, the same one darker; the pose; and arms
// that know about it. Everybody can be made to take a pose by somebody else's ability, so the kit deals with these two:
// 'ears', both hands on the ears, and 'cover', one hand over the eyes. The others belong to one character only.
function bodyKit(look, col, pose) {
  const ears = pose === 'ears', cover = pose === 'cover', { side, width, skin: hand, sleeve: sl = col } = look.cover;
  // skin, sleeve, how far apart the shoulders are, how high they are, how thick
  const earArms = (skin, sleeve, w, y, r) => both(s => [
    [BALL, [s * w, y, 0], AS_IS, r * 1.75, sleeve, 0], limb([s * w, y, 0], [s * (w + .17), y + .07, .17], r * 1.3, r * 1.1, sleeve),
    limb([s * (w + .17), y + .07, .17], [s * (look.ears + .02), 1.64, .06], r * 1.02, r * .8, skin), [BALL, [s * look.ears, 1.7, .03], [0, 0, s * .12], [.045, .115, .09], skin, 0]]);
  const arms = (skin, sleeve, w, y, r = .075) => ears ? earArms(skin, sleeve, w, y, r) : (cover ? f => f(-side) : both)(s => [
    [BALL, [s * w, y, 0], AS_IS, r * 1.75, sleeve, 0], [pipe(r * 1.25, r * 1.1, .3), [s * (w + .02), y - .16, .06], [-.35, 0, s * .1], 1, sleeve, 0],
    [pipe(r, r * .85, .3), [s * (w - .1), y - .24, .27], [QUARTER - .25, 0, s * .55], 1, skin, 0], [BALL, [s * (w - .18), y - .22, .43], AS_IS, r * 1.05, skin, 0]]);
  const eyeArm = () => [limb([side * width, 1.36, 0], [side * (width + .15), 1.5, .24], .1, .085, sl), limb([side * (width + .15), 1.5, .24], [side * .15, 1.69, .33], .075, .06, hand),
    [BALL, [side * .05, 1.695, .31], [0, 0, side * .05], [.14, .088, .06], hand, 0], ...[0, 1, 2, 3].map(k => [BALL, [side * -.095, 1.752 - k * .038, .285], [0, side * -.35, 0], [.1, .021, .04], hand, 0])];
  // whatever the left hand held out in front is put away when both are needed
  const away = parts => parts.filter(q => !(q[1][2] > .42 && q[1][0] > .1)), weld = parts => forge(cover ? [...away(parts), ...eyeArm()] : ears ? away(parts) : parts);
  return { col, dim: new THREE.Color(col).multiplyScalar(.62).getHex(), pose, ears, cover, arms, earArms, weld };
}
// a character in one colour and pose, built the first time somebody needs it. special: how it looks while its special lasts
const BODIES = new Map();
function bodyOf(ch, col, pose = '', special = false) {
  const look = CHARS[ch].look, big = special && look.special, key = [ch, col, pose, !!big].join();
  if (!BODIES.has(key)) { const k = bodyKit(look, col, pose), { body, legs, size = 1, stance = .13 } = (big || look.build)(k); BODIES.set(key, { body: Array.isArray(body) ? k.weld(body) : body, legs: [].concat(legs, legs).slice(0, 2), size, stance }); }
  return BODIES.get(key);
}
