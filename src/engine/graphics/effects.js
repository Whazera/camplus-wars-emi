// ================= Pools =================
// sparks: glowing streaks stretched along their flight, all in one draw call. A folder can add a colour of its own:
// sparkMats.cheese = { color: hot(0xffd25a, 1.5) }, and then burst(p, 'cheese', 6)
const sparkMats = { ice: { color: hot(0x9fe4ff, 2.4) }, arc: { color: hot(0x8ff6ff, 2) }, void: { color: hot(0xa050ff, 3) }, wall: { color: hot(0xffb050, 2) }, flesh: { color: hot(0xff2f5e, 1.9) }, fire: { color: hot(0xff7a20, 2) }, acid: { color: hot(0xd8ff3a, 2.6) } };
const SPN = 900, sparks = [];
const sparkMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), SPN);
sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sparkMesh.setColorAt(0, new THREE.Color()); sparkMesh.frustumCulled = false; sparkMesh.count = 0; scene.add(sparkMesh);
for (let i = 0; i < SPN; i++) sparks.push({ m: { position: new THREE.Vector3(), visible: false, material: sparkMats.wall }, v: new THREE.Vector3(), life: 0, g: 1, s: 1 });
let sparkIdx = 0;
function burst(p, kind, n, force = 6) {
  if (n > 1) n = Math.min(70, n * 3);
  for (let i = 0; i < n; i++) {
    const s = sparks[sparkIdx++ % sparks.length], a = Math.random() * 6.283, u = Math.random() * 1.6 - .6, r = Math.sqrt(Math.max(0, 1 - u * u)), f = force * (.25 + Math.random() * .75);
    s.m.material = sparkMats[kind] || sparkMats.wall; s.m.position.copy(p); s.m.visible = true;
    s.v.set(Math.cos(a) * r * f, u * f, Math.sin(a) * r * f); s.life = 0.3 + Math.random() * .45; s.g = 1; s.s = .5 + Math.random();
  }
}
// beams: bullet tracers and lightning
const BMN = 460, beams = [];
const beamMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), sparkMesh.material, BMN);
beamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); beamMesh.setColorAt(0, new THREE.Color()); beamMesh.frustumCulled = false; beamMesh.count = 0; scene.add(beamMesh);
function beam(ax, ay, az, bx, by, bz, w, col, life) { if (beams.length >= BMN) beams.shift(); beams.push({ a: new THREE.Vector3(ax, ay, az), b: new THREE.Vector3(bx, by, bz), w, col, life, t: life }); }
// scorch marks that glow where a shot landed, then cool
const DCN = 90, decals = []; let decIdx = 0;
const decMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: puffTex, color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }), DCN);
decMesh.setColorAt(0, new THREE.Color()); decMesh.frustumCulled = false; decMesh.count = 0; scene.add(decMesh);
const NAX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(a => new THREE.Vector3(...a));
function scorch(p, dir, col, size) {
  let n = null, bd = 0;
  for (const a of NAX) { const k = -a.dot(dir); if (k > bd && !solidPoint(p.x + a.x * .06, p.y + a.y * .06, p.z + a.z * .06)) { bd = k; n = a; } }
  if (n) decals[decIdx++ % DCN] = { p: p.clone().addScaledVector(n, .03), n, t: 1, col, size };
}
// flat rings and light columns: blasts, arrivals, pickups
const glowShader = frag => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(1, 1, 1) }, k: { value: 0 }, uT: U.uT }, vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ vU=uv; vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform vec3 c; uniform float k; uniform float uT; varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ ' + frag + ' }' });
const ringGeo = new THREE.PlaneGeometry(2, 2); ringGeo.rotateX(-Math.PI / 2);
const colGeo = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true); colGeo.translate(0, .5, 0);
const rings = [], columns = [];
for (let i = 0; i < 36; i++) {
  const m = new THREE.Mesh(ringGeo, glowShader('float l=length(vU-.5)*2.; float a=smoothstep(.62,.95,l)*smoothstep(1.,.96,l); gl_FragColor=vec4(c*a*(1.-k)*2.2,1.);')); m.visible = false; scene.add(m); rings.push({ m, t: 1, r: 1, d: 1 });
  const q = new THREE.Mesh(colGeo, glowShader('float e=abs(dot(normalize(vN),normalize(vP))); gl_FragColor=vec4(c*pow(clamp(1.-vU.y,0.,1.),1.6)*(.3+e)*(1.-k)*1.5,1.);')); q.visible = false; scene.add(q); columns.push({ m: q, t: 1 });
}
let ringIdx = 0, colIdx = 0;
function ring(p, r, hex, d) { const o = rings[ringIdx++ % rings.length]; o.m.position.set(p.x, p.y + .06, p.z); o.m.material.uniforms.c.value.setHex(hex); o.t = 0; o.r = r; o.d = d; o.m.visible = true; }
function column(x, y, z, hex) { const o = columns[colIdx++ % columns.length]; o.m.position.set(x, y, z); o.m.material.uniforms.c.value.setHex(hex); o.t = 0; o.m.visible = true; }
const _ab = new THREE.Vector3();   // for whoever needs to say where: burst(_ab.set(x, y, z), 'fire', 8)
const _fm = new THREE.Matrix4(), _fq = new THREE.Quaternion(), _fs = new THREE.Vector3(), _fp = new THREE.Vector3(), _fd = new THREE.Vector3(), _fc = new THREE.Color(), _fz = new THREE.Vector3(0, 0, 1);
function drawFx(dt) {
  let n = 0;
  for (const s of sparks) {
    if (s.life <= 0 || s.m.position.distanceToSquared(camera.position) < 1.2) continue;
    const L = s.v.length() + 1e-4, w = .022 * s.s * Math.min(1, s.life * 5);
    _fq.setFromUnitVectors(_fz, _fd.copy(s.v).divideScalar(L)); _fm.compose(s.m.position, _fq, _fs.set(w, w, .04 + L * .035));
    sparkMesh.setMatrixAt(n, _fm); sparkMesh.setColorAt(n++, s.m.material.color);
  }
  sendItems(sparkMesh, n);
  for (let i = beams.length - 1; i >= 0; i--) if ((beams[i].life -= dt) <= 0) beams.splice(i, 1);
  beams.forEach((b, i) => {
    _fd.copy(b.b).sub(b.a); const L = _fd.length() + 1e-4, k = b.life / b.t; _fq.setFromUnitVectors(_fz, _fd.divideScalar(L));
    _fm.compose(_fp.copy(b.a).lerp(b.b, .5), _fq, _fs.set(b.w * (.4 + k * .6), b.w * (.4 + k * .6), L)); beamMesh.setMatrixAt(i, _fm); beamMesh.setColorAt(i, _fc.copy(b.col).multiplyScalar(k * k));
  });
  sendItems(beamMesh, beams.length);
  n = 0;
  for (const d of decals) {
    if (d.t <= 0) continue; d.t -= dt * .8;
    _fq.setFromUnitVectors(_fz, d.n); _fm.compose(d.p, _fq, _fs.setScalar(d.size)); decMesh.setMatrixAt(n, _fm); const k = Math.max(0, d.t); decMesh.setColorAt(n++, _fc.copy(d.col).multiplyScalar(k * k));
  }
  sendItems(decMesh, n);
  for (const r of rings) { if (r.t >= 1) continue; r.t = Math.min(1, r.t + dt / r.d); const s = r.r * (1 - Math.pow(1 - r.t, 3)); r.m.scale.set(s, 1, s); r.m.material.uniforms.k.value = r.t; if (r.t >= 1) r.m.visible = false; }
  for (const c of columns) { if (c.t >= 1) continue; c.t = Math.min(1, c.t + dt / .9); const w = .75 * (1 - c.t * .7); c.m.scale.set(w, 9, w); c.m.material.uniforms.k.value = c.t; if (c.t >= 1) c.m.visible = false; }
}
const halo = (hex, k, s, o = .9) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: hot(hex, k), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); h.scale.set(s, s, 1); return h; };
// enemy orbs
const projGeo = new THREE.IcosahedronGeometry(0.15, 1);
const projMat = new THREE.MeshBasicMaterial({ color: hot(0xff3a86, 2.2), fog: false });
const projectiles = [];
for (let i = 0; i < 48; i++) { const m = new THREE.Mesh(projGeo, projMat); m.visible = false; m.add(halo(0xff2f6e, .8, 1.0)); scene.add(m); projectiles.push({ m, v: new THREE.Vector3(), alive: false }); }
// rockets
const rocketGeo = new THREE.CylinderGeometry(0.03, 0.08, 0.5, 8); rocketGeo.rotateX(Math.PI / 2);
const rocketMat = new THREE.MeshBasicMaterial({ color: hot(0xffa030, 2.5) });
const rockets = [];
for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(rocketGeo, rocketMat); m.visible = false; const h = halo(0xff7a20, 2.4, 1.9); h.position.z = -.3; m.add(h); scene.add(m); rockets.push({ m, v: new THREE.Vector3(), alive: false, trail: 0 }); }
// explosions: a billowing fireball that always faces you, burning out into dark smoke
const boomGeo = new THREE.PlaneGeometry(2, 2);
const booms = [];
for (let i = 0; i < 8; i++) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tN: U.tN, k: { value: 0 }, sd: { value: i * 7.3 } },
    vertexShader: 'varying vec2 p; void main(){ p=position.xy; float s=length(modelMatrix[0].xyz)*1.35; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy*s; c.z+=min(s*.55,max(0.,-c.z-1.)); gl_Position=projectionMatrix*c; }',
    fragmentShader: GL_NOISE + `uniform float k; uniform float sd; varying vec2 p;
    void main(){ float r=length(p); if(r>1.) discard; vec2 q=p*(2.3-k*.7)+sd; vec2 w=vec2(fbm(q*1.3-vec2(0.,k*1.6)),fbm(q*1.3+9.2+vec2(k,0.)));
      float n=fbm(q*1.7+w*2.4-vec2(0.,k*1.2)), fine=fbm(q*5.+w*3.);
      float dn=(.86-r)*1.25+(n-.47)*1.7+(fine-.47)*.5-k*k*.75; float a=smoothstep(.0,.32,dn)*(1.-smoothstep(.72,1.,k))*smoothstep(1.,.86,r);
      float heat=dn*(1.75-k*1.9)+(fine-.47)*.7;
      vec3 c=mix(vec3(.035,.03,.04),vec3(.85,.09,.02),smoothstep(.0,.35,heat)); c=mix(c,vec3(1.7,.5,.05),smoothstep(.3,.72,heat)); c=mix(c,vec3(2.6,1.7,.7),smoothstep(.8,1.5,heat));
      gl_FragColor=vec4(c*a,a*.94); }` });
  const m = new THREE.Mesh(boomGeo, mat); m.visible = false; m.renderOrder = 2; m.frustumCulled = false; scene.add(m); booms.push({ m, t: 1, r: 1 });
}
// throwables
const grenGeo = new THREE.IcosahedronGeometry(0.12, 1);
const grenMat = new THREE.MeshStandardMaterial({ color: 0x3a444c, roughness: .3, metalness: .7, emissive: 0xff5a1c, emissiveIntensity: 1.1 });
const smokeCanGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.24, 9);
const smokeCanMat = new THREE.MeshStandardMaterial({ color: 0xb8c4cc, roughness: .25, metalness: .7, emissive: 0x0a5a52 });
const throwables = [];
// smoke clouds
const clouds = [];
for (let i = 0; i < 9; i++) {
  const mat = new THREE.SpriteMaterial({ map: smokeTex, color: 0x7f9ca4, transparent: true, depthWrite: false, opacity: 0 });
  const puffs = [];
  for (let j = 0; j < 7; j++) { const s = new THREE.Sprite(mat); s.visible = false; scene.add(s); puffs.push({ s, ox: 0, oy: 0, oz: 0, k: 1 }); }
  clouds.push({ mat, puffs, x: 0, y: 0, z: 0, r: 0, life: 0, own: null });   // own: set by an ability that makes something else of it
}
// pickups: plain objects lying there, with no light of their own
const unlit = m => { const q = m.clone(); if (q.emissive) q.emissive.setHex(0); return q; };
const PICK = {
  medkit:  { c: 0xff2f5e, geo: new THREE.BoxGeometry(0.5, 0.3, 0.38), mat: new THREE.MeshStandardMaterial({ map: medTex, roughness: 0.55 }) },
  grenade: { c: 0xff7a20, geo: new THREE.IcosahedronGeometry(0.23, 1), mat: unlit(grenMat) },
  smoke:   { c: 0x2ff0dc, geo: new THREE.CylinderGeometry(0.16, 0.16, 0.42, 10), mat: unlit(smokeCanMat) }
};
const pickups = [], PICK_MAX = 128;
// a long round leaves dozens of them on the ground: each kind is one draw, however many there are
for (const k in PICK) { const P = PICK[k].pool = new THREE.InstancedMesh(PICK[k].geo, PICK[k].mat, PICK_MAX); P.count = 0; P.frustumCulled = false; P.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(P); }
function drawPickups() {
  for (const k in PICK) { let n = 0; for (const p of pickups) if (p.kind === k && n < PICK_MAX) { p.m.updateMatrix(); PICK[k].pool.setMatrixAt(n++, p.m.matrix); } sendItems(PICK[k].pool, n); }
}
const MAX_GREN = 5, MAX_SMOKE = 3, MAX_MED = 10, MED_HEAL = 35, MED_TIME = 0.9;

