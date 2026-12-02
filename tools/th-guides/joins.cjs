/* Prints the source context around fragments that are likely to sit next
   to an inline element, so translations can be joined correctly. */

'use strict';

const fs = require('fs');
const path = require('path');
const { normalise } = require('./lib.cjs');

const page = process.argv[2];
const src = fs.readFileSync(path.resolve('guides', page + '.html'), 'utf8');
const body = src.slice(src.indexOf('<body'));

const keys = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'en', page + '.json'), 'utf8')));

function isFragment(key) {
  if (key.length < 3) return false;
  const startsLower = /^[a-z]/.test(key);
  const startsPunct = /^[.,;:]/.test(key);
  const noEnd = !/[.!?:]$/.test(key);
  return startsLower || startsPunct || noEnd;
}

const flat = body.replace(/\s+/g, ' ');
let shown = 0;
for (const key of keys) {
  if (!isFragment(key)) continue;
  const at = flat.indexOf(key.replace(/\s+/g, ' '));
  if (at === -1) continue;
  const before = flat.slice(Math.max(0, at - 90), at);
  const after = flat.slice(at + key.replace(/\s+/g, ' ').length, at + key.replace(/\s+/g, ' ').length + 90);
  console.log('[' + before + '] «' + key + '» [' + after + ']');
  shown++;
}
console.log('--- fragments:', shown, 'of', keys.length);
