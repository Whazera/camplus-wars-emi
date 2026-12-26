// ================= Online play =================
// Everything travels as each player's own live "presence": a small object sent straight to every other player.
// Moments (a rocket launched, a hit, a kill) ride along in a short numbered list that receivers read once.
// Co-op: one player's browser, the host, runs the drones; the others report their hits to it. If the host leaves or
// hides the tab, the next player takes over from the last picture of the yard. Deathmatch: whoever is hit takes their own damage.
const PCOL = [0x2ff0dc, 0xd8ff3a, 0xffb01e, 0xff5ea8, 0x5cff9a, 0x6fb0ff, 0xc79bff, 0xffffff];
const DM_WIN = 15, NAME_MAX = 16, CHAT_BYTES = 220;
const PK = ['', 'medkit', 'grenade', 'smoke'];
// Being seen is checked, not assumed. Everyone lists whose messages reach them; a player missing from someone's list
// starts sending through a second, named room as well, which every page listens to from the start.
const NETV = 37, SEEN_MS = 2500, tagOf = id => String(id).slice(0, 8);
const hexs = h => '#' + h.toString(16).padStart(6, '0');
const num = (v, lo, hi) => typeof v === 'number' && v === v ? Math.max(lo, Math.min(hi, v)) : 0;
const r2 = v => Math.round(v * 100) / 100;
const clean = (t, bytes) => { let s = String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, ' ').trim(); const enc = new TextEncoder(); while (enc.encode(s).length > bytes) s = Array.from(s).slice(0, -1).join(''); return s; };
const NET = {
  room: null, back: null, backTry: 0, relay: false, bare: 0, sendN: 0, vx: 0, vz: 0, px: 0, pz: 0, lastOut: '', sentT: 0, checkT: 0, user: null, status: 'wait', on: false, mode: '', me: '', isHost: false, host: null, t0: 0, joinT: 0, upT: 0, away: false, sendT: 0,
  seq: 0, evs: [], pend: new Map(), peers: new Map(), names: {}, name: '', col: 0, shots: 0, deaths: 0, round: 1, ep: 1, lostT: 0, winT: 0, nextId: 1, muted: new Set(), chat: [], chatN: 0, mine: [], uiT: 0, lastBy: '', lastWp: 0,
  lead: true, get coop() { return this.on && this.mode === 'coop'; }, get dm() { return this.on && this.mode === 'dm'; },
  get auth() { return !this.on || (this.mode === 'coop' && this.isHost); }, get client() { return this.on && !(this.mode === 'coop' && this.isHost); }
};
try { NET.name = clean(localStorage.getItem('duskyard-name') || '', NAME_MAX * 4).slice(0, NAME_MAX); } catch (e) {}
NET.near = (x, z, r) => targets().some(P => Math.hypot(x - P.pos.x, z - P.pos.z) < r);
NET.kills = 0;
const mates = () => [...NET.peers.values()].filter(p => p.g === NET.mode && NET.on && p.live);
const people = () => mates().filter(p => !p.bot);
function nameOf(p) { return p.bot ? CHARS[p.ch].name + ' (bot)' : p.n || (p.by && NET.names[p.by]) || 'Player ' + p.id.slice(0, 3); }
const myName = () => NET.name || (NET.myBy && NET.names[NET.myBy]) || 'You';
function ev(type, ...a) { if (!NET.on) return; NET.evs.push({ t: performance.now(), d: [++NET.seq, type, ...a] }); }

// ---- who the drones can go after
const selfT = { pos: null, y: 0, crouch: 0, peer: '', local: true };
function targets() {
  const out = [];
  if (!NET.on || (state.dead <= 0 && state.running)) { selfT.pos = player.pos; selfT.y = player.y; selfT.crouch = state.crouch; selfT.ground = state.onGround; out.push(selfT); }
  if (NET.coop) for (const p of mates()) if (!p.dead && !p.menu) out.push(p.tg);
  return out;
}
const headCount = () => NET.on ? mates().length + 1 : 1;

