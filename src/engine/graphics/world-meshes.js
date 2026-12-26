// ================= World meshes =================
// The grid as something to look at: one instanced draw per material, ramps as merged meshes, textures mapped in world space
const PX = 16;   // pixels per cell of the light map, the light painted on the floor
let lightMap = null, matCache = {};   // of the map being built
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
// a few real lamps for the biggest rooms; each map says where (rooms)
const ROOMS = [0, 1, 2, 3, 4].map(() => { const l = new THREE.PointLight(0xffffff, 0, 1, 2); scene.add(l); return l; });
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
  if (matCache[m]) return matCache[m];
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
