// ================= UI =================
const $ = id => document.getElementById(id);
// heroes, guns and maps are photographed beforehand by "npm run pictures"; the page says where each picture is
const PICS = window.PICS || {};
function picture(name, later) { if (!PICS[name]) return null; const m = new Image(); m.alt = ''; if (later) m.loading = 'lazy'; m.decoding = 'sync'; m.src = PICS[name]; return m; }
const ui = { run: $('runTag'), hp: $('hpNum'), hpfill: $('hpfill'), ammo: $('ammoNum'), mag: $('magNum'), reload: $('reloadTxt'), wname: $('wname'), slots: $('slots'), next: $('nextTxt'), wave: $('waveNum'), score: $('scoreNum'), kills: $('killNum'), fps: $('fps'), vig: $('vignette'), hit: $('hitmark'), banner: $('banner'), overlay: $('overlay'), card: $('card'), scope: $('scope'), cross: $('cross'), gren: $('grenNum'), smoke: $('smokeNum'), gGren: $('gGren'), gSmoke: $('gSmoke'), med: $('medNum'), gMed: $('gMed') };
let slotKey = '';
function drawSlots() {
  const list = NET.dm ? state.arms : [...LADDER, KNIFE], k = [list.join(), state.arms.length, state.cur].join('|'); if (k === slotKey) return; slotKey = k;
  ui.slots.replaceChildren(...list.map((g, i) => { const e = document.createElement('span'); e.textContent = !NET.dm && g === KNIFE ? 'V' : KEYLBL[i] || ''; e.className = g === state.cur ? 'cur' : state.arms.includes(g) ? 'open' : ''; return e; }));
}
let hitT = 0, bannerT = 0;
function showBanner(txt, sub) { if (/^Wave \d/.test(txt)) sfx('wave'); else if (txt === 'Wave cleared') sfx('clear'); ui.banner.innerHTML = txt + (sub ? `<small>${sub}</small>` : ''); ui.banner.style.opacity = 1; bannerT = 1.8; }
// writes to the page only when the value is new: even an equal one can make a browser lay the page out again
function setCss(el, k, v) { const c = el.cssNow || (el.cssNow = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } }
let hudGun = -1;
function updateHUD() {
  const wp = GUNS[state.cur];
  ui.hp.textContent = Math.max(0, Math.ceil(player.hp));
  ui.hpfill.style.width = Math.max(0, player.hp / maxHp() * 100) + '%';
  ui.hpfill.classList.toggle('low', player.hp <= 30);
  ui.ammo.textContent = wp.melee ? '' : freeAmmo() ? '∞' : state.ammo[state.cur];
  ui.mag.textContent = wp.melee ? '' : ' / ' + wp.mag;
  ui.wname.textContent = wp.name; drawAmmo(state.ammo[state.cur], wp.mag, GUNGLOW[state.cur]); if (hudGun !== state.cur) { hudGun = state.cur; document.documentElement.style.setProperty('--gun', '#' + GUNGLOW[state.cur].toString(16).padStart(6, '0')); }
  ui.reload.textContent = state.reloading > 0 ? 'Reloading' : (state.ammo[state.cur] === 0 ? 'Press R' : '');
  drawSlots();
  const nx = LADDER[state.unlocked + 1], left = nx !== undefined ? GUNS[nx].unlock - state.kills : 0, other = state.arms.filter(g => g !== state.cur);
  ui.next.textContent = NET.dm ? other.map(g => `${state.arms.indexOf(g) + 1}: ${GUNS[g].name}`).join('\u2002') : nx !== undefined ? `${GUNS[nx].name} in ${left} ${left === 1 ? 'kill' : 'kills'}` : 'Full arsenal';
  ui.wave.textContent = NET.dm ? NET.round : state.wave; ui.score.textContent = NET.dm ? NET.deaths : state.score; ui.kills.textContent = NET.dm ? NET.kills : state.kills;
  ui.gGren.style.display = ui.gSmoke.style.display = NET.dm && NET.on ? 'none' : '';
  ui.gren.textContent = state.gren; ui.smoke.textContent = state.smoke;
  ui.gGren.classList.toggle('empty', state.gren === 0); ui.gSmoke.classList.toggle('empty', state.smoke === 0);
  ui.med.textContent = state.med; ui.gMed.classList.toggle('empty', state.med === 0);
}

