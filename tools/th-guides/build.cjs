/* Builds guides/th/<page>.html from guides/<page>.html plus the Thai
   string arrays in tools/th-guides/th/<page>.json.

   The Thai arrays are positional: entry N belongs to the Nth key of
   tools/th-guides/en/<page>.json (sorted, as written by extract.cjs).
   `zip.cjs` turns them into key -> Thai maps; this script only reads maps. */

'use strict';

const fs = require('fs');
const path = require('path');
const { normalise, encode, walk } = require('./lib.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const GUIDES = path.join(ROOT, 'guides');
const OUT = path.join(GUIDES, 'th');

const HEAD = JSON.parse(fs.readFileSync(path.join(__dirname, 'head.json'), 'utf8'));
const COMMON = JSON.parse(fs.readFileSync(path.join(__dirname, 'common.json'), 'utf8'));

const ALL = fs.readdirSync(GUIDES)
  .filter((name) => name.endsWith('.html'))
  .map((name) => name.replace(/\.html$/, ''))
  .sort();
const only = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const PAGES = only.length ? only : ALL;

const SITE = 'https://fernode.online';

function relocate(url) {
  if (/^(https?:|mailto:|tel:|data:|#|\/\/|javascript:)/i.test(url)) return url;
  if (url.startsWith('../guides/')) return url.slice('../guides/'.length);
  if (url.startsWith('../')) return '../' + url;
  return url;
}

function rewriteUrls(html) {
  return walk(
    html,
    null,
    (token) => token.replace(/(\s(?:href|src)\s*=\s*")([^"]*)(")/g, (m, a, url, b) => a + relocate(url) + b)
  );
}

function translate(html, map) {
  return walk(
    html,
    (text, inSkip) => {
      if (inSkip) return null;
      const key = normalise(text);
      if (!key || !Object.prototype.hasOwnProperty.call(map, key)) return null;
      // Thai does not use spaces between words, so the source's own
      // indentation around inline elements is dropped; the translation
      // carries the separators it needs.
      return encode(map[key]);
    },
    (token, inSkip) => {
      if (inSkip) return null;
      return token.replace(/(\s(placeholder|aria-label|title|alt)\s*=\s*")([^"]*)(")/g, (m, open, attr, value, close) => {
        const key = normalise(value);
        if (!key || !Object.prototype.hasOwnProperty.call(map, key)) return m;
        return open + encode(map[key]) + close;
      });
    }
  );
}

function rewriteHead(html, page) {
  const meta = HEAD[page];
  if (!meta) throw new Error('No head.json entry for ' + page);
  const file = page === 'index' ? '' : page + '.html';
  const canonical = SITE + '/guides/th/' + file;
  const english = SITE + '/guides/' + file;

  html = html.replace('<html lang="en">', '<html lang="th">');
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + encode(meta.title) + '</title>');
  html = html.replace(/(<meta name="description" content=")[^"]*(")/, (m, a, b) => a + encode(meta.description) + b);
  html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, (m, a, b) => a + encode(meta.ogTitle) + b);
  html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, (m, a, b) => a + encode(meta.ogDescription) + b);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, (m, a, b) => a + canonical + b);
  html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, (m, a, b) => a + canonical + b);

  const alternates = [
    '<meta property="og:locale" content="th_TH">',
    '<meta property="og:locale:alternate" content="en_US">',
    '<link rel="alternate" hreflang="th" href="' + canonical + '">',
    '<link rel="alternate" hreflang="en" href="' + english + '">',
    '<link rel="alternate" hreflang="x-default" href="' + english + '">'
  ].join('\n');

  html = html.replace(/(<meta property="og:url" content="[^"]*">)/, '$1\n' + alternates);

  const styles = [
    '<link rel="stylesheet" href="../nav.css?v=1.0.0">',
    '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet">'
  ].join('\n');

  if (!html.includes('nav.css')) {
    html = html.replace(/(<link rel="stylesheet" href="\.\.\/site\.css\?v=1\.0\.0">)/, '$1\n' + styles);
  }

  return html;
}

function injectScripts(html, page) {
  const file = page === 'index' ? 'index.html' : page + '.html';
  const config =
    '<script>window.FER_PAGE_LANG=\'th\';window.FER_LANG_URLS={"en":"../' + file + '","th":"' + file + '"};</script>';

  // The English pages already carry their own copy of this block.
  html = html
    .replace(/<script>window\.FER_PAGE_LANG=[\s\S]*?<\/script>\n?/g, '')
    .replace(/<script src="[^"]*i18n-th\.js[^"]*"><\/script>\n?/g, '')
    .replace(/<script src="[^"]*nav\.js[^"]*"><\/script>\n?/g, '');

  html = html.replace(
    '<script src="../../script.js',
    config + '\n<script src="../../i18n-th.js?v=1.1.0"></script>\n<script src="../../script.js'
  );
  html = html.replace(
    /(<script src="\.\.\/\.\.\/shop\.js\?v=[^"]*"><\/script>)/,
    '$1\n<script src="../../nav.js?v=1.1.0"></script>'
  );
  return html;
}

function build(page) {
  const source = fs.readFileSync(path.join(GUIDES, page + '.html'), 'utf8');
  const mapPath = path.join(__dirname, 'th', page + '.map.json');
  if (!fs.existsSync(mapPath)) throw new Error('Missing Thai map for ' + page);
  const pageMap = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  // Page translations win over the shared chrome strings so a page can
  // supply its own spacing around inline elements.
  const map = Object.assign({}, COMMON, pageMap);

  const at = source.indexOf('<body');
  let head = source.slice(0, at);
  let body = source.slice(at);
  const originalBody = body;

  head = rewriteUrls(rewriteHead(head, page));
  body = translate(body, map);
  body = rewriteUrls(body);

  let html = head + body;
  html = injectScripts(html, page);

  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, page + '.html'), html, 'utf8');

  const missing = [];
  walk(
    originalBody,
    (text, inSkip) => {
      if (inSkip) return null;
      const key = normalise(text);
      if (key && !Object.prototype.hasOwnProperty.call(map, key)) missing.push(key);
      return null;
    },
    null
  );
  return { page, bytes: html.length, missing };
}

const report = PAGES.map(build);
let bad = 0;
for (const row of report) {
  console.log(String(row.bytes).padStart(7), row.page, row.missing.length ? 'MISSING ' + row.missing.length : '');
  for (const key of row.missing) console.log('        -> ' + key.slice(0, 110));
  bad += row.missing.length;
}
console.log('---');
console.log(bad === 0 ? 'All strings translated.' : bad + ' strings still English.');
process.exitCode = bad === 0 ? 0 : 1;
