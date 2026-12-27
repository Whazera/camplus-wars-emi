// Picci: a small floating robot girl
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
const PIC_HP = 75, picAcc = new Map(), myPic = () => hero.ch === 2 && state.spT > 0 && state.dead <= 0 && picci.visible ? picci : null;
const picOf = id => { if (id === NET.me) return myPic(); const p = NET.peers.get(id); return p && p.ch === 2 && p.sp && !p.dead && p.pic && p.pic.visible ? p.pic : null; };
function hitPicci(id, d) {   // hurt somebody else's robot (or one of the bots')
  const m = picOf(id); if (!m || !(d > 0)) return; m.userData.fl = .09; burst(m.position, 'arc', 3, 4);
  if (id === NET.me) hurtPicci(d); else if (myBot(id)) botPicci(id, d); else picAcc.set(id, (picAcc.get(id) || 0) + d);
}
function picsNear(p, r, dmg) { if (NET.dm) for (const q of NET.peers.values()) { const m = q.ch === 2 && picOf(q.id); if (!m) continue; const d = m.position.distanceTo(p); if (d < r && segLOS(p.x, p.y + .2, p.z, m.position.x, m.position.y, m.position.z)) hitPicci(q.id, dmg * (1 - d / r * .5)); } }
function picciBreaks(p) { burst(p, 'fire', 14, 9); burst(p, 'arc', 12, 7); shock(p, 2.2); sfx('smack', 0, p); sfx('clink', 0, p); }
function hurtPicci(d) {
  if (!(d > 0) || !myPic() || state.safe > 0) return; hero.picHp -= d; picci.userData.fl = .09; sfx('clink', 0, picci.position); if (hero.picHp > 0) return;
  picciBreaks(picci.position); picci.visible = false; endSpecial(); state.note = 'Picci was destroyed'; state.noteT = 2.2; updateHUD();
}
function botPicci(id, d) { const b = BOT.sims.get(id); if (!b || b.spT <= 0 || b.safe > 0) return; b.picHp -= d; if (b.picHp <= 0) { const m = picOf(id); if (m) picciBreaks(m.position); b.spT = 0; } }
function picciShot(m, to) { const c = Math.cos(m.rotation.y), s = Math.sin(m.rotation.y), x = m.position.x + c * .28 + s * .3, z = m.position.z - s * .28 + c * .3, y = m.position.y + .12; beam(x, y, z, to.x, to.y, to.z, .03, PICCOL, .12); burst(to, 'flesh', 2, 4); }
const PICCOL = hot(0xff6fb5, 3.4), picci = makePicci();

