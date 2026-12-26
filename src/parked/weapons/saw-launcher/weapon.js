// Blades that bounce off walls, floors and ceilings and cut through everything in the way
const saws = [];
function blades() {   // made the first time one flies
  const geo = forge([[new THREE.CylinderGeometry(.24, .24, .03, 16), [0, 0, 0], [0, 0, 0], 1, 0xdfe8ee, 0], ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return [new THREE.ConeGeometry(.06, .16, 3), [Math.cos(a) * .27, 0, Math.sin(a) * .27], [Math.PI / 2, 0, -a - .9], [1, 1, .3], 0xffb01e, 0]; })]);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .9, roughness: .15, emissive: 0xff8a10, emissiveIntensity: .9 });
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; m.add(halo(0xffa020, 1.2, 1.6, .6)); scene.add(m); saws.push({ m, v: new THREE.Vector3(), alive: false }); }
}
// ghost: somebody else's blade. It looks the same but does no damage from this browser
function fly(from, dir, dmg, ghost) {
  if (!saws.length) blades(); const s = saws.find(q => !q.alive); if (!s) return;
  s.m.position.copy(from); s.v.copy(dir).multiplyScalar(26);
  Object.assign(s, { alive: true, ghost, life: 3, bounce: 0, hits: new Map(), dmg, clink: 0 }); s.m.visible = true;
}

neonWeapon({
  order: 12, name: 'Saw Launcher', note: 'Blades that bounce',
  dmg: 75, mag: 6, reload: 1.8, rate: .45, kick: .035, unlock: 50,
  col: 0xffb01e, flash: 0xffe0a0, base: [.24, -.24, -.42], muzzleZ: -.27,
  pieces: (g, accent, N) => {
    box(g, .16, .1, .4, 0, 0, 0, N.olive);
    const blade = g.userData.blade = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .015, 12), N.steel); blade.position.set(0, .07, -.1); g.add(blade);
    box(g, .06, .13, .07, 0, -.11, .1, N.dark);
    box(g, .1, .04, .06, 0, 0, -.22, accent);
  },
  animate: (g, dt) => { g.userData.blade.rotation.y += dt * (state.fireCd > 0 ? 30 : 6); },
  sound: v => { thump(150, .5, .12); noise(2600, 900, .3, .1, 'bandpass', 0, 2); tone('sawtooth', 420 * v, 980, .26, .07); tone('triangle', 1680 * v, 1500, .3, .07, .02); },
  fire: wp => { aimDir(0, _dir); fly(spawnPoint(_dir, .7), _dir, wp.dmg, false); },
  launched: (from, dir) => fly(from.addScaledVector(dir, .7), dir, 0, true),
  step: dt => {
    for (const s of saws) {
      if (!s.alive) continue;
      const p = s.m.position, h = dt / 3;
      for (let k = 0; k < 3; k++) {
        for (const a of ['x', 'y', 'z']) {
          const old = p[a]; p[a] += s.v[a] * h;
          if (solidPoint(p.x, p.y, p.z)) { p[a] = old; s.v[a] = -s.v[a]; s.bounce++; burst(p, 'wall', 3, 5); if (s.clink <= 0) { sfx('clink'); s.clink = .06; } }
        }
        if (!s.ghost) for (const e of enemies) {
          if (e.dying || Math.abs(p.x - e.pos.x) > .6 || Math.abs(p.z - e.pos.z) > .6 || p.y < e.y || p.y > e.y + 2.05 * e.sc) continue;
          const last = s.hits.get(e); if (last !== undefined && gameT - last < .4) continue;
          s.hits.set(e, gameT);
          damageEnemy(e, s.dmg, p.y - e.y > 1.55 * e.sc); burst(p, 'flesh', 5); hitFeedback(1);
        }
      }
      s.clink -= dt; s.life -= dt; s.m.rotation.y += dt * 40;
      if (s.life <= 0 || s.bounce > 5) { s.alive = false; s.m.visible = false; burst(p, 'wall', 6, 6); }
    }
  },
  clear: () => { for (const s of saws) { s.alive = false; s.m.visible = false; } }
});
