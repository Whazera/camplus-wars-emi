// Franco. body.js is what he looks like, harass.js and song.js are his abilities
const me = character({
  order: 8, name: 'Franco', photo: { tint: 0x2f7fc0, turn: -.32 },
  look: { skin: 0xe8b18c, cover: { width: .42 }, build },
  base: { name: 'Harassment', wait: 8, about: 'Teleport 5 metres in front of someone in your view, up to 20 metres away', use: harass },
  special: {
    name: 'Esplosioni di allegria', time: 6, about: 'Sings off-key: everyone within 9 metres covers their ears and can’t use weapons', tip: 'No one near you can shoot', bannerTime: 1,
    start: sing, deafens: SONG_R
  },
  own: { micK: 0 },
  step: stepSong,
  view: holdMic,
  clear() { for (const q of songNotes) q.m.visible = false; },
  pose: p => p.sp && !p.dead ? 'sing' : '',
  bot: {
    base: botHarass, ready: (b, { d3 }) => d3 < SONG_R - 1.5,
    walk(b, { d, fx, fz }) { if (b.spT <= 0) return; const f = d > 4 ? 1 : -.3; return [fx * f - fz * b.strafe * .6, fz * f + fx * b.strafe * .6]; }   // stay near them
  }
});
