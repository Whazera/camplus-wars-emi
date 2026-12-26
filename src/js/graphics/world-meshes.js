// --- world geometry: one instanced draw per material, ramps as merged meshes, textures mapped in world space
const lamps = [];
const PX = 16;
let lightMap = null;
const MAT_INFO = {
  [M.ground]:    { tex: 'asphalt', tile: [4, 4], rough: 0.75, lm: true, bump: 0.03, wet: true },
  [M.tiles]:     { tex: 'planks', tile: [2, 2], rough: 0.35, lm: true, bump: 0.01 },
  [M.concrete]:  { tex: 'concrete', tile: [4, 4], rough: 0.7, cast: true, bump: 0.05, glow: 1.5 },
  [M.brick]:     { tex: 'brick', tile: [4, 4], rough: 0.8, cast: true, bump: 0.06, glow: 1.7 },
  [M.metal]:     { tex: 'metal', tile: [2, 4], rough: 0.38, metal: 0.55, color: 0x8fb0bd, cast: true, bump: 0.06 },
  [M.container]: { tex: 'container', tile: [2, 2.6], rough: 0.42, metal: 0.25, cast: true, bump: 0.06, glow: 2.4, tintGlow: true },
  [M.barrier]:   { tex: 'barrier', boxUV: true, rough: 0.6, cast: true, inset: 0.3, bump: 0.02, glow: 1.5 },
  [M.crate]:     { tex: 'crate', boxUV: true, rough: 0.4, metal: 0.4, cast: true, inset: 0.3, bump: 0.05, glow: 1.6 },
  [M.roof]:      { tex: 'roof', tile: [4, 4], rough: 0.5, cast: true, bump: 0.03 },
  [M.grate]:     { tex: 'grate', tile: [1, 1], rough: 0.35, metal: 0.7, cast: true, bump: 0.04 },
  [M.canal]:     { tex: 'canal', tile: [4, 4], rough: 0.45, bump: 0.03 },
  [M.stone]:     { tex: 'stone', tile: [2, 2], rough: 0.3, metal: 0.1, cast: true, bump: 0.03 },
  [M.pipe]:      { color: 0xc9713a, rough: 0.25, metal: 0.8, cast: true },
  [M.sand]:      { tex: 'sand', tile: [6, 6], rough: 1, lm: true, bump: 0.02 },
  [M.panel]:     { tex: 'panel', tile: [4, 4], rough: 0.5, cast: true, bump: 0.02 },
  [M.floor]:     { tex: 'floor', tile: [4, 4], rough: 0.22, lm: true, bump: 0.004 },
  [M.apron]:     { tex: 'apron', tile: [12, 12], rough: 0.9, lm: true, bump: 0.02 },
  [M.snow]:      { tex: 'snow', tile: [6, 6], rough: 0.9, lm: true, cast: true, bump: 0.03 },
  [M.rock]:      { tex: 'rock', tile: [5, 5], rough: 0.95, cast: true, bump: 0.14 },
  [M.lawn]:      { tex: 'lawn', tile: [4, 4], rough: 0.95, lm: true, bump: 0.02 },
  [M.pave]:      { tex: 'pave', tile: [2, 2], rough: 0.85, lm: true, bump: 0.02 },
  [M.siding]:    { tex: 'siding', tile: [2, 2], rough: 0.7, cast: true, bump: 0.05 },
  [M.fence]:     { tex: 'fence', tile: [2, 2.4], rough: 0.85, cast: true, bump: 0.04 },
  [M.hedge]:     { tex: 'hedge', tile: [2, 2], rough: 0.95, cast: true, bump: 0.12 },
  [M.deck]:      { tex: 'deck', tile: [2, 2], rough: 0.8, cast: true, bump: 0.04 },
  [M.shingleA]:  { tex: 'shingle', tile: [4, 4], rough: 0.85, cast: true, bump: 0.05, color: 0xc25a44 },
  [M.shingleB]:  { tex: 'shingle', tile: [4, 4], rough: 0.85, cast: true, bump: 0.05, color: 0x4a7f9c }
};
const matCaches = Array.from({ length: 6 }, () => ({})), ROOTS = matCaches.map(() => new THREE.Group()), NIGHT = [], DAY = [], ROOMS = []; let building = 0;
scene.add(ROOTS[0]);
// coloured light from lamps and signs (the ground light map) also washes over walls, props and drones
const GL_GI = `uniform sampler2D tGI;
vec3 bounce(vec3 w, vec3 n){ vec2 q=(w.xz+n.xz*.8)/${(W * CELL).toFixed(1)}; float up=(n.y>.5&&w.y>1.3)?.2:1.; return texture2D(tGI,vec2(q.x,1.-q.y)).rgb*(1.-smoothstep(.5,9.,w.y))*up; }
`;
// the relief: three's own bump mapping, fed by the lean stored in the detail texture instead of three height reads
const GL_RELIEF = THREE.ShaderChunk.bumpmap_pars_fragment.replace(/vec2 dHdxy_fwd\(\) \{[\s\S]*?\n\t\}/, `uniform vec2 dtS;
  vec2 lean(vec2 t) { t = (t - 128. / 255.) * dtS * bumpScale; return vec2(dot(t, dFdx(vUv)), dot(t, dFdy(vUv))); }`);
