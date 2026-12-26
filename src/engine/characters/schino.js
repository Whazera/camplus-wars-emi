// ---- Schino
// Trousers down: whoever is close, in plain sight and looking his way covers their eyes for a moment. One hand hides the middle of the view, only the edges stay open; the other hand can still shoot.
// The pizza gun: a mounted gun he stands behind. It turns about 75 degrees each way, he can walk off it and come back, and it goes when its time is up.
const FLASH_R = 12, COVER_AIM = 1.7, MOON_WAIT = 1, SLICE_DMG = 30, SLICE_RATE = .11, GUN_ARC = 1.3, GUN_COVER = .65, SCHINO = 8;
sparkMats.pizza = { color: hot(0xe8481c, 1.15) };
const gunner = () => hero.ch === SCHINO && state.spT > 0 && state.dead <= 0 && !!hero.tur && hero.tur.man;
const nearGun = () => hero.ch === SCHINO && state.spT > 0 && state.dead <= 0 && !!hero.tur && !hero.tur.man && Math.hypot(hero.tur.x - player.pos.x, hero.tur.z - player.pos.z) < 2.4 && Math.abs(hero.tur.y - player.y) < 1.4;
const angTo = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
function flashFx(x, y, z, me) { ring({ x, y, z }, FLASH_R * .5, 0xffb884, .4); sfx('moon', 0, me ? undefined : _ab.set(x, y + 1, z).clone()); }
// how strongly someone at (x, y, z) looking along `yaw` is caught: 0 not at all, 1 right in front of him
function flashOn(sx, sy, sz, x, y, z, yaw) {
  const dx = sx - x, dz = sz - z, d = Math.hypot(dx, sy - y, dz); if (d > FLASH_R || (yaw !== null && d > .5 && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / Math.max(.01, Math.hypot(dx, dz)) < .25)) return 0;
  return segLOS(sx, sy + 1.1, sz, x, y + 1.5, z) && !smokeBlocks(sx, sy + 1.1, sz, x, y + 1.5, z) ? 1 - .5 * d / FLASH_R : 0;
}
function flashFrom(x, y, z, id) {   // id: who did it, '' for this player. Everyone works out for themselves whether they saw it; bots are done by whoever runs them
  let n = 0;
  if (id && NET.dm && state.dead <= 0 && state.safe <= 0 && state.running) { const k = flashOn(x, y, z, player.pos.x, player.y, player.pos.z, player.yaw); if (k) { if (!(state.dazT > 0)) state.dazW = .3; state.dazT = Math.max(state.dazT || 0, 1.6 + .9 * k); rumble(.3, .4, 160); } }
  if (NET.dm && BOT.mine) for (const b of BOT.sims.values()) if (b.id !== id && b.dead <= 0 && b.safe <= 0) { const k = flashOn(x, y, z, b.pos.x, b.y, b.pos.z, b.yaw); if (k) { b.daz = Math.max(b.daz || 0, 1.3 + .9 * k); n++; } }
  if (!id) for (const e of enemies) { if (e.dying) continue; if (e.isPlayer) { if (!myBot(e.peer.id) && flashOn(x, y, z, e.pos.x, e.y, e.pos.z, e.peer.yaw)) n++; } else { const k = flashOn(x, y, z, e.pos.x, e.y, e.pos.z, null); if (k) { e.stunT = Math.max(e.stunT, 1.6 * k); reportFx(e, 0, 1.6 * k); n++; } } }
  return n;
}
// where the gun goes: an arm's length ahead, or right here if there is no room
function gunSpot(x, y, z, yaw) { for (const d of [.85, .55]) { const X = x - Math.sin(yaw) * d, Z = z - Math.cos(yaw) * d, h = surfaceAt(X, Z, y, .3); if (Math.abs(h - y) < .32 && !blockedCirc(X, Z, h, .22, 1.3)) return { x: X, y: h, z: Z, yaw, man: true, px: x, pz: z }; } return { x, y, z, yaw, man: true, px: x, pz: z }; }
const tuOut = q => q ? [Math.round(q.x * 100), Math.round(q.y * 100), Math.round(q.z * 100), Math.round(q.yaw * 100), q.man ? 1 : 0] : null;
const tuRead = a => Array.isArray(a) && a.length === 5 ? { x: num(a[0], 200, 11800) / 100, y: num(a[1], -500, 3000) / 100, z: num(a[2], 200, 11800) / 100, yaw: num(a[3], -1e6, 1e6) / 100, man: a[4] === 1 } : null;
function toggleGun() {
  const q = hero.tur; if (!q) return;
  if (q.man) { q.man = false; state.clickT = 0; state.fireCd = .15; state.switchT = Math.max(state.switchT, .25); sfx('swap'); state.note = 'The gun stays here'; state.noteT = 1.1; }
  else if (nearGun()) { q.man = true; player.pos.x = q.px; player.pos.z = q.pz; player.y = q.py; player.vy = 0; player.yaw += angTo(q.yaw, player.yaw); player.pitch = 0; state.zoom = 0; state.burst = 0; state.reloading = 0; state.fireCd = .3; NET.px = q.px; NET.pz = q.pz; sfx('swap'); }
  else { sfx('click'); state.note = 'Too far from the pizza gun'; state.noteT = 1.2; }
  NET.sendT = 0;
}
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
const guns = new Map(), GUN_Y = 1.12;
function drawGun(id, q, yaw, pitch, vis, dt) {
  let m = guns.get(id);
  if (!m) { m = new THREE.Group(); m.head = new THREE.Group(); m.head.rotation.order = 'YXZ'; m.head.position.y = GUN_Y; m.head.add(new THREE.Mesh(PGUN, propMat), new THREE.Mesh(PSHIELD, propMat)); m.add(new THREE.Mesh(PBASE, propMat), m.head); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); m.k = 0; m.kick = 0; scene.add(m); guns.set(id, m); column(q.x, q.y, q.z, 0xff9a4a); ring({ x: q.x, y: q.y, z: q.z }, 1.8, 0xff9a4a, .4); m.head.rotation.y = yaw; if (id !== NET.me) sfx('pizzaup', 0, _ab.set(q.x, q.y + 1, q.z).clone()); }
  m.k = Math.min(1, m.k + dt * 5); m.kick = Math.max(0, m.kick - dt * 9); m.visible = vis; m.position.set(q.x, q.y, q.z); m.scale.setScalar(.3 + .7 * m.k); m.seen = true;
  const e = Math.min(1, dt * 18); m.head.rotation.y += angTo(q.man ? yaw : q.yaw, m.head.rotation.y) * e; m.head.rotation.x += ((q.man ? pitch : -.3) - m.head.rotation.x) * e; m.head.children[0].position.z = m.kick * .05; return m;
}
function dropGuns() { for (const m of guns.values()) scene.remove(m); guns.clear(); for (const q of slices) q.on = q.m.visible = false; }
// ---- flying slices: real ones are fired here and do the damage, the others are only for show
const slices = []; for (let i = 0; i < 72; i++) { const m = new THREE.Mesh(SLICE_GEO, propMat); m.visible = false; scene.add(m); slices.push({ m, v: new THREE.Vector3(), on: false }); }
function throwSlice(o, d, owner) { const q = slices.find(s => !s.on); if (!q) return; q.on = q.m.visible = true; q.t = 0; q.owner = owner; q.m.position.copy(o); q.v.copy(d).multiplyScalar(44); q.v.y += .9; q.m.rotation.set(0, Math.random() * 6.3, 0); }
function sliceEnds(q, wall) { q.on = q.m.visible = false; burst(q.m.position, 'pizza', wall ? 3 : 5, 4); if (Math.random() < .5) burst(q.m.position, 'polenta', 2, 3); }
function stepSlices(dt) {
  for (const q of slices) {
    if (!q.on) continue; q.t += dt; q.v.y -= 5 * dt; const p = q.m.position, L = q.v.length() * dt, n = Math.max(1, Math.ceil(L / .34)); q.m.rotation.y += dt * 24; q.m.rotation.x = Math.sin(q.t * 20) * .3; if (q.t > 1.15) { q.on = q.m.visible = false; continue; }
    for (let i = 0; i < n && q.on; i++) {
      p.addScaledVector(q.v, dt / n); if (p.y < -5 || solidPoint(p.x, p.y, p.z)) { p.addScaledVector(q.v, -dt / n); sliceEnds(q, true); break; }
      if (q.owner) { if (nearBody(p, player.pos, player.y, 1) && state.dead <= 0) { sliceEnds(q); break; } for (const e of enemies) if (!e.dying && !(e.peer && e.peer.id === q.owner) && nearBody(p, e.pos, e.y, e.sc)) { sliceEnds(q); break; } continue; }
      for (const e of enemies) if (!e.dying && nearBody(p, e.pos, e.y, e.sc)) { withHit(AB + 10, () => damageEnemy(e, SLICE_DMG, false)); hitFeedback(1); sliceEnds(q); break; }
      if (q.on && NET.dm) for (const o of NET.peers.values()) { const m = o.ch === 2 && picOf(o.id); if (m && m.position.distanceTo(p) < .45) { hitPicci(o.id, SLICE_DMG * .6); sliceEnds(q); break; } }
    }
  }
}
const nearBody = (p, at, y, sc) => p.y > y && p.y < y + 1.95 * sc && Math.hypot(p.x - at.x, p.z - at.z) < .46 * Math.max(1, sc);
function fireSlice() {
  state.fireCd = SLICE_RATE + Math.max(-.05, Math.min(0, state.fireCd)); state.recoil = 1; state.clickT = 0; hero.picShots++; aimDir(.03, _dir); const o = spawnPoint(_dir, 1).clone(); if (o.distanceTo(camera.position) > .5) o.y -= .1; throwSlice(o, _dir, ''); state.kickP = Math.min(.05, state.kickP + .006); sfx('pizza'); rumble(.35, .3, 70);
}
const gunView = (() => { const S = new THREE.SphereGeometry(1, 12, 8), sk = 0xe9b48e, g = new THREE.Group(); g.add(new THREE.Mesh(PGUN, propMat), new THREE.Mesh(forge([-1, 1].flatMap(q => [[S, [q * .09, -.02, .33], [0, 0, 0], [.042, .055, .045], sk, 0], limb([q * .1, -.04, .36], [q * .3, -.34, .62], .042, .06, sk)])), propMat)); g.visible = false; camera.add(g); NOMIRROR.push(g); return g; })();
const beltView = (() => { const S = new THREE.SphereGeometry(1, 12, 8), sk = 0xe9b48e, m = new THREE.Mesh(forge([[new THREE.TorusGeometry(.24, .04, 8, 22), [0, 0, 0], [Math.PI / 2, 0, 0], [1, .8, 1], 0x3b5a80, 0], [new THREE.CylinderGeometry(.25, .22, .16, 18, 1, true), [0, -.09, 0], [0, 0, 0], [1, 1, .8], 0x456892, 0], [BOX, [0, .01, -.2], [0, 0, 0], [.07, .06, .03], 0xd8b45a, .3], ...[-1, 1].flatMap(q => [[S, [q * .25, .02, .02], [0, 0, 0], [.045, .06, .06], sk, 0], limb([q * .27, .02, .05], [q * .42, .1, .5], .042, .06, sk)])]), propMat); m.visible = false; camera.add(m); NOMIRROR.push(m); return m; })();
// the left hand of whoever has seen too much, flat across the eyes with the fingers closed
const covering = () => state.dazT > 0 && !(state.dazW > 0) && state.dead <= 0;
const eyeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, envMapIntensity: .55 });
const eyeViews = [-1].map(q => {
  // built as one smooth skin: tubes with their own rounded normals, coloured darker in the creases and between the fingers
  const pos = [], nor = [], col = [], c = new THREE.Color(), SK = new THREE.Color(0xc98a64), DK = new THREE.Color(0x7e4430), TIP = new THREE.Color(0xdc9a78);
  const tube = (pts, shade, n = 22, m = 40) => {   // pts: [x, y, z, half height, half depth], smoothed along its length
    const at = t => { const u = t * (pts.length - 1), i = Math.min(pts.length - 2, u | 0), f = u - i, P = k => pts[Math.max(0, Math.min(pts.length - 1, k))]; return [0, 1, 2, 3, 4].map(k => { const a = P(i - 1)[k], b = P(i)[k], d = P(i + 1)[k], e = P(i + 2)[k]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }); };
    const V = []; for (let i = 0; i <= m; i++) { const t = i / m, p = at(t), h = at(Math.min(1, t + .01)), g = at(Math.max(0, t - .01)), dx = h[0] - g[0], dy = h[1] - g[1], l = Math.hypot(dx, dy) || 1, cap = Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, t / .1)) ** 2)), row = []; for (let k = 0; k <= n; k++) { const a = k / n * 6.2832, sa = Math.sin(a), ca = Math.cos(a), r = Math.max(.02, cap); row.push({ p: [p[0] - dy / l * ca * p[3] * r, p[1] + dx / l * ca * p[3] * r, p[2] + sa * p[4] * r], n: [-dy / l * ca - (1 - cap) * dx / l, dx / l * ca - (1 - cap) * dy / l, sa], t, sa, ca }); } V.push(row); }
    for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) for (const [y, x] of q < 0 ? [[i, k], [i + 1, k], [i + 1, k + 1], [i, k], [i + 1, k + 1], [i, k + 1]] : [[i, k], [i + 1, k + 1], [i + 1, k], [i, k], [i, k + 1], [i + 1, k + 1]]) { const v = V[y][x]; pos.push(v.p[0] * q, v.p[1], v.p[2]); nor.push(v.n[0] * q, v.n[1], v.n[2]); shade(v); col.push(c.r, c.g, c.b); }
  };
  const near = (t, at, w) => Math.exp(-(((t - at) / w) ** 2)), finger = v => { c.copy(SK).lerp(TIP, near(v.t, .06, .12) * .7); c.lerp(DK, Math.min(.85, Math.pow(Math.abs(v.ca), 3) * .55 + Math.max(0, v.sa) * (near(v.t, .33, .012) + near(v.t, .36, .01) * .7 + near(v.t, .63, .012) + near(v.t, .665, .01) * .7) * .8)); };
  tube([[.3, .02, -.09, .42, .05], [.5, .02, -.08, .54, .06], [.9, .02, -.07, .56, .06], [1.3, 0, -.06, .5, .06]], () => c.copy(DK).multiplyScalar(.55));   // nothing shows between the fingers
  [[.33, .5, .42], [.17, .185, .14], [.16, -.135, -.12], [.29, -.43, -.36]].forEach(([x, y, y2], i) => { const r = i === 3 ? .148 : .168; tube([[x, y - .03, -.07, r * .74, r * .7], [x + .13, y, -.03, r * .92, r * .85], [x + .34, y + .015, .03, r, r * .95], [x + .46, y + .015, .035, r * .94, r * .9], [x + .66, y, .02, r * 1.04, r], [x + .82, (y + y2) / 2, .01, r * 1.06, r], [1.28, y2, 0, r * 1.2, r * 1.15]], finger); });
  const palm = v => { c.copy(SK); c.lerp(TIP, Math.max(0, v.sa) * near(v.t, .3, .25) * .35); c.lerp(DK, Math.min(.8, Math.pow(Math.abs(v.ca), 4) * .5 + Math.max(0, v.sa) * (near(v.t + v.ca * .16, .36, .012) + near(v.t - v.ca * .12, .52, .012)) * .75)); };
  tube([[1.02, .03, .0, .34, .15], [1.16, .03, .01, .56, .2], [1.36, 0, .02, .57, .22], [1.52, -.08, .02, .44, .2], [1.66, -.24, .05, .3, .18], [1.95, -.62, .16, .27, .22], [2.5, -1.4, .4, .32, .28]], palm);
  tube([[.8, -.8, .06, .1, .1], [.93, -.76, .07, .14, .13], [1.12, -.64, .08, .15, .14], [1.3, -.42, .07, .19, .17], [1.42, -.2, .04, .2, .16]], v => { c.copy(SK).lerp(TIP, near(v.t, .06, .15) * .6).lerp(DK, Math.pow(Math.abs(v.ca), 3) * .5); });
  tube([[1.98, -.66, .17, .36, .3], [2.2, -.98, .26, .42, .36], [2.9, -2, .5, .5, .45]], v => { c.setHex(0x2f6671); if (v.t < .2) c.multiplyScalar(.75); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, eyeMat); m.visible = false; camera.add(m); NOMIRROR.push(m); return m; });
