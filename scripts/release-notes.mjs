import { readFileSync } from 'node:fs';

const tag = process.argv[2] ?? '';
const version = tag.replace(/^v/, '');
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const heading = `## [${version}]`;
const start = changelog.indexOf(heading);
if (start < 0) {
  console.error(`Missing ${heading} in CHANGELOG.md`);
  process.exit(1);
}
const rest = changelog.slice(start + heading.length);
const next = rest.search(/\n## \[/);
const body = (next < 0 ? rest : rest.slice(0, next)).trim();
process.stdout.write(`${body}\n`);
