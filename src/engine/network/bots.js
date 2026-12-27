// ================= Bots (deathmatch) =================
// The player who has been in the deathmatch longest runs every bot; to everyone, that player included, a bot is just one
// more entry in NET.peers, so bodies, radar, scoreboard and every weapon and ability treat it like a person. What a bot does
// travels as an event wrapped with its id ('B'). If that player leaves, the next one picks the bots up where they are.
const BOT_MAX = 7, BOT_LV = [
  { n: 'Easy', aim: .082, react: .8, turn: 3, dmg: .6, speed: .8, on: .5, off: 1, ab: .3, view: 32, strafe: .35, head: .3, fov: 1.05 },
  { n: 'Medium', aim: .05, react: .45, turn: 6, dmg: .85, speed: .94, on: .8, off: .5, ab: .8, view: 48, strafe: .75, head: .7, fov: 1.5 },
  { n: 'Hard', aim: .024, react: .22, turn: 11, dmg: 1, speed: 1.05, on: 1.5, off: .22, ab: 2, view: 70, strafe: 1, head: 1, fov: 2.1 }];
const BOT = { mine: false, sims: new Map(), key: '', turn: 0, src: null };
const myBot = id => BOT.mine && BOT.sims.has(id), gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;
const PREF = GUNS.map(g => g.fall ? g.zoom ? 30 : Math.max(5, Math.min(18, g.fall[0] * .6)) : 12);
function botPeer(id, ch, lv, col) {
  const p = { id, bot: true, pos: { x: 60, z: 46 }, y: 0, yaw: 0, nyaw: 0, pitch: 0, vx: 0, vz: 0, nx: 60, ny: 0, nz: 46, col, n: '', g: 'dm', wp: 0, hp: 100, seq: 0, shots: -1, ch, lv, mp: curMap, sp: false, pc: -1, pcN: 0, chat: 0, t0: 1e14, rd: 0, k: 0, d: 0, at: performance.now(), live: true, dead: true, safe: false, menu: false, src: new Set(), q: 0, v: 0, sees: [], blind: 0, told: 0, heard: false, ts: 0, ping: 0, pings: [] };
  p.tg = { pos: p.pos, y: 0, crouch: 0, peer: id, ground: false }; NET.peers.set(id, p); return p;
}
// one bot on the wire: [number, character, level, colour, x, y, z, yaw, pitch, health, weapon, shots, flags, special, Picci's shots, kills, deaths]
function botRead(a) {
  const id = 'bot' + (num(a[0], 1, BOT_MAX) | 0), ch = Math.max(0, placeOf(CHARS, a[1])), lv = num(a[2], 0, 2) | 0, col = num(a[3], 0, 7) | 0, now = performance.now();
  let p = NET.peers.get(id); if (p && (p.ch !== ch || p.col !== col)) { dropBody(p); p.ch = ch; p.col = col; } if (!p) p = botPeer(id, ch, lv, col); p.lv = lv;
  const x = num(a[4], 200, 11800) / 100, y = num(a[5], -500, 3000) / 100, z = num(a[6], 200, 11800) / 100, dt = Math.max(.016, (now - p.at) / 1000), jump = Math.hypot(x - p.nx, z - p.nz) > 6; p.at = now;
  const q = Math.min(1, dt * 12); p.vx += ((jump ? 0 : Math.max(-16, Math.min(16, (x - p.nx) / dt))) - p.vx) * q; p.vz += ((jump ? 0 : Math.max(-16, Math.min(16, (z - p.nz) / dt))) - p.vz) * q;
  p.nx = x; p.ny = y; p.nz = z; if (jump) { p.pos.x = x; p.pos.z = z; p.y = y; p.vx = p.vz = 0; }
  p.nyaw = num(a[7], -1e6, 1e6) / 100; p.pitch = num(a[8], -160, 160) / 100; p.hp = num(a[9], 0, 140); p.wp = gunAt(a[10]);
  const sh = num(a[11], 0, 1e9); if (p.shots >= 0 && sh > p.shots) p.burst = Math.min(3, sh - p.shots); p.shots = sh;
  const f = num(a[12], 0, 511) | 0; p.daz = !!(f & 256); p.dead = !!(f & 2); p.safe = !!(f & 8); p.rotor = !!(f & 16); p.rush = !!(f & 32); p.vape = !!(f & 64); p.deaf = !!(f & 128); p.sp = a[13] === 1; const pc = num(a[14], 0, 1e9); if (p.pc >= 0 && pc > p.pc) p.pcN = Math.min(3, pc - p.pc); p.pc = pc; p.k = num(a[15], 0, 9999) | 0; p.d = num(a[16], 0, 9999) | 0; p.tu = tuRead(a[17]);
  p.live = true; p.g = 'dm'; p.rd = NET.round; return p;
}
const botOut = b => [b.n, CHARS[b.ch].id, b.lv, b.col, ...[b.pos.x, b.y, b.pos.z, b.yaw, b.pitch].map(v => Math.round(v * 100)), Math.max(0, Math.ceil(b.hp)), GUNS[b.kn > 0 ? KNIFE : b.wp].id, b.shots, (b.dead > 0 ? 2 : 0) | (b.safe > 0 ? 8 : 0) | (b.rotor > 0 ? 16 : 0) | (b.rush > 0 ? 32 : 0) | (b.vape > 0 ? 64 : 0) | (b.deaf > 0 ? 128 : 0) | (b.daz > 0 ? 256 : 0), b.spT > 0 && ((b.ch !== 0 && b.ch !== 4) || b.pol > 0) ? 1 : 0, b.pc, b.k, b.d, ...(b.ch === SCHINO && b.spT > 0 && b.tur ? [tuOut(b.tur)] : [])];
const botRows = () => BOT.mine && BOT.sims.size ? [...BOT.sims.values()].map(botOut) : null;
function botGone(id) { const p = NET.peers.get(id); if (!p) return; p.live = false; dropBody(p); NET.peers.delete(id); }
function botClear() { for (const [id, p] of [...NET.peers]) if (p.bot) botGone(id); BOT.sims.clear(); BOT.mine = false; BOT.src = null; }
function botMake(n, ch, lv, col, from) {
  const b = { id: 'bot' + n, n, ch, lv, col, pos: { x: 60, z: 46 }, y: 0, vy: 0, ground: true, yaw: 0, pitch: 0, hp: 100, wp: 0, mag: 30, reT: 0, shots: 0, fireCd: 0, hold: 0, held: true, dead: .2 + Math.random(), safe: 0, stun: 0, deaf: 0, rotor: 0, rush: 0, dash: 0, vape: 0, tk: 0, spT: 0, pol: 0, polCd: 0, pc: 0, cd: 1 + Math.random() * 3, charge: 0, k: 0, d: 0, meds: 2, quiet: 0, tgt: null, los: false, losT: 0, seeT: 0, path: null, pi: 0, thinkT: 0, stepT: 0, way: null, strafe: 1, strT: 0, stuck: 0, hit: new Map(), acc: new Map(), last: null };
  if (from) { Object.assign(b, { y: from.ny, yaw: from.nyaw, hp: from.hp, wp: from.wp, shots: Math.max(0, from.shots), dead: from.dead ? 1.5 : 0, pc: Math.max(0, from.pc), k: from.k, d: from.d }); b.pos.x = from.nx; b.pos.z = from.nz; }
  BOT.sims.set(b.id, b); return b;
}
function botAdd(lv) {
  if (!BOT.mine || BOT.sims.size >= BOT_MAX) return; let n = 1; while (BOT.sims.has('bot' + n)) n++;
  const all = [...BOT.sims.values()], free = CHARS.map((_, i) => i).filter(i => !all.some(b => b.ch === i)), used = new Set([NET.col, ...all.map(b => b.col), ...mates().map(p => p.col)]), cols = PCOL.map((_, i) => i).filter(i => !used.has(i));
  const b = botMake(n, free[Math.random() * free.length | 0] ?? 0, num(lv, 0, 2) | 0, cols[Math.random() * cols.length | 0] ?? n % 8); botRead(botOut(b)); drawBots();
}
function botRemove(id) { if (!myBot(id)) return; const b = BOT.sims.get(id); BOT.sims.delete(id); botGone(id); drawBots(); }
// chosen in the menu: how many bots, and how good, wait for you when you open a match
const plan = { n: 3, lv: 1 };
try { const v = (localStorage.getItem('camplus-bots') || '').split(',').map(Number); if (v.length === 2 && v.every(Number.isInteger)) { plan.n = Math.max(0, Math.min(BOT_MAX, v[0])); plan.lv = Math.max(0, Math.min(2, v[1])); } } catch (e) {}
function drawPlan() {
  const el = $('plan'); if (!el) return;
  el.innerHTML = `<strong>Bots</strong><button type="button" data-plan="less" aria-label="Fewer bots"${plan.n ? '' : ' disabled'}>−</button><output aria-live="polite">${plan.n}</output><button type="button" data-plan="more" aria-label="More bots"${plan.n < BOT_MAX ? '' : ' disabled'}>+</button>${BOT_LV.map((L, i) => `<button type="button" data-plan="${i}" aria-pressed="${i === plan.lv}"${plan.n ? '' : ' disabled'}>${L.n}</button>`).join('')}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-plan]'); if (!b) return; const k = b.dataset.plan;
  if (k === 'less') plan.n = Math.max(0, plan.n - 1); else if (k === 'more') plan.n = Math.min(BOT_MAX, plan.n + 1); else plan.lv = +k;
  try { localStorage.setItem('camplus-bots', plan.n + ',' + plan.lv); } catch (x) {}
  drawPlan(); const q = document.querySelector(`[data-plan="${k}"]`); if (q) q.focus({ preventScroll: true });
});
function botAsk(add, v) { if (BOT.mine) add ? botAdd(v) : botRemove(v); else ev('A', add ? 1 : 0, v); }
// strip of buttons on the weapon screen and the pause card
function drawBots() {
  const list = [...NET.peers.values()].filter(p => p.bot).sort((a, b) => a.id < b.id ? -1 : 1), full = list.length >= BOT_MAX;
  document.querySelectorAll('.bots').forEach(el => {
    el.replaceChildren(); if (!NET.dm) return; const t = document.createElement('strong'); t.textContent = 'Bots'; el.append(t);
    BOT_LV.forEach((L, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'botadd'; b.dataset.botadd = i; b.textContent = '+ ' + L.n; b.disabled = full; b.setAttribute('aria-label', `Add ${L.n.toLowerCase()} bot`); el.append(b); });
    for (const p of list) { const b = document.createElement('button'), i = document.createElement('i'); b.type = 'button'; b.className = 'botchip'; b.dataset.botdel = p.id; b.setAttribute('aria-label', `Remove ${CHARS[p.ch].name}, ${BOT_LV[p.lv].n.toLowerCase()} bot`); i.style.background = hexs(PCOL[p.col]); b.append(i, `${CHARS[p.ch].name}, ${BOT_LV[p.lv].n.toLowerCase()} ✕`); el.append(b); }
    if (!list.length) { const s = document.createElement('span'); s.textContent = 'Add up to seven. Each one plays as a character, with its abilities.'; el.append(s); }
  });
}
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-botadd]'), d = e.target.closest && e.target.closest('[data-botdel]'); if (a) { initAudio(); sfx('ui'); botAsk(true, +a.dataset.botadd); } else if (d) { sfx('ui'); botAsk(false, d.dataset.botdel); } });

// ---- what bots deal and take
function botEv(b, type, ...a) { const p = NET.peers.get(b.id); ev('B', b.id, type, ...a); if (p) onEvent(p, [0, type, ...a]); }
function botFoes(b) {
  const o = []; if (state.dead <= 0 && state.safe <= 0 && state.running) o.push({ id: NET.me, pos: player.pos, y: player.y, v: Math.hypot(state.velX || 0, state.velZ || 0), c: state.crouch });
  for (const p of mates()) if (!p.dead && !p.safe && !p.menu && p.id !== b.id) { const s = BOT.sims.get(p.id); o.push({ id: p.id, pos: s ? s.pos : p.pos, y: s ? s.y : p.y, v: Math.hypot(p.vx, p.vz), c: p.crouch ? 1 : 0 }); }
  return o;
}
function botDeal(b, id, dmg, head, wp) { let h = b.acc.get(id); if (h && h.wp !== wp) { botFlush(b, id, h); h = null; } if (!h) b.acc.set(id, h = { d: 0, head: 0, wp }); h.d += dmg; if (head) h.head = 1; if (![0, 1, 2, 6, 9, 10].includes(wp - AB) && b.spT <= 0) b.charge = Math.min(100, b.charge + dmg * .12); }
function botFlush(b, id, h) { const d = Math.round(h.d); b.acc.delete(id); if (d < 1) return; if (myBot(id)) botHit(id, d, h.wp, b.id); else if (id === NET.me) { const p = NET.peers.get(b.id); if (p) onEvent(p, [0, 'h', id, d, h.head, h.wp]); } else ev('B', b.id, 'h', id, d, h.head, h.wp); }
function botArea(b, x, y, z, r, dmg, fall, code, los) { let n = 0; for (const t of botFoes(b)) { const d = Math.hypot(t.pos.x - x, (t.y + 1 - y) * .8, t.pos.z - z); if (d > r || los && !segLOS(x, y + .3, z, t.pos.x, t.y + 1, t.pos.z)) continue; botDeal(b, t.id, dmg * (1 - d / r * fall), 0, code); n++; } return n; }
function botHit(id, dmg, wp, by) {
  const b = BOT.sims.get(id); if (!b || b.dead > 0 || b.safe > 0 || !(dmg > 0)) return; if (b.ch === 5 && b.spT > 0) return; if (b.ch === 1 && b.spT > 0) dmg *= .5; if (botGun(b)) dmg *= GUN_COVER;
  b.hp -= dmg; b.quiet = 0; const f = botFoes(b).find(t => t.id === by); if (f && !b.los) { b.last = { x: f.pos.x, z: f.pos.z, y: f.y }; b.look = 1; b.thinkT = 0; }
  if (wp === AB + 3 && b.hp > 0 && !(b.ch === 3 && b.spT > 0)) { const g = GUNS[b.wp]; b.mag -= Math.ceil(g.mag / 2); if (b.mag <= 0) { b.reT = g.reload; b.mag = g.mag; } }
  if (b.hp > 0) return;
  b.dead = 3 + Math.random() * 1.5; b.d++; b.spT = b.pol = b.rush = b.vape = b.rotor = b.dash = 0; b.acc.clear(); botRead(botOut(b)); botEv(b, 'x', by, wp, r2(b.pos.x), r2(b.y), r2(b.pos.z));
}
function botStun(id, sec) { const b = BOT.sims.get(id); if (b && b.dead <= 0 && b.safe <= 0) b.stun = Math.max(b.stun, sec); }
function botCredit(id) { const b = BOT.sims.get(id); if (!b) return; b.k++; if (b.ch === 3 && b.spT > 0 && b.dead <= 0) b.hp = 125; }
function botRound() { for (const b of BOT.sims.values()) { b.k = b.d = 0; b.charge = 0; b.spT = b.pol = b.rush = b.vape = b.rotor = b.dash = b.stun = 0; b.acc.clear(); b.dead = 1 + Math.random() * 1.5; } }
// things bots leave in the world do their damage from here
function botGas(c, dt) { if (!myBot(c.owner)) return; c.btk = (c.btk ?? .25) - dt; if (c.btk > 0) return; c.btk = .5; const b = BOT.sims.get(c.owner); if (b.dead <= 0 && Math.abs(b.y - c.y) < 2.6 && Math.hypot(b.pos.x - c.x, b.pos.z - c.z) < c.r * .95) b.hp = Math.max(b.hp, Math.min(100, b.hp + GAS_HEAL * .5)); for (const t of botFoes(b)) if (Math.abs(t.y - c.y) < 2.6 && Math.hypot(t.pos.x - c.x, t.pos.z - c.z) < c.r * .95) botDeal(b, t.id, 8.4, 0, AB + 5); }
function botStrike(q) { const b = BOT.sims.get(q.owner), roofed = q.floors.length > 0; for (const t of botFoes(b)) { const h = Math.hypot(t.pos.x - q.x, t.pos.z - q.z), in_ = roofed && indoors(t.pos.x, t.pos.z, t.y), d = in_ ? h : Math.hypot(h, (t.y - q.y) * .8); if (d > STRIKE_R || !in_ && !segLOS(q.x, q.y + 1, q.z, t.pos.x, t.y + 1, t.pos.z)) continue; botDeal(b, t.id, 120 * (1 - d / STRIKE_R * .65), 0, AB + 9); } }

// ---- thinking and moving
function botSpawn(b) {
  let bd = -1, x = 60, z = 46, y = 0; const foes = botFoes(b);
  for (let k = 0; k < 24; k++) { const s = SPAWN_NODES[Math.random() * SPAWN_NODES.length | 0], c = s / 3 | 0, X = cc(c % W), Z = cc(c / W | 0); if (NH[s] > 4.5 || NH[s] < -.5) continue; let d = 60; for (const t of foes) d = Math.min(d, Math.hypot(t.pos.x - X, t.pos.z - Z)); if (d > bd) { bd = d; x = X; z = Z; y = NH[s]; } }
  Object.assign(b, { y, vy: 0, hp: 100, dead: 0, safe: 1.6, stun: 0, tgt: null, los: false, seeT: 0, path: null, way: null, last: null, meds: 2, quiet: 9, wp: PRIM[Math.random() * PRIM.length | 0], reT: 0, thinkT: 0, look: 0 }); b.pos.x = x; b.pos.z = z; b.yaw = Math.atan2(x - 60, z - 60); b.mag = GUNS[b.wp].mag; column(x, y, z, PCOL[b.col]);
}
function botPath(b, x, z, y) {
  buildFlow([[x, z, Math.max(-3, groundUnder(x, z, y, 0))]]); const ci = cellOf(b.pos.x, b.pos.z); b.path = null; b.pi = 0; if (ci < 0) return; let n = ci * 3 + levelOf(ci, b.y);
  if (navDist[n] < 0) { const t = navTarget(b, 1.8); if (t) { b.path = [-1]; b.way = t; } return; }
  const o = []; for (let k = 0; k < 90; k++) { const m = bestNext(n); if (m < 0) break; o.push(m); n = m; } if (o.length) b.path = o;
}
function botRoam(b) { for (let k = 0; k < 8; k++) { const s = SPAWN_NODES[Math.random() * SPAWN_NODES.length | 0], c = s / 3 | 0; if (NH[s] < 5) { botPath(b, cc(c % W), cc(c / W | 0), NH[s]); if (b.path && b.path.length > 4) return; } } }
function botWay(b) {   // the farthest point along the path it can walk to in a straight line
  if (b.path && b.path[0] === -1 && b.way && Math.hypot(b.way.x - b.pos.x, b.way.z - b.pos.z) < .25) { b.path = b.way = null; b.thinkT = 0; return null; } if (!b.path || b.path[0] === -1) return b.way; const at = m => { const c = m / 3 | 0; return { x: cc(c % W), z: cc(c / W | 0), y: NH[m] }; };
  const can = k => { const t = at(b.path[k]); return Math.abs(walkEnd(b.pos.x, b.pos.z, b.y, t.x, t.z, 1.8) - t.y) <= .6; }, drop = k => { const t = at(b.path[k]); return b.y - t.y > STEP && Math.hypot(t.x - b.pos.x, t.z - b.pos.z) < 2.9; };
  while (b.pi < b.path.length) { const t = at(b.path[b.pi]), d = Math.hypot(t.x - b.pos.x, t.z - b.pos.z); if (d < .3 && Math.abs(t.y - b.y) > 1.3 && b.ground) { b.path = null; b.thinkT = 0; return null; } if (d > .75 || Math.abs(t.y - b.y) > 1.3) break; if (b.pi + 1 < b.path.length && d > .14 && !can(b.pi + 1) && !drop(b.pi + 1)) return t; b.pi++; }   // stand in the middle of a cell before a turn that can't be cut
  if (b.pi >= b.path.length) { b.path = null; return null; }
  for (let k = Math.min(b.path.length - 1, b.pi + 5); k >= b.pi; k--) if (can(k)) { b.pi = k; return at(b.path[k]); }
  if (b.pi > 0) { const q = at(b.path[b.pi - 1]); if (Math.hypot(q.x - b.pos.x, q.z - b.pos.z) < 1.3) return at(b.path[b.pi]); }   // next door: a ledge to step off, or the turn of a staircase
  for (let k = b.pi - 1; k >= Math.max(0, b.pi - 6); k--) if (can(k)) { b.pi = k; return at(b.path[k]); }
  const t = at(b.path[b.pi]), ci = cellOf(b.pos.x, b.pos.z), ax = cc(ci % W), az = cc(ci / W | 0); if (Math.abs(t.x - ax) > .5 && Math.abs(b.pos.z - az) > .12) return { x: b.pos.x, z: az }; if (Math.abs(t.z - az) > .5 && Math.abs(b.pos.x - ax) > .12) return { x: ax, z: b.pos.z }; return t;
}
const botGun = b => b.ch === SCHINO && b.spT > 0 && !!b.tur && b.tur.man;
function botAbility(b, t, d, L) {
  const P = b.pos;
  if (b.ch === 0) { const s = Math.random() < .5 ? 1 : -1, k = d > 6 ? 1 : 0, dx = (t.pos.x - P.x) / d, dz = (t.pos.z - P.z) / d; b.dx = k ? dx : -dz * s; b.dz = k ? dz : dx * s; b.dash = .2; b.hit.clear(); botEv(b, 'b', 0, r2(P.x), r2(b.y), r2(P.z), r2(b.dx), r2(b.dz)); }
  else if (b.ch === 1) { if (d > 8.5) return; const got = botFoes(b).filter(q => Math.hypot(q.pos.x - P.x, q.y - b.y, q.pos.z - P.z) < 9 && segLOS(P.x, b.y + 1.6, P.z, q.pos.x, q.y + 1.1, q.pos.z)).slice(0, 3); if (!got.length) return; for (const q of got) botDeal(b, q.id, 27, 0, AB + 3); b.hp = Math.min(100, b.hp + 10 + got.length * 12); botEv(b, 'b', 1, ...got.flatMap(q => [r2(q.pos.x), r2(q.y + 1.2), r2(q.pos.z)])); }
  else if (b.ch === 2) { if (d > 8) return; for (const q of botFoes(b)) if (Math.hypot(q.pos.x - P.x, q.y - b.y, q.pos.z - P.z) < 9) { if (myBot(q.id)) botStun(q.id, .8); else botEv(b, 'z', q.id, .8); } botEv(b, 'b', 2, r2(P.x), r2(b.y), r2(P.z)); }
  else if (b.ch === 3) { if (!b.ground || indoors(P.x, P.z, b.y)) return; b.rotor = 1.7; b.vy = 11.5; b.y += .02; b.ground = false; botEv(b, 'b', 4, r2(P.x), r2(b.y), r2(P.z)); }
  else if (b.ch === 4) { if (d > 9) return; botEv(b, 'b', 3, r2(P.x), r2(b.y), r2(P.z)); }
  else if (b.ch === 5) { if (d > 22) return; b.rush = RUSH_T; b.hit.clear(); botEv(b, 'b', 5, r2(P.x), r2(b.y), r2(P.z)); }
  else if (b.ch === 7) {
    if (d < 6.5 || d > WARP_R) return; const s = BOT.sims.get(t.id), q = NET.peers.get(t.id), to = spotFront(t.pos.x, t.pos.z, t.y, t.id === NET.me ? player.yaw : s ? s.yaw : q ? q.yaw : 0); if (!to) { b.cd = 1; return; }
    const x = P.x, y = b.y, z = P.z; P.x = to.x; P.z = to.z; b.y = to.y; b.vy = 0; b.ground = true; b.yaw = Math.atan2(-(t.pos.x - P.x), -(t.pos.z - P.z)); b.path = b.way = null; b.seeT = 0; b.warpT = WARP_T; botEv(b, 'b', 8, ...[x, y, z, to.x, to.y, to.z].map(r2));
  }
  else if (b.ch === SCHINO) { if (d > 10) return; b.warpT = MOON_WAIT; botEv(b, 'b', 9, r2(P.x), r2(b.y), r2(P.z)); }
  else { if (d > 8) return; b.vape = VAPE_T; b.tk = .35; botEv(b, 'b', 7, r2(P.x), r2(b.y), r2(P.z)); }
  b.cd = CHARS[b.ch].base.wait * (1.5 - b.lv * .25);
}
function botSpecial(b) {
  b.picHp = PIC_HP;
  b.charge = 0; b.spT = CHARS[b.ch].special.time; b.polCd = .6; b.tk = .4;
  if (b.ch === 0) b.pol = 5; else if (b.ch === 1) b.hp += 40; else if (b.ch === 3) { b.hp += 25; b.mag = GUNS[b.wp].mag; b.reT = 0; } else if (b.ch === 4 || b.ch === 6) b.pol = 3;
  else if (b.ch === 5) { if (Math.random() < WIN_P) botEv(b, 'b', 6, r2(b.pos.x), r2(b.y), r2(b.pos.z)); else b.spT = 0; }
  else if (b.ch === SCHINO) { b.tur = gunSpot(b.pos.x, b.y, b.pos.z, b.yaw); b.lost = 0; b.path = b.way = null; }
}
function botShoot(b, t, d, L) {
  const g = GUNS[b.wp], beer = b.ch === 3 && b.spT > 0, free = beer || b.ch === 5 && b.spT > 0, rate = g.burst ? (g.rate + g.gap * (g.burst - 1)) / g.burst : g.auto ? g.rate : g.rate * (1.5 - b.lv * .2);
  if (b.reT > 0) { if (d < 2.3 && b.kCd <= 0) { b.kCd = b.lv ? .6 : .9; b.kn = .7; b.shots++; botDeal(b, t.id, GUNS[KNIFE].dmg * L.dmg, 0, KNIFE); } return; } b.fireCd = Math.max(b.fireCd, -.05); let n = 0;
  while (b.fireCd <= 0 && n++ < 3) {
    b.fireCd += rate; b.shots++; if (!free && --b.mag <= 0) { b.reT = g.reload; b.mag = g.mag; }
    const sig = L.aim * (b.daz > 0 ? COVER_AIM : 1) * (1 + Math.min(1, t.v / 9) * .5) * d, ox = gauss() * sig, oy = gauss() * sig * .7 + (L.head > .9 ? .18 : 0), sp = (g.zoom ? .002 : g.ads ? g.spread / 2 : g.spread) * d * .5; let dmg = 0, head = 0;
    for (let k = 0; k < g.pellets; k++) { const x = ox + (Math.random() - .5) * 2 * sp, y = oy + (Math.random() - .5) * 2 * sp; if (b.pm ? Math.abs(x) > .34 || Math.abs(y) > .4 : Math.abs(x) > .36 || y < -1.05 + .35 * t.c || y > .8 - .2 * t.c) continue; const hd = y > .5 - .2 * t.c && Math.abs(x) < .22 && Math.random() < L.head; if (hd) head = 1; dmg += g.dmg * (hd ? g.head : 1); }
    if (dmg && b.pm) hitPicci(t.id, dmg * reach(g, d) * L.dmg); else if (dmg) botDeal(b, t.id, Math.min(dmg * reach(g, d) * L.dmg * (beer ? 1.25 : 1), head ? 220 : Math.max(95, g.dmg)), head, b.wp);
  }
}
function botStep(b, dt, mayPath) {
  const L = BOT_LV[b.lv], P = b.pos, ogre = b.ch === 1 && b.spT > 0;
  if (b.dead > 0) { b.dead -= dt; if (b.dead <= 0) { if (NET.winT > 0) b.dead = .3; else botSpawn(b); } return; }
  b.warpT = Math.max(0, (b.warpT || 0) - dt); for (const k of ['safe', 'stun', 'rotor', 'cd', 'polCd', 'deaf', ...(b.deaf > 0 ? [] : ['reT'])]) b[k] = Math.max(0, b[k] - dt); b.fireCd -= dt; b.quiet += dt; b.kn = Math.max(0, (b.kn || 0) - dt); b.kCd = Math.max(0, (b.kCd || 0) - dt); b.daz = Math.max(0, (b.daz || 0) - dt); if (b.spT <= 0) b.tur = null; const man = botGun(b);
  if (b.spT > 0) { b.spT -= dt; if (b.spT <= 0) { b.spT = b.pol = 0; b.hp = Math.min(100, b.hp); } } else b.charge = Math.min(100, b.charge + dt * 1.25);
  // who to fight: someone it can see, else whoever hit it or shows on the radar
  b.losT -= dt; if (b.losT <= 0) {
    b.losT = .12 + Math.random() * .06; let best = null, bd = 1e9; const near = L.fov;
    for (const t of botFoes(b)) { const dx = t.pos.x - P.x, dz = t.pos.z - P.z, d = Math.hypot(dx, dz, t.y - b.y); if (d > L.view || d > bd) continue; const a = Math.abs(Math.atan2(Math.sin(Math.atan2(-dx, -dz) - b.yaw), Math.cos(Math.atan2(-dx, -dz) - b.yaw))); if (d > 5 && a > near && b.tgt !== t.id) continue; if (d > 1.8 && smokeBlocks(P.x, b.y + 1.6, P.z, t.pos.x, t.y + 1.2 - .3 * t.c, t.pos.z) || !segLOS(P.x, b.y + 1.6, P.z, t.pos.x, t.y + 1.2 - .3 * t.c, t.pos.z)) continue; bd = d * (b.tgt === t.id ? .7 : 1); best = t; }
    if (best) { if (b.tgt !== best.id) b.seeT = 0; b.tgt = best.id; b.los = true; b.last = { x: best.pos.x, z: best.pos.z, y: best.y }; } else { if (b.los) b.thinkT = 0; b.los = false; b.seeT = Math.max(0, b.seeT - .2); }
  }
  const t = b.los ? botFoes(b).find(q => q.id === b.tgt) : null; if (!t) b.los = false;
  const g = GUNS[b.wp], beer = b.ch === 3 && b.spT > 0; let mx = 0, mz = 0, sp = 5.94 * L.speed * (ogre ? 1.25 : g.move) * (inPolenta(P.x, b.y, P.z) ? .45 : 1) * (man ? 0 : 1), want = b.yaw, wp = 0;
  if (b.stun > 0 || NET.winT > 0) { sp = 0; }
  else if (t) {
    const dx = t.pos.x - P.x, dz = t.pos.z - P.z, d = Math.max(.1, Math.hypot(dx, dz)), d3 = Math.hypot(d, t.y - b.y), fx = dx / d, fz = dz / d; b.seeT += dt; want = Math.atan2(-dx, -dz); wp = Math.atan2(t.y + 1.15 - .4 * t.c - b.y - 1.6, d); b.pm = null;
    if (man) { if (Math.abs(angTo(want, b.tur.yaw)) > GUN_ARC || d3 < 2.2) b.tur.man = false; b.lost = 0; }
    if (b.atPic && !ogre && !b.pol && !man) { const m = picOf(t.id), c = m && m.position; if (c && segLOS(P.x, b.y + 1.6, P.z, c.x, c.y, c.z)) { b.pm = m; want = Math.atan2(P.x - c.x, P.z - c.z); wp = Math.atan2(c.y - b.y - 1.6, Math.max(.1, Math.hypot(c.x - P.x, c.z - P.z))); } }
    b.strT -= dt; if (b.strT <= 0) { b.strT = .45 + Math.random() * 1.1; b.strafe = Math.random() < L.strafe ? (Math.random() < .5 ? 1 : -1) : 0; if (!man && (b.lv === 2 && b.ground && Math.random() < .3 || b.lv === 1 && b.ground && Math.random() < .1)) { b.vy = 5.2; b.y += .01; b.ground = false; } }
    const close = ogre || b.rush > 0 || b.vape > 0, keep = close ? 0 : PREF[b.wp], f = d > keep * 1.25 + (close ? .9 : 0) ? 1 : d < keep * .55 ? -.8 : 0; mx = fx * f - fz * b.strafe * (close ? .2 : .8); mz = fz * f + fx * b.strafe * (close ? .2 : .8); if (!close) sp *= .8;
    if (b.deaf > 0) { const q = singers(b.id).find(q => inSong(q, P.x, b.y, P.z)); if (q) { const x = P.x - q.x, z = P.z - q.z, l = Math.hypot(x, z) || 1; mx = x / l - fz * b.strafe * .4; mz = z / l + fx * b.strafe * .4; } }   // get away from that voice
    else if (b.ch === 7 && b.spT > 0) { const f = d > 4 ? 1 : -.3; mx = fx * f - fz * b.strafe * .6; mz = fz * f + fx * b.strafe * .6; }
    const aimed = !(b.deaf > 0) && !(b.warpT > 0) && Math.abs(Math.atan2(Math.sin(want - b.yaw), Math.cos(want - b.yaw))) < Math.max(.045, Math.min(.2, .9 / d));
    if (b.cd <= 0 && b.spT <= 0 && b.seeT > L.react && Math.random() < L.ab * dt * 1.6) botAbility(b, t, d3, L);
    if (b.charge >= 100 && b.seeT > L.react && (b.ch !== 7 || d3 < SONG_R - 1.5) && (b.ch !== SCHINO || b.ground && d3 > 4.5 && d3 < 30 && aimed && !(b.warpT > 0)) && Math.random() < dt * (.5 + b.lv)) botSpecial(b);
    if (ogre) { if (d3 < 3.4 && b.polCd <= 0 && aimed) { b.polCd = .5; botDeal(b, t.id, 51, 0, AB + 1); _ab.set(t.pos.x, t.y + 1.1, t.pos.z); burst(_ab, 'flesh', 5); sfx('smack', 0, _ab); } }
    else if (man) { if (b.polCd <= 0 && aimed) { b.polCd = SLICE_RATE * 1.15; b.pc++; const s = (L.aim + .012) * (b.daz > 0 ? COVER_AIM : 1) * (1 + Math.min(1, t.v / 9) * .8) * d3; if (Math.abs(gauss() * s) < .42 && Math.abs(gauss() * s * .8) < .8 && d3 < 44) botDeal(b, t.id, SLICE_DMG * .6 * L.dmg, 0, AB + 10); } }
    else if (b.pol > 0) {
      if (b.polCd <= 0 && aimed) {
        if (b.ch === 0) { b.pol--; b.polCd = .95 - b.lv * .12; const v = 27, T = d / v, e = d * L.aim; botEv(b, 'q', r2(P.x + fx * 1.4), r2(b.y + 1.45), r2(P.z + fz * 1.4), r2(fx * v + gauss() * e), r2((t.y + .7 - b.y - 1.45) / Math.max(.15, T) + 5.5 * T), r2(fz * v + gauss() * e)); }
        else if (b.ch === 4) { b.pol--; b.polCd = 1; const v = Math.min(12, d * 1.1); botEv(b, 'w', ++mineId + b.n * 1e6, r2(P.x + fx * .7), r2(b.y + 1.4), r2(P.z + fz * .7), r2(fx * v), 2.5, r2(fz * v)); }
        else { b.pol--; b.polCd = .5; const e = [4.5, 2.5, 1.2][b.lv]; botEv(b, 'm', r2(t.pos.x + gauss() * e), r2(t.pos.z + gauss() * e)); }
        if (!b.pol) b.spT = Math.min(b.spT, .4);
      }
    } else if (b.seeT > L.react && aimed) { b.hold -= dt; if (b.hold <= 0) { b.held = !b.held; b.atPic = Math.random() < .4; b.hold = (b.held ? L.on : L.off) * (.7 + Math.random() * .6); } if (b.held) botShoot(b, t, d3, L); }
    if (b.ch === 2 && b.spT > 0) { b.tk -= dt; if (b.tk <= 0 && d3 < 24) { b.tk = .24; b.pc++; botDeal(b, t.id, 7.8, 0, AB + 2); } }
  } else {
    if (man && (b.lost = (b.lost || 0) + dt) > 1.8) b.tur.man = false;
    b.thinkT -= dt; if (b.thinkT <= 0 && mayPath && !man) {
      b.thinkT = 1.1 + Math.random() * .8; const foes = botFoes(b); let goal = b.last;
      if (goal && Math.hypot(goal.x - P.x, goal.z - P.z) < 2.5 && Math.abs((goal.y ?? b.y) - b.y) < 1.6) goal = b.last = null;
      if (!goal && foes.length && Math.random() < [.45, .85, 1][b.lv]) { const q = foes.reduce((a, c) => Math.hypot(c.pos.x - P.x, c.pos.z - P.z) < Math.hypot(a.pos.x - P.x, a.pos.z - P.z) ? c : a); goal = { x: q.pos.x, z: q.pos.z, y: q.y }; }
      if (goal) { botPath(b, goal.x, goal.z, goal.y); if (!b.path) { b.last = null; botRoam(b); } } else if (!b.path) botRoam(b); b.way = b.path && b.path[0] === -1 ? b.way : null; BOT.pathed = true;
    }
    b.stepT -= dt; if (b.stepT <= 0 || !b.way) { b.stepT = .15; b.way = botWay(b); }
    if (b.way) { const x = b.way.x - P.x, z = b.way.z - P.z, l = Math.hypot(x, z); if (l > .1) { mx = x / l; mz = z / l; want = Math.atan2(-x, -z); } else b.stepT = 0; }
    if (b.look && b.last) { want = Math.atan2(-(b.last.x - P.x), -(b.last.z - P.z)); if (Math.abs(Math.atan2(Math.sin(want - b.yaw), Math.cos(want - b.yaw))) < .3) b.look = 0; }
    if (b.hp < 60 && b.meds > 0 && b.quiet > 2.5 && b.lv > 0) { b.meds--; b.quiet = 1; b.hp = Math.min(100, b.hp + MED_HEAL); }
    if (b.reT <= 0 && b.mag < g.mag * .4) { b.reT = g.reload; b.mag = g.mag; }
  }
  if (!t) sp *= 1.04;
  // turn, walk, fall
  let da = Math.atan2(Math.sin(want - b.yaw), Math.cos(want - b.yaw)); b.yaw += Math.max(-L.turn * dt, Math.min(L.turn * dt, da)); b.pitch += (wp - b.pitch) * Math.min(1, dt * 10);
  if (b.rush > 0) { b.rush -= dt; sp = b.stun > 0 ? 0 : RUSH_V * .85; } if (b.rotor > 0) sp *= 1.7;
  if (b.dash <= 0 && (mx || mz) && overEdge()) { const q = .95 / Math.hypot(mx, mz); if (surfaceAt(P.x + mx * q, P.z + mz * q, b.y, STEP) < -1) { mx = mz = 0; b.strafe = -b.strafe; } }   // mind the edge
  const l = Math.hypot(mx, mz), x0 = P.x, z0 = P.z; if (b.dash > 0) { b.dash -= dt; moveEnt(P, b.y, b.dx * 40 * dt, b.dz * 40 * dt, .35, 1.7); } else if (l > .05 && sp > 0) { const k = Math.min(1, l) * sp * dt / l; moveEnt(P, b.y, mx * k, mz * k, .35, 1.7); }
  if (l > .3 && sp > 0 && !t) { b.stuck = Math.hypot(P.x - x0, P.z - z0) < sp * dt * .25 ? b.stuck + dt : 0; if (b.stuck > .7) { b.stuck = 0; b.last = null; b.path = null; b.way = null; b.thinkT = 0; if (b.ground) { b.vy = 5.2; b.y += .01; b.ground = false; } const i = cellOf(P.x, P.z), ax = cc(i % W), az = cc(i / W | 0), h = surfaceAt(ax, az, b.y, STEP); if (Math.abs(h - b.y) < STEP && !blockedCirc(ax, az, h, .35, 1.7)) { P.x = ax; P.z = az; }   // step to the middle of the cell and look for another way
    if (mayPath) { botRoam(b); b.thinkT = 2; BOT.pathed = true; } } } else b.stuck = 0;
  b.idle = b.los || b.stun > 0 || NET.winT > 0 || Math.hypot(P.x - (b.ix ?? 1e3), P.z - (b.iz ?? 1e3)) > 1.5 ? (b.ix = P.x, b.iz = P.z, 0) : (b.idle || 0) + dt; if (b.idle > 5) { b.idle = 0; botSpawn(b); return; }   // truly wedged: start again somewhere else
  const gnd = Math.max(-6, groundUnder(P.x, P.z, b.y, .3)); if (b.y > gnd + .001 || b.vy > 0) { b.vy = b.rotor > 0 ? Math.max(-3, b.vy - 12 * dt) : Math.max(-30, b.vy - 15 * dt); let ny = b.y + b.vy * dt; if (b.vy > 0 && !freeAt(P.x, P.z, ny + .02, ny + 1.7)) { b.vy = 0; ny = b.y; } b.ground = ny <= gnd; if (b.ground) { ny = gnd; b.vy = 0; if (b.rotor < 1.4) b.rotor = 0; } b.y = ny; } else { b.y = gnd; b.vy = 0; b.ground = true; }
  if (b.y < edgeY() && overEdge()) { const q = ashore(P.x, P.z); splash(P.x, P.z); if (q) { P.x = q.x; P.z = q.z; b.y = q.y; b.vy = 0; b.path = b.way = null; b.thinkT = 0; } botHit(b.id, 40, b.wp, ''); if (b.dead > 0) return; }
  if (singers(b.id).some(q => inSong(q, P.x, b.y, P.z)) && b.safe <= 0) b.deaf = .2;
  // touching and breathing on people
  if (b.dash > 0 || b.rush > 0) for (const q of botFoes(b)) if (!b.hit.has(q.id) && Math.abs(q.y - b.y) < 1.5 && Math.hypot(q.pos.x - P.x, q.pos.z - P.z) < 1.5) { b.hit.set(q.id, 1); botDeal(b, q.id, b.dash > 0 ? 27 : 36, 0, AB + (b.dash > 0 ? 4 : 7)); }
  if (b.vape > 0) { b.vape -= dt; b.tk -= dt; if (b.tk <= 0) { b.tk = .4; ring({ x: P.x, y: b.y + .02, z: P.z }, VAPE_R, VAPE_HEX, .5); for (const q of botFoes(b)) if (Math.abs(q.y - b.y) < 2.2 && Math.hypot(q.pos.x - P.x, q.pos.z - P.z) < VAPE_R + .3 && segLOS(P.x, b.y + 1.2, P.z, q.pos.x, q.y + 1.2, q.pos.z)) botDeal(b, q.id, 10.8, 0, AB + 8); } }
}
function stepBots(dt) {
  if (!NET.dm) { if (BOT.mine || BOT.src) botClear(); return; }
  state.velX = (player.pos.x - (BOT.px ?? player.pos.x)) / Math.max(.001, dt); state.velZ = (player.pos.z - (BOT.pz ?? player.pos.z)) / Math.max(.001, dt); BOT.px = player.pos.x; BOT.pz = player.pos.z;
  const mine = NET.lead; if (mine && !BOT.mine) { BOT.mine = true; BOT.src = null; for (const p of [...NET.peers.values()]) if (p.bot) botMake(+p.id.slice(3), p.ch, p.lv, p.col, p); } else if (!mine && BOT.mine) { BOT.mine = false; BOT.sims.clear(); }
  if (BOT.due) { if (mine) for (let i = 0; i < BOT.due; i++) botAdd(plan.lv); BOT.due = 0; }
  if (mine) {
    const list = [...BOT.sims.values()]; BOT.turn = (BOT.turn + 1) % Math.max(1, list.length); BOT.pathed = false;
    list.forEach((_, i) => { const b = list[(i + BOT.turn) % list.length]; botStep(b, dt, !BOT.pathed); });   // at most one route is worked out per frame
    BOT.fl = (BOT.fl || 0) - dt; if (BOT.fl <= 0) { BOT.fl = .066; for (const b of list) for (const [id, h] of [...b.acc]) botFlush(b, id, h); }
    for (const b of list) if (BOT.sims.has(b.id)) botRead(botOut(b));
  } else {
    let el = null; for (const p of mates()) if (!p.bot && (!el || p.t0 < el.t0)) el = p; BOT.src = el;
    if (el && el.fresh) { const seen = new Set(); if (Array.isArray(el.bt)) for (const a of el.bt.slice(0, BOT_MAX)) if (Array.isArray(a)) seen.add(botRead(a).id); for (const [id, p] of [...NET.peers]) if (p.bot && !seen.has(id)) botGone(id); }
  }
  const k = [NET.dm, ...[...NET.peers.values()].filter(p => p.bot).map(p => p.id + p.ch + p.lv)].join(); if (k !== BOT.key) { BOT.key = k; drawBots(); }
}
function electHost() {
  if (!NET.coop) { NET.isHost = false; NET.host = null; return; }
  let best = null; for (const p of mates()) if (!best || p.t0 < best.t0 || (p.t0 === best.t0 && p.id < best.id)) best = p;
  const mineFirst = !best || NET.t0 < best.t0 || (NET.t0 === best.t0 && NET.me < best.id), was = NET.isHost;
  NET.isHost = mineFirst && !NET.away; NET.host = NET.isHost ? NET.me : best ? best.id : null;
  if (NET.isHost && !was) { for (const e of enemies) { e.losT = 0; e.navT = 0; e.vy = 0; e.tgt = null; } NET.nextId += 500; state.flowT = 0; }   // carry on from the last known picture
}
function stepBodies(dt) {
  const foes = [];
  for (const p of NET.peers.values()) {
    const show = NET.on && p.g === NET.mode && p.live && p.nx !== undefined;
    if (!show) { if (p.body) dropBody(p); continue; }
    if (p.body && p.body.ogre !== (p.ch === 1 && p.sp)) { dropBody(p); makeBody(p); column(p.pos.x, p.y, p.pos.z, 0xb08cff); }
    if (!p.body) { makeBody(p); p.pos.x = p.nx; p.pos.z = p.nz; p.y = p.ny; p.yaw = p.nyaw; column(p.nx, p.ny, p.nz, PCOL[p.col]); }
    if (!p.body.g.parent) scene.add(p.body.g);   // whoever is playing is always drawn
    const b = p.body, lead = p.bot && BOT.mine ? 0 : Math.min(.17, (p.bot ? BOT.src && BOT.src.ping || 0 : p.ping) / 2000), age = Math.min(.32, (performance.now() - p.at) / 1000 + lead), k = 1 - Math.exp(-dt * 20), ox = p.pos.x, oz = p.pos.z;
    let gx = p.nx + p.vx * age, gz = p.nz + p.vz * age; if (age > .03 && blockedCirc(gx, gz, p.ny, .3, 1.5)) { gx = p.nx; gz = p.nz; }
    p.pos.x += (gx + p.vx * .05 - p.pos.x) * k; p.pos.z += (gz + p.vz * .05 - p.pos.z) * k;   // the .05 cancels the lag that the smoothing itself adds
    p.y += (p.ny - p.y) * k; let dy = p.nyaw - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.yaw += dy * k;
    p.tg.y = p.y; p.tg.crouch = p.crouch ? 1 : 0; p.foe.y = p.y; p.foe.sc = b.ogre ? b.s : 1 - .255 * b.cr;
    b.walk += Math.min(1.4, Math.hypot(p.pos.x - ox, p.pos.z - oz) / Math.max(dt, .001) / 5.5) * dt * 11; b.g.position.set(p.pos.x, p.y, p.pos.z); b.g.rotation.y = p.yaw + Math.PI;
    const sw = Math.sin(b.walk) * .7 * Math.min(1, Math.hypot(p.vx, p.vz) / 3); b.cr += ((p.crouch && !b.ogre ? 1 : 0) - b.cr) * Math.min(1, dt * 13); poseBody(b, b.cr, sw); b.arm.rotation.x = -p.pitch; { p.stabT = Math.max(0, (p.stabT || 0) - dt); const k = Math.sin(Math.min(1, 1.35 * p.stabT / STAB_T) * Math.PI); b.arm.position.z += k * .2; b.arm.rotation.y = k * .35; } const hurts = p.deaf && !p.dead, ps = hurts ? 'ears' : p.ch === 7 && p.sp && !p.dead ? 'sing' : p.ch === SCHINO && p.moonT > 0 && !p.dead && !(p.sp && p.tu && p.tu.man) ? 'down' : p.daz && !p.dead && !b.ogre ? 'cover' : ''; if (p.moonT > 0) p.moonT -= dt; if (b.pose !== ps) { const G = bodyOf(p.ch, PCOL[p.col], ps, b.ogre); b.pose = ps; b.torso.geometry = G.body; [b.l1, b.l2].forEach((q, i) => { const [u, v, w] = kneeOf(G.legs[i]); q.children[0].geometry = u; q.shin.children[1].geometry = v; q.foot.geometry = w; }); } b.torso.rotation.z = hurts ? Math.sin(gameT * 13 + p.col) * .07 : ps && ps !== 'cover' ? Math.sin(gameT * 5) * .05 : 0; if (hurts) b.torso.rotation.x += .16 + Math.sin(gameT * 9) * .05;
    const gun = p.sp && p.ch === 0 ? 100 : p.sp && p.ch === 4 ? 101 : p.wp; if (b.wp !== gun) { b.arm.clear(); b.arm.add(worldGun(gun)); b.wp = gun; }
    b.dis = (b.dis || 0) + ((p.dead ? 1.02 : 0) - (b.dis || 0)) * Math.min(1, dt * 7); b.mat.userData.dis.value = b.dis < .02 ? 0 : b.dis; if (b.rotor) { const on = p.rotor && !p.dead; b.rotor.visible = !p.dead; b.rotor.userData.disc.visible = on; const q = b.rotor.scale.x + ((on ? 1.05 : .3) - b.rotor.scale.x) * Math.min(1, dt * 12); b.rotor.scale.setScalar(q); b.rotor.rotation.y += dt * (on ? 34 : 1); }
    b.arm.visible = !p.dead && !b.ogre && b.pose !== 'ears' && b.pose !== 'down' && !(p.ch === SCHINO && p.sp && p.tu && p.tu.man); b.tag.visible = !p.dead;
    if (p.ch === 2 && p.sp && !p.dead) { if (!p.pic) p.pic = makePicci(); let t = null, bd = 24; const see = [...enemies.filter(e => !e.dying && e.peer !== p).map(chest)]; if (NET.dm && state.dead <= 0) see.push(new THREE.Vector3(player.pos.x, player.y + 1, player.pos.z)); for (const c of see) { const d = Math.hypot(c.x - p.pos.x, c.y - p.y - 1, c.z - p.pos.z); if (d < bd) { bd = d; t = c; } } movePicci(p.pic, p.pos.x - Math.sin(p.yaw) * .7 - Math.cos(p.yaw) * 1.05, p.y + 1.35, p.pos.z - Math.cos(p.yaw) * .7 + Math.sin(p.yaw) * 1.05, t, dt); if (p.pcN > 0) { p.pcN--; if (t) picciShot(p.pic, t); } } else if (p.pic) { if (p.pic.visible) burst(p.pic.position, 'arc', 12, 6); p.pic.visible = false; }
    b.mat.emissive.setHex(p.foe.flash > 0 ? 0xffffff : p.safe || p.menu && NET.coop ? 0x103838 : p.sp && p.ch === 3 ? 0x4a2600 : p.sp && p.ch === 5 ? 0x8a6200 : p.sp && p.ch === 6 ? 0x3c060a : p.rush ? 0x0c4a20 : 0);
    if (p.rush && !p.dead) { const vx = p.pos.x - (p.rx ?? p.pos.x), vz = p.pos.z - (p.rz ?? p.pos.z), L = Math.hypot(vx, vz); if (L > .02 && L < 4) rushTrail(p.pos.x, p.y, p.pos.z, vx / L, vz / L); } p.rx = p.pos.x; p.rz = p.pos.z; if (p.foe.flash > 0) p.foe.flash -= dt;
    drawTag(b.tag, nameOf(p) + (p.menu ? ' (in menu)' : ''), PCOL[p.col]);
    if (p.dead) p.burst = 0; else if (p.burst > 0) { p.burst--; remoteShot(p); }
    if (NET.dm && !p.dead && !p.safe) foes.push(p.foe);
  }
  if (NET.dm) { enemies.length = 0; enemies.push(...foes); }
}
function worldOut() {
  return [NET.ep, state.wave, state.toSpawn, Math.round(Math.max(0, state.nextWaveT) * 10), state.score, state.kills, Math.round(Math.max(0, NET.lostT) * 10),
    enemies.filter(e => !e.dying).slice(0, 30).map(e => [e.id, e.type === 'rusher' ? 1 : 0, Math.round(e.pos.x * 10), Math.round(e.pos.z * 10), Math.round(e.y * 10), Math.round(e.g.rotation.y * 10), Math.round(e.hp), (e.frozen > 0 ? 1 : 0) | (e.zap > 0 ? 2 : 0)])];
}
let soloT = 0;
function sendState() {
  flushHits(); const now = performance.now(); NET.evs = NET.evs.filter(e => now - e.t < 1200); if (!NET.room) return;
  if (NET.room.alone && NET.room.alone() && !document.hidden && now - soloT < 250) return; soloT = now;   // nobody linked yet: keep a fresh state ready for whoever comes, without packing it thirty times a second
  const out = NET.evs.map(e => e.d);
  const f = (state.crouch > .5 ? 1 : 0) | (state.dead > 0 ? 2 : 0) | (state.running ? 0 : 4) | (state.safe > 0 ? 8 : 0) | (state.rotor > 0 ? 16 : 0) | (state.rushT > 0 ? 32 : 0) | (state.vapeT > 0 ? 64 : 0) | (state.deaf > 0 ? 128 : 0) | (covering() ? 256 : 0);
  const sees = [...NET.peers.values()].filter(p => !p.bot && p.heard && (!p.g || now - p.at < SEEN_MS)).slice(0, 40).map(p => tagOf(p.id)).sort();
  const s = { v: NETV, ct: CONTENT, sn: sees.length ? sees : null, b: Math.floor(now / (NET.on ? 1000 : 10000)), n: NET.name || null, col: NET.col, ch: CHARS[hero.ch].id, mp: NET.on ? MAPS[curMap].id : null, g: null, gm: NET.on ? NET.mode : null, aw: NET.away ? 1 : null, t0: NET.on ? NET.t0 : null, c: NET.mine.length ? NET.mine : null, rd: NET.dm ? NET.round : null, k: NET.on ? NET.kills : null, d: NET.on ? NET.deaths : null,
    p: NET.on ? [Math.round(player.pos.x * 100), Math.round(player.y * 100), Math.round(player.pos.z * 100), Math.round(player.yaw * 100), Math.round(player.pitch * 100), Math.max(0, Math.ceil(player.hp)), GUNS[state.cur].id, NET.shots, f, state.spT > 0 && ((hero.ch !== 0 && hero.ch !== 4) || state.pol > 0) ? 1 : 0, hero.picShots, Math.round(NET.vx * 2), Math.round(NET.vz * 2)] : null, w: NET.coop && NET.isHost ? worldOut() : null, bt: botRows(), tu: NET.on && hero.ch === SCHINO && state.spT > 0 && state.dead <= 0 ? tuOut(hero.tur) : null };
  // the room carries at most 4 KB per player: drop the oldest moments first if a hectic fight would overflow it
  let size = new TextEncoder().encode(JSON.stringify(s)).length + JSON.stringify(out).length + 8; while (size > 3900 && out.length) size -= JSON.stringify(out.shift()).length + 1;
  s.e = NET.on && out.length ? out : null;
  // a message the room refuses would make this player invisible, so strip anything odd and, if one is refused anyway, send the bare essentials for a while
  if (NET.bare > now) s.e = s.c = s.w = s.n = null;
  const txt = JSON.stringify(s); if (txt === NET.lastOut) return; NET.lastOut = txt;
  const out2 = JSON.parse(txt); out2.q = ++NET.sendN; out2.ts = Math.round(now);
  if (NET.on) { const ec = []; for (const p of people()) if (p.ts && ec.length < 8) ec.push(tagOf(p.id), p.ts, Math.round(now - p.at)); if (ec.length) out2.ec = ec; else out2.ec = null; } else out2.ec = null;
  const post = (room, main) => { try { const r = room.presence(out2); if (r && r.catch) r.catch(e => { if (main) refused(e); }); } catch (e) { if (main) refused(e); } };
  post(NET.room, true); if (NET.back && NET.relay) post(NET.back, false);
}
function refused(e) { const now = performance.now(); if (now > NET.bare) console.warn('room refused a message', e && e.code, e && e.message); NET.bare = now + 1500; NET.lastOut = ''; }
function joinBack() {
  if (!NET.room || !NET.room.join || NET.back || NET.backTry > 4) return; NET.backTry++;
  const again = () => { NET.back = null; setTimeout(joinBack, 4000 * NET.backTry); };
  try { NET.room.join('backup').then(r => { NET.back = r; NET.lastOut = ''; r.onConnection(() => {}, again); }, e => { if (!e || e.code !== 'not_permitted') again(); }); } catch (e) {}
}
// who in this game can't see us?
function checkSeen(dt) {
  const me = NET.me && tagOf(NET.me); if (!me) return;
  for (const p of people()) {
    if (p.v < 12 || now12(p) || p.sees.includes(me)) { if (p.told) { p.told = 0; sys(`${nameOf(p)} can see you again`); } p.blind = 0; continue; }
    p.blind += dt; if (p.blind > 1 && !NET.relay) { NET.relay = true; NET.lastOut = ''; }
    if (p.blind > 7 && !p.told) { p.told = 1; sys(`${nameOf(p)} can’t see you. If it lasts, both reload the page`); }
  }
}
const now12 = p => performance.now() - p.at > 2500;   // nothing heard from them lately, so their list says nothing
function netTick(dt) {
  if (dt > 0) { const k = Math.min(1, dt * 25), v = c => Math.max(-20, Math.min(20, c / dt)); NET.vx += (v(player.pos.x - NET.px) - NET.vx) * k; NET.vz += (v(player.pos.z - NET.pz) - NET.vz) * k; NET.px = player.pos.x; NET.pz = player.pos.z; }
  if (NET.away) { NET.away = false; if (NET.on) NET.t0 = Math.max(Date.now(), ...people().map(p => p.t0 + 1)); NET.lastOut = ''; NET.sendT = 0; }   // frames only run while the page is on screen, whatever the last tab event said
  if (NET.room) readPeers();
  if (NET.on) {
    checkSeen(dt); electHost();
    { let el = null; for (const p of mates()) if (p.t0 < NET.t0 && (!el || p.t0 < el.t0)) el = p; const was = NET.lead; NET.lead = !el; if (was !== NET.lead) drawMaps(); if (el && el.mp !== curMap) { setMap(el.mp); freshLife(); respawn(); showBanner(MAPS[curMap].name, `${nameOf(el)} changed the map`); drawMaps(); } }   // whoever has been here longest decides the map
    if (NET.coop && !NET.isHost) { const h = NET.peers.get(NET.host); if (h && h.fresh) applyWorld(h.world); }
    state.safe = Math.max(0, state.safe - dt);
    if (state.dead > 0) { state.dead = Math.max(.001, state.dead - dt); if (NET.dm) { if (!load.open && state.running && state.dead < 2.2) openLoadout(); } else if (state.dead <= .001 && NET.lostT <= 0 && NET.winT <= 0) respawn(); if (state.dead > 0) { ui.run.textContent = NET.lostT > 0 || NET.winT > 0 ? '' : `Back in ${Math.ceil(state.dead)}`; } }
    if (NET.coop && NET.isHost) {
      const all = mates(), up = targets().length, anyDown = state.dead > 0 || all.some(p => p.dead);
      if (NET.lostT > 0) { NET.lostT -= dt; if (NET.lostT <= 0) { NET.ep++; freshLife(); state.nextWaveT = 2; } }
      else if (!up && anyDown && state.wave > 0 && (state.dead > 0 || !state.running) && all.every(p => p.dead || p.menu)) { NET.lostT = 6; lostBanner(); }
    }
    if (NET.dm) {
      const top = Math.max(NET.round, ...mates().map(p => p.rd)); if (top > NET.round) newRound(top);
      if (NET.winT > 0) { NET.winT -= dt; if (NET.winT <= 0) newRound(NET.round + 1); }
      else { const win = NET.kills >= DM_WIN ? myName() : (mates().find(p => p.rd === NET.round && p.k >= DM_WIN) || null); if (win) { NET.winT = NET.kills >= DM_WIN ? 6 : 7.5; bannerText(typeof win === 'string' ? 'You win' : nameOf(win) + ' wins', 'Next round in a moment'); sfx(typeof win === 'string' ? 'win' : 'clear'); MAPS[curMap].won(); } }
    }
    stepBots(dt); stepBodies(dt); if (load.open) markLoadout();
  }
  for (const p of NET.peers.values()) p.fresh = false;
  NET.sendT -= dt; if (NET.sendT <= 0 && (NET.room || NET.on)) { NET.sendT = NET.on ? Math.max(0, NET.sendT + 1 / (NET.coop ? 20 : 30)) : 1.5; sendState(); }
  NET.uiT -= dt; if (NET.uiT <= 0) { NET.uiT = .3; drawTeam(); drawLobby(); }
  if (chatUI.fade > 0) { chatUI.fade -= dt; if (chatUI.fade <= 0) $('chatlog').classList.add('faded'); }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { NET.away = true; sendState(); }   // netTick clears this, and goes to the back of the hosting queue, with the first frame drawn after coming back
});

