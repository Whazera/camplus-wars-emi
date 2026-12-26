// ================= Update =================
const NOKEYS = {};
const nearMe = (p, r) => state.dead <= 0 && Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < r && p.y > player.y - .2 && p.y < player.y + 1.9;
function tintEnemy(e) {
  if (e.flash > 0) e.mat.emissive.setHex(0xffffff);
  else if (e.frozen > 0) e.mat.emissive.setRGB(0.3, 0.6, 1.1);
  else e.mat.emissive.setRGB(0.12 * e.chill, 0.25 * e.chill, 0.55 * e.chill);
}
function fadeEnemy(e, i, dt) {
  e.dying -= dt;
  e.g.rotation.x = Math.min(Math.PI / 2, e.g.rotation.x + dt * 5);
  e.g.position.y = Math.max(e.y - 0.4, e.g.position.y - dt * 0.8);
  e.mat.userData.dis.value = Math.min(1, (0.45 - e.dying) / 0.45 * .95);
  if (e.dying <= 0) { scene.remove(e.g); e.mat.dispose(); enemies.splice(i, 1); }
}
function update(dt) {
  const still = NET.on && (!state.running || state.dead > 0) || chatUI.open || state.stun > 0, keys_ = still ? NOKEYS : keys;
  if (still) { mouseDown = aimDown = false; state.clickT = 0; pad.fire = pad.aim = pad.jump = false; pad.move = { x: 0, y: 0, m: 0 }; pad.look = { x: 0, y: 0, m: 0 }; }
  const wp = GUNS[state.cur];
  // waves
  if (!NET.auth) { /* the host runs the waves */ }
  else if (NET.lostT > 0) { /* between games */ }
  else {
  if (state.nextWaveT > 0) { state.nextWaveT -= dt; if (state.nextWaveT <= 0) startWave(); }
  if (state.toSpawn > 0) {
    state.spawnT -= dt;
    const alive = enemies.filter(e => !e.dying).length;
    if (state.spawnT <= 0 && alive < Math.min(24, 11 + headCount() * 3)) {
      spawnEnemy(Math.random() < Math.min(0.5, 0.15 + state.wave * 0.05) ? 'rusher' : 'grunt');
      state.toSpawn--; state.spawnT = Math.max(0.35, 1.1 - state.wave * 0.06);
    }
  } else if (state.wave > 0 && state.nextWaveT <= 0 && enemies.length === 0) {
    state.nextWaveT = 2.5; showBanner('Wave cleared', '+15 health'); if (state.dead <= 0) player.hp = Math.min(maxHp(), player.hp + 15); updateHUD();
  }
  }

  // movement
  const healing = state.healT > 0;
  // you run whenever you move forward; shooting, aiming, healing or crouching slows you down to a walk
  state.shotT = mouseDown || pad.fire || state.clickT > 0 ? .3 : Math.max(0, (state.shotT || 0) - dt);
  const duck = (keys_.ShiftLeft || keys_.ShiftRight || keys_.KeyC || pad.duck) && !ogreOn() && state.rushT <= 0 && state.dead <= 0 && !gunner() && (state.onGround || state.duck); state.duck = !!duck;
  const ahead = (keys_.KeyW || keys_.ArrowUp) && !(keys_.KeyS || keys_.ArrowDown) || pad.move.m > .7 && pad.move.y < -.35 * pad.move.m;
  const low = state.crouchLock || state.duck, sprint = ahead && state.zoom < 0.3 && !low && !healing && (state.shotT <= 0 || wp.melee) && !gunner();
  state.sprinting = sprint;
  let speed = (sprint ? 6.73 : 4.95) * (ogreOn() ? 1.15 : wp.move || wp.slow || 1) * (state.rotor > 0 && !state.onGround ? 1.7 : 1) * (NET.dm && inPolenta(player.pos.x, player.y, player.pos.z, true) ? .45 : 1) * (1 - state.zoom * (wp.zoom ? 0.5 : 0.3));
  if (wp.spin && state.spin > 0) speed *= 0.8;
  if (healing) speed *= 0.6;
  if (low) speed *= 0.45;
  if (state.rushT > 0 && !low) speed = RUSH_V;
  let mx = 0, mz = 0;
  if (keys_.KeyW || keys_.ArrowUp) mz -= 1;
  if (keys_.KeyS || keys_.ArrowDown) mz += 1;
  if (keys_.KeyA || keys_.ArrowLeft) mx -= 1;
  if (keys_.KeyD || keys_.ArrowRight) mx += 1;
  let mag = 1;
  if (mx === 0 && mz === 0 && pad.move.m > 0) { mx = pad.move.x; mz = pad.move.y; mag = pad.move.m; }
  let moving = (mx !== 0 || mz !== 0) && !gunner();
  let wx = 0, wz = 0;
  if (moving) {
    const len = Math.hypot(mx, mz); mx /= len; mz /= len;
    const s = Math.sin(player.yaw), c = Math.cos(player.yaw);
    wx = mx * c + mz * s; wz = -mx * s + mz * c;
  }
  const body = low ? CROUCH_BODY : BODY;
  if (state.dashT > 0) {
    state.dashT -= dt; moveEnt(player.pos, player.y, state.dashX * 40 * dt, state.dashZ * 40 * dt, PR, body); if (!state.onGround) player.vy = 0;
  } else if (moving) {
    moveEnt(player.pos, player.y, wx * speed * mag * dt, wz * speed * mag * dt, PR, body);
    if (state.onGround) { const b0 = Math.floor(state.bob / Math.PI); state.bob += dt * (sprint ? 13 : 9); if (Math.floor(state.bob / Math.PI) !== b0) { const c = cellOf(player.pos.x, player.pos.z); sfx('step', c >= 0 && player.y < .3 && (MLO[c] === M.lawn || MLO[c] === M.sand) ? 1 : 0); } }
  }
  if ((keys_.Space || pad.jump) && gunner()) toggleGun(); else if ((keys_.Space || pad.jump) && state.onGround && !state.crouchLock) { player.vy = ogreOn() ? 9.6 : 5.2; pad.duck = false; sfx('jump'); }
  if (tac.open) { if (pad.look.m > 0) moveTac(pad.look.x * pad.look.m * dt * .75, pad.look.y * pad.look.m * dt * .75); }
  else if (pad.look.m > 0) {
    const assist = pad.mode === 'pad' && crosshairOnEnemy() ? 0.45 : 1;
    const curve = Math.pow(pad.look.m, 1.8) / pad.look.m;
    const rate = 3.4 * (camera.fov / BASE_FOV) * assist;
    player.yaw -= pad.look.x * curve * rate * dt;
    player.pitch -= pad.look.y * curve * rate * 0.7 * dt;
    player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch));
  }
  if (gunner()) { const a = angTo(player.yaw, hero.tur.yaw); if (Math.abs(a) > GUN_ARC) player.yaw -= a - Math.sign(a) * GUN_ARC; player.pitch = Math.max(-.7, Math.min(.8, player.pitch)); }
  // gravity, steps, ceilings
  let gnd = groundUnder(player.pos.x, player.pos.z, player.y, 0.2);
  if (gnd === -Infinity) gnd = player.y;
  if (player.y > gnd + 0.001 || player.vy > 0) {
    player.vy = state.rotor > 0 ? Math.max(-3, player.vy - 12 * dt) : Math.max(-30, player.vy - 15 * dt);
    let ny = player.y + player.vy * dt;
    if (player.vy > 0 && !freeAt(player.pos.x, player.pos.z, ny + 0.02, ny + body)) { player.vy = 0; ny = player.y; }
    if (ny <= gnd) { ny = gnd; player.vy = 0; }
    player.y = ny;
  } else { player.y = gnd; player.vy = 0; }
  if (state.dead > 0 && player.y < -.2 && atSea() && !MAPS[curMap].cliff) { player.y = -.2; player.vy = 0; }   // floats until coming back
  if (player.y < seaY() && atSea() && state.dead <= 0 && !state.over) { overboard(); if (state.over || state.dead > 0) return; }
  const wasUp = !state.onGround; state.onGround = player.vy === 0 && player.y <= gnd + 0.001; if (wasUp && state.onGround && state.airT > .2) sfx('land');
  // stay crouched while something low is overhead
  state.crouchLock = !freeAt(player.pos.x, player.pos.z, player.y + 0.02, player.y + BODY);
  state.dip = (state.dip || .52) + ((state.crouchLock ? .8 : .52) - (state.dip || .52)) * Math.min(1, dt * 14);   // lower still under a low ceiling
  const crouched = state.crouchLock || state.duck; if (crouched !== state.wasLow) { state.wasLow = crouched; if (state.running) sfx('step', 1); }
  state.crouch += ((crouched ? 1 : 0) - state.crouch) * Math.min(1, dt * (crouched ? 14 : 10));
  // the view glides up steps instead of snapping
  if (state.onGround && player.y > state.camY && player.y - state.camY < 1.6) state.camY = Math.min(player.y, state.camY + Math.max(2.5, (player.y - state.camY) * 14) * dt);
  else state.camY = player.y;

  state.shake = Math.max(0, state.shake - dt * 2.5);
  const sh = state.shake * 0.12;
  camera.position.set(player.pos.x + (Math.random() - .5) * sh, state.camY + EYE + (hero.big += ((ogreOn() ? .55 : 0) - hero.big) * Math.min(1, dt * 6)) - state.crouch * state.dip + (moving && state.onGround ? Math.sin(state.bob * 2) * 0.035 : 0) + (Math.random() - .5) * sh, player.pos.z + (Math.random() - .5) * sh);
  state.kickP = Math.max(0, state.kickP - dt * (0.25 + state.kickP * 6));
  camera.rotation.set(Math.min(1.5, player.pitch + state.kickP), player.yaw, Math.sin(Math.min(1, state.crouch) * Math.PI) * .045);
  if (beerOn() && !CALM) camera.rotation.z += Math.sin(gameT * 1.6) * .012;
  if (state.dead > 0) { camera.position.y = Math.max(state.camY + .35, camera.position.y - .9); camera.rotation.z = .55; }

  // zoom
  const wantZoom = (wp.zoom || wp.ads) && (aimDown || pad.aim) && !(state.deaf > 0) && !gunner() && state.reloading <= 0 && state.switchT <= 0 ? 1 : 0;
  state.zoom += (wantZoom - state.zoom) * Math.min(1, dt * 14);
  if (Math.abs(wantZoom - state.zoom) < 0.01) state.zoom = wantZoom;
  state.runFx += ((state.rushT > 0 && moving ? 2.3 : sprint && moving ? .55 : 0) - state.runFx) * Math.min(1, dt * 8);
  const scoped = wp.zoom && state.zoom > 0.85, fov = BASE_FOV - (wp.zoom ? 50 : wp.ads || 0) * state.zoom + 7 * state.runFx;
  let tag = '';
  if (state.dead > 0) tag = ui.run.textContent;
  else if (state.stun > 0) tag = 'Stuck scrolling';
  else if (state.deaf > 0) tag = 'Cover your ears! No weapons';
  else if (state.noteT > 0) tag = state.note;
  else if (gunner()) tag = padKeys()[1] + ' to leave the gun';
  else if (nearGun()) tag = padKeys()[1] + ' to take the gun back';
  else if (luckyOn()) tag = 'Immortal';
  else if (state.healT > 0) tag = 'Healing';
  else if (state.crouch > .5) tag = 'Crouching';
  else if (player.hp < 40 && state.med > 0) tag = pad.mode === 'pad' ? 'Press △ to heal' : 'Press E to heal';
  if (tag && ui.run.textContent !== tag) ui.run.textContent = tag;
  setCss(ui.run, 'opacity', tag ? 1 : 0);
  if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  setCss(ui.scope, 'opacity', scoped ? 1 : 0);
  setCss(ui.cross, 'opacity', scoped ? 0 : 1);
  const cs = 22 + (wp.xhair !== undefined ? wp.xhair : wp.spread * (wp.ads ? 1 - state.zoom * .5 : 1)) * 260 + (moving ? 6 : 0);
  setCss(ui.cross, 'width', cs.toFixed(1) + 'px'); setCss(ui.cross, 'height', cs.toFixed(1) + 'px');

  // weapon
  state.fireCd -= dt; state.warpT = Math.max(0, (state.warpT || 0) - dt); state.switchT = Math.max(0, state.switchT - dt); state.clickT -= dt;
  state.throwCd -= dt; state.throwAnim = Math.max(0, state.throwAnim - dt); state.wheelT -= dt;
  if (state.reloading > 0 && !(state.deaf > 0)) { state.reloading -= dt; if (state.reloading <= 0) { state.ammo[state.cur] = wp.mag; updateHUD(); } }
  if (state.healT > 0) { state.healT -= dt; if (state.healT <= 0) { state.healT = 0; player.hp = Math.min(maxHp(), player.hp + MED_HEAL); sfx('heal'); rumble(0.2, 0.5, 120); updateHUD(); } }
  const ready = !(state.warpT > 0) && state.reloading <= 0 && state.switchT <= 0 && state.throwAnim <= 0 && state.healT <= 0;
  if (wp.spin) state.spin = (mouseDown || pad.fire) && ready && state.ammo[state.cur] > 0 ? Math.min(1, state.spin + dt / wp.spin) : Math.max(0, state.spin - dt * 1.5);
  const trigger = wp.auto ? (mouseDown || pad.fire) : state.clickT > 0;
  const special = specialWeapon();
  if (state.burst > 0) { state.burstT -= dt; if (!ready || special || state.dead > 0) state.burst = 0; else if (state.burstT <= 0) { state.burst--; state.burstT += wp.gap; fire(true); } }
  if (!special && trigger && state.fireCd <= 0 && ready && (!wp.spin || state.spin >= 1)) {
    if (state.ammo[state.cur] > 0) fire(); else { startReload(); }
    state.clickT = 0;
  }
  state.recoil = Math.max(0, state.recoil - dt * 9);
  if (state.fireCd < wp.rate - 0.04) { muzzle.visible = false; flashLight.intensity = 0; }

  const model = gunModels[state.cur], b = wp.base;
  const rl = state.reloading > 0 ? Math.sin(Math.min(1, (wp.reload - state.reloading) / wp.reload) * Math.PI) : 0;
  const sw = Math.max(state.switchT / 0.3, Math.min(1, (state.warpT || 0) / WARP_T)), th = Math.sin((state.throwAnim / 0.35) * Math.PI), hk = state.healT > 0 ? Math.sin(Math.min(1, (MED_TIME - state.healT) / MED_TIME) * Math.PI) : 0;
  model.visible = !scoped && state.dead <= 0 && !special;
  model.position.set(b[0] + Math.sin(state.bob) * 0.012 - state.zoom * b[0], b[1] + (wp.ads ? state.zoom * (-b[1] - (wp.eye || .125)) : 0) + Math.abs(Math.cos(state.bob)) * 0.01 - rl * 0.18 - sw * 0.35 - th * 0.25 - hk * 0.32, b[2] + state.recoil * (wp.kick * 2 + 0.02));
  model.rotation.set(state.recoil * wp.kick * 3 - rl * 0.6 - th * 0.4, 0, rl * 0.3);
  state.stabT = Math.max(0, (state.stabT || 0) - dt);
  if (wp.melee) { const t = 1 - state.stabT / STAB_T, on = state.stabT > 0, k = on ? t < .3 ? Math.sin(t / .3 * 1.571) : Math.cos((t - .3) / .7 * 1.571) : 0, s = state.side ? 1 : -1; const u = on ? (t - .5) * 2 : 0;   // one stab straight ahead, the next a cut from right to left
    model.rotation.y += .5; model.rotation.x += .42; model.rotation.z += .1;
    if (s < 0) { model.position.x -= k * .12; model.position.y += k * .05; model.position.z -= k * .16; model.rotation.y -= k * .3; model.rotation.x -= k * .22; } else if (on) { model.position.x -= k * (.13 + u * .2); model.position.y += k * (.08 - u * .05); model.position.z -= k * .06; model.rotation.y += k * (.2 + u * .6); model.rotation.x -= k * .15; model.rotation.z += k * .5; } }
  if (model.userData.spinner) model.userData.spinner.rotation.z += dt * state.spin * 40;
  if (model.userData.blade) model.userData.blade.rotation.y += dt * (state.fireCd > 0 ? 30 : 6);
  if (model.userData.orb) model.userData.orb.scale.setScalar(1 + Math.sin(gameT * 6) * 0.15);

  // drones navigate the multi-level graph toward whichever player is closest
  if (NET.client) stepReplicas(dt);
  const tgs = NET.auth ? targets() : [];
  state.flowT -= dt;
  if (tgs.length && state.flowT <= 0) {
    buildFlow(tgs.map(P => [P.pos.x, P.pos.z, P.ground ? P.y : Math.max(-3, groundUnder(P.pos.x, P.pos.z, P.y, 0))])); state.flowT = 0.3;
  }
  for (const P of tgs) P.hid = isHidden(P);

  // enemies
  if (NET.auth) for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.dying) { fadeEnemy(e, i, dt); continue; }
    if (e.spawnT < 1) { e.spawnT = Math.min(1, e.spawnT + dt * 2.5); e.mat.userData.dis.value = Math.max(0, .85 - e.spawnT * .85); e.g.scale.setScalar(e.sc * e.spawnT); }
    if (e.frozen > 0) e.frozen -= dt;
    e.chill = Math.max(0, e.chill - dt * 0.6);
    if (e.stunT > 0) e.stunT -= dt;
    const held = e.frozen > 0 || e.stunT > 0, slow = held ? 0 : (1 - 0.6 * Math.min(1, e.chill)) * (inPolenta(e.pos.x, e.y, e.pos.z) ? .35 : 1);
    if (e.flash > 0) e.flash -= dt;
    tintEnemy(e);
    let P = tgs[0]; if (!P) continue;
    if (tgs.length > 1) { let bd = 1e9; for (const q of tgs) { const d = Math.hypot(q.pos.x - e.pos.x, (q.y - e.y) * 2, q.pos.z - e.pos.z); if (d < bd) { bd = d; P = q; } } if (e.at !== P) { e.at = P; e.losT = 0; } }
    const hidden = P.hid;

    const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, d = Math.hypot(dx, dz);
    const dyv = P.y - e.y, d3 = Math.hypot(d, dyv), ebody = 1.8 * e.sc;
    e.losT -= dt;
    if (e.losT <= 0) {
      const ey = e.y + 1.7 * e.sc, py = P.y + 1.3 - .4 * (P.crouch || 0);
      e.los = !(hidden && d3 > 1.6) && segLOS(e.pos.x, ey, e.pos.z, P.pos.x, py, P.pos.z) && !smokeBlocks(e.pos.x, ey, e.pos.z, P.pos.x, py, P.pos.z);
      if (e.los) e.last = { x: P.pos.x, z: P.pos.z };
      e.direct = e.los && Math.abs(dyv) < 0.6 && d < 30 && Math.abs(walkEnd(e.pos.x, e.pos.z, e.y, P.pos.x, P.pos.z, ebody) - P.y) < 0.6;
      e.losT = 0.2 + Math.random() * 0.15;
    }
    let tx = e.pos.x, tz = e.pos.z, go = false;
    if (e.los && e.direct) { tx = P.pos.x; tz = P.pos.z; go = d > e.T.keep; }
    else if (hidden && !e.los) {
      if (e.last && Math.hypot(e.last.x - e.pos.x, e.last.z - e.pos.z) > 1) { tx = e.last.x; tz = e.last.z; go = true; }
      else e.last = null;
    } else {
      e.navT -= dt;
      if (e.navT <= 0 || !e.tgt) { e.tgt = navTarget(e, ebody); e.navT = 0.25; }
      if (e.tgt) { tx = e.tgt.x; tz = e.tgt.z; go = Math.hypot(tx - e.pos.x, tz - e.pos.z) > 0.12; if (!go) e.navT = 0; }
      if (e.los && d3 <= e.T.keep) go = false;
    }
    const vx = tx - e.pos.x, vz = tz - e.pos.z, vl = Math.hypot(vx, vz);
    if (vl > 0.01 && go && !held) {
      const sp = Math.min(vl, e.T.speed * (1 + state.wave * 0.03) * slow * dt);
      moveEnt(e.pos, e.y, vx / vl * sp, vz / vl * sp, 0.38, ebody);
      e.walk += dt * (e.type === 'rusher' ? 16 : 9) * slow;
    }
    for (const o of enemies) {
      if (o === e || o.dying || Math.abs(o.y - e.y) > 1.2) continue;
      const sx = e.pos.x - o.pos.x, sz = e.pos.z - o.pos.z, sd = sx * sx + sz * sz;
      if (sd < 0.8 && sd > 1e-4) { const q = Math.sqrt(sd), k = (0.9 - q) * 0.5; moveEnt(e.pos, e.y, sx / q * k, sz / q * k, 0.38, ebody); }
    }
    if (e.los && d3 <= e.T.keep + .3 || held || hidden || Math.hypot(e.pos.x - (e.sx ?? 1e3), e.pos.z - (e.sz ?? 1e3)) > .8) { e.sx = e.pos.x; e.sz = e.pos.z; e.still = 0; } else if ((e.still += dt) > 4) { e.still = 0; if (unstick(e)) column(e.pos.x, e.y, e.pos.z, 0xff5a2c); }
    // steps, ramps and falling off ledges
    const eg = surfaceAt(e.pos.x, e.pos.z, e.y, STEP);
    if (eg > -Infinity) {
      if (e.y > eg + 0.01 || e.vy > 0) { e.vy = Math.max(-30, e.vy - 15 * dt); e.y += e.vy * dt; if (e.y <= eg) { e.y = eg; e.vy = 0; } }
      else { e.y = eg; e.vy = 0; }
    }
    if (e.y < seaY() && atSea()) { const q = ashore(e.pos.x, e.pos.z); splash(e.pos.x, e.pos.z); if (q) { e.pos.x = q.x; e.pos.z = q.z; e.y = q.y; e.vy = 0; e.tgt = null; } }
    e.g.position.set(e.pos.x, e.y + Math.abs(Math.sin(e.walk)) * 0.06, e.pos.z);
    const face = e.los ? Math.atan2(dx, dz) : (vl > 0.01 && go ? Math.atan2(vx, vz) : e.g.rotation.y);
    e.g.rotation.y = face;
    e.l1.rotation.x = Math.sin(e.walk) * 0.6; e.l2.rotation.x = -Math.sin(e.walk) * 0.6;

    if (e.type === 'grunt') {
      e.fireCd -= dt;
      if (e.los && d3 < 34 && e.fireCd <= 0 && !held) { fireProjectile(e, P); e.fireCd = Math.max(0.9, 2.3 - state.wave * 0.1) + Math.random() * 0.8; }
    } else {
      e.meleeCd -= dt;
      if (d < 1.25 && Math.abs(dyv) < 1.0 && e.meleeCd <= 0 && !held) { if (P.local) hurtPlayer(11, e.pos); else ev('m', P.peer, 11); e.meleeCd = 0.8; if (state.over) return; }
    }
  }

  // enemy orbs
  for (const p of projectiles) {
    if (!p.alive) continue;
    p.m.position.addScaledVector(p.v, dt);
    const pp = p.m.position;
    if (pp.y < -6 || solidPoint(pp.x, pp.y, pp.z)) { p.alive = false; p.m.visible = false; burst(pp, 'flesh', 3); continue; }
    { const m = myPic(); if (m && m.position.distanceTo(pp) < .5) { p.alive = false; p.m.visible = false; hurtPicci(9); continue; } }
    const hx = pp.x - player.pos.x, hy = pp.y - (player.y + EYE - 0.5 - state.crouch * 0.45), hz = pp.z - player.pos.z;
    if (hx * hx + hz * hz < 0.36 && Math.abs(hy) < 1.0 - state.crouch * 0.4) { p.alive = false; p.m.visible = false; hurtPlayer(9, { x: pp.x - p.v.x, z: pp.z - p.v.z }); if (state.over) return; }
  }

  // rockets
  for (const r of rockets) {
    if (!r.alive) continue;
    r.m.position.addScaledVector(r.v, dt);
    const rp = r.m.position;
    r.trail -= dt; if (r.trail <= 0) { burst(rp, 'fire', 1, 1); r.trail = 0.03; }
    let hit = rp.y > 40 || solidPoint(rp.x, rp.y, rp.z) || (r.ghost && NET.dm && nearMe(rp, .7));
    if (!hit) for (const e of enemies) {
      if (e.dying) continue;
      if (Math.abs(rp.x - e.pos.x) < 0.5 && Math.abs(rp.z - e.pos.z) < 0.5 && rp.y > e.y && rp.y < e.y + 2.1 * e.sc) { hit = true; break; }
    }
    if (hit) { r.alive = false; r.m.visible = false; rp.addScaledVector(r.v, -dt); explode(rp, r.radius, r.dmg, 0.3, r.ghost); if (state.over) return; }
  }

  updateExotics(dt);
  stepAbilities(dt);
  if (state.over) return;

  // throwables
  for (let i = throwables.length - 1; i >= 0; i--) {
    const t = throwables[i], p = t.m.position, v = t.v;
    v.y = Math.max(-30, v.y - 15 * dt);
    const nx = p.x + v.x * dt, nz = p.z + v.z * dt;
    if (solidPoint(nx, p.y, p.z)) v.x *= -0.45; else p.x = nx;
    if (solidPoint(p.x, p.y, nz)) v.z *= -0.45; else p.z = nz;
    const ny = p.y + v.y * dt;
    if (v.y < 0 && solidPoint(p.x, ny - 0.11, p.z)) {
      const g = surfaceAt(p.x, p.z, p.y, 0.15);
      p.y = (g > -Infinity ? g : p.y - 0.11) + 0.11;
      v.y *= -0.35; v.x *= 0.65; v.z *= 0.65; if (Math.abs(v.y) < 0.6) v.y = 0;
    } else if (v.y > 0 && solidPoint(p.x, ny + 0.11, p.z)) v.y *= -0.3;
    else p.y = ny;
    const moving3 = v.lengthSq() > 0.3;
    if (moving3) { t.m.rotation.x += dt * t.spinX; t.m.rotation.z += dt * t.spinZ; }
    t.fuse -= dt;
    if (t.fuse <= 0) {
      scene.remove(t.m); throwables.splice(i, 1);
      if (t.kind === 'grenade') { explode(p, 5.5, 130, 0.4, t.ghost); if (state.over) return; }
      else popSmoke(p);
    }
  }

  // smoke clouds
  for (const c of clouds) {
    if (c.life <= 0) continue;
    c.life -= dt;
    c.r = Math.min(4.2, c.r + dt * 4);
    const fade = Math.min(1, c.life / 2);
    c.mat.opacity = (c.tox ? 0 : 0.62) * fade;
    for (const pf of c.puffs) {
      pf.s.position.set(c.x + pf.ox * c.r * 0.7, c.y + pf.oy * (0.6 + c.r / 8), c.z + pf.oz * c.r * 0.7);
      pf.s.scale.setScalar(c.r * 1.25 * pf.k);
      pf.ox += Math.sin(c.life + pf.k * 9) * dt * 0.03;
    }
    if (c.life <= 0) c.puffs.forEach(pf => pf.s.visible = false);
  }

  // explosions
  for (const b of booms) {
    if (b.t >= 1) continue;
    b.t = Math.min(1, b.t + dt / 0.75);
    b.m.scale.setScalar(0.3 + b.r * 0.72 * Math.pow(b.t, .35)); b.m.position.y += dt * .8;
    b.m.material.uniforms.k.value = b.t;
    if (b.t >= 1) b.m.visible = false;
  }
  boomLight.intensity = Math.max(0, boomLight.intensity - dt * 14);

  // pickups
  for (let i = pickups.length - 1; i >= 0; i--) {
    const k = pickups[i]; k.t += dt;
    k.m.rotation.y = k.t * 2; k.m.position.y = k.y0 + 0.5 + Math.sin(k.t * 3) * 0.1;
    if (Math.hypot(k.m.position.x - player.pos.x, k.m.position.z - player.pos.z) < 0.9 && state.dead <= 0 && Math.abs(k.y0 - player.y) < 1.3) {
      let took = false;
      if (k.kind === 'medkit' && state.med < MAX_MED) { state.med++; took = true; }
      if (k.kind === 'grenade' && state.gren < MAX_GREN) { state.gren++; took = true; }
      if (k.kind === 'smoke' && state.smoke < MAX_SMOKE) { state.smoke++; took = true; }
      if (took) { sfx('pick'); scene.remove(k.m); pickups.splice(i, 1); updateHUD(); }
    }
  }

  // sparks
  for (const s of sparks) {
    if (s.life <= 0) continue;
    s.life -= dt; s.v.y -= 12 * dt * s.g; s.m.position.addScaledVector(s.v, dt);
    if (s.g && s.v.y < 0 && solidPoint(s.m.position.x, s.m.position.y, s.m.position.z)) { s.v.y *= -.4; s.v.x *= .6; s.v.z *= .6; s.m.position.y += .05; }
    if (s.life <= 0) s.m.visible = false;
  }

  drawFx(dt);

  // hud fx
  state.hurt = Math.max(0, state.hurt - dt * 2.5);
  post.hurt = Math.max(state.hurt, player.hp < 30 ? 0.3 : 0); post.speed = state.runFx;
  setCss(ui.vig, 'opacity', Math.max(state.hurt, player.hp < 30 ? 0.35 : 0));
  if (hitT > 0) { hitT -= dt; if (hitT <= 0) ui.hit.style.opacity = 0; }
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) ui.banner.style.opacity = 0; }
}

