// ================= Villa Allegria =================
// A white villa in the hills at sunset. Three ways across: the drive with its statue, the raised courtyard, the pool. A guest
// house with a balcony at one end, a garage at the other, a two-storey house in the middle, a sunken basketball court in a corner.
const VC = 1.2, VU = 4.3, VR = 7.2, VG = 3.2, VH = 6.2, VB = -1.6;   // courtyard, upper floor, roof; guest house upstairs and roof; court
const deco = [], lamps = [], rooms = [];
map({
  name: 'Villa Allegria', about: 'Villa at sunset, pool and court', order: 5,
  spawn: { x: 17, z: 21 }, yaw: -1.6, view: { x0: 13, z0: 13, size: 34 }, near: 17,
  fog: { color: 0xd9a79c, far: 450 }, hemi: [0xd8cbe2, 0xa8866f, .72], sun: [0xffbf92, .86], dir: [-.58, .42, .7], rays: false, bloom: .13,
  sky: SKY, rooms, roomColour: 0xffc98c,
  ambience: [['lowpass', 260, .6, .05, .09], ['bandpass', 4300, 9, .02, 3.1], ['bandpass', 1200, .5, .01, .11]],
  menu: [44, 8.6, 91.5, -.1, -.8, .42], photo: [43, 9, 90, -.24, -.72],
  build, light: () => poolLight(lamps, '255,200,130', .42), dress
});
function build() {
  blankMap(); const { d3, S, wall, fence } = mapKit(deco);
  const Wh = 0xa89e8f, Cr = 0x9c8f79, Tc = 0xc0644a, Wd = 0x9a6a42, Dk = 0x2a2f36, Te = 0x2f8f94, Co = 0xe8604a, Go = 0xe0a83a, Gn = 0x5d7f45, St = 0xb9ab95;
  const lay = (x0, z0, x1, z1, m, t, y = 0, zn = ZN.lot) => rect(x0, z0, x1, z1, i => { LO[i] = y; MLO[i] = GMAT[i] = m; T0[i] = t; ZONE[i] = zn; });
  const hedge = (x, z, h = 1.1) => rect(x, z, x, z, i => { LO[i] = h; MLO[i] = M.hedge; T0[i] = 0xffffff; });
  // ---- the grounds, behind a tall hedge; on the valley side only a low wall
  rect(13, 18, 46, 41, (i, x, z) => { if (x > 13 && x < 46 && z > 18 && z < 41) return; const low = z === 41 && x > 21 && x < 46; LO[i] = low ? 1 : 3; MLO[i] = low ? M.pave : M.hedge; T0[i] = low ? Wh : 0xc8d6b0; CAP[i] = .1; ZONE[i] = ZN.lot; });
  lay(14, 19, 45, 24, M.pave, 0xa3957e); lay(14, 19, 45, 19, M.lawn, 0xb8cf90); lay(35, 25, 37, 33, M.lawn, 0xb8cf90); lay(38, 25, 45, 26, M.pave, 0xa3957e); lay(20, 25, 22, 33, M.pave, 0xa3957e); lay(14, 32, 19, 33, M.pave, 0xa3957e);
  lay(22, 34, 45, 40, M.pave, 0x998e7b); lay(45, 34, 45, 40, M.lawn, 0xb8cf90); lay(38, 40, 44, 40, M.lawn, 0xb8cf90); lay(37, 28, 37, 30, M.pave, 0xa3957e); lay(35, 27, 36, 28, M.pave, 0xa3957e);
  // ---- the statue in the middle of the drive
  lay(29, 21, 30, 22, M.pave, Wh, 1); S(58.6, 1, 43.3, 61.4, 2.9, 44.7); for (const [x, z] of [[28, 20], [31, 23]]) hedge(x, z);
  // ---- guest house: two floors, a balcony over the drive, stairs inside and out
  rect(14, 25, 19, 31, i => { LO[i] = 0; MLO[i] = GMAT[i] = M.floor; T0[i] = 0xc4ae90; ZONE[i] = ZN.flat; S1B[i] = VG - .25; S1T[i] = VG; M1[i] = M.deck; T1[i] = 0xcdb494; S2B[i] = VH - .25; S2T[i] = VH; M2[i] = M.panel; T2[i] = Wh; });
  ramp(19, 27, 19, 30, 3, 0, VG, M.deck); rect(19, 27, 19, 30, i => { S1B[i] = S1T[i] = NaN; T0[i] = 0xe0c4a0; });
  wall('x', 50, 28, 40, 0, VG, [[32, 34, 'd'], [35.6, 38.4, 'w']], Wh, Wd); wall('x', 50, 28, 40, VG, VH - VG, [[28.8, 31, 'w'], [32, 34, 'd'], [35.4, 38.8, 'w']], Wh, Wd); wall('z', 40, 50, 64, 0, VG, [[50.1, 52, 'd']], Wh, Wd); wall('x', 64, 28, 40, 0, VG, [[30, 32, 'd'], [33, 37, 'w']], Wh, Wd); wall('z', 28, 50, 64, 0, VH, [], Wh);
  wall('z', 40, 50, 64, VG, VH - VG, [[51, 53.6, 'w'], [56, 61, 'w']], Wh, Wd); wall('x', 64, 28, 40, VG, VH - VG, [[30, 32, 'd'], [34.4, 38, 'w']], Wh, Wd);
  rect(15, 24, 17, 24, i => { S1B[i] = VG - .25; S1T[i] = VG; M1[i] = M.panel; T1[i] = Wh; }); fence(30.06, 48.06, 35.94, 48.06, VG); fence(30.06, 48.06, 30.06, 50, VG); fence(35.94, 48.06, 35.94, 50, VG);
  fence(38, 54, 38, 62, VG, Wd, Wd); fence(38, 54, 40, 54, VG, Wd, Wd);
  rect(14, 32, 15, 32, i => { S1B[i] = VG - .25; S1T[i] = VG; M1[i] = M.panel; T1[i] = Wh; }); ramp(16, 32, 19, 32, 2, 0, VG, M.pave); rect(16, 32, 19, 32, i => { T0[i] = Wh; }); fence(28.1, 65.94, 32, 65.94, VG);
  S(29.2, 0, 56.6, 30.2, .85, 60, Te); d3(28.3, 0, 56.6, 30.2, .42, 60, Te); d3(28.3, .42, 56.7, 29.3, .5, 59.9, 0x3fa3a8); S(33.4, 0, 56.4, 36.6, .8, 57.6); d3(33.3, .72, 56.3, 36.7, .8, 57.7, Wd); for (const x of [33.5, 36.3]) d3(x, 0, 56.5, x + .2, .72, 57.5, Dk); S(28.15, 0, 52.2, 28.9, 1.9, 55.8, Wd);
  d3(30.6, .004, 55.6, 32.8, .014, 61, Co); S(28.3, VG, 53.8, 30.4, VG + .55, 57.4); d3(28.2, VG, 53.7, 30.5, VG + .32, 57.5, Wd); d3(28.3, VG + .32, 53.8, 30.4, VG + .55, 57.4, 0xc9c2b5); d3(28.3, VG + .55, 53.9, 29, VG + .72, 57.3, Co); S(32.2, VG, 59.4, 35.4, VG + .8, 60.4, Wd); S(35, VG, 50.3, 37.4, VG + 1, 50.8, Wd);
  // ---- the courtyard, one step up
  lay(23, 25, 34, 33, M.pave, 0x9c917f, VC); const up = (x0, z0, x1, z1, d) => { ramp(x0, z0, x1, z1, d, 0, VC, M.pave); rect(x0, z0, x1, z1, i => { T0[i] = 0xa89a82; ZONE[i] = ZN.lot; }); };
  up(24, 24, 25, 24, 3); up(32, 24, 33, 24, 3); up(22, 27, 22, 28, 1); up(35, 27, 35, 28, 2); up(25, 34, 26, 34, 4); up(32, 34, 33, 34, 4);
  for (const [a, b] of [[46.1, 48], [52.1, 63.9], [68.1, 69.9]]) { S(a, VC, 50.05, b, VC + .75, 50.6, Wh); d3(a + .05, VC + .75, 50.08, b - .05, VC + 1.1, 50.57, Gn); }
  fence(46.06, 50.7, 46.06, 54, VC); fence(46.06, 58, 46.06, 67.9, VC); fence(69.94, 50.7, 69.94, 54, VC); fence(69.94, 58, 69.94, 67.9, VC); fence(62, 67.94, 64, 67.94, VC); fence(68, 67.94, 69.9, 67.94, VC); fence(46.1, 67.94, 48, 67.94, VC);
  S(56.4, VC, 53, 59.6, VC + .65, 55, St); d3(56.55, VC + .6, 53.15, 59.45, VC + .68, 54.85, 0x6a4a32); S(57.75, VC + .65, 53.75, 58.25, VC + 2.4, 54.25);   // an old olive tree in a stone bed
  S(49.4, VC, 53.6, 51.8, VC + 1.05, 54.2, Wh); S(65.2, VC, 53.8, 67.6, VC + 1.05, 54.4, Wh); d3(49.3, VC + 1.05, 53.5, 51.9, VC + 1.13, 54.3, Tc); d3(65.1, VC + 1.05, 53.7, 67.7, VC + 1.13, 54.5, Tc);
  // ---- the house: kitchen and living room below, a study and bedroom above
  rect(24, 29, 30, 33, i => { LO[i] = VC; MLO[i] = GMAT[i] = M.floor; T0[i] = 0xc6b69c; ZONE[i] = ZN.flat; S1B[i] = VU - .25; S1T[i] = VU; M1[i] = M.deck; T1[i] = 0xcdb494; S2B[i] = VR - .25; S2T[i] = VR; M2[i] = M.panel; T2[i] = Wh; });
  ramp(24, 30, 24, 32, 4, VC, VU, M.deck); rect(24, 30, 24, 33, i => { S1B[i] = S1T[i] = NaN; });
  const h1 = VU - VC, h2 = VR - VU;
  wall('x', 58, 48, 62, VC, h1, [[50.4, 53.4, 'w'], [54, 56, 'd'], [57.2, 61, 'w']], Wh, Dk); wall('x', 68, 48, 62, VC, h1, [[52, 54, 'd'], [55.2, 60.8, 'w', .8]], Wh, Dk); wall('z', 48, 58, 68, VC, h1, [[58.1, 60, 'd']], Wh, Dk); wall('z', 62, 58, 68, VC, h1, [], Wh, Dk);
  wall('x', 58, 48, 62, VU, h2, [[50.4, 54.6, 'w'], [56.4, 60.6, 'w']], Wh, Dk); wall('x', 68, 48, 62, VU, h2, [[50.4, 53, 'w'], [56, 58, 'd'], [59, 61, 'w']], Wh, Dk); wall('z', 48, 58, 68, VU, h2, [[62, 66, 'w']], Wh, Dk); wall('z', 62, 58, 68, VU, h2, [[58.1, 60, 'd'], [62, 66, 'w']], Wh, Dk);
  rect(31, 29, 31, 29, i => { LO[i] = VU; MLO[i] = M.pave; T0[i] = Wh; }); ramp(31, 30, 31, 32, 4, VC, VU, M.pave); fence(62, 58.06, 64, 58.06, VU); fence(63.94, 58.06, 63.94, 60, VU);
  rect(27, 34, 29, 34, i => { S1B[i] = VU - .25; S1T[i] = VU; M1[i] = M.panel; T1[i] = Wh; }); fence(54.06, 69.94, 59.94, 69.94, VU); fence(54.06, 68, 54.06, 69.94, VU); fence(59.94, 68, 59.94, 69.94, VU);
  fence(50, 60, 50, 67.9, VU, Wd, Wd);
  S(55.5, VC, 62.2, 59.5, VC + 1.02, 63.3, Dk); d3(55.4, VC + 1.02, 62.1, 59.6, VC + 1.1, 63.4, 0xc9c2b5); d3(56.1, VC + 1.1, 62.4, 56.9, VC + 1.14, 63.1, 0x16181c); S(60.9, VC, 60.6, 61.85, VC + 1.95, 66.8, 0xcfd6d6); d3(60.86, VC + .2, 61.7, 60.9, VC + 1.8, 61.74, Dk); d3(60.86, VC + .95, 63.4, 60.92, VC + 1.5, 65.2, 0x4cff9a, .15);
  S(56.2, VC, 65.4, 59.2, VC + .85, 66.2, Go); d3(56.2, VC, 64.6, 59.2, VC + .42, 66.2, Go);
  S(51.4, VU, 62.4, 52.4, VU + .8, 65.6, Wd); d3(51.5, VU + .8, 63.4, 51.7, VU + 1.3, 64.6, Dk); d3(51.7, VU + .86, 63.5, 51.72, VU + 1.24, 64.5, 0x5ff0ff, .5); S(57.2, VU, 63.2, 60.8, VU + .55, 65.6); d3(57.1, VU, 63.1, 61, VU + .32, 65.7, Dk); d3(57.2, VU + .32, 63.2, 60.8, VU + .55, 65.6, 0xc9c2b5); d3(60, VU + .55, 63.3, 60.7, VU + .72, 65.5, Te); d3(57.4, VU + .55, 63.25, 58.6, VU + .58, 65.55, Co);
  // terracotta edges on the flat roofs, a pergola over the side terrace
  const cap = (x0, z0, x1, z1, y) => { for (const [a, b, c, e] of [[x0 - .2, z0 - .2, x1 + .2, z0 + .25], [x0 - .2, z1 - .25, x1 + .2, z1 + .2], [x0 - .2, z0, x0 + .25, z1], [x1 - .25, z0, x1 + .2, z1]]) { S(a, y - .02, b, c, y + .32, e, Wh); d3(a - .06, y + .32, b - .06, c + .06, y + .42, e + .06, Tc); } };
  cap(28, 50, 40, 64, VH); cap(48, 58, 62, 68, VR);
  S(66, VC, 63.6, 68.4, VC + .8, 64.6); d3(65.9, VC + .72, 63.5, 68.5, VC + .8, 64.7, Wd); for (const x of [66, 68.2]) d3(x, VC, 63.7, x + .2, VC + .72, 64.5, Dk); for (const [x, z] of [[64.6, 60.6], [69.4, 60.6], [64.6, 67.4], [69.4, 67.4]]) S(x - .08, VC, z - .08, x + .08, VC + 2.6, z + .08, Wd); for (let k = 0; k < 9; k++) d3(64.3, VC + 2.6, 60.5 + k * .85, 69.7, VC + 2.75, 60.62 + k * .85, Wd);
  // ---- garage: three ways in, two cars that will never leave
  rect(38, 27, 45, 33, i => { LO[i] = 0; MLO[i] = GMAT[i] = M.apron; T0[i] = 0xb8b2a6; ZONE[i] = ZN.hall; S2B[i] = 4; S2T[i] = 4.3; M2[i] = M.panel; T2[i] = Wh; });
  wall('x', 54, 76, 92, 0, 4, [[80, 84, 'g']], Wh, Dk); wall('z', 76, 54, 68, 0, 4, [[55.4, 58.6, 'w'], [60, 62, 'd']], Wh, Dk); wall('x', 68, 76, 92, 0, 4, [[78.6, 83.4, 'w'], [86, 88, 'd']], Wh, Dk); wall('z', 92, 54, 68, 0, 4, [], Wh); cap(76, 54, 92, 68, 4.3);
  S(80, 0, 62.7, 84, 1.3, 64.5); S(87.1, 0, 57, 88.9, 1.3, 61); S(90.6, 0, 56, 91.8, 1, 60, Wd); d3(90.55, 1, 55.95, 91.85, 1.08, 60.05, Dk); S(89.8, 0, 66.4, 91.8, 1.5, 67.8, Co); d3(89.75, .7, 66.35, 91.85, .78, 67.85, Dk); d3(77, .004, 54.1, 91.8, .01, 54.4, Go); S(77, 0, 66.3, 78.2, .9, 67.5, Dk);
  for (let k = 0; k < 5; k++) d3(91.8, 1.5 + (k % 2) * .4, 56.3 + k * .75, 91.9, 1.75 + (k % 2) * .4, 56.8 + k * .75, [Co, Go, Te][k % 3]);
  // ---- drive: cars, planters, a gate at the far end
  S(38.05, 0, 42.1, 41.95, 1.3, 43.9); S(78.1, 0, 44.1, 82, 1.3, 45.9); for (const [x, z] of [[18, 20], [23, 22], [36, 20], [36, 23], [42, 21], [43, 24], [15, 23]]) hedge(x, z);
  for (const z of [40.4, 47.2]) S(91.2, 0, z, 91.95, 3, z + .75, Wh); for (let k = 0; k < 15; k++) d3(91.5, .1, 41.3 + k * .41, 91.56, 2.4 - Math.abs(k - 7) * .06, 41.36 + k * .41, Dk); d3(91.48, 1.2, 41.2, 91.58, 1.28, 47.2, Dk);
  for (const [x, z] of [[21, 31], [36, 31], [36, 26], [40, 25]]) hedge(x, z);
  // ---- pool, hot tub, bar, loungers
  lay(26, 37, 33, 39, M.floor, 0x7fd8dc, -.5); for (const [a, b, c, e] of [[51.7, 73.7, 68.3, 74], [51.7, 80, 68.3, 80.3], [51.7, 74, 52, 80], [68, 74, 68.3, 80]]) d3(a, .002, b, c, .035, e, Wh);
  for (const [a, b, c, e] of [[71, 74.2, 75.6, 74.7], [71, 78.4, 75.6, 78.9], [71, 74.7, 71.5, 76.4], [75.1, 76.4, 75.6, 78.4]]) { S(a, 0, b, c, .95, e, Cr); d3(a - .05, .95, b - .05, c + .05, 1.02, e + .05, Wd); }
  S(45.2, 0, 78.4, 50.4, 1.1, 79, Wd); d3(45.1, 1.1, 78.25, 50.5, 1.18, 79.15, Cr); for (const [x, z] of [[45.2, 77.4], [50.4, 77.4], [45.2, 81.6], [50.4, 81.6]]) S(x - .08, 0, z - .08, x + .08, 2.6, z + .08, Wd); S(44.8, 2.6, 77, 50.8, 2.75, 81.9, 0xc9a063); d3(44.7, 2.55, 76.9, 50.9, 2.66, 82, 0xb58a4c); for (let k = 0; k < 6; k++) d3(45.8 + k * .8, 1.18, 78.6, 45.96 + k * .8, 1.52, 78.76, [Co, Te, Go, Gn, 0xc9c2b5, 0x7a3f6a][k]);
  for (const x of [54.6, 58.6, 62.6]) { S(x - .45, 0, 70.9, x + .45, .42, 72.7); d3(x - .5, .22, 70.8, x + .5, .36, 72.8, 0xc9c2b5); d3(x - .5, .36, 70.8, x + .5, .62, 71.3, [Co, Te, Go][(x - 54) / 4 | 0]); } for (const x of [56.6, 64.6]) S(x - .05, 0, 71.75, x + .05, 2.5, 71.85, Wd);
  for (const [x, z] of [[22, 36], [35, 35]]) hedge(x, z);
  // ---- pool house
  rect(39, 36, 44, 39, i => { LO[i] = 0; MLO[i] = GMAT[i] = M.floor; T0[i] = 0xc0ae96; ZONE[i] = ZN.flat; S2B[i] = 3; S2T[i] = 3.25; M2[i] = M.panel; T2[i] = Wh; });
  wall('x', 72, 78, 90, 0, 3, [[79, 81, 'w'], [82, 84, 'd'], [85.6, 88.6, 'w']], Wh, Te); wall('z', 78, 72, 80, 0, 3, [[73, 75, 'w'], [76, 78, 'd']], Wh, Te); wall('x', 80, 78, 90, 0, 3, [[79.4, 83.4, 'w'], [86, 88, 'd']], Wh, Te); wall('z', 90, 72, 80, 0, 3, [[74, 78, 'w']], Wh, Te); cap(78, 72, 90, 80, 3.25);
  S(82.2, 0, 75.4, 84.8, .85, 76.6, Te); d3(82.1, .77, 75.3, 84.9, .85, 76.7, 0x2f7d4f); S(88.7, 0, 72.4, 89.8, 1.9, 73.6, Wd); S(79, 0, 78.7, 81, .9, 79.7, Wd);
  for (const [x, z] of [[37, 35], [41, 35], [45, 38]]) hedge(x, z);
  // ---- basketball court, sunk into the hill
  lay(14, 34, 21, 40, M.apron, 0xcf7458, VB); ramp(14, 34, 15, 35, 3, 0, VB, M.pave); ramp(20, 37, 21, 38, 2, 0, VB, M.pave); for (const [a, b, c, e] of [[14, 34, 15, 35], [20, 37, 21, 38]]) rect(a, b, c, e, i => { T0[i] = 0xa89a82; });
  fence(32.1, 67.94, 39, 67.94, 0); fence(44.06, 68, 44.06, 74, 0); fence(44.06, 78, 44.06, 81.9, 0); fence(32.06, 68, 32.06, 72, -.8, Dk, Dk);
  S(35.85, VB, 81.4, 36.15, 2.6, 81.7, Dk); d3(35.94, 1.7, 80.6, 36.06, 1.85, 81.4, Dk); S(34.9, 1.2, 80.5, 37.1, 2.6, 80.62, 0xf4f1ea); d3(35.6, 1.45, 80.48, 36.4, 2.05, 80.5, Co); d3(35.68, 1.52, 80.46, 36.32, 1.98, 80.49, 0xf4f1ea);
  S(40.6, VB, 69, 43.4, VB + 1.15, 70.4, Wd); S(29, VB, 76.4, 30.6, VB + 1.2, 78, Dk); S(37.2, VB, 73.2, 38.8, VB + 1.2, 74.8, Dk); d3(37.15, VB + .5, 73.15, 38.85, VB + .7, 74.85, Go); d3(28.95, VB + .5, 76.35, 30.65, VB + .7, 78.05, Co);
  // ---- lights
  lamps.push({ x: 33, z: 57, ys: [VG - .3, VH - .3], r: 6 }, { x: 55, z: 61, ys: [VU - .3, VR - .3], r: 6 }, { x: 58, z: 65.4, ys: [VU - .3], r: 4 }, { x: 81, z: 59, ys: [3.95], r: 6 }, { x: 87, z: 64, ys: [3.95], r: 6 }, { x: 84, z: 76, ys: [2.95], r: 6 }, { x: 47.8, z: 80, ys: [2.5], r: 3.5 });
  rooms.push({ x: 33.5, y: 2.4, z: 57, d: 13, i: .9 }, { x: 55.5, y: 3.6, z: 63, d: 13, i: .9 }, { x: 55.5, y: 6.5, z: 62, d: 13, i: .8 }, { x: 83.5, y: 3.3, z: 61, d: 15, i: .9 }, { x: 84, y: 2.5, z: 76, d: 13, i: .9 });
}

