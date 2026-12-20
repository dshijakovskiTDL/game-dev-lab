# GameDevLab

A browser-only Angular 22 arcade game: three minigames played back to back inside an arcade cabinet.

## Vocabulary

Use the terms in [GLOSSARY.md](GLOSSARY.md) in code, copy, issues and PRs (run, level, minigame, restart vs start over, cabinet…).

## Pull requests

Write every PR body with the **pr** skill: a Summary visual, Before/After Evidence, and Merge Danger.

## UI work

Before building or deciding anything in UI, CSS, layout, animation, input or accessibility, consult the **modern-web-guidance** skill. Then log that consultation, including the misses, in [docs/modern-web-guidance-log.md](docs/modern-web-guidance-log.md).

## Design decisions

Design decisions live on the wayfinder map, [issue #1](https://github.com/dshijakovskiTDL/game-dev-lab/issues/1). A closed ticket's resolution comment is the spec for its area.

## Building a milestone

When asked to implement a milestone, follow the **implement-milestone** skill.

## Git hooks

Never use `--no-verify`. If a hook fails, fix the cause.

## Changelog

Every PR into `main` either changes `CHANGELOG.md` or carries the `no-changelog` label. A player-facing PR names the `CHANGELOG.md` line it added. Play or the screens changing is the test: retitle `feat` or `fix` and add the entry.
