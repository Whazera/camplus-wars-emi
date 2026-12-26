// Makes the files to publish, with the game code obfuscated:
//   dist/site/              for a website
//   dist/camplus-wars.html  the same game in one file, to send to a friend
import fs from 'node:fs';
import path from 'node:path';
import JsObfuscator from 'javascript-obfuscator';
import { ROOT, parts, singleFile, siteFiles } from './assemble.mjs';
import { check } from './check.mjs';

const errors = check();
if (errors.length) { console.error(errors.join('\n\n')); process.exit(1); }

const p = parts();
// Light on purpose: control-flow flattening and dead code made the game about 50% slower and the download twice as big.
const game = JsObfuscator.obfuscate(p.game, {
  compact: true,
  identifierNamesGenerator: 'mangled',
  stringArray: true,
  stringArrayThreshold: 0.75,
  seed: 1,
}).getObfuscatedCode().replace(/<\/script/gi, '<\\/script');

const dist = path.join(ROOT, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'site'), { recursive: true });
for (const [name, data] of Object.entries(siteFiles(p, game))) fs.writeFileSync(path.join(dist, 'site', name), data);
fs.writeFileSync(path.join(dist, 'camplus-wars.html'), singleFile(p, game));
console.log(`Version ${p.version.version} is ready in dist/`);
