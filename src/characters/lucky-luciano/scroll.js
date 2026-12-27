// Doomscroll: an endless feed of made-up clips, and nobody around can look away
const feedTex = canvasTex(128, 512, g => { const c = ['#ff2f6e', '#2ff0dc', '#ffb01e', '#8f7bff']; for (let i = 0; i < 4; i++) { const y = i * 128; g.fillStyle = c[i]; g.fillRect(0, y, 128, 124); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); if (i % 2) { g.arc(56, y + 52, 26, 0, 7); g.fill(); g.fillStyle = c[i]; g.beginPath(); g.moveTo(48, y + 38); g.lineTo(72, y + 52); g.lineTo(48, y + 66); g.fill(); } else { g.arc(56, y + 44, 18, 0, 7); g.fill(); g.fillRect(34, y + 66, 44, 26); } g.fillStyle = 'rgba(255,255,255,.95)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(112, y + 44 + k * 24, 7, 0, 7); g.fill(); } g.fillRect(8, y + 102, 70, 5); g.fillRect(8, y + 112, 46, 5); g.fillStyle = '#0a0a10'; g.fillRect(0, y + 124, 128, 4); } });
feedTex.repeat.set(1, .5);
const phone = makePhone(feedTex);
const jingle = () => { [659, 988, 784, 1175].forEach((f, k) => bell(f, .14, .16, k * .075)); noise(1600, 3800, .14, .3, 'bandpass', 0, 1.3, .05); thump(110, .55, .35); };
function scrollFx(x, y, z) { for (let k = 0; k < 3; k++) setTimeout(() => { ring({ x, y: y + k * .5, z }, 9, [0xff2f6e, 0x2ff0dc, 0xffb01e][k], .6); }, k * 110); _ab.set(x, y + 1.2, z); burst(_ab, 'void', 6, 12); shock(_ab, 4); sfx(jingle, 0, _ab); }
const showScroll = online('scroll', (p, x, y, z) => scrollFx(x, y, z));
function scroll() {
  const P = player.pos; scrollFx(P.x, player.y, P.z); state.phoneT = 1.1;
  let n = 0; for (const e of enemies) if (!e.dying && Math.hypot(e.pos.x - P.x, e.y - player.y, e.pos.z - P.z) < 9) { stunFoe(e, 3, .8); n++; } if (n) hitFeedback(1);
  showScroll(P.x, player.y, P.z);
}
function botScroll(b, { d3 }) {
  if (d3 > 8) return false; const P = b.pos;
  for (const q of botFoes(b)) if (Math.hypot(q.pos.x - P.x, q.y - b.y, q.pos.z - P.z) < 9) { if (myBot(q.id)) botStun(q.id, .8); else botEv(b, 'z', q.id, .8); }
  showScroll.as(b, P.x, b.y, P.z);
}
function holdPhone() {
  if (state.stun > 0) state.phoneT = 0; if (state.phoneT <= 0) return;   // somebody else's feed is stronger
  const k = Math.min(1, (1.1 - state.phoneT) * 6, state.phoneT * 5); phone.visible = true; phone.position.set(-.2, -.42 + k * .33, -.46); phone.rotation.set(-.12, .28, .06); feedTex.offset.y = -(gameT * 1.9 % 1);
}
