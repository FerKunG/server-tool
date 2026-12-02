const fs = require('fs');
const file = process.argv[2];
const s = fs.readFileSync(file, 'utf8');
const links = s.match(/<link\b[^>]*>/g) || [];
console.log(links.join('\n'));
console.log('--- scripts ---');
console.log((s.match(/<script\b[^>]*>/g) || []).join('\n'));
