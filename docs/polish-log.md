# Polish log

Optional production improvements for GameDevLab. These are **not** part of the assessment spec. A closed wayfinder ticket's resolution comment stays the spec for that area.

Append an entry when a nicer production behaviour is skipped to keep the assessment simple, or when a later improvement is worth remembering.

## Entry format

```md
### YYYY-MM-DD: <short name>

- **Area**: <Snake, shell, Flappy Potato, Circle Drawer, …>
- **Assessment choice**: <what the spec does now>
- **Later improvement**: <what a production polish pass could add>
- **Why it was skipped**: <why the assessment does the simpler thing>
- **Source**: <ticket or conversation>
```

## Entries

### 2026-12-19: Keep Snake going across a layout change

- **Area**: Snake
- **Assessment choice**: When the layout changes between cabinet and small screen, recompute the board, cells, and playfield, then **Restart** the current Snake level. Progress on that level goes back to zero.
- **Later improvement**: Keep the run going on the new board. Remap or rebuild the snake, apple, and progress so a resize or layout switch does not wipe the current level.
- **Why it was skipped**: This is an assessment. Restart is enough, and the two layouts use different cell counts, so keeping the run alive needs extra mapping work.
- **Source**: [Snake rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/9#issuecomment-7873573409)
