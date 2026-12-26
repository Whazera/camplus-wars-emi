// ---- navigation for the drones: a node per walkable surface, edges for steps, ramps and drops
const NN = N * 3;
const NH = new Float32Array(NN).fill(NaN);
const navDist = new Int32Array(NN).fill(-1), FQ = new Int32Array(NN);
let FS, FW, RS, RV;
const SPAWN_NODES = [];
function topOf(i, l) { return l === 0 ? LO[i] : l === 1 ? S1T[i] : S2T[i]; }
function ceilOf(i, l) {
  if (l === 0) return has(S1B[i]) ? S1B[i] : has(S2B[i]) ? S2B[i] : Infinity;
  if (l === 1) return has(S2B[i]) ? S2B[i] : Infinity;
  return Infinity;
}
function surfL(i, l, x, z) { return l === 0 ? loAt(i, x, z) : l === 1 ? S1T[i] : S2T[i]; }
function cellFree(i, y0, y1, x, z) { return loAt(i, x, z) <= y0 && !(S1B[i] < y1 && S1T[i] > y0) && !(S2B[i] < y1 && S2T[i] > y0); }
function levelOf(i, y) {
  if (has(S2T[i]) && y >= S2T[i] - 0.35) return 2;
  if (has(S1T[i]) && y >= S1T[i] - 0.35) return 1;
  return 0;
}
function buildGraph() {
  NH.fill(NaN); SPAWN_NODES.length = 0;
  for (let i = 0; i < N; i++) {
    const x = i % W, z = (i / W) | 0;
    if (x === 0 || z === 0 || x === W - 1 || z === H - 1 || ZONE[i] === ZN.out) continue;
    for (let l = 0; l < 3; l++) {
      const t = topOf(i, l); if (l === 0 && t <= -3.9) continue;   // thin air
      if (!has(t) || t > 9.5 || (CAP[i] && t + EBODY > CAP[i]) || ceilOf(i, l) - t < EBODY) continue;
      const h0 = l === 0 ? loAt(i, cc(x), cc(z)) : t; if (railAt(cc(x), cc(z), h0, .36, EBODY)) continue;   // furniture in the way
      NH[i * 3 + l] = h0;
    }
  }
  const fl = [], rev = [];
  for (let n = 0; n < NN; n++) rev.push([]);
  FS = new Int32Array(NN + 1);
  for (let n = 0; n < NN; n++) {
    FS[n] = fl.length;
    if (!has(NH[n])) continue;
    const i = (n / 3) | 0, l = n % 3, x = i % W, z = (i / W) | 0;
    for (const [ox, oz] of NB4) {
      const j = i + oz * W + ox;
      const bx = ox ? (x + (ox > 0 ? 1 : 0)) * CELL : cc(x), bz = oz ? (z + (oz > 0 ? 1 : 0)) * CELL : cc(z);
      const hA = surfL(i, l, bx, bz);
      for (let lb = 0; lb < 3; lb++) {
        const m = j * 3 + lb;
        if (!has(NH[m])) continue;
        const hB = surfL(j, lb, bx, bz);
        let ok = false;
        if (Math.abs(hB - hA) <= STEP) {
          // the step has to be small all along the shared edge, not just in the middle (matters beside ramps)
          const ex = oz ? 0.6 : 0, ez = ox ? 0.6 : 0;
          const flat = Math.abs(surfL(j, lb, bx + ex, bz + ez) - surfL(i, l, bx + ex, bz + ez)) <= STEP && Math.abs(surfL(j, lb, bx - ex, bz - ez) - surfL(i, l, bx - ex, bz - ez)) <= STEP;
          const t = Math.max(hA, hB);
          ok = flat && cellFree(i, t + 0.02, t + EBODY, bx, bz) && cellFree(j, t + 0.02, t + EBODY, bx, bz);
        }
        else if (hB < hA && hA - hB < 9) ok = cellFree(j, hB + 0.02, hA + EBODY, bx, bz);
        if (ok && railBetween(cc(x), cc(z), cc(x + ox), cc(z + oz), Math.max(hA, NH[i * 3 + l]))) ok = false;
        if (ok) { fl.push(m); rev[m].push(n); }
      }
    }
  }
  FS[NN] = fl.length; FW = Int32Array.from(fl);
  const rl = []; RS = new Int32Array(NN + 1);
  for (let n = 0; n < NN; n++) { RS[n] = rl.length; for (const a of rev[n]) rl.push(a); }
  RS[NN] = rl.length; RV = Int32Array.from(rl);
  for (let n = 0; n < NN; n++) if (has(NH[n]) && NH[n] < 8.5 && FS[n + 1] > FS[n]) SPAWN_NODES.push(n);
}
buildGraph();
// breadth-first fill outward from the seeds along reversed edges, so navDist[n] = steps from n to the goal
function flood(seeds) {
  seeds.sort((a, b) => a[1] - b[1]);
  let si = 0, head = 0, tail = 0;
  const feed = c => { while (si < seeds.length && seeds[si][1] <= c) { const s = seeds[si++]; if (navDist[s[0]] < 0) { navDist[s[0]] = s[1]; FQ[tail++] = s[0]; } } };
  while (head < tail || si < seeds.length) {
    if (head >= tail) { feed(seeds[si][1]); continue; }
    const n = FQ[head++], dn = navDist[n];
    feed(dn + 1);
    for (let k = RS[n]; k < RS[n + 1]; k++) { const a = RV[k]; if (navDist[a] < 0) { navDist[a] = dn + 1; FQ[tail++] = a; } }
  }
}
// goal = the player's surface; drones that can't reach it (player up a tower, say) gather underneath instead
function buildFlow(goals) {
  navDist.fill(-1);
  const seeds = [], fb = [];
  for (const [px, pz, py] of goals) { const pi = cellOf(px, pz); if (pi < 0) continue; const pn = pi * 3 + levelOf(pi, py); if (has(NH[pn])) seeds.push([pn, 0]); }
  if (seeds.length) flood(seeds);
  for (const [px, pz, py] of goals) {
    const pi = cellOf(px, pz); if (pi < 0) continue;
    const pcx = pi % W, pcz = (pi / W) | 0;
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const x = pcx + dx, z = pcz + dz;
      if (x < 1 || z < 1 || x >= W - 1 || z >= H - 1) continue;
      for (let l = 0; l < 3; l++) {
        const n = (z * W + x) * 3 + l;
        if (has(NH[n]) && navDist[n] < 0) fb.push([n, 1000 + 2 * Math.max(Math.abs(dx), Math.abs(dz)) + Math.round(Math.abs(NH[n] - py))]);
      }
    }
  }
  if (fb.length) flood(fb);
}
function bestNext(n) {
  const dn = navDist[n];
  let best = -1, bd = dn;
  for (let k = FS[n]; k < FS[n + 1]; k++) { const m = FW[k], dm = navDist[m]; if (dm >= 0 && dm < bd) { bd = dm; best = m; } }
  return best;
}
// where a drone should walk next: follow the flow a few nodes ahead, cutting corners where the way is clear
function navTarget(e, body) {
  const ci = cellOf(e.pos.x, e.pos.z);
  if (ci < 0) return null;
  const n = ci * 3 + levelOf(ci, e.y);
  if (navDist[n] < 0) {
    let best = -1, bd = 1e9;
    for (const [ox, oz] of NB4) {
      const j = ci + oz * W + ox;
      for (let l = 0; l < 3; l++) { const m = j * 3 + l; if (navDist[m] >= 0 && navDist[m] < bd && Math.abs(NH[m] - e.y) <= STEP) { bd = navDist[m]; best = m; } }
    }
    if (best < 0) return null;
    const bc = (best / 3) | 0;
    return { x: cc(bc % W), z: cc((bc / W) | 0) };
  }
  const first = bestNext(n);
  if (first < 0) return null;
  let tgt = first, cur = first;
  for (let s = 0; s < 4; s++) {
    const nx = bestNext(cur); if (nx < 0) break;
    const c = (nx / 3) | 0;
    if (!(Math.abs(walkEnd(e.pos.x, e.pos.z, e.y, cc(c % W), cc((c / W) | 0), body) - NH[nx]) <= 0.6)) break;   // must arrive on that node's floor
    tgt = nx; cur = nx;
  }
  const c = (tgt / 3) | 0, bx = c % W, bz = (c / W) | 0;
  if (tgt === first) {
    const ax = ci % W, az = (ci / W) | 0;
    if (bx !== ax && Math.abs(e.pos.z - cc(az)) > 0.2) return { x: e.pos.x, z: cc(az) };
    if (bz !== az && Math.abs(e.pos.x - cc(ax)) > 0.2) return { x: cc(ax), z: e.pos.z };
  }
  return { x: cc(bx), z: cc(bz) };
}

