// ================= Map =================
// The world is a grid of 2 m cells. Each cell holds up to three solid pieces: a column rising from underground to
// LO (ground, wall, platform, or a ramp whose top slopes across the cell) and up to two floating slabs [bottom, top]
// (ceilings, upper floors, roofs, door lintels, bridge decks, pipes). Anything you can stand on is the top of one of
// those pieces, which is what gives buildings interiors, upper floors and walkable roofs.
const CELL = 2, EYE = 1.6, PR = 0.35, STEP = 0.55, BODY = 1.7, CROUCH_BODY = 1.0, EBODY = 1.9, BASE = -4;
const W = 60, H = 60, N = W * H;
const LO = new Float32Array(N), RMP = new Int8Array(N), R0 = new Float32Array(N), R1 = new Float32Array(N);
const S1B = new Float32Array(N).fill(NaN), S1T = new Float32Array(N).fill(NaN);
const S2B = new Float32Array(N).fill(NaN), S2T = new Float32Array(N).fill(NaN);
const MLO = new Uint8Array(N), M1 = new Uint8Array(N), M2 = new Uint8Array(N), ZONE = new Uint8Array(N);
const GMAT = new Uint8Array(N), T0 = new Uint32Array(N), T1 = new Uint32Array(N), T2 = new Uint32Array(N), CAP = new Float32Array(N);   // ground under props, and per-cell paint (0 = the material's own colour)
const M = { ground: 0, tiles: 1, concrete: 2, brick: 3, metal: 4, container: 5, barrier: 6, crate: 7, roof: 8, grate: 9, canal: 10, stone: 11, pipe: 12, none: 13, sand: 14, lawn: 15, siding: 16, fence: 17, pave: 18, hedge: 19, deck: 20, shingleA: 21, shingleB: 22, panel: 23, floor: 24, apron: 25, snow: 26, rock: 27 };
const ZN = { street: 0, plaza: 1, port: 2, hall: 3, flat: 4, scrub: 5, yard: 6, canal: 7, lot: 8, out: 9 };
const NB4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const cc = c => c * CELL + CELL / 2;
const has = v => v === v;
const INLIGHTS = [];  // ceiling lights indoors: { x, z, ys: fixture heights, r: pool radius }
const PLIGHTS = [];   // real point lights in the biggest rooms
const XLAMPS = [];    // hand-placed street lamps { cx, cz, a, b, y }; (a, b) points at what the lamp is fixed to

function rect(x0, z0, x1, z1, f) {
  for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++)
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++)
      if (x >= 0 && z >= 0 && x < W && z < H) f(z * W + x, x, z);
}
function col(x0, z0, x1, z1, h, m) { rect(x0, z0, x1, z1, i => { LO[i] = h; MLO[i] = m; RMP[i] = 0; }); }
function slab(x0, z0, x1, z1, b, t, m, which = 1) {
  rect(x0, z0, x1, z1, i => { if (which === 1) { S1B[i] = b; S1T[i] = t; M1[i] = m; } else { S2B[i] = b; S2T[i] = t; M2[i] = m; } });
}
function noSlab(x0, z0, x1, z1, which = 0) {
  rect(x0, z0, x1, z1, i => { if (which !== 2) S1B[i] = S1T[i] = NaN; if (which !== 1) S2B[i] = S2T[i] = NaN; });
}
function zone(x0, z0, x1, z1, zn) { rect(x0, z0, x1, z1, i => { ZONE[i] = zn; }); }
// a run of ramp cells: dir 1 runs +x, 2 runs -x, 3 runs +z, 4 runs -z; height goes from hA to hB along the run
function ramp(x0, z0, x1, z1, dir, hA, hB, m) {
  const len = dir <= 2 ? x1 - x0 + 1 : z1 - z0 + 1;
  rect(x0, z0, x1, z1, (i, x, z) => {
    const k = dir === 1 ? x - x0 : dir === 2 ? x1 - x : dir === 3 ? z - z0 : z1 - z;
    R0[i] = hA + (hB - hA) * k / len; R1[i] = hA + (hB - hA) * (k + 1) / len;
    RMP[i] = dir; LO[i] = Math.max(R0[i], R1[i]); MLO[i] = m;
  });
}
// a hole through a wall: solid up to `sill`, open up to `top`, solid again up to `wallTop`
function opening(x0, z0, x1, z1, sill, top, wallTop, m, zn) {
  rect(x0, z0, x1, z1, i => {
    LO[i] = sill; MLO[i] = sill > 0 ? m : (zn === ZN.flat ? M.tiles : M.ground); RMP[i] = 0;
    S1B[i] = top; S1T[i] = wallTop; M1[i] = m; S2B[i] = S2T[i] = NaN;
    if (zn !== undefined) ZONE[i] = zn;
  });
}
const crate = (x, z) => col(x, z, x, z, 1.2, M.crate);
const crateOn = (x, z, base) => slab(x, z, x, z, base, base + 1.2, M.crate);
const barrier = (x, z) => col(x, z, x, z, 1.05, M.barrier);
const cont = (x0, z0, x1, z1) => col(x0, z0, x1, z1, 2.6, M.container);
const stack = (x0, z0, x1, z1) => slab(x0, z0, x1, z1, 2.6, 5.2, M.container);

