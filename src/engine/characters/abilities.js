// ================= Abilities =================
// What everybody's two abilities have in common: the keys, the waits, the charge and the text on screen. What each one does is
// written in the character's folder.
function useBase() {
  if (state.dead > 0 || state.stun > 0) return; const A = hero.me.base;
  if (state.abCd > 0 || mySpecial().rooted(state)) { sfx('click'); return; }
  if (A.use() === false) return;
  state.abCd = A.wait; updateHUD();
}
function useSpecial() {
  if (state.dead > 0 || state.stun > 0) return; const S = hero.me.special;
  if (state.spT > 0 && S.again) { S.again(); return; }
  if (state.spT > 0 || S.busy() || state.charge < 100) { sfx('click'); return; }
  if (!S.ready()) return;
  state.charge = 0; if (S.prelude) S.prelude(); else startSpecial();
}
const textOf = q => typeof q === 'function' ? q() : q;
function startSpecial() {
  const S = hero.me.special, name = S.banner || S.name; state.spT = S.time; state.shotsLeft = S.shots; if (S.pet) state.petHp = S.pet.hp;
  if (S.shoot || S.handsFull) state.reloading = 0;
  showBanner(name.length > 20 ? `<span style=font-size:.55em>${name}</span>` : name, textOf(S.tip)); bannerT = S.bannerTime; S.start(); updateHUD();
}
function endSpecial() {
  const S = hero.me.special; if (state.spT <= 0 && !state.shotsLeft) return;
  state.spT = state.shotsLeft = 0; if (S.maxHp > 100) player.hp = Math.min(100, player.hp); S.end(); if (S.maxHp > 100 || S.freeAmmo) updateHUD();
}
// the fire button while a special is on; true when there is something else instead of the gun
function specialWeapon() {
  const pull = mouseDown || pad.fire || state.clickT > 0, S = mySpecial(); if (state.deaf > 0) { state.clickT = 0; return true; }
  if (!S.shoot || !S.armed(state)) return S.handsFull;
  if (pull && state.fireCd <= 0 && !(state.warpT > 0) && (!S.shots || state.shotsLeft > 0)) {
    state.fireCd = S.every + (S.auto ? Math.max(-.05, Math.min(0, state.fireCd)) : 0); state.clickT = 0; if (S.shots) state.shotsLeft--;
    S.shoot(); if (S.shots && !state.shotsLeft) state.spT = Math.min(state.spT, S.tail);
  }
  return true;
}
// a kill fills you up again
function killBonus() {
  const S = mySpecial(); if (!S.killHeals || state.dead > 0) return; const low = player.hp < S.maxHp; player.hp = S.maxHp;
  if (low) { sfx('heal'); state.note = 'Kill: health back to ' + S.maxHp; state.noteT = 1; } updateHUD();
}
// hurts everybody within r metres of p that p can see, half as much at the edge. stun: seconds they can't move
function areaHit(p, r, dmg, stun, cause) {
  let any = false;
  withHit(cause, () => { for (const e of [...enemies]) { if (e.dying) continue; const d = Math.hypot(e.pos.x - p.x, (e.y + 1 - p.y) * .8, e.pos.z - p.z); if (d > r || !segLOS(p.x, p.y + .3, p.z, e.pos.x, e.y + 1, e.pos.z)) continue; if (stun) stunFoe(e, stun, stun * .4); damageEnemy(e, dmg * (1 - d / r * .5), false); any = true; } });
  petsNear(p, r, dmg * .6);
  if (any) hitFeedback(1);
}
// which way the keys or the stick push you, straight ahead if they don't
function pushedWay() {
  let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); if (!mx && !mz && pad.move.m > .2) { mx = pad.move.x; mz = pad.move.y; } if (!mx && !mz) mz = -1;
  const l = Math.hypot(mx, mz), s = Math.sin(player.yaw), c = Math.cos(player.yaw); return { x: (mx * c + mz * s) / l, z: (-mx * s + mz * c) / l };
}

function stepAbilities(dt) {
  const C = hero.me; for (const k of ['abCd', 'stun', 'noteT', ...C.timers]) state[k] = Math.max(0, state[k] - dt);
  if (state.dead > 0) endSpecial(); else if (state.spT > 0) { state.spT -= dt; if (state.spT <= 0) { state.spT = .001; endSpecial(); } } else if (state.running && (state.wave > 0 || NET.dm)) state.charge = Math.min(100, state.charge + dt * 1.25);
  drawDirs(dt); stepFeed(dt); stepUav(dt);
  for (const c of CHARS) c.step(dt);
  stepStatus(dt);
  const hide = () => { for (const m of hands) m.visible = false; };
  hide(); C.view(dt); if (state.dead > 0) hide();
  if (state.dead <= 0 && state.onGround && state.airT > .22) mySpecial().landed(); state.airT = state.onGround ? 0 : state.airT + dt;
  drawAbil();
}
function clearAbilities() {
  for (const o of dirs) { o.t = 0; o.e.style.opacity = 0; }
  endSpecial(); for (const c of CHARS) c.clear(); clearStatus(); for (const m of hands) m.visible = false;
  resetOwn(); state.dashT = state.warpT = 0;
}
let abKey = '';
function drawAbil() {
  const { base, special: S } = hero.me, rdy = state.abCd <= 0, act = state.spT > 0, full = state.charge >= 100;
  const a = rdy ? 'Ready' : Math.ceil(state.abCd) + ' s', b = S.status() || (act ? state.shotsLeft ? state.shotsLeft + ' left' : Math.ceil(state.spT) + ' s' + (S.pet ? ', ' + Math.max(0, Math.ceil(state.petHp)) + ' hp' : '') : full ? 'Ready' : Math.floor(state.charge) + '%');
  $('abA').style.setProperty('--f', rdy ? 1 : 1 - state.abCd / base.wait); $('abB').style.setProperty('--f', act ? state.spT / S.time : state.charge / 100);
  const k = [hero.ch, a, b, rdy, act, full].join(); if (k === abKey) return; abKey = k; $('abAn').textContent = base.name; $('abAs').textContent = a; $('abBn').textContent = S.name; $('abBs').textContent = b; $('abA').classList.toggle('ready', rdy); $('abB').classList.toggle('ready', full || act);
}
