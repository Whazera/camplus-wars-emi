// ================= Loop =================
// Behind the menu stands the chosen map, drawn once and left alone, so the graphics card rests. It costs no download, and it is
// the same map you are about to play. Clicking through the maps builds nothing: only one you stay on for a moment is built, once
const still = { map: -1, at: -1, t: 0, n: 0 }, STILLS = [[82, 7.4, 52, .03, 2.007], [39, 9.6, 90, -.03, -.68], [30.5, 5.4, 84.7, .02, -.98], [17, 7.4, 88, -.03, -1.2], [44, 8.6, 91.5, -.1, -.8], [20, 9, 89.5, -.12, -1.2]];
function menuStill(dt) {
  const i = hero.map; if (i === still.map) { if (warming.list.length) warmSome(8); return; }
  if (i !== still.at) { still.at = i; still.t = .4; }
  if (!saved[i]) { showPhoto(i); if ((still.t -= dt) > 0) return; }
  setMap(i); if (warming.list.length > warming.unseen) { warmSome(24); return; }
  const [x, y, z, a, b] = STILLS[i], wide = Math.min(1, Math.max(0, camera.aspect - .6)); camera.position.set(x, y, z); camera.rotation.set(a, b + (i ? .42 : .5) * wide, 0); camera.fov = BASE_FOV; camera.updateProjectionMatrix(); gunModels[state.cur].visible = false;
  for (const s of sparks) { s.life = 0; s.m.visible = false; } drawFx(9); shocks.length = 0; boomLight.intensity = post.hurt = post.speed = 0;   // nothing left hanging from the match you just left
  animate(); drawFrame(dt); if (++still.n > 1) { still.n = 0; still.map = i; canvas.className = 'on'; showPhoto(-1); }   // twice: shadows are drawn every other frame
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const world = Math.max(.4, baseDpr() * renderScale), out = post.ok ? Math.max(world, dprFor(2, GFX_LEVELS[gfx].out)) : world;
  renderer.setPixelRatio(out); renderer.setSize(w, h, false); post.size(Math.round(w * world), Math.round(h * world));
  camera.aspect = w / h; camera.updateProjectionMatrix(); still.map = -1;
}
window.addEventListener('resize', resize);
resize();
equip(state.arms[0], true);

// when frames run slow, give things up in this order; nothing here changes how the game plays
const STEPS = [
  () => { renderScale = .85; }, () => { smoothOn = false; }, () => { renderScale = .7; }, () => { mirrorOn = false; }, () => { renderScale = .58; }, () => { raysOn = false; shadowsOn = false; sun.castShadow = false; }, () => { renderScale = .45; }];
// calm: seconds left before speed is judged at all. up: smooth seconds in a row. need: how many of those it takes to try the
// step above again, doubled each time that turns out to be too much, so the picture never see-saws
const quality = { step: 0, calm: 4, up: 0, need: 12, tried: 0, from: null, rest: 60 };
function applyQuality() {
  const L = GFX_LEVELS[gfx], sh = shadowsOn; renderScale = 1; smoothOn = true; mirrorOn = L.mirror; raysOn = L.rays; shadowsOn = sun.castShadow = L.shadows;
  for (let i = 0; i < quality.step; i++) STEPS[i](); if (shadowsOn && !sh) renderer.shadowMap.needsUpdate = true; resize(); quality.calm = 1.5; quality.up = 0;
}
// the three buttons in the menu and the pause card
function setGfx(v) {
  if (!Object.hasOwn(GFX_LEVELS, v)) return; gfx = v; try { localStorage.setItem('camplus-gfx', v); } catch (e) {}
  Object.assign(quality, { step: 0, need: 12, tried: 0, from: null, rest: 60 }); applyQuality(); drawGfx();
  const q = document.querySelector(`[data-gfx="${v}"]`); if (q) q.focus({ preventScroll: true });
}
function drawGfx() { document.querySelectorAll('.gfx').forEach(el => { el.innerHTML = '<strong>Graphics</strong>' + Object.entries(GFX_LEVELS).map(([k, L]) => `<button type="button" data-gfx="${k}" aria-pressed="${k === gfx}">${L.n}</button>`).join(''); }); }
// a step that would change nothing on this level (no mirror to switch off) is passed over
const idle = i => (i === 3 && !GFX_LEVELS[gfx].mirror) || (i === 5 && !GFX_LEVELS[gfx].rays && !GFX_LEVELS[gfx].shadows);
function lowerQuality(fps) {
  const f = quality.from;
  // a third of the pixels and still no faster: the picture isn't what holds it back (a battery saver, say), so give it back and leave it be for a while
  if (f && fps < f.fps * 1.08 && renderScale < f.scale * .65) { quality.step = f.step; quality.from = null; applyQuality(); quality.calm = quality.rest; quality.rest *= 5; return; }
  if (quality.step >= STEPS.length) return; if (!f || fps >= f.fps * 1.08) quality.from = { fps, step: quality.step, scale: renderScale };
  if (quality.tried > 0) quality.need = Math.min(180, quality.need * 2); quality.tried = 0;
  do quality.step++; while (quality.step < STEPS.length && idle(quality.step - 1)); applyQuality();
}
function raiseQuality() { do quality.step--; while (quality.step > 0 && idle(quality.step)); quality.tried = 15; quality.from = null; applyQuality(); }
// called about once a second with the frames per second just measured
function judgeSpeed(fps, sec) {
  if (quality.calm > 0) { quality.calm -= sec; slowN = 0; return; }
  quality.tried = Math.max(0, quality.tried - sec); slowN = fps < 48 ? slowN + 1 : 0; quality.up = fps > 56 ? quality.up + sec : 0;
  if (slowN >= (fps < 30 ? 1 : 2)) { lowerQuality(fps); slowN = 0; } else if (quality.step && quality.up >= quality.need) raiseQuality();
}