// ---- other players' bodies
function worldGun(i) {
  const copy = src => { const g = new THREE.Group(); for (const c of src.children) { if (c === muzzle || c.material === gloveMat || (c.material && c.material.map === ammoTx)) continue; const k = c.isMesh ? new THREE.Mesh(c.geometry, c.material) : copy(c); k.position.copy(c.position); k.rotation.copy(c.rotation); k.scale.copy(c.scale); g.add(k); } return g; };
  const g = i === 101 ? new THREE.Mesh(PLATE_GEO, propMat) : i === 100 ? new THREE.Mesh(CANNON_GEO, propMat) : copy(gunModels[i]); g.rotation.y = Math.PI; g.scale.setScalar(i === KNIFE ? 1.55 : 1.25); g.position.set(i === KNIFE ? -.17 : -.12, i === KNIFE ? .14 : 0, i === KNIFE ? .26 : .2); return g;
}
function tagSprite() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 72; const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.scale.set(1.9, .356, 1); s.position.y = 2.28; s.userData = { c, t, txt: '' }; return s;
}
function drawTag(s, txt, col) {
  const u = s.userData; if (u.txt === txt) return; u.txt = txt;
  const g = u.c.getContext('2d'); g.clearRect(0, 0, 384, 72); g.font = "800 38px Anybody, 'Arial Narrow', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,14,18,.85)'; g.strokeText(txt, 192, 38, 370); g.fillStyle = hexs(col); g.fillText(txt, 192, 38, 370); u.t.needsUpdate = true;
}
// cut a one-piece leg at the knee
function kneeOf(geo) {
  if (geo.userData.knee) return geo.userData.knee; const pos = geo.attributes.position, top = [], low = [], foot = []; for (let i = 0; i < pos.count; i += 3) { const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3; (y > -.41 ? top : y > -.745 ? low : foot).push(i, i + 1, i + 2); }
  const cut = (idx, up) => { const g = new THREE.BufferGeometry(); for (const n in geo.attributes) { const a = geo.attributes[n], z = a.itemSize, o = new Float32Array(idx.length * z); idx.forEach((v, k) => { for (let c = 0; c < z; c++) o[k * z + c] = a.array[v * z + c] + (n === 'position' && c === 1 ? up : 0); }); g.setAttribute(n, new THREE.BufferAttribute(o, z)); } return g; };
  return (geo.userData.knee = [cut(top, 0), cut(low, .41), cut(foot, .76)]);
}
function bentLeg(geo, mat) { const [a, b, c] = kneeOf(geo), g = new THREE.Group(), shin = new THREE.Group(), foot = new THREE.Mesh(c, mat); shin.position.y = -.41; foot.position.y = -.35; shin.add(foot); g.add(new THREE.Mesh(a, mat)); shin.add(new THREE.Mesh(b, mat)); g.add(shin); g.shin = shin; g.foot = foot; return g; }
// k: 0 standing, 1 crouching; sw: swing of the walk
function poseBody(b, k, sw) {
  const drop = .44 * k, lean = .45 * k, c = Math.cos(lean), s = Math.sin(lean), hip = .87 - drop, z = -.24 * k, w = sw * (1 - .6 * k);
  b.torso.rotation.x = lean; b.torso.position.set(0, hip - .87 * c, z - .87 * s); b.arm.position.set(0, hip + .33 * c - .16 * s, z + .33 * s + .16 * c); if (b.rotor) { b.rotor.position.y = .97 - drop; b.rotor.position.z = .19 + z; }
  b.l1.position.y = b.l2.position.y = hip; b.l1.position.z = b.l2.position.z = z;
  b.l1.rotation.x = w - 1.68 * k; b.l1.shin.rotation.x = 1.68 * k - w * .8 * k + Math.max(0, sw) * .7 * (1 - k);          // front leg: foot flat, knee up
  b.l2.rotation.x = -w * (1 - .6 * k) - .5 * k; b.l2.shin.rotation.x = 1.96 * k + Math.max(0, -sw) * .7 * (1 - k); b.l2.foot.rotation.x = 1.35 * k;   // back leg: kneeling on the toes
  b.tag.position.y = b.tagY - .5 * k;
}
function makeBody(p) {
  const geo = heroGeo(PCOL[p.col], p.ch, p.ch === 1 && p.sp), g = new THREE.Group(), mat = droneMat(.08, .6); mat.userData.dis.value = 0;
  const torso = new THREE.Mesh(geo.body, mat); g.add(torso); const l1 = bentLeg(geo.l1, mat), l2 = bentLeg(geo.l2, mat), lw = geo.s > 1 ? .22 : p.ch === 1 ? .17 : p.ch === 7 ? .18 : .13; l1.position.set(-lw, .87, 0); l2.position.set(lw, .87, 0); g.add(l1, l2); g.scale.setScalar(geo.s);
  const arm = new THREE.Group(); arm.position.set(0, 1.2, .16); g.add(arm); const tag = tagSprite(); g.add(tag);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g);
  p.body = { g, mat, torso, cr: 0, tagY: tag.position.y, l1, l2, arm, tag, wp: -1, walk: 0, col: p.col, s: geo.s, ogre: p.ch === 1 && p.sp };
  if (p.ch === 3) { const r = p.body.rotor = makeRotor(); r.position.set(0, .97, .19); r.scale.setScalar(.3); g.add(r); }
  // looks like a drone to the weapons, so every gun works on players in deathmatch
  p.foe = { isPlayer: true, peer: p, pos: p.pos, y: 0, sc: 1, hp: 100, dying: 0, chill: 0, frozen: 0, stunT: 0, T: { score: 0 }, type: 'grunt', mat, g };
}
function dropBody(p) { if (p.pic && !(NET.on && p.g === NET.mode && p.live)) { scene.remove(p.pic); p.pic.material.dispose(); p.pic = null; } if (p.body) { scene.remove(p.body.g); p.body.mat.dispose(); p.body.tag.material.map.dispose(); p.body.tag.material.dispose(); p.body = null; p.foe = null; } }
// the end of the barrel of the gun in this player's hands, kept on their side of any wall they are pressed against
const gunTips = [], _tv = new THREE.Vector3(), _te = new THREE.Vector3();
function gunTip(p, out) {
  const b = p.body; if (!b || !b.arm.children[0]) return out.set(p.pos.x - Math.sin(p.yaw) * .75, p.y + (p.crouch ? .75 : 1.25), p.pos.z - Math.cos(p.yaw) * .75);
  const m = b.arm.children[0], i = b.wp; m.updateWorldMatrix(true, true);
  if (!gunTips[i]) { let z = 1e9, n = 0; const t = new THREE.Vector3(), inv = new THREE.Matrix4().copy(m.matrixWorld).invert(), all = []; m.traverse(c => { const a = c.geometry && c.geometry.attributes.position; if (a) for (let k = 0; k < a.count; k++) { _tv.fromBufferAttribute(a, k).applyMatrix4(c.matrixWorld).applyMatrix4(inv); z = Math.min(z, _tv.z); all.push(_tv.x, _tv.y, _tv.z); } }); for (let k = 0; k < all.length; k += 3) if (all[k + 2] < z + .03) { t.x += all[k]; t.y += all[k + 1]; n++; } gunTips[i] = t.set(t.x / n, t.y / n, z); }
  out.copy(gunTips[i]).applyMatrix4(m.matrixWorld);
  _te.set(p.pos.x, p.y + (p.crouch ? .8 : 1.35), p.pos.z); _tv.copy(out).sub(_te); const d = _tv.length(), w = rayWorld(_te, _tv.divideScalar(d || 1), d + .05); if (w < d) out.copy(_te).addScaledVector(_tv, Math.max(0, w - .05));
  return out;
}
const _na = new THREE.Vector3(), _nb = new THREE.Vector3(), _nd = new THREE.Vector3();
const aimOf = (p, o) => o.set(-Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw) * Math.cos(p.pitch));
function remoteShot(p) {
  const wp = GUNS[p.wp]; if (wp.melee) { p.stabT = STAB_T; sfx('stab', 0, _na.set(p.pos.x, p.y + 1.3, p.pos.z)); return; }
  if (wp.kind && wp.kind !== 'arc' && wp.kind !== 'cryo' || wp.rocket) return;
  gunTip(p, _na); aimOf(p, _nd); const dist = _na.distanceTo(camera.position), vol = Math.max(0, 1 - dist / 55);
  _nb.set(p.pos.x, p.y + EYE - (p.crouch ? .52 : 0), p.pos.z); const L = rayWorld(_nb, _nd, wp.kind === 'cryo' ? 8 : wp.kind === 'arc' ? 32 : 90); _nb.addScaledVector(_nd, L);
  if (_tv.copy(_nb).sub(_na).dot(_nd) < .1) _nb.copy(_na).addScaledVector(_nd, .1);   // muzzle against a wall: never draw a trail backwards
  if (wp.kind !== 'cryo') beam(_na.x, _na.y, _na.z, _na.x + _nd.x * .34, _na.y + _nd.y * .34, _na.z + _nd.z * .34, .1, TRC[p.wp], .07);   // a flash at the barrel shows who fired
  if (wp.kind === 'arc') boltLine(_na.clone(), _nb.clone());
  else if (wp.kind === 'cryo') { const c = cryoPuffs[cryoIdx++ % cryoPuffs.length]; c.s.position.copy(_na); c.s.visible = true; c.life = .55; c.v.copy(_nd).multiplyScalar(11); }
  else { for (let k = 0; k < Math.min(3, wp.pellets); k++) { const s = wp.spread * L * .5; beam(_na.x, _na.y, _na.z, _nb.x + (Math.random() - .5) * s, _nb.y + (Math.random() - .5) * s, _nb.z + (Math.random() - .5) * s, .02, TRC[p.wp], .09); } if (L < 90) burst(_nb, 'wall', 1); }
  if (vol > .05) sfx('gun', p.wp, _na);
}
// ghosts: someone else's rocket, blade, swarm or black hole. They look the same here but do no damage from this browser.
function ghostShot(wi, o, d) {
  const wp = GUNS[wi]; if (!wp) return;
  sfx('gun', wi, o);
  if (wp.rocket) { const r = rockets.find(q => !q.alive); if (!r) return; r.alive = r.m.visible = r.ghost = true; r.dmg = 0; r.radius = wp.radius; r.m.position.copy(o).addScaledVector(d, .8); r.v.copy(d).multiplyScalar(30); r.m.lookAt(_tmp.copy(r.m.position).add(r.v)); }
  else if (wp.kind === 'saw') { const s = saws.find(q => !q.alive); if (!s) return; s.m.position.copy(o).addScaledVector(d, .7); s.v.copy(d).multiplyScalar(26); s.alive = s.m.visible = s.ghost = true; s.life = 3; s.bounce = 0; s.hits = new Map(); s.dmg = 0; s.clink = 0; }
  else if (wp.kind === 'seeker') { const side = new THREE.Vector3().crossVectors(d, _up).normalize(); for (let k = 0; k < 6; k++) { const s = seekers.find(q => !q.alive); if (!s) break; s.alive = s.m.visible = s.ghost = true; s.m.position.copy(o).addScaledVector(d, .8); s.v.copy(d).multiplyScalar(11).addScaledVector(side, (k - 2.5) * 2.2); s.v.y += 3; s.target = null; s.life = 4; s.arm = .12; s.trail = 0; s.dmg = 0; s.reT = .1; } }
  else if (wp.kind === 'well') { const w = wells.find(q => !q.alive); if (!w) return; w.orb.position.copy(o).addScaledVector(d, .8); w.v.copy(d).multiplyScalar(15); w.alive = w.ghost = true; w.open = false; w.t = 1.3; w.dmg = 0; w.orb.visible = w.halo.visible = true; w.orb.scale.setScalar(.4); w.halo.scale.setScalar(1.2); }
}