const GL_WET = GL_NOISE + `
uniform sampler2D tRef; uniform sampler2D tTop; uniform mat4 uRefM; uniform float uRefOn; uniform float uT; uniform float uWet;
vec2 drops(vec2 p, float t){ vec2 i=floor(p), f=fract(p)-.5; float h=h21(i); vec2 o=(vec2(h,fract(h*37.))-.5)*.5; vec2 d=f-o; float l=length(d), k=fract(t+h), r=k*.42; return d/(l+1e-3)*sin((l-r)*46.)*smoothstep(.07,0.,abs(l-r))*(1.-k); }
`;
function worldMat(m) {
  const matCache = matCaches[building]; if (matCache[m]) return matCache[m];
  const info = MAT_INFO[m], tx = info.tex ? tex(info.tex) : null;
  const mat = new THREE.MeshStandardMaterial({ map: tx && tx.map, color: info.color || 0xffffff, roughness: info.rough, metalness: info.metal || 0, envMapIntensity: 0.55 });
  if (tx) { mat.bumpMap = tx.detail; mat.bumpScale = info.bump; }
  if (tx && tx.glow) mat.emissive = tx.glow.clone().multiplyScalar(info.glow);
  if (info.lm) { mat.lightMap = lightMap; mat.lightMapIntensity = 2.4; }
  // texture coordinates from world position (so a 9 m wall and a 0.4 m slab share one texel size), plus light-map coordinates on top faces
  const worldUV = tx && !info.boxUV;
  const s = info.tile ? new THREE.Vector2(1 / info.tile[0], 1 / info.tile[1]) : new THREE.Vector2(1, 1), ls = new THREE.Vector2(1 / (W * CELL), 1 / (H * CELL));
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U); sh.uniforms.wuvS = { value: s }; if (tx) sh.uniforms.dtS = { value: tx.size }; sh.uniforms.lmS = { value: ls };
    sh.vertexShader = 'uniform vec2 wuvS;\nuniform vec2 lmS;\nvarying vec3 vWp;\nvarying vec3 vWn;\n#ifdef USE_INSTANCING\nattribute vec4 sideLo;\nattribute vec4 sideHi;\n#endif\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = at;').replace('#include <uv2_vertex>', `#include <uv2_vertex>
  vec3 at = position;
  #ifdef USE_INSTANCING
    // each side of a box only spans the part that no neighbour covers
    if (abs(normal.y) < .5) { vec4 side = vec4(normal.x > .5, normal.x < -.5, normal.z > .5, normal.z < -.5); at.y = mix(dot(side, sideLo), dot(side, sideHi), at.y); }
  #endif
  {
    vec4 wp = vec4(at, 1.0);
    #ifdef USE_INSTANCING
      wp = instanceMatrix * wp;
    #endif
    wp = modelMatrix * wp; vWp = wp.xyz; vWn = normal;
    ${worldUV ? `vec3 an = abs(normal);
    vUv = (an.y > 0.5 ? wp.xz : (an.x > 0.5 ? wp.zy : wp.xy)) * wuvS;` : ''}
    #ifdef USE_LIGHTMAP
      vUv2 = normal.y > 0.5 ? vec2(wp.x * lmS.x, 1.0 - wp.z * lmS.y) : vec2(-1.0);
    #endif
  }`);
    let f = 'varying vec3 vWp;\nvarying vec3 vWn;\n' + (info.wet ? GL_WET : '') + GL_GI + sh.fragmentShader;
    if (tx) f = f.replace('#include <bumpmap_pars_fragment>', GL_RELIEF).replace('#include <map_fragment>', '#include <map_fragment>\n vec4 dtl = texture2D(bumpMap, vUv);').replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('dHdxy_fwd()', 'lean(dtl.rg)'))
      .replace('#include <emissivemap_fragment>', tx.glow ? ` totalEmissiveRadiance *= dtl.b${info.tintGlow ? ' * vColor' : ''};` : '');
    f = f.replace('#include <tonemapping_fragment>', (info.lm ? '' : 'gl_FragColor.rgb += diffuseColor.rgb * bounce(vWp, vWn) * 1.7;\n') + (info.wet ? `
    if (uWet > .5 && abs(vWp.y) < .05 && vWn.y > .5) {
      float roofed = step(.5, texture2D(tTop, vWp.xz / ${(W * CELL).toFixed(1)}).r * 12.);
      vec3 vd = normalize(cameraPosition - vWp);
      float far = smoothstep(26., 6., length(cameraPosition - vWp));
      float pud = smoothstep(.40, .56, fbm(vWp.xz * .17 + 3.1)) * mix(1., .35, roofed);
      vec2 rip = vec2(0.); if (far > 0. && roofed < .5) rip = (drops(vWp.xz * 1.6, uT * 1.1) + drops(vWp.xz * 2.3 + 7.7, uT * 1.4 + .4)) * far;
      vec3 rf = vec3(.10, .2, .24);
      if (uRefOn > .5) {
      vec2 wob = (vec2(vn(vWp.xz * 9.), vn(vWp.xz * 9. + 40.)) - .5) * mix(.035, .004, pud) + rip * .02;
      vec4 rc = uRefM * vec4(vWp, 1.); vec2 ru = rc.xy / rc.w + wob;
      float sp = mix(.05, .006, pud);
      rf = (texture2D(tRef, ru).rgb * 2. + texture2D(tRef, ru + vec2(0., sp)).rgb + texture2D(tRef, ru - vec2(0., sp)).rgb + texture2D(tRef, ru + vec2(sp * .25, sp * .5)).rgb + texture2D(tRef, ru - vec2(sp * .25, sp * .5)).rgb) / 6.;
      }
      float fr = .1 + .9 * pow(1. - max(vd.y, 0.), 3.);
      gl_FragColor.rgb = gl_FragColor.rgb * mix(.95, .5, pud) + min(rf, vec3(1.5)) * fr * mix(.32, .95, pud) + max(rip.x, 0.) * vec3(.1, .16, .17);
    }` : '') + '\n#include <tonemapping_fragment>');
    sh.fragmentShader = f;
  };
  const kind = ['wuv', worldUV, tx && !!tx.glow, info.tintGlow, info.lm, info.wet].map(v => v ? 1 : 0).join('');   // everything that changes the shader's text: materials alike in these share one
  mat.customProgramCacheKey = () => kind;
  return (matCache[m] = mat);
}
const NB4SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];   // in the order of sideLo and sideHi
function buildMeshes(root) {
  building = ROOTS.indexOf(root);
  const CONT = [0x159aa8, 0xe0402c, 0xd8c81e, 0xe8871c, 0x2f5fd0, 0xd82f72, 0x8fa3ac];
  const ZT = [0x8a949c, 0x7a828c, 0x9c9088, 0x9aa0a4, 0xffffff, 0x7c8a84, 0x948c90, 0xffffff, 0x747c86, 0xffffff];
  const grp = new Int32Array(N).fill(-1); let ng = 0;
  for (let s0 = 0; s0 < N; s0++) {
    if (MLO[s0] !== M.container || grp[s0] >= 0) continue;
    const st = [s0]; grp[s0] = ng;
    while (st.length) { const i = st.pop(); for (const [ox, oz] of NB4) { const j = i + oz * W + ox; if (j >= 0 && j < N && MLO[j] === M.container && grp[j] < 0) { grp[j] = ng; st.push(j); } } }
    ng++;
  }
  const aoOf = (x, z) => {
    let o = 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const j = (z + dz) * W + x + dx;
      if (j >= 0 && j < N && (LO[j] > 1.0 || (has(S1B[j]) && S1B[j] < 1.5))) o++;
    }
    return Math.max(0.6, 1 - o * 0.05);
  };
  const boxes = {}, ramps = {}, LAP = .001;   // neighbours overlap by a hair, or the dark inside shows through the seams
  const add = (m, x, z, y0, y1, c) => (boxes[m] || (boxes[m] = [])).push([x, z, y0, y1, c]);
  const tc = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const x = i % W, z = (i / W) | 0, m = MLO[i];
    const tint = () => tc.setHex(T0[i] || ZT[ZONE[i]]).multiplyScalar(aoOf(x, z)).getHex();
    if (RMP[i]) (ramps[m] || (ramps[m] = [])).push(i);
    else if (m === M.none) { if (GMAT[i] !== M.none) add(GMAT[i], x, z, BASE, 0, tint()); }
    else if (MAT_INFO[m].boxUV) { add(GMAT[i], x, z, BASE, 0, tint()); add(m, x, z, 0, LO[i], 0xffffff); }
    else add(m, x, z, m === M.container ? 0 : BASE, LO[i], m === M.ground || m === M.tiles || m === M.sand || m === M.lawn || m === M.pave || m === M.floor || m === M.apron || m === M.snow ? tint() : m === M.container ? CONT[grp[i] % CONT.length] : T0[i] || 0xffffff);
    if (has(S1B[i]) && M1[i] !== M.none) add(M1[i], x, z, S1B[i], S1T[i], M1[i] === M.container ? CONT[(grp[i] + 3) % CONT.length] : T1[i] || (M1[i] === M.tiles ? ZT[ZN.flat] : 0xffffff));
    if (has(S2B[i]) && M2[i] !== M.none) add(M2[i], x, z, S2B[i], S2T[i], T2[i] || 0xffffff);
  }
  const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0); unit.setAttribute('uv2', unit.attributes.uv.clone());
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), colr = new THREE.Color();
  // what fills each cell, to leave out the sides nobody can see: they cost time, and shine through the edges as dotted lines
  const fill = new Map(); for (const key in boxes) if (!MAT_INFO[key].inset) for (const [x, z, y0, y1] of boxes[key]) { const i = z * W + x; if (!fill.has(i)) fill.set(i, []); fill.get(i).push([y0, y1]); }
  const open = (x, z, y0, y1) => {
    let lo = y0, hi = y1; if (x < 0 || z < 0 || x >= W || z >= H) return [0, 1];
    for (let again = true; again && lo < hi;) { again = false; for (const [a, b] of fill.get(z * W + x) || []) { if (a <= lo + 1e-3 && b > lo + .03) { lo = b >= hi - 1e-3 ? hi : b - .02; again = true; } else if (b >= hi - 1e-3 && a < hi - .03) { hi = a <= lo ? lo : a + .02; again = true; } } }
    return lo < hi ? [(lo - y0) / (y1 - y0), (hi - y0) / (y1 - y0)] : [0, 0];
  };
  for (const key in boxes) {
    const m = +key, info = MAT_INFO[m], list = boxes[key], ins = info.inset || 0;
    const box = unit.clone(), sLo = new Float32Array(list.length * 4), sHi = new Float32Array(list.length * 4).fill(1), mesh = new THREE.InstancedMesh(box, worldMat(m), list.length);
    if (!ins) list.forEach(([x, z, y0, y1], k) => NB4SIDES.forEach(([a, b], s) => { [sLo[k * 4 + s], sHi[k * 4 + s]] = open(x + a, z + b, y0, y1); }));
    box.setAttribute('sideLo', new THREE.InstancedBufferAttribute(sLo, 4)); box.setAttribute('sideHi', new THREE.InstancedBufferAttribute(sHi, 4));
    list.forEach(([x, z, y0, y1, c], k) => {
      mtx.compose(p.set(cc(x), y0, cc(z)), q, sc.set(CELL - ins + LAP, Math.max(0.01, y1 - y0), CELL - ins + LAP));
      mesh.setMatrixAt(k, mtx); mesh.setColorAt(k, colr.setHex(c));
    });
    mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = !!info.cast; mesh.receiveShadow = true; mesh.frustumCulled = false; if (m === M.ground) NOMIRROR.push(mesh);
    root.add(mesh);
  }
  for (const key in ramps) {
    const pos = [];
    const quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (const i of ramps[key]) {
      const x0 = (i % W) * CELL, z0 = ((i / W) | 0) * CELL, x1 = x0 + CELL, z1 = z0 + CELL, B = BASE;
      const nw = loAt(i, x0, z0), ne = loAt(i, x1, z0), sw = loAt(i, x0, z1), se = loAt(i, x1, z1);
      quad([x0, nw, z0], [x0, sw, z1], [x1, se, z1], [x1, ne, z0]);
      quad([x0, B, z0], [x0, B, z1], [x0, sw, z1], [x0, nw, z0]);
      quad([x1, B, z1], [x1, B, z0], [x1, ne, z0], [x1, se, z1]);
      quad([x1, B, z0], [x0, B, z0], [x0, nw, z0], [x1, ne, z0]);
      quad([x0, B, z1], [x1, B, z1], [x1, se, z1], [x0, sw, z1]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, worldMat(+key));
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }

}
{
  // street lamps: against tall walls, plus the hand-placed ones
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const openGround = i => LO[i] === 0 && !RMP[i] && !has(S1B[i]) && !has(S2B[i]) && MLO[i] === M.ground && ZONE[i] !== ZN.hall;
  const placed = XLAMPS.slice(), cand = [];
  for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) {
    const i = z * W + x; if (!openGround(i)) continue;
    for (const [a, b] of NB4) { const j = i + b * W + a; if (LO[j] >= 3.5 && !RMP[j] && !has(S1B[j]) && MLO[j] !== M.container) { cand.push({ cx: x, cz: z, a, b, y: 0, r: rnd() }); break; } }
  }
  cand.sort((u, v) => u.r - v.r);
  for (const c of cand) { if (placed.length >= 30) break; if (placed.some(l => Math.abs(l.cx - c.cx) + Math.abs(l.cz - c.cz) < 9)) continue; placed.push(c); }
  for (const c of placed) {
    const x = cc(c.cx) + c.a * (CELL / 2 - 0.25), z = cc(c.cz) + c.b * (CELL / 2 - 0.25);
    lamps.push(Object.assign({}, c, { x, z, gx: x - c.a * 0.85, gz: z - c.b * 0.85 }));
  }

  // light map: warm pools under street lamps and ceiling lights, painted lines
  // neon signs: text, centre, size, which way they face (radians), colour
  const PI = Math.PI;
  SIGNS.push(
    { t: 'DUSK CARGO', x: 20, y: 6.7, z: 38.1, w: 11, h: 2, r: 0, c: 0x2ff0dc },
    { t: 'HOTEL ECLIPSE', x: 93, y: 3.9, z: 36.12, w: 10.5, h: 1.05, r: 0, c: 0xff2f6e },
    { t: 'ROOMS', x: 71.85, y: 6.1, z: 27, w: 4.6, h: 1.3, r: -PI / 2, c: 0xffb01e },
    { t: 'OPEN ALL DUSK', x: 60, y: 7.2, z: 117.88, w: 26, h: 3.6, r: PI, c: 0xff5a2c },
    { t: 'NO EXIT', x: 117.88, y: 6.6, z: 74, w: 13, h: 3.2, r: -PI / 2, c: 0xff2f6e },
    { t: 'PORT 7', x: 2.12, y: 7, z: 62, w: 14, h: 3.6, r: PI / 2, c: 0xd8ff3a },
    { t: 'NOODLES', x: 60, y: 6.6, z: 2.12, w: 12, h: 3, r: 0, c: 0x2ff0dc },
    { t: 'UP HERE', x: 105.88, y: 4.4, z: 63, w: 5, h: 1.3, r: -PI / 2, c: 0xd8ff3a },
    { t: 'BAR', x: 81, y: 2.2, z: 93.9, w: 2.2, h: 1.1, r: PI, c: 0xff2f6e },
    { t: 'SHED', x: 83, y: 2.8, z: 103.88, w: 2.6, h: .8, r: PI, c: 0x2ff0dc });
  const LAMPC = { [ZN.port]: 0xff9a2c, [ZN.plaza]: 0xff3a78, [ZN.scrub]: 0x2ff0dc, [ZN.canal]: 0x2ff0dc, [ZN.lot]: 0xd8ff3a, [ZN.yard]: 0xff5a2c };
  lamps.forEach((l, i) => { l.c = l.y > 0 ? 0xff5a2c : LAMPC[ZONE[l.cz * W + l.cx]] || (i % 2 ? 0x2ff0dc : 0xff7a3c); });
  const rgbOf = hex => `${hex >> 16},${hex >> 8 & 255},${hex & 255}`;
  const lmW = W * PX, lmH = H * PX, s = PX / CELL;
  const pool = (g, x, z, r, rgb, a) => { const gr = g.createRadialGradient(x * s, z * s, 0, x * s, z * s, r * s); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect((x - r) * s, (z - r) * s, 2 * r * s, 2 * r * s); };
  const isIn = i => ZONE[i] === ZN.hall || ZONE[i] === ZN.flat;
  const inPath = g => { g.beginPath(); for (let i = 0; i < N; i++) if (isIn(i)) g.rect((i % W) * PX, ((i / W) | 0) * PX, PX, PX); };
  lightMap = canvasTex(lmW, lmH, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, lmW, lmH);
    g.globalCompositeOperation = 'lighter';
    for (const l of lamps) if (l.y === 0) pool(g, l.gx, l.gz, 6.5, rgbOf(l.c), 0.6);
    for (const n of SIGNS) for (let k = -1; k <= 1; k++) pool(g, n.x + Math.sin(n.r) * 2 + Math.cos(n.r) * k * n.w * .3, n.z + Math.cos(n.r) * 2 + Math.sin(n.r) * k * n.w * .3, 3.5 + n.h * 1.6, rgbOf(n.c), 0.4);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000'; inPath(g); g.fill();               // street light doesn't leak indoors
    const ic = document.createElement('canvas'); ic.width = lmW; ic.height = lmH;
    const h = ic.getContext('2d');
    h.globalCompositeOperation = 'lighter';
    for (const L of INLIGHTS) pool(h, L.x, L.z, L.r, L.x > 70 ? '255,150,120' : '190,240,225', 0.6);
    h.globalCompositeOperation = 'destination-in'; h.fillStyle = '#fff'; inPath(h); h.fill();   // ...and indoor light stays in
    g.globalCompositeOperation = 'lighter'; g.drawImage(ic, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(220,220,210,.18)'; g.lineWidth = 2; g.strokeRect(23 * PX, 23 * PX, 14 * PX, 13 * PX);
    g.fillStyle = 'rgba(220,220,200,.22)';
    for (let x = 22; x <= 37; x += 3) { g.fillRect(x * PX, 44 * PX, 2, 4 * PX); g.fillRect(x * PX, 55 * PX, 2, 3 * PX); }
    g.fillStyle = '#000'; g.fillRect(0, 0, lmW, 2); g.fillRect(0, lmH - 2, lmW, 2); g.fillRect(0, 0, 2, lmH); g.fillRect(lmW - 2, 0, 2, lmH);
  });
  lightMap.wrapS = lightMap.wrapT = THREE.ClampToEdgeWrapping; U.tGI.value = lightMap;

  buildMeshes(ROOTS[0]);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), colr = new THREE.Color();

  // lamp posts
  const postGeo = new THREE.CylinderGeometry(0.07, 0.09, 4.6, 6); postGeo.translate(0, 2.3, 0);
  const armGeo = new THREE.BoxGeometry(0.1, 0.1, 0.9); armGeo.translate(0, 4.55, -0.45);
  const headGeo = new THREE.BoxGeometry(0.42, 0.12, 0.26); headGeo.translate(0, 4.5, -0.85);
  const bulbGeo = new THREE.PlaneGeometry(0.34, 0.2); bulbGeo.rotateX(Math.PI / 2); bulbGeo.translate(0, 4.43, -0.85);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x1c2228, roughness: 0.35, metalness: 0.7 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const posts = new THREE.InstancedMesh(postGeo, postMat, lamps.length);
  const arms = new THREE.InstancedMesh(armGeo, postMat, lamps.length);
  const heads = new THREE.InstancedMesh(headGeo, postMat, lamps.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lamps.length);
  // visible shafts of light under every lamp
  const coneGeo = new THREE.CylinderGeometry(0.16, 2.1, 4.3, 14, 1, true);
  const cones = new THREE.InstancedMesh(coneGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT },
    vertexShader: 'attribute vec3 aC; varying vec3 vC; varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ vC=aC; vU=uv; vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vP=p.xyz; vN=normalMatrix*mat3(instanceMatrix)*normal; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec3 vC; varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ float e=abs(dot(normalize(vN),normalize(vP))); float a=pow(clamp(vU.y,0.,1.),2.2)*smoothstep(0.,.9,e)*.42*smoothstep(.6,4.,-vP.z); gl_FragColor=vec4(vC*a,1.); }' }), lamps.length);
  const coneC = new Float32Array(lamps.length * 3), up = new THREE.Vector3(0, 1, 0);
  lamps.forEach((l, i) => {
    q.setFromAxisAngle(up, Math.atan2(l.a, l.b));     // the arm points away from what the lamp is fixed to
    mtx.compose(p.set(l.x, l.y, l.z), q, sc.set(1, 1, 1));
    posts.setMatrixAt(i, mtx); arms.setMatrixAt(i, mtx); heads.setMatrixAt(i, mtx); bulbs.setMatrixAt(i, mtx);
    bulbs.setColorAt(i, colr.copy(hot(l.c, 3.2)).addScalar(0.5));
    mtx.makeTranslation(l.gx, l.y + 2.25, l.gz); cones.setMatrixAt(i, mtx); colr.setHex(l.c).toArray(coneC, i * 3);
  });
  // the glow round every bulb: squares that always face the player, all in one draw
  const glowG = new THREE.InstancedBufferGeometry(), sq = new THREE.PlaneGeometry(2.6, 2.6); glowG.index = sq.index; glowG.setAttribute('position', sq.attributes.position); glowG.setAttribute('uv', sq.attributes.uv); glowG.instanceCount = lamps.length;
  glowG.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(lamps.flatMap(l => [l.gx, l.y + 4.35, l.gz])), 3)); glowG.setAttribute('aC', new THREE.InstancedBufferAttribute(coneC, 3));
  const glows = new THREE.Mesh(glowG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: puffTex } },
    vertexShader: 'attribute vec3 at; attribute vec3 aC; varying vec3 vC; varying vec2 vU; void main(){ vC=aC; vU=uv; vec4 p=modelViewMatrix*vec4(at,1.); p.xy+=position.xy; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying vec2 vU; void main(){ vec4 t=texture2D(map,vU); gl_FragColor=vec4(t.rgb*vC,t.a*.8); }' }));
  glows.frustumCulled = false; ROOTS[0].add(glows);
  coneGeo.setAttribute('aC', new THREE.InstancedBufferAttribute(coneC, 3));
  for (const o of [posts, arms, heads, bulbs, cones]) o.frustumCulled = false;
  posts.castShadow = arms.castShadow = heads.castShadow = true;
  ROOTS[0].add(posts, arms, heads, bulbs, cones);

  // neon tubes along roofs, bridges and the canal
  const C = 0x2ff0dc, P = 0xff2f6e, Y = 0xd8ff3a, O = 0xff5a2c, tubes = [];
  const tube = (x0, y0, z0, x1, y1, z1, c) => tubes.push([x0, y0, z0, x1, y1, z1, c]);
  const loopT = (x0, z0, x1, z1, y, c) => { tube(x0, y, z0, x1, y, z0, c); tube(x0, y, z1, x1, y, z1, c); tube(x0, y, z0, x0, y, z1, c); tube(x1, y, z0, x1, y, z1, c); };
  loopT(5.94, 5.94, 50.06, 38.06, 8.62, C); loopT(71.94, 7.94, 112.06, 36.06, 8.8, P);
  loopT(55.95, 55.95, 64.05, 64.05, 4.4, Y); loopT(53.96, 53.96, 66.04, 66.04, 1.08, O);
  tube(54, 7.6, 9.95, 72, 7.6, 9.95, Y); tube(54, 7.6, 12.05, 72, 7.6, 12.05, Y);
  tube(16, 4.62, 81.95, 102, 4.62, 81.95, O); tube(16, 4.62, 86.05, 102, 4.62, 86.05, O);
  tube(92.05, -.3, 52, 92.05, -.3, 118, C); tube(97.95, -.3, 52, 97.95, -.3, 118, C);
  for (const [x, z] of [[106, 60], [112, 60], [106, 66], [112, 66]]) tube(x, 0, z, x, 7.2, z, Y);
  for (const [x, z] of [[6, 38], [50, 38], [72, 36], [112, 36], [72, 8]]) tube(x, 0, z, x, 8.6, z, x < 60 ? C : P);
  tube(2.05, 9.7, 2, 2.05, 9.7, 118, Y); tube(117.95, 9.7, 2, 117.95, 9.7, 118, P); tube(2, 9.7, 2.05, 118, 9.7, 2.05, C); tube(2, 9.7, 117.95, 118, 9.7, 117.95, O);
  const tubeMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), tubes.length);
  q.identity();
  tubes.forEach(([x0, y0, z0, x1, y1, z1, c], k) => {
    mtx.compose(p.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), q, sc.set(Math.abs(x1 - x0) + .07, Math.abs(y1 - y0) + .07, Math.abs(z1 - z0) + .07));
    tubeMesh.setMatrixAt(k, mtx); tubeMesh.setColorAt(k, hot(c, 2.1));
  });
  tubeMesh.frustumCulled = false; ROOTS[0].add(tubeMesh);

  // signs: hollow tube lettering, redrawn once the display face has loaded
  const FACE = "900 96px Anybody, 'Arial Black', Impact, sans-serif";
  const backs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x0a0d10, roughness: .3, metalness: .5 }), SIGNS.length); backs.count = 0; backs.frustumCulled = false; ROOTS[0].add(backs);
  const signs = SIGNS.map(s => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.max(64, Math.min(512, Math.round(1024 * s.h / s.w)));
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: t, color: hot(0xffffff, 1.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(s.x, s.y, s.z); m.rotation.y = s.r; ROOTS[0].add(m);
    mtx.compose(p.set(s.x - Math.sin(s.r) * .05, s.y, s.z - Math.cos(s.r) * .05), q.setFromAxisAngle(up, s.r), sc.set(s.w + .3, s.h + .3, 1)); backs.setMatrixAt(backs.count++, mtx);
    s.m = m;
    return () => {
      const g = c.getContext('2d'), w = c.width, h = c.height, col = '#' + s.c.toString(16).padStart(6, '0');
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.strokeStyle = col; g.lineWidth = Math.max(3, h * .018); g.strokeRect(h * .07, h * .07, w - h * .14, h - h * .14);
      g.font = FACE; const tw = g.measureText(s.t).width, sx = (w - h * .5) / tw, sy = h * .6 / 72;
      g.save(); g.translate(w / 2, h / 2 + h * .03); g.scale(Math.min(sx, sy * 1.9), sy);
      g.shadowColor = col; g.shadowBlur = 26; g.globalAlpha = .28; g.fillStyle = col; g.fillText(s.t, 0, 0); g.globalAlpha = 1;
      g.lineWidth = 6; g.strokeText(s.t, 0, 0); g.shadowBlur = 0; g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.strokeText(s.t, 0, 0); g.restore();
      t.needsUpdate = true;
    };
  });
  // a news ticker that scrolls along both sides of the overpass
  const tick = document.createElement('canvas'); tick.width = 2048; tick.height = 64;
  const tickT = new THREE.CanvasTexture(tick); tickT.wrapS = THREE.RepeatWrapping; tickT.repeat.set(4, 1);
  const drawTick = () => {
    const g = tick.getContext('2d'); g.fillStyle = '#080402'; g.fillRect(0, 0, 2048, 64); g.fillStyle = '#ff7a30'; g.font = "800 40px Anybody, 'Arial Black', sans-serif"; g.textBaseline = 'middle';
    g.fillText('ECLIPSE IN PROGRESS  ///  STORM WARNING  ///  DRONES HAVE RIGHT OF WAY  ///', 20, 34, 2010);
    g.fillStyle = '#080402'; for (let x = 0; x < 2048; x += 5) g.fillRect(x, 0, 1.4, 64); for (let y = 0; y < 64; y += 5) g.fillRect(0, y, 2048, 1.4); tickT.needsUpdate = true;
  };
  for (const [z, r] of [[81.94, PI], [86.06, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(86, .5), new THREE.MeshBasicMaterial({ map: tickT, color: hot(0xffffff, 1.7) })); m.position.set(59, 4.93, z); m.rotation.y = r; ROOTS[0].add(m); }
  const drawSigns = () => { signs.forEach(f => f()); drawTick(); };
  drawSigns();
  if (document.fonts && document.fonts.load) document.fonts.load('900 96px Anybody').then(drawSigns, () => {});
  ANIM.push(t => { if (curMap) return; tickT.offset.x = (t * .02) % 1; SIGNS[4].m.material.opacity = CALM ? 1 : (Math.sin(t * 1.7) > -.92 ? 1 : .35); });

  // ceiling light panels indoors, and a few real lights in the big rooms
  const fx = [];
  for (const L of INLIGHTS) for (const y of L.ys) fx.push([L.x, y, L.z]);
  const fixtures = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.05, 0.16), new THREE.MeshBasicMaterial({ color: hot(0xffd2a0, 2.2) }), fx.length);
  q.identity();
  fx.forEach(([x, y, z], k) => { mtx.compose(p.set(x, y, z), q, sc.set(1, 1, 1)); fixtures.setMatrixAt(k, mtx); });
  fixtures.frustumCulled = false; ROOTS[0].add(fixtures);
  for (const L of PLIGHTS) { const pl = new THREE.PointLight(L.x > 60 ? 0xff7a90 : 0x8ff0e0, L.i * 1.5, L.d, 2); pl.position.set(L.x, L.y, L.z); ROOMS.push(pl); scene.add(pl); }

  // canal water: reflects the world, with glowing veins drifting through it
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3 * CELL, 33 * CELL), new THREE.ShaderMaterial({ transparent: true, uniforms: { tN: U.tN, uT: U.uT, tRef: U.tRef, uRefM: U.uRefM, uRefOn: { value: 1 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: GL_NOISE + `uniform float uT; uniform sampler2D tRef; uniform mat4 uRefM; varying vec3 vW;
    void main(){ vec2 p=vW.xz; float a=vn(p*1.7+vec2(0.,uT*.9)), b=vn(p*2.9-vec2(uT*.4,uT*.7)); vec2 n=vec2(a-.5,b-.5);
    float v=pow(1.-abs(fbm(p*.9+n*.8+vec2(0.,uT*.25))*2.-.95),14.);
    vec4 r=uRefM*vec4(vW,1.); vec3 rf=min(texture2D(tRef,r.xy/r.w+n*.09).rgb,vec3(4.)); vec3 vd=normalize(cameraPosition-vW);
    float fr=.2+.8*pow(1.-max(vd.y,0.),3.); gl_FragColor=vec4(vec3(.01,.07,.08)+rf*fr+vec3(.1,1.3,1.05)*v*.8,.93); }` }));
  water.rotation.x = -Math.PI / 2; water.position.set(47 * CELL + CELL / 2, -2.3, 26 * CELL + 33 * CELL / 2);
  ROOTS[0].add(water); NOMIRROR.push(water); freeze(ROOTS[0]);
}

