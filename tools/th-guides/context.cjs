const fs = require('fs');
const file = process.argv[2];
const needles = process.argv.slice(3);
const s = fs.readFileSync(file, 'utf8');
for (const needle of needles) {
  const at = s.indexOf(needle);
  if (at === -1) {
    console.log('NOT FOUND:', needle);
    continue;
  }
  const start = Math.max(0, at - 320);
  const end = Math.min(s.length, at + needle.length + 320);
  console.log('=== ' + needle.slice(0, 60));
  console.log(s.slice(start, end).replace(/\n\s*/g, ' '));
  console.log('');
}