(function buildMap() {
  col(0, 0, W - 1, 0, 10, M.concrete); col(0, H - 1, W - 1, H - 1, 10, M.concrete);
  col(0, 0, 0, H - 1, 10, M.concrete); col(W - 1, 0, W - 1, H - 1, 10, M.concrete);
  zone(1, 22, 20, 58, ZN.port); zone(22, 22, 38, 36, ZN.plaza); zone(34, 18, 58, 23, ZN.yard);
  zone(21, 43, 37, 58, ZN.lot); zone(38, 43, 58, 58, ZN.scrub); zone(50, 24, 58, 40, ZN.scrub);

  // ---- Warehouse (north-west): one big hall, a mezzanine, a loading door, and a roof reached by the outside stairs
  col(3, 3, 24, 18, 8.8, M.metal);
  col(4, 4, 23, 17, 0, M.ground); zone(4, 4, 23, 17, ZN.hall);
  slab(4, 4, 23, 17, 7.2, 7.8, M.roof, 2);
  slab(4, 4, 23, 7, 3.0, 3.4, M.grate);                       // mezzanine
  ramp(20, 8, 21, 11, 4, 0, 3.4, M.grate);                    // stairs up to it
  crate(6, 9); crate(6, 8); crateOn(6, 8, 1.2);               // ...or jump up the crates
  opening(8, 18, 11, 18, 0, 4.2, 8.8, M.metal, ZN.hall);      // loading door
  opening(12, 3, 12, 3, 0, 2.6, 8.8, M.metal, ZN.hall);       // back door
  opening(3, 12, 3, 12, 0, 2.6, 8.8, M.metal, ZN.hall);       // side door
  opening(3, 5, 3, 6, 4.2, 6.0, 8.8, M.metal);                // windows off the mezzanine: jump out
  for (const x of [14, 16, 18, 20, 22]) opening(x, 18, x, 18, 4.6, 6.2, 8.8, M.metal);
  col(24, 4, 24, 5, 7.8, M.metal);                            // gap in the parapet where the stairs arrive
  for (const [x, z] of [[7, 11], [8, 11], [7, 12], [14, 13], [15, 13], [11, 16], [17, 9], [5, 15]]) crate(x, z);
  cont(9, 14, 11, 14);
  col(12, 11, 16, 11, 2.8, M.metal); col(15, 15, 19, 15, 2.8, M.metal);   // shelving
  INLIGHTS.push({ x: cc(8), z: cc(12), ys: [6.7], r: 7 }, { x: cc(15), z: cc(13), ys: [6.7], r: 7 }, { x: cc(20), z: cc(14), ys: [6.7], r: 6 },
    { x: cc(10), z: cc(5.5), ys: [2.94], r: 4 }, { x: cc(17), z: cc(5.5), ys: [2.94], r: 4 });
  PLIGHTS.push({ x: cc(9), y: 6.2, z: cc(12), d: 20, i: 1.7 }, { x: cc(18), y: 6.2, z: cc(13), d: 20, i: 1.7 }, { x: cc(14), y: 2.6, z: cc(5.5), d: 12, i: 1.0 });
  // outside stairs to the roof, and a skybridge across the street to the apartment roof
  ramp(25, 13, 26, 17, 4, 0, 4.0, M.concrete);
  col(25, 11, 26, 12, 4.0, M.concrete);
  ramp(25, 6, 26, 10, 4, 4.0, 7.8, M.concrete);
  col(25, 4, 26, 5, 7.8, M.concrete);
  slab(27, 5, 35, 5, 7.4, 7.8, M.grate);

  // ---- Apartment block (north-east): two floors of rooms off a corridor, stairs inside, a hatch to the roof
  const AF = 3.6, AT = 4.0, ARB = 7.6, ART = 8.0, APAR = 9.0;
  col(36, 4, 55, 17, APAR, M.brick);
  rect(37, 5, 54, 16, i => { LO[i] = 0; MLO[i] = M.tiles; ZONE[i] = ZN.flat; S1B[i] = AF; S1T[i] = AT; M1[i] = M.tiles; S2B[i] = ARB; S2T[i] = ART; M2[i] = M.roof; });
  const wallIn = (x0, z0, x1, z1) => { col(x0, z0, x1, z1, ART, M.brick); noSlab(x0, z0, x1, z1); };
  wallIn(37, 9, 54, 9); wallIn(37, 12, 54, 12);
  wallIn(43, 5, 43, 8); wallIn(49, 5, 49, 8); wallIn(43, 13, 43, 16); wallIn(49, 13, 49, 16);
  const door2 = (x, z) => rect(x, z, x, z, i => { LO[i] = 0; MLO[i] = M.tiles; ZONE[i] = ZN.flat; S1B[i] = 2.6; S1T[i] = AT; M1[i] = M.brick; S2B[i] = AT + 2.6; S2T[i] = ART; M2[i] = M.brick; });
  for (const [x, z] of [[40, 9], [46, 9], [52, 9], [39, 12], [46, 12], [51, 12]]) door2(x, z);
  const win2 = (x, z) => rect(x, z, x, z, i => { LO[i] = 1.0; MLO[i] = M.brick; S1B[i] = 2.8; S1T[i] = AT + 1.0; M1[i] = M.brick; S2B[i] = AT + 2.8; S2T[i] = APAR; M2[i] = M.brick; });
  for (const x of [39, 41, 45, 47]) win2(x, 4);
  for (const x of [39, 41, 44, 48, 51, 53]) win2(x, 17);
  for (const z of [7, 8, 14, 15]) { win2(36, z); win2(55, z); }
  const entry = (x, z) => rect(x, z, x, z, i => { LO[i] = 0; MLO[i] = M.tiles; ZONE[i] = ZN.flat; S1B[i] = 2.6; S1T[i] = AT + 1.0; M1[i] = M.brick; S2B[i] = AT + 2.8; S2T[i] = APAR; M2[i] = M.brick; });
  for (const [x, z] of [[36, 10], [36, 11], [55, 10], [55, 11], [46, 17]]) entry(x, z);
  ramp(38, 15, 41, 16, 1, 0, AT, M.grate); noSlab(38, 15, 41, 16, 1);     // stairs to the upper floor
  ramp(50, 5, 53, 6, 2, AT, ART, M.grate); noSlab(50, 5, 53, 6);         // stairs up through the roof hatch
  col(36, 5, 36, 5, ART, M.brick);                                       // where the skybridge lands
  for (const [x, z] of [[40, 7], [46, 7], [52, 8], [40, 13.5], [46, 14.5], [52, 14.5], [40, 10.5], [46, 10.5], [52, 10.5]])
    INLIGHTS.push({ x: cc(x), z: cc(z), ys: [AF - 0.06, ARB - 0.06], r: 3.6 });
  PLIGHTS.push({ x: cc(46), y: 3.0, z: cc(10.5), d: 14, i: 1.4 }, { x: cc(46), y: 7.0, z: cc(10.5), d: 14, i: 1.4 });

  // ---- Plaza: a raised stage with a pavilion whose roof you can climb onto
  col(27, 27, 32, 32, 1.2, M.stone);
  ramp(29, 25, 30, 26, 3, 0, 1.2, M.stone); ramp(29, 33, 30, 34, 4, 0, 1.2, M.stone);
  slab(28, 28, 31, 31, 4.2, 4.6, M.stone);
  for (const [x, z] of [[28, 28], [31, 28], [28, 31], [31, 31]]) { col(x, z, x, z, 4.6, M.stone); noSlab(x, z, x, z); }
  col(29, 29, 30, 30, 2.2, M.stone);                                     // statue plinth
  col(32, 29, 32, 29, 2.4, M.stone); col(32, 30, 32, 30, 3.5, M.stone);  // steps up to the pavilion roof
  for (const [x, z] of [[27, 27], [32, 27], [27, 32], [32, 32]]) col(x, z, x, z, 2.0, M.concrete);
  for (const [x, z] of [[24, 24], [25, 24], [34, 24], [35, 24], [24, 35], [25, 35], [34, 35], [35, 35], [23, 29], [23, 30], [36, 29], [36, 30]]) barrier(x, z);
  XLAMPS.push({ cx: 26, cz: 25, a: -1, b: 0, y: 0 }, { cx: 33, cz: 25, a: 1, b: 0, y: 0 }, { cx: 26, cz: 34, a: -1, b: 0, y: 0 }, { cx: 33, cz: 34, a: 1, b: 0, y: 0 });

  // ---- Overpass: walk along the top or underneath it
  ramp(2, 41, 7, 42, 1, 0, 5.2, M.concrete);
  slab(8, 41, 50, 42, 4.6, 5.2, M.concrete);
  ramp(51, 41, 56, 42, 2, 0, 5.2, M.concrete);
  for (const [x, z] of [[14, 41], [22, 42], [30, 41], [38, 42], [43, 41]]) { col(x, z, x, z, 5.2, M.concrete); noSlab(x, z, x, z); }
  for (const [x, z] of [[19, 41], [26, 42], [34, 41], [40, 42]]) slab(x, z, x, z, 5.2, 6.25, M.barrier, 2);
  for (const x of [11, 25, 36, 48]) XLAMPS.push({ cx: x, cz: 41, a: 0, b: -1, y: 5.2 });

  // ---- Canal (east): sunken channel with footbridges, a pipe overhead, and steps back up
  col(45, 24, 45, 58, 0, M.concrete); col(49, 24, 49, 58, 0, M.concrete);
  col(46, 26, 48, 58, -2.6, M.canal); zone(46, 24, 48, 58, ZN.canal);
  ramp(46, 24, 48, 25, 3, 0, -2.6, M.canal);
  slab(46, 30, 48, 31, -0.5, 0, M.grate); slab(46, 52, 48, 53, -0.5, 0, M.grate);
  ramp(46, 44, 46, 46, 4, -2.6, 0, M.canal);
  slab(46, 36, 48, 36, -0.5, 0, M.pipe);

  // ---- Lookout tower (south-east): jump up the blocks
  col(53, 30, 55, 32, 7.2, M.concrete);
  for (const [x, z] of [[53, 30], [55, 30], [55, 32]]) slab(x, z, x, z, 7.2, 8.25, M.barrier);
  crate(51, 35); col(52, 35, 52, 35, 2.4, M.metal); col(53, 35, 53, 35, 3.6, M.metal); col(53, 34, 53, 34, 4.8, M.metal); col(53, 33, 53, 33, 6.0, M.metal);

  // ---- Ruins, a shed you can climb onto, wrecked cars, street clutter
  col(39, 47, 44, 47, 3.0, M.brick); opening(41, 47, 41, 47, 0, 2.4, 3.0, M.brick); opening(43, 47, 43, 47, 1.0, 2.4, 3.0, M.brick);
  col(39, 52, 43, 56, 3.2, M.brick); col(40, 53, 42, 55, 0, M.ground); zone(40, 53, 42, 55, ZN.hall); slab(40, 53, 42, 55, 2.8, 3.2, M.roof);
  opening(41, 52, 41, 52, 0, 2.4, 3.2, M.brick, ZN.hall); opening(43, 54, 43, 54, 1.0, 2.2, 3.2, M.brick);
  crate(44, 55); crate(44, 54); crateOn(44, 54, 1.2);
  INLIGHTS.push({ x: cc(41), z: cc(54), ys: [2.74], r: 3 });
  for (const [x0, z0, x1, z1] of [[24, 46, 24, 47], [28, 50, 29, 50], [33, 46, 33, 47], [26, 54, 27, 54], [35, 53, 35, 54], [52, 50, 52, 51]]) col(x0, z0, x1, z1, 1.4, M.metal);
  for (const [x, z] of [[52, 47], [54, 53], [57, 45], [40, 38], [41, 38], [42, 33], [40, 28], [41, 28], [38, 20], [39, 20], [44, 21], [50, 20], [51, 20], [30, 9], [31, 9], [28, 15], [33, 18], [22, 20], [23, 20]]) barrier(x, z);
  col(55, 19, 56, 20, 3.0, M.metal);
  XLAMPS.push({ cx: 30, cz: 44, a: 0, b: -1, y: 0 }, { cx: 25, cz: 51, a: 0, b: -1, y: 0 }, { cx: 34, cz: 51, a: 0, b: -1, y: 0 });

  // ---- Container port (west and south-west): climb the stacks, walk under the pipe rack
  cont(3, 24, 8, 24); stack(4, 24, 6, 24); crate(9, 24); crateOn(7, 24, 2.6);
  cont(12, 23, 14, 23);
  cont(3, 28, 5, 29);
  cont(9, 27, 14, 27); stack(11, 27, 12, 27); crate(15, 27); crateOn(13, 27, 2.6);
  cont(17, 24, 19, 24); cont(18, 25, 18, 29);
  cont(8, 31, 10, 32);
  cont(13, 32, 18, 32); stack(15, 32, 16, 32); crate(19, 32); crateOn(17, 32, 2.6);
  cont(3, 35, 8, 35); crate(9, 35);
  for (const [x, z] of [[11, 25], [6, 26], [15, 29], [11, 34], [14, 36]]) crate(x, z);
  slab(1, 38, 6, 38, 2.2, 2.7, M.pipe); col(7, 38, 7, 38, 2.7, M.metal);
  cont(4, 46, 9, 46); stack(5, 46, 7, 46); crate(10, 46); crateOn(8, 46, 2.6); cont(4, 47, 6, 47);
  cont(12, 49, 17, 49); stack(13, 49, 15, 49); crate(18, 49); crateOn(16, 49, 2.6);
  cont(3, 52, 5, 52); cont(9, 53, 11, 53); cont(16, 45, 18, 45); cont(17, 46, 18, 47); cont(13, 55, 18, 55);
  for (const [x, z] of [[11, 51], [7, 50], [15, 52], [19, 53], [3, 56]]) crate(x, z);
  XLAMPS.push({ cx: 12, cz: 30, a: 0, b: -1, y: 0 }, { cx: 6, cz: 32, a: 0, b: 1, y: 0 }, { cx: 12, cz: 47, a: 0, b: -1, y: 0 }, { cx: 8, cz: 55, a: 0, b: -1, y: 0 });
})();
const SPAWN = { x: 30, z: 23 };

