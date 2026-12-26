// ================= Neon weapon kit =================
// The futuristic look: separate pieces of metal and rubber with a trim of light and a small screen that counts the rounds.
// Nothing in here is made until a weapon asks for it; the ones in src/parked/weapons do.
const NEON = {};
function neonParts() {
  if (NEON.dark) return NEON;
  NEON.dark = new THREE.MeshStandardMaterial({ color: 0x252d34, roughness: .6, metalness: .6, envMapIntensity: .6 });
  NEON.mid = new THREE.MeshStandardMaterial({ color: 0x66737d, roughness: .45, metalness: .8, envMapIntensity: .7 });
  NEON.rubber = new THREE.MeshStandardMaterial({ color: 0x0e1114, roughness: .7, metalness: .1 });
  NEON.olive = new THREE.MeshStandardMaterial({ color: 0x5d7078, roughness: .35, metalness: .6 });
  NEON.steel = new THREE.MeshStandardMaterial({ color: 0xd0dae0, roughness: .15, metalness: 1 });
  NEON.canvas = document.createElement('canvas'); NEON.canvas.width = 128; NEON.canvas.height = 64; NEON.screen = new THREE.CanvasTexture(NEON.canvas);
  return NEON;
}
function box(g, w, h, d, x, y, z, m) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; }
function cyl(g, r, len, x, y, z, m, seg = 8) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), m); c.rotation.x = Math.PI / 2; c.position.set(x, y, z); g.add(c); return c; }
function drawAmmo(n, mag, hex) {
  const g = NEON.canvas.getContext('2d'); g.fillStyle = '#030607'; g.fillRect(0, 0, 128, 64); g.fillStyle = hexs(hex);
  g.font = "800 46px Anybody, 'Arial Narrow', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 64, 29); g.fillRect(8, 54, 112 * n / mag, 5); NEON.screen.needsUpdate = true;
}
// def.pieces(g, accent, N) builds the weapon, its first box is the body that gets the trim. def.grip: where the hand holds it
function neonWeapon(def) {
  return weapon({ slot: 'primary', hands: null, flare: 1.7, grip: .1, screen: n => drawAmmo(n, def.mag, def.col), ...def, model: g => {
    const N = neonParts(), col = def.col, gz = def.grip ?? .1, lit = new THREE.MeshBasicMaterial({ color: hot(col, 1.8), fog: false });
    def.pieces(g, new THREE.MeshStandardMaterial({ color: hot(col, .42), roughness: .4, metalness: .5, emissive: col, emissiveIntensity: .07 }), N);
    const b0 = g.children.find(o => o.isMesh && o.geometry.type === 'BoxGeometry') || g.children[0], P = b0.geometry.parameters, bp = b0.position, w = P.width || .1, h = P.height || .1, d = P.depth || .3;
    for (const s of [-1, 1]) { box(g, .004, .012, d * .72, bp.x + s * (w / 2 + .002), bp.y + h * .16, bp.z, lit); for (let k = 0; k < 4; k++) box(g, .005, h * .26, .012, bp.x + s * (w / 2 + .001), bp.y - h * .2, bp.z - d * .28 + k * .03, N.rubber); }
    for (let k = 0; k < Math.floor(d / .034); k++) box(g, w * .42, .009, .015, bp.x, bp.y + h / 2 + .003, bp.z - d / 2 + .018 + k * .034, N.rubber);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(.062, .031), new THREE.MeshBasicMaterial({ map: N.screen, color: hot(0xffffff, 1.5), fog: false })); screen.position.set(bp.x, bp.y + h / 2 + .03, bp.z + d / 2 - .02); screen.rotation.x = -.35; g.add(screen);
    box(g, .07, .038, .008, bp.x, bp.y + h / 2 + .03, bp.z + d / 2 - .0275, N.rubber).rotation.x = -.35;
    const hand = new THREE.Mesh(forge([cube(.075, .1, .05, .004, -.11, gz + .045, GLOVE, .1), ...[0, 1, 2].flatMap(k => [cube(.03, .026, .085, -.036, -.085 - k * .03, gz, KNUCKLE, .1), cube(.026, .026, .08, .034, -.085 - k * .03, gz - .005, GLOVE, .1)]),
      [new THREE.CylinderGeometry(.043, .062, .5, 8), [.05, -.26, gz + .27], [1.13, 0, .2], 1, GLOVE, 0], [new THREE.CylinderGeometry(.056, .06, .1, 8), [.03, -.185, gz + .13], [1.13, 0, .2], 1, KNUCKLE, 0], cube(.055, .02, .24, .05, -.2, gz + .29, KNUCKLE, -.44)]), gloveMat);
    const sleeve = box(g, .012, .006, .2, .05, -.187, gz + .295, lit); sleeve.rotation.x = -.44; g.add(hand);
    for (const m of [screen, hand, sleeve]) m.userData.mine = true;
  } });
}

