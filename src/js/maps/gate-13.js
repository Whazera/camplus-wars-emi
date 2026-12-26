// ================= Gate 13 =================
// A small airport early in the morning: a check-in hall and a departure lounge side by side, a bookshop and a cafe between
// them, and an apron with a plane you can fight through. Terminal and plane floors are raised; everything indoors is thin-walled.
const AIR = { deco: [], inl: [], pl: [], wing: [] }, AF = 1.6, AC = 5.6, AR = 6, PF = 3;   // terminal floor, ceiling, roof; plane floor
function buildAirportMap() {
  LO.fill(0); RMP.fill(0); for (const a of [S1B, S1T, S2B, S2T]) a.fill(NaN); MLO.fill(M.apron); GMAT.fill(M.apron); ZONE.fill(ZN.out); T0.fill(0xd8dad6); T1.fill(0); T2.fill(0); CAP.fill(0);
  const { deco, inl, pl } = AIR, Wh = 0xd9dfe0, Gr = 0x7f8b90, Dk = 0x2a3a42, Ye = 0xffc629, Te = 0x1f8f94, Co = 0xe8604a, Wd = 0xb98a5c;
  const d3 = (x0, y0, z0, x1, y1, z1, c, g) => deco.push([x0, y0, z0, x1, y1, z1, c, g || 0]);
  // a solid piece of furniture or a thin wall: stops people and bullets, and you can stand on it
  const S = (x0, y0, z0, x1, y1, z1, c) => { block(x0, z0, x1, z1, y0, y1); if (c !== undefined) d3(x0, y0, z0, x1, y1, z1, c); };
  const wallX = (x0, x1, z, y0, y1, c) => S(x0, y0, z - .07, x1, y1, z + .07, c), wallZ = (x, z0, z1, y0, y1, c) => S(x - .07, y0, z0, x + .07, y1, z1, c);
  // ---- 32 by 22 cells (64 x 44 m). The apron is closed off by a blast fence nobody climbs
  rect(13, 28, 46, 41, (i, x, z) => { if (x === 13 || x === 46 || z === 41) { LO[i] = 3; MLO[i] = M.none; CAP[i] = .1; } else ZONE[i] = ZN.lot; });
  for (let k = 0; k < 32; k++) { d3(28 + k * 2, 0, 82.1, 30 + k * 2 - .08, 1.1, 82.7, k % 2 ? 0xe9ecec : Co); d3(28 + k * 2, 1.1, 82.3, 30 + k * 2 - .08, 3, 82.42, 0x9fb0b6); }
  for (let z = 58; z < 82; z += 2) for (const x of [27.3, 92.1]) { d3(x, 0, z, x + .6, 1.1, z + 1.92, (z / 2) % 2 ? 0xe9ecec : Co); d3(x + .24, 1.1, z, x + .36, 3, z + 1.92, 0x9fb0b6); }
  // ---- terminal shell
  rect(14, 19, 45, 28, i => { LO[i] = AR; MLO[i] = M.panel; T0[i] = 0xc8cfd0; CAP[i] = AR - .1; });
  rect(15, 20, 44, 27, (i, x, z) => { LO[i] = AF; MLO[i] = M.floor; GMAT[i] = M.floor; ZONE[i] = ZN.flat; T0[i] = z < 23 ? 0xe6e8e4 : z > 24 ? 0xcfdedd : 0xe0d8c8; S2B[i] = AC; S2T[i] = AR; M2[i] = M.panel; T2[i] = 0xe2e7e8; });
  const doors = [16, 17, 24, 36, 37, 42, 43];
  for (let x = 15; x <= 44; x++) {   // the glass side, towards the planes: the panes are long gone
    const dr = doors.includes(x); if (!dr && [15, 20, 23, 28, 32, 39, 44].includes(x)) continue;
    rect(x, 28, x, 28, i => { LO[i] = dr ? AF : AF + .8; MLO[i] = dr ? M.floor : M.panel; T0[i] = dr ? 0xd8d2c4 : 0xdfe6e6; ZONE[i] = dr ? ZN.flat : ZN.lot; S1B[i] = dr ? AF + 2.6 : 5; S1T[i] = AR; M1[i] = M.panel; T1[i] = Wh; });
    const X = x * 2; if (!dr) { d3(X, AF + .8, 57.9, X + 2, AF + .88, 58.12, Gr); d3(X - .05, AF + .8, 57.95, X + .05, 5, 58.08, Gr); d3(X, 4.92, 57.9, X + 2, 5.02, 58.12, Gr); } else d3(X, AF + 2.6, 57.95, X + 2, AF + 2.95, 58.2, Ye);
  }
  d3(27.4, AR, 57.6, 92.6, AR + .5, 59.2, Wh); d3(27.4, AR + .08, 59.2, 92.6, AR + .38, 59.3, Te);               // canopy
  for (const x of [33, 50, 67, 81]) d3(x, AR, 41, x + 7, AR + .8, 54, 0xb9d4de);                                  // skylights
  for (const [a, b] of [[16, 17], [36, 37], [42, 43]]) ramp(a, 29, b, 31, 3, AF, 0, M.concrete);                  // stairs down to the apron
  // ---- the row between the two halls (z 46 to 50): offices, a bookshop, a passage, a cafe
  const N0 = 46, S0 = 50, T = AC;
  rect(19, 23, 22, 24, i => { LO[i] = AR; MLO[i] = M.panel; T0[i] = 0x2f8f94; S2B[i] = S2T[i] = NaN; });
  for (const x of [39.4, 42.8]) { d3(x, AF, 45.94, x + 1.6, AF + 2.2, 46, 0xc9d2d4); d3(x, AF, 50, x + 1.6, AF + 2.2, 50.06, 0xc9d2d4); }
  const front = (x0, x1, z, gaps, c) => { let a = x0; for (const [g0, g1] of [...gaps, [x1, x1]]) { if (g0 > a) wallX(a, g0, z, AF, T, c); if (g1 > g0) d3(g0, AF + 2.6, z - .07, g1, T, z + .07, c); a = g1; } };
  front(46, 58, N0, [[48, 50], [56, 58]], 0xb9553f); front(46, 58, S0, [[52, 54]], 0xb9553f); wallZ(58, N0, S0, AF, T, 0xb9553f); d3(46, T - .75, 49.86, 58, T - .1, 50.14, 0x8a3a2a);
  front(62, 74, N0, [[72, 74]], 0x2c5a63); wallZ(62, N0, S0 - 1.4, AF, T, 0x2c5a63); wallZ(74, N0, S0 - 1.4, AF, T, 0x2c5a63); S(67.8, AF, 49.8, 68.2, T, 50.2, Wh); d3(62, T - .75, 49.9, 74, T, 50.1, 0x2c5a63);
  // bookshop: shelves you can't see over, a till
  const shelf = (x, z0, z1) => { S(x - .22, AF, z0, x + .22, AF + 1.9, z1, Wd); const C = [Co, Te, Ye, 0x3b5a9a, 0xd8d2c4, 0x7a3f6a]; for (let y = 0; y < 4; y++) for (let z = z0 + .08, k = y; z < z1 - .3; k++) { const w = .16 + (k * 7 % 5) * .05; d3(x - .27, AF + .12 + y * .45, z, x + .27, AF + .42 + y * .45, z + w, C[(k * 5 + y * 3) % 6]); z += w + .03; } };
  shelf(50, 46.1, 47.9); shelf(54, 48.1, 49.9); S(46.05, AF, 46.1, 46.5, AF + 1.9, 49.9, Wd); S(56.2, AF, 49.5, 57.9, AF + 1.05, 49.9, Dk);
  // cafe: counter, menu, little tables
  S(64.2, AF, 47.75, 69.6, AF + 1.1, 48.25, 0xe9ecec); d3(64.1, AF + 1.1, 47.65, 69.7, AF + 1.18, 48.35, Wd); d3(64.5, AF + 1.4, 46.08, 70.5, AF + 2.7, 46.16, Dk); d3(65.4, AF + 1.18, 47.8, 66.1, AF + 1.75, 48.2, Co); d3(68, AF + 1.18, 47.8, 69.2, AF + 1.6, 48.2, 0xbfe0e6);
  for (const [x, z] of [[64, 50], [72, 50], [70, 52]]) { S(x - .4, AF, z - .4, x + .4, AF + .8, z + .4); d3(x - .45, AF + .74, z - .45, x + .45, AF + .8, z + .45, 0xf4f1e8); d3(x - .06, AF, z - .06, x + .06, AF + .74, z + .06, Dk); d3(x - .25, AF, z - .25, x + .25, AF + .05, z + .25, Dk); }
  // ---- check-in hall: desks along the back wall, trolleys
  for (let k = 0; k < 5; k++) { const x = 42.3 + k * 6; S(x, AF, 41.65, x + 3.4, AF + 1.1, 42.3, k % 2 ? Te : Co); d3(x - .05, AF + 1.1, 41.55, x + 3.45, AF + 1.18, 42.4, Wh); d3(x + .5, AF + 1.18, 41.8, x + 1.1, AF + 1.6, 41.9, Dk); d3(x + .3, 4.6, 40.02, x + 3.1, 5.3, 40.12, Dk); d3(x + .5, 4.75, 40.12, x + 2.9, 5.15, 40.15, Ye, .6); }
  for (const [x, z] of [[46.1, 44], [58, 44], [68.1, 44], [78, 42]]) { S(x, AF, z - .3, x + 1.9, AF + 1, z + .3, 0x7a868c); d3(x + .1, AF + 1, z - .25, x + .8, AF + 1.5, z + .25, [Co, Te, 0x3b5a9a][(x | 0) % 3]); d3(x + .95, AF + 1, z - .2, x + 1.7, AF + 1.35, z + .2, [Ye, 0x7a3f6a, Co][(x | 0) % 3]); }
  // ---- security, west: two arches and an x-ray belt between the halls
  for (const x of [30, 34]) for (const s of [0, 2]) { const p = Math.max(30.14, x + s); S(p - .14, AF, 47.75, p + .14, AF + 2.3, 48.25, 0xbcc6ca); if (!s) d3(x, AF + 2.2, 47.75, x + 2.14, AF + 2.5, 48.25, 0xbcc6ca); d3(p - .15, AF + 1.9, 47.73, p + .15, AF + 2, 48.27, 0x4cff9a, 1); }
  S(32.3, AF, 46.2, 33.7, AF + 1, 49.8, 0x5a676d); d3(32.4, AF + 1, 46.3, 33.6, AF + 1.04, 49.7, 0x1b2226); S(32.3, AF + 1, 47.3, 33.7, AF + 1.9, 48.7, 0xc9d2d6); S(36.14, AF, 47.93, 38, AF + 1.6, 48.07, 0x9fc4cc);
  // ---- departure lounge: rows of seats, a kiosk, plants
  const seats = (x, z, n, c) => { S(x, AF, z - .32, x + n * .62, AF + .95, z + .32); d3(x, AF + .3, z - .04, x + n * .62, AF + .38, z + .04, Dk); for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const a = x + k * .62 + .04; d3(a, AF + .4, z + (s < 0 ? -.55 : .05), a + .54, AF + .48, z + (s < 0 ? -.05 : .55), c); d3(a, AF + .48, z + s * .03 - .04, a + .54, AF + .95, z + s * .03 + .04, c); } };
  for (const [x, z, c] of [[38.4, 54, Te], [42.4, 52, Te], [52.4, 54, Co], [58.4, 54, Co], [76.4, 50, Te], [78.4, 54, Te], [84.4, 50, Co], [84.4, 44, Te]]) seats(x, z, 5, c);
  rect(40, 23, 41, 23, i => { LO[i] = AF + 2.4; MLO[i] = M.panel; T0[i] = Ye; }); d3(79.9, AF + 1.1, 45.8, 84.1, AF + 1.2, 48.2, Wh); d3(79.8, AF + 2.4, 45.8, 84.2, AF + 2.6, 48.2, Co);   // duty-free kiosk
  for (const [x, z] of [[18, 21], [31, 26], [44, 25]]) rect(x, z, x, z, i => { LO[i] = AF + 1.1; MLO[i] = M.hedge; });
  for (const [x, z] of [[38, 52], [62, 52], [76, 52], [40, 44], [74, 44]]) { S(x - .25, AF, z - .25, x + .25, AC, z + .25, Wh); d3(x - .29, AF, z - .29, x + .29, AF + .5, z + .29, z > 48 ? Co : Te); }
  d3(30.2, AF + .004, 50.5, 89.8, AF + .012, 50.8, Ye); d3(30.2, AF + .004, 45.1, 89.8, AF + .012, 45.4, Te); d3(38, AF + .004, 51.2, 46, AF + .01, 55.6, 0x2b7378); d3(52, AF + .004, 51.2, 62, AF + .01, 55.6, 0xa8503f); d3(76, AF + .004, 49, 90, AF + .01, 55.4, 0x2b7378);
  // ---- boarding bridge from the lounge to the front door of the plane; you can walk underneath
  for (let z = 29; z <= 33; z++) { const t = Math.min(PF, AF + (z - 29) * .47), b = t > 2.25 ? t - .28 : 0; rect(24, z, 24, z, i => { S1B[i] = b || .01; S1T[i] = t; M1[i] = b ? M.grate : M.panel; T1[i] = b ? 0 : Wh; S2B[i] = t + 2.45; S2T[i] = t + 2.66; M2[i] = M.panel; T2[i] = Wh; CAP[i] = t + 2.55; }); const Z = z * 2; for (const x of [48, 50]) { wallZ(x, Z, Z + 2, b, t + .95, z % 2 ? Wh : 0xc9d2d4); d3(x - .06, t + .95, Z - .06, x + .06, t + 2.5, Z + .06, Gr); d3(x - .08, t + 1.95, Z, x + .08, t + 2.5, Z + 2, Wh); } }
  // ---- the plane: nose west. Cells 20 to 37 are the cabin, seats on one side and an aisle on the other
  rect(18, 34, 42, 35, (i, x) => { const cab = x >= 20 && x <= 37; S1B[i] = cab ? 2 : x < 20 ? 2.3 : 3.1; S1T[i] = cab ? PF : 5.6; M1[i] = M.none; if (cab) { S2B[i] = 5.3; S2T[i] = 5.6; M2[i] = M.none; ZONE[i] = ZN.flat; } CAP[i] = cab ? 5.55 : 5.6; });
  const side = (z, gaps) => { let a = 40; for (const [g0, g1] of [...gaps, [76, 76]]) { if (g0 > a) { S(a, 2, z - .06, g0, 5.6, z + .06); const q = z < 70 ? z + .02 : z - .08; d3(a, PF, q, g0, 5.24, q + .06, 0x98a4aa); for (let x = Math.ceil(a) + .3; x < g0 - .5; x += 1) d3(x, 4.05, q - .015, x + .34, 4.55, q + .075, 0xbfdcf2, .35); } a = g1; } };
  side(68, [[48, 50], [58, 60]]); side(72, [[58, 60], [70, 72]]); S(40, 2, 68, 40.12, 5.6, 72); S(75.88, 2, 68, 76, 5.6, 72); for (const x of [40, 75.88]) d3(x, PF, 68.1, x + .12, 5.24, 71.9, 0xaeb9be);
  S(43, PF, 68, 43.12, 5.3, 70.1, 0xc9d2d6); d3(43, 5, 70.1, 43.12, 5.3, 72, 0xc9d2d6); d3(40.1, PF, 68.1, 40.9, PF + .95, 71.9, Dk); d3(40.8, PF + .75, 68.3, 40.95, PF + .9, 71.7, 0x4cff9a, .8);
  d3(40, PF, 68.05, 76, PF + .02, 71.95, 0x34505f); d3(40, 5.2, 68.15, 76, 5.26, 71.85, 0xa4aeb2); for (const z of [68.1, 71.35]) d3(43.2, 4.75, z, 75.8, 5.2, z + .55, 0x8f9ba1); for (let x = 44; x < 75; x += 3) d3(x, 5.16, 69.9, x + 1.8, 5.2, 70.1, 0xfff2d0, .5);
  const row = (x, z) => { S(x - .28, PF, z, x + .28, PF + 1.2, z + 1.75); for (let k = 0; k < 3; k++) { d3(x - .25, PF + .38, z + .03 + k * .58, x + .28, PF + .5, z + .55 + k * .58, 0x2f5d86); d3(x + .18, PF + .5, z + .03 + k * .58, x + .3, PF + 1.2, z + .55 + k * .58, 0x2f5d86); d3(x + .17, PF + 1, z + .06 + k * .58, x + .31, PF + 1.21, z + .52 + k * .58, 0xe9ecec); } };
  for (const x of [45, 47, 53, 55]) row(x, 68.1); for (const x of [51, 63, 65, 67, 69]) row(x, 70.15); S(73.6, PF, 68.1, 75.8, 5.3, 69.6, 0xc9d2d6);
  // wings: out through the emergency exits, or up the cargo at the tips
  for (const f of [0, 1]) for (const [z, a, b] of [[33, 29, 32], [32, 29, 32], [31, 30, 32]]) { const Z = f ? 69 - z : z; rect(a, Z, b, Z, i => { S1B[i] = 2.5; S1T[i] = 2.9; M1[i] = M.none; }); }
  for (const Z of [32, 37]) rect(27, Z, 28, Z, i => { LO[i] = 2; MLO[i] = M.none; });                                 // engines
  for (const Z of [31, 38]) { crate(34, Z); crate(33, Z); crateOn(33, Z, 1.2); }
  ramp(35, 36, 35, 39, 3, PF, 0, M.grate);                                                                          // steps at the back door
  // ---- apron: freight, a truck, a tug, a shed with two doors
  cont(20, 37, 22, 37); stack(21, 37, 22, 37); crate(19, 37); cont(39, 33, 40, 33); crate(41, 33); cont(19, 31, 20, 31);
  for (const [x, z] of [[15, 33], [22, 33], [28, 30], [26, 38], [27, 40], [31, 40], [44, 34], [15, 38]]) barrier(x, z);
  for (const [x, z] of [[16, 35], [40, 30], [25, 36], [44, 36]]) crate(x, z);
  rect(18, 40, 22, 40, i => { LO[i] = 2.5; MLO[i] = M.none; });
  col(38, 37, 45, 40, 3.5, M.panel); rect(38, 37, 45, 40, i => { T0[i] = 0x3f7d8c; CAP[i] = 3.45; });
  rect(39, 38, 44, 39, i => { LO[i] = 0; MLO[i] = M.apron; ZONE[i] = ZN.hall; T0[i] = 0xb8b4ac; S1B[i] = 3.1; S1T[i] = 3.5; M1[i] = M.roof; T1[i] = 0xe2e7e8; });
  for (const [x, z] of [[38, 39], [42, 37]]) rect(x, z, x, z, i => { LO[i] = 0; MLO[i] = M.apron; ZONE[i] = ZN.hall; T0[i] = 0xb8b4ac; S1B[i] = 2.6; S1T[i] = 3.5; M1[i] = M.panel; T1[i] = 0x3f7d8c; });
  crate(44, 39); S(80.2, 0, 77.6, 82.4, 1.1, 78.4, Wd);
  // ---- lights
  for (const x of [34, 46, 60, 74, 86]) inl.push({ x, z: 43, ys: [AC - .05], r: 5 }, { x, z: 53, ys: [AC - .05], r: 5 }); inl.push({ x: 52, z: 48, ys: [AC - .05], r: 4 }, { x: 68, z: 48.6, ys: [AC - .05], r: 4 }, { x: 84, z: 78, ys: [3.05], r: 4 });
  pl.push({ x: 52, y: 4.8, z: 48, d: 12, i: .8 }, { x: 67, y: 4.8, z: 47, d: 12, i: .7 }, { x: 60, y: 4.8, z: 43, d: 14, i: .7 }, { x: 34, y: 4.8, z: 47, d: 13, i: .7 }, { x: 57, y: 4.9, z: 70, d: 14, i: .6 });
}
// two wings, tail and a hull with real door openings
function planeGeo(doors) {
  const X = new THREE.BoxGeometry(1, 1, 1), z3 = [0, 0, 0], Wh = 0xb4bdc1, Te = 0x1f8f94, Co = 0xe8604a, Me = 0xb4c0c6, parts = [], cy = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n), PI = Math.PI;
  const tri = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); return g; };
  const D = PI / 180, angs = []; for (let a = -90; a < 270; a += 10) angs.push(a); angs.push(-33, 27, 153, 213); angs.sort((a, b) => a - b);
  const xs = [...new Set([40, 76, ...doors.flatMap(d => [d[0], d[1]])])].sort((a, b) => a - b);
  // radius along the hull: rounded nose, straight cabin, tail sweeping up
  const secs = [[34.4, .02, -.5], [34.9, .3, -.42], [36, .56, -.28], [37.6, .8, -.12], [39, .94, -.03], ...xs.map(x => [x, 1, 0]), [79, .86, .28], [82.4, .55, .85], [85.6, .2, 1.45], [86.6, .04, 1.6]];
  const at = (s, a) => [s[0], 4.15 + s[2] + Math.sin(a * D) * 2.1 * s[1], 70 + Math.cos(a * D) * 2.4 * s[1]], bands = { w: [], t: [], c: [] };
  for (let i = 0; i + 1 < secs.length; i++) for (let k = 0; k < angs.length; k++) {
    const a = angs[k], b = angs[(k + 1) % angs.length] + (k + 1 === angs.length ? 360 : 0), p = secs[i], q = secs[i + 1], m = (a + b) / 2, south = m > -33 && m < 27, north = m > 153 && m < 213;
    if (doors.some(d => p[0] >= d[0] && q[0] <= d[1] && (d[2] > 0 ? south : north))) continue;
    const y = Math.sin(m * D), to = y < -.42 ? 'c' : y < -.2 ? 't' : 'w'; bands[to].push(at(p, a), at(q, a), at(q, b), at(p, a), at(q, b), at(p, b));
  }
  parts.push([tri(bands.w), z3, z3, 1, Wh, 0], [tri(bands.t), z3, z3, 1, Te, 0], [tri(bands.c), z3, z3, 1, Me, 0]);
  for (const s of [-1, 1]) for (const [x0, x1] of [[44, 75]]) { for (let x = x0; x < x1 - .3; x += 1) if (!doors.some(d => d[2] === s && x + .7 > d[0] && x < d[1] + .1)) parts.push([X, [x + .2, 4.35, 70 + s * 2.37], z3, [.32, .44, .1], 0x20303a, 0]); }
  for (const s of [-.5, .5]) parts.push([X, [36.75, 4.95, 70 + s * 1.02], [0, s * .62, .62], [1.15, .5, 1.5], 0x20303a, 0]);   // cockpit glass
  for (const d of doors) { const z = 70 + d[2] * 2.12; for (const x of [d[0], d[1]]) parts.push([X, [x, 4.05, z], z3, [.1, 2.15, .62], Co, 0]); parts.push([X, [(d[0] + d[1]) / 2, 5.14, z], z3, [2.1, .1, .62], Co, 0], [X, [(d[0] + d[1]) / 2, 2.96, z], z3, [2, .1, .75], Me, 0]); }
  const flat = (pts, y0, y1, c) => { const g = [], T = pts.map(p => [p[0], y1, p[1]]), B = pts.map(p => [p[0], y0, p[1]]), n = pts.length; let ar = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; }); const f = ar > 0; const t3 = (a, b, d) => f ? g.push(a, d, b) : g.push(a, b, d); for (let i = 1; i + 1 < n; i++) { t3(T[0], T[i], T[i + 1]); t3(B[0], B[i + 1], B[i]); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; t3(T[i], B[i], B[j]); t3(T[i], B[j], T[j]); } parts.push([tri(g), z3, z3, 1, c, 0]); };
  for (const s of [-1, 1]) {
    const Z = v => 70 + s * v; flat([[56, Z(2)], [66, Z(2)], [67, Z(8.6)], [60, Z(8.6)]], 2.52, 2.9, Me); flat([[60.4, Z(8.6)], [67, Z(8.6)], [67.4, Z(8.85)], [62.8, Z(8.85)]], 2.6, 3.9, Co); flat([[63.6, Z(2.2)], [66.02, Z(2.2)], [67, Z(8.4)], [65, Z(8.4)]], 2.9, 2.92, 0x93a1a8);
    parts.push([cy(1.02, .86, 3.7), [56.9, 1.22, Z(5)], [0, 0, PI / 2], 1, Wh, 0], [cy(1.06, 1.06, .35), [55, 1.22, Z(5)], [0, 0, PI / 2], 1, Me, 0], [cy(.92, .92, .05), [54.83, 1.22, Z(5)], [0, 0, PI / 2], 1, 0x20303a, 0], [cy(.2, .3, .5, 10), [54.7, 1.22, Z(5)], [0, 0, PI / 2], 1, Co, 0], [X, [57.8, 2.35, Z(5)], z3, [2.6, .5, .3], Me, 0], [cy(.55, .3, .9, 12), [59.1, 1.22, Z(5)], [0, 0, -PI / 2], 1, 0x6b767c, 0]);
    flat([[79.6, Z(.9)], [83.4, Z(.5)], [85.8, Z(5.4)], [83.4, Z(5.4)]], 5.2, 5.42, Me);
    parts.push([X, [63.6, 1.5, Z(2.3)], z3, [.25, 1.6, .25], Me, 0]); for (const x of [63.1, 64.1]) parts.push([cy(.5, .5, .36, 14), [x, .5, Z(2.3)], [PI / 2, 0, 0], 1, 0x16181c, 0], [cy(.24, .24, .38, 10), [x, .5, Z(2.3)], [PI / 2, 0, 0], 1, Me, 0]);
  }
  const fin = [[78, 5.9], [83.4, 5.6], [87.4, 11.6], [84.6, 11.6]], fg = []; for (const z of [69.84, 70.16]) { const o = z > 70, v = fin.map(p => [p[0], p[1], z]); for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) fg.push(...(o ? [v[a], v[b], v[c]] : [v[a], v[c], v[b]])); } for (let i = 0; i < 4; i++) { const a = fin[i], b = fin[(i + 1) % 4]; fg.push([a[0], a[1], 70.16], [a[0], a[1], 69.84], [b[0], b[1], 69.84], [a[0], a[1], 70.16], [b[0], b[1], 69.84], [b[0], b[1], 70.16]); }
  parts.push([tri(fg), z3, z3, 1, Co, 0], [X, [42, 1.3, 70], z3, [.2, 1.8, .2], Me, 0]); for (const z of [69.72, 70.28]) parts.push([cy(.4, .4, .26, 14), [42, .4, z], [PI / 2, 0, 0], 1, 0x16181c, 0]);
  return forge(parts);
}
function dressAirport(root) {
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color(), PI = Math.PI, z3 = [0, 0, 0], X = new THREE.BoxGeometry(1, 1, 1), cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  for (const lit of [0, 1]) {
    const L = AIR.deco.filter(d => !!d[7] === !!lit), dm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lit ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: .5, envMapIntensity: .6 }), L.length);
    L.forEach(([a, b, d, e, f, g, h, k], i) => { mtx.compose(p.set((a + e) / 2, (b + f) / 2, (d + g) / 2), q, sc.set(e - a, f - b, g - d)); dm.setMatrixAt(i, mtx); dm.setColorAt(i, lit ? c.setHex(h).multiplyScalar(.7 + k * .6) : c.setHex(h)); }); if (!lit) dm.castShadow = dm.receiveShadow = true; dm.frustumCulled = false; root.add(dm);
  }
  const put = (g, x, z, r, y = 0) => { const m = new THREE.Mesh(g, propMat); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); return m; };
  const plane = planeGeo([[48, 50, -1], [58, 60, -1], [58, 60, 1], [70, 72, 1]]); put(plane, 0, 0, 0);
  put(vehicleGeo.truck(0xffc629), 41, 81, PI / 2);
  // painted lines on the apron
  const line = (x0, z0, x1, z1, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ color: h, roughness: .8, envMapIntensity: .4, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -PI / 2; m.position.set((x0 + x1) / 2, .012, (z0 + z1) / 2); m.receiveShadow = true; root.add(m); };
  line(28, 69.85, 91, 70.15, 0xffc629); line(41.85, 61, 42.15, 79, 0xffc629); line(28, 63.9, 91, 64.05, 0xe9ecec); line(28, 76.4, 75, 76.55, 0xe9ecec); for (let x = 29; x < 74; x += 4) line(x, 78, x + 2, 78.25, 0xe8604a);
  // around the airport: grass, runway, hangars, a tower, a few planes at rest
  const far = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ color: 0x8fa38a, roughness: 1, envMapIntensity: .3 })); far.rotation.x = -PI / 2; far.position.set(60, -.06, 60); far.receiveShadow = true; root.add(far);
  const slabF = (x, z, w, d, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: h, roughness: .9, envMapIntensity: .3 })); m.rotation.x = -PI / 2; m.position.set(x, -.03, z); m.receiveShadow = true; root.add(m); };
  slabF(60, 97, 330, 26, 0xa3aaab); slabF(60, 134, 380, 24, 0x59646a); slabF(60, 60, 84, 60, 0xa3aaab);
  const parts = []; for (let x = -90; x < 220; x += 12) parts.push([X, [x, .02, 134], z3, [6, .04, .6], 0xf2f5f5, 0]); for (let x = -90; x < 220; x += 9) for (const z of [123, 145]) parts.push([cy(.12, .16, .4, 6), [x, .2, z], z3, 1, 0xffe9a8, 1.6]);
  for (const [x, z, w, d, h, col] of [[4, 74, 26, 30, 10, 0xc6cfd1], [2, 36, 28, 30, 8, 0x9fc0c6], [118, 76, 28, 34, 11, 0xc6cfd1], [120, 36, 28, 30, 8, 0xc9b8a4], [60, 22, 60, 12, 8, 0xb9c4c8]]) { parts.push([X, [x, h / 2, z], z3, [w, h, d], col, 0], [X, [x, h + .2, z], z3, [w + 1, .5, d + 1], 0x8b979c, 0], [X, [x + (x < 60 ? w / 2 + .05 : -w / 2 - .05), h * .36, z], z3, [.12, h * .7, d * .7], 0x6f8790, 0], [X, [x + (x < 60 ? w / 2 + .1 : -w / 2 - .1), h * .84, z], z3, [.12, h * .1, d * .9], x < 60 ? 0x1f8f94 : 0xe8604a, 0]); }
  parts.push([cy(1.7, 2.3, 17, 10), [100, 8.5, 28], z3, 1, 0xe6ebec, 0], [cy(3.8, 2.6, 2.6, 10), [100, 18.3, 28], z3, 1, 0x2a4a56, 0], [cy(4.1, 4.1, .4, 10), [100, 19.8, 28], z3, 1, 0xe8604a, 0], [cy(.08, .1, 5, 6), [100, 22, 28], z3, 1, 0x8b979c, 0], [new THREE.SphereGeometry(.3, 8, 6), [100, 24.6, 28], z3, 1, 0xff4a3a, 2.5]);
  for (const [x, z] of [[32, 86], [88, 86], [60, 86]]) { parts.push([cy(.18, .26, 11, 8), [x, 5.5, z], z3, 1, 0x8b979c, 0], [X, [x, 11, z - .3], z3, [3.4, .5, .5], 0x5a676d, 0]); for (let k = -1; k <= 1; k++) parts.push([X, [x + k, 11, z - .58], z3, [.7, .36, .06], 0xfff2d0, 1.6]); }
  parts.push([cy(.05, .07, 6, 6), [95, 3, 62], z3, 1, 0x8b979c, 0], [cy(.5, .22, 2.4, 10), [96.3, 5.7, 62], [0, 0, 1.75], 1, 0xff8a3a, 0]);   // windsock
  const out = new THREE.Mesh(forge(parts), propMat); out.castShadow = true; out.frustumCulled = false; root.add(out);
  const smalls = []; for (const [x, z, r, s] of [[18, 101, .15, .8], [106, 102, 2.95, .8]]) { const m = put(plane, 0, 0, 0); m.scale.setScalar(s); m.rotation.y = r; const v = new THREE.Vector3(-60 * s, 0, -70 * s).applyAxisAngle(new THREE.Vector3(0, 1, 0), r); m.position.set(x + v.x, -.03, z + v.z); smalls.push(m); }
  // now and then one takes off
  const jet = new THREE.Mesh(plane, propMat); jet.frustumCulled = false; jet.rotation.order = 'YZX'; jet.userData.moves = true; root.add(jet); let jt = 6; const piv = new THREE.Vector3();
  ANIM.push(() => { if (curMap !== 2) return; jt = (jt + 1 / 60) % 46; const u = jt / 17; jet.visible = u < 1; if (u >= 1) return; const x = 210 - 330 * u * u * .9 - 50 * u, lift = Math.max(0, u - .42), y = lift * lift * 190, rz = -Math.min(.24, lift * 1.1); jet.rotation.set(0, 0, rz); piv.set(-64, 0, -70).applyAxisAngle(_airZ, rz); jet.position.set(x + piv.x, y + piv.y, 134 + piv.z); });
  // signs and the departures board
  const cnv = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; const go = () => { draw(cv.getContext('2d'), w, h); t.needsUpdate = true; }; go(); if (document.fonts && document.fonts.load) document.fonts.load('900 96px Anybody').then(go, () => {}); return t; };
  const F = (n, w = 900) => `${w} ${n}px Anybody, 'Arial Black', sans-serif`;
  const sign = (t, x, y, z, w, h, r, k = 1.15) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: hot(0xffffff, k) })); m.position.set(x, y, z); m.rotation.y = r; root.add(m); };
  const board = cnv(1280, 512, (g, w, h) => { g.fillStyle = '#10191d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc629'; g.fillRect(0, 0, w, 78); g.fillStyle = '#10191d'; g.textBaseline = 'middle'; g.font = F(50); g.fillText('Departures', 32, 42); g.textAlign = 'right'; g.fillText('06:13', w - 32, 42); g.textAlign = 'left'; [['06:20', 'Bari', '13', 'Boarding'], ['06:35', 'Milan', '13', 'Boarding'], ['06:50', 'Dusk Yard', '13', 'No return'], ['07:05', 'Fallout Lane', '13', 'Sunny'], ['07:13', 'Anywhere else', '13', 'Cancelled']].forEach((R, i) => { const y = 122 + i * 80; if (i % 2) { g.fillStyle = '#18242a'; g.fillRect(0, y - 40, w, 80); } g.font = F(44, 700); g.fillStyle = '#ffe9a8'; g.fillText(R[0], 32, y); g.fillStyle = '#ffffff'; g.fillText(R[1], 230, y, 520); g.fillStyle = '#ffc629'; g.fillText(R[2], 780, y); g.fillStyle = i < 2 ? '#6dffb0' : '#ff8a70'; g.fillText(R[3], 900, y, 350); }); });
  const plate = (txt, bg = '#ffc629', fg = '#10191d') => cnv(1024, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = F(92); g.fillText(txt, w / 2, h / 2 + 6, w - 60); });
  sign(board, 60, 4.35, 45.88, 3.8, 1.52, PI, 1.1); sign(board, 84, 4.4, 55.95, 4.4, 1.76, PI, 1.1); sign(board, 40.8, 4.3, 50.12, 4, 1.6, 0, 1.1);
  sign(plate('Books & bullets', '#8a3a2a', '#ffe9c8'), 52, 5.18, 50.16, 5, .56, 0); sign(plate('Books & bullets', '#8a3a2a', '#ffe9c8'), 53, 4.9, 45.9, 5, .56, PI); sign(plate('Caffè Ultimo', '#2c5a63', '#ffe9c8'), 68, 5.24, 50.12, 5, .6, 0);
  sign(plate('Security'), 34, 4.6, 46, 4, .62, PI); sign(plate('Gate 13'), 49, 4.55, 55.96, 2.6, .41, PI); sign(plate('Gates 1 to 12 are closed'), 34, 4.6, 50, 5, .75, 0); sign(plate('Check-in', '#1f8f94', '#ffffff'), 36, 4.7, 40.1, 5, .78, 0);
  const big = cnv(2048, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1f8f94'; g.textBaseline = 'middle'; g.font = F(210); g.fillText('Gate 13', 20, h / 2 + 10); g.fillStyle = '#e8604a'; g.font = F(110); g.fillText('International airport', 1010, h / 2 + 22, 1000); }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(28, 3.5), new THREE.MeshBasicMaterial({ map: big, transparent: true })); m.position.set(74, 8.4, 56); root.add(m); const f = new THREE.Mesh(forge([0, 7, 14, 21, 28].map(x => [cy(.07, .07, 3.4, 6), [60 + x, 7.8, 55.8], z3, 1, 0x8b979c, 0])), propMat); root.add(f); }
  const liv = cnv(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1f8f94'; g.textBaseline = 'middle'; g.font = F(108); g.fillText('AeroTredici', 10, h / 2 + 6, w - 20); }); for (const [z, r] of [[72.1, 0], [67.9, PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 1), new THREE.MeshBasicMaterial({ map: liv, transparent: true, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.set(53, 5.28, z + (r ? .06 : -.06)); m.rotation.set(r ? .52 : -.52, r, 0, 'YXZ'); root.add(m); }
  const fx = []; for (const L of AIR.inl) for (const y of L.ys) fx.push([L.x, y, L.z]); const lm = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, .06, .5), new THREE.MeshBasicMaterial({ color: hot(0xfff4e0, 1.4) }), fx.length); q.identity(); fx.forEach(([x, y, z], i) => { mtx.makeTranslation(x, y, z); lm.setMatrixAt(i, mtx); }); lm.frustumCulled = false; root.add(lm);
}
const _airZ = new THREE.Vector3(0, 0, 1);
function airportLight() {
  const s = PX / CELL, w = W * PX, t = canvasTex(w, w, g => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); for (const L of AIR.inl) { const gr = g.createRadialGradient(L.x * s, L.z * s, 0, L.x * s, L.z * s, L.r * s); gr.addColorStop(0, 'rgba(255,244,224,.3)'); gr.addColorStop(1, 'rgba(255,244,224,0)'); g.fillStyle = gr; g.fillRect((L.x - L.r) * s, (L.z - L.r) * s, L.r * 2 * s, L.r * 2 * s); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

