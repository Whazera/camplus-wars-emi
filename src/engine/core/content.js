// ================= What the game is made of =================
// No character, weapon or map is written in the engine. Each one is a folder in src/characters, src/weapons or src/maps that
// puts itself on one of these lists, and the engine only reads what they say about themselves. While the game runs, one of
// them is called by its place on the list; in settings and pictures by its id, the name of its folder. Messages to the other
// players go out many times a second, so there it is a code: the number of its folder, counting all of them. What a folder
// makes for the others to see or to feel gets a code too, see online() and damage() in character-kit.js. Only people with the
// same folders can play together (CONTENT, see online.js), so a code means the same to everybody.
const CHARS = [], GUNS = [], MAPS = [];
const content = { folder: '', count: 0, made: 0 }, newCode = () => content.count * 1000 + content.made++;
// called once for every folder. One with a mistake in it is left out, the menu says so, and the game starts without it
function addFolder(folder, run) {
  content.folder = folder; content.count++; content.made = 0;
  try { run(); } catch (e) {
    for (const list of [CHARS, GUNS, MAPS]) for (const q of list.filter(q => q.folder === folder)) list.splice(list.indexOf(q), 1);
    console.error(`src/${folder} was left out of the game:`, e); const p = document.createElement('p'); p.className = 'lost'; p.textContent = `src/${folder} was left out: ${e.message}`; document.getElementById('card').prepend(p);
  }
  content.folder = '';
}
// fills in whatever q doesn't say about itself. all is everything it could say, so any other word is a slip of the keyboard
function usual(q, all, where = '') {
  for (const k in q) if (!(k in all)) throw Error(`${where}${k} means nothing here. The words are: ${Object.keys(all).join(', ')}`);
  for (const k in all) if (!(k in q)) q[k] = all[k];
  return q;
}
function shelve(list, all, def) { const q = Object.assign(usual(def, { order: 1e3, ...all }), { id: content.folder.split('/').pop(), folder: content.folder, code: content.count }); list.push(q); return q; }
// order says the place in the menus; without it an item goes at the end
function sortShelf(list) { if (!list.length) throw Error('The game needs at least one character, one map and the weapons'); return list.sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1)); }
const placeOf = (list, id) => list.findIndex(q => q.id === id), fromCode = (list, code) => Math.max(0, list.findIndex(q => q.code === code));
// what you chose last time. Versions up to 41 saved places on the list instead of ids
function chosen(key, list, old) {
  try { const v = localStorage.getItem(key); if (v !== null) return placeOf(list, v); const n = parseInt(old(), 10); return n >= 0 ? list.findIndex(q => q.order === n + 1) : -1; } catch (e) { return -1; }
}
function choose(key, id) { try { localStorage.setItem(key, id); } catch (e) {} }