// ---- reporting hits
function reportHit(e, dmg, head, quiet) {
  const k = e.isPlayer ? e.peer.id : e.id; let h = NET.pend.get(k); if (!h) NET.pend.set(k, h = { e, dmg: 0, head: 0, chill: 0, stun: 0 });
  h.dmg += dmg; if (head) h.head = 1; h.wp = hero.hitW >= 0 ? hero.hitW : state.cur; if (dmg > 0) addCharge(dmg);
  if (!quiet) { e.flash = .08; if (!e.isPlayer) e.mat.emissive.setHex(0xffffff); }
}
function reportFx(e, chill, stun) { if (!NET.client || e.isPlayer) return; reportHit(e, 0, false, true); const h = NET.pend.get(e.id); h.chill += chill; h.stun = Math.max(h.stun, stun); }
function flushHits() {
  for (const [id, d] of picAcc) if (d >= .5) ev('P', id, Math.round(d)); picAcc.clear();
  for (const [k, h] of [...NET.pend]) { if (h.e.isPlayer && myBot(k)) { NET.pend.delete(k); botHit(k, Math.round(h.dmg * (h.wp >= AB ? .6 : 1)), h.wp, NET.me); } else if (h.e.isPlayer) { if (h.dmg > .5) ev('h', k, Math.round(h.dmg * (h.wp >= AB ? .6 : 1)), h.head, h.wp); } else ev('d', k, r2(h.dmg), h.head, r2(h.chill), r2(h.stun)); }
  NET.pend.clear();
}

