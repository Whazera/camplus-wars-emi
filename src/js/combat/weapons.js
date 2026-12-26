// ================= Weapons =================
// unlock = total kills needed in the wave modes
// Tuned for deathmatch, where everyone has 100 health. `pve` scales damage against drones, which get tougher every wave.
// fall = [full damage up to, weakest from (metres), weakest share]. spread is the full width of the cone at one metre.
const GUNS = [
  // ---- primaries
  { name: 'AK-47', slot: 'a', unlock: 28, mag: 30, reload: 2.1, rate: 0.105, auto: true, dmg: 22, head: 2.2, pellets: 1, spread: 0.017, kick: 0.013, fall: [30, 55, .75], ads: 16, move: 1, pve: 1.35, note: 'Good at every range', col: 0xffa53a, snd: [3000, 1250, .12, 150, .3, .7], base: [.2, -.2, -.4], muzzleZ: -.78 },
  { name: 'Twin SMGs', slot: 'a', unlock: 76, mag: 64, reload: 2.5, rate: 0.05, auto: true, dmg: 13, head: 1.5, pellets: 1, spread: 0.05, kick: 0.004, fall: [11, 26, .5], move: 1.1, pve: 1.35, twin: .2, note: 'Best on the run, up close', col: 0xd8ff3a, snd: [4400, 1900, .06, 210, .1, .42], base: [0, -.21, -.42], muzzleZ: -.3 },
  { name: 'Auto Shotgun', slot: 'a', unlock: 16, mag: 8, reload: 2.4, rate: 0.34, auto: true, dmg: 9, head: 1.25, pellets: 8, spread: 0.09, kick: 0.04, fall: [8, 20, .35], move: 1, pve: 1.5, note: 'Two hits up close', col: 0xff5a2c, snd: [2300, 850, .18, 120, .42, .9], base: [.2, -.21, -.4], muzzleZ: -.66 },
  { name: 'Sniper', slot: 'a', unlock: 112, mag: 5, reload: 2.8, rate: 1.15, auto: false, dmg: 88, head: 2.5, pellets: 1, spread: 0.16, kick: 0.06, fall: [120, 120, 1], zoom: true, pierce: 2, move: .92, pve: 2.2, note: 'Scoped, one head shot kills', col: 0x5cff9a, snd: [4200, 1050, .22, 110, .85, 1], base: [.2, -.2, -.42], muzzleZ: -1 },
  { name: 'Minigun', slot: 'a', unlock: 136, mag: 150, reload: 4.2, rate: 0.05, auto: true, dmg: 13, head: 1.3, pellets: 1, spread: 0.042, kick: 0.003, fall: [22, 45, .6], spin: .6, move: .7, pve: 1.5, note: 'Heavy, spins up for 0.6 s', col: 0xff3a2c, snd: [4800, 2100, .05, 230, .07, .36], base: [.24, -.3, -.5], muzzleZ: -.55 },
  { name: 'Heavy Rifle', slot: 'a', unlock: 94, mag: 12, reload: 2.4, rate: 0.27, auto: false, dmg: 45, head: 2.5, pellets: 1, spread: 0.004, kick: 0.03, fall: [60, 90, .85], ads: 24, eye: .102, move: .96, pve: 1.6, note: 'Precise, one head shot kills', col: 0x4f9dff, snd: [3600, 1050, .17, 130, .5, .9], base: [.2, -.2, -.41], muzzleZ: -.86 },
  { name: 'Burst Rifle', slot: 'a', unlock: 42, mag: 30, reload: 2, rate: 0.36, gap: 0.055, burst: 3, auto: true, dmg: 21, head: 1.9, pellets: 1, spread: 0.009, kick: 0.009, fall: [38, 65, .8], ads: 18, eye: .168, move: 1, pve: 1.6, note: 'Three rounds per pull', col: 0x7fd4ff, snd: [3500, 1500, .09, 170, .24, .62], base: [.2, -.2, -.4], muzzleZ: -.7 },
  // ---- secondaries
  { name: 'Pistol', slot: 'b', unlock: 0, mag: 15, reload: 1.3, rate: 0.155, auto: false, dmg: 25, head: 2, pellets: 1, spread: 0.01, kick: 0.016, fall: [20, 40, .7], move: 1.08, pve: 1.35, note: 'Quick, steady backup', col: 0x2ff0dc, snd: [3600, 1500, .1, 190, .22, .62], base: [.19, -.19, -.44], muzzleZ: -.2 },
  { name: 'Deagle', slot: 'b', unlock: 58, mag: 7, reload: 1.9, rate: 0.36, auto: false, dmg: 40, head: 3, pellets: 1, spread: 0.013, kick: 0.055, fall: [22, 45, .85], move: 1.03, pve: 2, note: 'One head shot kills, any range', col: 0xffd23a, snd: [2800, 1000, .18, 125, .45, .95], base: [.19, -.19, -.44], muzzleZ: -.27 },
  { name: 'Machine Pistol', slot: 'b', unlock: 6, mag: 20, reload: 1.5, rate: 0.06, auto: true, dmg: 13, head: 1.5, pellets: 1, spread: 0.045, kick: 0.007, fall: [9, 22, .5], move: 1.1, pve: 1.4, note: 'Fast, only up close', col: 0xff8adf, snd: [4600, 2000, .055, 220, .1, .42], base: [.19, -.19, -.42], muzzleZ: -.21 },
  // ---- parked: the futuristic arsenal. Set EXOTICS_ON to true to put these back into the wave modes.
  { name: 'Cryo Sprayer', exotic: true, unlock: 22, mag: 100, reload: 2.0, rate: 0.05, auto: true, dmg: 3, spread: 0, xhair: 0.12, kick: 0.0015, flash: 0x9fdcff, col: 0x7fd4ff, base: [0.22, -0.24, -0.42], muzzleZ: -0.43, kind: 'cryo' },
  { name: 'Saw Launcher', exotic: true, unlock: 50, mag: 6, reload: 1.8, rate: 0.45, auto: false, dmg: 75, spread: 0, kick: 0.035, flash: 0xffe0a0, col: 0xffb01e, base: [0.24, -0.24, -0.42], muzzleZ: -0.27, kind: 'saw' },
  { name: 'Arc Coil', exotic: true, unlock: 84, mag: 40, reload: 1.6, rate: 0.12, auto: true, dmg: 24, spread: 0.004, kick: 0.006, flash: 0x9fe8ff, col: 0x7ff4ff, base: [0.24, -0.22, -0.44], muzzleZ: -0.6, kind: 'arc' },
  { name: 'Seeker Swarm', exotic: true, unlock: 124, mag: 3, reload: 2.2, rate: 0.8, auto: false, dmg: 45, spread: 0, xhair: 0.05, kick: 0.04, flash: 0xffa040, col: 0xff8a2c, base: [0.26, -0.25, -0.44], muzzleZ: -0.24, kind: 'seeker' },
  { name: 'Launcher', exotic: true, unlock: 150, mag: 4, reload: 2.3, rate: 0.9, auto: false, dmg: 150, pellets: 1, spread: 0, kick: 0.05, snd: [900, 420, .26, 95, .45, .9], col: 0xffc21e, base: [0.28, -0.2, -0.45], muzzleZ: -0.62, rocket: true, radius: 5, slow: 0.85 },
  { name: 'Singularity', exotic: true, unlock: 170, mag: 2, reload: 2.6, rate: 1.2, auto: false, dmg: 110, spread: 0, kick: 0.05, flash: 0xb070ff, col: 0xb36bff, base: [0.24, -0.22, -0.44], muzzleZ: -0.38, kind: 'well' },
  // ---- everyone carries this one, in every mode. Same damage wherever it lands, no ammo, the quickest on your feet
  { name: 'Knife', slot: 'k', melee: 2.5, unlock: 1e9, mag: 1, reload: .01, rate: .55, auto: true, dmg: 50, head: 1, pellets: 1, spread: .012, kick: 0, move: 1.15, pve: 1.8, note: 'Two stabs', col: 0xdfe9ee, base: [.21, -.1, -.52], muzzleZ: -.3 }
];
const KNIFE = GUNS.length - 1;
const EXOTICS_ON = false;
// the wave modes hand these out in order; deathmatch lets you choose instead
const LADDER = GUNS.map((g, i) => i).filter(i => !GUNS[i].melee && (EXOTICS_ON || !GUNS[i].exotic)).sort((a, b) => GUNS[a].unlock - GUNS[b].unlock);

