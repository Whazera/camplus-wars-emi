// Puts the pieces in src/ back together. Used by both the dev server and the build.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// What players choose from. Every folder in src/weapons, src/maps and src/characters is found on its own: its name is the id,
// the file named here says what it is, and any other .js file beside it belongs to it, as does a style.css for what it adds to
// the page. The ones beginning with _ are templates to copy: they are checked, but never part of the game.
const KINDS = { weapons: 'weapon.js', maps: 'map.js', characters: 'character.js' };
function folders(kind, templates = false) {
  const dir = path.join(ROOT, 'src', kind), main = KINDS[kind], all = [];
  for (const d of fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []) {
    if (!d.isDirectory() || d.name[0] === '.' || d.name[0] === '_' && !templates) continue;
    const folder = `${kind}/${d.name}`, files = fs.readdirSync(path.join(dir, d.name)).sort();
    if (!/^_?[a-z0-9]+(-[a-z0-9]+)*$/.test(d.name)) throw Error(`src/${folder}: use only small letters, numbers and dashes in the name of the folder, for example ${d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-idea'}`);
    if (!files.includes(main)) throw Error(`src/${folder} needs a file called ${main}`);
    // the main file goes last, so it can use what the others prepare
    const code = [...files.filter(f => f.endsWith('.js') && f !== main), main].map(f => `src/${folder}/${f}`), place = /\border:\s*([\d.]+)/.exec(read(code.at(-1)));
    all.push({ folder, code, place: place ? +place[1] : 1e3, picture: files.includes('picture.webp') ? `src/${folder}/picture.webp` : '', style: files.includes('style.css') ? `src/${folder}/style.css` : '' });
  }
  return all.sort((a, b) => a.place - b.place || (a.folder < b.folder ? -1 : 1));
}

const everything = () => Object.keys(KINDS).flatMap(kind => folders(kind));
// taken by tools/pictures.mjs
const pictures = () => Object.fromEntries(everything().filter(q => q.picture).map(q => [q.folder, fs.readFileSync(path.join(ROOT, q.picture))]));

// three.js with only the parts the game mentions as THREE.Something, about two thirds of the whole. A name that three.js
// does not have stops the build here instead of failing in front of a player.
const made = {};
function three(game) {
  if (/\bTHREE\[/.test(game)) throw Error('Write THREE.Name, not THREE[...]: only names spelled out are put in the game');
  const names = [...new Set([...game.matchAll(/\bTHREE\.(\w+)/g)].map(m => m[1]))].sort().join(', ');
  return made[names] ||= esbuild.buildSync({
    stdin: { contents: `export { ${names} } from 'three/src/Three.js';`, resolveDir: ROOT }, bundle: true, minify: true, write: false, format: 'iife', globalName: 'THREE', target: 'es2020', logLevel: 'silent',
    banner: { js: '/* three.js r128, MIT licence, https://threejs.org/license */' },
  }).outputFiles[0].text;
}

// tool: the file of a tool that runs inside the game, like the photographer; templates: whether to put those in as well.
// Neither is ever published
export function parts({ tool = '', templates = false } = {}) {
  const order = JSON.parse(read('src/engine/order.json'));
  const listed = new Set(order);
  for (const f of fs.readdirSync(path.join(ROOT, 'src/engine'), { recursive: true })) {
    const name = f.split(path.sep).join('/');
    if (name.endsWith('.js') && !listed.has(name)) throw Error(`src/engine/${name} is not listed in src/engine/order.json, so it would be left out of the game`);
  }
  // The files of the engine share one private scope, in the order given by order.json, where @weapons and so on stand for all
  // the folders of that kind. Each folder has a scope of its own inside it: it can use everything in the engine, and whatever
  // names it makes up can't get in the way of anybody else's.
  let code = '', line = 5; const where = [], content = crypto.createHash('sha1');
  const put = text => { code += text; line += text.split('\n').length - 1; }, file = f => { where.push([line, f]); const text = read(f); put(text.endsWith('\n') ? text : text + '\n'); return text; };
  for (const f of order) {
    if (f[0] !== '@') file('src/engine/' + f);
    else for (const q of folders(f.slice(1), templates)) { put(`addFolder('${q.folder}', () => {\n`); for (const c of q.code) content.update(q.folder + file(c)); put('});\n'); }
  }
  if (tool) file(tool);
  // two players can only meet if they have the same characters, weapons and maps: they compare this
  const game = `\n(() => {\n'use strict';\nconst CONTENT = '${content.digest('hex').slice(0, 6)}';\n${code}})();\n`;
  return {
    version: JSON.parse(read('version.json')),
    html: read('src/index.html'),
    css: read('src/style.css') + everything().filter(q => q.style).map(q => `  /* ${q.folder} */\n${read(q.style)}`).join(''),
    font: fs.readFileSync(path.join(ROOT, 'src/assets/anybody.woff2')),
    pictures: pictures(),
    three: three(game),
    peer: read('src/lib/peerjs.1.5.5.min.js'),
    game, where,   // where: at which line of the game each file begins
  };
}

const fill = (text, values) => text.replace(/\{\{([A-Z]+)\}\}/g, (all, k) => k in values ? values[k] : all);

// everything in one file: opens with a double click
export function singleFile(p, game = p.game) {
  const css = fill(p.css, { FONT: 'data:font/woff2;base64,' + p.font.toString('base64') });
  const pics = Object.fromEntries(Object.entries(p.pictures).map(([k, d]) => [k, 'data:image/webp;base64,' + d.toString('base64')]));
  const tag = js => `<script>${js}</script>\n`;
  return fill(p.html, { VERSION: p.version.version, STYLE: css, WHERE: tag(`window.PICS=${JSON.stringify(pics)}`), SCRIPTS: [p.three, p.peer, game].map(tag).join('') });
}

// Separate files for a website. Every address carries a fingerprint of the file, so after an update players download again
// only what really changed. PeerJS is fetched in the background and only started when somebody plays online.
export function siteFiles(p, game = p.game) {
  const at = (name, data) => `${name}?v=${crypto.createHash('sha1').update(data).digest('hex').slice(0, 8)}`;
  const pics = Object.fromEntries(Object.entries(p.pictures).map(([k, d]) => [`pictures/${k}.webp`, d]));
  const css = fill(p.css, { FONT: at('anybody.woff2', p.font) }), peer = at('peerjs.js', p.peer);
  const head = `<link rel="preload" href="${at('anybody.woff2', p.font)}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${at('style.css', css)}">
<link rel="prefetch" href="${peer}" as="script">`;
  const where = { PICS: Object.fromEntries(Object.entries(p.pictures).map(([k, d]) => [k, at(`pictures/${k}.webp`, d)])), PEER_SRC: peer };
  const there = `<script>${Object.entries(where).map(([k, v]) => `window.${k}=${JSON.stringify(v)}`).join(';')}</script>
`;
  const scripts = `<script src="${at('three.js', p.three)}"></script>
<script src="${at('game.js', game)}"></script>
`;
  return {
    'index.html': fill(p.html.replace(/<style>[\s\S]*<\/style>/, () => head), { VERSION: p.version.version, WHERE: there, SCRIPTS: scripts }),
    'style.css': css,
    'anybody.woff2': p.font,
    'three.js': p.three,
    'peerjs.js': p.peer,
    'game.js': game,
    ...pics,
  };
}