// ---- receiving
function onEvent(p, a) {
  const T = a[1], n = i => num(a[i], -999, 999), near = p.g === NET.mode && NET.on;
  if (!near) return;
  if (T === 'B') { if (NET.dm && !NET.lead && BOT.src === p) { const q = NET.peers.get(a[2]); if (q && q.bot && a[3] !== 'B' && a[3] !== 'A') onEvent(q, [0, a[3], ...a.slice(4)]); } return; }
  if (T === 'A') { if (BOT.mine) a[2] === 1 ? botAdd(num(a[3], 0, 2)) : botRemove(String(a[3])); return; }
  if (NET.dm && (T === 'h' || T === 'z') && myBot(a[2])) { if (T === 'h') botHit(a[2], num(a[3], 0, 250), num(a[5], 0, 60) | 0, p.id); else botStun(a[2], num(a[3], 0, 2)); return; }
  if (T === 'P') { if (NET.dm && myBot(a[2])) botPicci(a[2], num(a[3], 0, 400)); else if (NET.dm && a[2] === NET.me) hurtPicci(num(a[3], 0, 400)); return; }
  if (T === 'x' && NET.dm) botCredit(a[2]);
  if (T === 's') { _na.set(n(3), n(4), n(5)); _nd.set(n(6), n(7), n(8)); if (_nd.lengthSq() > .1) ghostShot(num(a[2], 0, GUNS.length - 1) | 0, _na.clone(), _nd.clone().normalize()); }
  else if (T === 'g' && !NET.dm) spawnThrow(a[2] ? 'smoke' : 'grenade', new THREE.Vector3(n(3), n(4), n(5)), new THREE.Vector3(n(6), n(7), n(8)).clampLength(0, 25), true);
  else if (T === 'b') {
    if (a[2] === 0) doDashFx(n(3), n(4), n(5), num(a[6], -1, 1), num(a[7], -1, 1));
    else if (a[2] === 1) for (let i = 3; i + 2 < Math.min(a.length, 12); i += 3) throwSnack(n(i), n(i + 1), n(i + 2), p);
    else if (a[2] === 2) doScrollFx(n(3), n(4), n(5));
    else if (a[2] === 3) doGas(n(3), n(4), n(5), true).owner = p.id;
    else if (a[2] === 4) doRotorFx(n(3), n(4), n(5));
    else if (a[2] === 5) doRushFx(n(3), n(4), n(5));
    else if (a[2] === 8) { p.pos.x = p.nx = n(6); p.y = p.ny = n(7); p.pos.z = p.nz = n(8); p.vx = p.vz = 0; doWarpFx(n(3), n(4), n(5), n(6), n(7), n(8)); }
    else if (a[2] === 9) { p.moonT = 1.3; flashFx(n(3), n(4), n(5)); flashFrom(n(3), n(4), n(5), p.id); }
    else if (a[2] === 7) sfx('vape', 0, _ab.set(n(3), n(4) + 1.4, n(5)));
    else if (a[2] === 6) { column(n(3), n(4), n(5), 0xffc83a); sfx('jackpot', 0, _ab.set(n(3), n(4) + 1, n(5))); }
  }
  else if (T === 'q') { sfx('polenta', 0, _na.set(n(2), n(3), n(4))); lobPolenta(_na, _nd.set(n(5), n(6), n(7)).clampLength(0, 32), true, p.id); }
  else if (T === 'm' && typeof a[2] === 'number') { if (strikes.filter(q => q.on && q.owner === p.id).length < 4) addStrike(n(2), n(3), p.id); }
  else if (T === 'w') dropPlate(num(a[2], 0, 1e9), new THREE.Vector3(n(3), n(4), n(5)), new THREE.Vector3(n(6), n(7), n(8)).clampLength(0, 25), p.id);
  else if (T === 'c') { const q = mines.find(o => o.on && o.owner === p.id && o.id === a[2]); if (q) eatPlate(q, n(3), n(4), n(5)); }
  else if (T === 'l') doSlamFx(n(2), n(3), n(4));
  else if (T === 'z' && NET.dm && a[2] === NET.me && state.safe <= 0 && state.dead <= 0) { state.stun = Math.max(state.stun, num(a[3], 0, 2)); state.phoneT = 0; sfx('stun'); }
  else if (T === 'd' && NET.coop && NET.isHost) {
    const e = enemies.find(q => q.id === a[2]); if (!e || e.dying) return;
    const ch = num(a[5], 0, 1.5), st = num(a[6], 0, 3.2); if (ch) { e.chill = Math.min(1.5, e.chill + ch); if (e.chill >= 1 && e.frozen <= 0) e.frozen = 2.5; } if (st) { e.stunT = Math.max(e.stunT, st); if (st > .5) e.zap = st; }
    e.by = p.id; if (a[3] > 0) damageEnemy(e, num(a[3], 0, 400), !!a[4], false, p.id);
  }
  else if (T === 'h' && NET.dm && a[2] === NET.me) { NET.lastBy = p.id; NET.lastT = gameT; NET.lastWp = num(a[5], 0, 60) | 0; const open = state.safe <= 0 && state.dead <= 0 && !luckyOn(); hurtPlayer(num(a[3], 0, 250), hitSource(p, NET.lastWp)); if (open && state.dead <= 0 && NET.lastWp === AB + 3) robAmmo(); }
  else if (T === 'm' && NET.coop && p.id === NET.host && a[2] === NET.me) hurtPlayer(num(a[3], 0, 20), enemies.reduce((m, e) => !e.dying && (!m || Math.hypot(e.pos.x - player.pos.x, e.pos.z - player.pos.z) < Math.hypot(m.x - player.pos.x, m.z - player.pos.z)) ? e.pos : m, null));
  else if (T === 'o' && NET.coop && p.id === NET.host) launchOrb(n(2), n(3), n(4), n(5), n(6), n(7));
  else if (T === 'k' && NET.coop && p.id === NET.host) { const e = enemies.find(q => q.id === a[2]); if (a[4] === NET.me) { NET.kills++; sfx('kill'); beerKill(); } if (e && !e.dying) killEnemy(e, !!a[3], PK[num(a[5], 0, 3) | 0] || null); }
  else if (T === 'x') {
    const by = a[2] === NET.me ? null : NET.peers.get(a[2]);
    if (NET.dm) {
      if (a[2] === NET.me) { NET.kills++; killPop(p); beerKill(); checkUnlock(); updateHUD(); hitFeedback(2); sfx('kill'); }
      killFeed(a[2] === NET.me ? meSide() : by ? side(by) : null, num(a[3], 0, 60) | 0, side(p));
      dropPickup('medkit', n(4), n(5), n(6));
    } else sys(`${nameOf(p)} is down`);
    if (p.body) { burst(new THREE.Vector3(p.pos.x, p.y + 1.1, p.pos.z), 'arc', 14, 9); ring({ x: p.pos.x, y: p.y, z: p.pos.z }, 2.6, PCOL[p.col], .6); }
  }
}
function applyWorld(w) {
  if (!Array.isArray(w) || !Array.isArray(w[7])) return;
  const ep = num(w[0], 1, 1e6), wave = num(w[1], 0, 9999) | 0;
  if (ep !== NET.ep) { NET.ep = ep; NET.lostT = 0; freshLife(); state.wave = wave; }
  if (wave > state.wave && state.wave >= 0) { if (state.wave > 0 || wave === 1) { if (wave > 1) state.gren = Math.min(MAX_GREN, state.gren + 1); } showBanner('Wave ' + wave, wave > 1 ? '+1 grenade' : ''); }
  const nw = num(w[3], 0, 99) / 10; if (nw > 0 && state.nextWaveT <= 0 && wave > 0 && state.wave === wave) { showBanner('Wave cleared', '+15 health'); if (state.dead <= 0) player.hp = Math.min(maxHp(), player.hp + 15); }
  const old = state.kills; state.wave = wave; state.toSpawn = num(w[2], 0, 999) | 0; state.nextWaveT = nw; state.score = num(w[4], 0, 1e9) | 0; state.kills = num(w[5], 0, 1e6) | 0;
  const lost = num(w[6], 0, 99) / 10; if (lost > 0 && NET.lostT <= 0) lostBanner(); NET.lostT = lost;
  const seen = new Set();
  for (const q of w[7].slice(0, 40)) {
    if (!Array.isArray(q)) continue; const id = num(q[0], 0, 1e7), x = num(q[2], 0, 1200) / 10, z = num(q[3], 0, 1200) / 10, y = num(q[4], -40, 120) / 10; seen.add(id);
    let e = enemies.find(o => o.id === id); if (!e) { e = createEnemy(q[1] ? 'rusher' : 'grunt', x, z, y, num(q[6], 0, 1e5), id); } if (e.nx === undefined) { e.nx = x; e.nz = z; e.nvx = e.nvz = 0; e.nt = performance.now() - 70; }
    const now = performance.now(), dt = Math.max(.03, (now - (e.nt || now - 70)) / 1000); e.nvx = Math.max(-7, Math.min(7, (x - e.nx) / dt)); e.nvz = Math.max(-7, Math.min(7, (z - e.nz) / dt)); e.nt = now;
    e.nx = x; e.nz = z; e.ny = y; e.face = num(q[5], -70, 70) / 10; e.hp = num(q[6], 0, 1e5); e.flags = num(q[7], 0, 3) | 0; NET.nextId = Math.max(NET.nextId, id + 1);
  }
  for (const e of enemies) if (!seen.has(e.id) && !e.dying) e.dying = .45;
  if (state.kills !== old) checkUnlock();
  updateHUD();
}
function stepReplicas(dt) {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i]; if (e.isPlayer) continue;
    if (e.dying) { fadeEnemy(e, i, dt); continue; }
    if (e.nx === undefined) continue;
    if (e.spawnT < 1) { e.spawnT = Math.min(1, e.spawnT + dt * 2.5); e.g.scale.setScalar(e.sc * e.spawnT); e.mat.userData.dis.value = Math.max(0, .85 - e.spawnT * .85); }
    if (e.flags & 1) e.frozen = Math.max(e.frozen, .15); if (e.flags & 2) e.zap = Math.max(e.zap || 0, .15);   // holds until the host says otherwise
    if (e.frozen > 0) e.frozen -= dt; e.chill = Math.max(0, e.chill - dt * .6); if (e.flash > 0) e.flash -= dt; tintEnemy(e);
    const age = Math.min(.18, (performance.now() - (e.nt || 0)) / 1000), k = 1 - Math.exp(-dt * 13), ox = e.pos.x, oz = e.pos.z;
    e.pos.x += (e.nx + e.nvx * age - e.pos.x) * k; e.pos.z += (e.nz + e.nvz * age - e.pos.z) * k; e.y += (e.ny - e.y) * k;
    e.walk += Math.min(1, Math.hypot(e.pos.x - ox, e.pos.z - oz) / Math.max(dt, .001) / e.T.speed) * dt * (e.type === 'rusher' ? 16 : 9);
    e.g.position.set(e.pos.x, e.y + Math.abs(Math.sin(e.walk)) * .06, e.pos.z);
    let df = e.face - e.g.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); e.g.rotation.y += df * k; e.l1.rotation.x = Math.sin(e.walk) * .6; e.l2.rotation.x = -Math.sin(e.walk) * .6;
  }
}

