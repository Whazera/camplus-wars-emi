// Puts the pieces in src/ back together. Used by both the dev server and the build.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// heroes, guns and maps, photographed by tools/pictures.mjs
function pictures() {
  const dir = path.join(ROOT, 'src/assets/pictures');
  return Object.fromEntries((fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []).filter(f => f.endsWith('.webp')).map(f => [f.slice(0, -5), fs.readFileSync(path.join(dir, f))]));
}

export function parts() {
  const order = JSON.parse(read('src/js/order.json'));
  const listed = new Set(order);
  for (const f of fs.readdirSync(path.join(ROOT, 'src/js'), { recursive: true })) {
    const name = f.split(path.sep).join('/');
    if (name.endsWith('.js') && !listed.has(name)) throw Error(`src/js/${name} is not listed in src/js/order.json, so it would be left out of the game`);
  }
  return {
    version: JSON.parse(read('version.json')),
    html: read('src/index.html'),
    css: read('src/style.css'),
    font: fs.readFileSync(path.join(ROOT, 'src/assets/anybody.woff2')),
    pictures: pictures(),
    three: read('src/lib/three.r128.min.js'),
    peer: read('src/lib/peerjs.1.5.5.min.js'),
    // every file shares one private scope, in the order given by order.json
    game: `\n(() => {\n'use strict';\n${order.map(f => read('src/js/' + f)).join('')}})();\n`,
  };
}

const fill = (text, values) => text.replace(/\{\{([A-Z]+)\}\}/g, (all, k) => k in values ? values[k] : all);

// everything in one file: opens with a double click
export function singleFile(p, game = p.game) {
  const css = fill(p.css, { FONT: 'data:font/woff2;base64,' + p.font.toString('base64') });
  const pics = Object.fromEntries(Object.entries(p.pictures).map(([k, d]) => [k, 'data:image/webp;base64,' + d.toString('base64')]));
  const scripts = [`window.PICS=${JSON.stringify(pics)}`, p.three, p.peer, game].map(js => `<script>${js}</script>\n`).join('');
  return fill(p.html, { VERSION: p.version.version, STYLE: css, SCRIPTS: scripts });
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
  const scripts = `<script>${Object.entries(where).map(([k, v]) => `window.${k}=${JSON.stringify(v)}`).join(';')}</script>
<script src="${at('three.js', p.three)}"></script>
<script src="${at('game.js', game)}"></script>
`;
  return {
    'index.html': fill(p.html.replace(/<style>[\s\S]*<\/style>/, () => head), { VERSION: p.version.version, SCRIPTS: scripts }),
    'style.css': css,
    'anybody.woff2': p.font,
    'three.js': p.three,
    'peerjs.js': p.peer,
    'game.js': game,
    ...pics,
  };
}
