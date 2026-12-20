const title = process.env.PR_TITLE ?? '';
const pattern = /^(feat|fix|docs|chore|ci|refactor|test)(\([a-z0-9-]+\))?: .+/;

if (!pattern.test(title)) {
  console.error(`PR title must be a Conventional Commit: type(scope): subject. Received: ${title}`);
  process.exit(1);
}
