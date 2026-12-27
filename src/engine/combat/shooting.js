// ================= Shooting =================
let hitSndT = 0;
function hitFeedback(res) {   // 1 a body, 2 a head
  ui.hit.classList.toggle('head', res === 2); ui.hit.style.opacity = 1; hitT = 0.12;
  if (hitSndT <= 0) { sfx(res === 2 ? 'head' : 'hit'); hitSndT = 0.09; }
}
const _mz = new THREE.Vector3();
function muzzlePos() { muzzle.updateWorldMatrix(true, false); return muzzle.getWorldPosition(_mz); }
// a little ahead of the eye, unless that is inside a wall
function spawnPoint(dir, ahead) {
  const p = camera.position.clone().addScaledVector(dir, ahead);
  return solidPoint(p.x, p.y, p.z) ? camera.position.clone() : p;
}
const chest = e => new THREE.Vector3(e.pos.x, e.y + 1.1 * e.sc, e.pos.z);
function rayAABB(o, d, mn, mx) {
  let tmin = 0, tmax = Infinity;
  for (const a of ['x', 'y', 'z']) {
    if (Math.abs(d[a]) < 1e-8) { if (o[a] < mn[a] || o[a] > mx[a]) return null; continue; }
    let t1 = (mn[a] - o[a]) / d[a], t2 = (mx[a] - o[a]) / d[a];
    if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  return tmin;
}
const _dir = new THREE.Vector3(), _hit = new THREE.Vector3(), _mn = new THREE.Vector3(), _mx = new THREE.Vector3(), _tmp = new THREE.Vector3();
function aimDir(spread, out) {
  return out.set((Math.random() - .5) * spread, (Math.random() - .5) * spread, -1).normalize().applyQuaternion(camera.quaternion);
}
const reach = (g, d) => { const [a, b, m] = g.fall; return d <= a ? 1 : d >= b ? m : 1 - (1 - m) * (d - a) / (b - a); };
function hitscan(spread, dmg, pierce) {
  const gun = GUNS[state.cur], { boost } = mySpecial();
  aimDir(spread, _dir);
  const o = camera.position, tWall = rayWorld(o, _dir, 100);
  const hits = [];
  for (const e of enemies) {
    if (e.dying) continue;
    _mn.set(e.pos.x - 0.42, e.y, e.pos.z - 0.42); _mx.set(e.pos.x + 0.42, e.y + 2.02 * e.sc, e.pos.z + 0.42);
    const t = rayAABB(o, _dir, _mn, _mx);
    if (t !== null && t < tWall) hits.push({ e, t });
  }
  if (NET.dm) for (const q of NET.peers.values()) { const m = petOf(q.id); if (!m) continue; const c = m.position; _mn.set(c.x - .34, c.y - .4, c.z - .34); _mx.set(c.x + .34, c.y + .42, c.z + .34); const t = rayAABB(o, _dir, _mn, _mx); if (t !== null && t < tWall) hits.push({ pet: q.id, t }); }
  hits.sort((a, b) => a.t - b.t);
  let result = 0; // 0 none, 1 body, 2 head
  const n = Math.min(hits.length, pierce || 1);
  for (let i = 0; i < n; i++) {
    const h = hits[i];
    _hit.copy(o).addScaledVector(_dir, h.t);
    if (h.pet) { hitPet(h.pet, dmg * reach(gun, h.t) * boost); result = Math.max(result, 1); continue; }
    const head = _hit.y - h.e.y > 1.55 * h.e.sc;
    const k = !head && h.e.isPlayer && dmg < 95 && dmg * boost > 95 ? 95 / dmg : boost;   // no weapon that needs two hits on the body becomes one that needs one
    damageEnemy(h.e, dmg * reach(gun, h.t) * (head ? gun.head : 1) * (h.e.isPlayer ? 1 : gun.pve) * k, head);
    burst(_hit, 'flesh', 3);
    result = Math.max(result, head ? 2 : 1);
  }
  if (n === 0 && tWall < 100) { _hit.copy(o).addScaledVector(_dir, tWall); burst(_hit, 'wall', 2); scorch(_hit, _dir, TRC[state.cur], .3 + Math.random() * .2); }
  else if (n === 0) _hit.copy(o).addScaledVector(_dir, 90);
  const mp = muzzlePos(), heavy = GUNS[state.cur].pierce;
  if (heavy) _hit.copy(o).addScaledVector(_dir, tWall);
  beam(mp.x, mp.y, mp.z, _hit.x, _hit.y, _hit.z, heavy ? .07 : .022, TRC[state.cur], heavy ? .4 : .09);
  return result;
}
// nearest the crosshair within reach, in front of you and not behind a wall
function stab(wp) {
  state.fireCd = wp.rate; state.stabT = STAB_T; state.side = 1 - state.side; NET.shots++; rumble(.25, .5, 80); sfx('stab'); aimDir(0, _dir);
  const o = camera.position, near = (at, y0, y1, r) => { const y = Math.max(y0, Math.min(y1, o.y + _dir.y * 1.2)), x = at.x - o.x, v = y - o.y, z = at.z - o.z, d = Math.hypot(x, v, z), f = Math.hypot(x, z); if (d > wp.melee + r) return -1; const c = f < .35 ? 1 : (x * _dir.x + v * _dir.y + z * _dir.z) / d; return c > .72 && segLOS(o.x, o.y, o.z, at.x, y, at.z) ? c : -1; };
  let best = null, bc = 0; for (const e of enemies) { if (e.dying) continue; const c = near(e.pos, e.y + .3, e.y + 1.75 * e.sc, e.sc > 1 ? .35 : 0); if (c > bc) { bc = c; best = e; } }
  if (best) { _hit.copy(o).lerp(_tmp.set(best.pos.x, Math.min(o.y - .15, best.y + 1.4 * best.sc), best.pos.z), .72); burst(_hit, 'flesh', 7); damageEnemy(best, wp.dmg * (best.isPlayer ? 1 : wp.pve) * mySpecial().boost, false); hitFeedback(1); sfx('stabhit'); rumble(.7, .5, 110); return; }
  if (NET.dm) for (const q of NET.peers.values()) { const m = petOf(q.id); if (m && near(m.position, m.position.y - .3, m.position.y + .3, .2) > 0) { hitPet(q.id, wp.dmg); hitFeedback(1); sfx('stabhit'); return; } }
  const t = rayWorld(o, _dir, 2.2); if (t < 2.2) { _hit.copy(o).addScaledVector(_dir, t - .03); burst(_hit, 'wall', 4); sfx('clang'); }
}
const STAB_T = .32;
function fire(more) {
  const wp = GUNS[state.cur]; if (wp.melee) { stab(wp); return; }
  if (!freeAmmo()) state.ammo[state.cur]--; if (!more) state.fireCd = wp.rate + (wp.auto && state.fireCd > -.034 ? Math.max(-wp.rate * .5, state.fireCd) : 0); state.recoil = 1;   // carry the leftover so the rate of fire is the same at any frame rate
  if (wp.burst && !more) { state.burst = wp.burst - 1; state.burstT = wp.gap; }
  if (wp.twin) { state.side = 1 - state.side; muzzle.position.x = state.side ? wp.twin : -wp.twin; }
  muzzle.visible = true; muzzle.rotation.z = Math.random() * 3; flashLight.intensity = wp.glare || 3.2;
  muzzle.material.color.setHex(wp.flash || 0xffa850).multiplyScalar(wp.glare || 3.2); muzzle.scale.setScalar((.34 + Math.random() * .3) * wp.flare); flashLight.color.setHex(wp.flash || 0xffc36b);
  sfx('gun', wp);
  NET.shots++;
  if (NET.on && (wp.rocket || wp.launched)) { aimDir(0, _dir); const o = camera.position; ev('s', wp.code, r2(o.x), r2(o.y), r2(o.z), r2(_dir.x), r2(_dir.y), r2(_dir.z)); }
  rumble(Math.min(1, wp.kick * 12 + 0.1), 0.35, wp.rocket ? 220 : wp.pellets > 1 ? 140 : 60);
  if (wp.rocket) launchRocket(wp);
  else if (wp.fire) { const res = wp.fire(wp); if (res) hitFeedback(res); }   // a weapon with a way of its own
  else {
    let spread = wp.spread;
    if (wp.zoom) spread = state.zoom > 0.9 ? 0.0008 : wp.spread; else if (wp.ads) spread *= 1 - state.zoom * .5;
    if (state.sprinting) spread += 0.02;
    if (!state.onGround) spread += 0.02;
    if (!wp.zoom) spread *= 1 - .35 * state.crouch;   // steadier when crouching
    let res = 0;
    for (let p = 0; p < wp.pellets; p++) res = Math.max(res, hitscan(spread, wp.dmg, wp.pierce));
    if (res) hitFeedback(res);
  }
  state.kickP = Math.min(0.35, state.kickP + wp.kick * (state.zoom > 0.5 ? 0.4 : 1));
  if (state.ammo[state.cur] <= 0) { state.burst = 0; startReload(); }
  updateHUD();
}
function launchRocket(wp) {
  const r = rockets.find(q => !q.alive); if (!r) return;
  aimDir(0, _dir);
  r.alive = true; r.ghost = false; r.m.visible = true; r.dmg = wp.dmg; r.radius = wp.radius;
  r.m.position.copy(camera.position).addScaledVector(_dir, 0.8);
  r.v.copy(_dir).multiplyScalar(30);
  r.m.lookAt(_tmp.copy(r.m.position).add(r.v));
}
function damageEnemy(e, dmg, head, quiet, by) {
  if (e.dying) return;
  if (NET.client) { reportHit(e, dmg, head, quiet); return; }
  e.by = by || NET.me; if (!by) addCharge(Math.min(dmg, Math.max(0, e.hp)));
  if (e.frozen > 0) dmg *= 1.5;            // frozen drones shatter
  e.hp -= dmg;
  if (!quiet) { e.flash = 0.08; e.mat.emissive.setHex(0xffffff); }
  if (e.hp <= 0) killEnemy(e, head);
}
function dropPickup(kind, x, y, z) {
  const y0 = Math.max(-3, surfaceAt(x, z, y, 0.3));
  const m = new THREE.Object3D(); m.position.set(x, y0 + 0.5, z);
  pickups.push({ m, kind, t: Math.random() * 6, y0 });
}
// the browser that runs the drones rolls the drop; online, everyone gets their own copy of it
function killEnemy(e, head, given) {
  e.dying = 0.45; sfx('drone', 0, { x: e.pos.x, y: e.y + 1, z: e.pos.z }); if (!NET.on || (NET.auth && e.by === NET.me)) sfx('kill');
  { const c = new THREE.Vector3(e.pos.x, e.y + 1.1, e.pos.z); burst(c, e.type === 'grunt' ? 'flesh' : 'fire', 12, 9); ring({ x: c.x, y: e.y, z: c.z }, 2.2, e.type === 'grunt' ? 0xff2f4e : 0xffa01e, .5); }
  if (e.frozen > 0) burst(new THREE.Vector3(e.pos.x, e.y + 1, e.pos.z), 'ice', 14, 7);
  let kind = given;
  if (NET.auth) {
    state.kills++; state.score += e.T.score + (head ? 50 : 0); if (!NET.on || e.by === NET.me) killBonus();
    const r = Math.random(); kind = r < 0.24 ? 'medkit' : r < 0.36 ? 'grenade' : r < 0.45 ? 'smoke' : null;
    if (NET.on) { if (e.by === NET.me) NET.kills++; ev('k', e.id, head ? 1 : 0, e.by || '', Math.max(0, PK.indexOf(kind))); }
  }
  if (kind) dropPickup(kind, e.pos.x, e.y, e.pos.z);
  checkUnlock();
  updateHUD();
}
function nearestEnemy(p, maxD) {
  let best = null, bd = maxD;
  for (const e of enemies) { if (e.dying) continue; const d = chest(e).distanceTo(p); if (d < bd) { bd = d; best = e; } }
  return best;
}
// a small blast, for weapons that set off many. ghost: somebody else's, which does no damage from this browser
function miniBoom(p, radius, dmg, ghost) {
  burst(p, 'fire', 6, 8);
  const b = booms.find(q => q.t >= 1);
  if (b) { b.m.position.copy(p); b.t = 0; b.r = radius * 0.6; b.m.visible = true; }
  shock(p, radius * .5); ring(p, radius, 0xff8a3c, .4);
  sfx('pop', 0, p);
  let any = false;
  if (!ghost) for (const e of enemies) {
    if (e.dying) continue;
    const c = chest(e), d = c.distanceTo(p);
    if (d < radius && segLOS(p.x, p.y, p.z, c.x, c.y, c.z)) { damageEnemy(e, dmg * (1 - d / radius * 0.5), false); any = true; }
  }
  if (any) hitFeedback(1);
  const pd = Math.hypot(player.pos.x - p.x, player.y + 1 - p.y, player.pos.z - p.z);
  if (!ghost && pd < radius * 0.8 && segLOS(p.x, p.y, p.z, player.pos.x, player.y + 1, player.pos.z)) hurtPlayer(dmg * 0.15 * (1 - pd / radius), p);
}
function explode(p, radius, dmg, selfScale, ghost) {
  const b = booms.find(q => q.t >= 1) || booms[0];
  b.m.position.copy(p); b.t = 0; b.r = radius; b.m.visible = true; lastBlast.x = p.x; lastBlast.z = p.z; lastBlast.t = gameT;
  boomLight.position.set(p.x, p.y + 1, p.z); boomLight.intensity = 4.5;
  burst(p, 'fire', 23, 16); burst(p, 'wall', 8, 9); shock(p, radius); ring({ x: p.x, y: Math.max(p.y - 1, surfaceAt(p.x, p.z, p.y, .3)), z: p.z }, radius * 1.7, 0xff8a3c, .6); scorch(p, new THREE.Vector3(0, -1, 0), sparkMats.fire.color, radius * .5);
  sfx('boom', 0, p);
  let any = false;
  if (!ghost) for (const e of enemies) {
    if (e.dying) continue;
    const ey = e.y + 1, d = Math.hypot(e.pos.x - p.x, ey - p.y, e.pos.z - p.z);
    if (d < radius && segLOS(p.x, p.y, p.z, e.pos.x, ey, e.pos.z)) { damageEnemy(e, dmg * (1 - (d / radius) * 0.6), false); any = true; }
  }
  if (!ghost && dmg > 0) petsNear(p, radius, dmg);
  if (any) { ui.hit.classList.remove('head'); ui.hit.style.opacity = 1; hitT = 0.15; }
  const py = player.y + 1, pd = Math.hypot(player.pos.x - p.x, py - p.y, player.pos.z - p.z);
  state.shake = Math.max(state.shake, Math.max(0, 1 - pd / 22));
  if (pd < 22) rumble(1 - pd / 22, 1 - pd / 22, 350);
  if (!ghost && pd < radius && segLOS(p.x, p.y, p.z, player.pos.x, py, player.pos.z)) hurtPlayer(dmg * selfScale * (1 - pd / radius), p);
}
// weapons with a way of their own move what they have fired, and tidy it away
function stepWeapons(dt) { gameT += dt; hitSndT -= dt; for (const g of GUNS) if (g.step) g.step(dt); }
function clearWeapons() { for (const g of GUNS) if (g.clear) g.clear(); beams.length = 0; decals.length = 0; decIdx = 0; }

