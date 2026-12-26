// ================= Shared pieces for the newer maps =================
function blankMap(lo) { LO.fill(lo); RMP.fill(0); for (const a of [S1B, S1T, S2B, S2T]) a.fill(NaN); MLO.fill(M.none); GMAT.fill(M.none); ZONE.fill(ZN.out); T0.fill(0xffffff); T1.fill(0); T2.fill(0); CAP.fill(0); }
function mapKit(deco) {
  const d3 = (x0, y0, z0, x1, y1, z1, c, g) => deco.push([x0, y0, z0, x1, y1, z1, c, g || 0]);
  const S = (x0, y0, z0, x1, y1, z1, c) => { block(x0, z0, x1, z1, y0, y1); if (c !== undefined) d3(x0, y0, z0, x1, y1, z1, c); };   // solid: stops people and bullets, and you can stand on it
  // a wall along x (at z = p) or along z (at x = p), h high, with openings [from, to, 'd' door | 'w' window | 'g' garage door, sill, head]
  const wall = (ax, p, q0, q1, y, h, ops, c, tr = 0xffffff, t = .1) => {
    const at = (a, b, y0, y1, k, w, sol) => { if (b - a < .01 || y1 - y0 < .01) return; const r = ax === 'x' ? [a, y0, p - w, b, y1, p + w] : [p - w, y0, a, p + w, y1, b]; (sol ? S : d3)(...r, k); }; let a = q0;
    for (const [g0, g1, k, sill = .95, head = k === 'd' ? 2.35 : k === 'g' ? 2.8 : 2.2] of [...ops, [q1, q1]]) {
      at(a, g0, y, y + h, c, t, 1); if (g1 > g0) {
        at(g0, g1, y + head, y + h, c, t, 1); const f = t + .04, lo = k === 'w' ? y + sill : y; at(g0 - .09, g0, lo, y + head, tr, f); at(g1, g1 + .09, lo, y + head, tr, f); at(g0 - .09, g1 + .09, y + head, y + head + .09, tr, f);
        if (k === 'w') { at(g0, g1, y, y + sill, c, t, 1); at(g0 - .14, g1 + .14, y + sill - .07, y + sill, tr, f + .06); const n = Math.round((g1 - g0) / 1.6); for (let i = 1; i < n; i++) { const m = g0 + (g1 - g0) * i / n; at(m - .04, m + .04, y + sill, y + head, tr, .04, 1); } }
      } a = g1;
    }
  };
  const fence = (x0, z0, x1, z1, y, c = 0x2c3338, top = c, bars = 1) => { const L = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), n = Math.max(1, Math.round(L / (bars ? .4 : 1.2))); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n, t = k % 5 && bars ? .014 : .035; d3(x - t, y, z - t, x + t, y + .93, z + t, c); } const bar = (h, t) => d3(Math.min(x0, x1) - t, y + h - t, Math.min(z0, z1) - t, Math.max(x0, x1) + t, y + h + t, Math.max(z0, z1) + t, top); bar(.93, .035); if (!bars) { bar(.62, .018); bar(.32, .018); } rail(x0, z0, x1, z1, y); };
  return { d3, S, wall, fence };
}
// the boxes of a map, drawn in one go (and the glowing ones in another)
function decoMesh(root, deco, rough, env = .5) {
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
  const size = d => (d[4] - d[0]) * (d[5] - d[1]) * (d[6] - d[2] || .01);
  for (const lit of [0, 1]) {
    // the smaller of two boxes with a side in common stands out by a few millimetres, so a trim never flickers through its wall
    const L = deco.filter(d => !!d[7] === !!lit).sort((a, b) => size(b) - size(a)); if (!L.length) continue;
    const dm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lit ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: rough, envMapIntensity: env }), L.length);
    L.forEach(([a, b, d, e, f, g, h, k], i) => { const o = .001 + .007 * i / L.length; mtx.compose(p.set((a + e) / 2, (b + f) / 2, (d + g) / 2), q, sc.set(e - a + o, f - b + o, g - d + o)); dm.setMatrixAt(i, mtx); dm.setColorAt(i, lit ? c.setHex(h).multiplyScalar(.7 + k * .6) : c.setHex(h)); });
    if (!lit) dm.castShadow = dm.receiveShadow = true; dm.frustumCulled = false; root.add(dm);
  }
}
const farMat = new THREE.MeshLambertMaterial({ vertexColors: true });   // scenery out of reach
const matteMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .35 });
function signTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; const go = () => { draw(cv.getContext('2d'), w, h); t.needsUpdate = true; }; go(); if (document.fonts && document.fonts.load) document.fonts.load('900 96px Anybody').then(go, () => {}); return t; }
const signF = (n, w = 900) => `${w} ${n}px Anybody, 'Arial Black', sans-serif`;
const plateTex = (txt, bg, fg, w = 1024, h = 160, k = .6) => signTex(w, h, g => { g.clearRect(0, 0, w, h); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = signF(h * k); g.fillText(txt, w / 2, h * .54, w - 40); });
function putSign(root, t, x, y, z, w, h, r, k = 1, clear) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: hot(0xffffff, k), transparent: !!clear, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, z); m.rotation.y = r; root.add(m); return m; }
function poolLight(inl, rgb, a, paint) {
  const s = PX / CELL, w = W * PX, t = canvasTex(w, w, g => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); if (paint) paint(g, s); for (const L of inl) { const gr = g.createRadialGradient(L.x * s, L.z * s, 0, L.x * s, L.z * s, L.r * s); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect((L.x - L.r) * s, (L.z - L.r) * s, L.r * 2 * s, L.r * 2 * s); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
function lampMesh(root, inl, geo, hex, k) { const L = inl.flatMap(l => l.ys.map(y => [l.x, y, l.z])), m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: hot(hex, k) }), L.length), t = new THREE.Matrix4(); L.forEach((v, i) => m.setMatrixAt(i, t.makeTranslation(...v))); m.frustumCulled = false; root.add(m); }
// land around a map: a grid that follows height(x, z), coloured by tint(x, y, z, slope)
function landMesh(root, x0, z0, x1, z1, st, height, tint, rough = 1) {
  const nx = Math.round((x1 - x0) / st) + 1, nz = Math.round((z1 - z0) / st) + 1, P = new Float32Array(nx * nz * 3), C = new Float32Array(nx * nz * 3), I = [], c = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * st, z = z0 + j * st, k = (j * nx + i) * 3, y = height(x, z); P[k] = x; P[k + 1] = y; P[k + 2] = z; }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, Y = (a, b) => P[(Math.min(nz - 1, Math.max(0, j + b)) * nx + Math.min(nx - 1, Math.max(0, i + a))) * 3 + 1], sl = Math.hypot(Y(1, 0) - Y(-1, 0), Y(0, 1) - Y(0, -1)) / (2 * st); c.setHex(tint(P[k], P[k + 1], P[k + 2], sl)); C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b; if (i < nx - 1 && j < nz - 1) { const a = j * nx + i; I.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, farMat); m.frustumCulled = false; root.add(m); return m;
}
const noise2 = (() => { const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, v = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - w) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * w; }; return (x, y) => v(x, y) * .55 + v(x * 2.1 + 5, y * 2.1) * .28 + v(x * 4.3, y * 4.3 + 9) * .17; })();