// ---- lives and rounds
function freshLife() { resetGame(); state.safe = 2.5; NET.lostT = 0; }
function lostBanner() { showBanner('Yard lost', `Your team reached wave ${state.wave}. Starting again`); bannerT = 5; }
function goDown() { pad.duck = false;
  if (state.dead > 0) return;
  if (NET.lastBy && gameT - NET.lastT > 10) NET.lastBy = '';
  sfx('down'); state.dead = NET.dm ? 3 : 8; NET.deaths++; if (NET.dm) botCredit(NET.lastBy); ev('x', NET.dm ? NET.lastBy : '', NET.lastWp, r2(player.pos.x), r2(player.y), r2(player.pos.z));
  const by = NET.peers.get(NET.lastBy); if (NET.dm) { load.who = by ? `${nameOf(by)} took you out with the ${weaponName(NET.lastWp)}` : 'You went down'; killFeed(by ? side(by) : null, NET.lastWp, meSide()); } NET.lastBy = ''; state.shake = 1; updateHUD();
}
function respawn() {
  let x = cc(SPAWN.x) + (Math.random() - .5) * 5, z = cc(SPAWN.z), y = MAPS[curMap].y || 0;
  if (NET.dm) { let bd = -1; for (let k = 0; k < 30; k++) { const s = SPAWN_NODES[Math.random() * SPAWN_NODES.length | 0], c = s / 3 | 0, X = cc(c % W), Z = cc(c / W | 0); if (NH[s] > 4.5 || NH[s] < -.5) continue; let d = 60; for (const p of mates()) if (!p.dead) d = Math.min(d, Math.hypot(p.pos.x - X, p.pos.z - Z)); if (d > bd) { bd = d; x = X; z = Z; y = NH[s]; } } }
  player.pos.x = x; player.pos.z = z; player.y = state.camY = y; player.vy = 0; player.hp = 100; player.pitch = 0; player.yaw = Math.atan2(x - 60, z - 60);
  state.dead = 0; state.safe = 2; state.abCd = 0; state.med = Math.max(2, state.med); state.gren = Math.max(1, state.gren); state.ammo = GUNS.map(g => g.mag); state.reloading = 0; if (NET.dm) { setArms(); equip(state.arms[0], true); } column(x, y, z, PCOL[NET.col]); updateHUD();
}
function newRound(rd) { $('killlog').replaceChildren(); $('killpop').replaceChildren(); multiN = 0; multiT = -99; NET.round = rd; NET.lastBy = ''; NET.kills = 0; NET.deaths = 0; NET.winT = 0; botRound(); resetGame(); state.dead = .001; openLoadout(); showBanner(MAPS[curMap].name + ', round ' + rd, `First to ${DM_WIN} kills`); }

