// ================= Character kit =================
// What the folders in src/characters are made with. GUIDE.md goes through it step by step ("Adding a character").
function character(def) {
  const c = shelve(CHARS, { name: '?', photo: {}, base: {}, special: {}, look: {} }, def);
  c.photo = { tint: 0x2f9fb0, turn: -.25, ...c.photo };   // for the picture in the menu: colour of the clothes, which way it looks
  c.look = { skin: 0xeebb98, ears: .275, ...c.look };     // ears: how far from the middle the hands are when it covers them
  c.look.cover = { side: 1, width: .33, skin: c.look.skin, ...c.look.cover };   // the arm it covers its eyes with: left (1) or right (-1), where the shoulder is, colours
  return c;
}
