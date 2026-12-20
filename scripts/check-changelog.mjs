import { execSync } from 'node:child_process';

const labels = (process.env.PR_LABELS ?? '')
  .split(',')
  .map((label) => label.trim())
  .filter(Boolean);

if (labels.includes('no-changelog')) {
  process.exit(0);
}

const base = process.env.BASE_SHA ?? 'origin/main';
const diff = execSync(`git diff --name-only ${base}...HEAD`, { encoding: 'utf8' });
if (!diff.split('\n').includes('CHANGELOG.md')) {
  console.error('Every PR must change CHANGELOG.md or carry the no-changelog label.');
  process.exit(1);
}
