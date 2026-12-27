// Carbonara: plates that lie in wait and blow up as soon as a rival comes near
const served = damage('explosive carbonara', { charge: false, blast: true });
const PLATE_GEO = (() => { const cy = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), to = (r, t, a = 6.284) => new THREE.TorusGeometry(r, t, 5, 16, a), z3 = [0, 0, 0], H = Math.PI / 2, W = 0xf6f1e6, P = 0xffd25a, F = [[cy(.3, .2, .045), [0, 0, 0], z3, 1, W, .12], [cy(.215, .215, .012), [0, .024, 0], z3, 1, 0xe6dcc4, 0]];
  for (let k = 0; k < 9; k++) F.push([to(.15 - k * .012, .017), [Math.sin(k * 2.1) * .025, .04 + k * .013, Math.cos(k * 2.1) * .025], [H + Math.sin(k) * .22, Math.cos(k * 1.7) * .22, 0], 1, k % 2 ? P : 0xf2bd3c, .28]);
  for (let k = 0; k < 9; k++) F.push([BOX, [Math.cos(k * 2.4) * (.05 + k * .012), .1 + (k % 3) * .022, Math.sin(k * 2.4) * (.05 + k * .012)], [k, k * 2, 0], [.045, .022, .028], k % 2 ? 0xc4553c : 0xe08a6a, .15]); F.push([new THREE.SphereGeometry(1, 12, 8), [0, .165, 0], z3, [.055, .036, .055], 0xff9a10, 2.2]); return forge(F); })();
const plateView = inHand(new THREE.Mesh(PLATE_GEO, propMat)); plateView.scale.setScalar(.58);
plateView.add(new THREE.Mesh(forge([[BOX, [.03, -.05, .03], [0, 0, 0], [.17, .04, .14], 0xefc09a, 0], [BOX, [.13, -.01, -.02], [0, 0, .2], [.03, .07, .09], 0xefc09a, 0], limb([.05, -.07, .1], [.16, -.34, .55], .05, .065, 0xc06a2c)]), propMat));
const clatter = (v, broken) => { bell(1900 * v, broken ? .16 : .1, .14); noise(5200, 3000, broken ? .3 : .1, broken ? .12 : .04, 'highpass'); if (broken) for (let k = 0; k < 5; k++) bell(2400 * vary(.8), .05, .09, .05 + k * .05); };
const plates = []; let plateN = 0;
for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(PLATE_GEO, propMat); m.visible = false; m.castShadow = true; scene.add(m); plates.push({ m, v: new THREE.Vector3(), on: false }); }
const gone = q => { q.on = q.m.visible = false; };
// owner: '' for yours, otherwise the id of whoever threw it
function throwPlate(id, x, y, z, vx, vy, vz, owner) { const q = plates.find(o => !o.on) || plates[0]; Object.assign(q, { on: true, id, owner, down: false, t: 0, armed: false }); q.m.visible = true; q.m.position.set(x, y, z); q.m.rotation.set(0, Math.random() * 6, 0); q.v.set(vx, vy, vz).clampLength(0, 25); }
const showPlate = online('plate', (p, id, x, y, z, vx, vy, vz) => throwPlate(id, x, y, z, vx, vy, vz, p.id));
function bangFx(q, x, y, z) { const p = new THREE.Vector3(x, y + .35, z); gone(q); explode(p, 4.6, 0, 0, true); burst(p, 'polenta', 23, 14); burst(p, 'flesh', 6, 9); ring({ x, y, z }, 5, 0xffd25a, .5); sfx(clatter, 1, p); return p; }
const showBang = online('bang', (p, id, x, y, z) => { const q = plates.find(o => o.on && o.owner === p.id && o.id === id); if (q) bangFx(q, x, y, z); });
function serve() {
  state.throwP = .3; aimDir(0, _dir); const o = spawnPoint(_dir, .6).clone(), v = _dir.clone().multiplyScalar(13), id = 'p' + ++plateN; o.y -= .15; v.y += 3;
  throwPlate(id, o.x, o.y, o.z, v.x, v.y, v.z, ''); showPlate(id, o.x, o.y, o.z, v.x, v.y, v.z); sfx('throw');
}
function botServe(b, { d, fx, fz }) { b.shotCd = 1; const v = Math.min(12, d * 1.1); showPlate.as(b, 'p' + ++plateN, b.pos.x + fx * .7, b.y + 1.4, b.pos.z + fz * .7, fx * v, 2.5, fz * v); }
function stepPlates(dt) {
  for (const q of plates) {
    if (!q.on) continue; q.t += dt; const p = q.m.position, v = q.v; if (q.owner && !NET.peers.has(q.owner)) { gone(q); continue; }
    if (!q.down) {   // in the air: off the walls, down to the floor
      v.y -= 14 * dt; const nx = p.x + v.x * dt, nz = p.z + v.z * dt; if (solidPoint(nx, p.y, p.z)) v.x *= -.3; else p.x = nx; if (solidPoint(p.x, p.y, nz)) v.z *= -.3; else p.z = nz; q.m.rotation.y += dt * 9;
      const ny = p.y + v.y * dt; if (v.y < 0 && solidPoint(p.x, ny - .05, p.z)) { const g = surfaceAt(p.x, p.z, p.y, .3); p.y = (g > -Infinity ? g : p.y) + .05; q.down = true; q.t = 0; sfx(clatter, 0, p); } else if (v.y > 0 && solidPoint(p.x, ny + .1, p.z)) v.y = 0; else p.y = ny; if (p.y < -8) gone(q); continue;
    }
    if (!q.armed && q.t > .5) { q.armed = true; ring({ x: p.x, y: p.y, z: p.z }, 2.7, 0xffb01e, .5); sfx('beep', 0, p); }
    q.m.scale.setScalar(1 + (q.armed ? Math.max(0, Math.sin(q.t * 6)) * .07 : 0)); if (q.t > 45) { gone(q); burst(p, 'polenta', 4, 3); continue; }
    // only where it was thrown from does it look for somebody, and hurt them; everybody else is told
    const near = (at, y) => Math.abs(y - p.y) < 1.7 && Math.hypot(at.x - p.x, at.z - p.z) < 2.7; if (!q.armed) continue;
    if (!q.owner) { if (enemies.some(e => !e.dying && near(e.pos, e.y))) { const { x, y, z } = p, at = bangFx(q, x, y, z); showBang(q.id, x, y, z); areaHit(at, 5, 190, 0, served); } }
    else if (myBot(q.owner)) { const b = BOT.sims.get(q.owner), { x, y, z } = p; if (botFoes(b).some(t => near(t.pos, t.y))) { showBang.as(b, q.id, x, y, z); botArea(b, x, y + .35, z, 5, 114, .5, served, true); } }
  }
}
function holdPlate() {
  if (!state.shotsLeft || state.deaf > 0) return; plateView.visible = true;
  const k = Math.sin(state.throwP / .3 * Math.PI); plateView.position.set(.22, -.27 - k * .2 + Math.abs(Math.cos(state.bob)) * .01, -.56 - k * .1); plateView.rotation.set(.35, 0, -.08);
}
