// ================= Gamepad (PS5 DualSense, standard mapping) =================
// Buttons: 0 ✕, 1 ○, 2 □, 3 △, 4 L1, 5 R1, 6 L2, 7 R2, 8 Create, 9 Options, 10 L3, 11 R3, 12-15 D-pad up/down/left/right
const pad = { connected: false, idx: -1, mode: 'mouse', move: { x: 0, y: 0, m: 0 }, look: { x: 0, y: 0, m: 0 }, fire: false, aim: false, jump: false, duck: false, prev: [] };
const DZ = 0.13;
function stick(x, y) {
  const m = Math.hypot(x, y);
  if (m < DZ) return { x: 0, y: 0, m: 0 };
  const n = Math.min(1, (m - DZ) / (1 - DZ));
  return { x: x / m * n, y: y / m * n, m: n };
}
function getPad() {
  const list = navigator.getGamepads ? navigator.getGamepads() : [];
  if (pad.idx >= 0 && list[pad.idx] && list[pad.idx].connected) return list[pad.idx];
  for (const g of list) if (g && g.connected) { pad.idx = g.index; if (!pad.connected) { pad.connected = true; onPadChange(); } return g; }
  return null;
}
const padKeys = () => pad.mode === 'pad' ? NET.dm ? ['R1', 'L1'] : ['L3', '▼'] : ['F', 'X'];
function keyLabels() { const [a, b] = padKeys(); $('abA').querySelector('kbd').textContent = a; $('abB').querySelector('kbd').textContent = b; }
const DM_PAD = [['Left stick', 'Move'], ['Right stick', 'Look'], ['R2', 'Shoot'], ['L2', 'Aim or scope'], ['R1', 'Basic ability'], ['L1', 'Special ability'], ['✕', 'Jump'], ['□', 'Reload'], ['△', 'Use medkit'], ['R3', 'Crouch (on or off)'], ['L3', 'Knife'], ['D-pad ← →', 'Switch weapon'], ['Options', 'Pause']];
const dmPadHtml = () => `<p class="padhead">Controller in deathmatch</p><div class="keys">${DM_PAD.map(([k, t]) => `<b>${k}</b><span>${t}</span>`).join('')}</div>`;
function setMode(m) {
  if (pad.mode === m) return;
  pad.mode = m;
  ui.gGren.querySelector('kbd').textContent = m === 'pad' ? 'L1' : 'G';
  ui.gSmoke.querySelector('kbd').textContent = m === 'pad' ? 'R1' : 'Q';
  ui.gMed.querySelector('kbd').textContent = m === 'pad' ? '△' : 'E';
  keyLabels();
}
function onPadChange() {
  const st = $('padStatus'), kb = $('keysKb'), kp = $('keysPad');
  if (st) st.textContent = pad.connected ? 'Controller connected. Press ✕ or Options to start. In solo and co-op:' : 'Have a PS5 controller? Connect it by USB or Bluetooth, then press any button on it.';
  if (kb && kp) { kb.classList.toggle('hide', pad.connected); kp.classList.toggle('hide', !pad.connected); } const kd = $('keysDm'); if (kd) kd.innerHTML = pad.connected ? dmPadHtml() : '';
  if (!pad.connected) setMode('mouse');
}
window.addEventListener('gamepadconnected', e => { pad.connected = true; pad.idx = e.gamepad.index; onPadChange(); });
window.addEventListener('gamepaddisconnected', e => {
  if (e.gamepad.index !== pad.idx) return;
  pad.connected = false; pad.idx = -1; pad.fire = pad.aim = pad.jump = false; pad.move.m = pad.look.m = 0;
  if (state.running && pad.mode === 'pad') pauseGame();
  onPadChange();
});
function rumble(strong, weak, ms) {
  if (pad.mode !== 'pad') return;
  const g = getPad(), a = g && g.vibrationActuator;
  if (!a || !a.playEffect) return;
  try { const p = a.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
function pauseGame() {
  if (!state.running) return;
  state.running = false; mouseDown = aimDown = false;
  pauseCard(); ui.overlay.classList.remove('hidden');
  if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
}
function startWithPad() {
  initAudio(); if (actx && actx.state === 'suspended') actx.resume();
  if (!NET.on && (state.over || state.wave === 0)) resetGame();
  setMode('pad');
  state.running = true; ui.overlay.classList.add('hidden'); last = performance.now();
}
function cycleWeapon(dir) {
  swapArm(dir);
}
function pollPad(padDt) {
  const g = getPad();
  if (!g) return;
  const B = g.buttons;
  const down = i => !!B[i] && (B[i].pressed || B[i].value > 0.35);
  const hit = i => down(i) && !pad.prev[i];
  pad.move = stick(g.axes[0] || 0, g.axes[1] || 0);
  pad.look = stick(g.axes[2] || 0, g.axes[3] || 0);
  let active = pad.move.m > 0 || pad.look.m > 0;
  for (let i = 0; i < B.length; i++) if (down(i)) { active = true; break; }
  if (active && (state.running || load.open || !ui.overlay.classList.contains('hidden'))) setMode('pad');

  if (!state.running) {
    pad.fire = pad.aim = pad.jump = false;
    if (load.open) padLoadout(hit);
    else if (NET.dm && state.dead > 0 && (hit(9) || hit(0))) openLoadout();
    else if (!ui.overlay.classList.contains('hidden') && (hit(9) || hit(0))) startWithPad();
  } else {
    if (hit(9)) pauseGame();
    pad.fire = !!B[7] && (B[7].value > 0.3 || B[7].pressed);
    if (pad.fire && !pad.prev[7]) state.clickT = 0.25;
    pad.aim = !!B[6] && (B[6].value > 0.3 || B[6].pressed);
    pad.jump = down(0);
    if (hit(2)) startReload();
    if (hit(3) || hit(12)) useMedkit();
    if (hit(15)) cycleWeapon(1);
    if (hit(14)) cycleWeapon(-1);
    if (NET.dm) { if (hit(5)) useBase(); if (hit(4)) useSpecial(); if (hit(10)) toggleKnife(); }   // no grenades in deathmatch, so the shoulder buttons hold the abilities
    else {
      if (hit(4)) throwGadget('grenade');
      if (hit(5)) throwGadget('smoke');
      if (hit(10)) useBase();
      if (hit(13)) useSpecial();
    }
    if (hit(11)) { pad.duck = !pad.duck; rumble(.1, .2, 50); }
  }
  for (let i = 0; i < B.length; i++) pad.prev[i] = down(i);
}
// slows the right stick while the crosshair is on a drone (light aim assist)
function crosshairOnEnemy() {
  _dir.set(0, 0, -1).applyQuaternion(camera.quaternion);
  const o = camera.position, tWall = rayWorld(o, _dir, 60);
  for (const e of enemies) {
    if (e.dying) continue;
    _mn.set(e.pos.x - 0.6, e.y, e.pos.z - 0.6); _mx.set(e.pos.x + 0.6, e.y + 2.1 * e.sc, e.pos.z + 0.6);
    const t = rayAABB(o, _dir, _mn, _mx);
    if (t !== null && t < tWall) return true;
  }
  return false;
}

