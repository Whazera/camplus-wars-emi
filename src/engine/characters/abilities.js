// ---- the abilities
const _ab = new THREE.Vector3();
function doDashFx(x, y, z, dx, dz) { for (let k = 0; k < 6; k++) { const o = (Math.random() - .5) * .7, h = .25 + Math.random() * .9; beam(x - dz * o, y + h, z + dx * o, x + dx * 7.5 - dz * o, y + h, z + dz * 7.5 + dx * o, .025, DASHCOL, .3 + Math.random() * .2); } ring({ x, y, z }, 1.7, 0x2ff0dc, .35); }
const DASHCOL = hot(0x2ff0dc, 2.6);
function doScrollFx(x, y, z, col) { for (let k = 0; k < 3; k++) setTimeout(() => { ring({ x, y: y + k * .5, z }, 9, [0xff2f6e, 0x2ff0dc, 0xffb01e][k], .6); }, k * 110); _ab.set(x, y + 1.2, z); burst(_ab, 'void', 6, 12); shock(_ab, 4); sfx('scroll', 0, _ab); }
function doSlamFx(x, y, z) { _ab.set(x, y + .3, z); burst(_ab, 'wall', 23, 12); ring({ x, y, z }, 7, 0xb08cff, .5); ring({ x, y, z }, 4.5, 0xffffff, .35); shock(_ab, 5.5); sfx('boom', 0, _ab); const d = Math.hypot(x - player.pos.x, z - player.pos.z); state.shake = Math.max(state.shake, Math.max(0, .8 - d / 25)); }
function useBase() {
  if (state.dead > 0 || state.stun > 0) return; const C = CHARS[hero.ch], P = player.pos;
  if (state.abCd > 0 || ogreOn() && hero.ch !== 1) { sfx('click'); return; }
  if (gunner()) { sfx('click'); return; }
  if (hero.ch === 7) { if (!harass()) return; }
  else if (hero.ch === SCHINO) { state.moonT = 1; state.warpT = MOON_WAIT; state.burst = 0; flashFx(P.x, player.y, P.z, true); if (flashFrom(P.x, player.y, P.z, '')) hitFeedback(1); ev('b', 9, r2(P.x), r2(player.y), r2(P.z)); rumble(.3, .6, 200); }
  else if (hero.ch === 0) {
    let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); if (!mx && !mz && pad.move.m > .2) { mx = pad.move.x; mz = pad.move.y; } if (!mx && !mz) mz = -1;
    const l = Math.hypot(mx, mz), s = Math.sin(player.yaw), c = Math.cos(player.yaw); state.dashX = (mx * c + mz * s) / l; state.dashZ = (-mx * s + mz * c) / l; state.dashT = .2; state.dashHit = new Set(); state.runFx = 2.2;
    doDashFx(P.x, player.y, P.z, state.dashX, state.dashZ); ev('b', 0, r2(P.x), r2(player.y), r2(P.z), r2(state.dashX), r2(state.dashZ)); sfx('dash'); rumble(.5, .8, 160);
  } else if (hero.ch === 1) {
    const o = camera.position, got = enemies.filter(e => !e.dying && Math.hypot(e.pos.x - P.x, e.y - player.y, e.pos.z - P.z) < 9 && segLOS(o.x, o.y, o.z, e.pos.x, e.y + 1.1, e.pos.z)).sort((a, b) => Math.hypot(a.pos.x - P.x, a.pos.z - P.z) - Math.hypot(b.pos.x - P.x, b.pos.z - P.z)).slice(0, 3);
    if (!got.length) { sfx('click'); state.note = 'No one close enough to rob'; state.noteT = 1.2; return; }
    const at = []; withHit(AB + 3, () => got.forEach(e => { at.push(r2(e.pos.x), r2(e.y + 1.2), r2(e.pos.z)); throwSnack(e.pos.x, e.y + 1.2, e.pos.z, null); damageEnemy(e, 45, false); }));
    player.hp = Math.min(maxHp(), player.hp + 10 + got.length * 12); ev('b', 1, ...at); hitFeedback(1); sfx('steal'); setTimeout(() => sfx('munch'), 430);
  } else if (hero.ch === 2) {
    doScrollFx(P.x, player.y, P.z); state.phoneT = 1.1; let n = 0; for (const e of enemies) if (!e.dying && Math.hypot(e.pos.x - P.x, e.y - player.y, e.pos.z - P.z) < 9) { stunFoe(e, 3, .8); n++; } if (n) hitFeedback(1); ev('b', 2, r2(P.x), r2(player.y), r2(P.z));
  } else if (hero.ch === 3) {
    state.rotor = 1.7; state.crouchLock = false; player.y += .02; player.vy = 11.5; state.onGround = false; state.airT = .01; state.runFx = 1.7; doRotorFx(P.x, player.y, P.z); ev('b', 4, r2(P.x), r2(player.y), r2(P.z)); rumble(.7, 1, 500);
  } else if (hero.ch === 5) {
    state.rushT = RUSH_T; state.rushX = P.x; state.rushZ = P.z; state.rushHit = new Map(); state.runFx = 2; doRushFx(P.x, player.y, P.z); ev('b', 5, r2(P.x), r2(player.y), r2(P.z)); rumble(.6, 1, 300);
  } else if (hero.ch === 6) {
    state.vapeT = VAPE_T; state.vapeTk = .35; state.puffT = 1.2; sfx('vape'); ev('b', 7, r2(P.x), r2(player.y), r2(P.z)); rumble(.3, .3, 300);
  } else {
    doGas(P.x, player.y, P.z, false); ev('b', 3, r2(P.x), r2(player.y), r2(P.z)); rumble(.5, .2, 350);
  }
  state.abCd = C.base.wait; updateHUD();
}
function useSpecial() {
  if (state.dead > 0 || state.stun > 0) return; if (hero.ch === 6 && state.spT > 0) { if (tac.open) { endSpecial(); sfx('hangup'); updateHUD(); } return; }
  if (hero.ch === SCHINO && state.spT > 0) { toggleGun(); return; }
  if (state.spT > 0 || state.scratchT > 0 || state.charge < 100) { sfx('click'); return; }
  if (hero.ch === SCHINO) { if (!state.onGround) { sfx('click'); state.note = 'Land first'; state.noteT = 1; return; } state.charge = 0; state.spT = CHARS[SCHINO].special.time; hero.tur = gunSpot(player.pos.x, player.y, player.pos.z, player.yaw); hero.tur.py = player.y; state.reloading = 0; state.burst = 0; state.zoom = 0; state.moonT = 0; state.fireCd = .45; sfx('pizzaup'); showBanner('Pizza gun', `Fire away. ${padKeys()[1]} to leave it`); bannerT = 1.4; NET.sendT = 0; updateHUD(); return; }
  if (hero.ch === 6) { state.charge = 0; state.spT = CHARS[6].special.time; state.pol = 3; state.callT = 1; state.reloading = 0; state.clickT = 0; sfx('ringtone'); showBanner('Business call', 'Choose where the missiles land'); bannerT = 1; updateHUD(); return; }
  if (hero.ch === 7) { state.charge = 0; state.spT = CHARS[7].special.time; hero.songT = hero.songD = 0; showBanner('<span style=font-size:.55em>Esplosioni di allegria</span>', 'No one near you can shoot'); bannerT = 1; updateHUD(); return; }
  if (hero.ch === 5) { state.charge = 0; state.scratchT = 1.9; state.cardWin = Math.random() < WIN_P; state.cardSy = [['7', '3', '7'], ['7', '7', '4'], ['2', '7', '7'], ['9', '5', '7']][Math.random() * 4 | 0]; paintCard(0); sfx('scratch'); return; }
  const C = CHARS[hero.ch], P = player.pos; state.charge = 0; state.spT = C.special.time; state.airT = 0; state.reloading = 0; showBanner(C.special.name, ['Fire to launch', 'Jump to crush, fire to punch', 'Picci has your back', 'No reloading, harder hits', 'Fire to throw a plate'][hero.ch]); bannerT = 1.4; if (hero.ch === 0 || hero.ch === 4) sfx('unlock');
  if (hero.ch === 0) { state.pol = 5; state.fireCd = .4; } else if (hero.ch === 1) { player.hp = Math.min(maxHp(), player.hp + 40); column(P.x, player.y, P.z, 0xb08cff); burst(_ab.set(P.x, player.y + 1, P.z), 'void', 20, 8); sfx('ogre'); } else if (hero.ch === 3) { state.drinkT = 1.15; state.ammo = GUNS.map(g => g.mag); player.hp += 25; sfx('beer'); } else if (hero.ch === 4) { state.pol = 3; state.fireCd = .4; } else { hero.picT = .8; hero.picHp = PIC_HP; sfx('picci'); }
  updateHUD();
}
function endSpecial() { hero.tur = null; if (state.spT <= 0 && !state.pol) return; if (hero.ch === 1) column(player.pos.x, player.y, player.pos.z, 0xb08cff); state.spT = 0; state.pol = 0; state.callT = 0; closeTac(); if (hero.ch === 3) player.hp = Math.min(100, player.hp); if (hero.ch === 3 || hero.ch === 5) updateHUD(); if (picci.visible) { burst(picci.position, 'arc', 8, 5); picci.visible = false; } }
// fire button while a special is out; true when it replaces the gun
function specialWeapon() {
  const pull = mouseDown || pad.fire || state.clickT > 0; if (state.deaf > 0) { state.clickT = 0; return true; }
  if (hero.ch === 6 && state.spT > 0) return true;
  if (gunner()) { if (pull && state.fireCd <= 0 && !(state.warpT > 0)) fireSlice(); return true; }
  if (state.pol > 0) {
    if (hero.ch === 4) {
      if (pull && state.fireCd <= 0) { state.fireCd = .7; state.throwP = .3; state.pol--; state.clickT = 0; aimDir(0, _dir); const o = spawnPoint(_dir, .6).clone(); o.y -= .15; _ab.copy(_dir).multiplyScalar(13); _ab.y += 3; const id = ++mineId; dropPlate(id, o, _ab, ''); ev('w', id, ...[o.x, o.y, o.z, _ab.x, _ab.y, _ab.z].map(r2)); sfx('throw'); if (!state.pol) state.spT = Math.min(state.spT, .4); }
      return true;
    }
    if (pull && state.fireCd <= 0) {
      state.fireCd = .65; state.recoil = 1; state.pol--; state.clickT = 0; aimDir(0, _dir); const o = spawnPoint(_dir, .8).clone(); o.y -= .12; _ab.copy(_dir).multiplyScalar(27); _ab.y += 2.2; lobPolenta(o, _ab, false); ev('q', ...[o.x, o.y, o.z, _ab.x, _ab.y, _ab.z].map(r2)); state.kickP = Math.min(.35, state.kickP + .07); rumble(1, .5, 180); sfx('polenta');
      if (!state.pol) state.spT = Math.min(state.spT, .5);
    }
    return true;
  }
  if (ogreOn()) {
    if (pull && state.fireCd <= 0) {
      state.fireCd = .5; state.punch = .3; state.hand = state.hand ? 0 : 1; state.clickT = 0; sfx('punch'); aimDir(0, _dir); let any = 0;
      withHit(AB + 1, () => { for (const e of [...enemies]) { if (e.dying) continue; const x = e.pos.x - camera.position.x, y = e.y + 1 - camera.position.y, z = e.pos.z - camera.position.z, L = Math.hypot(x, y, z); if (L < 3.6 && (x * _dir.x + z * _dir.z) / Math.max(.1, Math.hypot(x, z)) > .35) { damageEnemy(e, 85, false); burst(chest(e), 'flesh', 5); any = 1; } } }); if (any) { sfx('smack'); hitFeedback(1); state.shake = Math.max(state.shake, .3); }
    }
    return true;
  }
  return state.pol === 0 && (hero.ch === 0 || hero.ch === 4) && state.spT > 0;
}
function landSlam() { const P = player.pos; doSlamFx(P.x, player.y, P.z); ev('l', r2(P.x), r2(player.y), r2(P.z)); rumble(1, 1, 300); areaHit({ x: P.x, y: player.y + .6, z: P.z }, 6.5, 100, 1, AB + 1); }
function stepAbilities(dt) {
  const P = player.pos, cam = camera.position; state.abCd = Math.max(0, state.abCd - dt); state.stun = Math.max(0, state.stun - dt); state.noteT = Math.max(0, state.noteT - dt);
  if (state.dead > 0) endSpecial(); else if (state.spT > 0) { state.spT -= dt; if (state.spT <= 0) { state.spT = .001; endSpecial(); } } else if (state.running && (state.wave > 0 || NET.dm)) state.charge = Math.min(100, state.charge + dt * 1.25);
  if (state.dashT > 0) withHit(AB + 4, () => { for (const e of enemies) if (!e.dying && !state.dashHit.has(e) && Math.abs(e.y - player.y) < 1.5 && Math.hypot(e.pos.x - P.x, e.pos.z - P.z) < 1.5) { state.dashHit.add(e); damageEnemy(e, 45, false); burst(chest(e), 'arc', 5); hitFeedback(1); } });
  // blobs and pools
  for (const b of blobs) { if (!b.alive) continue; b.t += dt; b.v.y -= 11 * dt; const p = b.m.position; p.addScaledVector(b.v, dt); b.m.rotation.x += dt * 7; b.m.scale.set(1 + Math.sin(b.t * 22) * .16, 1 - Math.sin(b.t * 22) * .16, 1); if (Math.random() < dt * 40) burst(p, 'polenta', 1, 1.5); let hit = p.y < -6 || b.t > 5 || solidPoint(p.x, p.y, p.z) || (b.ghost && NET.dm && nearMe(p, .8)); if (!hit) for (const e of enemies) if (!e.dying && chest(e).distanceTo(p) < 1.05) { hit = true; break; } if (hit) { p.addScaledVector(b.v, -dt); splat(b); } }
  for (const q of pools) { if (q.t <= 0) continue; q.t -= dt; const g = Math.min(1, (6 - q.t) * 5); q.m.scale.setScalar(q.r * (.4 + g * .6)); q.m.material.uniforms.k.value = Math.min(1, q.t * 1.5); if (q.t <= 0) q.m.visible = false; }
  for (const s of snacks) { if (s.t >= 1) continue; s.t += dt / s.d; const t = Math.max(0, s.t), tx = s.to ? s.to.pos.x : cam.x, ty = s.to ? s.to.y + 1.5 : cam.y - .3, tz = s.to ? s.to.pos.z : cam.z, k = t * t; s.m.position.set(s.a.x + (tx - s.a.x) * k, s.a.y + (ty - s.a.y) * k + Math.sin(t * Math.PI) * 1.1, s.a.z + (tz - s.a.z) * k); s.m.rotation.set(t * 9, t * 7, 0); s.m.scale.setScalar(s.to ? 1.3 : 1.3 - t * .7); if (s.t >= 1) s.m.visible = false; }
  let n = 0; for (const e of enemies) if (!e.dying && (e.zap = Math.max(0, (e.zap || 0) - dt)) > 0 && n < stunIcons.length) { const s = stunIcons[n++]; s.visible = true; s.position.set(e.pos.x + Math.sin(gameT * 3 + n) * .12, e.y + 2.35 * e.sc, e.pos.z); s.material.rotation = Math.sin(gameT * 4) * .15; } while (n < stunIcons.length) stunIcons[n++].visible = false;
  // your Picci
  if (hero.ch === 2 && state.spT > 0) {
    const f = player.yaw, tx = P.x - Math.sin(f) * 1.9 - Math.cos(f) * 1.15, tz = P.z - Math.cos(f) * 1.9 + Math.sin(f) * 1.15; let best = null, bd = 24; for (const e of enemies) { if (e.dying) continue; const c = chest(e), d = c.distanceTo(cam); if (d < bd && segLOS(cam.x, cam.y, cam.z, c.x, c.y, c.z)) { bd = d; best = e; } }
    const c = best && chest(best); movePicci(picci, tx, player.y + 1.25, tz, c || cam, dt); hero.picT -= dt; if (best && hero.picT <= 0) { hero.picT = .24; hero.picShots++; picciShot(picci, c); withHit(AB + 2, () => damageEnemy(best, 13, false)); sfx('picshot'); }
  }
  // first-person props
  stepMines(dt); stepClouds(dt); stepFog(dt); stepFede(dt); drawDirs(dt); stepFeed(dt); stepUav(dt); stepDavide(dt); stepSong(dt); stepSchino(dt);
  state.rotor = Math.max(0, state.rotor - dt); if (state.rotor > 0 && state.rotor < 1.4 && state.onGround) state.rotor = 0; const ro = state.rotor > 0 && state.dead <= 0; myRotor.visible = ro; if (ro) { myRotor.position.set(P.x - Math.sin(player.yaw) * .35, cam.y - .56, P.z - Math.cos(player.yaw) * .35); myRotor.rotation.y += dt * 34; myRotor.scale.setScalar(Math.min(1.15, (1.7 - state.rotor) * 9)); }
  state.drinkT = Math.max(0, state.drinkT - dt); bottleView.visible = state.drinkT > 0 && state.dead <= 0; if (bottleView.visible) { const t = 1.15 - state.drinkT, k = Math.min(1, t * 5, state.drinkT * 5), up = Math.min(1, Math.max(0, t - .18) * 4) * Math.min(1, state.drinkT * 5); bottleView.position.set(-.2 + up * .15, -.5 + k * .27 + up * .1, -.5 + up * .06); bottleView.rotation.set(up * 1.75 + Math.sin(t * 16) * .04 * up, 0, -.12 * (1 - up)); }
  state.throwP = Math.max(0, state.throwP - dt); const pv = hero.ch === 4 && state.pol > 0 && state.dead <= 0 && !(state.deaf > 0); plateView.visible = pv; if (pv) { const k = Math.sin(state.throwP / .3 * Math.PI); plateView.position.set(.22, -.27 - k * .2 + Math.abs(Math.cos(state.bob)) * .01, -.56 - k * .1); plateView.rotation.set(.35, 0, -.08); }
  const cn = hero.ch === 0 && state.pol > 0 && state.dead <= 0 && !(state.deaf > 0); cannonView.visible = cn; if (cn) { cannonView.position.set(.26 + Math.sin(state.bob) * .012, -.3 + Math.abs(Math.cos(state.bob)) * .01, -.52 + state.recoil * .13); cannonView.rotation.set(state.recoil * .16, 0, 0); }
  state.punch = Math.max(0, state.punch - dt); const og = ogreOn() && state.dead <= 0; fists.forEach((m, i) => { m.visible = og && !(state.deaf > 0); if (!og) return; const s = i ? 1 : -1, k = state.punch > 0 && state.hand === i ? Math.sin((1 - state.punch / .3) * Math.PI) : 0, up = state.onGround ? 0 : .13; m.position.set(s * (.36 - k * .2), -.33 + up + Math.sin(state.bob + i * 3.1) * .02 + k * .12, -.55 - k * .42); m.rotation.set(.1 + up, s * -.12, 0); });
  state.phoneT = Math.max(0, state.phoneT - dt); phone.visible = state.phoneT > 0 || state.callT > 0 && state.dead <= 0; if (phone.visible && state.callT > 0) { const t = 1 - state.callT; phone.children[1].material.map = callTex; const k = Math.min(1, t * 6), up = Math.max(0, t - .6) * 2.5; phone.position.set(-.2 - up * .16, -.42 + k * .33 + up * .06, -.46 + up * .2); phone.rotation.set(-.12, .28 + up * .9, .06 + Math.sin(t * 60) * .03 * (1 - up)); } else if (phone.visible) { phone.children[1].material.map = feedTex; const k = Math.min(1, (1.1 - state.phoneT) * 6, state.phoneT * 5); phone.position.set(-.2, -.42 + k * .33, -.46); phone.rotation.set(-.12, .28, .06); feedTex.offset.y = -(gameT * 1.9 % 1); }
  $('stunfx').classList.toggle('on', state.stun > 0);
  if (state.dead <= 0 && ogreOn() && state.onGround && state.airT > .22) landSlam(); state.airT = state.onGround ? 0 : state.airT + dt;
  drawAbil();
}
function clearAbilities() { for (const o of dirs) { o.t = 0; o.e.style.opacity = 0; } endSpecial(); for (const m of fogCores) m.visible = false; fogIn.visible = false; for (const q of mines) q.on = q.m.visible = false; for (const o of [myRotor, bottleView, plateView, cardView, vapeView, micView, ...earViews]) o.visible = false; for (const q of songNotes) q.m.visible = false; state.deaf = state.warpT = 0; hero.micK = hero.earK = 0; $('songfx').classList.remove('on'); state.dazT = state.moonT = hero.eyeK = 0; for (const m of eyeViews) m.visible = false; gunView.visible = beltView.visible = false; dropGuns(); closeTac(); for (const q of strikes) q.on = q.m.visible = false; for (const f of fumes) f.s.visible = false; state.vapeT = state.puffT = state.callT = 0; $('gasfx').classList.remove('on'); $('goldfx').classList.remove('on'); state.rushT = state.scratchT = 0; for (const b of blobs) b.alive = b.m.visible = false; for (const q of pools) { q.t = 0; q.m.visible = false; } for (const s of snacks) { s.t = 1; s.m.visible = false; } for (const s of stunIcons) s.visible = false; for (const o of [cannonView, phone, ...fists, picci]) o.visible = false; $('stunfx').classList.remove('on'); }
let abKey = '';
function drawAbil() {
  const C = CHARS[hero.ch], rdy = state.abCd <= 0, act = state.spT > 0, full = state.charge >= 100;
  let a = rdy ? 'Ready' : Math.ceil(state.abCd) + ' s', b = act ? (state.pol ? state.pol + ' left' : Math.ceil(state.spT) + ' s' + (hero.ch === 2 ? ', ' + Math.max(0, Math.ceil(hero.picHp)) + ' hp' : '')) : full ? 'Ready' : Math.floor(state.charge) + '%';
  $('abA').style.setProperty('--f', rdy ? 1 : 1 - state.abCd / C.base.wait); $('abB').style.setProperty('--f', act ? state.spT / C.special.time : state.charge / 100);
  if (state.scratchT > .6) b = 'Scratching';
  const k = [hero.ch, a, b, rdy, act, full].join(); if (k === abKey) return; abKey = k; $('abAn').textContent = C.base.name; $('abAs').textContent = a; $('abBn').textContent = C.special.name; $('abBs').textContent = b; $('abA').classList.toggle('ready', rdy); $('abB').classList.toggle('ready', full || act);
}

