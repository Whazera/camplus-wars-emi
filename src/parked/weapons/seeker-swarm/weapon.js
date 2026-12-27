// Six micro-missiles that hunt whoever is nearest
const seekers = [];
function swarm() {   // made the first time they fly
  const geo = new THREE.CylinderGeometry(.045, .06, .32, 6); geo.rotateX(Math.PI / 2); const mat = new THREE.MeshBasicMaterial({ color: hot(0xff9a30, 3) });
  for (let i = 0; i < 42; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; m.add(halo(0xff6a20, 1.8, 1.1)); scene.add(m); seekers.push({ m, v: new THREE.Vector3(), alive: false }); }
}
function release(k, from, dir, up, more) {   // the k-th of the six
  if (!seekers.length) swarm(); const s = seekers.find(q => !q.alive); if (!s) return;
  const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  s.m.position.copy(from); s.v.copy(dir).multiplyScalar(11).addScaledVector(side, (k - 2.5) * 2.2); s.v.y += up;
  Object.assign(s, { alive: true, life: 4, arm: .12, trail: 0 }, more); s.m.visible = true;
}

neonWeapon({
  order: 14, name: 'Seeker Swarm', note: 'Six rockets that hunt',
  dmg: 45, mag: 3, reload: 2.2, rate: .8, kick: .04, xhair: .05, unlock: 124,
  col: 0xff8a2c, flash: 0xffa040, base: [.26, -.25, -.44], muzzleZ: -.24,
  pieces: (g, accent, N) => {
    box(g, .2, .16, .36, 0, 0, 0, N.dark);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) cyl(g, .025, .06, (c - 1) * .06, (r - .5) * .06, -.2, accent, 8);
    box(g, .05, .13, .07, 0, -.14, .08, N.dark);
    box(g, .03, .04, .1, .07, .1, 0, N.mid);
  },
  sound: () => { for (let k = 0; k < 4; k++) { thump(210 - k * 14, .26, .08, k * .055); noise(900, 3600, .17, .2, 'bandpass', k * .055, 1.2); } },
  fire: wp => {
    aimDir(0, _dir);
    const o = camera.position, start = spawnPoint(_dir, .8);
    const prey = enemies.filter(e => {
      if (e.dying) return false;
      const c = chest(e), L = c.distanceTo(o);
      return L < 45 && c.clone().sub(o).normalize().dot(_dir) > .5 && segLOS(o.x, o.y, o.z, c.x, c.y, c.z);
    }).sort((a, b) => chest(a).distanceTo(o) - chest(b).distanceTo(o));
    for (let k = 0; k < 6; k++) release(k, start, _dir, 2 + Math.random() * 2, { ghost: false, target: prey.length ? prey[k % prey.length] : null, dmg: wp.dmg, reT: 0 });
  },
  launched: (from, dir) => { from.addScaledVector(dir, .8); for (let k = 0; k < 6; k++) release(k, from, dir, 3, { ghost: true, target: null, dmg: 0, reT: .1 }); },
  step: dt => {
    for (const s of seekers) {
      if (!s.alive) continue;
      const p = s.m.position;
      s.reT -= dt;
      if ((!s.target || s.target.dying) && s.reT <= 0) { s.target = nearestEnemy(p, 40); s.reT = .25; }
      if (s.target && !s.target.dying) s.v.lerp(chest(s.target).sub(p).normalize().multiplyScalar(22), Math.min(1, dt * 3.5)); else s.v.multiplyScalar(1 + dt * .5);
      p.addScaledVector(s.v, dt);
      s.m.lookAt(_tmp.copy(p).add(s.v));
      s.trail -= dt; if (s.trail <= 0) { burst(p, 'fire', 1, .8); s.trail = .035; }
      s.arm -= dt; s.life -= dt;
      let boom = s.life <= 0 || solidPoint(p.x, p.y, p.z);
      if (s.ghost && NET.dm && s.arm <= 0 && nearMe(p, .8)) boom = true;
      if (!boom && s.arm <= 0) boom = enemies.some(e => !e.dying && chest(e).distanceTo(p) < .85);
      if (boom) { s.alive = false; s.m.visible = false; p.addScaledVector(s.v, -dt); miniBoom(p, 2.4, s.dmg, s.ghost); if (state.over) return; }
    }
  },
  clear: () => { for (const s of seekers) { s.alive = false; s.m.visible = false; } }
});
