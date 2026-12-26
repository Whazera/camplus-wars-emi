// ================= Enemies =================
const TYPES = {
  grunt:  { color: 0xc8453a, hp: 70, speed: 2.6, score: 100, keep: 9 },
  rusher: { color: 0xe38b2c, hp: 45, speed: 5.4, score: 75, keep: 0.9 }
};
const EN_GEO = (() => {
  const X = new THREE.BoxGeometry(1, 1, 1), I = new THREE.IcosahedronGeometry(1, 0), O = new THREE.OctahedronGeometry(1, 0), S = new THREE.SphereGeometry(1, 8, 6);
  const cy = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), co = (r, h, n = 4) => new THREE.ConeGeometry(r, h, n);
  const D = 0x1d232b, G = 0x59646f, R = 0xe02a3c, RH = 0xff2f4e, A = 0xff8a1a, AH = 0xffb01e, z3 = [0, 0, 0];
  const both = f => [...f(-1), ...f(1)];
  // grunt: a heavy walking gun platform
  const gb = forge([
    [cy(.4, .25, .62), [0, 1.22, 0], z3, [1, 1, .72], D, 0], [X, [0, 1.34, .24], [-.22, 0, 0], [.5, .3, .14], R, 0], [X, [0, 1.08, .24], [.22, 0, 0], [.34, .2, .1], G, 0],
    [O, [0, 1.21, .33], z3, [.08, .11, .06], RH, 2.6], [cy(.2, .16, .16), [0, .88, 0], z3, 1, G, 0], [cy(.1, .14, .14), [0, 1.57, 0], z3, 1, G, 0],
    [cy(.17, .25, .34), [0, 1.78, 0], z3, 1, D, 0], [X, [0, 1.95, -.02], [.1, 0, 0], [.3, .07, .36], R, 0], [X, [0, 1.79, .205], z3, [.33, .065, .06], 0xffd23a, 4], [X, [0, 1.67, .2], z3, [.16, .08, .08], G, 0],
    [X, [0, 1.26, -.3], z3, [.44, .46, .18], G, 0], [X, [-.1, 1.3, -.4], z3, [.06, .32, .02], RH, 2.2], [X, [.1, 1.3, -.4], z3, [.06, .32, .02], RH, 2.2],
    ...both(s => [[I, [s * .46, 1.44, 0], [.3, .4, 0], [.2, .19, .22], R, 0], [X, [s * .49, 1.42, .02], z3, [.03, .05, .36], RH, 2], [cy(.07, .06, .36), [s * .5, 1.18, .02], z3, 1, D, 0], [co(.035, .5), [s * .17, 1.82, -.26], [-.35, 0, s * -.25], 1, G, 0]]),
    [cy(.085, .1, .52, 8), [.5, 1.0, .24], [Math.PI / 2, 0, 0], 1, G, 0], [cy(.1, .1, .05, 8), [.5, 1.0, .5], [Math.PI / 2, 0, 0], 1, RH, 2.6], [X, [-.5, .98, .1], z3, [.13, .15, .24], G, 0]]);
  const gl = forge([[S, [0, 0, 0], z3, .12, G, 0], [cy(.11, .08, .42), [0, -.22, .04], [-.15, 0, 0], 1, D, 0], [O, [0, -.44, .1], z3, .1, RH, 2], [cy(.07, .11, .36), [0, -.62, .02], [.2, 0, 0], 1, G, 0], [X, [0, -.7, .1], [.2, 0, 0], [.14, .22, .06], R, 0], [X, [0, -.81, .07], z3, [.2, .08, .36], D, 0]]);
  // rusher: a hunched, blade-armed sprinter
  const rb = forge([
    [cy(.3, .2, .75), [0, 1.2, .02], [.42, 0, 0], [1, 1, .8], D, 0], [X, [0, 1.36, .24], [.5, 0, 0], [.42, .4, .1], A, 0], [cy(.16, .14, .18), [0, .9, -.08], z3, 1, G, 0],
    [co(.24, .62, 5), [0, 1.76, .2], [Math.PI / 2 + .1, 0, 0], [1, 1, .72], D, 0], [X, [0, 1.9, .08], [.25, 0, 0], [.22, .06, .46], A, 0], ...both(s => [[X, [s * .1, 1.8, .33], [0, s * .5, s * .35], [.15, .04, .05], 0xfff04a, 4.5]]), [X, [0, 1.66, .32], z3, [.18, .035, .06], AH, 2.8],
    ...[0, 1, 2, 3].map(k => [co(.07, .5 - k * .07, 3), [0, 1.66 - k * .2, -.28 - k * .02], [-.95 - k * .2, 0, 0], 1, k % 2 ? A : AH, k % 2 ? 0 : 2.5]),
    ...both(s => [[I, [s * .38, 1.44, .04], z3, [.15, .16, .17], A, 0], [cy(.06, .05, .42), [s * .46, 1.24, .14], [-.7, 0, s * .15], 1, D, 0], [co(.09, 1.0, 3), [s * .45, 1.12, .7], [Math.PI / 2 + .12, 0, 0], [.35, 1, 1], G, 0], [X, [s * .45, 1.05, .66], [.12, 0, 0], [.02, .02, .86], AH, 2.8]])]);
  const rl = forge([[S, [0, 0, 0], z3, .11, G, 0], [cy(.1, .06, .46), [0, -.2, .1], [-.5, 0, 0], 1, D, 0], [O, [0, -.38, .22], z3, .085, AH, 2], [cy(.055, .045, .4), [0, -.52, .08], [.85, 0, 0], 1, G, 0], [cy(.04, .06, .26), [0, -.72, -.02], [-.3, 0, 0], 1, D, 0], [co(.07, .34, 4), [0, -.82, .12], [Math.PI / 2, 0, 0], [1, 1, .6], A, 0]]);
  return { grunt: { body: gb, leg: gl }, rusher: { body: rb, leg: rl } };
})();
function droneMat(metal = 0.55, rough = 0.32) {
  const dis = { value: 1 }, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, envMapIntensity: 0.8 });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U); sh.uniforms.uDis = dis;
    sh.vertexShader = 'attribute float glow; varying float vGl; varying vec3 vO; varying vec3 vWp; varying vec3 vWn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGl = glow; vO = position; vWp = (modelMatrix * vec4(position, 1.)).xyz; vWn = mat3(modelMatrix) * normal;');
    sh.fragmentShader = GL_NOISE + GL_GI + 'uniform float uDis; uniform float uT; varying float vGl; varying vec3 vO; varying vec3 vWp; varying vec3 vWn;\n' + sh.fragmentShader
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor * vGl * (.8 + .2 * sin(uT * 9. + vO.y * 6.));')
      .replace('#include <tonemapping_fragment>', `gl_FragColor.rgb += diffuseColor.rgb * bounce(vWp, vec3(0.)) * 2.;
        gl_FragColor.rgb += vec3(.35, .75, .8) * pow(1. - max(dot(normalize(vViewPosition), normalize(normal)), 0.), 3.) * .7;
        if (uDis > 0.) { float dn = (vn(vO.xy * 9.) + vn(vO.zy * 9. + 9.)) * .5; if (dn < uDis) discard; gl_FragColor.rgb += mix(vec3(6., 1.6, .3), vec3(.3, 5., 4.4), step(.5, uDis * 0.)) * smoothstep(.1, 0., dn - uDis); }`);
  };
  mat.customProgramCacheKey = () => 'drone'; mat.userData.dis = dis;
  return mat;
}
const enemies = [];
function spawnEnemy(type) {
  const T = TYPES[type];
  let n = -1;
  for (let tries = 0; tries < 160 && n < 0; tries++) {
    const c = SPAWN_NODES[(Math.random() * SPAWN_NODES.length) | 0], ci = (c / 3) | 0;
    if (NET.near(cc(ci % W), cc((ci / W) | 0), tries < 90 ? MAPS[curMap].near : MAPS[curMap].near * .55)) continue;
    if (tries < 120 && !(navDist[c] >= 0 && navDist[c] < 1000)) continue;   // prefer spots with a real path to the player
    n = c;
  }
  if (n < 0) return;
  const ci = (n / 3) | 0;
  createEnemy(type, cc(ci % W), cc((ci / W) | 0), NH[n], T.hp * (1 + Math.max(0, state.wave - 1) * 0.07), NET.nextId++);
}
function createEnemy(type, ex, ez, ey, hp, id) {
  const T = TYPES[type], g = new THREE.Group();
  const mat = droneMat(), geo = EN_GEO[type];
  const body = new THREE.Mesh(geo.body, mat); g.add(body);
  const l1 = new THREE.Mesh(geo.leg, mat); l1.position.set(-0.19, 0.86, 0); g.add(l1);
  const l2 = new THREE.Mesh(geo.leg, mat); l2.position.set(0.19, 0.86, 0); g.add(l2);
  const e = { id, type, T, g, mat, l1, l2, hp, sc: type === 'rusher' ? 0.85 : 1, pos: { x: ex, z: ez }, y: ey, vy: 0, navT: 0, tgt: null, los: false, losT: 0, last: null, fireCd: 1 + Math.random() * 1.5, meleeCd: 0, flash: 0, walk: Math.random() * 6, dying: 0, spawnT: 0, chill: 0, frozen: 0, stunT: 0 };
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.position.set(e.pos.x, e.y, e.pos.z); g.scale.setScalar(0.01);
  scene.add(g); enemies.push(e);
  column(e.pos.x, e.y, e.pos.z, type === 'grunt' ? 0xff2f4e : 0xffa01e); ring({ x: e.pos.x, y: e.y, z: e.pos.z }, 2.4, type === 'grunt' ? 0xff2f4e : 0xffa01e, .7);
  return e;
}

