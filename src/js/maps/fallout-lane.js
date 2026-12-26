// ================= Fallout Lane =================
// A made-up 1950s test town in the desert: two houses facing each other across a short street, about 60 x 40 m of playable
// ground. Every piece is placed twice, the second time turned by 180 degrees, so neither side has an advantage.
const TOWN = { deco: [], people: [], inl: [], pl: [] };
function buildTownMap() {
  LO.fill(0); RMP.fill(0); for (const a of [S1B, S1T, S2B, S2T]) a.fill(NaN); MLO.fill(M.sand); GMAT.fill(M.sand); ZONE.fill(ZN.out); T0.fill(0xcfae7e); T1.fill(0); T2.fill(0); CAP.fill(0);
  const { deco, people, inl, pl } = TOWN;
  const paintG = (x0, z0, x1, z1, m, t, zn) => rect(x0, z0, x1, z1, i => { MLO[i] = GMAT[i] = m; T0[i] = t; ZONE[i] = zn; });
  paintG(15, 20, 44, 39, M.lawn, 0xffffff, ZN.scrub); paintG(27, 14, 32, 45, M.ground, 0xb4aca4, ZN.out); paintG(27, 20, 32, 39, M.ground, 0xb4aca4, ZN.street);
  // the fence you can't climb
  rect(14, 19, 45, 40, (i, x, z) => { if (x === 14 || x === 45 || z === 19 || z === 40) { LO[i] = 2.4; MLO[i] = M.fence; T0[i] = 0xc4b496; ZONE[i] = ZN.out; } });
  const F1 = 3.6, C1 = 3.2, C2 = 6.6, R = 7.0, TOP = 7.4;
  for (const f of [0, 1]) {
    const X = v => f ? 59 - v : v, w = v => f ? 120 - v : v, D = d => f ? [0, 2, 1, 4, 3][d] : d, wall = f ? 0x78c4b4 : 0xe6bb5c, trim = 0xe9dfcc;
    const cell = (x, z, fn) => rect(X(x), X(z), X(x), X(z), fn), area = (x0, z0, x1, z1, fn) => rect(X(x0), X(z0), X(x1), X(z1), fn);
    const box3 = (x0, y0, z0, x1, y1, z1, c, g) => deco.push([Math.min(w(x0), w(x1)), y0, Math.min(w(z0), w(z1)), Math.max(w(x0), w(x1)), y1, Math.max(w(z0), w(z1)), c, g || 0]);
    const solid = (x0, z0, x1, z1, h, m, t) => area(x0, z0, x1, z1, i => { LO[i] = h; MLO[i] = m; if (t) T0[i] = t; });
    // ---- house
    solid(18, 25, 24, 33, TOP, M.siding, wall);
    area(19, 26, 23, 32, i => { LO[i] = 0; MLO[i] = M.tiles; ZONE[i] = ZN.flat; T0[i] = f ? 0xb9dcd6 : 0xf0cfa8; S1B[i] = C1; S1T[i] = F1; M1[i] = M.tiles; T1[i] = f ? 0xb9dcd6 : 0xf0cfa8; S2B[i] = C2; S2T[i] = R; M2[i] = M.siding; T2[i] = 0xd9cdb8; });
    // wall cells: [ground part, upper part]; w = window, d = door, s = solid
    const hole = (x, z, a, b) => cell(x, z, i => {
      T0[i] = wall; T1[i] = T2[i] = wall; M1[i] = M2[i] = M.siding; MLO[i] = M.siding; S1B[i] = S1T[i] = S2B[i] = S2T[i] = NaN;
      if (a === 's') { LO[i] = b === 'd' ? F1 : F1 + 1; S1B[i] = 5.9; S1T[i] = TOP; if (b === 'd') MLO[i] = M.siding; return; }
      LO[i] = a === 'w' ? 1 : 0; if (a === 'd') { MLO[i] = M.tiles; T0[i] = 0xd8b890; ZONE[i] = ZN.flat; }
      S1B[i] = 2.3; S1T[i] = b === 'w' ? F1 + 1 : b === 'd' ? F1 : TOP; if (b !== 's') { S2B[i] = 5.9; S2T[i] = TOP; }
    });
    const frame = (side, c, y0, y1, door) => {   // painted frames around the openings
      const t = .14, o = .09, e = { e: 50, w: 36, n: 50, s: 68 }[side], out = side === 'e' || side === 's' ? 1 : -1, a = c - 1.06, b = c + 1.06;
      const put = (p, y, q, y2) => side === 'e' || side === 'w' ? box3(e, y, p, e + out * o, y2, q, trim) : box3(p, y, e, q, y2, e + out * o, trim);
      put(a - t, y0, a, y1 + t); put(b, y0, b + t, y1 + t); put(a - t, y1, b + t, y1 + t); if (!door) { put(a - t - .06, y0 - t, b + t + .06, y0); }
    };
    for (const [z, a, b] of [[26, 'w', 'w'], [28, 'd', 'w'], [30, 'w', 'w'], [32, 'w', 'w']]) { hole(24, z, a, b); frame('e', z * 2 + 1, a === 'd' ? 0 : 1, 2.3, a === 'd'); frame('e', z * 2 + 1, 4.6, 5.9); }
    hole(18, 26, 'd', 's'); frame('w', 53, 0, 2.3, true); hole(18, 27, 's', 'd'); frame('w', 55, 3.6, 5.9, true); hole(18, 32, 'w', 'w'); frame('w', 65, 1, 2.3); frame('w', 65, 4.6, 5.9);
    hole(21, 25, 'w', 'w'); frame('n', 43, 1, 2.3); frame('n', 43, 4.6, 5.9);
    hole(21, 33, 'd', 's'); hole(22, 33, 's', 'd'); frame('s', 45, 3.6, 5.9, true);
    area(22, 29, 23, 29, i => { LO[i] = R; MLO[i] = M.siding; T0[i] = 0xc9bda6; S1B[i] = S1T[i] = S2B[i] = S2T[i] = NaN; });          // dividing wall, both floors
    const rmp = (x0, z0, x1, z1, d, a, b, m) => ramp(X(x0), X(z0), X(x1), X(z1), D(d), a, b, m);
    { const fix = (x, z0, z1, m) => { const a = Math.min(X(z0), X(z1)), b = Math.max(X(z0), X(z1)); ramp(X(x), a, X(x), b, D(4), 0, F1, m); }; fix(19, 28, 31, M.tiles); area(19, 28, 19, 31, i => { S1B[i] = S1T[i] = NaN; T0[i] = 0xc79a6a; }); fix(17, 30, 33, M.deck); }   // stairs inside, stairs in the yard
    area(17, 26, 17, 29, i => { S1B[i] = F1 - .3; S1T[i] = F1; M1[i] = M.deck; T1[i] = 0xffffff; });                                       // balcony
    solid(23, 31, 23, 31, 1, M.stone, 0xffffff);                                                                                       // kitchen counter
    cell(21, 27, i => { LO[i] = .85; MLO[i] = M.none; GMAT[i] = M.tiles; });                                                            // table
    for (let x = 18; x <= 24; x++) area(x, 25, x, 33, i => { CAP[i] = 7.35; if (has(S2T[i]) && x > 18 && x < 24) S2T[i] = [0, 8.45, 9.4, 10.35, 9.4, 8.45][x - 18]; });
    // ---- garage, with a flat roof you reach from the upstairs door
    solid(19, 34, 24, 37, 3.4, M.siding, wall);
    area(20, 34, 23, 36, i => { LO[i] = 0; MLO[i] = M.ground; GMAT[i] = M.ground; ZONE[i] = ZN.hall; T0[i] = 0xb8b4ac; S1B[i] = 2.9; S1T[i] = 3.4; M1[i] = M.roof; T1[i] = 0xe8dccb; });
    area(24, 35, 24, 36, i => { LO[i] = 0; MLO[i] = M.ground; T0[i] = 0xb8b4ac; ZONE[i] = ZN.hall; S1B[i] = 2.6; S1T[i] = 3.4; M1[i] = M.siding; T1[i] = wall; });
    box3(50, 2.6, 69.8, 50.1, 2.76, 74.2, trim); box3(50, 0, 69.8, 50.1, 2.7, 70, trim); box3(50, 0, 74, 50.1, 2.7, 74.2, trim); box3(37.8, 3.4, 67.9, 50.2, 3.55, 76.2, f ? 0x3d6c86 : 0xa8503c);
    paintG(...[X(25), X(35), X(26), X(36)], M.pave, 0xffffff, ZN.lot); paintG(X(25), X(28), X(26), X(28), M.pave, 0xffffff, ZN.lot);      // driveway and front path
    // ---- cover
    for (const [x, z] of [[25, 30], [25, 31], [25, 32], [21, 22], [22, 22], [15, 29], [26, 24]]) solid(x, z, x, z, 1.15, M.hedge);
    for (const [x, z] of [[28, 31], [27, 22], [17, 21], [16, 23], [22, 39], [15, 34]]) crate(X(x), X(z));
    crateOn(X(27), X(22), 1.2); for (const [x, z] of [[29, 21], [30, 21], [17, 24], [26, 39]]) barrier(X(x), X(z));
    solid(15, 37, 16, 38, 2.5, M.siding, 0xd98a78); box3(29.8, 2.5, 73.8, 34.2, 2.66, 78.2, 0x6b4a40); box3(34, .1, 75, 34.06, 2, 76.4, 0x5c3a30);     // tool shed
    // vehicles: solid blocks here, proper models drawn on top
    area(28, 26, 28, 30, i => { LO[i] = 2.5; MLO[i] = M.none; }); area(25, 36, 26, 36, i => { LO[i] = 1.35; MLO[i] = M.none; });
    // dressing
    box3(53.7, 0, 38.5, 54, .1, 81.5, 0xd9d2c4); box3(35.96, F1, 51.96, 36, F1 + .05, 60, trim);
    // railings: what you see is what stops you. Runs along x or along z
    const fence = (x0, z0, x1, z1, y, c = trim) => { const n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) / .5); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n, t = k % 4 ? .025 : .05; box3(x - t, y, z - t, x + t, y + .95, z + t, c); } box3(Math.min(x0, x1) - .05, y + .9, Math.min(z0, z1) - .05, Math.max(x0, x1) + .05, y + .98, Math.max(z0, z1) + .05, c); rail(w(x0), w(z0), w(x1), w(z1), y); };
    fence(34.08, 52.08, 34.08, 60, F1); fence(34.08, 52.08, 36, 52.08, F1);        // balcony: the long side and the end
    fence(40.06, 56.3, 40.06, 64.06, F1, 0x8a5a3c); fence(38, 64.06, 40.06, 64.06, F1, 0x8a5a3c);   // upstairs, round the stairwell
    box3(40.6, 10, 60, 41.6, 11.6, 61, 0xa8503c); box3(40.5, 11.6, 59.9, 41.7, 11.75, 61.1, 0x6e3428);                                  // chimney
    box3(52.4, 0, 54.4, 52.5, 1.05, 54.5, 0x6b4a40); box3(52.25, 1.05, 54.2, 52.65, 1.35, 54.75, f ? 0xf4c75a : 0x7fd2c0);              // letter box
    box3(49.9, 2.55, 56.3, 51.4, 2.66, 57.7, trim); box3(51.3, 0, 56.35, 51.38, 2.55, 56.43, trim); box3(51.3, 0, 57.57, 51.38, 2.55, 57.65, trim); // porch
    box3(42, .84, 54.1, 43.9, .9, 55.9, 0xc4553c); for (const [a, b] of [[42.1, 54.2], [43.7, 54.2], [42.1, 55.7], [43.7, 55.7]]) box3(a, 0, b, a + .08, .84, b + .08, trim); // table
    box3(39, .005, 53, 45, .02, 57, f ? 0xe08a6a : 0x4f9c94); box3(40.5, 3.61, 61, 45.5, 3.63, 65, f ? 0xf0b84a : 0xc4553c);             // rugs
    box3(44.2, 3.6, 52.3, 45.9, 4.1, 55, trim); box3(44.2, 4.1, 52.3, 45.9, 4.2, 54.2, f ? 0xe08a6a : 0x4f9c94); box3(44.2, 3.6, 52.1, 45.9, 4.7, 52.3, 0x8a5a3c); // bed
    for (const [x, y, z, r] of [[51.6, 0, 55.2, 1.5], [38.9, 3.6, 52.7, .8], [42.9, 0, 52.7, 0], [33, 0, 49, 2.4], [45, 0, 71.5, 1.2], [39.2, 3.4, 70.5, 2.6], [51, 0, 45.6, .4], [34.7, 3.6, 57.3, -1.4]]) people.push([w(x), y, w(z), r + (f ? Math.PI : 0)]);
    inl.push({ x: w(43), z: w(57), ys: [C1 - .06, C2 - .06], r: 5 }, { x: w(43), z: w(71), ys: [2.84], r: 4 }, { x: w(43), z: w(63), ys: [C1 - .06, C2 - .06], r: 4 });
    pl.push({ x: w(43), y: 2.6, z: w(59), d: 13, i: .5 }, { x: w(43), y: 6, z: w(59), d: 13, i: .4 });
  }
  pl.push({ x: 60, y: -50, z: 60, d: 1, i: 0 });
}
const vehicleGeo = (() => {
  const X = new THREE.BoxGeometry(1, 1, 1), cy = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), H = Math.PI / 2, z3 = [0, 0, 0], K = 0x16181c, G = 0x2f4a56, Cr = 0xd8dde0, W = 0xfbf4e6, both = f => [...f(-1), ...f(1)];
  const wheels = (xs, zs, r) => xs.flatMap(x => zs.flatMap(z => [[cy(r, r, .26), [x, r, z], [0, 0, H], 1, K, 0], [cy(r * .5, r * .5, .28), [x, r, z], [0, 0, H], 1, Cr, 0]]));
  const bus = c => forge([[X, [0, 1.12, 0], z3, [1.92, 1.1, 9.8], c, 0], [X, [0, 2.02, 0], z3, [1.8, .72, 9.5], G, 0], [X, [0, 2.44, 0], z3, [1.92, .14, 9.8], W, 0], [X, [0, 1.62, 0], z3, [1.96, .1, 9.84], W, 0], [X, [0, .55, 0], z3, [1.7, .2, 9.6], K, 0], ...both(s => [...[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map(z => [X, [s * .92, 2.02, z], z3, [.07, .74, .16], c, 0]), [X, [s * .6, 1.05, 4.92], z3, [.3, .3, .06], 0xfff0b0, 1.2], [X, [s * .7, 1.1, -4.92], z3, [.24, .2, .06], 0xff3a2c, .8]]), [X, [0, .7, 4.95], z3, [1.94, .16, .12], Cr, 0], [X, [0, .7, -4.95], z3, [1.94, .16, .12], Cr, 0], [X, [0, 2.0, 4.78], z3, [1.6, .66, .05], 0x6f98a6, 0], [X, [0, 2.44, 4.92], z3, [1, .16, .05], 0x101010, 0], ...wheels([-.86, .86], [-3.1, 3.1], .48)]);
  const truck = c => forge([[X, [0, 1.62, -1.15], z3, [1.94, 1.76, 7.4], W, 0], [X, [0, 1.3, -1.15], z3, [1.97, .3, 7.42], c, 0], ...[-4, -2.4, -.8, .8, 2.2].map(z => [X, [0, 1.62, z - .3], z3, [1.98, 1.78, .06], 0xe4dccb, 0]), [X, [0, .62, 0], z3, [1.5, .2, 9.7], K, 0], [X, [0, 1.4, 3.5], z3, [1.86, 1.5, 1.6], c, 0], [X, [0, 1.8, 3.55], z3, [1.9, .55, 1.2], G, 0], [X, [0, 1.0, 4.5], z3, [1.5, .75, .9], c, 0], ...both(s => [[cy(.2, .2, .1), [s * .72, 1.0, 4.86], [H, 0, 0], 1, 0xfff0b0, 1.2], [X, [s * .78, .75, 4.4], z3, [.36, .3, 1], c, 0]]), [X, [0, .95, 4.97], z3, [.9, .5, .06], Cr, 0], [X, [0, .6, 4.98], z3, [1.94, .16, .12], Cr, 0], ...wheels([-.86, .86], [-3.4, -2.3, 3.9], .46)]);
  const car = c => forge([[X, [0, .62, 0], z3, [1.7, .46, 3.9], c, 0], [X, [0, .6, 0], z3, [1.74, .07, 3.92], Cr, 0], [X, [0, 1.06, -.15], z3, [1.4, .46, 1.7], G, 0], [X, [0, 1.31, -.15], z3, [1.44, .07, 1.62], W, 0], ...both(s => [[X, [s * .76, .95, -1.45], [-.16, 0, 0], [.09, .34, 1.1], c, 0], [cy(.05, .09, .2, 8), [s * .76, .95, -2.02], [-H, 0, 0], 1, 0xff3a2c, 1.4], [cy(.14, .14, .08), [s * .62, .72, 1.95], [H, 0, 0], 1, 0xfff0b0, 1], [X, [s * .68, 1.06, -.15], z3, [.05, .46, .1], c, 0]]), [X, [0, .44, 1.98], z3, [1.72, .14, .12], Cr, 0], [X, [0, .44, -1.98], z3, [1.72, .14, .12], Cr, 0], [X, [0, .66, 1.96], z3, [.9, .18, .05], Cr, 0], ...wheels([-.74, .74], [-1.25, 1.25], .33)]);
  return { bus, truck, car };
})();
const dummyGeo = (() => { const S = new THREE.SphereGeometry(1, 10, 8), cy = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 8), X = new THREE.BoxGeometry(1, 1, 1), z3 = [0, 0, 0], P = 0xf2cfae, both = f => [...f(-1), ...f(1)]; return forge([[S, [0, 1.62, 0], z3, [.12, .16, .13], P, 0], [cy(.05, .06, .12), [0, 1.44, 0], z3, 1, P, 0], [cy(.19, .13, .5), [0, 1.16, 0], z3, [1, 1, .65], P, 0], [cy(.13, .16, .18), [0, .84, 0], z3, [1, 1, .7], P, 0], [cy(.135, .135, .02), [0, .93, 0], z3, [1, 1, .7], 0x8a5a3c, 0], ...both(s => [[S, [s * .22, 1.36, 0], z3, .065, 0x8a5a3c, 0], [cy(.05, .04, .3), [s * .27, 1.2, 0], [0, 0, s * .28], 1, P, 0], [cy(.04, .03, .3), [s * .31, .96, .06], [-.35, 0, 0], 1, P, 0], [cy(.075, .05, .42), [s * .08, .58, 0], z3, 1, P, 0], [cy(.05, .035, .36), [s * .08, .2, 0], z3, 1, P, 0], [X, [s * .08, .03, .04], z3, [.08, .05, .2], P, 0]]), [cy(.24, .24, .02), [0, .01, 0], z3, 1, 0x4a4a4a, 0]]); })();
function dressTown(root) {
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color(), PI = Math.PI;
  const dm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .55, envMapIntensity: .5 }), TOWN.deco.length);
  TOWN.deco.forEach(([a, b, d, e, f, g, h], i) => { mtx.compose(p.set((a + e) / 2, (b + f) / 2, (d + g) / 2), q, sc.set(e - a, f - b, g - d)); dm.setMatrixAt(i, mtx); dm.setColorAt(i, c.setHex(h)); }); dm.castShadow = dm.receiveShadow = true; dm.frustumCulled = false; root.add(dm);
  const pp = new THREE.InstancedMesh(dummyGeo, propMat, TOWN.people.length); TOWN.people.forEach(([x, y, z, r], i) => { mtx.compose(p.set(x, y, z), q.setFromAxisAngle(sc.set(0, 1, 0), r), sc.set(1.05, 1.05, 1.05)); pp.setMatrixAt(i, mtx); }); pp.castShadow = true; pp.frustumCulled = false; root.add(pp);
  const put = (g, x, z, r) => { const m = new THREE.Mesh(g, propMat); m.position.set(x, 0, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; root.add(m); };
  put(vehicleGeo.bus(0xffb52a), 57, 57, PI); put(vehicleGeo.truck(0xd9503c), 63, 63, 0); put(vehicleGeo.car(0x35b3b8), 52, 73, PI / 2); put(vehicleGeo.car(0xe8604a), 68, 47, -PI / 2);
  // pitched roofs
  for (const f of [0, 1]) {
    const w = v => f ? 120 - v : v, x0 = 35.3, x1 = 50.7, zA = 49.3, zB = 68.7, y0 = 7.32, y1 = 11, xm = 43, P = [], tri = (...v) => { for (const [x, y, z] of v) P.push(w(x), y, w(z)); }, quad = (a, b, d, e) => { tri(a, b, d); tri(a, d, e); };
    quad([x0, y0, zB], [xm, y1, zB], [xm, y1, zA], [x0, y0, zA]); quad([xm, y1, zB], [x1, y0, zB], [x1, y0, zA], [xm, y1, zA]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, worldMat(f ? M.shingleB : M.shingleA)); m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; root.add(m);
    const T = new THREE.CylinderGeometry(1, 1, 1, 3), col = f ? 0x78c4b4 : 0xe6bb5c, gp = []; for (const z of [50, 68]) { const a = [[36, 7.3], [50, 7.3], [43, 10.65]].map(([x, y]) => [w(x), y, w(z)]); gp.push(...a[0], ...a[1], ...a[2]); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.computeVertexNormals(); const gm = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: col, roughness: .7, side: THREE.DoubleSide })); gm.receiveShadow = true; root.add(gm);
  }
  // outside the fence: endless sand, power poles, a water tower, the welcome boards
  const far = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ color: 0xb8925f, roughness: 1, envMapIntensity: .3 })); far.rotation.x = -PI / 2; far.position.set(60, -.04, 60); far.receiveShadow = true; root.add(far);
  const X = new THREE.BoxGeometry(1, 1, 1), cy = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0], Wd = 0x6e5140, parts = [];
  for (let k = 0; k < 6; k++) { const x = 98 + Math.sin(k) * 1.5, z = 6 + k * 21; parts.push([cy(.13, .18, 9, 7), [x, 4.5, z], z3, 1, Wd, 0], [X, [x, 8.3, z], z3, [2.6, .16, .16], Wd, 0], [X, [x, 7.4, z], z3, [1.8, .14, .14], Wd, 0]); }
  const tx = 22, tz = 26; parts.push([cy(3, 3, 3.6, 16), [tx, 11, tz], z3, 1, 0xe9ded0, 0], [cy(.2, 3.2, 1.5, 16), [tx, 13.5, tz], z3, 1, 0xc4553c, 0], [cy(3.03, 3.03, .7, 16), [tx, 11.2, tz], z3, 1, 0xc4553c, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [cy(.14, .16, 9.4, 6), [tx + a * 2.2, 4.7, tz + b * 2.2], [b * .06, 0, -a * .06], 1, 0x8b8f92, 0]));
  for (const [x, z, s] of [[24, 70, 1], [100, 52, 1.3], [34, 92, .9], [88, 26, 1.1], [18, 48, 1.2], [104, 84, 1]]) parts.push([cy(.24 * s, .28 * s, 3 * s, 8), [x, 1.5 * s, z], z3, 1, 0x5e8a58, 0], [cy(.15 * s, .15 * s, .9 * s, 7), [x + .55 * s, 1.5 * s, z], [0, 0, 1.57], 1, 0x5e8a58, 0], [cy(.15 * s, .15 * s, 1.1 * s, 7), [x + .95 * s, 2 * s, z], z3, 1, 0x5e8a58, 0]);
  const out = new THREE.Mesh(forge(parts), propMat); out.castShadow = true; out.frustumCulled = false; root.add(out);
  const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 400; const bt = new THREE.CanvasTexture(bc); bt.anisotropy = 4;
  const paint = () => { const g = bc.getContext('2d'); g.fillStyle = '#2f8f94'; g.fillRect(0, 0, 1024, 400); g.fillStyle = '#ffd36a'; g.beginPath(); g.arc(850, 330, 210, 0, 7); g.fill(); g.fillStyle = '#f6eedd'; g.fillRect(0, 316, 1024, 84); g.fillStyle = '#fff6e6'; g.textBaseline = 'middle'; g.font = "900 60px Anybody, 'Arial Black', sans-serif"; g.fillText('Welcome to', 56, 84, 600); g.font = "900 124px Anybody, 'Arial Black', sans-serif"; g.fillText('Fallout Lane', 52, 196, 920); g.fillStyle = '#7a2f22'; g.font = "800 46px Anybody, 'Arial Black', sans-serif"; g.fillText('Population: 0. Have a sunny day.', 56, 360, 900); bt.needsUpdate = true; };
  paint(); if (document.fonts && document.fonts.load) document.fonts.load('900 96px Anybody').then(paint, () => {});
  for (const [z, r] of [[34, 0], [86, PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.7), new THREE.MeshStandardMaterial({ map: bt, roughness: .6, envMapIntensity: .4 })); m.position.set(60, 5.6, z); m.rotation.y = r; root.add(m); const b = new THREE.Mesh(forge([[X, [0, 5.6, -.15], z3, [12.4, 5.1, .2], 0xf6eedd, 0], [cy(.16, .16, 6), [-4, 2, -.3], z3, 1, Wd, 0], [cy(.16, .16, 6), [4, 2, -.3], z3, 1, Wd, 0]]), propMat); b.position.set(60, 0, z); b.rotation.y = r; b.castShadow = true; root.add(b); }
  const fx = []; for (const L of TOWN.inl) for (const y of L.ys) fx.push([L.x, y, L.z]); const lm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.26, .26, .07, 14), new THREE.MeshBasicMaterial({ color: hot(0xffe2b0, 1.5) }), fx.length); q.identity(); fx.forEach(([x, y, z], i) => { mtx.makeTranslation(x, y, z); lm.setMatrixAt(i, mtx); }); lm.frustumCulled = false; root.add(lm);
}
function townLight() {
  const s = PX / CELL, w = W * PX;
  const t = canvasTex(w, w, g => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,196,60,.5)'; for (let z = 30; z < 92; z += 5) g.fillRect(59.9 * s, z * s, .22 * s, 2.6 * s); g.fillStyle = 'rgba(240,235,220,.3)'; for (const z of [41.4, 78]) for (let x = 55; x < 65; x += 1.6) g.fillRect(x * s, z * s, .8 * s, 1.7 * s);
    for (const L of TOWN.inl) { const gr = g.createRadialGradient(L.x * s, L.z * s, 0, L.x * s, L.z * s, L.r * s); gr.addColorStop(0, 'rgba(255,214,150,.28)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect((L.x - L.r) * s, (L.z - L.r) * s, L.r * 2 * s, L.r * 2 * s); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

