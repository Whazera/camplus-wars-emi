// Schino. body.js is what he looks like, trousers.js and pizza-gun.js are his abilities
const me = character({
  order: 9, name: 'Schino', photo: { tint: 0x2f8f5a, turn: .26 },
  look: { skin: 0xe9b48e, build },
  base: { name: 'Trouser flash', wait: 11, about: 'Drops his trousers: rivals looking at him within 12 metres cover their eyes for 2 seconds', use: flash },
  special: {
    name: 'Pizza gun', time: 14, about: 'A mounted gun that fires pizza. Walk away from it and come back while it lasts', tip: () => `Fire away. ${padKeys()[1]} to leave it`,
    ready: canPlace, start: putDown, end() { state.tur = null; }, again: toggleGun,
    shoot: shootSlice, armed: atGun, every: SLICE_RATE, auto: true, takes: s => atGun(s) ? .65 : 1,   // some cover behind the shield
    rooted: atGun, look: gunLook, jump() { if (!atGun(state)) return false; toggleGun(); return true; },
    tag: () => atGun(state) ? padKeys()[1] + ' to leave the gun' : nearGun() ? padKeys()[1] + ' to take the gun back' : ''
  },
  own: { tur: null }, timers: ['moonT'],
  step(dt) { stepGuns(dt); stepSlices(dt); },
  view() { holdGun(); holdTrousers(); },
  clear: dropGuns,
  onOthers(p, b, dt) { if (p.moonT > 0) p.moonT -= dt; },
  pose: p => p.moonT > 0 && !p.dead && !theyShoot(p) ? 'down' : '', bare: (p, pose) => pose === 'down' || theyShoot(p),
  share: tellGun, read: hearGun,
  bot: { base: botFlash, ...botGunner }
});
