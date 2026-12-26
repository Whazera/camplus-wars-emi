// ================= Switching maps =================
const MAPS = [
  { name: 'Dusk Yard', about: 'Large, neon and rain', spawn: { x: 30, z: 23 }, yaw: 2.45, view: { x0: 0, z0: 0, size: 60 }, near: 24, fog: [HAZE, 16, 85], hemi: [0x57bccb, 0x64283a, .78], sun: [0xff8a50, 1.75], dir: [-.75, .46, .35], pl: PLIGHTS, plc: x => x > 60 ? 0xff7a90 : 0x8ff0e0, plk: 1.5, wet: 1 },
  { name: 'Fallout Lane', about: 'Small test town, quick fights', spawn: { x: 30, z: 36 }, yaw: 0, view: { x0: 14, z0: 14, size: 32 }, near: 17, fog: [0xd9a878, 30, 150], hemi: [0xb4dcea, 0xb07c54, .72], sun: [0xffcb90, 1.3], dir: [-.62, .6, .5], pl: TOWN.pl, plc: () => 0xffd6a0, plk: 1, wet: 0 },
  { name: 'Gate 13', about: 'Airport, indoors and out', spawn: { x: 16, z: 39 }, yaw: -.85, view: { x0: 13, z0: 13, size: 34 }, near: 18, fog: [0xc3d3d9, 45, 230], hemi: [0xcfe4f2, 0xa39c90, .6], sun: [0xffe0b4, 1.08], dir: [.52, .5, .69], pl: AIR.pl, plc: () => 0xfff0d8, plk: 1, wet: 0 },
  { name: 'High Tide', about: 'Yacht, three decks, sea all round', spawn: { x: 44, z: 28 }, y: 3, sea: true, yaw: 1.45, view: { x0: 13, z0: 11, size: 38 }, near: 16, fog: [0xb8dbe6, 90, 460], hemi: [0xc4e6f6, 0x8f8a78, .72], sun: [0xfff0d4, 1.0], dir: [.44, .74, .51], pl: YT.pl, plc: () => 0xffdcae, plk: 1, wet: 0 },
  { name: 'Villa Allegria', about: 'Villa at sunset, pool and court', spawn: { x: 17, z: 21 }, yaw: -1.6, view: { x0: 13, z0: 13, size: 34 }, near: 17, fog: [0xd9a79c, 70, 330], hemi: [0xd8cbe2, 0xa8866f, .72], sun: [0xffbf92, .86], bloom: .13, dir: [-.58, .42, .7], pl: VL.pl, plc: () => 0xffc98c, plk: 1, wet: 0 },
  { name: 'Whiteout', about: 'Mountain station, mind the drop', spawn: { x: 17, z: 21 }, yaw: -1.6, view: { x0: 13, z0: 13, size: 34 }, near: 17, sea: true, cliff: true, fog: [0xc3d2de, 40, 260], hemi: [0xd4e5f4, 0x8fa2b4, .7], sun: [0xfff0dc, .95], dir: [.5, .55, -.67], pl: SW.pl, plc: x => 0xffd9a0, plk: 1, wet: 0 }];
const saved = []; let curMap = 0;
const GRIDS = [LO, RMP, R0, R1, S1B, S1T, S2B, S2T, MLO, M1, M2, ZONE, GMAT, T0, T1, T2, CAP, NH];
function storeMap(id) { saved[id] = { grids: GRIDS.map(a => a.slice()), nav: [FS, FW, RS, RV], rails: [RAILS, RCELL], spawns: SPAWN_NODES.slice(), top: U.tTop.value, light: U.tGI.value, env: scene.environment, mini: drawBase(MAPS[id].view) }; }
function setMap(id) {   // walls, routes, light and sky are kept per map and swapped in one go
  id = MAPS[id] ? id : 0; if (id === curMap && saved[id]) return;
  if (!saved[id]) {   // built the first time they are needed
    curMap = id; RAILS = []; RCELL = new Array(N); [0, buildTownMap, buildAirportMap, buildYachtMap, buildVillaMap, buildSnowMap][id](); buildGraph(); makeTop(); lightMap = U.tGI.value = [0, townLight, airportLight, yachtLight, villaLight, snowLight][id](); buildMeshes(ROOTS[id]); [0, dressTown, dressAirport, dressYacht, dressVilla, dressSnow][id](ROOTS[id]); freeze(ROOTS[id]); scene.environment = skyEnv(id); storeMap(id);
  }
  const S = saved[id], D = MAPS[id]; curMap = id;
  GRIDS.forEach((a, i) => a.set(S.grids[i])); [FS, FW, RS, RV] = S.nav; [RAILS, RCELL] = S.rails; SPAWN_NODES.length = 0; for (const n of S.spawns) SPAWN_NODES.push(n); Object.assign(SPAWN, D.spawn);
  U.tTop.value = S.top; U.tGI.value = S.light; scene.environment = S.env; mmBase = S.mini; ROOTS.forEach((r, i) => { r.visible = i === id; if (i === id) scene.add(r); else scene.remove(r); }); NIGHT.forEach(o => { o.visible = id === 0; }); DAY.forEach(o => { o.visible = id === 1; });
  skyMat.uniforms.uDay.value = id; U.uWet.value = D.wet; scene.fog.color.setHex(D.fog[0]); scene.fog.near = D.fog[1]; scene.fog.far = D.fog[2]; scene.background.setHex(D.fog[0]);
  hemi.color.setHex(D.hemi[0]); hemi.groundColor.setHex(D.hemi[1]); hemi.intensity = D.hemi[2]; sun.color.setHex(D.sun[0]); sun.intensity = D.sun[1]; SUN_DIR.set(...D.dir).normalize(); boomSky = 0;
  D.pl.forEach((L, i) => { const l = ROOMS[i]; l.position.set(L.x, L.y, L.z); l.color.setHex(D.plc(L.x)); l.intensity = L.i * D.plk; l.distance = L.d; });
  if (state.flowT !== undefined) state.flowT = 0;
  ambience();
}
// the bomb goes off, far away, when somebody wins a round here
let boomSky = 0;
function farBomb() { if (curMap !== 1) return; boomSky = 1; state.shake = 1; if (actx) { noise(600, 35, .9, 1.4, 'lowpass', .1, 1, .05); tone('sine', 58, 24, 1.9, .9, .1, .05); } }
ANIM.push(() => { if (curMap !== 1 || (boomSky <= 0 && !U.uBoom.value)) return; boomSky = Math.max(0, boomSky - .012); U.uBoom.value = (CALM ? .3 : 1) * boomSky * boomSky; hemi.intensity = MAPS[1].hemi[2] * (1 + U.uBoom.value * 1.8); });