const mm = $('minimap'), mctx = mm.getContext('2d');
let mmBase = null;
function drawBase(V, Q = 126) {
  const cv = document.createElement('canvas'); cv.width = cv.height = Q;
  const g = cv.getContext('2d'), s = Q / V.size;
  g.fillStyle = 'rgba(3,16,20,.72)'; g.fillRect(0, 0, Q, Q);
  for (let i = 0; i < N; i++) {
    if (ZONE[i] === ZN.out && MLO[i] !== M.fence) continue;
    let top = LO[i], mt = MLO[i];
    if (has(S1T[i]) && S1T[i] > top) { top = S1T[i]; mt = M1[i]; }
    if (has(S2T[i]) && S2T[i] > top) { top = S2T[i]; mt = M2[i]; }
    let c = null;
    if (LO[i] < -0.5 && !has(S1B[i])) c = 'rgba(47,240,220,.55)';
    else if (RMP[i]) c = 'rgba(170,170,160,.55)';
    else if (top <= 0.05) c = null;
    else if (mt === M.container) c = 'rgba(60,150,165,.8)';
    else if (mt === M.crate || mt === M.barrier) c = 'rgba(255,178,30,.55)';
    else if (mt === M.siding) c = top > 5 ? 'rgba(255,205,110,.9)' : 'rgba(230,170,90,.75)';
    else if (mt === M.hedge) c = 'rgba(110,190,110,.7)';
    else if (mt === M.none) c = 'rgba(255,110,80,.85)';
    else if (mt === M.brick) c = top > 8.5 ? 'rgba(255,70,120,.75)' : 'rgba(190,60,90,.7)';
    else if (mt === M.metal || mt === M.roof) c = top > 8.5 ? 'rgba(120,205,210,.8)' : 'rgba(80,130,140,.75)';
    else c = `rgba(170,215,220,${0.3 + Math.min(1, top / 10) * 0.45})`;
    if (c) { g.fillStyle = c; g.fillRect((i % W - V.x0) * s, (((i / W) | 0) - V.z0) * s, s + .3, s + .3); }
  }
  g.fillStyle = 'rgba(225,240,240,.75)'; for (const R of RAILS) if (R.solid && R.y1 - R.y0 > 2) g.fillRect((R.x0 / CELL - V.x0) * s, (R.z0 / CELL - V.z0) * s, Math.max(1, (R.x1 - R.x0) / CELL * s), Math.max(1, (R.z1 - R.z0) / CELL * s));
  return cv;
}
function drawMinimap() {
  const V = MAPS[curMap].view, s = 126 / (V.size * CELL);
  mctx.clearRect(0, 0, 126, 126); if (mmBase) mctx.drawImage(mmBase, 0, 0);
  mctx.save(); mctx.translate(-V.x0 * CELL * s, -V.z0 * CELL * s);
  for (const c of clouds) if (c.life > 0) { mctx.fillStyle = c.tox ? 'rgba(170,205,50,.6)' : 'rgba(200,205,212,.5)'; mctx.beginPath(); mctx.arc(c.x * s, c.z * s, c.r * s, 0, 7); mctx.fill(); }
  mctx.lineWidth = 1.2;
  if (NET.coop) for (const p of mates()) if (!p.dead) { mctx.fillStyle = hexs(PCOL[p.col]); mctx.beginPath(); mctx.arc(p.pos.x * s, p.pos.z * s, 3.4, 0, 7); mctx.fill(); }
  for (const e of enemies) {
    if (e.dying || e.isPlayer) continue;
    mctx.fillStyle = mctx.strokeStyle = e.type === 'grunt' ? '#ff2f4e' : '#ffb01e';
    if (Math.abs(e.y - player.y) < 2) mctx.fillRect(e.pos.x * s - 2, e.pos.z * s - 2, 4, 4); else mctx.strokeRect(e.pos.x * s - 2, e.pos.z * s - 2, 4, 4);   // hollow = other floor
  }
  drawUav(s);
  for (const p of pickups) { mctx.fillStyle = p.kind === 'medkit' ? '#ff6b5b' : '#d8dce2'; mctx.fillRect(p.m.position.x * s - 1.5, p.m.position.z * s - 1.5, 3, 3); }
  mctx.save(); mctx.translate(player.pos.x * s, player.pos.z * s); mctx.rotate(-player.yaw);
  mctx.fillStyle = '#d8ff3a'; mctx.beginPath(); mctx.moveTo(0, -5); mctx.lineTo(3.5, 4); mctx.lineTo(-3.5, 4); mctx.fill();
  mctx.restore(); mctx.restore();
}

