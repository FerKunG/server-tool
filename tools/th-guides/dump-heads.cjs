const fs = require('fs');
const path = require('path');
const dir = path.resolve('guides');
const out = {};
for (const name of fs.readdirSync(dir).filter((n) => n.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(dir, name), 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const pick = (re) => {
    const m = re.exec(head);
    return m ? m[1].replace(/\s+/g, ' ').trim() : null;
  };
  out[name.replace(/\.html$/, '')] = {
    title: pick(/<title>([\s\S]*?)<\/title>/),
    description: pick(/<meta name="description" content="([^"]*)"/),
    ogTitle: pick(/<meta property="og:title" content="([^"]*)"/),
    ogDescription: pick(/<meta property="og:description" content="([^"]*)"/)
  };
}
fs.writeFileSync(process.env.TEMP + '/guide-heads.json', JSON.stringify(out, null, 2), 'utf8');
console.log('pages:', Object.keys(out).length);
