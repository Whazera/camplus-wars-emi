// ================= Exotic weapons =================
let gameT = 0, hitSndT = 0;
function hitFeedback(res) {
  ui.hit.classList.toggle('head', res === 2); ui.hit.style.opacity = 1; hitT = 0.12;
  if (hitSndT <= 0) { sfx(res === 2 ? 'head' : 'hit'); hitSndT = 0.09; }
}
const _mz = new THREE.Vector3();
function muzzlePos() { muzzle.updateWorldMatrix(true, false); return muzzle.getWorldPosition(_mz); }
function spawnPoint(dir, ahead) {
  const p = camera.position.clone().addScaledVector(dir, ahead);
  return solidPoint(p.x, p.y, p.z) ? camera.position.clone() : p;
}
const chest = e => new THREE.Vector3(e.pos.x, e.y + 1.1 * e.sc, e.pos.z);

// --- Cryo Sprayer: a cone of freezing mist; drones slow down, then freeze solid and take extra damage
const cryoPuffs = [];
for (let i = 0; i < 48; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: hot(0x9fe0ff, 1.5), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: false }));
  s.visible = false; scene.add(s); cryoPuffs.push({ s, v: new THREE.Vector3(), life: 0 });
}
let cryoIdx = 0;
function fireCryo(wp) {
  aimDir(0, _dir);
  const o = camera.position, mp = muzzlePos();
  for (let k = 0; k < 2; k++) {
    const c = cryoPuffs[cryoIdx++ % cryoPuffs.length];
    c.s.position.copy(mp); c.s.visible = true; c.life = 0.55;
    c.v.copy(_dir).multiplyScalar(10 + Math.random() * 3).add(new THREE.Vector3((Math.random() - .5) * 2.5, (Math.random() - .5) * 2, (Math.random() - .5) * 2.5));
  }
  let res = 0;
  for (const e of enemies) {
    if (e.dying) continue;
    const c = chest(e), cx = c.x - o.x, cy = c.y - o.y, cz = c.z - o.z, L = Math.hypot(cx, cy, cz);
    if (L > 9 || L < 0.01 || (cx * _dir.x + cy * _dir.y + cz * _dir.z) / L < 0.93) continue;
    if (!segLOS(o.x, o.y, o.z, c.x, c.y, c.z)) continue;
    e.chill = Math.min(1.5, e.chill + 0.18); reportFx(e, 0.18, 0);
    if (e.chill >= 1 && e.frozen <= 0) { e.frozen = 2.5; sfx('freeze'); burst(c, 'ice', 8, 5); }
    damageEnemy(e, wp.dmg, false, true);
    res = 1;
  }
  return res;
}

