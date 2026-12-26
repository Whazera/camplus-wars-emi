// ================= Deathmatch loadout =================
// Opens before every life. Every weapon shows all its numbers, worked out from the same table the game shoots with.
const PRIM = GUNS.map((g, i) => i).filter(i => GUNS[i].slot === 'a'), SECO = GUNS.map((g, i) => i).filter(i => GUNS[i].slot === 'b');
const load = { a: PRIM[0], b: SECO[0], open: false };
try { const v = (localStorage.getItem('duskyard-load') || '').split(',').map(Number); if (PRIM.includes(v[0])) load.a = v[0]; if (SECO.includes(v[1])) load.b = v[1]; } catch (e) {}
function killTime(g) { const n = Math.ceil(100 / (g.dmg * g.pellets)); return g.burst ? Math.floor((n - 1) / 3) * g.rate + (n - 1) % 3 * g.gap : (n - 1) * g.rate; }
const STATS = [   // label, text, size of the bar (bigger is better), tooltip
  ['Damage', g => g.pellets > 1 ? `${g.pellets} × ${g.dmg}` : g.dmg, g => g.dmg * g.pellets, 'Health lost per shot to the body, out of 100'],
  ['Headshot', g => { const h = Math.round(g.dmg * g.head); return g.pellets > 1 ? `${g.pellets} × ${h}` : h; }, g => Math.min(110, g.dmg * g.pellets * g.head), 'Health lost per shot to the head. 100 or more kills at once'],
  ['Shots / min', g => Math.round(60 / (g.burst ? g.rate / 3 : g.rate)), g => 60 / (g.burst ? g.rate / 3 : g.rate), 'Fastest rate of fire'],
  ['Kill time', g => { const t = killTime(g); return t ? t.toFixed(2) + ' s' : '1 shot'; }, g => 1.4 - killTime(g), 'First to last body shot, if every one hits within full-damage range'],
  ['Magazine', g => g.mag, g => Math.min(80, g.mag), 'Rounds before you reload'],
  ['Reload', g => g.reload.toFixed(1) + ' s', g => 5 - g.reload, 'Time to reload'],
  ['Range', g => g.fall[0] >= 100 ? 'Any' : g.fall[0] + ' m', g => Math.min(70, g.fall[0]), 'Full damage up to this distance, then it drops'],
  ['Spread', g => g.zoom ? 'None' : (Math.atan((g.zoom ? .0008 : g.ads ? g.spread / 2 : g.spread) / 2) * 114.6).toFixed(1) + '°', g => 6 - Math.atan((g.zoom ? .0008 : g.ads ? g.spread / 2 : g.spread) / 2) * 114.6, 'Width of the cone your shots land in, while aiming where the weapon can'],
  ['Recoil', g => g.kick < .008 ? 'Low' : g.kick < .025 ? 'Medium' : g.kick < .045 ? 'High' : 'Heavy', g => .07 - g.kick, 'How hard it kicks'],
  ['Speed', g => Math.round(g.move * 100) + '%', g => g.move - .55, 'How fast you move with it']];
