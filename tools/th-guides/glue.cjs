/* Flags places where Thai text touches Latin text with no space: either
   inside one text node, or across an inline element boundary (where the
   browser adds no space of its own). Block boundaries become newlines and
   are ignored. */

'use strict';

const fs = require('fs');

const INLINE = new Set([
  'a', 'code', 'strong', 'em', 'b', 'i', 'kbd', 'span', 'small',
  'sup', 'sub', 'abbr', 'mark', 'br', 'img', 'wbr', 's', 'u', 'q', 'cite', 'time'
]);

const file = process.argv[2];
const html = fs.readFileSync(file, 'utf8');
const start = html.indexOf('<main');
const body = html.slice(start === -1 ? 0 : start);

let text = '';
const re = /<[^>]*>/g;
let last = 0;
let match;
while ((match = re.exec(body))) {
  text += body.slice(last, match.index);
  const name = /^<\s*\/?\s*([a-zA-Z][a-zA-Z0-9:-]*)/.exec(match[0]);
  const tag = name ? name[1].toLowerCase() : '';
  text += INLINE.has(tag) ? '\u0001' : '\n';
  last = match.index + match[0].length;
}
text += body.slice(last);

text = text
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/[ \t]+/g, ' ');

const TH = '\u0E00-\u0E7F';
const pairs = [
  new RegExp(`([${TH}][A-Za-z0-9])`, 'g'),
  new RegExp(`([A-Za-z0-9][${TH}])`, 'g'),
  new RegExp(`([${TH}])\u0001([A-Za-z0-9])`, 'g'),
  new RegExp(`([A-Za-z0-9])\u0001([${TH}])`, 'g'),
  new RegExp(`([${TH}])\u0001(\\u0001+)([A-Za-z0-9])`, 'g'),
  new RegExp(`([A-Za-z0-9])\u0001(\\u0001+)([${TH}])`, 'g')
];

const seen = new Set();
for (const re2 of pairs) {
  let m;
  while ((m = re2.exec(text))) {
    const at = m.index;
    const ctx = text.slice(Math.max(0, at - 45), at + 50).replace(/\u0001/g, '|').replace(/\n/g, ' ');
    if (!seen.has(ctx)) { seen.add(ctx); console.log(ctx); }
  }
}
console.log('--- joins:', seen.size);