// --- Arc Coil: lightning that jumps from drone to drone
const BOLTC = hot(0x7fe8ff, 5), BOLTD = hot(0x3f8cff, 2.4);
function boltLine(a, b) {
  const n = Math.max(3, Math.ceil(a.distanceTo(b) / 1.0));
  for (let pass = 0; pass < 3; pass++) {
    let px = a.x, py = a.y, pz = a.z;
    for (let k = 1; k <= n; k++) {
      const t = k / n, j = k === n ? 0 : pass ? 0.75 : 0.35;
      const x = a.x + (b.x - a.x) * t + (Math.random() - .5) * j, y = a.y + (b.y - a.y) * t + (Math.random() - .5) * j, z = a.z + (b.z - a.z) * t + (Math.random() - .5) * j;
      beam(px, py, pz, x, y, z, pass ? .014 : .038, pass ? BOLTD : BOLTC, .13);
      px = x; py = y; pz = z;
    }
  }
}
function fireArc(wp) {
  aimDir(wp.spread, _dir);
  const o = camera.position, tWall = rayWorld(o, _dir, 32);
  let best = null, bt = tWall;
  for (const e of enemies) {
    if (e.dying) continue;
    _mn.set(e.pos.x - 0.5, e.y, e.pos.z - 0.5); _mx.set(e.pos.x + 0.5, e.y + 2.05 * e.sc, e.pos.z + 0.5);
    const t = rayAABB(o, _dir, _mn, _mx);
    if (t !== null && t < bt) { bt = t; best = e; }
  }
  const start = muzzlePos().clone(), end = o.clone().addScaledVector(_dir, bt);
  boltLine(start, end);
  let res = 0;
  if (!best) { if (tWall < 32) burst(end, 'arc', 3, 4); }
  else {
    const hitSet = new Set([best]);
    let cur = best, dmg = wp.dmg;
    best.stunT = Math.max(best.stunT, 0.15); reportFx(best, 0, 0.15);
    damageEnemy(best, dmg, false); burst(end, 'arc', 4, 4); res = 1;
    for (let c = 0; c < 3; c++) {
      const cp = chest(cur);
      let nx = null, nd = 7.5;
      for (const e of enemies) {
        if (e.dying || hitSet.has(e)) continue;
        const ep = chest(e), d = cp.distanceTo(ep);
        if (d < nd && segLOS(cp.x, cp.y, cp.z, ep.x, ep.y, ep.z)) { nd = d; nx = e; }
      }
      if (!nx) break;
      const np = chest(nx);
      boltLine(cp, np);
      dmg *= 0.8; nx.stunT = Math.max(nx.stunT, 0.15); reportFx(nx, 0, 0.15);
      damageEnemy(nx, dmg, false); burst(np, 'arc', 3, 4);
      hitSet.add(nx); cur = nx;
    }
  }
  return res;
}

// --- Saw Launcher: blades that ricochet off walls, floors and ceilings and cut through everything in the way
const sawGeo = forge([[new THREE.CylinderGeometry(.24, .24, .03, 16), [0, 0, 0], [0, 0, 0], 1, 0xdfe8ee, 0], ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return [new THREE.ConeGeometry(.06, .16, 3), [Math.cos(a) * .27, 0, Math.sin(a) * .27], [Math.PI / 2, 0, -a - .9], [1, 1, .3], 0xffb01e, 0]; })]);
const sawMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.15, emissive: 0xff8a10, emissiveIntensity: .9 });
const saws = [];
for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(sawGeo, sawMat); m.visible = false; m.add(halo(0xffa020, 1.2, 1.6, .6)); scene.add(m); saws.push({ m, v: new THREE.Vector3(), alive: false }); }
function fireSaw(wp) {
  const s = saws.find(q => !q.alive); if (!s) return 0;
  aimDir(0, _dir);
  s.m.position.copy(spawnPoint(_dir, 0.7));
  s.v.copy(_dir).multiplyScalar(26);
  s.alive = true; s.ghost = false; s.m.visible = true; s.life = 3; s.bounce = 0; s.hits = new Map(); s.dmg = wp.dmg; s.clink = 0;
  return 0;
}

