// Puts the pieces in src/ back together. Used by both the dev server and the build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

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
  const scripts = [p.three, p.peer, game].map(js => `<script>${js}</script>\n`).join('');
  return fill(p.html, { VERSION: p.version.version, STYLE: css, SCRIPTS: scripts });
}

// separate files for a website: the libraries and the font stay cached when only the game changes
export function siteFiles(p, game = p.game) {
  const q = '?v=' + p.version.version;
  const scripts = ['three.js', 'peerjs.js', 'game.js'].map(f => `<script src="${f}${q}"></script>\n`).join('');
  return {
    'index.html': fill(p.html.replace(/<style>[\s\S]*<\/style>/, () => `<link rel="stylesheet" href="style.css${q}">`), { VERSION: p.version.version, SCRIPTS: scripts }),
    'style.css': fill(p.css, { FONT: 'anybody.woff2' }),
    'anybody.woff2': p.font,
    'three.js': p.three,
    'peerjs.js': p.peer,
    'game.js': game,
  };
}
