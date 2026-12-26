// Puts the pieces in src/ back together. Used by both the dev server and the build.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// heroes, guns and maps, photographed by tools/pictures.mjs
function pictures() {
  const dir = path.join(ROOT, 'src/assets/pictures');
  return Object.fromEntries((fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []).filter(f => f.endsWith('.webp')).map(f => [f.slice(0, -5), fs.readFileSync(path.join(dir, f))]));
}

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

// extra: code a tool adds to the game, which may need more of three.js than the game does
export function parts(extra = '') {
  const order = JSON.parse(read('src/js/order.json'));
  const listed = new Set(order);
  for (const f of fs.readdirSync(path.join(ROOT, 'src/js'), { recursive: true })) {
    const name = f.split(path.sep).join('/');
    if (name.endsWith('.js') && !listed.has(name)) throw Error(`src/js/${name} is not listed in src/js/order.json, so it would be left out of the game`);
  }
  // every file shares one private scope, in the order given by order.json
  const game = `\n(() => {\n'use strict';\n${order.map(f => read('src/js/' + f)).join('')}})();\n`;
  return {
    version: JSON.parse(read('version.json')),
    html: read('src/index.html'),
    css: read('src/style.css'),
    font: fs.readFileSync(path.join(ROOT, 'src/assets/anybody.woff2')),
    pictures: pictures(),
    three: three(game + extra),
    peer: read('src/lib/peerjs.1.5.5.min.js'),
    game,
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
