// ================= High Tide =================
// A big motor yacht at anchor off a white town. Two cabins with an upper deck each, an open deck with a hot tub between them,
// an engine room underneath that links it all, and platforms at water level on both sides. The middle part is the same
// seen from either end (turned by 180 degrees); bow and stern differ.
const YT = { deco: [], inl: [], pl: [] }, YD = 3, YU = 6, SEA = -.35;   // main deck, upper deck, water level
function buildYachtMap() {
  LO.fill(-4); RMP.fill(0); for (const a of [S1B, S1T, S2B, S2T]) a.fill(NaN); MLO.fill(M.none); GMAT.fill(M.none); ZONE.fill(ZN.out); T0.fill(0xffffff); T1.fill(0); T2.fill(0); CAP.fill(0);
  const { deco, inl, pl } = YT, Wh = 0xb4bec2, Gr = 0x8b979c, Dk = 0x22323c, Na = 0x1d3a55, Go = 0xd9a441, Co = 0xe8604a, Te = 0x1f8f94, Ye = 0xffc629, Wd = 0x9a6a42, Cr = 0xcfc3aa;
  const d3 = (x0, y0, z0, x1, y1, z1, c, g) => deco.push([x0, y0, z0, x1, y1, z1, c, g || 0]);
  const S = (x0, y0, z0, x1, y1, z1, c) => { block(x0, z0, x1, z1, y0, y1); if (c !== undefined) d3(x0, y0, z0, x1, y1, z1, c); };
  const fence = (x0, z0, x1, z1, y) => { const L = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), n = Math.max(1, Math.round(L)); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; d3(x - .025, y, z - .025, x + .025, y + .95, z + .025, 0xcfd8dc); } for (const [h, t, c] of [[.92, .05, Wd], [.6, .015, 0xcfd8dc], [.3, .015, 0xcfd8dc]]) d3(Math.min(x0, x1) - t, y + h - t, Math.min(z0, z1) - t, Math.max(x0, x1) + t, y + h + t, Math.max(z0, z1) + t, c); rail(x0, z0, x1, z1, y); };
  const solid = (x0, z0, x1, z1, h, m = M.deck, t = 0xffffff) => rect(x0, z0, x1, z1, i => { LO[i] = h; MLO[i] = GMAT[i] = m; T0[i] = t; ZONE[i] = ZN.lot; });
  // ---- hull: a stepped bow, straight sides, stairs at the stern
  for (let k = 0; k < 5; k++) solid(14 + k, 29 - k, 14 + k, 30 + k, YD); solid(19, 24, 45, 35, YD);
  for (const [a, b] of [[24, 25], [34, 35]]) solid(46, a, 47, b, YD); ramp(46, 26, 47, 28, 3, YD, 0, M.deck); ramp(46, 31, 47, 33, 4, YD, 0, M.deck); rect(46, 26, 47, 33, i => { ZONE[i] = ZN.lot; T0[i] = 0xffffff; });
  solid(46, 29, 47, 30, 0); solid(48, 25, 49, 34, 0);
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const z = 60 + s * (2 + 2 * k), x = 28 + 2 * k; S(x, YD, Math.min(z, z - s * .16), x + 2, YD + 1, Math.max(z, z - s * .16)); if (k < 4) S(x + 1.84, YD, Math.min(z, z + s * 2), x + 2, YD + 1, Math.max(z, z + s * 2)); } S(28, YD, 58, 28.16, YD + 1, 62);
  // ---- below: the engine room, and a passage to a platform on each side
  const below = (x0, z0, x1, z1) => rect(x0, z0, x1, z1, i => { LO[i] = 0; MLO[i] = GMAT[i] = M.floor; ZONE[i] = ZN.flat; T0[i] = 0x9fb0b6; S1B[i] = 2.6; S1T[i] = YD; M1[i] = M.deck; T1[i] = 0xffffff; });
  below(27, 27, 35, 32); below(31, 24, 31, 26); below(31, 33, 31, 35);
  for (const f of [0, 1]) {
    const X = v => f ? 62 - v : v, Z = v => f ? 59 - v : v, w = v => f ? 126 - v : v, u = v => f ? 120 - v : v, D = d => f ? [0, 2, 1, 4, 3][d] : d, tone = f ? Te : Co, soft = f ? 0x2b7378 : 0xa8503f;
    const b3 = (x0, y0, z0, x1, y1, z1, c, g) => d3(Math.min(w(x0), w(x1)), y0, Math.min(u(z0), u(z1)), Math.max(w(x0), w(x1)), y1, Math.max(u(z0), u(z1)), c, g);
    const B3 = (x0, y0, z0, x1, y1, z1, c) => { block(Math.min(w(x0), w(x1)), Math.min(u(z0), u(z1)), Math.max(w(x0), w(x1)), Math.max(u(z0), u(z1)), y0, y1); if (c !== undefined) b3(x0, y0, z0, x1, y1, z1, c); };
    const area = (x0, z0, x1, z1, fn) => rect(X(x0), Z(z0), X(x1), Z(z1), fn), fnc = (x0, z0, x1, z1, y) => fence(w(x0), u(z0), w(x1), u(z1), y);
    const rmp = (x0, z0, x1, z1, d, a, b, m) => { const xa = Math.min(X(x0), X(x1)), xb = Math.max(X(x0), X(x1)), za = Math.min(Z(z0), Z(z1)), zb = Math.max(Z(z0), Z(z1)); ramp(xa, za, xb, zb, D(d), a, b, m); };
    // stairs down from the cabin into the engine room
    { const a = Math.min(X(26), X(26)), z0 = Math.min(Z(32), Z(33)), z1 = Math.max(Z(32), Z(33)); below(a, z0, a, z1); } rmp(22, 33, 25, 33, 2, 0, YD, M.deck); area(22, 33, 25, 33, i => { S1B[i] = S1T[i] = NaN; ZONE[i] = ZN.flat; T0[i] = 0xffffff; });
    fnc(44, 66, 52, 66, YD); fnc(52, 66, 52, 68, YD);
    // the cabin: two rooms with big windows, upper deck on top
    area(21, 26, 27, 33, i => { S2B[i] = 5.6; S2T[i] = YU; M2[i] = M.deck; T2[i] = 0xffffff; if (ZONE[i] !== ZN.flat) ZONE[i] = ZN.flat; });
    const wall = (ax, p, q0, q1, y, gaps, c, sill = 1, head = 2.15, top = 2.6) => {   // ax 'x': a wall along x at z = p
      const put = (a, b, y0, y1, k, sol) => { const r = ax === 'x' ? [a, y0, p - .07, b, y1, p + .07] : [p - .07, y0, a, p + .07, y1, b]; (sol ? B3 : b3)(...r, k); }; let a = q0;
      for (const [g0, g1] of [...gaps, [q1, q1]]) { if (g0 > a) { put(a, g0, y, y + sill, c, 1); put(a, g0, y + head, y + top, c, 1); for (let s = a; s <= g0 + .01; s += 2) put(Math.max(a, s - .09), Math.min(g0, s + .09), y + sill, y + head, c, 1); put(a, g0, y + sill, y + sill + .05, Go); } if (g1 > g0) put(g0, g1, y + 2.25, y + top, c, 1); a = g1; }
    };
    wall('z', 42, 52, 68, YD, [[58, 60]], Wh); wall('z', 56, 52, 68, YD, [[56, 58], [62, 64]], Wh); wall('x', 52, 42, 56, YD, [[44, 46]], Wh); wall('x', 68, 42, 56, YD, [[54, 56]], Wh);
    B3(49.93, YD, 52, 50.07, 5.6, 56, Cr); B3(49.93, YD, 60, 50.07, 5.6, 66, Cr); b3(49.93, 5.25, 56, 50.07, 5.6, 60, Cr);
    b3(41.7, 5.62, 51.7, 56.3, 5.98, 51.96, Wh); b3(41.7, 5.62, 68.04, 56.3, 5.98, 68.3, Wh); b3(41.7, 5.62, 51.7, 41.96, 5.98, 68.3, Wh); b3(56.04, 5.62, 51.7, 56.3, 5.98, 68.3, Wh); b3(41.66, 5.72, 51.66, 56.34, 5.78, 68.34, Go);
    b3(42.1, YD + .004, 52.1, 49.9, YD + .012, 66, soft); b3(42.1, 5.55, 52.1, 55.9, 5.6, 67.9, 0xe2e4de);
    // furniture: a sofa and a card table in one room, a long table or a piano in the other
    B3(46.2, YD, 53.7, 49.6, YD + .9, 54.3, tone); b3(46.1, YD, 53.2, 49.7, YD + .45, 54.8, tone); B3(43.4, YD, 61.6, 44.6, YD + .85, 62.4); b3(43, YD + .78, 61, 45, YD + .85, 63, 0x2f7d4f); b3(43.8, YD, 61.8, 44.2, YD + .78, 62.2, Dk); b3(42.95, YD + .72, 60.95, 45.05, YD + .78, 63.05, Wd);
    B3(52.2, YD, 57.6, 53.8, YD + 1.05, 60.4, f ? Dk : Wd); b3(52.1, YD + 1.05, 57.5, 53.9, YD + 1.12, 60.5, f ? 0x11181c : Cr); if (f) b3(52, YD + .7, 57.8, 52.3, YD + .78, 60.2, 0xffffff); else for (const z of [58, 59, 60]) b3(52.8, YD + 1.12, z - .15, 53.1, YD + 1.4, z + .15, [Co, Ye, 0x5a9a4a][z - 58]);
    B3(54.4, YD, 52.1, 55.9, YD + 1.9, 52.5, Wd); for (let k = 0; k < 4; k++) b3(54.5 + k * .35, YD + .95, 52.5, 54.7 + k * .35, YD + 1.35, 52.62, [Go, Te, Co, 0x5a9a4a][k]);
    // up top: a wheelhouse at the front, a bar at the back; the way up is outside
    rmp(18, 27, 20, 27, 1, YD, YU, M.deck); area(18, 27, 20, 27, i => { T0[i] = 0xffffff; });
    const P2 = f ? Te : Na; wall('z', 44.5, 56, 64, YU, [[60, 62]], Wh, .9, 1.95, 2.4); wall('z', 52, 56, 64, YU, [[58, 60]], Wh, .9, 1.95, 2.4); wall('x', 56, 44.5, 52, YU, [], Wh, .9, 1.95, 2.4); wall('x', 64, 44.5, 52, YU, [], Wh, .9, 1.95, 2.4);
    B3(43.8, YU + 2.4, 55.3, 52.8, YU + 2.6, 64.7, P2); b3(43.7, YU + 2.46, 55.2, 52.9, YU + 2.52, 64.8, Go);
    if (f) { B3(47, YU, 59.7, 50, YU + 1.05, 60.3, Wd); b3(46.9, YU + 1.05, 59.6, 50.1, YU + 1.12, 60.4, Cr); } else { B3(45, YU, 56.6, 45.7, YU + 1, 59.6, Dk); b3(45.1, YU + 1, 56.8, 45.6, YU + 1.05, 59.4, 0x4cff9a, .8); b3(47.4, YU, 57.6, 48, YU + .5, 58.2, Cr); b3(47.9, YU + .5, 57.6, 48, YU + 1.2, 58.2, Cr); }
    fnc(42.1, 52.1, 55.9, 52.1, YU); fnc(42.1, 67.9, 55.9, 67.9, YU); fnc(42.1, 52.1, 42.1, 54, YU); fnc(42.1, 56, 42.1, 67.9, YU); fnc(55.9, 52.1, 55.9, 66, YU);
    for (const z of [53.9, 65.9]) { B3(53.1, YU, z - .3, 55.3, YU + .55, z + .3); b3(53, YU + .3, z - .5, 55.4, YU + .45, z + .5, Cr); b3(53, YU + .45, z - .5, 53.6, YU + .62, z + .5, tone); }   // sun beds
    // a quick climb from the middle deck: two chests
    B3(58.2, YD, 66.2, 59.8, YD + 1.2, 67.8, Wd); b3(58.15, YD + 1.1, 66.15, 59.85, YD + 1.22, 67.85, Go); B3(56.2, YD, 66.2, 57.8, YD + 2.4, 67.8, Wd); b3(56.15, YD + 2.3, 66.15, 57.85, YD + 2.42, 67.85, Go);
    // platform at the water, with stairs up to the walkway
    area(26, 37, 36, 37, i => { LO[i] = 0; MLO[i] = GMAT[i] = M.deck; ZONE[i] = ZN.lot; }); area(30, 36, 36, 36, i => { LO[i] = 0; MLO[i] = GMAT[i] = M.deck; ZONE[i] = ZN.lot; }); rmp(26, 36, 29, 36, 2, 0, YD, M.deck); area(26, 36, 29, 36, i => { ZONE[i] = ZN.lot; T0[i] = 0xffffff; }); area(25, 36, 25, 36, i => { LO[i] = YD; MLO[i] = GMAT[i] = M.deck; ZONE[i] = ZN.lot; });
    fnc(50, 74, 52, 74, YD); fnc(50, 72, 50, 74, YD); fnc(38, 72, 50, 72, YD); fnc(52, 72, 92, 72, YD);
    B3(67.2, 0, 74.4, 69.4, 1.1, 75.6); b3(55, 0, 75.7, 56.2, .9, 75.95, Wh);
    // walkways: life rafts and deck boxes
    B3(42.4, YD, 70.1, 44.6, YD + 1, 71.7, Wh); b3(43.2, YD + .2, 70.05, 43.8, YD + 1.02, 71.75, tone); B3(53.6, YD, 49.7, 55.6, YD + .95, 50.3, Wd); B3(47.4, YD, 69.4, 49.2, YD + .9, 70.2, Cr);
    // engine room
    B3(56.4, 0, 58.1, 61.6, 1.7, 59.9, 0x5a6b73); b3(56.6, 1.7, 58.4, 61.4, 1.95, 59.6, tone); for (let k = 0; k < 5; k++) b3(56.8 + k * .95, .3, 58.05, 57.3 + k * .95, 1.4, 58.1, Dk); b3(56, 2.25, 58.6, 70, 2.45, 58.8, Go); b3(56, 2.3, 63.2, 70, 2.5, 63.4, 0x7f8b90);
    B3(54.2, 0, 54.2, 55.8, 1.6, 54.9, 0x5a6b73); b3(54.4, .9, 54.9, 55.6, 1.4, 54.95, 0x4cff9a, .5); B3(66.4, 0, 55.7, 69, 1, 56.3, Wd); B3(65.1, 0, 60, 65.5, 2.6, 60.4, Gr);
    inl.push({ x: w(46), z: u(59), ys: [5.52], r: 4.5 }, { x: w(53), z: u(61), ys: [5.52], r: 4.5 }, { x: w(59), z: u(56.5), ys: [2.54], r: 4.5 }, { x: w(53), z: u(65), ys: [2.54], r: 3 }, { x: w(63), z: u(69), ys: [2.54], r: 3 });
    pl.push({ x: w(49), y: 5, z: u(60), d: 13, i: .6 }, { x: w(59), y: 2.2, z: u(57), d: 13, i: .8 });
  }
  pl.push({ x: 63, y: 3.9, z: 60, d: 7, i: .5 });
  for (const s of [48, 72]) fence(92, s, 96, s, YD); fence(96, 48, 96, 52, YD); fence(96, 68, 96, 72, YD); fence(91.96, 52, 91.96, 68, YD); fence(38, 48, 38.01, 48, YD);
  // ---- hot tub in the middle: a rim you can hide behind, one step in
  for (const [a, b, c, e] of [[60.2, 57.2, 65.8, 57.8], [60.2, 62.2, 65.8, 62.8], [65.2, 57.8, 65.8, 60], [60.2, 60, 60.8, 62.2]]) { S(a, YD, b, c, YD + .95, e, Cr); d3(a - .06, YD + .95, b - .06, c + .06, YD + 1.02, e + .06, Wd); }
  d3(60.5, YD + .01, 57.6, 65.5, YD + .36, 62.4, 0x39c8d8, .35);
  // a bar with a roof on one side, parasols and loungers on the other
  S(59, YD, 53.7, 66.8, YD + 1.1, 54.3, Wd); d3(58.9, YD + 1.1, 53.55, 66.9, YD + 1.18, 54.45, Cr); for (const [x, z] of [[58.6, 51.6], [67.2, 51.6], [58.6, 54.6], [67.2, 54.6]]) S(x - .08, YD, z - .08, x + .08, YD + 2.6, z + .08, Wd); S(57.8, YD + 2.6, 50.9, 68, YD + 2.75, 55.4, Cr); d3(57.7, YD + 2.62, 50.8, 68.1, YD + 2.7, 55.5, Co); for (let k = 0; k < 6; k++) d3(60 + k * 1.1, YD + 1.18, 53.9, 60.18 + k * 1.1, YD + 1.55, 54.08, [Co, Te, Ye, 0x5a9a4a, Go, 0x7a3f6a][k]);
  for (const x of [62, 66.4]) { S(x - .9, YD, 65.7, x + .9, YD + .5, 66.3); d3(x - 1, YD + .28, 65.4, x + 1, YD + .42, 66.6, Cr); d3(x - 1, YD + .42, 65.4, x - .4, YD + .6, 66.6, Te); S(x - .05, YD, 64.75, x + .05, YD + 2.5, 64.85, Wh); }
  // ---- bow: winch, a sun pad; stern: a dining table; swim platform: two scooters stand here
  S(33.6, YD, 58.8, 36.4, YD + .6, 61.2, Cr); d3(33.5, YD, 58.7, 36.5, YD + .35, 61.3, Wh); d3(33.6, YD + .6, 58.8, 34.3, YD + .78, 61.2, Co); S(29.4, YD, 59.4, 30.6, YD + .7, 60.6, 0x5a6b73); S(37.6, YD, 64.2, 39.6, YD + 1.1, 65.6, Wh); d3(37.9, YD + 1.1, 64.4, 39.3, YD + 1.16, 65.4, Go); S(37.6, YD, 50.2, 39.4, YD + 1.1, 51.4, Wd);
  S(86.5, YD, 57.65, 89.5, YD + .85, 58.35); d3(86.2, YD + .78, 57.2, 89.8, YD + .86, 58.8, Wd); for (const x of [86.6, 89.2]) d3(x, YD, 57.8, x + .2, YD + .78, 58.2, Dk); S(84.6, YD, 63.7, 87, YD + .9, 64.3, Co); S(89.3, YD, 68.6, 90.9, YD + 1.2, 69.8, Wd); S(85.7, YD, 49.6, 87.9, YD + 1, 50.4, Wh);
  S(96.6, 0, 51.6, 97.6, 1, 54.2); S(96.6, 0, 65.8, 97.6, 1, 68.4);
  // clean panels over the inside of the hull below deck
  const lo = (x, z) => LO[z * W + x], isB = (x, z) => ZONE[z * W + x] === ZN.flat && has(S1B[z * W + x]) && lo(x, z) === 0;
  for (let z = 22; z <= 37; z++) for (let x = 20; x <= 42; x++) if (isB(x, z)) { const X = x * 2, Y = z * 2, c = 0xb7c2c6; if (lo(x - 1, z) === YD && !RMP[z * W + x - 1]) d3(X, 0, Y, X + .05, 2.6, Y + 2, c); if (lo(x + 1, z) === YD && !RMP[z * W + x + 1]) d3(X + 1.95, 0, Y, X + 2, 2.6, Y + 2, c); if (lo(x, z - 1) === YD && !RMP[(z - 1) * W + x]) d3(X, 0, Y, X + 2, 2.6, Y + .05, c); if (lo(x, z + 1) === YD && !RMP[(z + 1) * W + x]) d3(X, 0, Y + 1.95, X + 2, 2.6, Y + 2, c); d3(X, 2.55, Y, X + 2, 2.6, Y + 2, 0xa5b0b5); }
}
// the nearest dry place to climb back aboard
function ashore(x, z) { let best = -1, bd = 1e9; for (let n = 0; n < NN; n++) if (has(NH[n]) && NH[n] >= -.1 && NH[n] <= YD + .1) { const c = n / 3 | 0, d = Math.hypot(cc(c % W) - x, cc(c / W | 0) - z); if (d < bd) { bd = d; best = n; } } if (best < 0) return null; const c = best / 3 | 0; return { x: cc(c % W), z: cc(c / W | 0), y: NH[best] }; }
function splash(x, z) { if (MAPS[curMap].cliff) { _ab.set(x, -2.6, z); burst(_ab, 'wall', 12, 5); if (actx) noise(1500, 160, .3, .7, 'lowpass', 0, 1, .02); return; } _ab.set(x, .2, z); burst(_ab, 'arc', 16, 6); ring({ x, y: SEA + .06, z }, 2.2, 0xdff8ff, .7); if (actx) noise(2200, 240, .4, .5, 'lowpass', 0, 1, .02); }
const atSea = () => !!MAPS[curMap].sea, seaY = () => MAPS[curMap].cliff ? -3.4 : -1.1;
function overboard() { const P = player.pos, q = ashore(P.x, P.z); splash(P.x, P.z); if (!q) return; P.x = q.x; P.z = q.z; player.y = state.camY = q.y; player.vy = 0; showBanner(MAPS[curMap].cliff ? 'Long way down' : 'Overboard', '40 health lost'); bannerT = 1.2; hurtPlayer(40, null); }
const SEA_FRAG = `uniform float uT; uniform vec3 uSun; varying vec3 vW;
  float hull(vec2 p){ vec2 q=abs(p-vec2(66.,60.))-vec2(30.,12.); float a=length(max(q,0.))+min(max(q.x,q.y),0.); vec2 b=vec2(p.x-38.,abs(p.y-60.)); float bow=max((b.y-12.-b.x*1.)*.707,-(p.x-25.5)); return p.x<38.?max(bow,b.x):a; }
  float hgt(vec2 p){ return fbm(p*.16+vec2(uT*.05,uT*.03))*1.1+fbm(p*.55-vec2(uT*.09,-uT*.05))*.34+vn(p*2.2+uT*.6)*.05; }
  void main(){
    vec3 v=cameraPosition-vW; float dist=length(v); v/=dist; float k=smoothstep(130.,8.,dist);
    float e=.12+dist*.012, h=hgt(vW.xz); vec3 n=normalize(vec3(h-hgt(vW.xz+vec2(e,0.)),e*mix(3.2,1.25,k),h-hgt(vW.xz+vec2(0.,e))));
    float fr=.03+.97*pow(1.-max(dot(v,n),0.),5.); vec3 r=reflect(-v,n); r.y=abs(r.y);
    vec3 sky=mix(vec3(.74,.88,.93),vec3(.16,.46,.78),smoothstep(0.,.6,r.y));
    float shoal=smoothstep(-6.,-34.,vW.z)*.8+smoothstep(26.,0.,abs(hull(vW.xz)))*.12; float wv=smoothstep(.35,1.25,h);
    vec3 deep=mix(vec3(.004,.15,.27),vec3(.02,.42,.47),clamp(shoal+wv*.35,0.,1.));
    vec3 c=mix(deep,sky,fr*.85); c+=vec3(1.,.93,.75)*pow(max(dot(r,uSun),0.),420.)*6.*smoothstep(.2,.9,h);
    float d=hull(vW.xz), f=smoothstep(1.1,.0,d+(.5-fbm(vW.xz*1.3+uT*.12))*1.5)*step(-.4,d); f=max(f,smoothstep(1.02,1.2,h+vn(vW.xz*3.)*.12)*.5*k); c=mix(c,vec3(.9,.97,1.),clamp(f,0.,1.)*.8);
    c=mix(c,vec3(.72,.86,.91),smoothstep(70.,240.,dist)*.92); gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }`;
