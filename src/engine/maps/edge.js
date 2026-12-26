// ================= Over the edge =================
// Maps with nothing around them: edge 'sea' drops you in the water, 'cliff' into thin air. Either way you climb back, hurt
const SEA = -.35;   // where the water stands
const overEdge = () => MAPS[curMap].edge, edgeY = () => overEdge() === 'cliff' ? -3.4 : -1.1;   // is there an edge here, and how far down it is too late
// the nearest dry place to climb back to, never higher than a deck
function ashore(x, z) { let best = -1, bd = 1e9; for (let n = 0; n < NN; n++) if (has(NH[n]) && NH[n] >= -.1 && NH[n] <= 3.1) { const c = n / 3 | 0, d = Math.hypot(cc(c % W) - x, cc(c / W | 0) - z); if (d < bd) { bd = d; best = n; } } if (best < 0) return null; const c = best / 3 | 0; return { x: cc(c % W), z: cc(c / W | 0), y: NH[best] }; }
function splash(x, z) {
  if (overEdge() === 'cliff') { _ab.set(x, -2.6, z); burst(_ab, 'wall', 12, 5); if (actx) noise(1500, 160, .3, .7, 'lowpass', 0, 1, .02); return; }
  _ab.set(x, .2, z); burst(_ab, 'arc', 16, 6); ring({ x, y: SEA + .06, z }, 2.2, 0xdff8ff, .7); if (actx) noise(2200, 240, .4, .5, 'lowpass', 0, 1, .02);
}
function overboard() { const P = player.pos, q = ashore(P.x, P.z); splash(P.x, P.z); if (!q) return; P.x = q.x; P.z = q.z; player.y = state.camY = q.y; player.vy = 0; showBanner(overEdge() === 'cliff' ? 'Long way down' : 'Overboard', '40 health lost'); bannerT = 1.2; hurtPlayer(40, null); }