const gunPics = [];
function takeGunPics() {
  const w = 220, h = 70, S = 2, sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 20), rt = new THREE.WebGLRenderTarget(w * S, h * S), buf = new Uint8Array(w * h * S * S * 4); sc.environment = saved[0].env; sc.add(new THREE.HemisphereLight(0xffffff, 0xa09aa0, 1.7)); const k = new THREE.DirectionalLight(0xfff4e6, 2.4); k.position.set(3, 4, 1); sc.add(k);
  const c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(); renderer.setClearColor(0, 0);
  for (const i of [...PRIM, ...SECO]) {
    const g = worldGun(i); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); if (GUNS[i].twin) { g.children[1].position.set(0, -.03, .3); g.children[0].position.x = 0; } sc.add(g); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), L = Math.max((b.max.z - b.min.z) * 1.06, (b.max.y - b.min.y) * 1.08 * w / h, GUNS[i].twin ? .7 : GUNS[i].slot === 'a' ? .95 : .6); cam.left = -L / 2; cam.right = L / 2; cam.top = L / 2 * h / w; cam.bottom = -cam.top; cam.updateProjectionMatrix(); cam.position.set(5, c.y, c.z); cam.lookAt(0, c.y, c.z);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, w * S, h * S, buf); const big = document.createElement('canvas'), cv = document.createElement('canvas'); big.width = w * S; big.height = h * S; cv.width = w; cv.height = h; big.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf), w * S, h * S), 0, 0); const x = cv.getContext('2d'); x.translate(0, h); x.scale(1, -1); x.drawImage(big, 0, 0, w, h); gunPics[i] = cv.toDataURL(); sc.remove(g);
  }
  renderer.setRenderTarget(null); renderer.setClearColor(c0, a0); rt.dispose(); buildLoadout();
}
function buildLoadout() {
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const max = STATS.map(s => Math.max(...[...PRIM, ...SECO].map(i => s[2](GUNS[i]))));
  const fill = (el, ids, slot, title, first) => {
    const head = mk('div', 'lhd'); head.append(mk('h3', '', title), ...STATS.map(s => { const q = mk('span', '', s[0]); q.title = s[3]; return q; })); el.replaceChildren(head);
    ids.forEach((i, n) => {
      const g = GUNS[i], b = mk('button', 'gun'); b.type = 'button'; b.dataset.gun = i; b.dataset.slot = slot; const im = new Image(); im.alt = ''; if (gunPics[i]) im.src = gunPics[i];
      const nm = mk('div', 'gname'); const t = mk('strong', '', g.name); const kb = mk('kbd', '', (first + n) % 10); t.prepend(kb); nm.append(t, mk('small', '', g.note)); b.append(im, nm);
      STATS.forEach((s, k) => { const c = mk('span', 'st'); c.dataset.l = s[0]; const v = mk('b', '', s[1](g)), bar = mk('i'), f = mk('u'); f.style.width = Math.max(4, s[2](g) / max[k] * 100) + '%'; if (s[2](g) >= max[k] * .999) c.classList.add('best'); bar.append(f); c.append(v, bar); b.append(c); }); el.append(b);
    });
  };
  fill($('loA'), PRIM, 'a', 'Primary', 1); fill($('loB'), SECO, 'b', 'Secondary', 8); markLoadout();
}
let loKey = '';
function markLoadout() {
  document.querySelectorAll('#loadout .gun').forEach(b => b.setAttribute('aria-pressed', +b.dataset.gun === load[b.dataset.slot]));
  const alive = state.dead <= 0, wait = Math.ceil(Math.max(0, state.dead - .01)), b = $('deploy'), t = NET.winT > 0 ? 'Next round soon' : alive ? 'Save' : wait > 0 ? `Ready in ${wait}` : 'Deploy', n = alive ? 'You get these the next time you come back.' : `${GUNS[load.a].name} and ${GUNS[load.b].name}. Press 1 and 2 in the game to switch between them, and 3 for your knife.`;
  const k = [t, n].join(); if (k === loKey) return; loKey = k; b.textContent = t; b.disabled = !alive && (wait > 0 || NET.winT > 0); $('loNote').textContent = n;
}
function pickGun(slot, i) { load[slot] = i; try { localStorage.setItem('duskyard-load', load.a + ',' + load.b); } catch (e) {} sfx('swap'); loKey = ''; markLoadout(); }
function openLoadout() {
  load.open = true; loKey = ''; mouseDown = aimDown = false; state.running = false; if (chatUI.open) closeChat(); ui.overlay.classList.add('hidden'); $('loadout').classList.remove('hidden'); markLoadout();
  drawBots(); $('loWho').textContent = state.dead > 0 && state.dead !== .001 ? load.who || '' : '';
  if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); const q = document.querySelector('#loA .gun[aria-pressed=true]'); if (q && pad.mode !== 'pad') q.focus({ preventScroll: true });
}
function closeLoadout() { load.open = false; $('loadout').classList.add('hidden'); }
function deploy() {
  if (!load.open || $('deploy').disabled) return; closeLoadout(); if (state.dead > 0) respawn(); pauseCard(); ui.overlay.classList.remove('hidden');   // the card steps aside once the mouse is captured
  if (pad.mode === 'pad') startWithPad(); else requestLock();
}
$('loadout').addEventListener('click', e => {
  if (e.target.closest('button')) { initAudio(); if (actx && actx.state === 'suspended') actx.resume(); }
  const g = e.target.closest('.gun'); if (g) { pickGun(g.dataset.slot, +g.dataset.gun); return; }
  if (e.target.closest('#deploy')) deploy(); else if (e.target.closest('#loMenu')) { closeLoadout(); pauseCard(); ui.overlay.classList.remove('hidden'); }
});
$('loadout').addEventListener('dblclick', e => { if (e.target.closest('.gun')) deploy(); });
document.addEventListener('keydown', e => {
  if (!load.open || (e.target && e.target.tagName === 'INPUT')) return; const m = /^Digit(\d)$/.exec(e.code);
  if (m) { const n = +m[1] || 10; if (n <= PRIM.length) pickGun('a', PRIM[n - 1]); else if (SECO[n - 8] !== undefined) pickGun('b', SECO[n - 8]); e.preventDefault(); }
  else if (e.code === 'Enter' || e.code === 'Space') { if (e.target && e.target.id === 'loMenu') return; e.preventDefault(); deploy(); }
  else if (/^Arrow(Up|Down)$/.test(e.code)) { const d = e.code === 'ArrowDown' ? 1 : -1, all = [...document.querySelectorAll('#loadout .gun')], k = all.indexOf(document.activeElement); const q = all[(k + d + all.length) % all.length]; q.focus(); e.preventDefault(); }
});
function padLoadout(hit) { const step = (slot, ids, d) => pickGun(slot, ids[(ids.indexOf(load[slot]) + d + ids.length) % ids.length]); if (hit(13)) step('a', PRIM, 1); if (hit(12)) step('a', PRIM, -1); if (hit(15)) step('b', SECO, 1); if (hit(14)) step('b', SECO, -1); if (hit(0)) deploy(); }

