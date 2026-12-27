// ---- physics queries
function loAt(i, x, z) {
  const r = RMP[i];
  if (!r) return LO[i];
  const fx = (x - (i % W) * CELL) / CELL, fz = (z - ((i / W) | 0) * CELL) / CELL;
  let f = r === 1 ? fx : r === 2 ? 1 - fx : r === 3 ? fz : 1 - fz;
  f = f < 0 ? 0 : f > 1 ? 1 : f;
  return R0[i] + (R1[i] - R0[i]) * f;
}
function cellOf(x, z) {
  const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
  return cx < 0 || cz < 0 || cx >= W || cz >= H ? -1 : cz * W + cx;
}
// highest surface at (x, z) that something with its feet at y can stand on (at most `step` above its feet)
function surfaceAt(x, z, y, step) {
  const i = cellOf(x, z);
  if (i < 0 || MLO[i] === M.fence) return -Infinity;
  const lim = y + step;
  let g = -Infinity;
  const l = loAt(i, x, z); if (l <= lim) g = l;
  if (S1T[i] <= lim && S1T[i] > g) g = S1T[i];
  if (S2T[i] <= lim && S2T[i] > g) g = S2T[i];
  if (RCELL[i]) for (const R of RCELL[i]) if (R.solid && R.y1 <= lim && R.y1 > g && x > R.x0 && x < R.x1 && z > R.z0 && z < R.z1) g = R.y1;
  return g;
}
function freeAt(x, z, y0, y1) {
  const i = cellOf(x, z);
  if (i < 0 || MLO[i] === M.fence || (CAP[i] && y1 > CAP[i]) || loAt(i, x, z) > y0) return false;
  return !(S1B[i] < y1 && S1T[i] > y0) && !(S2B[i] < y1 && S2T[i] > y0);
}
function solidPoint(x, y, z) {
  const i = cellOf(x, z);
  if (i < 0) return true;
  if (RCELL[i]) for (const R of RCELL[i]) if (R.solid && y > R.y0 && y < R.y1 && x > R.x0 && x < R.x1 && z > R.z0 && z < R.z1) return true;
  return y < loAt(i, x, z) || (y >= S1B[i] && y <= S1T[i]) || (y >= S2B[i] && y <= S2T[i]);
}
function blockedPt(x, z, y, body) {
  const g = surfaceAt(x, z, y, STEP), base = g > y ? g : y;
  return !freeAt(x, z, base + 0.02, base + body);
}
function blockedCirc(x, z, y, r, body) {
  return blockedPt(x, z, y, body) || blockedPt(x + r, z, y, body) || blockedPt(x - r, z, y, body) || blockedPt(x, z + r, y, body) || blockedPt(x, z - r, y, body) || !!railAt(x, z, y, r, body);
}
// someone who slipped off an edge can end up overlapping it: ease them out, or every step (even away from it) would be refused
function easeOut(p, y, r, body) {
  if (!blockedCirc(p.x, p.z, y, r, body) || blockedPt(p.x, p.z, y, body)) return; const k = .07, R = railAt(p.x, p.z, y, r, body); let mx = 0, mz = 0;
  const a = blockedPt(p.x + r, p.z, y, body), b = blockedPt(p.x - r, p.z, y, body), c = blockedPt(p.x, p.z + r, y, body), d = blockedPt(p.x, p.z - r, y, body); if (a !== b) mx = a ? -k : k; if (c !== d) mz = c ? -k : k;
  if (R) { if (R.x1 - R.x0 < R.z1 - R.z0) mx = mx || (p.x < (R.x0 + R.x1) / 2 ? -k : k); else mz = mz || (p.z < (R.z0 + R.z1) / 2 ? -k : k); }
  if (mx && !blockedPt(p.x + mx, p.z, y, body)) p.x += mx; if (mz && !blockedPt(p.x, p.z + mz, y, body)) p.z += mz;
}
function moveEnt(p, y, dx, dz, r, body) {
  easeOut(p, y, r, body);
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.3));
  for (let k = 0; k < n; k++) {
    if (!blockedCirc(p.x + dx / n, p.z, y, r, body)) p.x += dx / n;
    if (!blockedCirc(p.x, p.z + dz / n, y, r, body)) p.z += dz / n;
  }
}
function groundUnder(x, z, y, r) {
  let g = surfaceAt(x, z, y, STEP);
  if (r) g = Math.max(g, surfaceAt(x + r, z, y, STEP), surfaceAt(x - r, z, y, STEP), surfaceAt(x, z + r, y, STEP), surfaceAt(x, z - r, y, STEP));
  return g;
}
// walk straight from a to b without climbing more than a step or dropping off a ledge: the height you end at, or NaN
function walkEnd(ax, az, ay, bx, bz, body) {
  const dx = bx - ax, dz = bz - az, n = Math.ceil(Math.hypot(dx, dz) / 0.5);
  let y = ay;
  for (let k = 1; k <= n; k++) {
    const x = ax + dx * k / n, z = az + dz * k / n, g = surfaceAt(x, z, y, STEP);
    if (g < y - STEP || blockedCirc(x, z, y, 0.38, body)) return NaN;
    y = g;
  }
  return y;
}
// rays: distance to the first solid piece along o + d*t, or maxT
function slabHit(oy, dy, b, t, t0, t1) {
  if (!(b === b)) return Infinity;
  if (Math.abs(dy) < 1e-9) return oy >= b && oy <= t ? t0 : Infinity;
  let ta = (b - oy) / dy, tb = (t - oy) / dy;
  if (ta > tb) { const s = ta; ta = tb; tb = s; }
  const lo = Math.max(ta, t0), hi = Math.min(tb, t1);
  return lo <= hi ? lo : Infinity;
}
function boxHit(o, d, R, t0, t1) {
  let a = t0, b = t1; for (const [p, v, lo, hi] of [[o.x, d.x, R.x0, R.x1], [o.y, d.y, R.y0, R.y1], [o.z, d.z, R.z0, R.z1]]) { if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) return Infinity; continue; } let u = (lo - p) / v, w = (hi - p) / v; if (u > w) { const s = u; u = w; w = s; } if (u > a) a = u; if (w < b) b = w; if (a > b) return Infinity; }
  return a;
}
function segHit(i, o, d, t0, t1) {
  const fa = o.y + d.y * t0 - loAt(i, o.x + d.x * t0, o.z + d.z * t0);
  if (fa <= 0) return t0;
  const fb = o.y + d.y * t1 - loAt(i, o.x + d.x * t1, o.z + d.z * t1);
  const tc = fb <= 0 ? t0 + (t1 - t0) * fa / (fa - fb) : Infinity;
  let tb = Infinity; if (RCELL[i]) for (const R of RCELL[i]) if (R.solid) { const h = boxHit(o, d, R, t0, t1); if (h < tb) tb = h; }
  return Math.min(tc, tb, slabHit(o.y, d.y, S1B[i], S1T[i], t0, t1), slabHit(o.y, d.y, S2B[i], S2T[i], t0, t1));
}
function rayWorld(o, d, maxT) {
  let cx = Math.floor(o.x / CELL), cz = Math.floor(o.z / CELL);
  const sx = d.x > 0 ? 1 : -1, sz = d.z > 0 ? 1 : -1;
  const tdx = d.x !== 0 ? Math.abs(CELL / d.x) : Infinity, tdz = d.z !== 0 ? Math.abs(CELL / d.z) : Infinity;
  let tmx = d.x !== 0 ? ((d.x > 0 ? (cx + 1) * CELL - o.x : o.x - cx * CELL) / Math.abs(d.x)) : Infinity;
  let tmz = d.z !== 0 ? ((d.z > 0 ? (cz + 1) * CELL - o.z : o.z - cz * CELL) / Math.abs(d.z)) : Infinity;
  let t0 = 0;
  for (let k = 0; k < 256; k++) {
    if (cx < 0 || cz < 0 || cx >= W || cz >= H) return t0;
    const t1 = Math.min(tmx, tmz, maxT);
    const h = segHit(cz * W + cx, o, d, t0, t1);
    if (h <= t1) return h;
    if (t1 >= maxT) return maxT;
    t0 = t1;
    if (tmx < tmz) { cx += sx; tmx += tdx; } else { cz += sz; tmz += tdz; }
  }
  return maxT;
}
// is there a roof overhead?
const indoors = (x, z, y) => surfaceAt(x, z, 60, .3) - y > 2;
// how far to turn from direction b to direction a, the short way round
const angTo = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// railings: thin upright pieces that stop people but not bullets [x0, z0, x1, z1, floor, height]; a jump just clears them
let RAILS = [], RCELL = new Array(N);
function rail(x0, z0, x1, z1, y, h = .85) { thin({ x0: Math.min(x0, x1) - .04, z0: Math.min(z0, z1) - .04, x1: Math.max(x0, x1) + .04, z1: Math.max(z0, z1) + .04, y0: y - .1, y1: y + h, solid: false }); }
// blocks: thin walls and furniture of any size; they stop bullets too, and you can stand on top
function block(x0, z0, x1, z1, y0, y1) { thin({ x0, z0, x1, z1, y0, y1, solid: true }); }
function thin(R) {
  RAILS.push(R);
  for (let c = Math.floor((R.z0 - .5) / CELL); c <= Math.floor((R.z1 + .5) / CELL); c++) for (let a = Math.floor((R.x0 - .5) / CELL); a <= Math.floor((R.x1 + .5) / CELL); a++) { const i = c * W + a; if (i >= 0 && i < N) (RCELL[i] || (RCELL[i] = [])).push(R); }
}
function railAt(x, z, y, r, body) {
  if (!RAILS.length) return null; const L = RCELL[cellOf(x, z)]; if (!L) return null;
  for (const R of L) if (y < R.y1 - (R.solid ? STEP : 0) && y + body > R.y0) { const dx = x - Math.max(R.x0, Math.min(R.x1, x)), dz = z - Math.max(R.z0, Math.min(R.z1, z)); if (dx * dx + dz * dz < r * r) return R; }
  return null;
}
// does a railing stand between two neighbouring cells for someone on the floor at height y?
function railBetween(ax, az, bx, bz, y) { if (!RAILS.length) return false; for (let k = 0; k <= 8; k++) if (railAt(ax + (bx - ax) * k / 8, az + (bz - az) * k / 8, y, .2, 1.7)) return true; return false; }
const _ro = { x: 0, y: 0, z: 0 }, _rd = { x: 0, y: 0, z: 0 };
function segLOS(ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz);
  if (L < 1e-4) return true;
  _ro.x = ax; _ro.y = ay; _ro.z = az; _rd.x = dx / L; _rd.y = dy / L; _rd.z = dz / L;
  return rayWorld(_ro, _rd, L) >= L - 0.02;
}