const WATER_FRAG = `uniform float uT; uniform vec3 uSun; varying vec3 vW;
  float hg(vec2 p){ return fbm(p*.9+vec2(uT*.16,uT*.11))*.6+vn(p*3.+vec2(-uT*.5,uT*.4))*.12; }
  void main(){ vec3 v=normalize(cameraPosition-vW); float e=.06,h=hg(vW.xz); vec3 n=normalize(vec3(h-hg(vW.xz+vec2(e,0.)),e*2.4,h-hg(vW.xz+vec2(0.,e))));
    float fr=.04+.96*pow(1.-max(dot(v,n),0.),5.); vec3 r=reflect(-v,n); r.y=abs(r.y); vec3 sky=mix(vec3(.72,.48,.44),vec3(.28,.28,.50),smoothstep(0.,.7,r.y));
    float ca=pow(1.-abs(sin(fbm(vW.xz*1.1+uT*.12)*9.+vn(vW.xz*2.+uT*.3)*2.)),6.); vec3 c=mix(vec3(.05,.50,.58),vec3(.16,.72,.74),h)+vec3(.35,.5,.45)*ca*.35;
    c=mix(c,sky,fr*.8)+vec3(1.,.75,.5)*pow(max(dot(r,uSun),0.),220.)*1.1; gl_FragColor=vec4(c,.78+fr*.2);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }`;
