// ================= Loop =================
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setPixelRatio(Math.max(.4, baseDpr() * renderScale)); renderer.setSize(w, h, false); post.size(canvas.width, canvas.height);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
equip(state.arms[0], true);

// the menu backdrop: a slow drift over the yard with the eclipse on the right
function attract(t) {
  if (curMap > 3) { const wide = Math.min(1, Math.max(0, camera.aspect - .6)), a = CALM ? 0 : 1, V = curMap === 4 ? [44, 8.6, 90, -.1, -.8] : [20, 9, 88, -.12, -1.2]; camera.position.set(V[0] + Math.sin(t * .09) * 2.5 * a, V[1] + Math.sin(t * .13) * .6 * a, V[2] + Math.cos(t * .08) * 1.5 * a); camera.rotation.set(V[3] + Math.sin(t * .11) * .02 * a, V[4] + .42 * wide + Math.sin(t * .07) * .06 * a, 0); return; }
  if (curMap === 3) { const wide = Math.min(1, Math.max(0, camera.aspect - .6)), a = CALM ? 0 : 1; camera.position.set(17 + Math.sin(t * .09) * 3 * a, 7.4 + Math.sin(t * .4) * .35 * a, 86 + Math.cos(t * .08) * 2 * a); camera.rotation.set(-.03 + Math.sin(t * .37) * .012 * a, -1.2 + .42 * wide + Math.sin(t * .07) * .05 * a, Math.sin(t * .33) * .012 * a); return; }
  if (curMap === 2) { const wide = Math.min(1, Math.max(0, camera.aspect - .6)), a = CALM ? 0 : 1; camera.position.set(30.5 + Math.sin(t * .09) * 2 * a, 5.4 + Math.sin(t * .13) * .6 * a, 83.5 + Math.cos(t * .08) * 1.2 * a); camera.rotation.set(.02 + Math.sin(t * .11) * .02 * a, -.98 + .42 * wide + Math.sin(t * .07) * .06 * a, 0); return; }
  if (curMap === 1) { const wide = Math.min(1, Math.max(0, camera.aspect - .6)), a = CALM ? 0 : 1; camera.position.set(39 + Math.sin(t * .09) * 3 * a, 9.6 + Math.sin(t * .13) * a, 88 + Math.cos(t * .08) * 2 * a); camera.rotation.set(-.03 + Math.sin(t * .11) * .02 * a, -.68 + .42 * wide + Math.sin(t * .07) * .06 * a, 0); return; }
  const wide = Math.min(1, Math.max(0, camera.aspect - .6)), a = CALM ? 0 : 1;
  camera.position.set(82 + Math.sin(t * .09) * 5 * a, 7.4 + Math.sin(t * .13) * .9 * a, 49.5 + Math.cos(t * .08) * 2.5 * a);
  camera.rotation.set(.03 + Math.sin(t * .11) * .02 * a, 2.007 + .5 * wide + Math.sin(t * .07) * .07 * a, 0);
}
// when frames run slow, give things up in this order; nothing here changes how the game plays
const STEPS = [
  () => { renderScale = .85; }, () => { renderScale = .7; }, () => { mirrorOn = false; }, () => { renderScale = .58; }, () => { raysOn = false; shadowsOn = false; sun.castShadow = false; }, () => { renderScale = .45; }];
const quality = { step: 0 };
// the three buttons in the menu and the pause card
function setGfx(v) {
  if (!Object.hasOwn(GFX_LEVELS, v)) return; gfx = v; try { localStorage.setItem('camplus-gfx', v); } catch (e) {}
  const L = GFX_LEVELS[v]; quality.step = 0; renderScale = 1; mirrorOn = L.mirror; raysOn = L.rays; shadowsOn = sun.castShadow = L.shadows; renderer.shadowMap.needsUpdate = L.shadows; resize(); drawGfx();
  const q = document.querySelector(`[data-gfx="${v}"]`); if (q) q.focus({ preventScroll: true });
}
function drawGfx() { document.querySelectorAll('.gfx').forEach(el => { el.innerHTML = '<strong>Graphics</strong>' + Object.entries(GFX_LEVELS).map(([k, L]) => `<button type="button" data-gfx="${k}" aria-pressed="${k === gfx}">${L.n}</button>`).join(''); }); }
function lowerQuality() { if (quality.step >= STEPS.length) return; STEPS[quality.step++](); resize(); }

let last = performance.now(), frames = 0, fpsT = 0, mmT = 0, prev = 0, clock = 0, slowN = 0;
function tick(dt) {
  clock += dt; U.uT.value = clock;
  if (!CALM) { const s = Math.sin(clock * .37) * Math.sin(clock * .91 + 2); U.uFlash.value = Math.max(0, s - .72) * 5 * (.5 + .5 * Math.sin(clock * 9)); }
  netTick(dt);
  if (state.running || NET.on) update(dt);
  else if (state.wave === 0) { attract(clock); gunModels[state.cur].visible = false; }
  for (const f of ANIM) f(clock);
  skyGroup.position.set(camera.position.x, 0, camera.position.z);
  updateSun(camera.position.x, camera.position.z);
}
function loop(now) {
  requestAnimationFrame(loop);
  look.ms = now - last; const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now;
  pollPad(dt);
  tick(dt);
  drawFrame(dt);
  frames++; fpsT += prev ? (now - prev) / 1000 : 0; prev = now;
  mmT -= dt; if (mmT <= 0) { drawMinimap(); mmT = NET.dm && uav.t < 1 ? .033 : .1; }
  if (fpsT >= 1.5) {
    const fps = frames / fpsT;
    ui.fps.textContent = Math.round(fps) + ' fps' + (quality.step ? `, graphics eased to ${Math.round(renderScale * 100)}%` : '');
    slowN = fps < 48 ? slowN + 1 : 0;
    if (slowN >= (fps < 30 ? 1 : 2) && document.visibilityState === 'visible') { lowerQuality(); slowN = 0; }
    frames = 0; fpsT = 0;
  }
}
// build every shader up front so the first explosion doesn't stutter
{
  const warm = new THREE.Group(); warm.visible = false;
  for (const t in EN_GEO) warm.add(new THREE.Mesh(EN_GEO[t].body, droneMat()));
  for (const k in PICK) warm.add(new THREE.Mesh(PICK[k].geo, PICK[k].mat));
  scene.add(warm);
}
storeMap(0); mmBase = saved[0].mini; takePortraits(); drawAbil(); drawMaps(); takeGunPics(); if (hero.map) { setMap(hero.map); player.pos.x = cc(SPAWN.x); player.pos.z = cc(SPAWN.z); }
setTimeout(() => { if (!state.running) takeMapPics(); }, 900);
setTimeout(() => renderer.compile(scene, camera), 300);
requestAnimationFrame(loop);
