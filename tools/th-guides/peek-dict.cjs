const fs = require('fs');
const s = fs.readFileSync('i18n-th.js', 'utf8');
const start = s.indexOf('var DICT = {');
const end = s.indexOf('\n  };', start);
const body = s.slice(start, end);
const re = /\n\s*'((?:[^'\\]|\\.)*)'\s*:\s*'((?:[^'\\]|\\.)*)'/g;
let m;
const map = {};
while ((m = re.exec(body))) {
  map[m[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\')] = m[2].replace(/\\'/g, "'").replace(/\\\\/g, '\\');
}
const want = ['Shop', 'Cart', 'Sign in', 'Guides', 'Pro', 'Account', 'Search', 'Home', 'About', 'Privacy', 'Plugins', 'Licences', 'Track order', 'License terms', 'Support', 'YouTube', 'Skip to content', 'Search products', 'Open menu', 'Free plugins', 'Pro licences', 'Shop all', 'Shop mobile navigation', 'Footer', 'Breadcrumb', 'On this page', 'Related guides', 'Sponsored', 'Advertisement', 'FerNode home', 'FerNode Shop', 'FERNODE', 'Official store · v1.4.1', 'Sharp tools for better Minecraft servers.', 'Credit', 'My account', 'Top up credit', 'My orders', 'Sign out', 'Account menu', 'Language', 'Troubleshooting', 'Updated 5 November 2026', 'Updated 7 November 2026', 'Paper and Spigot', 'and'];
const out = want.map((k) => k + ' => ' + JSON.stringify(map[k])).join('\n');
fs.writeFileSync(process.env.TEMP + '/dict-sample.txt', out, 'utf8');
console.log('entries parsed:', Object.keys(map).length);
