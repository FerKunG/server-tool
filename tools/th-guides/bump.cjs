/* Bumps the cache-busting version on the shared top-bar assets in every
   page that loads them, and in the generators that write new pages. */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const FROM = process.argv[2] || '1.0.0';
const TO = process.argv[3] || '1.1.0';

const files = [];
for (const dir of [ROOT, path.join(ROOT, 'guides')]) {
  for (const name of fs.readdirSync(dir)) {
    if (name.endsWith('.html')) files.push(path.join(dir, name));
  }
}
files.push(path.join(__dirname, 'build.cjs'));
files.push(path.join(__dirname, 'patch-en.cjs'));

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const next = text
    .replace(new RegExp('i18n-th\\.js\\?v=' + FROM, 'g'), 'i18n-th.js?v=' + TO)
    .replace(new RegExp('nav\\.js\\?v=' + FROM, 'g'), 'nav.js?v=' + TO);
  if (next !== text) {
    fs.writeFileSync(file, next, 'utf8');
    console.log('bumped', path.relative(ROOT, file));
  }
}