function joinGame(mode) {
  if (!NET.me) NET.me = 'me';
  if (NET.on) leaveGame(true);
  initAudio(); if (actx && actx.state === 'suspended') actx.resume();
  NET.on = true; NET.mode = mode; NET.isHost = false; NET.host = null; NET.kills = NET.deaths = 0; NET.ep = 0; NET.lastBy = ''; NET.evs = []; NET.pend.clear(); NET.joinT = performance.now(); NET.lostT = NET.winT = 0;
  const g = people(), eld = g.slice().sort((a, b) => a.t0 - b.t0)[0]; setMap(eld ? eld.mp : hero.map); NET.lead = !eld; NET.t0 = Math.max(Date.now(), ...g.map(p => p.t0 + 1)); NET.round = Math.max(1, ...g.map(p => p.rd));
  const used = new Set([...NET.peers.values()].filter(p => p.live && p.g && !p.bot).map(p => p.col)); if (used.has(NET.col)) { const f = PCOL.findIndex((_, i) => !used.has(i)); if (f >= 0) NET.col = f; }
  BOT.due = eld ? 0 : plan.n;   // your own choice of bots, only when you open the match
  resetGame(); respawn();
  if (mode === 'dm') { state.dead = .001; showBanner('Deathmatch', `First to ${DM_WIN} kills`); } else { NET.ep = 1; state.nextWaveT = 3; showBanner('Co-op', g.length ? `${g.length + 1} players` : 'Others can join any time'); }
  sys(`You joined ${mode === 'dm' ? 'deathmatch' : 'co-op'}`); NET.sendT = 0; setLabels(); updateHUD(); pauseCard();
}
function leaveGame(quiet) {
  if (!NET.on) return; $('killlog').replaceChildren(); botClear(); closeLoadout(); NET.on = false; NET.mode = ''; NET.isHost = false; NET.host = null; NET.evs = []; NET.pend.clear();
  setMap(hero.map); for (const p of NET.peers.values()) dropBody(p); enemies.splice(0).forEach(e => scene.remove(e.g)); state.dead = 0; resetGame(); NET.sendT = 0; setLabels(); updateHUD(); if (!quiet) $('team').textContent = '';
}