const MAT = {
  dark: new THREE.MeshStandardMaterial({ color: 0x252d34, roughness: .6, metalness: .6, envMapIntensity: .6 }),
  mid: new THREE.MeshStandardMaterial({ color: 0x66737d, roughness: .45, metalness: .8, envMapIntensity: .7 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x0e1114, roughness: .7, metalness: .1 }),
  accent: null,
  wood: new THREE.MeshStandardMaterial({ color: 0xa8432a, roughness: .35, metalness: .2 }),
  olive: new THREE.MeshStandardMaterial({ color: 0x5d7078, roughness: .35, metalness: .6 })
};
function box(g, w, h, d, x, y, z, m) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; }
function cyl(g, r, len, x, y, z, m, seg = 8) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), m); c.rotation.x = Math.PI / 2; c.position.set(x, y, z); g.add(c); return c; }
// The ten real-world style weapons are each one merged mesh; two or three moving parts stay separate.
const steelMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .55, envMapIntensity: .75 });
const _X = new THREE.BoxGeometry(1, 1, 1), GK = 0x23272c, GS = 0x59626b, GL = 0x9aa4ac, GW = 0x9c5429, GD = 0x6e3818;
const B = (w, h, d, x, y, z, c, rx = 0) => [_X, [x, y, z], [rx, 0, 0], [w, h, d], c, 0];                                                     // block
const T = (r, len, x, y, z, c, r2 = r, n = 10) => [new THREE.CylinderGeometry(r2, r, len, n), [x, y, z], [-Math.PI / 2, 0, 0], 1, c, 0];      // tube along the barrel
const limb = (a, b, r1, r2, c) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return [new THREE.CylinderGeometry(r2, r1, L, 8), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e.x, e.y, e.z], 1, c, 0]; };
const solidGun = (g, parts, x = 0) => { const m = new THREE.Mesh(forge(parts), steelMat); m.position.x = x; g.add(m); return m; };
const curvedMag = (z, c, n = 5) => Array.from({ length: n }, (_, k) => B(.04, .062, .078, 0, -.072 - k * .05, z - .006 * k * k * 1.15, c, -(.06 + k * .13)));
const uzi = [B(.056, .085, .26, 0, 0, 0, GK), B(.05, .02, .24, 0, .05, 0, GS), T(.013, .1, 0, .008, -.17, GS), T(.022, .03, 0, .008, -.135, GK), B(.042, .12, .052, 0, -.095, .02, GK, .08), B(.03, .17, .04, 0, -.17, .025, GS, .08), B(.01, .03, .012, 0, .072, -.11, GK), B(.03, .028, .014, 0, .072, .1, GK), B(.02, .02, .05, 0, .068, .0, GL), B(.012, .03, .07, 0, -.06, -.03, GK)];
const CLASSIC = {
  'AK-47': g => solidGun(g, [B(.058, .08, .34, 0, 0, .02, GK), B(.05, .032, .3, 0, .05, .03, GS), B(.054, .056, .2, 0, -.004, -.25, GW), B(.04, .034, .19, 0, .046, -.25, GD), T(.013, .22, 0, .046, -.42, GS), T(.013, .52, 0, .006, -.46, GK), B(.03, .06, .03, 0, .026, -.5, GK), B(.01, .05, .014, 0, .06, -.66, GK), T(.019, .06, 0, .006, -.74, GS), B(.028, .022, .04, 0, .075, -.12, GK), ...curvedMag(-.08, GD), B(.042, .12, .05, 0, -.1, .13, GW, .32), B(.012, .03, .07, 0, -.056, .06, GK), B(.046, .07, .12, 0, -.018, .24, GW, .1), B(.046, .1, .2, 0, -.05, .38, GW, .12), B(.05, .11, .015, 0, -.06, .485, GK, .12), B(.02, .012, .05, .036, .03, 0, GL)]),
  'Twin SMGs': g => { solidGun(g, uzi, -.2); solidGun(g, uzi, .2); },
  'Auto Shotgun': g => solidGun(g, [B(.07, .09, .32, 0, 0, .02, GK), T(.024, .46, 0, .022, -.38, GK), T(.034, .22, 0, .022, -.27, GS, .034, 8), ...[0, 1, 2, 3].map(k => B(.07, .008, .014, 0, .022, -.19 - k * .05, GK)), T(.03, .05, 0, .022, -.61, GS), B(.06, .05, .18, 0, -.034, -.25, 0x3a4038), [new THREE.CylinderGeometry(.088, .088, .066, 16), [0, -.125, -.07], [0, 0, Math.PI / 2], 1, GK, 0], [new THREE.CylinderGeometry(.03, .03, .072, 10), [0, -.125, -.07], [0, 0, Math.PI / 2], 1, 0xd9502c, 0], B(.045, .12, .052, 0, -.1, .13, GK, .3), B(.05, .07, .26, 0, -.012, .3, 0x3a4038), B(.055, .12, .02, 0, -.03, .435, GK), B(.02, .03, .2, 0, .065, .02, GS), B(.012, .024, .012, 0, .07, -.56, 0xd9502c)]),
  'Sniper': g => solidGun(g, [B(.06, .08, .5, 0, -.012, .02, 0x5f6b4a), B(.052, .05, .26, 0, -.02, -.34, 0x5f6b4a), T(.026, .3, 0, .03, .02, GK), T(.015, .62, 0, .026, -.56, GK), T(.026, .1, 0, .026, -.91, GS), T(.03, .2, 0, .108, .0, GK, .03, 12), T(.042, .08, 0, .108, -.13, GK, .034, 12), T(.03, .06, 0, .108, .13, GK, .038, 12), T(.034, .004, 0, .108, -.171, 0x3b7fa8, .034, 12), B(.02, .04, .03, 0, .072, -.06, GS), B(.02, .04, .03, 0, .072, .07, GS), T(.008, .06, .045, .03, .1, GL), [new THREE.SphereGeometry(.016, 8, 6), [.075, .02, .12], [0, 0, 0], 1, GL, 0], B(.04, .08, .08, 0, -.085, -.06, GK), B(.045, .12, .052, 0, -.105, .16, 0x5f6b4a, .3), B(.05, .1, .26, 0, -.05, .36, 0x5f6b4a), B(.044, .03, .16, 0, .015, .35, GK), B(.054, .13, .022, 0, -.05, .5, GK), B(.01, .1, .012, -.03, -.1, -.42, GS, .5), B(.01, .1, .012, .03, -.1, -.42, GS, .5)]),
  'Minigun': g => {
    solidGun(g, [B(.16, .16, .28, 0, 0, .12, GK), B(.17, .05, .22, 0, -.02, .12, 0x59603f), T(.085, .09, 0, 0, -.05, GS, .075, 12), B(.03, .1, .03, 0, .12, .02, GS), B(.03, .1, .03, 0, .12, .2, GS), B(.034, .03, .24, 0, .175, .11, GK), B(.1, .16, .2, -.16, -.05, .1, 0x59603f), ...[0, 1, 2, 3, 4].map(k => B(.03, .026, .07, -.1 + k * .012, .055 + Math.sin(k * .8) * .02, .05, 0xc9973a)), B(.05, .13, .05, 0, -.13, .2, GK, .2)]);
    const sp = new THREE.Group(); sp.position.set(0, 0, -.2); sp.add(new THREE.Mesh(forge([...Array.from({ length: 6 }, (_, i) => T(.017, .52, Math.cos(i * 1.047) * .052, Math.sin(i * 1.047) * .052, -.08, GS, .017, 7)), T(.078, .03, 0, 0, -.3, GK, .078, 12), T(.076, .025, 0, 0, -.06, GK, .076, 12), T(.02, .4, 0, 0, -.05, GK)]), steelMat)); g.add(sp); g.userData.spinner = sp; },
  'Heavy Rifle': g => solidGun(g, [B(.06, .09, .36, 0, 0, .02, 0x3d4650), B(.054, .06, .34, 0, .006, -.32, 0xb59a6c), ...[0, 1, 2, 3].map(k => B(.058, .014, .04, 0, .008, -.21 - k * .072, GK)), T(.015, .3, 0, .012, -.62, GK), T(.024, .09, 0, .012, -.8, GS, .02), B(.03, .014, .56, 0, .052, -.13, GK), B(.046, .012, .08, 0, .066, .02, GK), B(.008, .06, .06, -.026, .1, .02, GK), B(.008, .06, .06, .026, .1, .02, GK), B(.058, .008, .07, 0, .132, .02, GK), B(.042, .11, .07, 0, -.095, -.06, GK, -.08), B(.045, .12, .052, 0, -.1, .14, GK, .3), B(.046, .06, .1, 0, -.01, .24, GK), B(.05, .11, .18, 0, -.03, .36, 0xb59a6c), B(.054, .13, .02, 0, -.035, .46, GK), B(.007, .034, .012, 0, .075, -.44, GK)]),
  'Burst Rifle': g => solidGun(g, [B(.062, .1, .5, 0, 0, .12, 0xd6dade), B(.05, .06, .24, 0, -.004, -.22, GK), T(.015, .34, 0, .01, -.48, GK), T(.022, .07, 0, .01, -.66, GS), B(.026, .02, .4, 0, .1, .02, GK), B(.026, .05, .024, 0, .07, -.16, GK), B(.026, .05, .024, 0, .07, .2, GK), B(.007, .05, .012, 0, .137, -.15, GK), B(.064, .03, .3, 0, -.03, .12, 0x3f7fae), B(.04, .15, .072, 0, -.115, .2, GK, -.1), B(.045, .11, .05, 0, -.1, .0, GK, .22), B(.012, .03, .07, 0, -.056, -.06, GK), B(.064, .12, .024, 0, -.01, .38, GK), B(.02, .014, .04, .036, .03, .1, GL)]),
  'Pistol': g => solidGun(g, [B(.044, .05, .25, 0, .02, -.02, GS), B(.04, .03, .22, 0, -.016, -.02, GK), T(.011, .03, 0, .02, -.155, GK), B(.04, .125, .058, 0, -.085, .065, GK, .2), ...[0, 1, 2, 3].map(k => B(.047, .036, .006, 0, .022, .06 + k * .012, GK)), B(.008, .016, .01, 0, .052, -.13, GL), B(.03, .016, .012, 0, .052, .09, GK), B(.01, .02, .05, 0, -.045, .0, GK), B(.02, .012, .05, .014, .026, -.03, GK)]),
  'Deagle': g => solidGun(g, [B(.05, .05, .33, 0, .028, -.05, GL), B(.036, .022, .32, 0, .06, -.05, GL), B(.048, .036, .24, 0, -.014, -.02, GS), T(.015, .03, 0, .03, -.222, GK), B(.045, .14, .066, 0, -.095, .075, 0x4a2a18, .2), B(.049, .06, .04, 0, -.09, .075, 0xb8913e, .2), ...[0, 1, 2, 3, 4].map(k => B(.053, .04, .006, 0, .028, .05 + k * .012, GS)), B(.01, .018, .014, 0, .078, -.19, GK), B(.034, .018, .014, 0, .078, .1, GK), B(.012, .022, .055, 0, -.045, .0, GS), B(.016, .026, .02, 0, .05, .125, GS)]),
  'Knife': g => solidGun(g, [B(.036, .046, .15, 0, -.1, .05, 0x2b2119), ...[-1, 0, 1].map(i => B(.04, .05, .012, 0, -.1, .05 + i * .036, 0x4a3524)), B(.04, .054, .02, 0, -.1, .13, GS), B(.044, .1, .02, 0, -.095, -.034, GS), B(.012, .054, .23, 0, -.088, -.155, 0xc4d0d8), B(.006, .022, .23, 0, -.121, -.153, 0xf0f6f9), B(.01, .042, .07, 0, -.092, -.292, 0xc4d0d8, -.12), B(.006, .02, .075, 0, -.113, -.29, 0xf0f6f9, .28), B(.014, .01, .15, 0, -.074, -.14, GS)]),
  'Machine Pistol': g => solidGun(g, [B(.048, .062, .24, 0, .012, 0, GK), B(.044, .018, .22, 0, .05, 0, GS), T(.012, .07, 0, .012, -.15, GS), B(.038, .115, .052, 0, -.08, .05, GK, .14), B(.028, .13, .038, 0, -.17, .038, GS, .14), B(.028, .08, .028, 0, -.06, -.085, GK, -.12), B(.01, .02, .01, 0, .068, -.1, GL), B(.026, .02, .01, 0, .068, .09, GK), B(.012, .012, .2, -.03, .03, .12, GL), B(.05, .012, .012, -.01, .03, .22, GL)])
};
// gloves and sleeves: right hand on the grip, and a left hand that holds long guns or wraps a pistol
const HANDS = { 'Knife': [.0, null], 'AK-47': [.13, [0, -.05, -.26]], 'Auto Shotgun': [.13, [0, -.075, -.26]], 'Sniper': [.16, [0, -.06, -.3]], 'Minigun': [.2, [-.03, .16, .1]], 'Heavy Rifle': [.14, [0, -.045, -.32]], 'Burst Rifle': [0, [0, -.055, -.22]], 'Pistol': [.065, null], 'Deagle': [.075, null], 'Machine Pistol': [.05, [0, -.07, -.085]] };
const rightHand = (gz, D = 0x2a333b, L = 0x55646f, s = 1) => { const F = [[_X, [.004 * s, -.11, gz + .045], [.1, 0, 0], [.075, .1, .05], D, 0]]; for (let k = 0; k < 3; k++) F.push([_X, [-.036 * s, -.085 - k * .03, gz], [.1, 0, 0], [.03, .026, .085], L, 0], [_X, [.034 * s, -.085 - k * .03, gz - .005], [.1, 0, 0], [.026, .026, .08], D, 0]); F.push(limb([.02 * s, -.15, gz + .09], [.12 * s, -.36, gz + .5], .046, .064, D), limb([.02 * s, -.155, gz + .1], [.045 * s, -.2, gz + .19], .058, .06, L)); return F; };
const leftHand = p => { const [x, y, z] = p, D = 0x2a333b, L = 0x55646f, F = [[_X, [x - .012, y - .028, z], [0, 0, .1], [.085, .034, .1], D, 0], [_X, [x - .05, y + .012, z], [0, 0, .15], [.024, .06, .09], D, 0]]; for (let k = 0; k < 4; k++) F.push([_X, [x + .038, y + .006, z - .036 + k * .024], [0, 0, -.12], [.022, .05, .02], L, 0]); F.push(limb([x - .05, y - .05, z + .03], [x - .3, y - .3, z + .42], .042, .06, D), limb([x - .05, y - .05, z + .03], [x - .11, y - .11, z + .13], .055, .058, L)); return F; };
function dressClassic(g, name) {
  const F = name === 'Knife' ? (() => { const D = 0x2a333b, L = 0x55646f, o = [[_X, [.03, -.1, .05], [0, 0, 0], [.034, .085, .11], D, 0], [_X, [-.002, -.138, .05], [0, 0, 0], [.075, .03, .108], D, 0], limb([.025, -.115, .1], [.1, -.42, .5], .036, .052, D), limb([.025, -.113, .1], [.043, -.19, .185], .045, .048, L), limb([-.02, -.066, .075], [-.012, -.062, .0], .017, .014, D)]; for (let k = 0; k < 4; k++) o.push([_X, [-.03, -.105, .012 + k * .026], [0, 0, 0], [.03, .062, .022], L, 0]); return o; })() : name === 'Twin SMGs' ? [...rightHand(.02).map(q => [q[0], [q[1][0] + .2, q[1][1], q[1][2]], q[2], q[3], q[4], 0]), ...rightHand(.02, 0x2a333b, 0x55646f, -1).map(q => [q[0], [q[1][0] - .2, q[1][1], q[1][2]], q[2], q[3], q[4], 0])] : (h => [...rightHand(h[0]), ...(h[1] ? leftHand(h[1]) : [])])(HANDS[name]);
  g.add(new THREE.Mesh(forge(F), gloveMat));
}
MAT.ice = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x3aa0ff, emissiveIntensity: .35, roughness: .15 });
MAT.copper = new THREE.MeshStandardMaterial({ color: 0xe08040, roughness: .25, metalness: .95 });
MAT.glow = new THREE.MeshBasicMaterial({ color: hot(0x9fe8ff, 3), fog: false });
MAT.purple = new THREE.MeshStandardMaterial({ color: 0x3a2458, emissive: 0x9a40ff, emissiveIntensity: 2.6 });
MAT.steel = new THREE.MeshStandardMaterial({ color: 0xd0dae0, roughness: .15, metalness: 1 });
const BUILD_BY = {
  ...CLASSIC,
  // parked with the rest of the futuristic arsenal
  'Launcher': g => { cyl(g, .08, .9, 0, .02, -.1, MAT.olive, 10); cyl(g, .092, .07, 0, .02, -.56, MAT.dark, 10); cyl(g, .09, .05, 0, .02, .33, MAT.dark, 10); box(g, .05, .13, .07, 0, -.12, .02, MAT.dark); box(g, .1, .025, .12, 0, .02, -.2, MAT.accent); box(g, .03, .06, .1, 0, .12, -.05, MAT.mid); },
  'Cryo Sprayer': g => { box(g, .1, .11, .38, 0, 0, 0, MAT.dark); cyl(g, .038, .22, 0, .085, .04, MAT.ice); cyl(g, .03, .22, 0, .01, -.28, MAT.mid); cyl(g, .045, .04, 0, .01, -.41, MAT.ice); box(g, .06, .13, .07, 0, -.11, .1, MAT.dark); },
  'Saw Launcher': g => { box(g, .16, .1, .4, 0, 0, 0, MAT.olive); const bl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .015, 12), MAT.steel); bl.position.set(0, .07, -.1); g.add(bl); g.userData.blade = bl; box(g, .06, .13, .07, 0, -.11, .1, MAT.dark); box(g, .1, .04, .06, 0, 0, -.22, MAT.accent); },
  'Arc Coil': g => { box(g, .1, .12, .34, 0, 0, .05, MAT.dark); cyl(g, .025, .4, 0, .02, -.3, MAT.steel); for (let k = 0; k < 4; k++) cyl(g, .06, .03, 0, .02, -.18 - k * .07, MAT.copper, 10); box(g, .015, .015, .12, .04, .02, -.53, MAT.glow); box(g, .015, .015, .12, -.04, .02, -.53, MAT.glow); box(g, .06, .13, .07, 0, -.12, .12, MAT.dark); },
  'Seeker Swarm': g => { box(g, .2, .16, .36, 0, 0, 0, MAT.dark); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) cyl(g, .025, .06, (c - 1) * .06, (r - .5) * .06, -.2, MAT.accent, 8); box(g, .05, .13, .07, 0, -.14, .08, MAT.dark); box(g, .03, .04, .1, .07, .1, 0, MAT.mid); },
  'Singularity': g => { box(g, .12, .12, .42, 0, 0, .04, MAT.dark); const orb = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), MAT.purple); orb.position.set(0, .02, -.24); g.add(orb); g.userData.orb = orb; for (const a of [0, 1.57, 3.14, 4.71]) box(g, .012, .012, .2, Math.cos(a) * .085, .02 + Math.sin(a) * .085, -.24, MAT.steel); box(g, .06, .13, .07, 0, -.11, .12, MAT.dark); }
};
// futuristic weapons get neon trim and a little ammo screen; the classic ones are plain steel and wood
const GUNGLOW = GUNS.map(g => g.col);
const ammoCv = document.createElement('canvas'); ammoCv.width = 128; ammoCv.height = 64;
const ammoTx = new THREE.CanvasTexture(ammoCv);
function drawAmmo(n, mag, hex) {
  const g = ammoCv.getContext('2d'), col = '#' + hex.toString(16).padStart(6, '0'); g.fillStyle = '#030607'; g.fillRect(0, 0, 128, 64); g.fillStyle = col;
  g.font = "800 46px Anybody, 'Arial Narrow', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 64, 29); g.fillRect(8, 54, 112 * n / mag, 5); ammoTx.needsUpdate = true;
}
const gloveMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .35 });
const gunModels = GUNS.map((gd, i) => {
  const g = new THREE.Group();
  MAT.accent = new THREE.MeshBasicMaterial({ color: hot(GUNGLOW[i], 1.8), fog: false });
  const bright = MAT.accent; MAT.accent = new THREE.MeshStandardMaterial({ color: hot(GUNGLOW[i], .42), roughness: .4, metalness: .5, emissive: GUNGLOW[i], emissiveIntensity: .07 });
  BUILD_BY[gd.name](g); MAT.accent = bright;
  if (!gd.exotic) { dressClassic(g, gd.name); g.visible = false; camera.add(g); NOMIRROR.push(g); return g; }
  const b0 = g.children.find(o => o.isMesh && o.geometry.type === 'BoxGeometry') || g.children[0], P = b0.geometry.parameters, bp = b0.position;
  const w = P.width || .1, h = P.height || .1, d = P.depth || .3;
  for (const s of [-1, 1]) { box(g, .004, .012, d * .72, bp.x + s * (w / 2 + .002), bp.y + h * .16, bp.z, MAT.accent); for (let k = 0; k < 4; k++) box(g, .005, h * .26, .012, bp.x + s * (w / 2 + .001), bp.y - h * .2, bp.z - d * .28 + k * .03, MAT.rubber); }
  for (let k = 0; k < Math.floor(d / .034); k++) box(g, w * .42, .009, .015, bp.x, bp.y + h / 2 + .003, bp.z - d / 2 + .018 + k * .034, MAT.rubber);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.062, .031), new THREE.MeshBasicMaterial({ map: ammoTx, color: hot(0xffffff, 1.5), fog: false })); scr.position.set(bp.x, bp.y + h / 2 + .03, bp.z + d / 2 - .02); scr.rotation.x = -.35; g.add(scr);
  box(g, .07, .038, .008, bp.x, bp.y + h / 2 + .03, bp.z + d / 2 - .0275, MAT.rubber).rotation.x = -.35;
  const D = 0x2a333b, L = 0x55646f, gz = gd.name === 'Launcher' ? .02 : .1, X = new THREE.BoxGeometry(1, 1, 1), F = [];
  F.push([X, [.004, -.11, gz + .045], [.1, 0, 0], [.075, .1, .05], D, 0]);
  for (let k = 0; k < 3; k++) { F.push([X, [-.036, -.085 - k * .03, gz], [.1, 0, 0], [.03, .026, .085], L, 0], [X, [.034, -.085 - k * .03, gz - .005], [.1, 0, 0], [.026, .026, .08], D, 0]); }
  F.push([new THREE.CylinderGeometry(.043, .062, .5, 8), [.05, -.26, gz + .27], [1.13, 0, .2], 1, D, 0], [new THREE.CylinderGeometry(.056, .06, .1, 8), [.03, -.185, gz + .13], [1.13, 0, .2], 1, L, 0], [X, [.05, -.2, gz + .29], [-.44, 0, 0], [.055, .02, .24], L, 0]);
  g.add(new THREE.Mesh(forge(F), gloveMat)); const st = box(g, .012, .006, .2, .05, -.187, gz + .295, MAT.accent); st.rotation.x = -.44;
  g.visible = false; camera.add(g); NOMIRROR.push(g); return g;
});
const KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];   // slots, not weapons: see state.arms
const KEYLBL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
const muzzle = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ map: starTex, color: 0xffd27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
muzzle.visible = false;

