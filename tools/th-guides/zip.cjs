/* Turns a positional Thai array (tools/th-guides/th/<page>.json) into a
   key -> Thai map (<page>.map.json) using the key order written by
   extract.cjs into tools/th-guides/en/<page>.json.

   Positional input keeps the translator from retyping 78k characters of
   English keys; the length check catches an entry that was skipped. */

'use strict';

const fs = require('fs');
const path = require('path');

const EN = path.join(__dirname, 'en');
const TH = path.join(__dirname, 'th');

function keysOf(page) {
  const raw = fs.readFileSync(path.join(EN, page + '.json'), 'utf8');
  const keys = [];
  const re = /^ {2}"((?:[^"\\]|\\.)*)"\s*:/gm;
  let m;
  while ((m = re.exec(raw))) keys.push(JSON.parse('"' + m[1] + '"'));
  return keys;
}

const pages = fs.readdirSync(TH).filter((n) => n.endsWith('.json') && !n.endsWith('.map.json'));
let failed = false;

for (const file of pages) {
  const page = file.replace(/\.json$/, '');
  const keys = keysOf(page);
  const values = JSON.parse(fs.readFileSync(path.join(TH, file), 'utf8'));
  if (!Array.isArray(values)) {
    console.log('SKIP (not an array):', file);
    failed = true;
    continue;
  }
  if (values.length !== keys.length) {
    console.log('MISMATCH', page, 'keys=' + keys.length, 'values=' + values.length);
    failed = true;
    continue;
  }
  const map = {};
  let empty = 0;
  keys.forEach((key, i) => {
    const value = String(values[i] === undefined || values[i] === null ? '' : values[i]);
    if (!value.trim()) empty++;
    map[key] = value;
  });
  fs.writeFileSync(path.join(TH, page + '.map.json'), JSON.stringify(map, null, 2) + '\n', 'utf8');
  console.log('ok', page, keys.length, empty ? '(empty: ' + empty + ')' : '');
}

process.exitCode = failed ? 1 : 0;
