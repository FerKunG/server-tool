/* Shared helpers for the Thai guide build: HTML text-node walker,
   entity decoding, and the skip rules that keep code samples intact. */

'use strict';

const SKIP = new Set(['script', 'style', 'code', 'pre', 'textarea', 'noscript']);
const VOID = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr'
]);
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0',
  copy: '\u00a9', reg: '\u00ae', trade: '\u2122', hellip: '\u2026',
  mdash: '\u2014', ndash: '\u2013', times: '\u00d7', rarr: '\u2192',
  larr: '\u2190', laquo: '\u00ab', raquo: '\u00bb', middot: '\u00b7',
  deg: '\u00b0', euro: '\u20ac', pound: '\u00a3', yen: '\u00a5',
  sect: '\u00a7', bull: '\u2022', dagger: '\u2020', permil: '\u2030',
  plusmn: '\u00b1', frac12: '\u00bd', frac14: '\u00bc', frac34: '\u00be',
  lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d'
};

function decode(value) {
  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, function (match, body) {
    if (body.charAt(0) === '#') {
      const code = body.charAt(1) === 'x' || body.charAt(1) === 'X'
        ? parseInt(body.slice(2), 16)
        : parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    const key = body.toLowerCase();
    return Object.prototype.hasOwnProperty.call(ENTITIES, key) ? ENTITIES[key] : match;
  });
}

function encode(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function normalise(value) {
  return decode(value).replace(/\s+/g, ' ').trim();
}

function tagName(token) {
  const match = /^<\/?\s*([a-zA-Z][a-zA-Z0-9:-]*)/.exec(token);
  return match ? match[1].toLowerCase() : null;
}

/* Walks an HTML string. `onText(text, inSkip)` and `onTag(token, inSkip)`
   both return the replacement string (or null to keep the original). */
function walk(html, onText, onTag) {
  const out = [];
  const stack = [];
  const re = /<[^>]*>/g;
  let last = 0;
  let match;

  function skipDepth() {
    for (let i = stack.length - 1; i >= 0; i--) {
      if (SKIP.has(stack[i])) return true;
    }
    return false;
  }

  while ((match = re.exec(html))) {
    if (match.index > last) {
      const text = html.slice(last, match.index);
      const next = onText ? onText(text, skipDepth()) : null;
      out.push(next === null || next === undefined ? text : next);
    }

    const token = match[0];
    const name = tagName(token);
    const inSkip = skipDepth();

    if (name && !token.startsWith('</') && !token.startsWith('<!') &&
        !token.endsWith('/>') && !VOID.has(name)) {
      stack.push(name);
    } else if (name && token.startsWith('</')) {
      const at = stack.lastIndexOf(name);
      if (at !== -1) stack.length = at;
    }

    const next = onTag ? onTag(token, inSkip, name) : null;
    out.push(next === null || next === undefined ? token : next);

    last = match.index + token.length;
  }

  if (last < html.length) {
    const text = html.slice(last);
    const next = onText ? onText(text, skipDepth()) : null;
    out.push(next === null || next === undefined ? text : next);
  }

  return out.join('');
}

module.exports = { SKIP, VOID, ATTRS, decode, encode, normalise, walk, tagName };
