/* Adds the shared top-bar assets and the Thai/English cross-links to the
   English guide pages. Safe to run repeatedly. */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const GUIDES = path.join(ROOT, 'guides');
const SITE = 'https://fernode.online';

const pages = fs.readdirSync(GUIDES)
  .filter((name) => name.endsWith('.html'))
  .map((name) => name.replace(/\.html$/, ''))
  .sort();

for (const page of pages) {
  const file = path.join(GUIDES, page + '.html');
  let html = fs.readFileSync(file, 'utf8');
  const before = html;
  const slug = page === 'index' ? '' : page + '.html';
  const thFile = path.join(GUIDES, 'th', page === 'index' ? 'index.html' : page + '.html');
  const hasThai = fs.existsSync(thFile);

  if (!html.includes('nav.css')) {
    html = html.replace(
      /(<link rel="stylesheet" href="\.\.\/site\.css\?v=1\.0\.0">)/,
      '$1\n<link rel="stylesheet" href="../nav.css?v=1.0.0">\n' +
        '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet">'
    );
  }

  // Only advertise a Thai alternate when that page has actually been built.
  if (hasThai && !html.includes('hreflang="th"')) {
    const alternates = [
      '<meta property="og:locale" content="en_US">',
      '<meta property="og:locale:alternate" content="th_TH">',
      '<link rel="alternate" hreflang="en" href="' + SITE + '/guides/' + slug + '">',
      '<link rel="alternate" hreflang="th" href="' + SITE + '/guides/th/' + slug + '">',
      '<link rel="alternate" hreflang="x-default" href="' + SITE + '/guides/' + slug + '">'
    ].join('\n');
    html = html.replace(/(<meta property="og:url" content="[^"]*">)/, '$1\n' + alternates);
  } else if (!hasThai) {
    html = html.replace(/\r?\n<link rel="alternate" hreflang="th" href="[^"]*">/, '');
  }

  if (hasThai) {
    const linkSlug = page === 'index' ? 'index.html' : slug;
    const config =
      '<script>window.FER_PAGE_LANG=\'en\';window.FER_LANG_URLS={"th":"th/' + linkSlug + '","en":"' + linkSlug + '"};</script>';
    const withUrls = /<script>window\.FER_PAGE_LANG='en';window\.FER_LANG_URLS=\{[^}]*\};<\/script>/;
    const plain = /<script>window\.FER_PAGE_LANG='en';<\/script>/;
    if (!html.includes('i18n-th.js')) {
      html = html.replace(
        '<script src="../script.js',
        config + '\n<script src="../i18n-th.js?v=1.1.0"></script>\n<script src="../script.js'
      );
    } else if (withUrls.test(html)) {
      html = html.replace(withUrls, config);
    } else if (plain.test(html)) {
      html = html.replace(plain, config);
    } else {
      html = html.replace('<script src="../i18n-th.js', config + '\n<script src="../i18n-th.js');
    }
  } else {
    html = html.replace(/<script>window\.FER_PAGE_LANG='en';window\.FER_LANG_URLS=\{[^}]*\};<\/script>/, "<script>window.FER_PAGE_LANG='en';</script>");
  }

  if (!html.includes('nav.js')) {
    html = html.replace(
      /(<script src="\.\.\/shop\.js\?v=[^"]*"><\/script>)/,
      '$1\n<script src="../nav.js?v=1.1.0"></script>'
    );
  }

  if (html === before) {
    console.log('unchanged', page);
  } else {
    fs.writeFileSync(file, html, 'utf8');
    console.log('patched  ', page);
  }
}
