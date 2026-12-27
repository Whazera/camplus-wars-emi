// Daddy il Presidente. body.js is what he looks like, vape.js and call.js are his abilities
const me = character({
  order: 7, name: 'Daddy il Presidente', photo: { tint: 0xc4202e, turn: -.3 },
  look: { skin: 0xe2ad86, cover: { side: -1, sleeve: 0x17181d }, build },
  base: { name: 'Toxic vape', wait: 12, about: 'A toxic cloud that moves with you for 5 s', use: inhale, on: s => s.vapeT > 0, near: true },
  special: {
    name: 'Business call', time: 14, about: 'Pick up to three missile strikes on a map', tip: 'Choose where the missiles land', bannerTime: 1,
    start: pickUp, end() { state.callT = 0; closeTac(); }, again() { if (tac.open) { endSpecial(); sfx(hangup); updateHUD(); } },
    shots: 3, handsFull: true, steer: steerTac, glow: 0x3c060a
  },
  own: { vapeT: 0, vapeTk: 0, callT: 0 }, timers: ['puffT'],
  step(dt) { stepVape(dt); stepCall(dt); },
  view() { holdVape(); holdPhone(); },
  clear() { closeTac(); for (const q of strikes) q.on = q.m.visible = false; for (const f of fumes) f.s.visible = false; },
  bot: { base: botInhale, after: botBreathes, fight: botOrders }
});
