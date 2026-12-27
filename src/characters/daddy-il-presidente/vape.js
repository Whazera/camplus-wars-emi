// Toxic vape: a cloud that walks with him and wears down whoever stands in it
const VAPE_T = 5, VAPE_R = 4.2, PURPLE = 0xc79bff, vaped = damage('toxic vape');
const puff = () => { noise(1800, 3600, .16, .55, 'bandpass', 0, 1.6, .12); for (let k = 0; k < 6; k++) noise(5200, 4200, .05, .02, 'highpass', .08 + k * .07); noise(900, 380, .3, .9, 'bandpass', .62, .7, .1); };
const fumes = []; for (let i = 0; i < 110; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xcdb4f2, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); fumes.push({ s, t: 0, d: 1, k: 1, vx: 0, vy: 0, vz: 0 }); } let fumeI = 0;
function fume(x, y, z, mine) {
  const f = fumes[fumeI++ % fumes.length], a = Math.random() * 6.283, r = VAPE_R * (mine ? .42 + Math.random() * .55 : Math.sqrt(Math.random()) * .95), y1 = mine ? .15 + Math.random() * .75 : .2 + Math.random() * 1.6;
  f.s.position.set(x + Math.cos(a) * r, y + y1, z + Math.sin(a) * r); f.t = 0; f.d = 1 + Math.random() * .6; f.k = mine ? .8 : .95; f.z = (mine ? 1.5 : 1.9) + Math.random() * .9; f.vx = Math.cos(a) * .5 - Math.sin(a) * .7; f.vz = Math.sin(a) * .5 + Math.cos(a) * .7; f.vy = .25 + Math.random() * .4; f.s.material.rotation = Math.random() * 6; f.s.material.color.setHex(Math.random() < .3 ? 0x9fe8cf : 0xcdb4f2).multiplyScalar(MAPS[curMap].smoke); f.s.visible = true;
}
function stepFumes(dt) { for (const f of fumes) { if (!f.s.visible) continue; f.t += dt; const k = f.t / f.d; if (k >= 1) { f.s.visible = false; continue; } f.s.position.x += f.vx * dt; f.s.position.y += f.vy * dt; f.s.position.z += f.vz * dt; f.s.material.rotation += dt * .4; f.s.scale.setScalar(f.z * (.7 + k * 1.3)); f.s.material.opacity = f.k * Math.min(1, k * 6) * (1 - k); } }
const vapeView = inHand(new THREE.Mesh((() => { const z3 = [0, 0, 0], sk = 0xe2ad86; return forge([[BOX, [0, 0, 0], z3, [.052, .15, .03], 0x2a2440, 0], [BOX, [0, 0, .0155], z3, [.04, .12, .003], 0xc79bff, .8], [BOX, [0, -.062, .017], z3, [.03, .008, .004], 0x7dffc9, 3.5], [new THREE.CylinderGeometry(.011, .017, .05, 10), [0, .098, 0], z3, 1, 0x14141a, 0], [BOX, [-.012, -.03, -.03], z3, [.085, .1, .035], sk, 0], ...[0, 1, 2].map(k => [BOX, [.038, .02 - k * .032, .004], z3, [.024, .026, .05], sk, 0]), limb([-.03, -.08, -.02], [-.1, -.2, .08], .034, .038, 0xf4f1ea), limb([-.1, -.2, .08], [-.22, -.46, .26], .05, .064, 0x17181d)]); })(), propMat));
const showPuff = online('puff', (p, x, y, z) => sfx(puff, 0, _ab.set(x, y + 1.4, z)));
let owed = 0;   // seconds of smoke still to come out
function inhale() { const P = player.pos; state.vapeT = VAPE_T; state.vapeTk = .35; state.puffT = 1.2; sfx(puff); showPuff(P.x, player.y, P.z); rumble(.3, .3, 300); }
function stepVape(dt) {
  const P = player.pos;
  if (playing(me) && state.vapeT > 0) {
    state.vapeT -= dt; owed += dt; while (owed > .035) { owed -= .035; fume(P.x, player.y, P.z, true); }
    state.vapeTk -= dt; if (state.vapeTk <= 0) { state.vapeTk = .4; ring({ x: P.x, y: player.y + .02, z: P.z }, VAPE_R, PURPLE, .5); let any = false; withHit(vaped, () => { for (const e of [...enemies]) if (!e.dying && Math.abs(e.y - player.y) < 2.2 && Math.hypot(e.pos.x - P.x, e.pos.z - P.z) < VAPE_R + .3 && segLOS(P.x, player.y + 1.2, P.z, e.pos.x, e.y + 1.2, e.pos.z)) { damageEnemy(e, 18, false); any = true; } }); if (any) hitFeedback(1); }
  }
  if (NET.on) for (const p of mates()) if (plays(p, me) && p.on && !p.dead) { p.owed = (p.owed || 0) + dt; while (p.owed > .03) { p.owed -= .03; fume(p.pos.x, p.y, p.pos.z, false); } if (NET.dm && state.dead <= 0 && Math.hypot(p.pos.x - P.x, p.pos.z - P.z) < VAPE_R && Math.abs(p.y - player.y) < 2.2) cough(dt); }
  stepFumes(dt);
}
function holdVape() {
  if (state.puffT <= 0) return; vapeView.visible = true;
  const t = 1.2 - state.puffT, k = Math.min(1, t * 5, state.puffT * 4), up = Math.min(1, Math.max(0, t - .12) * 5) * Math.min(1, state.puffT * 3); vapeView.position.set(-.2 + up * .13, -.46 + k * .3 + up * .08, -.42 + up * .05); vapeView.rotation.set(up * .75, .25 - up * .2, -.15 * (1 - up));
}
function botInhale(b, { d3 }) { if (d3 > 8) return false; b.vapeT = VAPE_T; b.vapeTk = .35; showPuff.as(b, b.pos.x, b.y, b.pos.z); }
function botBreathes(b, dt) {
  if (b.vapeT <= 0) return; const P = b.pos; b.vapeT -= dt; b.vapeTk -= dt; if (b.vapeTk > 0) return; b.vapeTk = .4; ring({ x: P.x, y: b.y + .02, z: P.z }, VAPE_R, PURPLE, .5);
  for (const q of botFoes(b)) if (Math.abs(q.y - b.y) < 2.2 && Math.hypot(q.pos.x - P.x, q.pos.z - P.z) < VAPE_R + .3 && segLOS(P.x, b.y + 1.2, P.z, q.pos.x, q.y + 1.2, q.pos.z)) botDeal(b, q.id, 10.8, 0, vaped);
}
