// ---- polenta: lobbed blobs that burst and leave a sticky pool
sparkMats.polenta = { color: hot(0xffb81e, 1.5) };
const blobs = [], pools = [], blobMat = new THREE.MeshStandardMaterial({ color: 0xffc52a, roughness: .35, emissive: 0xff9a10, emissiveIntensity: .7 });
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.24, 1), blobMat); m.visible = false; m.castShadow = true; scene.add(m); blobs.push({ m, v: new THREE.Vector3(), alive: false }); }
const poolGeo = new THREE.CircleGeometry(1, 40); poolGeo.rotateX(-Math.PI / 2);
for (let i = 0; i < 12; i++) {
  const m = new THREE.Mesh(poolGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { tN: U.tN, uT: U.uT, k: { value: 0 }, sd: { value: i * 3.7 } }, vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: GL_NOISE + 'uniform float uT; uniform float k; uniform float sd; varying vec2 p; void main(){ float r=length(p), a=atan(p.y,p.x); float e=.74+.24*vn(vec2(cos(a),sin(a))*2.2+sd); float s=smoothstep(e,e-.06,r); float b=vn(p*7.+sd+vec2(0.,uT*.25)), h=smoothstep(.62,.8,vn(p*4.-uT*.2+sd)); vec3 c=mix(vec3(.86,.5,.06),vec3(1.05,.78,.18),b)+h*.3; c*=.72+.28*smoothstep(e,e-.25,r); gl_FragColor=vec4(c,s*k*.96); }' }));
  m.visible = false; scene.add(m); pools.push({ m, x: 0, y: 0, z: 0, t: 0, r: 4 });
}
function lobPolenta(o, v, ghost, owner) { const b = blobs.find(q => !q.alive); if (!b) return; b.alive = b.m.visible = true; b.ghost = ghost; b.owner = owner || ''; b.t = 0; b.m.position.copy(o); b.v.copy(v); }
function areaHit(p, r, dmg, stun, code) {
  let any = false;
  withHit(code, () => { for (const e of [...enemies]) { if (e.dying) continue; const d = Math.hypot(e.pos.x - p.x, (e.y + 1 - p.y) * .8, e.pos.z - p.z); if (d > r || !segLOS(p.x, p.y + .3, p.z, e.pos.x, e.y + 1, e.pos.z)) continue; if (stun) stunFoe(e, stun, stun * .4); damageEnemy(e, dmg * (1 - d / r * .5), false); any = true; } });
  picsNear(p, r, dmg * .6);
  if (any) hitFeedback(1);
}
function splat(b) {
  const p = b.m.position; b.alive = b.m.visible = false; const y = Math.max(-3, surfaceAt(p.x, p.z, p.y + .3, .4));
  burst(p, 'polenta', 23, 11); ring({ x: p.x, y, z: p.z }, 5.5, 0xffb81e, .5); shock(p, 2.4); boomLight.color.setHex(0xffb030); boomLight.position.set(p.x, p.y + 1, p.z); boomLight.intensity = 2.5; sfx('splat', 0, p);
  const q = pools.reduce((a, c) => c.t < a.t ? c : a); q.t = 6; q.x = p.x; q.y = y; q.z = p.z; q.ghost = b.ghost; q.m.visible = true; q.m.position.set(p.x, y + .035, p.z);
  if (!b.ghost) areaHit(p, 4.6, 115, 0, AB); else if (myBot(b.owner)) botArea(BOT.sims.get(b.owner), p.x, p.y, p.z, 4.6, 69, .5, AB, true);
}
function inPolenta(x, y, z, ghostOnly) { for (const q of pools) if (q.t > 0 && (!ghostOnly || q.ghost) && Math.abs(y - q.y) < 1 && Math.hypot(x - q.x, z - q.z) < q.r * .85) return true; return false; }

// ---- stolen food flies back to the thief
const FOOD = (() => { const S = new THREE.SphereGeometry(1, 10, 8), cy = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0], H = Math.PI / 2; return [
  forge([[S, [0, .08, 0], z3, [.12, .15, .12], 0xc06a2c, .3], [cy(.025, .025, .2), [0, -.13, 0], z3, 1, 0xf6efe0, .2], [S, [0, -.24, 0], z3, .04, 0xf6efe0, .2]]),
  forge([[cy(.2, .2, .04, 3), [0, 0, 0], [H, 0, 0], 1, 0xffc843, .4], ...[[0, .05], [-.06, -.05], [.06, -.05]].map(([x, y]) => [cy(.035, .035, .05), [x, y, 0], [H, 0, 0], 1, 0xd83a2a, .4])]),
  forge([[new THREE.TorusGeometry(.11, .055, 8, 14), [0, 0, 0], z3, 1, 0xd89a5a, .2], [new THREE.TorusGeometry(.11, .045, 8, 14), [0, 0, .022], z3, 1, 0xff7ab8, .5]])]; })();
const snacks = []; for (let i = 0; i < 15; i++) { const m = new THREE.Mesh(FOOD[i % 3], propMat); m.visible = false; scene.add(m); snacks.push({ m, t: 1, a: new THREE.Vector3(), to: null, d: .55 }); }
function throwSnack(x, y, z, to) { for (let k = 0; k < 3; k++) { const s = snacks.find(q => q.t >= 1); if (!s) return; s.t = -k * .14; s.a.set(x + (Math.random() - .5) * .5, y + Math.random() * .4, z + (Math.random() - .5) * .5); s.to = to; s.m.visible = true; } }

// ---- stun: a little phone hovers over whoever is stuck scrolling
const stunIcons = []; { const t = canvasTex(64, 96, g => { g.fillStyle = '#0c0e14'; g.fillRect(8, 2, 48, 92); const c = ['#ff2f6e', '#2ff0dc', '#ffb01e']; c.forEach((q, i) => { g.fillStyle = q; g.fillRect(13, 9 + i * 27, 38, 24); }); }); const mt = new THREE.SpriteMaterial({ map: t, color: hot(0xffffff, 1.4), transparent: true, depthWrite: false, fog: false }); for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(mt); s.scale.set(.3, .45, 1); s.visible = false; scene.add(s); stunIcons.push(s); } }
function stunFoe(e, sec, secPlayer) { if (e.isPlayer) { if (myBot(e.peer.id)) botStun(e.peer.id, secPlayer); else ev('z', e.peer.id, r2(secPlayer)); e.zap = secPlayer; } else { e.stunT = Math.max(e.stunT, sec); e.zap = sec; reportFx(e, 0, sec); } }

