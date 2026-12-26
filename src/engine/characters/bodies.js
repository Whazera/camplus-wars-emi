// ---- bodies: big heads, clear shapes, clothes in the player's colour
const HERO_GEO = {};
function heroGeo(col, ch, ogre, pose = 0) {
  const key = col + '-' + ch + '-' + (ogre ? 1 : 0) + (pose ? 'p' + pose : ''), ears = pose === 1; if (HERO_GEO[key]) return HERO_GEO[key];
  const X = new THREE.BoxGeometry(1, 1, 1), S = new THREE.SphereGeometry(1, 14, 10), cy = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), co = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n), to = (r, t, a = 6.284) => new THREE.TorusGeometry(r, t, 6, 18, a), z3 = [0, 0, 0], H = Math.PI / 2, both = f => [...f(-1), ...f(1)];
  const dim = new THREE.Color(col).multiplyScalar(.62).getHex(), D = 0x20262d, K = 0x14141a, W = 0xf4f1ea;
  const face = (y, r, skin, o) => [[S, [0, y, 0], z3, [r, r * 1.1, r], skin, 0], ...both(s => [[S, [s * r * .38, y + r * .12, r * .84], z3, [r * .17, r * .2, r * .12], W, .12], [S, [s * r * .38, y + r * .1, r * .95], z3, r * .085, 0x2a1c14, 0], [X, [s * r * .4, y + r * .46, r * .86], [0, 0, s * -.12], [r * .34, r * .08, r * .1], o.hair, 0], [S, [s * r * .99, y, 0], z3, [r * .14, r * .22, r * .18], skin, 0]]), [S, [0, y - r * .12, r * 1.0], z3, [r * .13, r * .15, r * .14], o.nose || skin, 0], [X, [0, y - r * .5, r * .85], z3, [r * .4, r * .07, r * .1], o.lip || 0x9c4a3c, 0], ...both(s => [[X, [s * r * .27, y - r * .44, r * .82], [0, s * .3, s * .75], [r * .2, r * .07, r * .1], o.lip || 0x9c4a3c, 0]])];
  const specs = (y, r) => [...both(s => [[to(r * .27, r * .055), [s * r * .38, y + r * .1, r * 1.03], z3, 1, K, 0], [X, [s * r * .86, y + r * .14, r * .52], [0, s * -.36, 0], [r * .06, r * .07, r * 1.02], K, 0]]), [X, [0, y + r * .14, r * 1.06], z3, [r * .24, r * .07, r * .06], K, 0]];
  const hx = ch === 2 ? .345 : .275, up = (skin, sleeve, w, y, r) => both(s => [[S, [s * w, y, 0], z3, r * 1.75, sleeve, 0], limb([s * w, y, 0], [s * (w + .17), y + .07, .17], r * 1.3, r * 1.1, sleeve), limb([s * (w + .17), y + .07, .17], [s * (hx + .02), 1.64, .06], r * 1.02, r * .8, skin), [S, [s * hx, 1.7, .03], [0, 0, s * .12], [.045, .115, .09], skin, 0]]);
  const cover = pose === 4, cs = ch === 6 ? -1 : 1, cw = ch === 7 ? .42 : ch === 1 ? .4 : .33, csk = [0xf3c3a0, 0xeebb98, 0xeebb98, 0xe6b08a, 0xefc09a, 0xe6b08a, 0xe2ad86, 0xe8b18c, 0xe9b48e][ch];
  const over = cover ? [limb([cs * cw, 1.36, 0], [cs * (cw + .15), 1.5, .24], .1, .085, ch === 6 ? 0x17181d : col), limb([cs * (cw + .15), 1.5, .24], [cs * .15, 1.69, .33], .075, .06, csk), [S, [cs * .05, 1.695, .31], [0, 0, cs * .05], [.14, .088, .06], csk, 0], ...[0, 1, 2, 3].map(k => [S, [cs * -.095, 1.752 - k * .038, .285], [0, cs * -.35, 0], [.1, .021, .04], csk, 0])] : [];
  const fg = l => cover ? forge([...l.filter(q => !(q[1][2] > .42 && q[1][0] > .1)), ...over]) : forge(ears ? l.filter(q => !(q[1][2] > .42 && q[1][0] > .1)) : l);   // hands on the ears: whatever they held is put away
  const arms = (skin, sleeve, w, y, r = .075) => ears ? up(skin, sleeve, w, y, r) : (cover ? f => f(-cs) : both)(s => [[S, [s * w, y, 0], z3, r * 1.75, sleeve, 0], [cy(r * 1.25, r * 1.1, .3), [s * (w + .02), y - .16, .06], [-.35, 0, s * .1], 1, sleeve, 0], [cy(r, r * .85, .3), [s * (w - .1), y - .24, .27], [H - .25, 0, s * .55], 1, skin, 0], [S, [s * (w - .18), y - .22, .43], z3, r * 1.05, skin, 0]]);
  const leg = (trouser, shoe, w = 1) => forge([[cy(.115 * w, .1 * w, .44), [0, -.2, 0], z3, 1, trouser, 0], [cy(.095 * w, .085 * w, .42), [0, -.58, 0], z3, 1, trouser, 0], [X, [0, -.81, .05], z3, [.17 * w, .1, .33], shoe, 0], [X, [0, -.855, .05], z3, [.175 * w, .03, .34], W, 0]]);
  let body, l1, l2, s = 1;
  if (ogre) {
    const sk = 0x7a6cb0, dk = 0x574a8c, hair = K;
    body = forge([...face(1.68, .27, sk, { hair, nose: 0x9a82c8, lip: 0x3a2c5c }), ...specs(1.68, .27), ...(ears ? both(q => [limb([q * .5, 1.4, 0], [q * .72, 1.4, .2], .17, .15, sk), limb([q * .72, 1.4, .2], [q * .36, 1.64, .08], .15, .12, dk), [S, [q * .33, 1.7, .04], z3, [.08, .15, .13], sk, 0]]) : []), ...both(q => [[co(.05, .17), [q * .11, 1.53, .27], [.15, 0, q * -.12], 1, 0xfff0cc, 0], [co(.07, .3), [q * .2, 1.98, .02], [0, 0, q * -.55], 1, 0xd8c8a0, 0], [S, [q * .5, 1.4, 0], z3, [.24, .22, .24], sk, 0], [cy(.16, .14, .42), [q * .6, 1.14, .1], [-.3, 0, q * .16], 1, sk, 0], [cy(.15, .19, .4), [q * .58, .9, .34], [H - .5, 0, q * .1], 1, dk, 0], [S, [q * .56, .84, .58], z3, [.2, .19, .2], sk, 0], [X, [q * .56, .9, .77], z3, [.24, .06, .03], 0xfff0cc, 0], [S, [q * .3, 1.5, -.2], z3, .1, 0x4f7a5c, 0]]).filter(q => !ears || Math.abs(q[1][0]) <= .5),
      [S, [0, 1.93, -.05], z3, [.17, .09, .18], hair, 0], [S, [0, 1.14, .02], z3, [.5, .47, .44], col, 0], [S, [0, 1.0, .12], z3, [.44, .33, .42], sk, 0], [S, [0, .98, .53], z3, .035, dk, 0], [cy(.36, .38, .1, 14), [0, .82, .02], z3, 1, 0x4a2f20, 0], [X, [0, .82, .4], z3, [.14, .12, .04], 0xffc83a, .5]]);
    l1 = l2 = forge([[cy(.19, .17, .44), [0, -.2, 0], z3, 1, 0x3a2c2c, 0], [cy(.16, .15, .4), [0, -.55, 0], z3, 1, sk, 0], [X, [0, -.8, .08], z3, [.28, .13, .42], sk, 0]]); s = 1.42;
  } else if (ch === 0) {
    const sk = 0xf3c3a0, hair = 0xf4cc52, fr = 0xb96a34, tufts = [];
    for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283, q = k % 2 ? 1 : .8; tufts.push([co(.085, .24 * q + .05, 5), [Math.sin(a) * .15, 1.9 - Math.max(0, Math.cos(a)) * .0, Math.cos(a) * .14 - .02], [Math.cos(a) * .85, 0, -Math.sin(a) * .85], 1, k % 3 ? hair : 0xe0ae34, 0]); }
    const freck = [[.07, 0], [.11, .018], [.15, -.004], [.09, -.03], [.13, -.028], [.03, .012]];
    body = fg([...face(1.68, .24, sk, { hair: 0xd9a93c }), ...tufts, [S, [0, 1.82, -.04], z3, [.225, .15, .225], hair, 0], [co(.09, .26, 5), [.03, 2.0, .06], [.5, 0, -.2], 1, hair, 0],
      ...both(q => freck.map(([x, y]) => [X, [q * x, 1.655 + y, .24 * Math.sqrt(Math.max(.1, 1 - (x / .24) ** 2)) + .004], z3, [.014, .014, .012], fr, 0])),
      [cy(.27, .22, .56), [0, 1.16, 0], z3, [1, 1, .72], col, 0], [to(.12, .05), [0, 1.42, -.03], [H, 0, 0], 1, dim, 0], [X, [0, 1.16, .195], z3, [.025, .5, .02], W, 0], [X, [0, 1.0, .19], z3, [.28, .13, .03], dim, 0], [cy(.215, .215, .1), [0, .87, 0], z3, [1, 1, .72], 0x31466e, 0], ...arms(sk, col, .33, 1.36)]);
    l1 = leg(0x31466e, 0xe8e8e8);
    l2 = forge([[cy(.115, .105, .3), [0, -.14, 0], z3, 1, 0x31466e, 0], [cy(.12, .12, .05), [0, -.29, 0], z3, 1, 0x8fa4b0, 0], [cy(.1, .1, .2, 14), [0, -.41, 0], [0, 0, H], 1, 0xc4d2da, 0], [cy(.055, .055, .22, 12), [0, -.41, 0], [0, 0, H], 1, 0x2ff0dc, 4.5], [X, [0, -.41, .1], z3, [.07, .13, .03], 0x2ff0dc, 3], [cy(.05, .045, .34), [-.04, -.62, -.02], z3, 1, 0xc4d2da, 0], [cy(.03, .03, .34), [.05, -.62, .02], z3, 1, 0x65757f, 0], [X, [0, -.81, .05], z3, [.17, .1, .33], 0x9fb2bc, 0], [X, [0, -.79, .2], z3, [.1, .03, .05], 0x2ff0dc, 2.4]]);
  } else if (ch === 1) {
    const sk = 0xe9b48e;
    body = fg([...face(1.69, .25, sk, { hair: K }), ...specs(1.69, .25), [S, [0, 1.8, -.045], z3, [.262, .205, .255], K, 0], ...[-2, -1, 0, 1, 2].map(k => [S, [k * .075, 1.915 - Math.abs(k) * .018, .12], z3, [.07, .06, .1], K, 0]), [S, [0, 1.5, .08], z3, [.16, .07, .13], 0xdca47e, 0],
      [S, [0, 1.08, .06], z3, [.42, .4, .42], col, 0], [cy(.24, .34, .3), [0, 1.32, 0], z3, [1.1, 1, .82], col, 0], [cy(.42, .42, .055, 18), [0, 1.03, .06], z3, 1, W, 0], [cy(.41, .41, .045, 18), [0, 1.16, .062], z3, 1, W, 0], [cy(.31, .29, .13, 14), [0, .81, .02], z3, 1, 0x4c4238, 0], ...arms(sk, col, .4, 1.34, .088),
      [cy(.028, .028, .16), [.25, 1.16, .52], [.5, 0, .5], 1, W, 0], [S, [.3, 1.25, .56], z3, [.075, .095, .075], 0xb5652c, 0]]);
    l1 = l2 = leg(0x4c4238, 0xc8442f, 1.25);
  } else if (ch === 2) {
    const sk = 0xeebb98;
    body = fg([...face(1.68, .235, sk, { hair: K }), ...specs(1.68, .235), [S, [0, 1.8, -.045], z3, [.25, .2, .245], K, 0], [X, [-.07, 1.88, .165], [.35, 0, .35], [.24, .1, .12], K, 0], [X, [.1, 1.885, .16], [.35, 0, -.25], [.15, .09, .11], K, 0],
      [to(.275, .032, Math.PI), [0, 1.7, -.01], z3, [1, 1.08, 1], K, 0], ...both(q => [[cy(.115, .115, .09, 14), [q * .27, 1.68, 0], [0, 0, H], 1, K, 0], [cy(.08, .08, .1, 14), [q * .28, 1.68, 0], [0, 0, H], 1, col, 1.6]]),
      [cy(.25, .2, .58), [0, 1.16, 0], z3, [1, 1, .7], 0x2c313c, 0], [X, [0, 1.24, .17], z3, [.32, .1, .03], col, .35], [to(.12, .05), [0, 1.43, -.04], [H, 0, 0], 1, 0x3c4250, 0], ...both(q => [[cy(.008, .008, .16), [q * .05, 1.33, .185], z3, 1, W, 0]]), [cy(.2, .2, .1), [0, .87, 0], z3, [1, 1, .7], 0x1c1e26, 0], ...arms(sk, 0x2c313c, .31, 1.37, .068)]);
    l1 = l2 = leg(0x3a3f4c, col, .9);
  } else if (ch === 3) {
    // Emiliano: a head full of curls, a beer in his left hand, a rotor on his belt
    const sk = 0xe6b08a, curls = [], I = new THREE.IcosahedronGeometry(1, 0);
    for (let i = 0; i < 92; i++) { const y = 1 - i / 91 * 1.35, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .42 && y < .5) continue; const q = .057 + (i * 7 % 5) * .006; curls.push([I, [x * .245, 1.72 + y * .25, z * .24 - .02], [i, i * 2, i * 3], q, i % 4 ? 0x17141a : 0x2a242c, 0]); }
    body = fg([...face(1.68, .235, sk, { hair: K }), ...curls, [cy(.27, .22, .58), [0, 1.16, 0], z3, [1, 1, .72], col, 0], [X, [0, 1.27, .19], z3, [.3, .05, .02], W, 0], [X, [0, 1.17, .185], z3, [.3, .05, .02], W, 0], [cy(.215, .215, .1), [0, .87, 0], z3, [1, 1, .74], 0x2f3b52, 0],
      [cy(.225, .225, .055), [0, .93, 0], z3, [1, 1, .76], 0x4a2f20, 0], [cy(.06, .06, .08), [0, .92, .19], z3, 1, 0xc4d2da, 0], [cy(.03, .03, .1), [0, .95, .19], z3, 1, 0xffb01e, 1], ...arms(sk, col, .33, 1.36),
      [cy(.042, .042, .16), [.17, 1.21, .5], z3, 1, 0x7a3f14, .12], [cy(.016, .036, .06), [.17, 1.32, .5], z3, 1, 0x7a3f14, .12], [cy(.015, .015, .06), [.17, 1.37, .5], z3, 1, 0x7a3f14, .12], [cy(.018, .018, .015), [.17, 1.405, .5], z3, 1, 0xffc83a, .5], [cy(.0435, .0435, .07), [.17, 1.2, .5], z3, 1, 0xfff0c8, .1]]);
    l1 = l2 = leg(0x2f3b52, 0x8a4a2a);
  } else if (ch === 5) {
    // Federico: glasses, black hair, plenty of it on his chest and arms too, a filled-in slip in his hand
    const sk = 0xdba57c, fuzz = [], tuft = (x, y, z, a, b, q = 1) => fuzz.push([co(.009 * q, .042 * q, 4), [x, y, z], [a, 0, b], 1, K, 0]);
    for (let i = 0; i < 26; i++) { const x = ((i * 37) % 26 - 12.5) / 26 * .19, y = 1.2 + ((i * 11) % 26) / 26 * .2; if (Math.abs(x) < (y - 1.17) * .5) tuft(x, y, .178 + (1.3 - Math.abs(y - 1.3)) * .012, 1.2 + (i % 3) * .3, (i % 5 - 2) * .4, 1.1); }
    for (const q of [-1, 1]) for (let i = 0; i < 14; i++) { const t = i / 13; tuft(q * (.27 - t * .1) + (i % 3 - 1) * .035, 1.2 - t * .02, .14 + t * .24, 1.25 + (i % 3) * .12, q * (i % 3 - 1) * .5, .8); }
    const beard = []; for (let i = 0; i < 40; i++) { const a = (i / 39 - .5) * 2.5, y = 1.5 + (i * 7 % 6) * .022 + Math.abs(a) * .03, q = Math.sqrt(Math.max(.2, 1 - ((y - 1.56) / .15) ** 2)); beard.push([X, [Math.sin(a) * .217 * q, y, .012 + Math.cos(a) * .215 * q], [i, a, i], [.016, .016, .01], 0x2f2523, 0]); }
    const lock = (x, y, z, a, b, w, l) => [S, [x, y, z], [a, 0, b], [w, .05, l], (x * 100 | 0) % 2 ? 0x201d25 : K, 0];
    body = fg([...face(1.68, .235, sk, { hair: K }), ...specs(1.68, .235), [S, [0, 1.555, .015], z3, [.214, .14, .204], 0x5d473c, 0], [X, [0, 1.565, .219], z3, [.095, .018, .012], 0xb0594a, 0], ...beard, ...both(q => [[X, [q * .034, 1.606, .232], [0, 0, q * -.18], [.07, .02, .018], 0x2b2322, 0]]), ...both(q => [[X, [q * .215, 1.7, .075], z3, [.03, .15, .09], K, 0]]),
      [S, [0, 1.8, -.045], z3, [.258, .2, .25], K, 0], ...[-2, -1, 0, 1, 2].map(k => lock(k * .085, 1.945 - Math.abs(k) * .022, .085, .42, -k * .22, .062, .15)), ...[-1.5, -.5, .5, 1.5].map(k => lock(k * .1, 1.975 - Math.abs(k) * .026, -.03, .12, -k * .24, .07, .16)),
      [cy(.265, .22, .58), [0, 1.16, 0], z3, [1, 1, .72], col, 0], [cy(.13, .13, .1), [0, 1.44, 0], z3, 1, sk, 0], [X, [0, 1.375, .165], z3, [.17, .1, .05], sk, 0], [X, [0, 1.29, .17], z3, [.12, .1, .045], sk, 0], [X, [0, 1.215, .172], z3, [.06, .07, .04], sk, 0], ...both(q => [[X, [q * .085, 1.32, .186], [0, 0, q * -.38], [.045, .28, .03], dim, 0]]), [to(.1, .012), [0, 1.41, .09], [H - .75, 0, 0], 1, 0xffc83a, .35],
      [cy(.21, .21, .1), [0, .87, 0], z3, [1, 1, .73], 0x2c4a3c, 0], ...arms(sk, col, .33, 1.36, .078), ...(ears ? fuzz.slice(0, -28) : fuzz),
      [X, [.2, 1.27, .53], [-.18, -.12, .05], [.2, .34, .012], 0xfbf7ea, .12], [X, [.2, 1.415, .512], [-.18, -.12, .05], [.2, .055, .014], 0x1fa05a, .25], ...[0, 1, 2, 3, 4].flatMap(r => [0, 1, 2].map(c => [X, [.142 + c * .052, 1.35 - r * .042, .5225 + r * .0076 + c * .0065], [-.18, -.12, .05], [.032, .018, .012], (r * 2 + c) % 3 ? 0x9aa6a0 : 0xe03a3a, (r * 2 + c) % 3 ? 0 : .3]))]);
    l1 = l2 = leg(0x2c4a3c, 0xf0f0ea);
  } else if (ch === 6) {
    // Davide: jacket and tie, black hair, a beard nobody has trimmed, always on the phone
    const JK = 0x17181d, LP = 0x2b2c34, sk = 0xe2ad86, beard = [], hair = []; const lock = (x, y, z, a, b, w, l, c = K) => [S, [x, y, z], [a, 0, b], [w, .045, l], c, 0];
    for (let i = 0; i < 46; i++) { const a = (i / 45 - .5) * 2.9, r = i * 7 % 5, y = 1.46 + r * .034 + Math.abs(a) * .045; if (Math.abs(a) < .33 && y > 1.55 && y < 1.6) continue; beard.push([co(.024, .075 + (i * 5 % 4) * .014, 4), [Math.sin(a) * .222, y, .01 + Math.cos(a) * .222], [2.7 + (i % 3) * .2, a, (i % 5 - 2) * .22], 1, i % 3 ? 0x17141a : 0x2b2427, 0]); }
    for (let i = 0; i < 15; i++) { const a = i * 2.4, q = .05 + (i * 7 % 9) / 9 * .15; hair.push(lock(Math.sin(a) * q, 1.985 - q * q * 2.6, Math.cos(a) * q - .02, .3 + Math.cos(a) * .7, -Math.sin(a) * .8, .05, .1, i % 4 ? K : 0x25222a)); }
    const arm = (cover ? [] : arms(sk, JK, .33, 1.36, .078).slice(0, 4)), sl = [limb([.34, 1.36, 0], [.47, 1.17, .17], .125, .095, JK), limb([.47, 1.17, .17], [.37, 1.45, .17], .095, .08, JK), limb([.375, 1.44, .17], [.355, 1.49, .165], .072, .072, W), limb([.355, 1.48, .165], [.31, 1.6, .13], .06, .06, sk)];
    body = fg([...face(1.68, .235, sk, { hair: K }), [S, [0, 1.8, -.045], z3, [.257, .205, .25], K, 0], ...hair, ...both(q => [[X, [q * .213, 1.7, .07], z3, [.035, .2, .1], K, 0]]), [S, [0, 1.54, .015], z3, [.216, .14, .206], 0x2a2325, 0], ...beard, [X, [0, 1.567, .226], z3, [.1, .02, .014], 0xb0594a, 0], ...both(q => [[X, [q * .042, 1.61, .234], [0, 0, q * -.3], [.095, .032, .024], 0x17141a, 0]]),
      [cy(.275, .235, .6), [0, 1.15, 0], z3, [1, 1, .74], JK, 0], [cy(.25, .255, .12), [0, .84, 0], z3, [1, 1, .76], JK, 0], [cy(.12, .13, .08), [0, 1.44, .01], z3, 1, W, .05], [X, [0, 1.33, .178], [-.06, 0, 0], [.17, .2, .03], W, .05], [X, [0, 1.2, .182], z3, [.09, .1, .03], W, .05],
      ...both(q => [[X, [q * .1, 1.31, .196], [-.05, 0, q * -.32], [.075, .3, .028], LP, 0], [X, [q * .125, 1.42, .16], [-.2, 0, q * .5], [.09, .06, .03], LP, 0], [X, [q * .05, 1.43, .14], [.4, 0, q * .55], [.075, .045, .02], W, .05], [X, [q * .15, .97, .18], z3, [.12, .03, .02], LP, 0]]),
      [X, [0, 1.395, .19], z3, [.055, .05, .035], col, .15], [X, [0, 1.27, .204], z3, [.05, .21, .022], col, .15], [X, [0, 1.15, .206], [0, 0, .785], [.045, .045, .02], col, .15], ...[1.32, 1.25, 1.18].map(y => [X, [0, y, .216], [0, 0, .5], [.05, .012, .006], 0xf0c04a, .2]), ...[1.06, .98].map(y => [S, [.018, y, .19], z3, .014, 0x15161c, 0]), [X, [-.16, 1.3, .178], [0, -.2, .1], [.055, .035, .02], col, .15],
      ...arm, ...sl, [S, [.3, 1.62, .115], z3, .066, sk, 0], [X, [.275, 1.645, .1], [-.42, 0, .1], [.022, .25, .1], 0x101216, 0], [X, [.291, 1.645, .1], [-.42, 0, .1], [.006, .23, .085], 0x3c434e, 0], [S, [.296, 1.735, .062], z3, .014, 0x2ff0dc, 2.5]]);
    l1 = l2 = leg(0x15161a, 0x0c0b0a);
  } else if (ch === 7) {
    // Franco: black hair, a proud belly, a ham sandwich that never leaves his hand
    const sk = 0xe8b18c, JN = 0x33415c, hair = [], sing = pose === 2, HAM = 0xd9505f, FAT = 0xf2b3ad, CR = 0xd2934a, lock = (x, y, z, a, b, w, l) => [S, [x, y, z], [a, 0, b], [w, .05, l], (x * 90 | 0) % 2 ? 0x24222b : K, 0];
    for (let i = 0; i < 9; i++) { const x = (i - 4) * .05; hair.push(lock(x, 1.955 - x * x * 1.3, .1, .5, -x * 2.4, .042, .13), lock(x * 1.05, 1.985 - x * x * 1.6, -.05, .06, -x * 2.6, .045, .15)); }
    const bun = (x, y, z, rx, rz) => {   // the sandwich: two halves of crusty bread, ham spilling out all round
      const e = new THREE.Euler(rx, 0, rz), at = (a, b, c) => { const v = new THREE.Vector3(a, b, c).applyEuler(e); return [x + v.x, y + v.y, z + v.z]; }, R = [rx, 0, rz], o = [[S, at(0, .058, 0), R, [.185, .068, .095], CR, 0], [S, at(0, .078, .012), R, [.15, .055, .07], 0xe6b069, 0], [S, at(0, -.052, 0), R, [.18, .05, .092], 0xc08440, 0], [X, at(0, .018, 0), R, [.32, .016, .165], 0xf6e6c2, 0], [X, at(0, -.02, 0), R, [.32, .016, .165], 0xf6e6c2, 0]];
      for (let k = 0; k < 7; k++) { const u = (k - 3) * .046; o.push([S, at(u, -.002 - (k % 2) * .012, .085 + (k % 3) * .012), [rx + .5, 0, rz + (k % 2 ? .3 : -.3)], [.036, .017, .042], HAM, .06], [S, at(u + .012, .008 - (k % 2) * .014, .108 + (k % 3) * .012), [rx + .5, 0, rz], [.026, .005, .01], FAT, 0], [S, at(u, -.002, -.085), R, [.036, .015, .035], HAM, .06]); }
      for (const q of [-1, 1]) o.push([S, at(q * .175, -.004, .01), R, [.04, .016, .06], HAM, .06]); for (const k of [-1, 0, 1]) o.push([X, at(k * .085, .131, .012), [rx, .5, rz], [.012, .008, .075], 0x9c6228, 0]); return o; };
    const L = ears || cover ? [] : sing ? [[S, [.42, 1.34, 0], z3, .15, col, 0], limb([.42, 1.34, 0], [.52, 1.2, .26], .115, .1, col), limb([.52, 1.2, .26], [.2, 1.42, .43], .085, .07, sk), [S, [.17, 1.45, .43], z3, .085, sk, 0], ...bun(.06, 1.545, .43, .3, 1.15)] : [[S, [.42, 1.34, 0], z3, .15, col, 0], limb([.42, 1.34, 0], [.56, 1.13, .24], .115, .1, col), limb([.56, 1.13, .24], [.35, 1.24, .56], .085, .07, sk), [S, [.32, 1.26, .6], z3, .082, sk, 0], ...bun(.29, 1.35, .62, .12, .16)];
    const RA = ears ? up(sk, col, .42, 1.34, .088) : [[S, [-.42, 1.34, 0], z3, .15, col, 0], limb([-.42, 1.34, 0], [-.54, 1.1, .24], .115, .1, col), limb([-.54, 1.1, .24], [-.28, 1.13, .56], .085, .07, sk), [S, [-.25, 1.14, .6], z3, .08, sk, 0]];
    body = fg([...face(1.7, .25, sk, { hair: K, nose: 0xe39d80 }), [S, [0, 1.555, .05], z3, [.215, .12, .19], sk, 0], [S, [0, 1.49, .07], z3, [.2, .08, .16], 0xdca27c, 0], ...both(q => [[S, [q * .13, 1.62, .185], z3, [.06, .05, .045], 0xf0a58c, 0]]), ...(sing ? [[S, [0, 1.585, .215], z3, [.075, .07, .05], 0x4a1418, 0], [S, [0, 1.55, .235], z3, [.045, .025, .03], 0xe0606a, 0]] : []),
      [S, [0, 1.83, -.045], z3, [.262, .185, .258], K, 0], ...hair, ...both(q => [[X, [q * .228, 1.74, .05], z3, [.035, .15, .11], K, 0]]),
      [S, [0, 1.1, .1], z3, [.47, .43, .47], col, 0], [cy(.25, .4, .32), [0, 1.32, .01], z3, [1.12, 1, .84], col, 0], [S, [0, .93, .17], z3, [.4, .22, .37], sk, 0], [S, [0, .925, .532], z3, [.022, .022, .012], 0xa8694c, 0], [cy(.35, .32, .13, 16), [0, .8, .03], z3, [1, 1, .92], JN, 0], [cy(.358, .358, .045, 18), [0, .85, .035], z3, [1, 1, .94], 0x4a2f20, 0], [X, [0, .845, .378], z3, [.1, .07, .03], 0xd8b45a, .3],
      ...[1.36, 1.24, 1.12].map((y, k) => [S, [0, y, [.375, .475, .565][k]], z3, [.02, .02, .014], W, 0]), ...both(q => [[X, [q * .07, 1.455, .2], [.7, 0, q * .5], [.13, .035, .07], dim, 0]]), [X, [-.2, 1.27, .42], [-.35, -.42, 0], [.12, .1, .02], dim, 0], ...RA, ...L]);
    l1 = l2 = leg(JN, 0xf1efe8, 1.28);
  } else if (ch === 8) {
    // Schino: a mop of brown curls, a slice of pizza on his shirt, and hearts on his boxers for when the jeans come down
    const sk = 0xe9b48e, JN = 0x3b5a80, SH = 0xf4f1ea, down = pose === 3, BR = [0x5c3520, 0x734627, 0x4a2a18, 0x65391f], curls = [], S2 = new THREE.SphereGeometry(1, 7, 5), T2_ = new THREE.TorusGeometry(.044, .021, 5, 9);
    for (let i = 0; i < 74; i++) {   // evenly spread over the scalp, thinning out round the face
      const h = 1 - (i + .5) / 74 * 1.42, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - h * h)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .35 && h < .42 || z > .02 && h < .08 && Math.abs(x) < .97) continue; const u = .262 + (i * 7 % 5) * .006, at = [x * u, 1.752 + h * u * 1.02, -.02 + z * u];
      curls.push(i % 2 ? [T2_, [at[0] * 1.03, at[1] + .004, at[2] + z * .008], [Math.PI / 2 - Math.asin(h) + i, a, i * 1.7], 1.18, BR[i % 4], 0] : [S2, at, z3, .058 + (i * 3 % 4) * .006, BR[(i + 1) % 4], 0]);
    }
    for (let k = -3; k <= 3; k++) curls.push([T2_, [k * .062, 1.875 - k * k * .0045 + (k & 1) * .014, .222 - k * k * .006], [.3, k * .3, k], 1.15, BR[(k + 4) % 4], 0]);   // the fringe
    const heart = (x, y, z, r, s) => [[S2, [x - Math.cos(r) * s * .5, y, z + Math.sin(r) * s * .5], [0, r, 0], [s * .62, s * .62, s * .25], 0xe0203a, .15], [S2, [x + Math.cos(r) * s * .5, y, z - Math.sin(r) * s * .5], [0, r, 0], [s * .62, s * .62, s * .25], 0xe0203a, .15], [S2, [x, y - s * .55, z], [0, r, Math.PI / 4], [s * .52, s * .52, s * .22], 0xe0203a, .15]];
    const tada = both(q => [[S, [q * .32, 1.36, 0], z3, .125, col, 0], limb([q * .32, 1.36, 0], [q * .52, 1.2, .08], .095, .085, col), limb([q * .52, 1.2, .08], [q * .7, 1.44, .2], .07, .058, sk), [S, [q * .72, 1.5, .22], z3, .075, sk, 0], ...[-1, 0, 1].map(k => [S2, [q * (.735 + k * .032), 1.585, .225], [0, 0, -q * k * .3], [.018, .05, .018], sk, 0])]);
    const hips = down ? [[cy(.215, .235, .2, 16), [0, .87, 0], z3, [1, 1, .78], SH, 0], [cy(.219, .219, .03, 16), [0, .965, 0], z3, [1, 1, .78], 0xe0203a, .05], ...[-1, 0, 1].flatMap(k => heart(k * .115, .89 - (k ? 0 : .02), .176 - Math.abs(k) * .024, k * .5, .032)), ...[-1, 1].flatMap(k => heart(k * .1, .88, -.176, Math.PI + k * .45, .032))]
      : [[cy(.215, .21, .12, 14), [0, .87, 0], z3, [1, 1, .74], JN, 0], [cy(.22, .22, .04, 14), [0, .925, 0], z3, [1, 1, .74], 0x4a2f20, 0], [X, [0, .925, .165], z3, [.06, .05, .02], 0xd8b45a, .3]];
    body = fg([...face(1.68, .235, sk, { hair: BR[2], nose: 0xe2a27e }), [S, [0, 1.79, -.045], z3, [.252, .2, .245], BR[2], 0], ...curls,
      [cy(.255, .215, .56), [0, 1.18, 0], z3, [1, 1, .73], col, 0], [cy(.115, .14, .07), [0, 1.45, 0], z3, [1, 1, .88], dim, 0], [cy(.12, .12, .02, 3), [0, 1.24, .185], [H + .04, 0, Math.PI], [.8, 1, 1.12], 0xffc843, .25], [X, [0, 1.312, .19], z3, [.185, .034, .03], 0xc98238, .1], ...[[-.032, 1.275], [.034, 1.262], [0, 1.21]].map(([x, y]) => [cy(.018, .018, .02, 8), [x, y, .194], [H, 0, 0], 1, 0xd2301f, .3]),
      ...hips, ...(down ? tada : arms(sk, col, .32, 1.36, .072))]);
    l1 = l2 = down ? forge([[cy(.125, .13, .2), [0, -.09, 0], z3, 1, SH, 0], [cy(.1, .085, .3), [0, -.27, 0], z3, 1, sk, 0], [cy(.08, .062, .3), [0, -.56, 0], z3, 1, sk, 0], [cy(.13, .15, .07), [0, -.7, .01], z3, 1, JN, 0], [cy(.155, .165, .05), [0, -.735, .015], z3, 1, 0x456892, 0], [X, [0, -.81, .05], z3, [.17, .1, .33], 0xd8382c, 0], [X, [0, -.855, .05], z3, [.175, .03, .34], W, 0]]) : leg(JN, 0xd8382c);
  } else {
    // Pasquale: glasses, a bowl cut and his maths book
    const sk = 0xefc09a;
    body = fg([...face(1.68, .235, sk, { hair: K }), ...specs(1.68, .235), [S, [0, 1.8, -.015], z3, [.283, .2, .278], K, 0], [cy(.284, .29, .085, 20), [0, 1.8, -.012], z3, [1, 1, .985], K, 0], [S, [0, 1.7, -.075], z3, [.27, .19, .22], K, 0], [X, [0, 1.965, .1], [.5, 0, .1], [.1, .012, .1], 0x3a3640, 0],
      [cy(.25, .21, .58), [0, 1.16, 0], z3, [1, 1, .72], col, 0], [cy(.13, .17, .07), [0, 1.43, 0], z3, [1, 1, .85], W, 0], ...both(q => [[X, [q * .05, 1.395, .14], [.5, 0, q * .5], [.08, .05, .02], W, 0]]), [X, [0, 1.27, .175], z3, [.05, .19, .02], dim, 0], [cy(.205, .205, .1), [0, .87, 0], z3, [1, 1, .72], 0x5a4a3a, 0], ...arms(sk, col, .32, 1.36, .07),
      [X, [.2, 1.25, .52], [-.12, -.12, .06], [.25, .32, .05], 0x2b56c8, 0], [X, [.206, 1.25, .5], [-.12, -.12, .06], [.238, .3, .055], W, 0], [X, [.197, 1.25, .537], [-.12, -.12, .06], [.25, .32, .016], 0x2b56c8, 0], [X, [.193, 1.3, .553], [-.12, -.12, .06], [.13, .024, .01], 0xffd23a, .7], [X, [.16, 1.255, .55], [-.12, -.12, .06], [.022, .09, .01], 0xffd23a, .7], [X, [.222, 1.255, .543], [-.12, -.12, .06], [.022, .09, .01], 0xffd23a, .7], [X, [.19, 1.15, .562], [-.12, -.12, .06], [.15, .014, .01], W, 0]]);
    l1 = l2 = leg(0x5a4a3a, 0x2a2622, .95);
  }
  return (HERO_GEO[key] = { body, l1, l2, s });
}
// Picci: a small floating robot girl
const PICCI_GEO = (() => {
  const X = new THREE.BoxGeometry(1, 1, 1), S = new THREE.SphereGeometry(1, 16, 12), cy = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0], both = f => [...f(-1), ...f(1)], P = 0xff6fb5, W = 0xf6f1f4, D = 0x1c1826, C = 0x5ff6ff;
  return forge([[S, [0, .5, 0], z3, [.24, .22, .22], W, 0], [S, [0, .5, .06], z3, [.2, .165, .18], D, 0], ...both(s => [[S, [s * .078, .505, .215], z3, [.036, .055, .025], C, 5], [X, [s * .125, .56, .2], [0, s * .4, s * .6], [.05, .012, .012], C, 3], [X, [s * .135, .535, .195], [0, s * .4, s * .25], [.045, .012, .012], C, 3], [S, [s * .125, .44, .19], z3, [.03, .016, .01], P, 2.5], [S, [s * .27, .53, -.05], z3, [.09, .13, .1], P, 0], [new THREE.ConeGeometry(.075, .34, 8), [s * .31, .34, -.08], [Math.PI, 0, s * .25], 1, P, 0], [S, [s * .22, .1, .02], z3, .055, W, 0]]),
    [X, [0, .428, .222], z3, [.06, .014, .012], C, 4], [S, [0, .64, -.03], z3, [.235, .12, .22], P, 0], ...both(s => [[new THREE.ConeGeometry(.07, .13, 4), [s * .07, .76, .02], [0, 0, s * 1.57], 1, 0xff3a78, 1.2]]), [S, [0, .76, .02], z3, .035, 0xff3a78, 1.6],
    [cy(.09, .13, .2), [0, .22, 0], z3, 1, W, 0], [cy(.13, .27, .17), [0, .06, 0], z3, 1, P, 0], [cy(.27, .27, .025, 18), [0, -.03, 0], z3, 1, W, .3], [S, [0, .23, .11], z3, [.035, .035, .02], P, 4], [cy(.12, .05, .14), [0, -.12, 0], z3, 1, D, 0], [cy(.05, .02, .12), [0, -.23, 0], z3, 1, C, 5],
    [cy(.035, .045, .24), [.25, .1, .14], [Math.PI / 2, 0, 0], 1, D, 0], [cy(.03, .03, .04), [.25, .1, .27], [Math.PI / 2, 0, 0], 1, P, 5]]);
})();
function makePicci() { const m = new THREE.Mesh(PICCI_GEO, droneMat(.15, .4)); m.material.userData.dis.value = 0; m.castShadow = true; m.scale.setScalar(1.15); m.visible = false; m.userData = { t: 0, sh: 0 }; scene.add(m); return m; }
function movePicci(m, x, y, z, target, dt) {
  const u = m.userData; if (!m.visible) { m.visible = true; m.position.set(x, y, z); column(x, y - 1.2, z, 0xff6fb5); ring({ x, y: y - 1.2, z }, 1.8, 0xff6fb5, .5); }
  u.t += dt; const k = 1 - Math.exp(-dt * 6); m.position.x += (x - m.position.x) * k; m.position.z += (z - m.position.z) * k; m.position.y += (y + Math.sin(u.t * 2.6) * .09 - m.position.y) * k;
  if (target) { let d = Math.atan2(target.x - m.position.x, target.z - m.position.z) - m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.rotation.y += d * Math.min(1, dt * 12); }
  m.rotation.z = Math.sin(u.t * 1.7) * .06; u.fl = Math.max(0, (u.fl || 0) - dt); m.material.emissive.setHex(u.fl > 0 ? 0xffffff : 0);
}
const PIC_HP = 75, picAcc = new Map(), myPic = () => hero.ch === 2 && state.spT > 0 && state.dead <= 0 && picci.visible ? picci : null;
const picOf = id => { if (id === NET.me) return myPic(); const p = NET.peers.get(id); return p && p.ch === 2 && p.sp && !p.dead && p.pic && p.pic.visible ? p.pic : null; };
function hitPicci(id, d) {   // hurt somebody else's robot (or one of the bots')
  const m = picOf(id); if (!m || !(d > 0)) return; m.userData.fl = .09; burst(m.position, 'arc', 3, 4);
  if (id === NET.me) hurtPicci(d); else if (myBot(id)) botPicci(id, d); else picAcc.set(id, (picAcc.get(id) || 0) + d);
}
function picsNear(p, r, dmg) { if (NET.dm) for (const q of NET.peers.values()) { const m = q.ch === 2 && picOf(q.id); if (!m) continue; const d = m.position.distanceTo(p); if (d < r && segLOS(p.x, p.y + .2, p.z, m.position.x, m.position.y, m.position.z)) hitPicci(q.id, dmg * (1 - d / r * .5)); } }
function picciBreaks(p) { burst(p, 'fire', 14, 9); burst(p, 'arc', 12, 7); shock(p, 2.2); sfx('smack', 0, p); sfx('clink', 0, p); }
function hurtPicci(d) {
  if (!(d > 0) || !myPic() || state.safe > 0) return; hero.picHp -= d; picci.userData.fl = .09; sfx('clink', 0, picci.position); if (hero.picHp > 0) return;
  picciBreaks(picci.position); picci.visible = false; endSpecial(); state.note = 'Picci was destroyed'; state.noteT = 2.2; updateHUD();
}
function botPicci(id, d) { const b = BOT.sims.get(id); if (!b || b.spT <= 0 || b.safe > 0) return; b.picHp -= d; if (b.picHp <= 0) { const m = picOf(id); if (m) picciBreaks(m.position); b.spT = 0; } }
function picciShot(m, to) { const c = Math.cos(m.rotation.y), s = Math.sin(m.rotation.y), x = m.position.x + c * .28 + s * .3, z = m.position.z - s * .28 + c * .3, y = m.position.y + .12; beam(x, y, z, to.x, to.y, to.z, .03, PICCOL, .12); burst(to, 'flesh', 2, 4); }
const PICCOL = hot(0xff6fb5, 3.4), picci = makePicci();

