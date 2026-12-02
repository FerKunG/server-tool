/* Collects every translatable string from the English guide pages.
   Usage: node tools/th-guides/extract.cjs [--json]

   Writes tools/th-guides/en/<page>.json: { "english": count }
   so the translator can see the work per page. */

'use strict';

const fs = require('fs');
const path = require('path');
const { normalise, walk } = require('./lib.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const GUIDES = path.join(ROOT, 'guides');
const OUT = path.join(__dirname, 'en');

const PAGES = fs.readdirSync(GUIDES)
  .filter((name) => name.endsWith('.html'))
  .map((name) => name.replace(/\.html$/, ''))
  .sort();

function body(html) {
  const at = html.indexOf('<body');
  return at === -1 ? html : html.slice(at);
}

function collect(html) {
  const found = new Map();
  walk(
    body(html),
    (text, inSkip) => {
      if (inSkip) return null;
      const key = normalise(text);
      if (!key) return null;
      found.set(key, (found.get(key) || 0) + 1);
      return null;
    },
    (token, inSkip) => {
      if (inSkip) return null;
      const re = /\s(placeholder|aria-label|title|alt)\s*=\s*"([^"]*)"/g;
      let m;
      while ((m = re.exec(token))) {
        const key = normalise(m[2]);
        if (!key) continue;
        found.set(key, (found.get(key) || 0) + 1);
      }
      return null;
    }
  );
  return found;
}

fs.mkdirSync(OUT, { recursive: true });

const report = {};
let totalKeys = 0;
let totalChars = 0;

for (const page of PAGES) {
  const html = fs.readFileSync(path.join(GUIDES, page + '.html'), 'utf8');
  const found = collect(html);
  const object = {};
  for (const key of [...found.keys()].sort()) object[key] = found.get(key);
  fs.writeFileSync(path.join(OUT, page + '.json'), JSON.stringify(object, null, 2) + '\n', 'utf8');
  report[page] = found.size;
  totalKeys += found.size;
  totalChars += [...found.keys()].reduce((sum, key) => sum + key.length, 0);
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
} else {
  for (const [page, count] of Object.entries(report)) {
    console.log(String(count).padStart(4), page);
  }
  console.log('---');
  console.log(totalKeys, 'keys,', totalChars, 'chars');
}
