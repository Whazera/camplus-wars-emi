// Quick check of every source file, so that a mistake is reported with its file and line instead of in the middle of a match.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import * as acorn from 'acorn';
import { analyze } from 'eslint-scope';
import { ROOT, parts } from './assemble.mjs';

// what the browser and the two libraries offer. A name that is neither here nor in the game is a slip of the keyboard
const KNOWN = new Set(`undefined NaN Infinity isNaN isFinite parseInt parseFloat Math JSON Object Array String Number Boolean Date Promise Map Set WeakMap WeakSet Symbol Proxy Reflect RegExp BigInt
  Error TypeError RangeError ArrayBuffer DataView Uint8Array Uint8ClampedArray Int8Array Uint16Array Int16Array Uint32Array Int32Array Float32Array Float64Array TextEncoder TextDecoder
  window document innerWidth innerHeight addEventListener navigator location history screen console performance localStorage sessionStorage crypto CSS URL URLSearchParams Blob FileReader Image ImageData ImageBitmap OffscreenCanvas HTMLElement
  Event KeyboardEvent MouseEvent PointerEvent CustomEvent AbortController BroadcastChannel MessageChannel MutationObserver ResizeObserver IntersectionObserver WebSocket fetch alert confirm prompt matchMedia getComputedStyle
  setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame requestIdleCallback queueMicrotask structuredClone atob btoa encodeURIComponent decodeURIComponent AudioContext THREE Peer`.split(/\s+/));

export function check() {
  const p = parts({ tool: 'tools/photographer.js', templates: true }), errors = [], place = line => { const [from, f] = p.where.findLast(q => q[0] <= line) || [1, 'the start of the game']; return `${f}:${line - from + 1}`; };
  for (const [, f] of p.where) {
    const code = fs.readFileSync(path.join(ROOT, f), 'utf8');
    try { new vm.Script(`(() => {'use strict';${code}\n})`, { filename: f }); }
    catch (e) { errors.push(e.stack.split('\n    at ')[0]); }
  }
  if (errors.length) return errors;
  // the rest only shows up once all the files are together: the same name declared twice, or one that doesn't exist
  let tree;
  try { tree = acorn.parse(p.game, { ecmaVersion: 2022, locations: true, ranges: true }); } catch (e) { return [`${e.loc ? place(e.loc.line) + '\n' : ''}${e.message.replace(/ \(\d+:\d+\)$/, '')}`]; }
  const scopes = analyze(tree, { ecmaVersion: 2022 });
  for (const r of scopes.globalScope.through) if (!KNOWN.has(r.identifier.name)) errors.push(`${place(r.identifier.loc.start.line)}\nReferenceError: ${r.identifier.name} is not defined`);
  for (const s of scopes.scopes) for (const v of s.variables) if (v.defs[0]?.parent?.kind === 'const') for (const r of v.references) if (r.isWrite() && !r.init) errors.push(`${place(r.identifier.loc.start.line)}\nTypeError: ${v.name} is a const and cannot change`);
  return [...new Set(errors)];
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, 'tools/check.mjs')) {
  const errors = check();
  if (errors.length) { console.error(errors.join('\n\n')); process.exit(1); }
  console.log('All source files are fine.');
}
