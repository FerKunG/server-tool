/* Thai does not put spaces between words, so a translated text node must
   carry its own separator wherever the English node touched an inline
   element. This recomputes that padding from the English source and
   rewrites the positional Thai arrays, so hand-typed spacing is not
   needed (and cannot drift).

   A text node needs a left space when it follows a closing (or void)
   inline tag, and a right space when it precedes any inline tag. */

'use strict';

const fs = require('fs');
const path = require('path');
const { normalise } = require('./lib.cjs');

const INLINE = new Set([
  'a', 'code', 'strong', 'em', 'b', 'i', 'kbd', 'span', 'small',
  'sup', 'sub', 'abbr', 'mark', 'br', 'img', 'wbr', 's', 'u', 'q', 'cite', 'time'
]);
const VOID_INLINE = new Set(['br', 'img', 'wbr']);

const EN = path.join(__dirname, 'en');
const TH = path.join(__dirname, 'th');
const GUIDES = path.resolve(__dirname, '..', '..', 'guides');

const WORD = /[\p{L}\p{N}\u0E00-\u0E7F]/u;

function sideInfo(body) {
  const info = new Map();
  const tokens = [];
  const re = /<[^>]*>/g;
  let last = 0;
  let match;

  while ((match = re.exec(body))) {
    tokens.push({ text: body.slice(last, match.index), tag: null });
    const name = /^<\s*\/?\s*([a-zA-Z][a-zA-Z0-9:-]*)/.exec(match[0]);
    tokens.push({
      text: '',
      tag: match[0],
      name: name ? name[1].toLowerCase() : null,
      closing: /^<\s*\//.test(match[0])
    });
    last = match.index + match[0].length;
  }
  tokens.push({ text: body.slice(last), tag: null });

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.tag !== null) continue;
    const key = normalise(tok.text);
    if (!key) continue;

    const prev = i > 0 ? tokens[i - 1] : null;
    const next = i + 1 < tokens.length ? tokens[i + 1] : null;

    let left = false;
    if (prev && prev.tag !== null && INLINE.has(prev.name)) {
      left = prev.closing || VOID_INLINE.has(prev.name);
    }

    let right = false;
    if (next && next.tag !== null && INLINE.has(next.name)) {
      right = true;
    }

    const row = info.get(key) || { left: false, right: false };
    row.left = row.left || left;
    row.right = row.right || right;
    info.set(key, row);
  }
  return info;
}

const pages = fs.readdirSync(TH)
  .filter((n) => n.endsWith('.json') && !n.endsWith('.map.json'))
  .map((n) => n.replace(/\.json$/, ''))
  .sort();

for (const page of pages) {
  const html = fs.readFileSync(path.join(GUIDES, page + '.html'), 'utf8');
  const body = html.slice(html.indexOf('<body'));
  const info = sideInfo(body);
  const keys = Object.keys(JSON.parse(fs.readFileSync(path.join(EN, page + '.json'), 'utf8')));
  const values = JSON.parse(fs.readFileSync(path.join(TH, page + '.json'), 'utf8'));
  if (!Array.isArray(values) || values.length !== keys.length) {
    console.log('skip', page);
    continue;
  }

  let changed = 0;
  keys.forEach((key, i) => {
    const raw = String(values[i]);
    const core = raw.trim();
    const row = info.get(key);
    if (!core || !row || !WORD.test(core)) return;

    // Punctuation that belongs to the preceding element hugs it; anything
    // else gets a space so Thai and Latin do not run together.
    let next = core;
    if (row.left && !/^[,.!?;:)\]}\u00bb\u201d\u2019]/.test(next)) next = ' ' + next;
    if (row.right && !/[(\[{\u00ab\u201c\u2018]$/.test(next)) next = next + ' ';
    if (next !== raw) {
      values[i] = next;
      changed++;
    }
  });

  fs.writeFileSync(path.join(TH, page + '.json'), JSON.stringify(values, null, 2) + '\n', 'utf8');
  console.log('padded', page, changed);
}
