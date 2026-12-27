// ---- choosing
function drawChars() {
  const el = $('chars'); if (!el) return; const add = (t, txt, cls) => { const q = document.createElement(t); if (txt !== undefined) q.textContent = txt; if (cls) q.className = cls; return q; }, C = CHARS[hero.ch], more = add('div', undefined, 'chinfo');
  [[padKeys()[0], C.base.name, `${C.base.about}. Every ${C.base.wait} s`], [padKeys()[1], C.special.name, `${C.special.about}. Charges as you fight`]].forEach(([k, n, t]) => { const p = add('p'); p.append(add('kbd', k), add('b', n), ' ' + t); more.append(p); });
  el.replaceChildren(...CHARS.map((c, i) => { const b = add('button', undefined, 'char'); b.type = 'button'; b.dataset.char = i; b.setAttribute('aria-pressed', i === hero.ch); const m = picture(c.folder); if (m) b.append(m); b.append(add('strong', c.name)); return b; }), more);
}
function pickChar(i) { if (i === hero.ch) return; endSpecial(); state.rushT = state.scratchT = state.vapeT = state.puffT = 0; hero.ch = i; state.charge = 0; state.abCd = CHARS[i].base.wait; abKey = ''; choose('camplus-char', CHARS[i].id); drawChars(); drawAbil(); drawLobby(true); NET.sendT = 0; const q = document.querySelector(`[data-char="${i}"]`); if (q) q.focus({ preventScroll: true }); }

