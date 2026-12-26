// ---- choosing: portraits are photographed from the real models
const portraits = [];
function takePortraits() {
  const w = 220, h = 250, S = 2, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, w / h, .1, 20); sc.environment = scene.environment;
  sc.add(new THREE.HemisphereLight(0xcfeaf0, 0x4a3040, .85)); const k = new THREE.DirectionalLight(0xffe0c4, 1.15), r = new THREE.DirectionalLight(0x5ff0ff, .8); k.position.set(-2, 3, 4); r.position.set(3, 2, -3); sc.add(k, r);
  const rt = new THREE.WebGLRenderTarget(w * S, h * S), buf = new Uint8Array(w * h * S * S * 4), cc0 = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); renderer.setClearColor(0, 0);
  for (let i = 0; i < CHARS.length; i++) {
    const G = heroGeo([0x2f9fb0, 0xe0702c, 0xff5ea8, 0x3f8f5a, 0xc8443a, 0x4a62c8, 0xc4202e, 0x2f7fc0, 0x2f8f5a][i], i, false), mat = droneMat(.08, .6), g = new THREE.Group(); mat.userData.dis.value = 0; g.add(new THREE.Mesh(G.body, mat)); const a = new THREE.Mesh(G.l1, mat), b = new THREE.Mesh(G.l2, mat); a.position.set(-.13, .87, 0); b.position.set(.13, .87, .05); b.rotation.x = -.5; g.add(a, b); g.rotation.y = [-.3, .28, -.22, .26, .22, -.2, -.3, -.32, .26][i]; sc.add(g);
    cam.position.set(0, 1.62, 2.75); cam.lookAt(0, 1.44, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, w * S, h * S, buf);
    const big = document.createElement('canvas'); big.width = w * S; big.height = h * S; const id = new ImageData(new Uint8ClampedArray(buf), w * S, h * S), cv = document.createElement('canvas'); cv.width = w; cv.height = h; big.getContext('2d').putImageData(id, 0, 0); const x = cv.getContext('2d'); x.translate(0, h); x.scale(1, -1); x.drawImage(big, 0, 0, w, h); portraits.push(cv.toDataURL()); sc.remove(g); mat.dispose();
  }
  renderer.setRenderTarget(null); renderer.setClearColor(cc0, ca); rt.dispose(); drawChars();
}
function drawChars() {
  const el = $('chars'); if (!el) return; const add = (t, txt, cls) => { const q = document.createElement(t); if (txt !== undefined) q.textContent = txt; if (cls) q.className = cls; return q; }, C = CHARS[hero.ch], more = add('div', undefined, 'chinfo');
  [[padKeys()[0], C.base, `${C.about[0]}. Every ${C.cd} s`], [padKeys()[1], C.special, `${C.about[1]}. Charges as you fight`]].forEach(([k, n, t]) => { const p = add('p'); p.append(add('kbd', k), add('b', n), ' ' + t); more.append(p); });
  el.replaceChildren(...CHARS.map((c, i) => { const b = add('button', undefined, 'char'); b.type = 'button'; b.dataset.char = i; b.setAttribute('aria-pressed', i === hero.ch); if (portraits[i]) { const m = new Image(); m.src = portraits[i]; m.alt = ''; b.append(m); } b.append(add('strong', c.name)); return b; }), more);
}
function pickChar(i) { if (i === hero.ch) return; endSpecial(); state.rushT = state.scratchT = state.vapeT = state.puffT = 0; hero.ch = i; state.charge = 0; state.abCd = CHARS[i].cd; abKey = ''; try { localStorage.setItem('duskyard-char', String(i)); } catch (e) {} drawChars(); drawAbil(); drawLobby(true); NET.sendT = 0; const q = document.querySelector(`[data-char="${i}"]`); if (q) q.focus({ preventScroll: true }); }

