// ================= Deathmatch loadout =================
// Opens before every life. Every weapon shows all its numbers, worked out from the same table the game shoots with.
const load = { a: PRIM[0], b: SECO[0], open: false };   // your primary and your secondary
{ const old = n => () => (localStorage.getItem('duskyard-load') || '').split(',')[n], a = chosen('camplus-primary', GUNS, old(0)), b = chosen('camplus-secondary', GUNS, old(1)); if (PRIM.includes(a)) load.a = a; if (SECO.includes(b)) load.b = b; }
function killTime(g) { const n = Math.ceil(100 / (g.dmg * g.pellets)); return g.burst ? Math.floor((n - 1) / g.burst) * g.rate + (n - 1) % g.burst * g.gap : (n - 1) * g.rate; }
const STATS = [   // label, text, size of the bar (bigger is better), tooltip
  ['Damage', g => g.pellets > 1 ? `${g.pellets} × ${g.dmg}` : g.dmg, g => g.dmg * g.pellets, 'Health lost per shot to the body, out of 100'],
  ['Headshot', g => { const h = Math.round(g.dmg * g.head); return g.pellets > 1 ? `${g.pellets} × ${h}` : h; }, g => Math.min(110, g.dmg * g.pellets * g.head), 'Health lost per shot to the head. 100 or more kills at once'],
  ['Shots / min', g => Math.round(60 / (g.burst ? g.rate / g.burst : g.rate)), g => 60 / (g.burst ? g.rate / g.burst : g.rate), 'Fastest rate of fire'],
  ['Kill time', g => { const t = killTime(g); return t ? t.toFixed(2) + ' s' : '1 shot'; }, g => 1.4 - killTime(g), 'First to last body shot, if every one hits within full-damage range'],
  ['Magazine', g => g.mag, g => Math.min(80, g.mag), 'Rounds before you reload'],
  ['Reload', g => g.reload.toFixed(1) + ' s', g => 5 - g.reload, 'Time to reload'],
  ['Range', g => g.fall[0] >= 100 ? 'Any' : g.fall[0] + ' m', g => Math.min(70, g.fall[0]), 'Full damage up to this distance, then it drops'],
  ['Spread', g => g.zoom ? 'None' : (Math.atan((g.zoom ? .0008 : g.ads ? g.spread / 2 : g.spread) / 2) * 114.6).toFixed(1) + '°', g => 6 - Math.atan((g.zoom ? .0008 : g.ads ? g.spread / 2 : g.spread) / 2) * 114.6, 'Width of the cone your shots land in, while aiming where the weapon can'],
  ['Recoil', g => g.kick < .008 ? 'Low' : g.kick < .025 ? 'Medium' : g.kick < .045 ? 'High' : 'Heavy', g => .07 - g.kick, 'How hard it kicks'],
  ['Speed', g => Math.round(g.move * 100) + '%', g => g.move - .55, 'How fast you move with it']];
function buildLoadout() {
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const max = STATS.map(s => Math.max(...[...PRIM, ...SECO].map(i => s[2](GUNS[i]))));
  const fill = (el, ids, slot, title, first) => {
    const head = mk('div', 'lhd'); head.append(mk('h3', '', title), ...STATS.map(s => { const q = mk('span', '', s[0]); q.title = s[3]; return q; })); el.replaceChildren(head);
    ids.forEach((i, n) => {
      const g = GUNS[i], b = mk('button', 'gun'); b.type = 'button'; b.dataset.gun = i; b.dataset.slot = slot; const im = picture(g.folder, true) || new Image();
      const nm = mk('div', 'gname'); const t = mk('strong', '', g.name); if (first + n <= 10) t.prepend(mk('kbd', '', (first + n) % 10)); nm.append(t, mk('small', '', g.note)); b.append(im, nm);
      STATS.forEach((s, k) => { const c = mk('span', 'st'); c.dataset.l = s[0]; const v = mk('b', '', s[1](g)), bar = mk('i'), f = mk('u'); f.style.width = Math.max(4, s[2](g) / max[k] * 100) + '%'; if (s[2](g) >= max[k] * .999) c.classList.add('best'); bar.append(f); c.append(v, bar); b.append(c); }); el.append(b);
    });
  };
  fill($('loA'), PRIM, 'a', 'Primary', 1); fill($('loB'), SECO, 'b', 'Secondary', PRIM.length + 1); markLoadout();
}
let loKey = '';
function markLoadout() {
  document.querySelectorAll('#loadout .gun').forEach(b => b.setAttribute('aria-pressed', +b.dataset.gun === load[b.dataset.slot]));
  const alive = state.dead <= 0, wait = Math.ceil(Math.max(0, state.dead - .01)), b = $('deploy'), t = NET.winT > 0 ? 'Next round soon' : alive ? 'Save' : wait > 0 ? `Ready in ${wait}` : 'Deploy', n = alive ? 'You get these the next time you come back.' : `${GUNS[load.a].name} and ${GUNS[load.b].name}. Press 1 and 2 in the game to switch between them, and 3 for your knife.`;
  const k = [t, n].join(); if (k === loKey) return; loKey = k; b.textContent = t; b.disabled = !alive && (wait > 0 || NET.winT > 0); $('loNote').textContent = n;
}
function pickGun(slot, i) { load[slot] = i; choose(slot === 'a' ? 'camplus-primary' : 'camplus-secondary', GUNS[i].id); sfx('swap'); loKey = ''; markLoadout(); }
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
  if (m) { const n = (+m[1] || 10) - 1, k = n - PRIM.length; if (k < 0) pickGun('a', PRIM[n]); else if (k < SECO.length) pickGun('b', SECO[k]); e.preventDefault(); }
  else if (e.code === 'Enter' || e.code === 'Space') { if (e.target && e.target.id === 'loMenu') return; e.preventDefault(); deploy(); }
  else if (/^Arrow(Up|Down)$/.test(e.code)) { const d = e.code === 'ArrowDown' ? 1 : -1, all = [...document.querySelectorAll('#loadout .gun')], k = all.indexOf(document.activeElement); const q = all[(k + d + all.length) % all.length]; q.focus(); e.preventDefault(); }
});
function padLoadout(hit) { const step = (slot, ids, d) => pickGun(slot, ids[(ids.indexOf(load[slot]) + d + ids.length) % ids.length]); if (hit(13)) step('a', PRIM, 1); if (hit(12)) step('a', PRIM, -1); if (hit(15)) step('b', SECO, 1); if (hit(14)) step('b', SECO, -1); if (hit(0)) deploy(); }

