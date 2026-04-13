const fs = require('fs');
const path = require('path');

const target = path.join(__dirname, '..', 'node_modules', 'react-dev-utils', 'checkRequiredFiles.js');

if (!fs.existsSync(target)) {
  console.log('[postinstall] react-dev-utils not found, skipping patch.');
  process.exit(0);
}

const source = fs.readFileSync(target, 'utf8');
const before = 'fs.accessSync(filePath, fs.F_OK);';
const after = 'fs.accessSync(filePath, fs.constants.F_OK);';

if (source.includes(after)) {
  console.log('[postinstall] react-dev-utils already patched.');
  process.exit(0);
}

if (!source.includes(before)) {
  console.log('[postinstall] expected pattern not found, skipping patch.');
  process.exit(0);
}

fs.writeFileSync(target, source.replace(before, after), 'utf8');
console.log('[postinstall] patched react-dev-utils to use fs.constants.F_OK.');