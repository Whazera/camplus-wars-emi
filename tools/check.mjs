// Quick check: every source file must be valid on its own, so a mistake is reported with its file name and line.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT, parts } from './assemble.mjs';

export function check() {
  const p = parts(), errors = [];
  for (const f of JSON.parse(fs.readFileSync(path.join(ROOT, 'src/js/order.json'), 'utf8'))) {
    const name = 'src/js/' + f, code = fs.readFileSync(path.join(ROOT, name), 'utf8');
    try { new vm.Script(`(() => {'use strict';${code}\n})`, { filename: name }); }
    catch (e) { errors.push(e.stack.split('\n    at ')[0]); }
  }
  // the same name declared in two files only shows up once they are together
  if (!errors.length) try { new vm.Script(p.game, { filename: 'all files together' }); } catch (e) { errors.push(e.stack.split('\n    at ')[0]); }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, 'tools/check.mjs')) {
  const errors = check();
  if (errors.length) { console.error(errors.join('\n\n')); process.exit(1); }
  console.log('All source files are fine.');
}
