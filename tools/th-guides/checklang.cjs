const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..', 'guides');
const pages = ['index', 'setup-server', 'install-plugins', 'plugin-settings', 'troubleshooting', 'backups-upgrades', 'paper-vs-spigot', 'hosting-options', 'permissions-luckperms', 'read-logs', 'server-properties'];
let bad = 0;
for (const lang of ['en', 'th']) {
  for (const page of pages) {
    const file = path.join(root, lang === 'th' ? 'th' : '', page + '.html');
    const html = fs.readFileSync(file, 'utf8');
    const m = html.match(/window\.FER_PAGE_LANG='(\w+)';window\.FER_LANG_URLS=(\{[^}]*\});/);
    const langAttr = /<html lang="(\w+)"/.exec(html);
    let ok = !!m && m[1] === lang && langAttr && langAttr[1] === lang;
    let note = '';
    if (m) {
      const map = JSON.parse(m[2]);
      const expectEn = lang === 'th' ? '../' + page + '.html' : page + '.html';
      const expectTh = lang === 'th' ? page + '.html' : 'th/' + page + '.html';
      if (map.en !== expectEn || map.th !== expectTh) {
        ok = false;
        note = ' expected ' + JSON.stringify({ en: expectEn, th: expectTh }) + ' got ' + JSON.stringify(map);
      }
    } else {
      note = ' no config block';
    }
    if (!ok) { bad++; console.log('BAD', lang, page, note); }
  }
}
console.log('bad', bad);
