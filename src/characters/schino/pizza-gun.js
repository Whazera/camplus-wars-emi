// Pizza gun: a mounted gun he stands behind. It turns about 75 degrees each way, he can walk off it and come back, and it goes
// when its time is up. Where it stands is in state.tur (and b.tur for a bot): x, y, z, which way it faced when he put it down,
// and man, whether he is at it
const pizza = damage('pizza gun', { charge: false }), SLICE_DMG = 30, SLICE_RATE = .11, GUN_ARC = 1.3, GUN_Y = 1.12;
sparkMats.pizza = { color: hot(0xe8481c, 1.15) };
const splotch = v => { thump(165 * v, .42, .08); noise(1700, 480, .26, .07, 'lowpass', 0, 1.4); tone('triangle', 430 * v, 190, .07, .13); };
const setUp = () => { clack(1100, .3); clack(1500, .28, .12); thump(130, .5, .16, .05); [523, 659, 784].forEach((f, k) => bell(f, .1, .22, .16 + k * .07)); };
const atGun = s => !!s.tur && s.tur.man;
const nearGun = () => !!state.tur && !state.tur.man && Math.hypot(state.tur.x - player.pos.x, state.tur.z - player.pos.z) < 2.4 && Math.abs(state.tur.y - player.y) < 1.4;
// where the gun goes: an arm's length ahead, or right here if there is no room
function gunSpot(x, y, z, yaw) { for (const d of [.85, .55]) { const X = x - Math.sin(yaw) * d, Z = z - Math.cos(yaw) * d, h = surfaceAt(X, Z, y, .3); if (Math.abs(h - y) < .32 && !blockedCirc(X, Z, h, .22, 1.3)) return { x: X, y: h, z: Z, yaw, man: true, px: x, pz: z }; } return { x, y, z, yaw, man: true, px: x, pz: z }; }
function putDown() {
  state.tur = gunSpot(player.pos.x, player.y, player.pos.z, player.yaw); state.tur.py = player.y; state.burst = 0; state.zoom = 0; state.moonT = 0; state.fireCd = .45; sfx(setUp); NET.sendT = 0;
}
function canPlace() { if (state.onGround) return true; sfx('click'); state.note = 'Land first'; state.noteT = 1; return false; }
function toggleGun() {
  const q = state.tur; if (!q) return;
  if (q.man) { q.man = false; state.clickT = 0; state.fireCd = .15; state.switchT = Math.max(state.switchT, .25); sfx('swap'); state.note = 'The gun stays here'; state.noteT = 1.1; }
  else if (nearGun()) { q.man = true; player.pos.x = q.px; player.pos.z = q.pz; player.y = q.py; player.vy = 0; player.yaw += angTo(q.yaw, player.yaw); player.pitch = 0; state.zoom = 0; state.burst = 0; state.reloading = 0; state.fireCd = .3; NET.px = q.px; NET.pz = q.pz; sfx('swap'); }
  else { sfx('click'); state.note = 'Too far from the pizza gun'; state.noteT = 1.2; }
  NET.sendT = 0;
}
// behind it you can't look all the way round
function gunLook() { if (!atGun(state)) return; const a = angTo(player.yaw, state.tur.yaw); if (Math.abs(a) > GUN_ARC) player.yaw -= a - Math.sign(a) * GUN_ARC; player.pitch = Math.max(-.7, Math.min(.8, player.pitch)); }
// what the others are told about it
const tellGun = s => { const q = s.tur; return s.spT > 0 && !(s.dead > 0) && q ? [Math.round(q.x * 100), Math.round(q.y * 100), Math.round(q.z * 100), Math.round(q.yaw * 100), q.man ? 1 : 0] : null; };
const hearGun = a => Array.isArray(a) && a.length === 5 ? { x: num(a[0], 200, 11800) / 100, y: num(a[1], -500, 3000) / 100, z: num(a[2], 200, 11800) / 100, yaw: num(a[3], -1e6, 1e6) / 100, man: a[4] === 1 } : null;
const theyShoot = p => p.sp && !!p.shared && p.shared.man;
// ---- the gun itself; the barrel points along -z
const SLICE_GEO = (() => { const cy = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0]; return forge([[cy(.17, .17, .035, 3), [0, 0, 0], z3, [.82, 1, 1.15], 0xffc843, .25], [new THREE.CylinderGeometry(.034, .034, .27, 7), [0, .012, -.1], [0, 0, Math.PI / 2], 1, 0xc98238, .1], ...[[0, .07], [-.055, -.03], [.055, -.035]].map(([x, z]) => [cy(.034, .034, .03, 9), [x, .02, z], z3, 1, 0xd2301f, .3]), [cy(.014, .02, .012, 5), [.01, .026, .01], z3, 1, 0x3f9f3a, .1]]); })();
const PGUN = (() => {   // barrel in a drilled jacket, a pizza box for a magazine, a belt of slices
  const X = BOX, cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), H = Math.PI / 2, z3 = [0, 0, 0], ST = 0x5c666f, DK = 0x23282e, BX = 0xf0e3cc, RD = 0xc8281e, GN = 0x2f8f46, o = [
    [X, [0, 0, .04], z3, [.13, .15, .46], DK, 0], [X, [0, .085, .02], z3, [.1, .03, .4], ST, 0], [cy(.028, .028, .62), [0, .01, -.48], [H, 0, 0], 1, ST, 0], [cy(.055, .055, .4), [0, .01, -.38], [H, 0, 0], 1, DK, 0], ...[0, 1, 2, 3].map(k => [cy(.059, .059, .022), [0, .01, -.24 - k * .1], [H, 0, 0], 1, ST, 0]), [cy(.07, .045, .1), [0, .01, -.8], [-H, 0, 0], 1, RD, .15], [cy(.05, .05, .02), [0, .01, -.852], [H, 0, 0], 1, 0xffc843, .8],
    [X, [-.27, -.04, .02], [0, 0, .06], [.34, .09, .34], BX, 0], [X, [-.27, .008, .02], [0, 0, .06], [.35, .014, .35], RD, .05], [X, [-.27, .018, .02], [0, 0, .06], [.1, .012, .35], 0xf6f1e6, .05], [X, [-.15, .024, .02], [0, 0, .06], [.1, .012, .35], GN, .05], [cy(.09, .09, .02, 3), [-.27, .026, .02], z3, [.8, 1, 1.1], 0xffc843, .5],
    ...[0, 1, 2].flatMap(k => { const x = -.155 + k * .07, y = .062 + Math.sin(k * 1.3) * .03, a = .55 - k * .4, up = d => [x - Math.sin(a) * d, y + Math.cos(a) * d]; return [[cy(.07, .07, .02, 3), [x, y, 0], [0, 0, a], [.62, 1, 1.15], 0xe8a72c, .05], [cy(.014, .014, .12, 6), [...up(.004), -.045], [0, 0, a + H], 1, 0xb06c2c, 0], [cy(.015, .015, .012, 7), [...up(.012), .03], [0, 0, a], 1, 0xc8281e, .12], [cy(.013, .013, .012, 7), [...up(.012), -.012], [0, 0, a], 1, 0xc8281e, .12]]; }), ...[-1, 1].map(q => [cy(.02, .02, .15), [q * .085, -.02, .34], [.25, 0, 0], 1, 0x3a2a20, 0]), [X, [0, .03, .29], z3, [.2, .035, .035], ST, 0]];
  return forge(o); })();