function dressYacht(root) {
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color(), PI = Math.PI, z3 = [0, 0, 0], X = new THREE.BoxGeometry(1, 1, 1), cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), Na = 0x1d3a55, Go = 0xd9a441, Wh = 0xb4bec2, Co = 0xe8604a, Te = 0x1f8f94, Cr = 0xcfc3aa, Wd = 0x9a6a42;
  for (const lit of [0, 1]) {
    const L = YT.deco.filter(d => !!d[7] === !!lit), dm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lit ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: .5, envMapIntensity: .55 }), L.length);
    L.forEach(([a, b, d, e, f, g, h, k], i) => { mtx.compose(p.set((a + e) / 2, (b + f) / 2, (d + g) / 2), q, sc.set(e - a, f - b, g - d)); dm.setMatrixAt(i, mtx); dm.setColorAt(i, lit ? c.setHex(h).multiplyScalar(.7 + k * .6) : c.setHex(h)); }); if (!lit) dm.castShadow = dm.receiveShadow = true; dm.frustumCulled = false; root.add(dm);
  }
  // sea
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({ uniforms: { tN: U.tN, uT: U.uT, uSun: { value: new THREE.Vector3(.44, .74, .51).normalize() } }, vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: GL_NOISE + SEA_FRAG }));
  sea.rotation.x = -PI / 2; sea.position.set(60, SEA, 60); sea.frustumCulled = false; root.add(sea);
  const parts = [], tri = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); return g; };
  const prism = (pts, y0, y1, col) => { let ar = 0; const n = pts.length; pts.forEach((a, i) => { const b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }); if (ar < 0) pts = pts.slice().reverse(); const g = []; for (let i = 1; i + 1 < n; i++) g.push([pts[0][0], y1, pts[0][1]], [pts[i + 1][0], y1, pts[i + 1][1]], [pts[i][0], y1, pts[i][1]]); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; g.push([a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], [a[0], y0, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]]); } parts.push([tri(g), z3, z3, 1, col, 0]); };
  // hull skin: navy with a gold line and a white rim; both sides have an opening at the engine room
  const line = [[25.4, 60], [28, 57.35], [36, 49.3], [37.8, 47.86]], bands = [[-1.4, 0, 0x7a2f2a], [0, 2.35, Na], [2.35, 2.45, Go], [2.45, 3.06, Wh]];
  for (const s of [-1, 1]) {
    const at = v => 60 + s * (60 - v), skin = (a, b, y0, y1, col) => { const A = [a[0], at(a[1])], B = [b[0], at(b[1])], g = [[A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y0, A[1]], [B[0], y1, B[1]], [A[0], y1, A[1]]]; parts.push([tri(s > 0 ? g : [g[0], g[2], g[1], g[3], g[5], g[4]]), z3, z3, 1, col, 0]); };
    for (const [y0, y1, col] of bands) { for (let i = 0; i + 1 < line.length; i++) skin(line[i], line[i + 1], y0, y1, col); for (const [a, b] of [[37.8, 62], [64, 96.12]]) { if (y0 < 0 && a < 60) { skin([a, 47.86], [96.12, 47.86], y0, y1, col); continue; } if (y0 >= 0) skin([a, 47.86], [b, 47.86], y0, y1, col); } if (y1 > 2.6) skin([62, 47.86], [64, 47.86], 2.6, y1, col); }
    for (let x = 41; x < 94; x += 3) if (Math.abs(x + .6 - 63) > 2.4) parts.push([X, [x + .6, 1.35, at(47.84)], z3, [1.3, .34, .06], 0x0b1820, 0]);
    for (let k = 0; k < 5; k++) { const x = 28 + 2 * k, z = 58 - 2 * k; prism([[x, at(z)], [x + 2, at(z)], [x + 2, at(z - 2.62 + (k > 3 ? .5 : 0))], [x, at(z - .65)]], 2.9, 4.0, Wh); prism([[x + .1, at(z - .1)], [x + 1.9, at(z - .1)], [x + 1.9, at(z - 2.2)], [x + .1, at(z - .6)]], 4.0, 4.08, Co); }
  }
  prism([[25.4, 60], [28, 57.35], [28, 62.65]], 2.6, 4.0, Wh); parts.push([X, [26.6, 4.7, 60], z3, [.05, 1.4, .05], Go, 0], [X, [26.95, 5.15, 60], z3, [.7, .45, .03], Co, 0]);
  parts.push([X, [96.06, 1.5, 50], z3, [.1, 3.1, 4.2], Wh, 0], [X, [96.06, 1.5, 70], z3, [.1, 3.1, 4.2], Wh, 0], [X, [92, 1.5, 60], z3, [.06, 3, 16], Wh, 0]);
  for (const [x0, z0, x1, z1] of [[96, 50, 100, 70], [52, 74, 74, 76], [52, 44, 74, 46]]) parts.push([X, [(x0 + x1) / 2, -.42, (z0 + z1) / 2], z3, [x1 - x0 + .12, .7, z1 - z0 + .12], Wh, 0]);
  // masts, a radar, two scooters and a dinghy
  parts.push([X, [48.3, 9.5, 60], z3, [.5, 2, 3.4], Wh, 0], [X, [48.3, 10.6, 60], z3, [.4, .22, 2.4], Co, 0], [cy(.05, .07, 4, 6), [48.3, 12, 60.8], z3, 1, 0xcfd8dc, 0], [new THREE.SphereGeometry(.55, 12, 8), [48.3, 10.9, 58.8], z3, 1, 0xf4f7f7, 0], [new THREE.SphereGeometry(.42, 12, 8), [78, 9.2, 60], z3, 1, 0xf4f7f7, 0], [cy(.05, .07, 3, 6), [78.6, 10, 61.2], z3, 1, 0xcfd8dc, 0]);
  const ski = (x, y, z, r, col) => { const a = Math.cos(r), b = Math.sin(r), at = (u, h, v) => [x + u * a + v * b, y + h, z - u * b + v * a]; parts.push([X, at(0, .32, 0), [0, r, 0], [2.3, .4, .85], col, 0], [X, at(.9, .5, 0), [0, r, -.35], [.9, .3, .7], 0xf4f7f7, 0], [X, at(-.35, .66, 0), [0, r, 0], [1.1, .3, .38], 0x16181c, 0], [X, at(.45, .86, 0), [0, r, .5], [.12, .5, .3], 0x16181c, 0], [X, at(.42, 1.04, 0), [0, r, 0], [.1, .08, .8], 0x16181c, 0]); };
  ski(97.1, 0, 52.9, PI / 2, Co); ski(97.1, 0, 67.1, -PI / 2, Te); ski(68.3, 0, 75, 0, 0xffc629); ski(57.7, 0, 45, PI, Co); ski(44, SEA - .2, 79, .5, Te);
  const boat = (x, z, r, s, col) => { const a = Math.cos(r), b = Math.sin(r), k = [[-3, -1.1], [1.6, -1.1], [3.6, 0], [1.6, 1.1], [-3, 1.1]].map(([u, v]) => [x + (u * a + v * b) * s, z + (-u * b + v * a) * s]); prism(k, SEA - .3, SEA + .75 * s, col); prism(k.map(([u, v]) => [x + (u - x) * .82, z + (v - z) * .78]), SEA + .75 * s, SEA + .8 * s, 0xc9a77c); };
  boat(48, 40, .1, 1, Cr); parts.push([X, [47.5, .75, 40], z3, [.7, .8, 1.3], 0x20303a, 0], [X, [45.2, .6, 40.3], z3, [.5, 1, .5], 0x16181c, 0]);
  // sails on the horizon
  for (const [x, z, s, r] of [[-20, 120, 1.6, .5], [150, 130, 1.3, 2.4], [30, 170, 1.8, .2], [170, 40, 1.5, 1.2], [-50, 40, 1.4, 2]]) { boat(x, z, r, s, 0xf4f7f7); const u = Math.cos(r), v = -Math.sin(r), P = (a, y) => [x + u * a * s, SEA + y * s, z + v * a * s], f = [P(-2.4, 1.3), P(.5, 1.3), P(.5, 9)], j = [P(.8, 1.3), P(3.2, 1.2), P(.7, 8)]; for (const t of [f, j]) parts.push([tri([...t, t[0], t[2], t[1]]), z3, z3, 1, 0xf7f2e6, 0]); parts.push([cy(.06, .08, 9.4, 6), P(.6, 4.8), z3, s, 0x8a6a4a, 0]); }
  // the coast: pale cliffs with sea caves, a white town on top, a lighthouse
  let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, rock = [0xd9cdb4, 0xcabb9e, 0xe2d8c3, 0xbfae90];
  for (let i = 0; i < 46; i++) { const x = -110 + i * 7.6, z = -46 - Math.sin(i * .37) * 12 - R() * 6, h = 11 + Math.sin(i * .5) * 3 + R() * 2.5, w = 9 + R() * 4; parts.push([X, [x, h / 2 - 1.2, z - 9], [0, (R() - .5) * .3, 0], [w, h, 22 + R() * 4], rock[i % 4], 0], [X, [x, h * .32 - 1, z + 2 + R()], [0, (R() - .5) * .5, 0], [w * .7, h * .62, 4], rock[(i + 1) % 4], 0]); if (i % 5 === 2) parts.push([X, [x + 1, 1.4, z + 4.1], z3, [3.2, 4, .4], 0x3a4a4a, 0]); if (i % 3 === 0) parts.push([X, [x, h - 1, z - 8], z3, [w + 1, .7, 20], 0x7f9a5c, 0]);
    if (i > 8 && i < 38) for (let k = 0; k < 4; k++) { const hh = 3 + R() * 5.5, bw = 3.2 + R() * 2.6, bx = x + (R() - .5) * 6, bz = z - 1 - k * 4.2 - R() * 2, by = h - 1.2; parts.push([X, [bx, by + hh / 2, bz], z3, [bw, hh, bw], [0xf6f1e6, 0xefe6d4, 0xfaf7f0, 0xe9d9be][R() * 4 | 0], 0]); for (let t = 0; t < 2; t++) for (let y = 1.1; y < hh - .6; y += 1.7) parts.push([X, [bx + (t - .5) * bw * .5, by + y, bz + bw / 2 + .03], z3, [.6, .9, .06], R() < .4 ? 0x3f7f9a : 0x44555c, 0]); if (R() < .3) parts.push([X, [bx, by + hh + .1, bz], z3, [bw + .3, .25, bw + .3], 0xc4694a, 0]); } }
  parts.push([cy(1.5, 2.1, 17, 14), [128, 15, -40], z3, 1, 0xf6f1e6, 0], [cy(1.75, 1.95, 3, 14), [128, 14, -40], z3, 1, Co, 0], [cy(1.2, 1.2, 2.2, 10), [128, 24.6, -40], z3, 1, 0x2a4a56, 0], [cy(.2, 1.5, 1.4, 10), [128, 26.4, -40], z3, 1, Co, 0], [X, [128, 3, -42], z3, [18, 9, 16], rock[0], 0], [cy(2.4, 2.8, 12, 12), [58, 18, -58], z3, 1, 0xefe6d4, 0], [new THREE.SphereGeometry(2.5, 14, 8), [58, 24, -58], z3, 1, 0x3f8f94, 0]);
  const out = new THREE.Mesh(forge(parts), propMat); out.castShadow = out.receiveShadow = true; out.frustumCulled = false; root.add(out);
  // names and lights
  const plate = (txt, w, h, fg) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; const go = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${h * .78}px Anybody, 'Arial Black', sans-serif`; g.fillText(txt, w / 2, h / 2 + h * .04, w - 20); t.needsUpdate = true; }; go(); if (document.fonts && document.fonts.load) document.fonts.load('900 96px Anybody').then(go, () => {}); return t; };
  const put = (t, x, y, z, w, h, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, z); m.rotation.y = r; root.add(m); };
  const nm = plate('Polenta Royale', 1024, 128, '#d9a441'); put(nm, 46, 1.95, 47.8, 9, 1.1, PI); put(nm, 46, 1.95, 72.2, 9, 1.1, 0); put(plate('Polenta Royale', 1024, 128, '#1d3a55'), 92.06, 1.95, 60, 3.8, .5, PI / 2); put(plate('Bar', 256, 96, '#f0e6d2'), 63, 5.68, 55.52, 1.6, .5, 0);
  const bulbs = []; for (const z of [54.5, 65.5]) for (let k = 0; k <= 14; k++) { const u = k / 14; bulbs.push([56.2 + u * 13.6, 8 - Math.sin(u * PI) * 1.1, z]); } for (const L of YT.inl) for (const y of L.ys) bulbs.push([L.x, y, L.z, 1]);
  const lm = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: hot(0xffe2b0, 1.8) }), bulbs.length); bulbs.forEach(([x, y, z, b], i) => { mtx.compose(p.set(x, y, z), q, sc.setScalar(b ? 1 : 1)); if (b) mtx.compose(p.set(x, y, z), q, sc.set(3.4, .5, 3.4)); lm.setMatrixAt(i, mtx); }); lm.frustumCulled = false; root.add(lm);
  // parasols and flags that stir in the wind
  const cone = new THREE.Mesh(forge([[new THREE.ConeGeometry(1.7, .6, 8), [62, 5.75, 64.8], z3, 1, Co, 0], [new THREE.ConeGeometry(1.7, .6, 8), [66.4, 5.75, 64.8], z3, 1, 0xffc629, 0]]), propMat); cone.castShadow = true; root.add(cone);
}
function yachtLight() {
  const s = PX / CELL, w = W * PX, t = canvasTex(w, w, g => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); for (const L of YT.inl) if (L.ys[0] < 3) { const gr = g.createRadialGradient(L.x * s, L.z * s, 0, L.x * s, L.z * s, L.r * s); gr.addColorStop(0, 'rgba(255,220,170,.4)'); gr.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = gr; g.fillRect((L.x - L.r) * s, (L.z - L.r) * s, L.r * 2 * s, L.r * 2 * s); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

