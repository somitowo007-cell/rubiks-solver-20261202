# rubiks-solver-20261202

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/somitowo007-cell/rubiks-solver-20261202/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/somitowo007-cell/rubiks-solver-20261202/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A make.fun bounty entry: a Rubik's Cube solver for rubiks-cube-solver-01. The cubie model and Kociemba two-phase core under `vendor/` are the kit's MIT-licensed reference (derived from cubejs 1.3.2, see `vendor/NOTICE`); the driver in `main.ts` is mine. For every cube it searches twice — the cube as given and its inverse, whose solution reversed and inverted solves the original — under a fixed node budget each, verifies every candidate by replaying it on a clone, squeezes out redundant same-face neighbours, and keeps the shortest. Budgets are counted in search nodes, never by the clock, so two runs answer byte for byte alike.

Local practice-set grade (kit harness, process driver): score 654,622+ against the house baseline's 564,967, all 10 instances answered, about 12 s for the set.

## Run it

```sh
node main.ts
```

Reads `/input/<id>/cube.txt` for every instance id and writes `/output/<id>/solution.txt`.
