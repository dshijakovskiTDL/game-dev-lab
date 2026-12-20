---
name: implement-milestone
description: Implement one GameDevLab build milestone from the wayfinder map. Use when the user asks to implement, build, or start milestone 1–4, Shell + tooling, Junior, Intermediate, Senior, Snake, Flappy Potato, or Circle Drawer.
---

# Implement a milestone

Temporary repo skill. Delete it after the four milestones ship.

The wayfinder map is an index. The spec is each **closed** ticket's resolution comment. This skill builds; it does not chart or resolve wayfinder tickets.

## Steps

1. **Name the milestone.** Use the user's words. If they named none, ask which of the four:
   1. Shell + tooling
   2. Junior level: Snake
   3. Intermediate level: Flappy Potato
   4. Senior level: Circle Drawer

   Done when exactly one milestone is chosen.

2. **Load the map.** Read [issue #1](https://github.com/dshijakovskiTDL/game-dev-lab/issues/1): Destination, Notes, Decisions so far, Not yet specified, Out of scope. List its child issues with `gh`.

   Done when you have the live map body and the open/closed state of every child.

3. **Gate on open decisions.** For this milestone, every ticket in [tickets.md](tickets.md) must be closed. If any is still open, stop. Name the open tickets and tell the user to finish them with `/wayfinder` on the map. Do not invent the missing decisions.

   Exception: [Pixel wipe](https://github.com/dshijakovskiTDL/game-dev-lab/issues/15) may still be open during milestone 1. Build screen changes as instant cuts until that ticket closes.

   Done when the gate passes or you have stopped.

4. **Read the spec.** For every ticket in this milestone's row in [tickets.md](tickets.md), read the issue and its resolution comment. Shared tickets apply to every milestone. Follow [GLOSSARY.md](../../../GLOSSARY.md) and [AGENTS.md](../../../AGENTS.md).

   Done when every listed closed ticket for this milestone has been read, including the resolution comment.

5. **Build.** Implement only this milestone, as normal PRs. Later milestones stay unbuilt. Fog on the map (sound, canvas contrast, Circle Drawer keyboard drawing) stays unbuilt until a later wayfinder session.

   Done when the milestone's destination line on the map is playable in the repo, verified, and ready for PR.

## Out of bounds

- Do not run `/wayfinder`, claim tickets, or close map issues.
- Do not create GitHub Milestones unless the user asks.
- Do not treat issue #1 as the full spec. Zoom the closed tickets.
