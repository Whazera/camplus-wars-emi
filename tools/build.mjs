// Makes the files to publish, with the game code obfuscated:
//   dist/site/              for a website
//   dist/camplus-wars.html  the same game in one file, to send to a friend
import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';
import JsObfuscator from 'javascript-obfuscator';
import { ROOT, parts, singleFile, siteFiles } from './assemble.mjs';
import { check } from './check.mjs';

const errors = check();
if (errors.length) { console.error(errors.join('\n\n')); process.exit(1); }

const p = parts();
// Light on purpose: names are scrambled and comments removed. The string table is off because it turns every property
// name into a function call while the game runs; flattening and dead code made the game about 50% slower.
// esbuild then squeezes out a quarter of the size.
const scrambled = JsObfuscator.obfuscate(p.game, {
  compact: true,
  identifierNamesGenerator: 'mangled',
  stringArray: false,
  seed: 1,
}).getObfuscatedCode();
const game = esbuild.transformSync(scrambled, { minify: true, target: 'es2021', legalComments: 'none' }).code.replace(/<\/script/gi, '<\\/script');

const dist = path.join(ROOT, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
for (const [name, data] of Object.entries(siteFiles(p, game))) { const file = path.join(dist, 'site', name); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); }
fs.writeFileSync(path.join(dist, 'camplus-wars.html'), singleFile(p, game));
console.log(`Version ${p.version.version} is ready in dist/`);
