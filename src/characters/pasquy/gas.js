// Toxic fart: a thick wall of gas. Nobody sees through it, whoever stands in it chokes, and he heals. It is one of the game's
// smoke clouds (popSmoke) that says what else it is under `own`
const toxic = damage('toxic fart', { source: nearestGas }), choke = tint('radial-gradient(ellipse at center, rgba(150,190,30,.3) 20%, rgba(96,130,10,.78) 100%)');
const GAS_HEAL = 7.5;   // health a second for whoever made the cloud
const parp = () => { let t = 0, f = 128; for (let k = 0; k < 17; k++) { const d = .026 + Math.random() * .03; tone('sawtooth', f * vary(.24), f * .72, d + .02, .26 * (1 - k / 24), t); if (k % 3 === 0) noise(420, 160, .15, d, 'lowpass', t, 2); t += d; f *= .967; } noise(2400, 800, .07, .7, 'bandpass', .12, .7, .1); };
const isGas = c => c.life > 0 && !!c.own && c.own.what === toxic;
// by: '' for yours, otherwise the id of whoever made it
function letGo(x, y, z, by) { const c = popSmoke({ x, y: y + .6, z }, true); c.own = { what: toxic, by, tk: .25, map: 'rgba(170,205,50,.6)' }; c.life = 7; c.mat.color.setHex(0x9dbb2a); sfx(parp, 0, { x, y: y + .8, z }); }
const showGas = online('gas', (p, x, y, z) => letGo(x, y, z, p.id));
function fart() { const P = player.pos; letGo(P.x, player.y, P.z, ''); showGas(P.x, player.y, P.z); rumble(.5, .2, 350); }
function botFart(b, { d3 }) { if (d3 > 9) return false; showGas.as(b, b.pos.x, b.y, b.pos.z); }
function nearestGas() { let n = null, nd = 8; for (const c of clouds) if (isGas(c)) { const d = Math.hypot(c.x - player.pos.x, c.z - player.pos.z); if (d < nd) { nd = d; n = c; } } return n; }
function stepGas(dt) {
  const P = player.pos; let choking = false;
  for (const c of clouds) {
    if (!isGas(c) || c.r < 1.2) continue; const inside = (x, y, z) => Math.abs(y - c.y) < 2.6 && Math.hypot(x - c.x, z - c.z) < c.r * .95, here = state.dead <= 0 && inside(P.x, player.y, P.z);
    if (c.own.by) { botGas(c, inside, dt); if (NET.dm && here) choking = true; continue; }
    if (here && !state.over && player.hp > 0 && player.hp < maxHp()) { const was = Math.ceil(player.hp); player.hp = Math.min(maxHp(), player.hp + GAS_HEAL * dt); if (Math.ceil(player.hp) !== was) updateHUD(); state.note = 'Breathing in: healing'; state.noteT = .3; }
    c.own.tk -= dt; if (c.own.tk <= 0) { c.own.tk = .5; let any = false; withHit(toxic, () => { for (const e of [...enemies]) if (!e.dying && inside(e.pos.x, e.y, e.pos.z)) { damageEnemy(e, 14, false); any = true; } }); if (any) hitFeedback(1); }
  }
  choke(choking); if (choking) cough(dt);
}
function botGas(c, inside, dt) {
  if (!myBot(c.own.by) || (c.own.tk -= dt) > 0) return; c.own.tk = .5; const b = BOT.sims.get(c.own.by);
  if (b.dead <= 0 && inside(b.pos.x, b.y, b.pos.z)) b.hp = Math.max(b.hp, Math.min(100, b.hp + GAS_HEAL * .5));
  for (const t of botFoes(b)) if (inside(t.pos.x, t.y, t.pos.z)) botDeal(b, t.id, 8.4, 0, toxic);
}
// ---- how it looks: an opaque core that nothing shows through, wrapped in dense puffs, and a fog in front of whoever is inside
const GAS_PUFFS = 84, puffPos = (() => { const o = [], a = new Float32Array(GAS_PUFFS * 4); for (let i = 0; i < GAS_PUFFS; i++) { const y = 1 - i / (GAS_PUFFS - 1) * 1.55, r = Math.sqrt(Math.max(0, 1 - y * y)), q = i * 2.39996; a.set([Math.cos(q) * r, y, Math.sin(q) * r, .5 + (i * 7 % 11) / 22], i * 4); } return a; })();
const gasCoreGeo = new THREE.IcosahedronGeometry(1, 3), gasPuffGeo = new THREE.InstancedBufferGeometry(); { const q = new THREE.PlaneGeometry(2, 2); gasPuffGeo.setIndex(q.index); gasPuffGeo.setAttribute('position', q.attributes.position); gasPuffGeo.setAttribute('pp', new THREE.InstancedBufferAttribute(puffPos, 4)); gasPuffGeo.instanceCount = GAS_PUFFS; }
const GAS_COL = 'const vec3 GL=vec3(.50,.50,.19), GD=vec3(.12,.135,.035);';
const fogCores = clouds.map((c, i) => {
  const g = new THREE.Group(), un = { tN: U.tN, t: { value: 0 }, f: { value: 1 }, sd: { value: i * 3.7 }, R: { value: new THREE.Vector3(1, 1, 1) } };
  const core = new THREE.Mesh(gasCoreGeo, new THREE.ShaderMaterial({ uniforms: un, vertexShader: 'uniform vec3 R; varying vec3 q; void main(){ q=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position*R*.84,1.); }',
    fragmentShader: GL_NOISE + GAS_COL + 'uniform float t; uniform float f; uniform float sd; varying vec3 q; void main(){ float n=fbm(vec2(atan(q.z,q.x)*2.+sd,q.y*2.5-t*.3)); if(f<1.&&n>f*1.1) discard; gl_FragColor=vec4(mix(GD,GL,clamp(.2+q.y*.35+n*.5,0.,1.)),1.); }' }));
  const puffs = new THREE.Mesh(gasPuffGeo, new THREE.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec4 pp; uniform vec3 R; uniform float t; uniform float sd; varying vec2 p; varying float s1; varying float up; varying float nr; void main(){ s1=pp.w*17.+sd; vec3 o=pp.xyz; float a=t*(.1+pp.w*.12); o.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*o.xz; o*=.97+.05*sin(t*1.3+s1); up=o.y; float s=(.27+pp.w*.22)*R.x; vec4 c=modelViewMatrix*vec4(o*R,1.); nr=smoothstep(.9,2.8,-c.z); p=position.xy; c.xy+=position.xy*s; c.z+=min(s*.6,max(0.,-c.z-1.)); gl_Position=projectionMatrix*c; }',
    fragmentShader: GL_NOISE + GAS_COL + 'uniform float t; uniform float f; varying vec2 p; varying float s1; varying float up; varying float nr; void main(){ float r=length(p); if(r>1.) discard; vec2 w=vec2(fbm(p*1.6+s1+vec2(0.,-t*.25)),fbm(p*1.6-s1+vec2(t*.2,3.))); float n=fbm(p*1.35+w*1.1+s1); float d=1.-r+(n-.48)*.8; float a=smoothstep(.03,.46,d)*smoothstep(1.,.82,r)*f*nr; vec3 N=vec3(p+(w-.47)*.6,sqrt(max(0.,1.-r*r))); float l=clamp(.42+dot(normalize(N),vec3(-.25,.72,.35))*.42+up*.2+(n-.47)*.75,0.,1.); gl_FragColor=vec4(mix(GD,GL,l),a); }' }));
  core.frustumCulled = puffs.frustumCulled = false; puffs.renderOrder = 3; g.add(core, puffs); g.visible = false; g.userData.u = un; scene.add(g); return g;
});
const fogIn = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: { tN: U.tN, t: { value: 0 }, a: { value: 0 } },
  vertexShader: 'varying vec3 q; void main(){ q=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: GL_NOISE + GAS_COL + 'uniform float t; uniform float a; varying vec3 q; void main(){ vec3 d=normalize(q); vec2 w=vec2(fbm(d.xy*2.2+vec2(d.z*1.5,-t*.3)),fbm(d.zy*2.2+vec2(t*.25,d.x*1.5+4.))); float n=fbm(d.xy*3.+w*2.2+d.z*2.); gl_FragColor=vec4(mix(GD,GL,clamp(n*1.25+d.y*.25-.12,0.,1.))*.85,a); }' }));
