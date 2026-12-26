// ================= Gadgets =================
function throwGadget(kind) {
  if (NET.dm && NET.on) return;
  if (state.throwCd > 0) return;
  if (kind === 'grenade' ? state.gren <= 0 : state.smoke <= 0) { sfx('click'); return; }
  if (kind === 'grenade') state.gren--; else state.smoke--;
  state.throwCd = 0.7; state.throwAnim = 0.35;
  aimDir(0, _dir);
  const at = camera.position.clone().addScaledVector(_dir, 0.5); at.y -= 0.15;
  if (solidPoint(at.x, at.y, at.z)) at.set(player.pos.x, camera.position.y - 0.2, player.pos.z);
  const v = _dir.clone().multiplyScalar(14); v.y += 3.5;
  spawnThrow(kind, at, v, false);
  ev('g', kind === 'smoke' ? 1 : 0, r2(at.x), r2(at.y), r2(at.z), r2(v.x), r2(v.y), r2(v.z));
  sfx('throw'); updateHUD();
}
function spawnThrow(kind, at, v, ghost) {
  const m = kind === 'grenade' ? new THREE.Mesh(grenGeo, grenMat) : new THREE.Mesh(smokeCanGeo, smokeCanMat);
  m.position.copy(at); scene.add(m);
  throwables.push({ m, v, kind, ghost, fuse: kind === 'grenade' ? 1.8 : 1.0, spinX: Math.random() * 10, spinZ: Math.random() * 10 });
}
function popSmoke(p, quiet) {
  const c = clouds.reduce((a, b) => (b.life < a.life ? b : a));
  c.x = p.x; c.z = p.z; c.y = Math.max(-3, surfaceAt(p.x, p.z, p.y, 0.3)); c.r = 0.5; c.life = 11; c.tox = c.ghost = false; c.mat.color.setHex(0x7f9ca4);
  for (const pf of c.puffs) {
    const a = Math.random() * Math.PI * 2, d = Math.random();
    pf.ox = Math.cos(a) * d; pf.oz = Math.sin(a) * d; pf.oy = 0.5 + Math.random() * 1.6; pf.k = 0.8 + Math.random() * 0.5;
    pf.s.visible = true;
  }
  if (!quiet) sfx('hiss', 0, p);
  return c;
}
function smokeBlocks(ax, ay, az, bx, by, bz) {
  for (const c of clouds) {
    if (c.life <= 0 || c.r < 1.2) continue;
    const cy = c.y + 1.4, dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((c.x - ax) * dx + (cy - ay) * dy + (c.z - az) * dz) / l2));
    if (Math.hypot(ax + dx * t - c.x, ay + dy * t - cy, az + dz * t - c.z) < c.r * 0.85) return true;
  }
  return false;
}
function isHidden(P) {
  for (const c of clouds) if (c.life > 0 && c.r > 1.5 && Math.abs(P.y - c.y) < 2.5 && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < c.r * 0.9) return true;
  return false;
}
function useMedkit() {
  if (state.healT > 0 || state.over) return;
  if (state.med <= 0 || player.hp >= maxHp()) { sfx('click'); return; }
  state.med--; state.healT = MED_TIME; state.reloading = 0;
  sfx('med'); updateHUD();
}
function launchOrb(x, y, z, vx, vy, vz) {
  const p = projectiles.find(q => !q.alive); if (!p) return;
  p.alive = true; p.m.visible = true; p.m.position.set(x, y, z); p.v.set(vx, vy, vz); sfx('zap', 0, p.m.position);
}
function fireProjectile(e, P) {
  const sy = e.y + 1.45 * e.sc;
  const tx = P.pos.x + (Math.random() - .5) * 0.8, ty = P.y + EYE - 0.3 - P.crouch * 0.6, tz = P.pos.z + (Math.random() - .5) * 0.8;
  _tmp.set(tx - e.pos.x, ty - sy, tz - e.pos.z); { const m = P.local ? myPic() : P.peer ? picOf(P.peer) : null; if (m && Math.random() < .35) _tmp.set(m.position.x - e.pos.x, m.position.y - sy, m.position.z - e.pos.z); }
  _tmp.normalize().multiplyScalar(13 + state.wave * 0.4);
  const a = [e.pos.x, sy, e.pos.z, _tmp.x, _tmp.y, _tmp.z].map(r2);
  launchOrb(...a); ev('o', ...a);
}
// red arcs round the crosshair that point at whatever hurt you, and keep pointing there as you turn
const dirs = [], lastBlast = { x: 0, z: 0, t: -9 };
for (let i = 0; i < 6; i++) { const e = document.createElement('div'); e.innerHTML = '<svg viewBox="-170 -170 340 340"><path class="a" d="M-56 -139A150 150 0 0 1 56 -139L49 -126A135 135 0 0 0 -49 -126Z"/><path class="b" d="M-15 -147L0 -166L15 -147Z"/></svg>'; $('dmgdir').append(e); dirs.push({ e, t: 0, x: 0, z: 0, k: 1 }); }
function hurtFrom(src, d) {
  if (!src || !isFinite(src.x) || !isFinite(src.z) || Math.hypot(src.x - player.pos.x, src.z - player.pos.z) < .15) return;
  const q = dirs.find(o => o.t > 0 && Math.hypot(o.x - src.x, o.z - src.z) < 2.5) || dirs.reduce((a, b) => b.t < a.t ? b : a), was = q.t > 0 ? q.k : 0;
  q.x = src.x; q.z = src.z; q.t = 1.5; q.k = Math.min(1, Math.max(was, .45 + d / 70)); drawDirs(0);
}
function drawDirs(dt) {
  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw), off = NET.on && state.dead > 0;
  for (const o of dirs) { if (o.t <= 0) continue; o.t = off ? 0 : o.t - dt; const dx = o.x - player.pos.x, dz = o.z - player.pos.z; o.a = Math.atan2(dx * cy - dz * sy, -dx * sy - dz * cy); o.e.style.opacity = o.t > 0 ? Math.min(1, o.t / .7) * o.k : 0; o.e.style.transform = `rotate(${(o.a * 57.2958).toFixed(1)}deg) scale(${(1 + Math.max(0, o.t - 1.3) * .5).toFixed(3)})`; }
}
// for a player's hit: the blast or cloud itself where there is one, otherwise the player
function hitSource(p, wp) {
  const c = wp - AB; if ((c === 0 || c === 6 || c === 9) && gameT - lastBlast.t < 1.5 && Math.hypot(lastBlast.x - player.pos.x, lastBlast.z - player.pos.z) < 9) return lastBlast;
  if (c === 5) { let b = null, bd = 8; for (const q of clouds) if (q.tox && q.life > 0) { const d = Math.hypot(q.x - player.pos.x, q.z - player.pos.z); if (d < bd) { bd = d; b = q; } } if (b) return b; }
  return p.pos;
}
function robAmmo() {
  if (freeAmmo() || state.cur === KNIFE) return; const g = GUNS[state.cur], n = Math.min(state.ammo[state.cur], Math.ceil(g.mag / 2)); if (n < 1) return;
  state.ammo[state.cur] -= n; state.burst = 0; state.note = n === 1 ? '1 round stolen' : n + ' rounds stolen'; state.noteT = 1.8; updateHUD();
}
function hurtPlayer(d, src) {
  if (state.over || (NET.on && (state.dead > 0 || state.safe > 0 || (NET.coop && !state.running)))) return;
  if (luckyOn()) { if (state.blockT !== Math.floor(gameT * 8)) { state.blockT = Math.floor(gameT * 8); sfx('clink'); } return; }
  if (ogreOn()) d *= .5; else if (gunner()) d *= GUN_COVER;   // some cover behind the shield
  hurtFrom(src, d); player.hp -= d; state.hurt = 1; sfx('hurt'); rumble(0.6, 0.4, 140); updateHUD();
  if (player.hp <= 0) { if (NET.on) goDown(); else gameOver(); }
}

