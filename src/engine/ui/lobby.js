// ---- chat and lobby
const chatUI = { open: false, fade: 0 };
function bannerText(a, b) { ui.banner.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; ui.banner.append(s); } ui.banner.style.opacity = 1; bannerT = 5; }
function addChat(m) {
  NET.chat.push(m); if (NET.chat.length > 60) NET.chat.shift();
  const line = () => { const d = document.createElement('div'); if (m.who) { const b = document.createElement('b'); b.textContent = m.who(); b.style.color = hexs(PCOL[m.col]); d.append(b, ' ' + m.t); } else { d.className = 'sys'; d.textContent = m.t; } return d; };
  const a = $('chatlog'), b = $('lobbylog'); a.append(line()); while (a.children.length > 7) a.firstChild.remove();
  const stick = b.scrollTop + b.clientHeight > b.scrollHeight - 30; b.append(line()); while (b.children.length > 60) b.firstChild.remove(); if (stick) b.scrollTop = b.scrollHeight;
  a.classList.remove('faded'); chatUI.fade = 9; if (m.who && !m.me) sfx('chat');
}
function sys(t) { addChat({ t }); }
// who took out whom, under the player list: newest first, gone after a few seconds
const shortName = p => p.bot ? CHARS[p.ch].name : nameOf(p);
function killFeed(who, wp, victim) {   // each side: [name, colour, is it me]
  const L = $('killlog'), d = document.createElement('div'), nm = ([n, c, me]) => { const b = document.createElement('b'), i = document.createElement('i'); i.style.background = hexs(PCOL[c]); b.append(i, n); if (me) b.className = 'me'; return b; };
  if (who) { const w = document.createElement('span'); w.textContent = weaponName(wp); d.append(nm(who), w, nm(victim)); } else { const w = document.createElement('span'); w.textContent = 'went down'; d.append(nm(victim), w); }
  if (who && who[2]) d.className = 'mine'; else if (victim[2]) d.className = 'lost'; d.t = 8; L.prepend(d); while (L.children.length > 4) L.lastChild.remove();
}
const MULTI = ['', '', 'Double kill', 'Triple kill', 'Four in a row', 'Unstoppable']; let multiN = 0, multiT = -99;
function killPop(p) {
  multiN = gameT - multiT < 4.5 ? multiN + 1 : 1; multiT = gameT; const el = (t, x) => { const e = document.createElement(t); if (x) e.textContent = x; return e; }, d = el('div'), f = el('div'); d.className = 'kp'; f.className = 'face'; f.style.setProperty('--c', hexs(PCOL[p.col]));
  for (let i = 0; i < 2; i++) { const s = el('span'); const im = picture(CHARS[p.ch].folder); if (im) s.append(im); f.append(s); } f.append(el('i'));
  if (multiN > 1) d.append(el('em', MULTI[Math.min(5, multiN)])); d.append(f, el('b', shortName(p))); $('killpop').replaceChildren(d); d.addEventListener('animationend', e => { if (e.target === d) d.remove(); });
}
const meSide = () => [myName(), NET.col, true], side = p => [shortName(p), p.col, false];
function stepFeed(dt) { for (const d of [...$('killlog').children]) { d.t -= dt; if (d.t <= 0) d.remove(); else if (d.t < .6) d.style.opacity = d.t / .6; } }
function say(t) { t = clean(t, CHAT_BYTES); if (!t || !NET.room) return; NET.mine.push([++NET.chatN, t]); if (NET.mine.length > 3) NET.mine.shift(); addChat({ who: myName, col: NET.col, t, me: true }); NET.sendT = 0; }
function openChat() { if (!NET.room) return; chatUI.open = true; for (const k in keys) keys[k] = false; mouseDown = aimDown = false; $('chatbox').classList.add('open'); $('chatlog').classList.remove('faded'); chatUI.fade = 1e9; $('chatin').value = ''; $('chatin').focus(); }
function closeChat() { if (!chatUI.open) return; chatUI.open = false; chatUI.fade = 5; $('chatbox').classList.remove('open'); $('chatin').blur(); }
$('chatin').addEventListener('keydown', e => { e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Enter') { say(e.target.value); closeChat(); e.preventDefault(); } else if (e.key === 'Escape') closeChat(); });
$('chatin').addEventListener('blur', closeChat);
$('lobbyform').addEventListener('submit', e => { e.preventDefault(); say($('lobbyin').value); $('lobbyin').value = ''; });
for (const id of ['lobbyin', 'nick']) $(id).addEventListener('keydown', e => e.stopPropagation());
$('nick').value = NET.name;
$('nick').addEventListener('input', e => { NET.name = clean(e.target.value, NAME_MAX * 4).slice(0, NAME_MAX); try { localStorage.setItem('duskyard-name', NET.name); } catch (x) {} NET.sendT = Math.min(NET.sendT, .4); drawLobby(true); });
let lobbyKey = '';
function drawLobby(force) {
  const st = $('netstatus'), ps = [...NET.peers.values()].filter(p => !p.bot), ok = NET.status === 'on';
  const key = [NET.status, DX.busy, DX.msg, NET.name, NET.mode, NET.col, hero.ch, curMap, NET.myBy && NET.names[NET.myBy], ...ps.map(p => [p.id, nameOf(p), p.g, p.live, p.col, p.ch, p.mp, p.v, p.ct, p.told, NET.muted.has(p.id)])].join('|'); if (key === lobbyKey && !force) return; lobbyKey = key;
  st.textContent = DX.busy || DX.msg ? DX.busy || DX.msg : ok ? (ps.length ? `${ps.length + 1} people here` : /^http/.test(location.protocol) ? 'Send the link to your friends: it opens the game in this lobby. Press Play whenever you like; they can join a match in progress.' : 'Send the code to your friends. They open the game, type it and press Join.') : 'Play with friends: create a lobby and send them the link or code, or type the code they sent you.';
  $('lobbyin').disabled = !ok; $('lobbysend').disabled = !ok;
  const ul = $('people'), row = (name, col, what, p) => { const li = document.createElement('li'), i = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span'); i.style.background = hexs(PCOL[col]); b.textContent = name; s.textContent = what; li.append(i, b, s); if (p) { const m = document.createElement('button'); m.type = 'button'; m.textContent = NET.muted.has(p.id) ? 'Unmute' : 'Mute'; m.dataset.mute = p.id; m.setAttribute('aria-label', m.textContent + ' ' + name); li.append(m); } return li; };
  const what = (g, ch, mp) => CHARS[ch].name + ', ' + (g ? 'playing on ' + MAPS[mp].name : 'in the menu');
  ul.replaceChildren(); if (ok) { ul.append(row(myName() === 'You' ? 'You' : myName() + ' (you)', NET.col, what(NET.mode, hero.ch, curMap))); for (const p of ps) ul.append(row(nameOf(p), p.col, p.heard && p.other ? (p.v < NETV ? 'older version, can’t play with you: ask them to reopen the game' : p.v > NETV ? 'newer version: reopen the game to play together' : 'other characters, weapons or maps: open the game from the same link to play together') : (p.live ? what(p.g, p.ch, p.mp) : 'away') + (p.told ? ', can’t see you' : ''), p)); }
  $('nick').placeholder = (NET.myBy && NET.names[NET.myBy]) || 'Your name';
}
$('people').addEventListener('click', e => { const id = e.target.dataset && e.target.dataset.mute; if (!id) return; if (NET.muted.has(id)) NET.muted.delete(id); else NET.muted.add(id); drawLobby(true); });
// how much height the chat may take. Asking the page for sizes is slow, so only when something there has changed
let chatKey = '';
function fitChat() {
  const a = $('killlog'), k = [a.childElementCount, $('team').childElementCount, chatUI.open, $('chatlog').classList.contains('faded'), innerWidth, innerHeight, $('chatlog').childElementCount, NET.on, state.running].join(); if (k === chatKey) return; chatKey = k;
  const room = () => $('chat').getBoundingClientRect().bottom - (a.children.length ? a : $('team')).getBoundingClientRect().bottom - 12 - ($('chatbox').offsetHeight || 0); let h = room(); while (h < 26 && a.children.length > 2 && !$('chatlog').classList.contains('faded')) { a.lastChild.remove(); h = room(); } $('chatlog').style.maxHeight = Math.max(chatUI.open ? 70 : 24, h) + 'px';
}
let teamKey = '';
function drawTeam() {
  fitChat();
  const el = $('team'); if (!NET.on) { if (el.firstChild) el.replaceChildren(); teamKey = ''; return; }
  const rows = [{ n: myName(), col: NET.col, hp: state.dead > 0 ? 0 : player.hp, k: NET.kills, me: 1 }, ...mates().map(p => ({ n: p.bot ? CHARS[p.ch].name : nameOf(p), col: p.col, hp: p.dead ? 0 : p.hp, k: p.k, ping: p.bot ? 0 : p.ping }))]; if (NET.dm) rows.sort((a, b) => b.k - a.k);
  const key = rows.map(r => [r.n, r.col, Math.round(r.hp), r.k, Math.round(r.ping || 0)].join()).join('|'); if (key === teamKey) return; teamKey = key;
  el.replaceChildren(...rows.slice(0, 10).map(r => { const d = document.createElement('div'), b = document.createElement('b'), h = document.createElement('i'), f = document.createElement('u'), k = document.createElement('span'); b.textContent = r.n; b.style.color = hexs(PCOL[r.col]); f.style.width = Math.max(0, Math.min(100, r.hp)) + '%'; f.style.background = hexs(PCOL[r.col]); h.append(f); k.textContent = r.hp <= 0 ? 'down' : r.k; d.append(b, h, k); if (r.ping) { const m = document.createElement('small'); m.textContent = Math.round(r.ping) + ' ms'; m.className = r.ping < 90 ? 'fast' : r.ping < 180 ? 'ok' : 'slow'; d.append(m); } return d; }));
}
function setLabels() { keyLabels(); $('waveLbl').textContent = NET.dm ? 'Round' : 'Wave'; $('scoreLbl').textContent = NET.dm ? 'Deaths' : 'Score'; $('killLbl').textContent = NET.dm ? `Kills to ${DM_WIN}` : NET.coop ? 'Team kills' : 'Kills'; }
// ---- lobby: start a game, or type a friend's code
const DX = { busy: '', msg: '' }, WHY = { 'peer-unavailable': 'No game with that code. Check the letters, and that your friend still has the game open.', blocked: 'Found the game, but your two networks won’t link directly. Try a phone hotspot on one side.', timeout: 'Your friend’s game didn’t answer. Try again in a moment.', network: 'Can’t reach the matchmaking service. Check your internet and try again.', 'browser-incompatible': 'This browser can’t make direct connections. Use a recent Chrome, Edge, Firefox or Safari.' };
function drawDirect() {
  const R = DIRECT.cur; $('dxOut').hidden = !!R; $('dxIn').hidden = !R; $('dxStart').disabled = $('dxJoin').disabled = !!DX.busy; $('dxCode').textContent = R ? R.code : ''; $('dxCopy').textContent = DX.copied ? 'Copied' : /^http/.test(location.protocol) ? 'Copy link' : 'Copy code';
}
function useRoom(R) {
  DIRECT.cur = R; NET.room = R; NET.status = 'on'; NET.peers.forEach((p, id) => { if (!p.bot) { dropBody(p); NET.peers.delete(id); } }); NET.lastOut = ''; NET.sendT = 0; NET.upT = performance.now(); R.onState = () => { NET.lastOut = ''; NET.sendT = 0; };
  R.onEnd = () => { DIRECT.cur = null; NET.room = null; NET.status = 'off'; for (const [id, p] of [...NET.peers]) if (!p.bot) { dropBody(p); NET.peers.delete(id); } drawDirect(); drawLobby(true); }; if (/^http/.test(location.protocol)) try { history.replaceState(null, '', '#' + R.code); } catch (e) {}
  drawDirect(); drawLobby(true);
}
async function dxGo(join) {
  if (DX.busy || DIRECT.cur) return; const code = $('dxType').value.toUpperCase().replace(/[^A-Z]/g, ''); if (join && code.length !== 5) { DX.msg = 'The code has five letters.'; drawLobby(true); $('dxType').focus(); return; }
  DX.busy = join ? 'Connecting to ' + code + '…' : 'Opening a room…'; DX.msg = ''; drawDirect(); drawLobby(true); const R = new DIRECT.Room(join ? code : DIRECT.Room.code());
  try { await (join ? R.join() : R.start()); DX.busy = ''; useRoom(R); } catch (e) { R.shut(); DX.busy = ''; DX.msg = WHY[e && e.type] || WHY.network; drawDirect(); drawLobby(true); }
}
$('dxStart').addEventListener('click', () => dxGo(false)); $('dxForm').addEventListener('submit', e => { e.preventDefault(); dxGo(true); });
$('dxType').addEventListener('keydown', e => e.stopPropagation()); $('dxType').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5); if (DX.msg) { DX.msg = ''; drawLobby(true); } });
$('dxLeave').addEventListener('click', () => { if (NET.on) mainMenu(); DIRECT.cur && DIRECT.cur.leave(); try { history.replaceState(null, '', location.pathname); } catch (e) {} });
$('dxCopy').addEventListener('click', async () => { const R = DIRECT.cur; if (!R) return; const t = /^http/.test(location.protocol) ? location.href.split('#')[0] + '#' + R.code : R.code; try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (x) {} a.remove(); } DX.copied = true; drawDirect(); setTimeout(() => { DX.copied = false; drawDirect(); }, 1600); });
addEventListener('pagehide', () => { const R = DIRECT.cur; if (R) R.all({ bye: 1 }); });
NET.col = Math.random() * PCOL.length | 0; NET.status = 'off'; drawDirect(); drawLobby(true);
{ const h = location.hash.slice(1).toUpperCase(); if (/^[A-Z]{5}$/.test(h)) { $('dxType').value = h; dxGo(true); } }

