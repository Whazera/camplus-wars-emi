// ================= The grid =================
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
const GMAT = new Uint8Array(N), T0 = new Uint32Array(N), T1 = new Uint32Array(N), T2 = new Uint32Array(N);   // ground under props, and per-cell paint (0 = the material's own colour)
const CAP = new Float32Array(N);   // nobody can be higher than this in the cell: .1 makes a wall that can't be jumped over either. 0 for no limit
const M = { ground: 0, tiles: 1, concrete: 2, brick: 3, metal: 4, container: 5, barrier: 6, crate: 7, roof: 8, grate: 9, canal: 10, stone: 11, pipe: 12, none: 13, sand: 14, lawn: 15, siding: 16, fence: 17, pave: 18, hedge: 19, deck: 20, shingleA: 21, shingleB: 22, panel: 23, floor: 24, apron: 25, snow: 26, rock: 27 };
const ZN = { street: 0, plaza: 1, port: 2, hall: 3, flat: 4, scrub: 5, yard: 6, canal: 7, lot: 8, out: 9 };
const NB4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const cc = c => c * CELL + CELL / 2;
const has = v => v === v;

// Wipes the world clean before a map is built: level ground at height h, made of m, in a colour. Nobody walks on it and nothing
// appears there until a zone says so (ZN.out is out of bounds). At h = -4 there is no ground at all
function blankMap(h = 0, m = M.none, colour = 0xffffff, zn = ZN.out) {
  LO.fill(h); MLO.fill(m); GMAT.fill(m); T0.fill(colour); ZONE.fill(zn); for (const a of [S1B, S1T, S2B, S2T]) a.fill(NaN); for (const a of [RMP, R0, R1, M1, M2, T1, T2, CAP]) a.fill(0);
}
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
