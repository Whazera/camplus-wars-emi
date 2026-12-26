// ================= What the game is made of =================
// No character, weapon or map is written in the engine. Each one is a folder in src/characters, src/weapons or src/maps that
// puts itself on one of these lists, and the engine only reads what they say about themselves. While the game runs, one of
// them is called by its place on the list; anywhere outside (settings, network, pictures) by its id, the name of its folder.
const CHARS = [], GUNS = [], MAPS = [];
const content = { folder: '', lost: [] };
// called once for every folder. One with a mistake in it is left out and the rest of the game starts without it
function addFolder(folder, run) {
  content.folder = folder;
  try { run(); } catch (e) { content.lost.push(folder); console.error(`src/${folder} has a mistake and was left out of the game:`, e); for (const list of [CHARS, GUNS, MAPS]) for (const q of list.filter(q => q.folder === folder)) list.splice(list.indexOf(q), 1); }
  content.folder = '';
}
function shelve(list, usual, def) { const q = Object.assign({ id: content.folder.split('/').pop(), folder: content.folder, order: 1e3 }, usual, def); list.push(q); return q; }
// order says the place in the menus; without it an item goes at the end
const sortShelf = list => list.sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
const placeOf = (list, id) => list.findIndex(q => q.id === id);
// what you chose last time. Versions up to 41 saved places on the list instead of ids
function chosen(key, list, old) {
  try { const v = localStorage.getItem(key); if (v !== null) return placeOf(list, v); const n = parseInt(old(), 10); return n >= 0 ? list.findIndex(q => q.order === n + 1) : -1; } catch (e) { return -1; }
}
function choose(key, id) { try { localStorage.setItem(key, id); } catch (e) {} }

