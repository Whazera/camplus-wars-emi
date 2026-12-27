// Picci: a small floating robot girl who shoots for him
const picciHit = damage('Picci', { charge: false }), PINK = hot(0xff6fb5, 3.4);
const hello = () => { [1047, 1319, 1568, 2093].forEach((f, k) => tone('sine', f, f * 1.03, .11, .12, k * .07)); };
const pew = v => { tone('square', 1500 * v, 620, .06, .06); tone('sine', 1100 * v, 500, .08, .16); };
const PICCI_GEO = (() => {
  const X = new THREE.BoxGeometry(1, 1, 1), S = new THREE.SphereGeometry(1, 16, 12), cy = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0], both = f => [...f(-1), ...f(1)], P = 0xff6fb5, W = 0xf6f1f4, D = 0x1c1826, C = 0x5ff6ff;
  return forge([[S, [0, .5, 0], z3, [.24, .22, .22], W, 0], [S, [0, .5, .06], z3, [.2, .165, .18], D, 0], ...both(s => [[S, [s * .078, .505, .215], z3, [.036, .055, .025], C, 5], [X, [s * .125, .56, .2], [0, s * .4, s * .6], [.05, .012, .012], C, 3], [X, [s * .135, .535, .195], [0, s * .4, s * .25], [.045, .012, .012], C, 3], [S, [s * .125, .44, .19], z3, [.03, .016, .01], P, 2.5], [S, [s * .27, .53, -.05], z3, [.09, .13, .1], P, 0], [new THREE.ConeGeometry(.075, .34, 8), [s * .31, .34, -.08], [Math.PI, 0, s * .25], 1, P, 0], [S, [s * .22, .1, .02], z3, .055, W, 0]]),
    [X, [0, .428, .222], z3, [.06, .014, .012], C, 4], [S, [0, .64, -.03], z3, [.235, .12, .22], P, 0], ...both(s => [[new THREE.ConeGeometry(.07, .13, 4), [s * .07, .76, .02], [0, 0, s * 1.57], 1, 0xff3a78, 1.2]]), [S, [0, .76, .02], z3, .035, 0xff3a78, 1.6],
    [cy(.09, .13, .2), [0, .22, 0], z3, 1, W, 0], [cy(.13, .27, .17), [0, .06, 0], z3, 1, P, 0], [cy(.27, .27, .025, 18), [0, -.03, 0], z3, 1, W, .3], [S, [0, .23, .11], z3, [.035, .035, .02], P, 4], [cy(.12, .05, .14), [0, -.12, 0], z3, 1, D, 0], [cy(.05, .02, .12), [0, -.23, 0], z3, 1, C, 5],
    [cy(.035, .045, .24), [.25, .1, .14], [Math.PI / 2, 0, 0], 1, D, 0], [cy(.03, .03, .04), [.25, .1, .27], [Math.PI / 2, 0, 0], 1, P, 5]]);
})();
function makePicci() { const m = new THREE.Mesh(PICCI_GEO, droneMat(.15, .4)); m.material.userData.dis.value = 0; m.castShadow = true; m.scale.setScalar(1.15); m.visible = false; m.userData = { t: 0, sh: 0 }; scene.add(m); return m; }
function movePicci(m, x, y, z, target, dt) {
  const u = m.userData; if (!m.visible) { m.visible = true; m.position.set(x, y, z); column(x, y - 1.2, z, 0xff6fb5); ring({ x, y: y - 1.2, z }, 1.8, 0xff6fb5, .5); }
  u.t += dt; const k = 1 - Math.exp(-dt * 6); m.position.x += (x - m.position.x) * k; m.position.z += (z - m.position.z) * k; m.position.y += (y + Math.sin(u.t * 2.6) * .09 - m.position.y) * k;
  if (target) { let d = Math.atan2(target.x - m.position.x, target.z - m.position.z) - m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.rotation.y += d * Math.min(1, dt * 12); }
  m.rotation.z = Math.sin(u.t * 1.7) * .06; u.fl = Math.max(0, (u.fl || 0) - dt); m.material.emissive.setHex(u.fl > 0 ? 0xffffff : 0);
}
function picciShot(m, to) { const c = Math.cos(m.rotation.y), s = Math.sin(m.rotation.y), x = m.position.x + c * .28 + s * .3, z = m.position.z - s * .28 + c * .3, y = m.position.y + .12; beam(x, y, z, to.x, to.y, to.z, .03, PINK, .12); burst(to, 'flesh', 2, 4); }
const picci = makePicci();
function callPicci() { state.reloading = 0; state.picT = .8; state.pet = picci; sfx(hello); }
function sendPicciHome() { if (picci.visible) { burst(picci.position, 'arc', 8, 5); picci.visible = false; } }
// yours keeps to your left and shoots at whoever is nearest in your sight
function stepPicci(dt) {
  if (!playing(me) || state.spT <= 0) return; const P = player.pos, cam = camera.position;
  const f = player.yaw, tx = P.x - Math.sin(f) * 1.9 - Math.cos(f) * 1.15, tz = P.z - Math.cos(f) * 1.9 + Math.sin(f) * 1.15; let best = null, bd = 24; for (const e of enemies) { if (e.dying) continue; const c = chest(e), d = c.distanceTo(cam); if (d < bd && segLOS(cam.x, cam.y, cam.z, c.x, c.y, c.z)) { bd = d; best = e; } }
  const c = best && chest(best); movePicci(picci, tx, player.y + 1.25, tz, c || cam, dt); state.picT -= dt; if (best && state.picT <= 0) { state.picT = .24; state.spShots++; picciShot(picci, c); withHit(picciHit, () => damageEnemy(best, 13, false)); sfx(pew); }
}
// everybody else's: whom it looks at and shoots at is only a picture, the damage is done by its owner
function othersPicci(p, b, dt) {
  if (p.sp && !p.dead) {
    if (!p.pet) p.pet = makePicci(); let t = null, bd = 24; const see = [...enemies.filter(e => !e.dying && e.peer !== p).map(chest)]; if (NET.dm && state.dead <= 0) see.push(new THREE.Vector3(player.pos.x, player.y + 1, player.pos.z));
    for (const c of see) { const d = Math.hypot(c.x - p.pos.x, c.y - p.y - 1, c.z - p.pos.z); if (d < bd) { bd = d; t = c; } }
    movePicci(p.pet, p.pos.x - Math.sin(p.yaw) * .7 - Math.cos(p.yaw) * 1.05, p.y + 1.35, p.pos.z - Math.cos(p.yaw) * .7 + Math.sin(p.yaw) * 1.05, t, dt); if (p.spNew > 0) { p.spNew--; if (t) picciShot(p.pet, t); }
  } else if (p.pet) { if (p.pet.visible) burst(p.pet.position, 'arc', 12, 6); p.pet.visible = false; }
}
function botPicci(b, { t, d3 }, dt) { if (b.spT <= 0) return; b.tk -= dt; if (b.tk <= 0 && d3 < 24) { b.tk = .24; b.spShots++; botDeal(b, t.id, 7.8, 0, picciHit); } }
