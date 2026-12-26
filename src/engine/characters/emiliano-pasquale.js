// ---- Emiliano's belt rotor and beer, Pasquale's cloud and carbonara
const ROTOR_GEO = (() => { const X = new THREE.BoxGeometry(1, 1, 1), cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0], F = [[cy(.07, .07, .05), [0, 0, 0], z3, 1, 0xc4d2da, 0]]; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); F.push([X, [c * .52, .01, -s * .52], [.12, a, 0], [.96, .014, .12], 0x39434b, 0], [X, [c * .93, .012, -s * .93], [.12, a, 0], [.14, .016, .122], 0xffc83a, .5]); } return forge(F); })();
const discMat = glowShader('float r=length(vU-.5)*2.; float a=atan(vU.y-.5,vU.x-.5); gl_FragColor=vec4(c*smoothstep(1.,.92,r)*smoothstep(.12,.3,r)*(.35+.3*sin(a*4.-uT*38.)),1.);'); discMat.uniforms.c.value.setRGB(.62, .8, .84);
function makeRotor() { const g = new THREE.Group(), d = new THREE.Mesh(ringGeo, discMat); d.position.y = .02; g.add(new THREE.Mesh(ROTOR_GEO, propMat), d); g.userData.disc = d; return g; }
const myRotor = makeRotor(); myRotor.visible = false; scene.add(myRotor); NOMIRROR.push(myRotor);
const skinArm = (sleeve, a, b) => [limb(a, b, .04, .058, sleeve)];
const bottleView = new THREE.Mesh((() => { const cy = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0], G = 0x8a4716, sk = 0xe6b08a, X = BOX; return forge([[cy(.05, .05, .2), [0, 0, 0], z3, 1, G, .18], [cy(.019, .046, .07), [0, .135, 0], z3, 1, G, .18], [cy(.018, .018, .08), [0, .205, 0], z3, 1, G, .18], [cy(.022, .022, .014), [0, .248, 0], z3, 1, 0xe8b87a, 0], [cy(.0515, .0515, .09), [0, -.01, 0], z3, 1, 0xfff0c8, .1], [cy(.052, .052, .02), [0, -.01, 0], z3, 1, 0xd9502c, .2], [X, [-.02, -.03, -.035], z3, [.1, .1, .05], sk, 0], ...[0, 1, 2].map(k => [X, [.05, .005 - k * .034, .01], z3, [.028, .028, .08], sk, 0]), limb([-.03, -.08, -.02], [-.2, -.42, .22], .045, .06, 0x3b7a86)]); })(), propMat);
const PLATE_GEO = (() => { const cy = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), to = (r, t, a = 6.284) => new THREE.TorusGeometry(r, t, 5, 16, a), z3 = [0, 0, 0], H = Math.PI / 2, W = 0xf6f1e6, P = 0xffd25a, F = [[cy(.3, .2, .045), [0, 0, 0], z3, 1, W, .12], [cy(.215, .215, .012), [0, .024, 0], z3, 1, 0xe6dcc4, 0]];
  for (let k = 0; k < 9; k++) F.push([to(.15 - k * .012, .017), [Math.sin(k * 2.1) * .025, .04 + k * .013, Math.cos(k * 2.1) * .025], [H + Math.sin(k) * .22, Math.cos(k * 1.7) * .22, 0], 1, k % 2 ? P : 0xf2bd3c, .28]);
  for (let k = 0; k < 9; k++) F.push([BOX, [Math.cos(k * 2.4) * (.05 + k * .012), .1 + (k % 3) * .022, Math.sin(k * 2.4) * (.05 + k * .012)], [k, k * 2, 0], [.045, .022, .028], k % 2 ? 0xc4553c : 0xe08a6a, .15]); F.push([new THREE.SphereGeometry(1, 12, 8), [0, .165, 0], z3, [.055, .036, .055], 0xff9a10, 2.2]); return forge(F); })();
const plateView = new THREE.Mesh(PLATE_GEO, propMat), plateHand = new THREE.Mesh(forge([[BOX, [.03, -.05, .03], [0, 0, 0], [.17, .04, .14], 0xefc09a, 0], [BOX, [.13, -.01, -.02], [0, 0, .2], [.03, .07, .09], 0xefc09a, 0], limb([.05, -.07, .1], [.16, -.34, .55], .05, .065, 0xc06a2c)]), propMat); plateView.add(plateHand);
plateView.scale.setScalar(.58);
for (const o of [bottleView, plateView]) { o.visible = false; camera.add(o); NOMIRROR.push(o); }