function dress(root) {
  decoMesh(root, deco, .62); const PI = Math.PI, z3 = [0, 0, 0], X = new THREE.BoxGeometry(1, 1, 1), Sp = new THREE.SphereGeometry(1, 16, 12), cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), co = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n), Wd = 0x8a5f3e, Gn = 0x6f8a55, Go = 0xe0a83a;
  let seed = 9; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const put = (g, x, y, z, r) => { const m = new THREE.Mesh(g, propMat); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; root.add(m); };
  put(vehicleGeo.car(0xe8604a), 40, 0, 43, PI / 2 + .02); put(vehicleGeo.car(0x35b3b8), 80, 0, 45, -PI / 2); put(vehicleGeo.car(0xffc629), 82, 0, 63.6, PI / 2); put(vehicleGeo.car(0x7a2f3a), 88, 0, 59, 0);
  // ---- the monument: a golden ham sandwich
  const gold = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .24, metalness: .75, envMapIntensity: 1.5 }), st = [[Sp, [0, 1.42, 0], z3, [1.55, .56, .82], 0xf2b63c, .06], [Sp, [0, .72, 0], z3, [1.5, .38, .8], 0xd99a2c, .04], [X, [0, 1.02, 0], z3, [2.6, .1, 1.34], 0xffe2a0, .05], [cy(.5, .8, .5, 16), [0, .24, 0], z3, 1, 0xb98a3a, 0]];
  for (let k = 0; k < 13; k++) { const u = (k - 6) * .215, w = Math.sqrt(Math.max(.1, 1 - (u / 1.6) ** 2)); for (const s of [-1, 1]) st.push([Sp, [u, .98 + (k % 2) * .07, s * .78 * w], [s * .5, 0, k % 2 ? .3 : -.3], [.2, .09, .2], 0xe07a72, .05]); } for (let k = -2; k <= 2; k++) st.push([X, [k * .5, 1.93 - Math.abs(k) * .07, 0], [0, .5, 0], [.07, .06, .7], 0xb07a24, 0]);
  const mon = new THREE.Mesh(forge(st), gold); mon.position.set(60, 1, 44); mon.castShadow = true; root.add(mon);
  putSign(root, plateTex('To the ham sandwich, with joy', '#e9e2d6', '#5a3a2a', 1024, 128, .5), 60, .55, 46.03, 3.4, .42, 0); putSign(root, plateTex('To the ham sandwich, with joy', '#e9e2d6', '#5a3a2a', 1024, 128, .5), 60, .55, 41.97, 3.4, .42, PI);
  // ---- plants, parasols, the hoop and its ball
  const parts = [], olive = (x, y, z, s, far) => { parts.push([cy(.16 * s, .3 * s, 1.7 * s, 7), [x, y + .8 * s, z], [.1, 0, .14], 1, 0x6f5a48, 0], [cy(.08 * s, .13 * s, 1.1 * s, 6), [x + .3 * s, y + 1.8 * s, z], [0, 0, -.6], 1, 0x6f5a48, 0]); for (let k = 0; k < 9; k++) { const a = k * 2.4, q = .3 + R() * .8; parts.push([new THREE.IcosahedronGeometry(1, far ? 0 : 1), [x + Math.sin(a) * q * s, y + (2.2 + R() * .7) * s, z + Math.cos(a) * q * s], [a, k, 0], [(.55 + R() * .25) * s, (.42 + R() * .2) * s, (.55 + R() * .25) * s], [0x7f9468, 0x6f8558, 0x93a57c][k % 3], 0]); } };
  olive(58, VC + .6, 54, 1.15); const cypress = (x, y, z, h) => parts.push([co(h * .13, h, 9), [x, y + h * .52, z], z3, 1, [0x3f5a3a, 0x486442, 0x38503a][R() * 3 | 0], 0], [cy(.09, .12, h * .1, 6), [x, y + h * .03, z], z3, 1, 0x5a4636, 0]);
  for (const x of [56.6, 64.6]) parts.push([co(1.7, .55, 10), [x, 2.7, 71.8], z3, 1, x < 60 ? 0xf0e3c8 : 0xe8604a, 0]);
  parts.push([new THREE.TorusGeometry(.26, .025, 6, 18), [36, 1.55, 80.2], [PI / 2, 0, 0], 1, 0xff6a2a, .3], [Sp, [33.2, VB + .14, 77.8], z3, .14, 0xe0702c, 0]); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; parts.push([cy(.008, .008, .42, 4), [36 + Math.cos(a) * .2, 1.34, 80.2 + Math.sin(a) * .2], [0, 0, Math.cos(a) * .25], 1, 0xf4f1ea, 0]); }
  parts.push([new THREE.TorusGeometry(.55, .17, 8, 18), [61.2, .02, 76.2], [PI / 2, 0, 0], 1, 0xff7aa8, 0], [new THREE.TorusGeometry(.5, .15, 8, 18), [56, .02, 78], [PI / 2, 0, 0], 1, 0xffc629, 0]);
  for (const [x, y, z] of [[47, VC + .75, 50.3], [69, VC + .75, 50.3], [54, VC + .75, 50.3], [58, VC + .75, 50.3], [62, VC + .75, 50.3]]) for (let k = 0; k < 7; k++) parts.push([Sp, [x + (R() - .5) * 1.6, y + .36 + R() * .1, z + (R() - .5) * .4], z3, .07, [0xe8486a, 0xffb0c8, 0xfff0f4][k % 3], .15]);
  for (const [x, z] of [[30, 39.2], [47, 39.2], [72, 39.2], [88, 39.2]]) olive(x, 0, z, .9);
  // ---- the hills: cypresses, vines, stone walls, a village of trulli, the sea at the end of the valley
  const inside = (x, z) => Math.max(26 - x, x - 94, 36 - z, z - 84), land = (x, z) => { const d = inside(x, z); if (d < 0) return -4.5; const k = Math.min(1, d / 16), s = Math.max(0, z - 86), n = noise2(x * .03 + 3, z * .03) - .5, up = Math.max(0, 34 - z); return -.35 * k + n * 9 * Math.min(1, d / 40) - Math.min(17, s * .3) * (1 - .12 * Math.sin(x * .06)) + Math.min(14, up * .16) + Math.max(0, Math.abs(x - 60) - 60) * .07; };
  landMesh(root, -110, -70, 230, 230, 5, land, (x, y, z, sl) => { const n = noise2(x * .09, z * .09), f = noise2(Math.floor((x + z * .3) / 26) * 3.1, Math.floor((z - x * .2) / 22) * 2.7); return f > .62 ? (n > .5 ? 0xb99a5e : 0xc7a868) : f > .45 ? (n > .5 ? 0x7d8a4c : 0x8b9656) : f > .3 ? 0x9a6f4c : n > .5 ? 0x6f7f45 : 0x7c8b50; });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 260), new THREE.MeshBasicMaterial({ color: 0xc78a94 })); sea.rotation.x = -PI / 2; sea.position.set(60, -14.5, 330); root.add(sea);
  for (let i = 0; i < 95; i++) { const x = -70 + R() * 260, z = -40 + R() * 220, d = inside(x, z); if (d < 5) continue; if (R() < .6) cypress(x, land(x, z) - .3, z, 5 + R() * 5); else olive(x, land(x, z) - .2, z, 1.2 + R() * .7, 1); }
  for (let k = 0; k < 9; k++) cypress(27 + k * 8, land(27 + k * 8, 32) - .2, 32 - (k % 2), 7 + R() * 2.5); for (const z of [44, 53, 62, 71, 79]) for (const x of [23.4, 97]) cypress(x, -.4, z, 6 + R() * 2.4);
  const trullo = (x, z, s) => { const y = land(x, z) - .4; parts.push([cy(1.9 * s, 2 * s, 2.6 * s, 14), [x, y + 1.3 * s, z], z3, 1, 0xc4bcae, 0], [co(2.25 * s, 3 * s, 14), [x, y + 4 * s, z], z3, 1, 0x8f8a84, 0], [cy(.12 * s, .16 * s, .4 * s, 6), [x, y + 5.5 * s, z], z3, 1, 0xc4bcae, 0], [Sp, [x, y + 5.85 * s, z], z3, .2 * s, 0xc4bcae, 0], [X, [x, y + .95 * s, z - 1.85 * s], z3, [.9 * s, 1.8 * s, .4 * s], 0x5a4030, 0], [X, [x + .2 * s, y + 1.6 * s, z + 1.93 * s], z3, [.6 * s, .6 * s, .2 * s], 0xffd890, .9]); };
  for (const [x, z, s] of [[34, 118, 1.3], [39, 121, 1.1], [30, 123, 1.2], [36, 127, 1.4], [44, 126, 1], [78, 132, 1.4], [84, 135, 1.2], [75, 138, 1.3], [90, 131, 1], [106, 112, 1.3], [111, 116, 1.1], [104, 119, 1.2], [8, 100, 1.4], [3, 105, 1.2], [116, 50, 1.4], [4, 40, 1.3], [44, 14, 1.4], [51, 11, 1.2], [84, 12, 1.4]]) trullo(x, z, s);
  for (let k = 0; k < 9; k++) for (let i = 0; i < 16; i++) { const x = 48 + i * 1.9 + k * .4, z = 100 + k * 2.4; parts.push([X, [x, land(x, z) + .55, z], z3, [1.5, 1, .45], [0x5f7a3c, 0x6d8846][i % 2], 0]); }
  for (let i = 0; i < 60; i++) { const x = 0 + i * 2.1, z = 96 + Math.sin(i * .2) * 3; parts.push([X, [x, land(x, z) + .3, z], [0, Math.cos(i * .2) * -.3, 0], [2.2, 1.1, .7], [0xcabfa8, 0xbcae96, 0xd6ccb8][i % 3], 0]); }
  const near = q => inside(q[1][0], q[1][2]) < 5;   // the countryside beyond the hedge needs neither shadows nor fine shading
  for (const [L, mt, sh] of [[parts.filter(q => !q[5] && near(q)), matteMat, true], [parts.filter(q => !q[5] && !near(q)), farMat, false], [parts.filter(q => q[5]), propMat, false]]) { const out = new THREE.Mesh(forge(L), mt); out.castShadow = out.receiveShadow = sh; out.frustumCulled = false; root.add(out); }
  // ---- water, lines on the court, lamps, names
  const wm = new THREE.ShaderMaterial({ transparent: true, uniforms: { tN: U.tN, uT: U.uT, uSun: { value: new THREE.Vector3(-.58, .42, .7).normalize() } }, vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: GL_NOISE + WATER_FRAG });
  for (const [x0, z0, x1, z1, y] of [[52, 74, 68, 80, -.1], [71.5, 74.7, 75.1, 78.4, .55]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), wm); m.rotation.x = -PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); root.add(m); }
  const court = signTex(1024, 896, (g, w, h) => { g.clearRect(0, 0, w, h); const s = w / 16; g.strokeStyle = 'rgba(255,248,236,.9)'; g.lineWidth = 7; g.strokeRect(s * .5, s * .5, w - s, h - s); g.strokeRect(s * 5.6, h - s * 6.3, s * 4.8, s * 5.8); g.beginPath(); g.arc(w / 2, h - s * 6.3, s * 1.8, 0, 7); g.stroke(); g.beginPath(); g.arc(w / 2, h - s * 1.8, s * 6.4, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); g.fillStyle = 'rgba(255,214,120,.85)'; g.textAlign = 'center'; g.font = signF(120); g.fillText('Allegria', w / 2, s * 4.4); });
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), new THREE.MeshBasicMaterial({ map: court, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, color: hot(0xffffff, .75) })); cm.rotation.x = -PI / 2; cm.position.set(36, VB + .012, 75); root.add(cm);
  lampMesh(root, lamps, cy(.3, .3, .1, 14), 0xffd9a0, 1.2);
  const bulbs = []; const rope = (a, b, n, dip) => { for (let k = 0; k <= n; k++) { const u = k / n; bulbs.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * PI) * dip, a[2] + (b[2] - a[2]) * u]); } }; rope([40.2, 6, 52], [57.6, 4.6, 53.8], 16, .9); rope([58.6, 4.6, 54.2], [75.9, 4.2, 56], 16, .9); rope([47.8, 7.1, 68.2], [50.6, 2.8, 77.2], 10, .5); rope([62, 7.1, 68.2], [78, 3.4, 72.4], 14, .8);
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: hot(0xffd08a, 1.5) }), bulbs.length), mt = new THREE.Matrix4(); bulbs.forEach((v, i) => bm.setMatrixAt(i, mt.makeTranslation(...v))); bm.frustumCulled = false; root.add(bm);
  putSign(root, plateTex('Villa Allegria', '', '#5a3a2a', 1024, 180, .62), 55, 6.7, 57.86, 6.4, 1.1, PI, 1, true); putSign(root, plateTex('Villa Allegria', '', '#5a3a2a', 1024, 180, .62), 86.6, 3.3, 53.86, 4.6, .8, PI, 1, true); putSign(root, plateTex('Bar', '#c9553c', '#ffe9c8', 256, 96), 47.8, 2.68, 76.86, 1.5, .5, PI);
}