// --- Seeker Swarm: six micro-missiles that hunt the nearest drones
const seekGeo = new THREE.CylinderGeometry(0.045, 0.06, 0.32, 6); seekGeo.rotateX(Math.PI / 2);
const seekMat = new THREE.MeshBasicMaterial({ color: hot(0xff9a30, 3) });
const seekers = [];
for (let i = 0; i < 42; i++) { const m = new THREE.Mesh(seekGeo, seekMat); m.visible = false; m.add(halo(0xff6a20, 1.8, 1.1)); scene.add(m); seekers.push({ m, v: new THREE.Vector3(), alive: false }); }
function nearestEnemy(p, maxD, exclude) {
  let best = null, bd = maxD;
  for (const e of enemies) { if (e.dying || e === exclude) continue; const d = chest(e).distanceTo(p); if (d < bd) { bd = d; best = e; } }
  return best;
}
function fireSeekers(wp) {
  aimDir(0, _dir);
  const o = camera.position, start = spawnPoint(_dir, 0.8);
  const cands = enemies.filter(e => {
    if (e.dying) return false;
    const c = chest(e), L = c.distanceTo(o);
    return L < 45 && c.clone().sub(o).normalize().dot(_dir) > 0.5 && segLOS(o.x, o.y, o.z, c.x, c.y, c.z);
  }).sort((a, b) => chest(a).distanceTo(o) - chest(b).distanceTo(o));
  const side = new THREE.Vector3().crossVectors(_dir, new THREE.Vector3(0, 1, 0)).normalize();
  for (let k = 0; k < 6; k++) {
    const s = seekers.find(q => !q.alive); if (!s) break;
    s.alive = true; s.ghost = false; s.m.visible = true; s.m.position.copy(start);
    s.v.copy(_dir).multiplyScalar(11).addScaledVector(side, (k - 2.5) * 2.2).add(new THREE.Vector3(0, 2 + Math.random() * 2, 0));
    s.target = cands.length ? cands[k % cands.length] : null;
    s.life = 4; s.arm = 0.12; s.trail = 0; s.dmg = wp.dmg; s.reT = 0;
  }
  return 0;
}
function miniBoom(p, radius, dmg, ghost) {
  burst(p, 'fire', 6, 8);
  const b = booms.find(q => q.t >= 1);
  if (b) { b.m.position.copy(p); b.t = 0; b.r = radius * 0.6; b.m.visible = true; }
  shock(p, radius * .5); ring(p, radius, 0xff8a3c, .4);
  sfx('pop', 0, p);
  let any = false;
  if (!ghost) for (const e of enemies) {
    if (e.dying) continue;
    const c = chest(e), d = c.distanceTo(p);
    if (d < radius && segLOS(p.x, p.y, p.z, c.x, c.y, c.z)) { damageEnemy(e, dmg * (1 - d / radius * 0.5), false); any = true; }
  }
  if (any) hitFeedback(1);
  const pd = Math.hypot(player.pos.x - p.x, player.y + 1 - p.y, player.pos.z - p.z);
  if (!ghost && pd < radius * 0.8 && segLOS(p.x, p.y, p.z, player.pos.x, player.y + 1, player.pos.z)) hurtPlayer(dmg * 0.15 * (1 - pd / radius), p);
}

// --- Singularity: a black-hole orb that drags drones in, grinds them, then implodes
const wells = [];
for (let i = 0; i < 5; i++) {
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), new THREE.MeshBasicMaterial({ color: 0x020004, fog: false }));
  const disk = new THREE.Mesh(new THREE.RingGeometry(.5, 2.3, 64, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { tN: U.tN, uT: U.uT }, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: GL_NOISE + 'uniform float uT; varying vec2 p; void main(){ float r=length(p), a=atan(p.y,p.x); float w=a+7./r+uT*9./r; float n=vn(vec2(cos(w),sin(w))*3.+r*2.)*.7+vn(vec2(cos(w),sin(w))*8.+r*7.)*.5; float k=smoothstep(.5,.62,r)*smoothstep(2.3,.9,r); gl_FragColor=vec4(mix(vec3(5.,2.4,1.),vec3(1.1,.18,2.8),smoothstep(.55,1.5,r))*pow(n,2.)*k*2.2,1.); }' }));
  disk.rotation.set(1.25, .25, 0); orb.add(disk);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0x7a30ff, fog: false, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
  orb.visible = halo.visible = false; scene.add(orb, halo);
  wells.push({ orb, halo, v: new THREE.Vector3(), alive: false });
}
function fireWell(wp) {
  const w = wells.find(q => !q.alive); if (!w) return 0;
  aimDir(0, _dir);
  w.orb.position.copy(spawnPoint(_dir, 0.8));
  w.v.copy(_dir).multiplyScalar(15);
  w.alive = true; w.ghost = false; w.open = false; w.t = 1.3; w.dmg = wp.dmg;
  w.orb.visible = w.halo.visible = true; w.orb.scale.setScalar(0.4); w.halo.scale.setScalar(1.2);
  return 0;
}
function openWell(w) { w.open = true; w.t = 3; sfx('well'); }
// feeds the lens-bending part of the finishing pass, unless a wall is in the way
post.wells = (out, project) => out.forEach((u, i) => {
  const w = wells.filter(o => o.alive)[i]; if (!w) { u.w = 0; return; } const p = w.orb.position;
  const q = project(p), z = q.z, sx = q.x, sy = q.y, seen = z > .6 && segLOS(camera.position.x, camera.position.y, camera.position.z, p.x, p.y, p.z);
  u.set(sx, sy, .95 * w.orb.scale.x / Math.max(1, z) * (75 / camera.fov), u.w + ((seen ? (w.open ? 1 : .45) : 0) - u.w) * .25);
  if (!seen && u.w < .02) u.w = 0;
});