fogIn.visible = false; fogIn.renderOrder = 60; fogIn.frustumCulled = false; scene.add(fogIn); NOMIRROR.push(fogIn);
const FOG_H = 2.2, FOG_Y = 1.05;
function drawGas() {
  let a = 0; const cam = camera.position;
  clouds.forEach((c, i) => {
    const m = fogCores[i], on = isGas(c); m.visible = on; if (!on) return;
    const rr = c.r * .97, k = Math.min(1, c.r / 4.2), u = m.userData.u; m.position.set(c.x, c.y + FOG_Y * k, c.z); u.R.value.set(rr, FOG_H * k, rr); u.t.value = gameT; u.f.value = Math.min(1, c.life / 1.1);
    const q = Math.hypot((cam.x - c.x) / rr, (cam.y - m.position.y) / (FOG_H * k), (cam.z - c.z) / rr), z = Math.max(0, Math.min(1, (1.42 - q) / .42)); a = Math.max(a, z * Math.min(1, c.life / .9));
  });
  fogIn.visible = a > 0; if (a > 0) { fogIn.position.copy(cam); fogIn.material.uniforms.t.value = gameT; fogIn.material.uniforms.a.value = a; }
}
function clearGas() { for (const m of [...fogCores, fogIn]) m.visible = false; choke(false); }