// ---- the heartbeat: read everyone, decide who hosts, move bodies, send our own state
function readPeers() {
  const now = performance.now(), here = new Set(), ask = new Set(); let list = NET.room ? NET.room.peers() : [];
  if (NET.back) try { list = list.concat(NET.back.peers().filter(q => !q.sameTab)); } catch (e) {}
  for (const q of list) {
    if (q.sameTab) { NET.me = q.peer; NET.myBy = q.by; if (q.by) ask.add(q.by); continue; }
    if (q.kind !== 'viewer') continue;
    here.add(q.peer); let p = NET.peers.get(q.peer); const first = !p;
    if (first) { p = { id: q.peer, pos: { x: 60, z: 46 }, y: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, col: 0, n: '', g: '', wp: 0, hp: 100, seq: -1, shots: -1, ch: 0, mp: 0, sp: false, pc: -1, pcN: 0, chat: 0, t0: 0, rd: 1, k: 0, d: 0, at: now, live: false, tg: null, src: new Set(), q: 0, v: 0, sees: [], blind: 0, told: 0, heard: false, ts: 0, ping: 0, pings: [] }; p.tg = { pos: p.pos, y: 0, crouch: 0, peer: p.id, ground: false }; NET.peers.set(q.peer, p); }
    p.by = q.by; if (q.by) ask.add(q.by);
    const s = q.presence, news = s && !p.src.has(s); if (news) { p.src.add(s); if (p.src.size > 8) p.src.delete(p.src.values().next().value); }
    const sn = news ? num(s.q, 0, 1e12) : 0; if (news && (sn > p.q || !sn && !p.q && ('n' in s || 'col' in s))) {
      p.q = sn; p.v = num(s.v, 0, 1e6) | 0; p.sees = Array.isArray(s.sn) ? s.sn.slice(0, 40).map(String) : []; const ts = num(s.ts, 0, 1e12), dtN = ts && p.ts && ts > p.ts ? Math.max(.015, Math.min(1, (ts - p.ts) / 1000)) : Math.max(.03, (now - p.at) / 1000); p.at = now; p.ts = ts;
      if (Array.isArray(s.ec) && NET.me) { const me = tagOf(NET.me); for (let i = 0; i + 2 < Math.min(24, s.ec.length); i += 3) if (s.ec[i] === me) { const rt = now - num(s.ec[i + 1], 0, 1e12) - num(s.ec[i + 2], 0, 1e6); if (rt >= 0 && rt < 5000) { p.pings.push(rt); if (p.pings.length > 15) p.pings.shift(); p.ping = p.pings.slice().sort((a, b) => a - b)[p.pings.length >> 1]; } } }
      p.n = clean(s.n, NAME_MAX * 4).slice(0, NAME_MAX); const was = p.g; p.other = p.v !== NETV; p.g = !p.other && (s.gm === 'coop' || s.gm === 'dm') ? s.gm : '';
      if (p.other && p.warned !== p.v) { p.warned = p.v; sys(p.v < NETV ? `${nameOf(p)} has an older version. To play together, they need to close and reopen the game` : `There is a newer version. To play with ${nameOf(p)}, close and reopen the game`); } p.away = !!s.aw; p.t0 = num(s.t0, 0, 1e14); p.rd = num(s.rd, 1, 1e6) | 0; p.k = num(s.k, 0, 9999) | 0; p.mp = num(s.mp, 0, MAPS.length - 1) | 0; const nch = num(s.ch, 0, CHARS.length - 1) | 0; if (nch !== p.ch) { p.ch = nch; dropBody(p); } p.d = num(s.d, 0, 9999) | 0; const col = num(s.col, 0, 7) | 0; if (col !== p.col) { p.col = col; dropBody(p); }
      if (was !== p.g && !first && p.g) sys(`${nameOf(p)} joined ${p.g === 'dm' ? 'deathmatch' : 'co-op'}`);
      const a = s.p;
      if (Array.isArray(a)) {
        const x = num(a[0], 200, 11800) / 100, y = num(a[1], -500, 3000) / 100, z = num(a[2], 200, 11800) / 100, jump = Math.hypot(x - p.pos.x, z - p.pos.z) > 6;
        p.vx = jump ? 0 : Math.max(-16, Math.min(16, (x - (p.nx || x)) / dtN)); p.vz = jump ? 0 : Math.max(-16, Math.min(16, (z - (p.nz || z)) / dtN)); if (typeof a[11] === 'number') { p.vx = jump ? 0 : num(a[11], -40, 40) / 2; p.vz = jump ? 0 : num(a[12], -40, 40) / 2; } p.nx = x; p.ny = y; p.nz = z; p.nyaw = num(a[3], -1e6, 1e6) / 100; if (jump) { p.pos.x = x; p.pos.z = z; p.y = y; p.yaw = p.nyaw; }
        p.pitch = num(a[4], -160, 160) / 100; p.hp = num(a[5], 0, 125); p.wp = num(a[6], 0, GUNS.length - 1) | 0; const f = num(a[8], 0, 511) | 0; p.daz = !!(f & 256); p.crouch = !!(f & 1); p.rotor = !!(f & 16); p.rush = !!(f & 32); p.vape = !!(f & 64); p.deaf = !!(f & 128); p.sp = num(a[9], 0, 1) > 0; const pc = num(a[10], 0, 1e9); if (p.pc >= 0 && pc > p.pc) p.pcN = Math.min(3, pc - p.pc); p.pc = pc; p.dead = !!(f & 2); p.menu = !!(f & 4); p.safe = !!(f & 8);
        const sh = num(a[7], 0, 1e9); if (p.shots >= 0 && sh > p.shots && p.g === NET.mode && NET.on) p.burst = Math.min(4, sh - p.shots); p.shots = sh;
      }
      if (Array.isArray(s.e)) { let m = p.seq; for (const e of s.e.slice(-60)) if (Array.isArray(e) && typeof e[0] === 'number' && e[0] > p.seq) { if (!first) try { onEvent(p, e); } catch (x) { console.warn(x); } m = Math.max(m, e[0]); } p.seq = m; }
      if (Array.isArray(s.c)) for (const c of s.c.slice(-3)) if (Array.isArray(c) && c[0] > p.chat) { p.chat = num(c[0], 0, 1e9); const t = clean(c[1], CHAT_BYTES); if (t && !NET.muted.has(p.id)) addChat({ who: () => nameOf(p), col: p.col, t }); }
      p.tu = tuRead(s.tu); p.world = s.w; p.bt = s.bt; p.fresh = p.heard = true;
    }
    p.live = !p.away && (!p.g || now - p.at < 5000);
  }
  for (const [id, p] of NET.peers) if (!p.bot && !here.has(id)) { if (p.g) sys(`${nameOf(p)} left`); dropBody(p); NET.peers.delete(id); }
  if (NET.user && ask.size) { const need = [...ask].filter(i => !(i in NET.names)); if (need.length) { need.forEach(i => { NET.names[i] = ''; }); Promise.resolve(NET.user.profiles(need)).then(ps => { for (const i of need) NET.names[i] = clean(ps && ps[i] && ps[i].name, 64).slice(0, 22); drawLobby(true); }, () => {}); } }
}
