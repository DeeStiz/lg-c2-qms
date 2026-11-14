'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const patterns = [
  ['IPv4 address', /\b(?:\d{1,3}\.){3}\d{1,3}\b/],
  ['MAC address', /\b(?:[a-f\d]{2}[:-]){5}[a-f\d]{2}\b/i],
  ['UUID', /\b[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}\b/i],
  ['personal macOS path', /\/Users\/[A-Za-z0-9_-]+/],
  ['private key', /-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/]
];
let failures = 0;
function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules'].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) throw new Error('Unexpected symlink: ' + file);
    if (entry.isDirectory()) { scan(file); continue; }
    if (file === __filename) continue; // Pattern literals are not private data.
    const text = fs.readFileSync(file, 'utf8');
    for (const [name, re] of patterns) {
      if (re.test(text)) { console.error(path.relative(root, file) + ': ' + name); failures++; }
    }
  }
}
scan(root);
if (failures) process.exitCode = 1;
else console.log('Privacy format checks passed. Human review is still required.');
