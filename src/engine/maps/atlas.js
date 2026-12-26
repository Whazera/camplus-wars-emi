// ================= Switching maps =================
// Every map in src/maps is on the list by now (see map-kit.js). One is built the first time it is needed and then kept: its
// walls, routes, light and sky are swapped in one go. Only one is on stage at a time
sortShelf(MAPS);
const SPAWN = { ...MAPS[0].spawn };   // the cell where a match starts
const saved = []; let curMap = 0, stage = null;
const GRIDS = [LO, RMP, R0, R1, S1B, S1T, S2B, S2T, MLO, M1, M2, ZONE, GMAT, T0, T1, T2, CAP, NH];
function buildMap(D) {
  RAILS = []; RCELL = new Array(N); matCache = {}; blankMap();
  D.build(); buildGraph(); makeTop(); lightMap = U.tGI.value = D.light();
  const root = new THREE.Group(), sky = new THREE.Group(); buildMeshes(root); D.dress(root, sky); freeze(root); scene.environment = skyEnv(D);
  return { root, sky, grids: GRIDS.map(a => a.slice()), nav: [FS, FW, RS, RV], rails: [RAILS, RCELL], spawns: SPAWN_NODES.slice(), top: U.tTop.value, light: U.tGI.value, env: scene.environment, mini: drawBase(D.view) };
}
function setMap(id) {
  id = MAPS[id] ? id : 0; if (id === curMap && saved[id]) return ambience();
  const D = MAPS[id]; curMap = id; const S = saved[id] ||= buildMap(D);
  GRIDS.forEach((a, i) => a.set(S.grids[i])); [FS, FW, RS, RV] = S.nav; [RAILS, RCELL] = S.rails; SPAWN_NODES.length = 0; for (const n of S.spawns) SPAWN_NODES.push(n); Object.assign(SPAWN, D.spawn);
  if (stage) { scene.remove(stage.root); skyGroup.remove(stage.sky); } stage = S; scene.add(S.root); skyGroup.add(S.sky); skyDome.material = skyOf(D);
  U.tTop.value = S.top; U.tGI.value = S.light; scene.environment = S.env; mmBase = S.mini; U.uWet.value = D.wet ? 1 : 0;
  scene.fog.color.setHex(D.fog.color); scene.background.setHex(D.fog.color); scene.fog.near = D.fog.horizon ? 0 : 1; scene.fog.far = D.fog.far;
  hemi.color.setHex(D.hemi[0]); hemi.groundColor.setHex(D.hemi[1]); hemi.intensity = D.hemi[2]; sun.color.setHex(D.sun[0]); sun.intensity = D.sun[1]; SUN_DIR.set(...D.dir).normalize();
  // the graphics card always works out the same number of lamps, so the ones a map doesn't use wait underground, switched off
  ROOMS.forEach((l, i) => { const L = D.rooms[i] || { x: 60, y: -50, z: 60, d: 1, i: 0 }; l.position.set(L.x, L.y, L.z); l.color.setHex(L.c || D.roomColour); l.intensity = L.i; l.distance = L.d; });
  if (state.flowT !== undefined) state.flowT = 0;
  D.enter(); ambience(); warmUp(scene);
}

// The picture from the button, large and out of focus, until the map itself is there; -1 takes it away
let photoAt = -2;
function showPhoto(i) {
  if (i === photoAt) return; photoAt = i; const b = $('backdrop'), url = i < 0 ? '' : PICS[MAPS[i].folder]; b.classList.toggle('off', i < 0); if (url && b.getAttribute('src') !== url) b.src = url;
}
function drawMaps() {
  const el = $('maps'); if (!el) return; const lock = NET.on && !NET.lead, now = NET.on ? curMap : hero.map;
  el.replaceChildren(...MAPS.map((D, i) => { const b = document.createElement('button'), s = document.createElement('strong'), t = document.createElement('span'); b.type = 'button'; b.className = 'map'; b.dataset.map = i; b.disabled = lock; b.setAttribute('aria-pressed', i === now); s.textContent = D.name; t.textContent = D.about; if (PICS[D.folder]) b.style.backgroundImage = `linear-gradient(90deg, rgba(3,20,25,.82), rgba(3,20,25,.12) 85%), url(${PICS[D.folder]})`; b.append(s, t); return b; }));
  const n = $('mapnote'); if (n) n.textContent = !NET.on ? '' : lock ? 'The player who has been here longest picks the map.' : 'You pick the map. Changing it starts a new round for everyone.';
}
function pickMap(i) {
  if (NET.on && !NET.lead) return; hero.map = i; choose('camplus-map', MAPS[i].id);
  if (!NET.on) ambience();   // in the menu the map follows by itself, see menuStill
  else if (i !== curMap) { setMap(i); if (NET.coop) { NET.ep++; freshLife(); respawn(); state.nextWaveT = 3; showBanner(MAPS[i].name, 'New game'); } else newRound(NET.round + 1); NET.sendT = 0; }
  drawMaps(); const q = document.querySelector(`[data-map="${i}"]`); if (q) q.focus({ preventScroll: true });
}