function stepSchino(dt) {
  state.moonT = Math.max(0, (state.moonT || 0) - dt); state.dazT = state.dead > 0 ? 0 : Math.max(0, (state.dazT || 0) - dt); state.dazW = Math.max(0, (state.dazW || 0) - dt);   // a moment to take in the sight before the hand goes up
  { const on = covering(); hero.eyeK = (hero.eyeK || 0) + ((on ? 1 : 0) - (hero.eyeK || 0)) * Math.min(1, dt * (on ? 13 : 9)); const k = hero.eyeK, z = .32, u = z * Math.tan(camera.fov * Math.PI / 360) * Math.min(1, camera.aspect / 1.6), m = eyeViews[0];
    // measured in half screen heights, so the hand covers the same share of the view on any screen and through any sight
    m.visible = k > .02 && state.dead <= 0; if (m.visible) { m.scale.setScalar(u * 1.36); m.position.set(u * (1.33 - (1 - k) * 3.2 + Math.sin(gameT * 2.3) * .025), u * (.02 + Math.sin(gameT * 8) * .012 - (1 - k) * 1.1), -z); m.rotation.set(0, 0, .06 + (1 - k) * .5 + Math.sin(gameT * 6) * .01); } }
  // every pizza gun in the game, this player's included (its own model is hidden while he stands behind it: he sees the one in his hands)
  for (const m of guns.values()) m.seen = false;
  if (hero.ch === SCHINO && state.spT > 0 && hero.tur && state.dead <= 0) drawGun(NET.me || 'me', hero.tur, player.yaw, player.pitch, !hero.tur.man, dt);
  if (NET.on) for (const p of mates()) if (p.ch === SCHINO && p.sp && !p.dead && p.tu) {
    const m = drawGun(p.id, p.tu, p.yaw, p.pitch, true, dt); if (!p.tu.man) p.pcN = 0;
    if (p.pcN > 0) { p.pcN--; m.kick = 1; aimOf(p, _nd); _nd.x += (Math.random() - .5) * .03; _nd.y += (Math.random() - .5) * .03; _na.set(p.tu.x, p.tu.y + GUN_Y + .02, p.tu.z).addScaledVector(_nd, .5); if (!solidPoint(_na.x, _na.y, _na.z)) throwSlice(_na, _nd, p.id); sfx('pizza', 0, _na); }
  }
  for (const [id, m] of guns) if (!m.seen) { burst(_ab.set(m.position.x, m.position.y + 1, m.position.z), 'pizza', 12, 6); scene.remove(m); guns.delete(id); }
  stepSlices(dt);
  const on = gunner() && !(state.deaf > 0); gunView.visible = on; if (on) { gunView.scale.setScalar(.8); gunView.position.set(0, -.27, -.62 + state.recoil * .035); gunView.rotation.set(.03 + state.recoil * .012, 0, 0); }
  beltView.visible = state.moonT > 0 && state.dead <= 0; if (beltView.visible) { const t = 1 - state.moonT, k = Math.min(1, Math.max(0, t - .25) / .55); beltView.position.set(0, -.27 - k * k * .55, -.6); beltView.rotation.set(.35, 0, Math.sin(t * 34) * .05 * (1 - k)); }
}