const PSHIELD = forge([-1, 1].map(q => [BOX, [q * .27, -.05, -.16], [0, q * -.28, 0], [.34, .5, .022], 0x4a5a4c, 0]).concat([-1, 1].map(q => [BOX, [q * .27, .2, -.163], [0, q * -.28, 0], [.34, .03, .03], 0x2f3a31, 0]), [[BOX, [0, -.2, -.2], [0, 0, 0], [.24, .22, .022], 0x4a5a4c, 0]]));
const PBASE = (() => { const f = [0, 1, 2].map(k => k / 3 * 6.283); return forge([[new THREE.CylinderGeometry(.035, .045, .62, 10), [0, .74, 0], [0, 0, 0], 1, 0x3a434b, 0], [new THREE.CylinderGeometry(.07, .07, .08, 12), [0, 1.0, 0], [0, 0, 0], 1, 0x59626b, 0], ...f.map(a => limb([Math.sin(a) * .5, .02, Math.cos(a) * .5], [0, .62, 0], .028, .03, 0x3a434b)), ...f.map(a => [new THREE.CylinderGeometry(.06, .07, .03, 10), [Math.sin(a) * .5, .02, Math.cos(a) * .5], [0, 0, 0], 1, 0x23282e, 0])]); })();
const guns = new Map();
function drawGun(id, q, yaw, pitch, vis, dt) {
  let m = guns.get(id);
  if (!m) { m = new THREE.Group(); m.head = new THREE.Group(); m.head.rotation.order = 'YXZ'; m.head.position.y = GUN_Y; m.head.add(new THREE.Mesh(PGUN, propMat), new THREE.Mesh(PSHIELD, propMat)); m.add(new THREE.Mesh(PBASE, propMat), m.head); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); m.k = 0; m.kick = 0; scene.add(m); guns.set(id, m); column(q.x, q.y, q.z, 0xff9a4a); ring({ x: q.x, y: q.y, z: q.z }, 1.8, 0xff9a4a, .4); m.head.rotation.y = yaw; if (id !== NET.me) sfx(setUp, 0, _ab.set(q.x, q.y + 1, q.z).clone()); }
  m.k = Math.min(1, m.k + dt * 5); m.kick = Math.max(0, m.kick - dt * 9); m.visible = vis; m.position.set(q.x, q.y, q.z); m.scale.setScalar(.3 + .7 * m.k); m.seen = true;
  const e = Math.min(1, dt * 18); m.head.rotation.y += angTo(q.man ? yaw : q.yaw, m.head.rotation.y) * e; m.head.rotation.x += ((q.man ? pitch : -.3) - m.head.rotation.x) * e; m.head.children[0].position.z = m.kick * .05; return m;
}
function dropGuns() { for (const m of guns.values()) scene.remove(m); guns.clear(); for (const q of slices) q.on = q.m.visible = false; }
// every pizza gun in the game, yours included (its own model is hidden while you stand behind it: you see the one in your hands)
function stepGuns(dt) {
  for (const m of guns.values()) m.seen = false;
  if (playing(me) && state.spT > 0 && state.tur && state.dead <= 0) drawGun(NET.me || 'me', state.tur, player.yaw, player.pitch, !state.tur.man, dt);
  if (NET.on) for (const p of mates()) if (plays(p, me) && p.sp && !p.dead && p.shared) {
    const q = p.shared, m = drawGun(p.id, q, p.yaw, p.pitch, true, dt); if (!q.man) p.spNew = 0;
    if (p.spNew > 0) { p.spNew--; m.kick = 1; aimOf(p, _nd); _nd.x += (Math.random() - .5) * .03; _nd.y += (Math.random() - .5) * .03; _na.set(q.x, q.y + GUN_Y + .02, q.z).addScaledVector(_nd, .5); if (!solidPoint(_na.x, _na.y, _na.z)) throwSlice(_na, _nd, p.id); sfx(splotch, 0, _na); }
  }
  for (const [id, m] of guns) if (!m.seen) { burst(_ab.set(m.position.x, m.position.y + 1, m.position.z), 'pizza', 12, 6); scene.remove(m); guns.delete(id); }
}
// ---- flying slices: yours do the damage, the others are only for show
const slices = []; for (let i = 0; i < 72; i++) { const m = new THREE.Mesh(SLICE_GEO, propMat); m.visible = false; scene.add(m); slices.push({ m, v: new THREE.Vector3(), on: false }); }
function throwSlice(o, d, owner) { const q = slices.find(s => !s.on); if (!q) return; q.on = q.m.visible = true; q.t = 0; q.owner = owner; q.m.position.copy(o); q.v.copy(d).multiplyScalar(44); q.v.y += .9; q.m.rotation.set(0, Math.random() * 6.3, 0); }
function sliceEnds(q, wall) { q.on = q.m.visible = false; burst(q.m.position, 'pizza', wall ? 3 : 5, 4); if (Math.random() < .5) burst(q.m.position, 'polenta', 2, 3); }
const nearBody = (p, at, y, sc) => p.y > y && p.y < y + 1.95 * sc && Math.hypot(p.x - at.x, p.z - at.z) < .46 * Math.max(1, sc);
function stepSlices(dt) {
  for (const q of slices) {
    if (!q.on) continue; q.t += dt; q.v.y -= 5 * dt; const p = q.m.position, L = q.v.length() * dt, n = Math.max(1, Math.ceil(L / .34)); q.m.rotation.y += dt * 24; q.m.rotation.x = Math.sin(q.t * 20) * .3; if (q.t > 1.15) { q.on = q.m.visible = false; continue; }
    for (let i = 0; i < n && q.on; i++) {
      p.addScaledVector(q.v, dt / n); if (p.y < -5 || solidPoint(p.x, p.y, p.z)) { p.addScaledVector(q.v, -dt / n); sliceEnds(q, true); break; }
      if (q.owner) { if (nearBody(p, player.pos, player.y, 1) && state.dead <= 0) { sliceEnds(q); break; } for (const e of enemies) if (!e.dying && !(e.peer && e.peer.id === q.owner) && nearBody(p, e.pos, e.y, e.sc)) { sliceEnds(q); break; } continue; }
      for (const e of enemies) if (!e.dying && nearBody(p, e.pos, e.y, e.sc)) { withHit(pizza, () => damageEnemy(e, SLICE_DMG, false)); hitFeedback(1); sliceEnds(q); break; }
      if (q.on && NET.dm) for (const o of NET.peers.values()) { const m = petOf(o.id); if (m && m.position.distanceTo(p) < .45) { hitPet(o.id, SLICE_DMG * .6); sliceEnds(q); break; } }
    }
  }
}
function shootSlice() {
  state.recoil = 1; state.spShots++; aimDir(.03, _dir); const o = spawnPoint(_dir, 1).clone(); if (o.distanceTo(camera.position) > .5) o.y -= .1; throwSlice(o, _dir, ''); state.kickP = Math.min(.05, state.kickP + .006); sfx(splotch); rumble(.35, .3, 70);
}
const gunView = inHand((() => { const S = new THREE.SphereGeometry(1, 12, 8), sk = 0xe9b48e, g = new THREE.Group(); g.add(new THREE.Mesh(PGUN, propMat), new THREE.Mesh(forge([-1, 1].flatMap(q => [[S, [q * .09, -.02, .33], [0, 0, 0], [.042, .055, .045], sk, 0], limb([q * .1, -.04, .36], [q * .3, -.34, .62], .042, .06, sk)])), propMat)); return g; })());
function holdGun() { if (state.spT <= 0 || !atGun(state) || state.deaf > 0) return; gunView.visible = true; gunView.scale.setScalar(.8); gunView.position.set(0, -.27, -.62 + state.recoil * .035); gunView.rotation.set(.03 + state.recoil * .012, 0, 0); }
// ---- bots
const botGunner = {
  ready: (b, { d3, aimed }) => b.ground && d3 > 4.5 && d3 < 30 && aimed && !(b.warpT > 0),
  special(b) { b.tur = gunSpot(b.pos.x, b.y, b.pos.z, b.yaw); b.lost = 0; b.path = b.way = null; },
  fight(b, { t, d3, L }) {
    b.shotCd = SLICE_RATE * 1.15; b.spShots++; const s = (L.aim + .012) * (b.daz > 0 ? COVER_AIM : 1) * (1 + Math.min(1, t.v / 9) * .8) * d3;
    if (Math.abs(gauss() * s) < .42 && Math.abs(gauss() * s * .8) < .8 && d3 < 44) botDeal(b, t.id, SLICE_DMG * .6 * L.dmg, 0, pizza);
  },
  // it leaves the gun when somebody gets round it or too close, or when there has been nobody for a while
  sees(b, { rooted, want, d3 }) { if (rooted && atGun(b) && (Math.abs(angTo(want, b.tur.yaw)) > GUN_ARC || d3 < 2.2)) b.tur.man = false; b.lost = 0; },
  lost(b, { rooted }, dt) { if (rooted && (b.lost += dt) > 1.8) b.tur.man = false; }
};