const beerOn = () => hero.ch === 3 && state.spT > 0, maxHp = () => beerOn() ? 125 : 100;
function beerKill() { if (!beerOn() || state.dead > 0) return; const low = player.hp < 125; player.hp = 125; if (low) { sfx('heal'); state.note = 'Kill: health back to 125'; state.noteT = 1; } updateHUD(); }
function doRotorFx(x, y, z) { ring({ x, y, z }, 3.2, 0xbfe8ea, .5); _ab.set(x, y + .25, z); burst(_ab, 'wall', 6, 7); sfx('rotor', 0, _ab); }
function doGas(x, y, z, ghost) { const c = popSmoke({ x, y: y + .6, z }, true); c.tox = true; c.ghost = ghost; c.tk = .25; c.life = 7; c.mat.color.setHex(0x9dbb2a); c.owner = ''; c.btk = .25; sfx('fart', 0, { x, y: y + .8, z }); return c; }
const mines = []; let mineId = 0;
for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(PLATE_GEO, propMat); m.visible = false; m.castShadow = true; scene.add(m); mines.push({ m, v: new THREE.Vector3(), on: false }); }
function dropPlate(id, at, v, owner) { const q = mines.find(o => !o.on) || mines[0]; Object.assign(q, { on: true, id, owner, down: false, t: 0, armed: false }); q.m.visible = true; q.m.position.copy(at); q.m.rotation.set(0, Math.random() * 6, 0); q.v.copy(v); }
function eatPlate(q, x, y, z) {   // the bang; only the cook's own browser deals the damage
  const p = new THREE.Vector3(x, y + .35, z); q.on = q.m.visible = false; explode(p, 4.6, 0, 0, true); burst(p, 'polenta', 23, 14); burst(p, 'flesh', 6, 9); ring({ x, y, z }, 5, 0xffd25a, .5); sfx('plate', 1, p);
  if (!q.owner) { ev('c', q.id, r2(x), r2(y), r2(z)); areaHit(p, 5, 190, 0, AB + 6); }
}
function stepMines(dt) {
  for (const q of mines) {
    if (!q.on) continue; q.t += dt; const p = q.m.position, v = q.v; if (q.owner && !NET.peers.has(q.owner)) { q.on = q.m.visible = false; continue; }
    if (!q.down) {
      v.y -= 14 * dt; const nx = p.x + v.x * dt, nz = p.z + v.z * dt; if (solidPoint(nx, p.y, p.z)) v.x *= -.3; else p.x = nx; if (solidPoint(p.x, p.y, nz)) v.z *= -.3; else p.z = nz; q.m.rotation.y += dt * 9;
      const ny = p.y + v.y * dt; if (v.y < 0 && solidPoint(p.x, ny - .05, p.z)) { const g = surfaceAt(p.x, p.z, p.y, .3); p.y = (g > -Infinity ? g : p.y) + .05; q.down = true; q.t = 0; sfx('plate', 0, p); } else if (v.y > 0 && solidPoint(p.x, ny + .1, p.z)) v.y = 0; else p.y = ny; if (p.y < -8) q.on = q.m.visible = false; continue;
    }
    if (!q.armed && q.t > .5) { q.armed = true; ring({ x: p.x, y: p.y, z: p.z }, 2.7, 0xffb01e, .5); sfx('beep', 0, p); }
    q.m.scale.setScalar(1 + (q.armed ? Math.max(0, Math.sin(q.t * 6)) * .07 : 0)); if (q.t > 45) { q.on = q.m.visible = false; burst(p, 'polenta', 4, 3); continue; }
    if (q.armed && !q.owner) for (const e of enemies) if (!e.dying && Math.abs(e.y - p.y) < 1.7 && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 2.7) { eatPlate(q, p.x, p.y, p.z); break; }
    if (q.on && q.armed && q.owner && myBot(q.owner)) { const b = BOT.sims.get(q.owner); if (botFoes(b).some(t => Math.abs(t.y - p.y) < 1.7 && Math.hypot(t.pos.x - p.x, t.pos.z - p.z) < 2.7)) { const x = p.x, y = p.y, z = p.z; botEv(b, 'c', q.id, r2(x), r2(y), r2(z)); botArea(b, x, y + .35, z, 5, 114, .5, AB + 6, true); } }
  }
}
const GAS_HEAL = 7.5;   // health a second for whoever made the cloud
function stepClouds(dt) {
  let choking = false;
  for (const c of clouds) {
    if (c.life <= 0 || !c.tox || c.r < 1.2) continue; const inside = (x, y, z) => Math.abs(y - c.y) < 2.6 && Math.hypot(x - c.x, z - c.z) < c.r * .95;
    if (c.ghost) { botGas(c, dt); if (NET.dm && state.dead <= 0 && inside(player.pos.x, player.y, player.pos.z)) choking = true; continue; }
    if (state.dead <= 0 && !state.over && player.hp > 0 && player.hp < maxHp() && inside(player.pos.x, player.y, player.pos.z)) { const was = Math.ceil(player.hp); player.hp = Math.min(maxHp(), player.hp + GAS_HEAL * dt); if (Math.ceil(player.hp) !== was) updateHUD(); state.note = 'Breathing in: healing'; state.noteT = .3; }
    c.tk -= dt; if (c.tk <= 0) { c.tk = .5; let any = false; withHit(AB + 5, () => { for (const e of [...enemies]) if (!e.dying && inside(e.pos.x, e.y, e.pos.z)) { damageEnemy(e, 14, false); any = true; } }); if (any) hitFeedback(1); }
  }
  $('gasfx').classList.toggle('on', choking); if (choking) { hero.cough = (hero.cough || 0) - dt; if (hero.cough <= 0) { hero.cough = 1.1; sfx('cough'); } }
}

