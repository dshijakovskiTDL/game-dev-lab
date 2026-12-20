import { readFileSync } from 'node:fs';

const tag = process.argv[2] ?? '';
const version = tag.replace(/^v/, '');
const changelog = readFileSync('CHANGELOG.md', 'utf8');

if (!changelog.includes(`## [${version}]`)) {
  console.error(`CHANGELOG.md must contain ## [${version}] before tagging ${tag}.`);
  process.exit(1);
}