function unstick(e) {
  const ci = cellOf(e.pos.x, e.pos.z); if (ci < 0) return false; const here = navDist[ci * 3 + levelOf(ci, e.y)]; if (here >= 0 && here < 5 && Math.abs(NH[ci * 3 + levelOf(ci, e.y)] - e.y) < STEP) return false;   // already gathered under a player it can't get up to
  let best = -1, bd = 1e9; const cx = ci % W, cz = ci / W | 0;
  for (let j = Math.max(0, cz - 5); j <= Math.min(W - 1, cz + 5); j++) for (let i = Math.max(0, cx - 5); i <= Math.min(W - 1, cx + 5); i++) for (let l = 0; l < 3; l++) { const m = (j * W + i) * 3 + l; if (!(navDist[m] >= 0) || NH[m] > e.y + STEP) continue; const d = Math.hypot(cc(i) - e.pos.x, cc(j) - e.pos.z) + Math.abs(NH[m] - e.y) * .5; if (d > .3 && d < bd) { bd = d; best = m; } }
  if (best < 0) return false; const c = best / 3 | 0; e.pos.x = cc(c % W); e.pos.z = cc(c / W | 0); e.y = NH[best]; e.vy = 0; e.tgt = null; e.navT = 0; return true;
}
const SIGNS = [], ANIM = [], NOMIRROR = [];
// merge simple shapes into one mesh with per-vertex colour and glow: [geometry, position, rotation, scale, colour, glow]
function forge(parts) {
  const P = [], Nn = [], C = [], G = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [geo, pos, rot, s, hex, glow] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo, sc = Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s);
    m.compose(new THREE.Vector3(...pos), q.setFromEuler(e.set(...rot)), sc); nm.getNormalMatrix(m); c.setHex(hex);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i += 3) {
      const a = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, i + k).applyMatrix4(m));
      v.copy(a[1]).sub(a[0]).cross(a[2].clone().sub(a[0])).normalize();   // flat facets
      for (const t of a) { P.push(t.x, t.y, t.z); Nn.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); G.push(glow); }
    }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setAttribute('glow', new THREE.Float32BufferAttribute(G, 1));
  return o;
}

