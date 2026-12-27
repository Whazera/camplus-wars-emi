// ================= Weapon kit =================
// What the folders in src/weapons are made with. GUIDA.md goes through it step by step ("Aggiungere un'arma").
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
// Everything a weapon can say about itself, with what it gets when it says nothing. Only name, slot and model are needed.
// Players have 100 health
function weapon(def) {
  if (!def.name || !def.model) throw Error('a weapon needs a name and a model');
  if (!['primary', 'secondary', 'knife'].includes(def.slot)) throw Error('slot must be primary, secondary or knife');
  if (def.slot === 'knife' && GUNS.some(g => g.slot === 'knife')) throw Error('there is a knife already, and everybody carries that one');
  return shelve(GUNS, {
    name: '', slot: '', note: '',                     // slot: primary, secondary or knife. note: a few words beside the name
    dmg: 20, head: 2, pellets: 1,                     // health lost for each bullet, how many times that in the head, how many bullets in one shot
    fall: [100, 100, 1],                              // full damage up to so many metres, the least from so many, and how much is left there
    mag: 1, reload: .01,                              // bullets in the magazine, seconds to put in another
    rate: .2, auto: false,                            // seconds between two shots, and whether holding the button is enough
    burst: 0, gap: 0,                                 // how many shots for one pull, and the seconds between them
    spread: 0, kick: .01,                             // width of the cone the shots land in, one metre away; how hard it kicks
    ads: 0, eye: .125, zoom: false,                   // aiming: how many degrees narrower the view gets, how high the eye is above the barrel; or a sniper's scope
    spin: 0,                                          // seconds it needs before the first shot
    pierce: 0,                                        // how many people one bullet goes through
    twin: 0,                                          // one in each hand, this far from the middle
    melee: 0,                                         // a blade that reaches this many metres; it has no bullets
    rocket: false, radius: 0,                         // it fires rockets, which explode this many metres around
    move: 1,                                          // how fast you go with it
    pve: 1, unlock: Infinity,                         // for the waves of drones: how many times the damage, and the kills it takes to get it
    // how it looks
    model: null,                                      // g => adds its pieces to g, usually with solidGun()
    hands: [.13, null],                               // where the right hand is along the barrel, and where the left one is; or a function that makes them; or none
    base: [.2, -.2, -.42], muzzleZ: -.6,              // where you hold it, and where the barrel ends
    held: HELD,                                       // and how the others see it
    col: 0xffffff, flash: 0, glare: 0,                // colour of the trail its bullets leave and of the flash, and how bright that is
    flare: def.pellets > 1 || def.zoom ? 1.7 : 1,     // how big the flash is
    xhair: undefined,                                 // how wide the crosshair opens, if not as much as the spread
    animate: null, screen: null,                      // (model, seconds) moves its pieces at every frame; (bullets) shows how many are left
    photo: null, photoSize: 0,                        // for its picture: model => gets it ready; the least length in metres that fits
    // how it sounds: how sharp the crack is, how deep the body and how long, how low the thump, how long the tail, how loud
    snd: null, sound: null,                           // or a function that plays it, given how much this shot differs from the last
    // a way of its own of shooting; the ones in src/parked/weapons do this
    fire: null,                                       // weapon => in place of bullets. Answer 1 for a hit, 2 in the head
    seen: null, reach: 90,                            // (from, to, direction, weapon) => how the others see a shot, up to so many metres
    launched: null,                                   // (from, direction) => the same for something that flies by itself
    step: null, clear: null,                          // (seconds) at every frame, for what is in the air; and tidying up when a match begins or ends
    lens: null                                        // () => the points it bends the picture around, see post-processing.js
  }, def);
}