let last = performance.now(), frames = 0, fpsT = 0, mmT = 0, prev = 0, clock = 0, slowN = 0;
function tick(dt) {
  clock += dt; U.uT.value = clock;
  if (!CALM) { const s = Math.sin(clock * .37) * Math.sin(clock * .91 + 2); U.uFlash.value = Math.max(0, s - .72) * 5 * (.5 + .5 * Math.sin(clock * 9)); }
  netTick(dt);
  update(dt);
  animate();
}
function animate() {
  for (const f of ANIM) f(clock);
  skyGroup.position.set(camera.position.x, 0, camera.position.z);
  updateSun(camera.position.x, camera.position.z);
}
function loop(now) {
  requestAnimationFrame(loop);
  if (now - last > 1000) { frames = fpsT = 0; prev = 0; quality.calm = Math.max(quality.calm, 1); }   // a pause (another tab, a new map) says nothing about speed
  look.ms = now - last; const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now;
  pollPad(dt);
  if (!NET.on) { netTick(dt); menuStill(dt); quality.calm = Math.max(quality.calm, 1.5); prev = 0; frames = fpsT = 0; return; }
  still.map = -1;
  tick(dt);
  if (warming.list.length) { const wait = !state.running && warming.list.length > warming.unseen; warmSome(wait ? 24 : 5); if (wait) { prev = 0; frames = fpsT = 0; return; } }
  if (!canvas.className) canvas.className = 'on';
  drawFrame(dt); showPhoto(-1);
  frames++; fpsT += prev ? (now - prev) / 1000 : 0; prev = now;
  mmT -= dt; if (mmT <= 0) { drawMinimap(); mmT = NET.dm && uav.t < 1 ? .033 : .1; }
  if (fpsT >= 1.5) {
    const fps = frames / fpsT;
    ui.fps.textContent = Math.round(fps) + ' fps' + (quality.step ? `, graphics eased to ${Math.round(renderScale * 100)}%` : '');
    if (document.visibilityState === 'visible') judgeSpeed(fps, fpsT);
    frames = 0; fpsT = 0;
  }
}
// build every shader up front so the first explosion doesn't stutter
{
  const warm = new THREE.Group(); warm.visible = false;
  for (const t in EN_GEO) warm.add(new THREE.Mesh(EN_GEO[t].body, droneMat()));
  scene.add(warm);
}
// Shaders are prepared a few at a time, so nothing freezes: first the ones in view, which the first
// picture of a match waits for, then the hidden ones (explosions, gas, guns). Most of it happens behind the menu.
const warming = { list: [], unseen: 0, known: new Set() };
function warmUp(root) {
  const see = [], hide = []; const go = (o, vis) => { vis = vis && o.visible; for (const m of [].concat(o.material || [])) { const k = m.uuid + (o.isInstancedMesh ? 'i' : ''); if (!warming.known.has(k)) { warming.known.add(k); (vis ? see : hide).push(o); } } for (const c of o.children) go(c, vis); };
  go(root, true); warming.list = [...see, ...warming.list, ...hide]; warming.unseen = warming.list.length - see.length;
}
function warmSome(ms) {
  const t = performance.now();
  while (warming.list.length && performance.now() - t < ms) {
    const o = warming.list.shift(); scene.traverse = f => f(o); renderer.compile(scene, camera); delete scene.traverse;
    for (const m of [].concat(o.material)) for (const x of [m.map, m.bumpMap, m.lightMap]) if (x) renderer.initTexture(x);
  }
}
storeMap(0); mmBase = saved[0].mini; drawChars(); drawAbil(); drawMaps(); buildLoadout();
warmUp(scene);
// Waking a computer or phone can wipe the graphics card's memory, with everything painted into it. Starting over is quick, and the room code in the address leads back to the same lobby.
canvas.addEventListener('webglcontextrestored', () => location.reload());
requestAnimationFrame(loop);
