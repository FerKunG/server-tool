/* Runs the whole Thai guide pipeline: positional arrays -> maps -> pages. */

'use strict';

const { execFileSync } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
execFileSync(process.execPath, [path.join(__dirname, 'zip.cjs')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'build.cjs')].concat(args), { stdio: 'inherit' });
