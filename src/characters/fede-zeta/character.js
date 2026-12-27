// Fede Zeta. body.js is what he looks like, sprint.js and card.js are his abilities
const me = character({
  order: 6, name: 'Fede Zeta', photo: { tint: 0x4a62c8, turn: -.2 },
  look: { skin: 0xdba57c, cover: { skin: 0xe6b08a }, build },
  base: {
    name: 'Turbo sprint', wait: 9, about: 'Blazing speed that hurts whoever you touch', use: sprint,
    on: s => s.rushT > 0, body: { duck: false, run: 18, fx: 2.3 }, near: true, glow: 0x0c4a20
  },
  special: {
    name: 'Scratch card', time: 5.75, about: '85% chance to win: immortal, endless ammo', banner: 'Winner!', tip: () => `Immortal for ${me.special.time} seconds, endless ammo`,
    prelude: scratch, busy: () => state.scratchT > 0, status: () => state.scratchT > .6 ? 'Scratching' : '', start: win,
    takes: 0, freeAmmo: true, tag: () => 'Immortal', glow: 0x8a6200
  },
  own: { rushT: 0, scratchT: 0 },
  step(dt) { stepSprint(dt); stepCard(dt); },
  view() { cardView.visible = state.scratchT > 0; },
  onOthers: othersSprint,
  bot: { base: botSprint, after: botRunsOver, special: botCard }
});
