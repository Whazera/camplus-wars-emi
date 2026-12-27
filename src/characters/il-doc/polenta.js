// Polenta cannon: lobbed blobs that burst and leave a sticky pool
const cannonHit = damage('polenta cannon', { charge: false, blast: true });
sparkMats.polenta = { color: hot(0xffb81e, 1.5) };
const CANNON_GEO = (() => {
  const cy = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), X = new THREE.BoxGeometry(1, 1, 1), S = new THREE.SphereGeometry(1, 12, 8), H = Math.PI / 2, z3 = [0, 0, 0], Cu = 0xd07a3c, Y = 0xffc52a, Wd = 0x8a5a30;
  return forge([[cy(.1, .1, .8), [0, .02, -.16], [H, 0, 0], 1, Cu, 0], [cy(.15, .105, .13), [0, .02, -.6], [-H, 0, 0], 1, Cu, 0], [cy(.125, .125, .03), [0, .02, -.655], [H, 0, 0], 1, Y, .9], [cy(.108, .108, .03), [0, .02, -.35], [H, 0, 0], 1, 0x7c4422, 0], [cy(.108, .108, .03), [0, .02, .02], [H, 0, 0], 1, 0x7c4422, 0],
    [cy(.085, .055, .09), [0, .145, -.3], z3, 1, Cu, 0], [S, [0, .19, -.3], z3, [.078, .035, .078], Y, .7], [S, [.03, .212, -.31], z3, [.03, .022, .03], Y, .7], [cy(.007, .007, .16), [-.03, .25, -.29], [.25, 0, .35], 1, Wd, 0], [X, [0, -.12, .06], [.15, 0, 0], [.05, .17, .06], Wd, 0], [X, [0, -.1, -.25], z3, [.05, .11, .06], Wd, 0], [S, [.07, -.09, -.5], z3, [.02, .05, .02], Y, .7]]);
})();
const cannonView = inHand(new THREE.Mesh(CANNON_GEO, propMat));
const bang = () => { thump(125, .95, .24); noise(1100, 200, .55, .2, 'lowpass', 0, 2); tone('sine', 230, 90, .16, .35, .02); noise(420, 900, .16, .14, 'bandpass', .06, 3); };
const splash = () => { noise(1500, 190, .6, .22, 'lowpass', 0, 2.2); thump(140, .6, .2); for (let k = 0; k < 4; k++) tone('sine', 330 * vary(.5), 150, .07, .13, .05 + k * .055); };
const blobs = [], pools = [], blobMat = new THREE.MeshStandardMaterial({ color: 0xffc52a, roughness: .35, emissive: 0xff9a10, emissiveIntensity: .7 });
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.24, 1), blobMat); m.visible = false; m.castShadow = true; scene.add(m); blobs.push({ m, v: new THREE.Vector3(), alive: false }); }
const poolGeo = new THREE.CircleGeometry(1, 40); poolGeo.rotateX(-Math.PI / 2);
for (let i = 0; i < 12; i++) {
  const m = new THREE.Mesh(poolGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { tN: U.tN, uT: U.uT, k: { value: 0 }, sd: { value: i * 3.7 } }, vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: GL_NOISE + 'uniform float uT; uniform float k; uniform float sd; varying vec2 p; void main(){ float r=length(p), a=atan(p.y,p.x); float e=.74+.24*vn(vec2(cos(a),sin(a))*2.2+sd); float s=smoothstep(e,e-.06,r); float b=vn(p*7.+sd+vec2(0.,uT*.25)), h=smoothstep(.62,.8,vn(p*4.-uT*.2+sd)); vec3 c=mix(vec3(.86,.5,.06),vec3(1.05,.78,.18),b)+h*.3; c*=.72+.28*smoothstep(e,e-.25,r); gl_FragColor=vec4(c,s*k*.96); }' }));
  m.visible = false; scene.add(m); const q = { m, x: 0, y: 0, z: 0, t: 0, r: 4 }; pools.push(q); goo.push(q);   // everybody who walks on them slows down
}
// owner: '' for yours, otherwise the id of whoever fired. Yours do the damage here, those of the bots where the bots are run
function lob(o, v, owner) { const b = blobs.find(q => !q.alive); if (!b) return; b.alive = b.m.visible = true; b.owner = owner; b.t = 0; b.m.position.copy(o); b.v.copy(v); }
const showShot = online('shot', (p, x, y, z, vx, vy, vz) => { sfx(bang, 0, _na.set(x, y, z)); lob(_na, _nd.set(vx, vy, vz).clampLength(0, 32), p.id); });
function shootCannon() {
  state.recoil = 1; aimDir(0, _dir); const o = spawnPoint(_dir, .8).clone(); o.y -= .12; const v = _dir.clone().multiplyScalar(27); v.y += 2.2;
  lob(o, v, ''); showShot(o.x, o.y, o.z, v.x, v.y, v.z); state.kickP = Math.min(.35, state.kickP + .07); rumble(1, .5, 180); sfx(bang);
}
function botCannon(b, { t, d, fx, fz, L }) {
  b.shotCd = .95 - b.lv * .12; const v = 27, T = d / v, e = d * L.aim;
  showShot.as(b, b.pos.x + fx * 1.4, b.y + 1.45, b.pos.z + fz * 1.4, fx * v + gauss() * e, (t.y + .7 - b.y - 1.45) / Math.max(.15, T) + 5.5 * T, fz * v + gauss() * e);
}
function splat(b) {
  const p = b.m.position; b.alive = b.m.visible = false; const y = Math.max(-3, surfaceAt(p.x, p.z, p.y + .3, .4));
  burst(p, 'polenta', 23, 11); ring({ x: p.x, y, z: p.z }, 5.5, 0xffb81e, .5); shock(p, 2.4); boomLight.color.setHex(0xffb030); boomLight.position.set(p.x, p.y + 1, p.z); boomLight.intensity = 2.5; sfx(splash, 0, p);
  const q = pools.reduce((a, c) => c.t < a.t ? c : a); q.t = 6; q.x = p.x; q.y = y; q.z = p.z; q.ghost = !!b.owner; q.m.visible = true; q.m.position.set(p.x, y + .035, p.z);
  if (!b.owner) areaHit(p, 4.6, 115, 0, cannonHit); else if (myBot(b.owner)) botArea(BOT.sims.get(b.owner), p.x, p.y, p.z, 4.6, 69, .5, cannonHit, true);
}
function stepPolenta(dt) {
  for (const b of blobs) { if (!b.alive) continue; b.t += dt; b.v.y -= 11 * dt; const p = b.m.position; p.addScaledVector(b.v, dt); b.m.rotation.x += dt * 7; b.m.scale.set(1 + Math.sin(b.t * 22) * .16, 1 - Math.sin(b.t * 22) * .16, 1); if (Math.random() < dt * 40) burst(p, 'polenta', 1, 1.5); let hit = p.y < -6 || b.t > 5 || solidPoint(p.x, p.y, p.z) || (b.owner && NET.dm && nearMe(p, .8)); if (!hit) for (const e of enemies) if (!e.dying && chest(e).distanceTo(p) < 1.05) { hit = true; break; } if (hit) { p.addScaledVector(b.v, -dt); splat(b); } }
  for (const q of pools) { if (q.t <= 0) continue; q.t -= dt; const g = Math.min(1, (6 - q.t) * 5); q.m.scale.setScalar(q.r * (.4 + g * .6)); q.m.material.uniforms.k.value = Math.min(1, q.t * 1.5); if (q.t <= 0) q.m.visible = false; }
}
function clearPolenta() { for (const b of blobs) b.alive = b.m.visible = false; for (const q of pools) { q.t = 0; q.m.visible = false; } }
function holdCannon() {
  if (!state.shotsLeft || state.deaf > 0) return; cannonView.visible = true;
  cannonView.position.set(.26 + Math.sin(state.bob) * .012, -.3 + Math.abs(Math.cos(state.bob)) * .01, -.52 + state.recoil * .13); cannonView.rotation.set(state.recoil * .16, 0, 0);
}
