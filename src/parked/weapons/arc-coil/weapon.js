// Lightning that jumps from one target to the next
const CORE = hot(0x7fe8ff, 5), EDGE = hot(0x3f8cff, 2.4);
function bolt(a, b) {
  const n = Math.max(3, Math.ceil(a.distanceTo(b) / 1.0));
  for (let pass = 0; pass < 3; pass++) {
    let px = a.x, py = a.y, pz = a.z;
    for (let k = 1; k <= n; k++) {
      const t = k / n, j = k === n ? 0 : pass ? 0.75 : 0.35;
      const x = a.x + (b.x - a.x) * t + (Math.random() - .5) * j, y = a.y + (b.y - a.y) * t + (Math.random() - .5) * j, z = a.z + (b.z - a.z) * t + (Math.random() - .5) * j;
      beam(px, py, pz, x, y, z, pass ? .014 : .038, pass ? EDGE : CORE, .13);
      px = x; py = y; pz = z;
    }
  }
}

neonWeapon({
  order: 13, name: 'Arc Coil', note: 'Jumps between targets',
  dmg: 24, mag: 40, reload: 1.6, rate: .12, auto: true,
  spread: .004, kick: .006, unlock: 84, reach: 32, grip: .1,
  col: 0x7ff4ff, flash: 0x9fe8ff, base: [.24, -.22, -.44], muzzleZ: -.6,
  pieces: (g, accent, N) => {
    const copper = new THREE.MeshStandardMaterial({ color: 0xe08040, roughness: .25, metalness: .95 }), glow = new THREE.MeshBasicMaterial({ color: hot(0x9fe8ff, 3), fog: false });
    box(g, .1, .12, .34, 0, 0, .05, N.dark);
    cyl(g, .025, .4, 0, .02, -.3, N.steel);
    for (let k = 0; k < 4; k++) cyl(g, .06, .03, 0, .02, -.18 - k * .07, copper, 10);
    box(g, .015, .015, .12, .04, .02, -.53, glow);
    box(g, .015, .015, .12, -.04, .02, -.53, glow);
    box(g, .06, .13, .07, 0, -.12, .12, N.dark);
  },
  sound: v => { noise(5200, 1400, .5, .09, 'bandpass', 0, 3); tone('sawtooth', 1300 * v, 170, .11, .2); tone('square', 88, 60, .1, .1); noise(8000, 5000, .08, .05, 'highpass', .03); },
  fire: wp => {
    aimDir(wp.spread, _dir);
    const o = camera.position, tWall = rayWorld(o, _dir, 32);
    let best = null, bt = tWall;
    for (const e of enemies) {
      if (e.dying) continue;
      _mn.set(e.pos.x - .5, e.y, e.pos.z - .5); _mx.set(e.pos.x + .5, e.y + 2.05 * e.sc, e.pos.z + .5);
      const t = rayAABB(o, _dir, _mn, _mx);
      if (t !== null && t < bt) { bt = t; best = e; }
    }
    const end = o.clone().addScaledVector(_dir, bt); bolt(muzzlePos().clone(), end);
    if (!best) { if (tWall < 32) burst(end, 'arc', 3, 4); return 0; }
    const struck = new Set([best]); let cur = best, dmg = wp.dmg;
    best.stunT = Math.max(best.stunT, .15); reportFx(best, 0, .15);
    damageEnemy(best, dmg, false); burst(end, 'arc', 4, 4);
    for (let c = 0; c < 3; c++) {
      const cp = chest(cur); let nx = null, nd = 7.5;
      for (const e of enemies) {
        if (e.dying || struck.has(e)) continue;
        const ep = chest(e), d = cp.distanceTo(ep);
        if (d < nd && segLOS(cp.x, cp.y, cp.z, ep.x, ep.y, ep.z)) { nd = d; nx = e; }
      }
      if (!nx) break;
      const np = chest(nx); bolt(cp, np);
      dmg *= .8; nx.stunT = Math.max(nx.stunT, .15); reportFx(nx, 0, .15);
      damageEnemy(nx, dmg, false); burst(np, 'arc', 3, 4);
      struck.add(nx); cur = nx;
    }
    return 1;
  },
  seen: (from, to, dir, wp) => { barrelFlash(from, dir, wp); bolt(from, to); }
});
