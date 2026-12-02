const fs = require('fs');
const path = require('path');
const [page, ...pairs] = process.argv.slice(2);
const file = path.join(__dirname, 'th', page + '.json');
const values = JSON.parse(fs.readFileSync(file, 'utf8'));
for (const pair of pairs) {
  const at = pair.indexOf('=');
  const index = Number(pair.slice(0, at));
  values[index] = pair.slice(at + 1);
}
fs.writeFileSync(file, JSON.stringify(values, null, 2) + '\n', 'utf8');
console.log('set', pairs.length, 'entries in', page);
