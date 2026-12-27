// ================= Map kit =================
// How a map describes itself, and the pieces its folder can build with. GUIDA.md goes through it step by step ("Aggiungere una mappa").

// By day only lamps and the sun glow, or sunlit white walls would lay a haze over everything:
// [how bright something must be to start glowing, how bright to glow fully]
const DAYGLOW = [1.15, 2.2];
// Everything a map can say about itself, with what it gets when it says nothing. Only name and build() are needed.
// Positions are in metres (the world is 120 x 120, y is up) except spawn and view, which count cells of 2 m
function map(def) {
  if (!def.name || !def.build) throw Error('a map needs a name and build()');
  const V = def.view || { x0: 0, z0: 0, size: W }, mid = [V.x0 * CELL + V.size, V.z0 * CELL + V.size], back = V.size * .9;
  return shelve(MAPS, {
    name: '', about: '',                              // about: a few words under the name
    build: null,                                      // makes the walls, the floors and whatever else you can stand on
    spawn: { x: V.x0 + V.size / 2 | 0, z: V.z0 + V.size / 2 | 0 }, y: 0, yaw: 0,   // where a match starts: cell, height, way you face
    view: V,                                          // the square drawn on the small map: first cell and how many
    near: V.size / 2,                                 // nobody comes back closer than this to an opponent
    fog: { color: 0xc3d3d9, far: 340 },               // colour of the distance, and how far it takes to get there
    hemi: [0xcfe4f2, 0xa39c90, .66],                  // light from the sky, light from the ground, strength
    sun: [0xffe9c8, 1.05], dir: [.5, .6, .6],         // the sun: colour and strength, and where it stands
    bloom: .15, glow: DAYGLOW,                        // how strong the glow around bright things is, and what glows at all
    rays: true,                                       // light shafts: from the sun, from somewhere else [x, y, z], or none (false)
    sky: null, skyUniforms: {},                       // the picture in the sky, see sky.js; without one, a clear sky in the map's own colours
    rooms: [], roomColour: 0xffe2b8,                  // up to five real lamps { x, y, z, d: reach, i: strength, c: colour }; build() can fill the list
    wet: false, canal: 0,                             // puddles that mirror the world; the height of the water in a canal, for whoever is down there
    edge: '',                                         // beyond the edge: '' nothing to fall into, 'sea' or 'cliff'
    smoke: 1.1,                                       // how bright smoke is; more at night
    ambience: [['lowpass', 340, .6, .07, .11], ['bandpass', 900, .7, .012, .07]],   // noises in the background, see ambience() in audio.js
    menu: [mid[0] - back, 9, mid[1] + back, -.1, -Math.PI / 4, 0],   // the camera behind the menu: x, y, z, up or down, turn, extra turn on wide screens
    photo: [mid[0] - back, 9, mid[1] + back, -.1, -Math.PI / 4],     // the same for the picture on its button
    light: () => poolLight([]),                       // paints the light on the floor, seen from above
    dress() {},                                       // (root, sky) adds what the grid cannot make; things in sky stay as far away as the sky
    animate() {},                                     // (seconds) every frame while you are here
    enter() {}, won() {}                              // when the map comes on stage, and when somebody wins a round
  }, def);
}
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
function signTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; const go = () => { const g = cv.getContext('2d'); g.save(); draw(g, w, h); g.restore(); t.needsUpdate = true; }; go(); if (document.fonts && document.fonts.load) document.fonts.load('900 96px Anybody').then(go, () => {}); return t; }
const signF = (n, w = 900) => `${w} ${n}px Anybody, 'Arial Black', sans-serif`;
const plateTex = (txt, bg, fg, w = 1024, h = 160, k = .6) => signTex(w, h, g => { g.clearRect(0, 0, w, h); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = signF(h * k); g.fillText(txt, w / 2, h * .54, w - 40); });
function putSign(root, t, x, y, z, w, h, r, k = 1, clear) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: hot(0xffffff, k), transparent: !!clear, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, z); m.rotation.y = r; root.add(m); return m; }
// the light map: a pool of light on the floor under each lamp { x, z, r }, in a colour 'r,g,b' and a strength; paint(g, s) can add lines first
function poolLight(lamps, rgb = '255,220,180', a = .35, paint) {
  const s = PX / CELL, w = W * PX, t = canvasTex(w, w, g => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); if (paint) paint(g, s); for (const L of lamps) { const gr = g.createRadialGradient(L.x * s, L.z * s, 0, L.x * s, L.z * s, L.r * s); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect((L.x - L.r) * s, (L.z - L.r) * s, L.r * 2 * s, L.r * 2 * s); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
// the lamps themselves, one at each of their heights (ys)
function lampMesh(root, lamps, geo, hex, k) { const L = lamps.flatMap(l => l.ys.map(y => [l.x, y, l.z])), m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: hot(hex, k) }), L.length), t = new THREE.Matrix4(); L.forEach((v, i) => m.setMatrixAt(i, t.makeTranslation(...v))); m.frustumCulled = false; root.add(m); }
// land around a map: a grid that follows height(x, z), coloured by tint(x, y, z, slope)
function landMesh(root, x0, z0, x1, z1, st, height, tint, rough = 1) {
  const nx = Math.round((x1 - x0) / st) + 1, nz = Math.round((z1 - z0) / st) + 1, P = new Float32Array(nx * nz * 3), C = new Float32Array(nx * nz * 3), I = [], c = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * st, z = z0 + j * st, k = (j * nx + i) * 3, y = height(x, z); P[k] = x; P[k + 1] = y; P[k + 2] = z; }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, Y = (a, b) => P[(Math.min(nz - 1, Math.max(0, j + b)) * nx + Math.min(nx - 1, Math.max(0, i + a))) * 3 + 1], sl = Math.hypot(Y(1, 0) - Y(-1, 0), Y(0, 1) - Y(0, -1)) / (2 * st); c.setHex(tint(P[k], P[k + 1], P[k + 2], sl)); C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b; if (i < nx - 1 && j < nz - 1) { const a = j * nx + i; I.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, farMat); m.frustumCulled = false; root.add(m); return m;
}
const noise2 = (() => { const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, v = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - w) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * w; }; return (x, y) => v(x, y) * .55 + v(x * 2.1 + 5, y * 2.1) * .28 + v(x * 4.3, y * 4.3 + 9) * .17; })();
// a bus, a delivery truck and a car from the fifties; each takes its colour
const vehicleGeo = (() => {
  const X = new THREE.BoxGeometry(1, 1, 1), cy = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), H = Math.PI / 2, z3 = [0, 0, 0], K = 0x16181c, G = 0x2f4a56, Cr = 0xd8dde0, W = 0xfbf4e6, both = f => [...f(-1), ...f(1)];
  const wheels = (xs, zs, r) => xs.flatMap(x => zs.flatMap(z => [[cy(r, r, .26), [x, r, z], [0, 0, H], 1, K, 0], [cy(r * .5, r * .5, .28), [x, r, z], [0, 0, H], 1, Cr, 0]]));
  const bus = c => forge([[X, [0, 1.12, 0], z3, [1.92, 1.1, 9.8], c, 0], [X, [0, 2.02, 0], z3, [1.8, .72, 9.5], G, 0], [X, [0, 2.44, 0], z3, [1.92, .14, 9.8], W, 0], [X, [0, 1.62, 0], z3, [1.96, .1, 9.84], W, 0], [X, [0, .55, 0], z3, [1.7, .2, 9.6], K, 0], ...both(s => [...[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map(z => [X, [s * .92, 2.02, z], z3, [.07, .74, .16], c, 0]), [X, [s * .6, 1.05, 4.92], z3, [.3, .3, .06], 0xfff0b0, 1.2], [X, [s * .7, 1.1, -4.92], z3, [.24, .2, .06], 0xff3a2c, .8]]), [X, [0, .7, 4.95], z3, [1.94, .16, .12], Cr, 0], [X, [0, .7, -4.95], z3, [1.94, .16, .12], Cr, 0], [X, [0, 2.0, 4.78], z3, [1.6, .66, .05], 0x6f98a6, 0], [X, [0, 2.44, 4.92], z3, [1, .16, .05], 0x101010, 0], ...wheels([-.86, .86], [-3.1, 3.1], .48)]);
  const truck = c => forge([[X, [0, 1.62, -1.15], z3, [1.94, 1.76, 7.4], W, 0], [X, [0, 1.3, -1.15], z3, [1.97, .3, 7.42], c, 0], ...[-4, -2.4, -.8, .8, 2.2].map(z => [X, [0, 1.62, z - .3], z3, [1.98, 1.78, .06], 0xe4dccb, 0]), [X, [0, .62, 0], z3, [1.5, .2, 9.7], K, 0], [X, [0, 1.4, 3.5], z3, [1.86, 1.5, 1.6], c, 0], [X, [0, 1.8, 3.55], z3, [1.9, .55, 1.2], G, 0], [X, [0, 1.0, 4.5], z3, [1.5, .75, .9], c, 0], ...both(s => [[cy(.2, .2, .1), [s * .72, 1.0, 4.86], [H, 0, 0], 1, 0xfff0b0, 1.2], [X, [s * .78, .75, 4.4], z3, [.36, .3, 1], c, 0]]), [X, [0, .95, 4.97], z3, [.9, .5, .06], Cr, 0], [X, [0, .6, 4.98], z3, [1.94, .16, .12], Cr, 0], ...wheels([-.86, .86], [-3.4, -2.3, 3.9], .46)]);
  const car = c => forge([[X, [0, .62, 0], z3, [1.7, .46, 3.9], c, 0], [X, [0, .6, 0], z3, [1.74, .07, 3.92], Cr, 0], [X, [0, 1.06, -.15], z3, [1.4, .46, 1.7], G, 0], [X, [0, 1.31, -.15], z3, [1.44, .07, 1.62], W, 0], ...both(s => [[X, [s * .76, .95, -1.45], [-.16, 0, 0], [.09, .34, 1.1], c, 0], [cy(.05, .09, .2, 8), [s * .76, .95, -2.02], [-H, 0, 0], 1, 0xff3a2c, 1.4], [cy(.14, .14, .08), [s * .62, .72, 1.95], [H, 0, 0], 1, 0xfff0b0, 1], [X, [s * .68, 1.06, -.15], z3, [.05, .46, .1], c, 0]]), [X, [0, .44, 1.98], z3, [1.72, .14, .12], Cr, 0], [X, [0, .44, -1.98], z3, [1.72, .14, .12], Cr, 0], [X, [0, .66, 1.96], z3, [.9, .18, .05], Cr, 0], ...wheels([-.74, .74], [-1.25, 1.25], .33)]);
  return { bus, truck, car };
})();
