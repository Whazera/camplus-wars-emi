// ================= Game flow =================
function equip(i, force) {
  if (!state.arms.includes(i) || (i === state.cur && !force)) return;
  state.burst = 0;
  if (!force) sfx('swap'); if (i !== KNIFE) state.lastGun = i; state.cur = i; state.stabT = 0; state.reloading = 0; state.switchT = 0.3; state.spin = 0;
  gunModels.forEach((g, j) => { g.visible = j === i; });
  gunModels[i].add(muzzle); muzzle.position.set(0, 0.02, GUNS[i].muzzleZ); muzzle.visible = false;
  updateHUD();
}
// what you carry: your two picks in deathmatch, everything unlocked so far in the wave modes (co-op counts the team's kills)
function setArms() { state.arms = [...(NET.dm ? [load.a, load.b] : LADDER.slice(0, state.unlocked + 1)), KNIFE]; }
// V or L3: draw the knife, or go back to what you had
function toggleKnife() { if (state.stun > 0 || state.dead > 0) return; equip(state.cur !== KNIFE ? KNIFE : state.arms.includes(state.lastGun) ? state.lastGun : state.arms[0]); }
function swapArm(d) { const n = state.arms.length; if (n > 1) equip(state.arms[(state.arms.indexOf(state.cur) + d + n) % n]); }
function checkUnlock() {
  if (NET.dm) return;
  let n = state.unlocked;
  while (n + 1 < LADDER.length && state.kills >= GUNS[LADDER[n + 1]].unlock) n++;
  if (n > state.unlocked) {
    const g = LADDER[n]; state.unlocked = n; setArms(); state.ammo[g] = GUNS[g].mag; equip(g);
    showBanner(GUNS[g].name, pad.mode === 'pad' ? 'New weapon equipped' : `New weapon, press ${KEYLBL[n]}`); sfx('unlock');
  }
}
function resetGame() {
  for (const e of enemies) if (!e.isPlayer) scene.remove(e.g); enemies.length = 0;
  for (const p of pickups) scene.remove(p.m); pickups.length = 0;
  for (const t of throwables) scene.remove(t.m); throwables.length = 0;
  for (const p of projectiles) { p.alive = false; p.m.visible = false; }
  for (const r of rockets) { r.alive = false; r.m.visible = false; }
  for (const c of clouds) { c.life = 0; c.puffs.forEach(p => p.s.visible = false); }
  clearExotics(); clearAbilities();
  Object.assign(player, { pos: { x: cc(SPAWN.x), z: cc(SPAWN.z) }, y: MAPS[curMap].y || 0, vy: 0, yaw: MAPS[curMap].yaw, pitch: 0.04, hp: 100 });
  Object.assign(state, { over: false, wave: 0, score: 0, kills: 0, toSpawn: 0, spawnT: 0, nextWaveT: 0.5, unlocked: 0, burst: 0, ammo: GUNS.map(g => g.mag), reloading: 0, fireCd: 0, recoil: 0, hurt: 0, switchT: 0, spin: 0, zoom: 0, gren: 2, smoke: 1, throwCd: 0, throwAnim: 0, shake: 0, kickP: 0, runFx: 0, crouch: 0, med: 2, healT: 0, onGround: true, crouchLock: false, camY: MAPS[curMap].y || 0, dead: 0, safe: 0, abCd: 0, charge: 0, dashT: 0, stun: 0, rotor: 0, drinkT: 0, throwP: 0, rushT: 0, scratchT: 0, vapeT: 0, puffT: 0, callT: 0, airT: 0, phoneT: 0, punch: 0, noteT: 0 });
  setArms(); equip(state.arms[0], true);
}
function startWave() {
  state.wave++;
  state.toSpawn = Math.round((3 + state.wave * 2) * (1 + (headCount() - 1) * 0.6));
  state.spawnT = 0.6;
  if (state.wave > 1) state.gren = Math.min(MAX_GREN, state.gren + 1);
  showBanner('Wave ' + state.wave, state.wave > 1 ? '+1 grenade' : '');
  updateHUD();
}
function gameOver() {
  sfx('down'); state.over = true; state.running = false;
  if (state.score > best) { best = state.score; try { localStorage.setItem('duskyard-best', String(best)); } catch (e) {} }
  document.exitPointerLock && document.exitPointerLock();
  ui.card.innerHTML = `<h1>Game <span>over</span></h1>
    <p class="result">You reached wave ${state.wave} with ${state.score} points and ${state.kills} kills.</p>
    <p>Best weapon: ${GUNS[LADDER[state.unlocked]].name}. Best score: ${best}.</p>
    ${pad.connected ? '<p class="padline">Press ✕ or Options to play again</p>' : ''}
    <div class="row"><button class="go" data-act="solo">Play again</button><button class="alt" data-act="menu">Main menu</button></div><div class="chars" id="chars"></div>`; drawChars();
  ui.overlay.classList.remove('hidden');
}
const MENU_HTML = ui.card.innerHTML; queueMicrotask(syncLook);
function pauseCard() {
  const where = NET.dm ? `Deathmatch, round ${NET.round}. ${NET.room ? 'Players can still hit you while this menu is open; bots leave you alone.' : 'Bots leave you alone while this menu is open.'}` : NET.coop ? `Co-op, wave ${state.wave}. The game goes on, and the drones leave you alone while this menu is open.` : `Wave ${state.wave}, ${state.score} points, ${state.kills} kills.`;
  ui.card.innerHTML = `<h1>${NET.on && NET.room ? 'Online' : 'Paused'}</h1><p>${where}</p>${pad.connected ? '<p class="padline">Press Options or ✕ to resume</p>' : ''}<div class="row"><button class="go" data-act="resume">${NET.on ? 'Play' : 'Resume'}</button>${NET.dm ? '<button class="alt" data-act="weapons">Weapons</button>' : ''}<button class="alt" data-act="menu">${NET.on ? 'Leave game' : 'Main menu'}</button></div>${NET.dm ? '<div class="bots"></div>' : ''}${LOOK_HTML}<p>Switch character (your special starts again from zero):</p><div class="chars" id="chars"></div>${NET.on ? '<div class="maps" id="maps"></div><p id="mapnote"></p>' : ''}${NET.dm && pad.connected ? dmPadHtml() : ''}`; drawChars(); drawMaps(); syncLook(); drawBots();
}
function mainMenu() {
  if (NET.on) leaveGame(); else resetGame();
  state.running = false; ui.card.innerHTML = MENU_HTML; syncLook(); drawChars(); drawMaps(); onPadChange(); drawLobby(true); ui.overlay.classList.remove('hidden');
}
function requestLock() {
  initAudio(); if (actx && actx.state === 'suspended') actx.resume();
  if (!NET.on && (state.over || state.wave === 0)) resetGame();
  const r = canvas.requestPointerLock && canvas.requestPointerLock();
  if (r && r.catch) r.catch(() => {});
}
ui.overlay.addEventListener('click', e => {
  if (e.target.closest('button')) { initAudio(); sfx('ui'); }
  const pick = e.target.closest('[data-char]'); if (pick) { pickChar(+pick.dataset.char); return; }
  const mp = e.target.closest('[data-map]'); if (mp) { pickMap(+mp.dataset.map); return; }
  const b = e.target.closest('[data-act]');
  if (!b) { if (!state.over && (NET.on || state.wave > 0) && !e.target.closest('#lobby, .look, .bots')) { if (NET.dm && state.dead > 0) openLoadout(); else requestLock(); } return; }   // clicking the backdrop resumes a paused game
  const act = b.dataset.act;
  if (act === 'menu') return mainMenu();
  if (act === 'coop' || act === 'dm') { joinGame(act); if (!NET.on) return; if (act === 'dm') return openLoadout(); }
  if (act === 'weapons' || (act === 'resume' && NET.dm && state.dead > 0)) return openLoadout();
  if (act === 'solo' && NET.on) leaveGame();
  requestLock();
});
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === canvas) { if (document.activeElement && document.activeElement.id === 'lookin') document.activeElement.blur(); state.running = true; ui.overlay.classList.add('hidden'); last = performance.now(); }
  else { mouseDown = aimDown = false; if (!state.over && state.running) { state.running = false; pauseCard(); ui.overlay.classList.remove('hidden'); } }
});
// how fast the view turns with a mouse or touchpad: 1 is the original speed, the slider runs from about a third to eight times
const look = { k: 1, ms: 16.7 }, LOOK_LO = -1.5, LOOK_HI = 3;
try { const v = parseFloat(localStorage.getItem('duskyard-look')); if (v > 0) look.k = Math.max(2 ** LOOK_LO, Math.min(2 ** LOOK_HI, v)); } catch (e) {}
const lookTxt = () => look.k.toFixed(look.k < 1 ? 2 : 1) + '×';
function syncLook() { const i = $('lookin'); if (!i) return; i.value = Math.log2(look.k); i.setAttribute('aria-valuetext', lookTxt()); i.style.setProperty('--p', (Math.log2(look.k) - LOOK_LO) / (LOOK_HI - LOOK_LO) * 100 + '%'); $('lookout').textContent = lookTxt(); }
function setLook(v) { look.k = Math.max(2 ** LOOK_LO, Math.min(2 ** LOOK_HI, v)); if (Math.abs(look.k - 1) < .03) look.k = 1; try { localStorage.setItem('duskyard-look', look.k.toFixed(3)); } catch (e) {} syncLook(); }
const LOOK_HTML = '<label class="look"><span>Look speed</span><input id="lookin" type="range" min="-1.5" max="3" step="0.05" value="0"><output id="lookout">1.0×</output><small>Mouse or touchpad. While playing, the comma key slows it and the full stop key speeds it up</small></label>';
ui.overlay.addEventListener('input', e => { if (e.target.id === 'lookin') setLook(2 ** +e.target.value); });
ui.overlay.addEventListener('change', e => { if (e.target.id === 'lookin') sfx('ui'); });
document.addEventListener('mousemove', e => {
  if (!state.running || document.pointerLockElement !== canvas) return;
  setMode('mouse');
  // browsers send one movement per frame, so a slow frame carries a longer swipe: the guard against stray jumps grows with it
  const sens = 0.0022 * look.k * (camera.fov / BASE_FOV), cap = 120 * Math.max(1, Math.min(5, look.ms / 16.7));
  const mx = Math.max(-cap, Math.min(cap, e.movementX || 0)), my = Math.max(-cap, Math.min(cap, e.movementY || 0));
  if (tac.open) { const w = tacCv.clientWidth || 400; moveTac(mx * look.k / w, my * look.k / w); return; }
  player.yaw -= mx * sens; player.pitch -= my * sens;
  player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch));
});
document.addEventListener('mousedown', e => {
  if (!state.running || document.pointerLockElement !== canvas) return;
  setMode('mouse');
  if (e.button === 0) { mouseDown = true; state.clickT = 0.25; }
  if (e.button === 2) aimDown = true;
});
document.addEventListener('mouseup', e => { if (e.button === 0) mouseDown = false; if (e.button === 2) aimDown = false; });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('wheel', e => {
  if (!state.running || state.wheelT > 0) return;
  swapArm(e.deltaY > 0 ? 1 : -1); state.wheelT = 0.12;
}, { passive: true });
document.addEventListener('keydown', e => {
  if (chatUI.open || (e.target && e.target.tagName === 'INPUT')) return;
  keys[e.code] = true;
  if (!state.running) return;
  if ((e.code === 'KeyT' || e.code === 'Enter') && NET.room) { e.preventDefault(); openChat(); return; }
  if (e.code === 'Comma' || e.code === 'Period') { setLook(look.k * (e.code === 'Comma' ? 1 / 1.15 : 1.15)); showBanner('Look speed ' + lookTxt()); bannerT = .7; return; }
  if (state.dead > 0 || state.stun > 0) return;
  setMode('mouse');
  if (!e.repeat && e.code === 'KeyM') setMuted(!muted);
  if (!e.repeat && e.code === 'KeyF') useBase();
  if (!e.repeat && e.code === 'KeyX') useSpecial();
  if (e.code === 'KeyR') startReload();
  if (e.code === 'KeyE') useMedkit();
  if (e.code === 'KeyG') throwGadget('grenade');
  if (e.code === 'KeyQ') throwGadget('smoke');
  const wi = KEYS.indexOf(e.code); if (wi >= 0 && wi < state.arms.length && (NET.dm || state.arms[wi] !== KNIFE)) equip(state.arms[wi]); if (!e.repeat && e.code === 'KeyV') toggleKnife();
  if (e.code === 'Space') e.preventDefault();
});
document.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouseDown = aimDown = false; });
if (matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches) $('touchNote').style.display = 'block';

function startReload() {
  const wp = GUNS[state.cur];
  if (state.healT > 0) return;
  if (state.reloading <= 0 && state.ammo[state.cur] < wp.mag && state.switchT <= 0) { state.reloading = wp.reload; sfx('reload', wp.reload); updateHUD(); }
}

