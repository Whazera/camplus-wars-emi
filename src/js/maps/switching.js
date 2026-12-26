// ================= Switching maps =================
// bloom: how strong the glow is. glow: how bright something must be to start glowing and to glow fully. By day only lamps and
// the sun do, or sunlit white walls would lay a haze over everything
const DAYGLOW = [1.15, 2.2];
const MAPS = [
  { name: 'Dusk Yard', about: 'Large, neon and rain', spawn: { x: 30, z: 23 }, yaw: 2.45, view: { x0: 0, z0: 0, size: 60 }, near: 24, fog: [HAZE, 16, 85], bloom: .27, glow: [.9, 1.8], hemi: [0x57bccb, 0x64283a, .78], sun: [0xff8a50, 1.75], dir: [-.75, .46, .35], pl: PLIGHTS, plc: x => x > 60 ? 0xff7a90 : 0x8ff0e0, plk: 1.5, wet: 1 },
  { name: 'Fallout Lane', about: 'Small test town, quick fights', spawn: { x: 30, z: 36 }, yaw: 0, view: { x0: 14, z0: 14, size: 32 }, near: 17, fog: [0xd9a878, 30, 210], bloom: .15, glow: DAYGLOW, hemi: [0xb4dcea, 0xb07c54, .72], sun: [0xffcb90, 1.3], dir: [-.62, .6, .5], pl: TOWN.pl, plc: () => 0xffd6a0, plk: 1, wet: 0 },
  { name: 'Gate 13', about: 'Airport, indoors and out', spawn: { x: 16, z: 39 }, yaw: -.85, view: { x0: 13, z0: 13, size: 34 }, near: 18, fog: [0xc3d3d9, 45, 340], bloom: .15, glow: DAYGLOW, hemi: [0xcfe4f2, 0xa39c90, .6], sun: [0xffe0b4, 1.08], dir: [.52, .5, .69], pl: AIR.pl, plc: () => 0xfff0d8, plk: 1, wet: 0 },
  { name: 'High Tide', about: 'Yacht, three decks, sea all round', spawn: { x: 44, z: 28 }, y: 3, sea: true, yaw: 1.45, view: { x0: 13, z0: 11, size: 38 }, near: 16, fog: [0xb8dbe6, 90, 900], bloom: .15, glow: DAYGLOW, hemi: [0xc4e6f6, 0x8f8a78, .72], sun: [0xfff0d4, 1.0], dir: [.44, .74, .51], pl: YT.pl, plc: () => 0xffdcae, plk: 1, wet: 0 },
  { name: 'Villa Allegria', about: 'Villa at sunset, pool and court', spawn: { x: 17, z: 21 }, yaw: -1.6, view: { x0: 13, z0: 13, size: 34 }, near: 17, fog: [0xd9a79c, 70, 450], glow: DAYGLOW, hemi: [0xd8cbe2, 0xa8866f, .72], sun: [0xffbf92, .86], bloom: .13, dir: [-.58, .42, .7], pl: VL.pl, plc: () => 0xffc98c, plk: 1, wet: 0 },
  { name: 'Whiteout', about: 'Mountain station, mind the drop', spawn: { x: 17, z: 21 }, yaw: -1.6, view: { x0: 13, z0: 13, size: 34 }, near: 17, sea: true, cliff: true, fog: [0xc3d2de, 40, 360], bloom: .15, glow: DAYGLOW, hemi: [0xd4e5f4, 0x8fa2b4, .7], sun: [0xfff0dc, .95], dir: [.5, .55, -.67], pl: SW.pl, plc: x => 0xffd9a0, plk: 1, wet: 0 }];
const saved = []; let curMap = 0;
const GRIDS = [LO, RMP, R0, R1, S1B, S1T, S2B, S2T, MLO, M1, M2, ZONE, GMAT, T0, T1, T2, CAP, NH];
function storeMap(id) { saved[id] = { grids: GRIDS.map(a => a.slice()), nav: [FS, FW, RS, RV], rails: [RAILS, RCELL], spawns: SPAWN_NODES.slice(), top: U.tTop.value, light: U.tGI.value, env: scene.environment, mini: drawBase(MAPS[id].view) }; }
function setMap(id) {   // walls, routes, light and sky are kept per map and swapped in one go
  id = MAPS[id] ? id : 0; if (id === curMap && saved[id]) return ambience();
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
  ambience(); warmUp(scene);
}
// the bomb goes off, far away, when somebody wins a round here
let boomSky = 0;
function farBomb() { if (curMap !== 1) return; boomSky = 1; state.shake = 1; if (actx) { noise(600, 35, .9, 1.4, 'lowpass', .1, 1, .05); tone('sine', 58, 24, 1.9, .9, .1, .05); } }
ANIM.push(() => { if (curMap !== 1 || (boomSky <= 0 && !U.uBoom.value)) return; boomSky = Math.max(0, boomSky - .012); U.uBoom.value = (CALM ? .3 : 1) * boomSky * boomSky; hemi.intensity = MAPS[1].hemi[2] * (1 + U.uBoom.value * 1.8); });

// The picture from the button, large and out of focus, until the map itself is there; -1 takes it away
let photoAt = -2;
function showPhoto(i) {
  if (i === photoAt) return; photoAt = i; const b = $('backdrop'), url = PICS['map' + i]; b.classList.toggle('off', i < 0); if (url && b.getAttribute('src') !== url) b.src = url;
}
function drawMaps() {
  const el = $('maps'); if (!el) return; const lock = NET.on && !NET.lead, now = NET.on ? curMap : hero.map;
  el.replaceChildren(...MAPS.map((D, i) => { const b = document.createElement('button'), s = document.createElement('strong'), t = document.createElement('span'); b.type = 'button'; b.className = 'map'; b.dataset.map = i; b.disabled = lock; b.setAttribute('aria-pressed', i === now); s.textContent = D.name; t.textContent = D.about; if (PICS['map' + i]) b.style.backgroundImage = `linear-gradient(90deg, rgba(3,20,25,.82), rgba(3,20,25,.12) 85%), url(${PICS['map' + i]})`; b.append(s, t); return b; }));
  const n = $('mapnote'); if (n) n.textContent = !NET.on ? '' : lock ? 'The player who has been here longest picks the map.' : 'You pick the map. Changing it starts a new round for everyone.';
}
function pickMap(i) {
  if (NET.on && !NET.lead) return; hero.map = i; try { localStorage.setItem('duskyard-map', String(i)); } catch (e) {}
  if (!NET.on) ambience();   // in the menu the map follows by itself, see menuStill
  else if (i !== curMap) { setMap(i); if (NET.coop) { NET.ep++; freshLife(); respawn(); state.nextWaveT = 3; showBanner(MAPS[i].name, 'New game'); } else newRound(NET.round + 1); NET.sendT = 0; }
  drawMaps(); const q = document.querySelector(`[data-map="${i}"]`); if (q) q.focus({ preventScroll: true });
}