function updateExotics(dt) {
  gameT += dt; hitSndT -= dt;
  // mist
  for (const c of cryoPuffs) {
    if (c.life <= 0) continue;
    c.life -= dt;
    c.s.position.addScaledVector(c.v, dt); c.v.multiplyScalar(0.95);
    if (solidPoint(c.s.position.x, c.s.position.y, c.s.position.z)) c.v.multiplyScalar(0.2);
    c.s.scale.setScalar(0.3 + (0.55 - c.life) * 4);
    c.s.material.opacity = Math.max(0, c.life / 0.55) * 0.45;
    if (c.life <= 0) c.s.visible = false;
  }
  // saw blades
  for (const s of saws) {
    if (!s.alive) continue;
    const p = s.m.position, h = dt / 3;
    for (let k = 0; k < 3; k++) {
      for (const a of ['x', 'y', 'z']) {
        const old = p[a]; p[a] += s.v[a] * h;
        if (solidPoint(p.x, p.y, p.z)) {
          p[a] = old; s.v[a] = -s.v[a]; s.bounce++;
          burst(p, 'wall', 3, 5);
          if (s.clink <= 0) { sfx('clink'); s.clink = 0.06; }
        }
      }
      if (!s.ghost) for (const e of enemies) {
        if (e.dying || Math.abs(p.x - e.pos.x) > 0.6 || Math.abs(p.z - e.pos.z) > 0.6 || p.y < e.y || p.y > e.y + 2.05 * e.sc) continue;
        const last = s.hits.get(e);
        if (last !== undefined && gameT - last < 0.4) continue;
        s.hits.set(e, gameT);
        damageEnemy(e, s.dmg, p.y - e.y > 1.55 * e.sc); burst(p, 'flesh', 5); hitFeedback(1);
      }
    }
    s.clink -= dt; s.life -= dt;
    s.m.rotation.y += dt * 40;
    if (s.life <= 0 || s.bounce > 5) { s.alive = false; s.m.visible = false; burst(p, 'wall', 6, 6); }
  }
  // seekers
  for (const s of seekers) {
    if (!s.alive) continue;
    const p = s.m.position;
    s.reT -= dt;
    if ((!s.target || s.target.dying) && s.reT <= 0) { s.target = nearestEnemy(p, 40); s.reT = 0.25; }
    if (s.target && !s.target.dying) {
      const want = chest(s.target).sub(p).normalize().multiplyScalar(22);
      s.v.lerp(want, Math.min(1, dt * 3.5));
    } else s.v.multiplyScalar(1 + dt * 0.5);
    p.addScaledVector(s.v, dt);
    s.m.lookAt(_tmp.copy(p).add(s.v));
    s.trail -= dt; if (s.trail <= 0) { burst(p, 'fire', 1, 0.8); s.trail = 0.035; }
    s.arm -= dt; s.life -= dt;
    let boom = s.life <= 0 || solidPoint(p.x, p.y, p.z);
    if (s.ghost && NET.dm && s.arm <= 0 && nearMe(p, .8)) boom = true;
    if (!boom && s.arm <= 0) for (const e of enemies) { if (!e.dying && chest(e).distanceTo(p) < 0.85) { boom = true; break; } }
    if (boom) { s.alive = false; s.m.visible = false; p.addScaledVector(s.v, -dt); miniBoom(p, 2.4, s.dmg, s.ghost); if (state.over) return; }
  }
  // singularities
  for (const w of wells) {
    if (!w.alive) continue;
    const p = w.orb.position;
    if (!w.open) {
      p.addScaledVector(w.v, dt);
      w.t -= dt;
      if (solidPoint(p.x, p.y, p.z)) { p.addScaledVector(w.v, -dt); openWell(w); }
      else if (w.t <= 0 || nearestEnemy(p, 1.4)) openWell(w);
      continue;
    }
    w.t -= dt;
    const pulse = 1 + Math.sin(gameT * 14) * 0.08, grow = Math.min(1, (3 - w.t) * 3);
    w.orb.scale.setScalar((0.4 + grow * 0.9) * pulse);
    w.halo.scale.setScalar((1.2 + grow * 5) * pulse); w.halo.material.rotation += dt * 3;
    for (let k = 0; k < 3; k++) {      // debris spiralling in
      const s = sparks[sparkIdx++ % sparks.length], a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 2;
      s.m.material = sparkMats.void; s.m.visible = true; s.g = 0; s.life = 0.45;
      s.m.position.set(p.x + Math.cos(a) * r, p.y + (Math.random() - .5) * 3, p.z + Math.sin(a) * r);
      s.v.copy(p).sub(s.m.position).multiplyScalar(2.1);
    }
    let any = false;
    for (const e of enemies) {
      if (e.dying) continue;
      const dx = p.x - e.pos.x, dz = p.z - e.pos.z, d = Math.hypot(dx, dz), dy = p.y - (e.y + 1);
      if (d > 8 || Math.abs(dy) > 5) continue;
      if (d > 0.3 && !NET.client) { const pull = (2 + 6 * (1 - d / 8)) * dt; moveEnt(e.pos, e.y, dx / d * Math.min(pull, d), dz / d * Math.min(pull, d), 0.38, 1.8 * e.sc); }
      if (d < 5) e.stunT = Math.max(e.stunT, 0.2);
      if (!w.ghost && Math.hypot(d, dy) < 2.6) { damageEnemy(e, 32 * dt, false, true); any = true; }
    }
    if (w.ghost && NET.dm && state.dead <= 0) { const dx = p.x - player.pos.x, dz = p.z - player.pos.z, d = Math.hypot(dx, dz); if (d < 8 && d > .3 && Math.abs(p.y - player.y - 1) < 5) { const q = (1.5 + 4 * (1 - d / 8)) * dt; moveEnt(player.pos, player.y, dx / d * q, dz / d * q, PR, BODY); } }
    if (any && hitSndT <= 0) hitFeedback(1);
    if (w.t <= 0) {
      w.alive = false; w.orb.visible = w.halo.visible = false;
      sfx('implode'); explode(p.clone(), 4.5, w.dmg, 0.3, w.ghost);
      if (state.over) return;
    }
  }
}
function clearExotics() {
  for (const a of [saws, seekers, wells]) for (const s of a) { s.alive = false; if (s.m) s.m.visible = false; if (s.orb) s.orb.visible = s.halo.visible = false; }
  for (const c of cryoPuffs) { c.life = 0; c.s.visible = false; }
  beams.length = 0; decals.length = 0; decIdx = 0;
}
const EXOTIC = { cryo: fireCryo, arc: fireArc, saw: fireSaw, seeker: fireSeekers, well: fireWell };