const mapPics = [];
function takeMapPics(id = 0) {
  if (id >= MAPS.length) return; if (state.running || NET.on) { setTimeout(() => takeMapPics(id), 1500); return; }
  const keep = curMap, w = 360, h = 150, S = 2, rt = new THREE.WebGLRenderTarget(w * S, h * S), cam = new THREE.PerspectiveCamera(58, w / h, .1, 200), buf = new Uint8Array(w * h * S * S * 4), y0 = skyGroup.position.clone(); cam.rotation.order = 'YXZ'; const on = U.uRefOn.value; U.uRefOn.value = 0;
  {
    setMap(id); if (id === 5) { cam.position.set(20, 10, 86); cam.rotation.set(-.2, -.98, 0); } else if (id === 4) { cam.position.set(43, 9, 90); cam.rotation.set(-.24, -.72, 0); } else if (id === 3) { cam.position.set(20, 9, 84); cam.rotation.set(-.12, -.92, 0); } else if (id === 2) { cam.position.set(32, 6, 84); cam.rotation.set(-.06, -.72, 0); } else if (id) { cam.position.set(38, 11, 88); cam.rotation.set(-.2, -.7, 0); } else { cam.position.set(82, 9, 46); cam.rotation.set(-.08, 2.05, 0); }
    skyGroup.position.set(cam.position.x, 0, cam.position.z); updateSun(60, 60); renderer.shadowMap.needsUpdate = true; const g = gunModels.map(m => m.visible); gunModels.forEach(m => { m.visible = false; }); renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, w * S, h * S, buf); gunModels.forEach((m, i) => { m.visible = g[i]; });
    const big = document.createElement('canvas'), cv = document.createElement('canvas'); big.width = w * S; big.height = h * S; cv.width = w; cv.height = h; for (let i = 3; i < buf.length; i += 4) buf[i] = 255; big.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf), w * S, h * S), 0, 0); const x = cv.getContext('2d'); x.translate(0, h); x.scale(1, -1); x.drawImage(big, 0, 0, w, h); mapPics[id] = cv.toDataURL('image/jpeg', .85);
  }
  renderer.setRenderTarget(null); rt.dispose(); U.uRefOn.value = on; skyGroup.position.copy(y0); setMap(keep); drawMaps(); setTimeout(() => takeMapPics(id + 1), 350);
}
function drawMaps() {
  const el = $('maps'); if (!el) return; const lock = NET.on && !NET.lead, now = NET.on ? curMap : hero.map;
  el.replaceChildren(...MAPS.map((D, i) => { const b = document.createElement('button'), s = document.createElement('strong'), t = document.createElement('span'); b.type = 'button'; b.className = 'map'; b.dataset.map = i; b.disabled = lock; b.setAttribute('aria-pressed', i === now); s.textContent = D.name; t.textContent = D.about; if (mapPics[i]) b.style.backgroundImage = `linear-gradient(90deg, rgba(3,20,25,.82), rgba(3,20,25,.12) 85%), url(${mapPics[i]})`; b.append(s, t); return b; }));
  const n = $('mapnote'); if (n) n.textContent = !NET.on ? '' : lock ? 'The player who has been here longest picks the map.' : 'You pick the map. Changing it starts a new round for everyone.';
}
function pickMap(i) {
  if (NET.on && !NET.lead) return; hero.map = i; try { localStorage.setItem('duskyard-map', String(i)); } catch (e) {}
  if (i !== curMap) { setMap(i); if (NET.coop) { NET.ep++; freshLife(); respawn(); state.nextWaveT = 3; showBanner(MAPS[i].name, 'New game'); } else if (NET.dm) newRound(NET.round + 1); else { player.pos.x = cc(SPAWN.x); player.pos.z = cc(SPAWN.z); } NET.sendT = 0; }
  drawMaps(); const q = document.querySelector(`[data-map="${i}"]`); if (q) q.focus({ preventScroll: true });
}

