# Sudoku generation measurements

Measured on the same Windows workstation with Node 24.13.1. Each row is the
median of seeds 1, 18, 88, 123 and 941, after a warm-up. CPU time drains the
cooperative generator without timers; elapsed time includes real setTimeout(0)
UI yields. These are workstation measurements, not timings from a phone.

| Level | 0.3.2 CPU ms | 0.3.3 CPU ms | 0.3.2 elapsed ms | 0.3.3 elapsed ms | UI yields before / after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Easy | 20.4 | 0.9 | 399.7 | 6.0 | 27 / 1 |
| Medium | 37.3 | 1.5 | 647.0 | 14.1 | 44 / 1 |
| Hard | 84.1 | 4.2 | 1207.5 | 8.4 | 80 / 1 |
| Expert | 230.5 | 7.1 | 2652.8 | 22.5 | 178 / 2 |

The slowest Expert sample fell from 16584.8 ms to 109.1 ms. Small timings vary
with timer resolution and load; the table is not a guarantee or an upper bound
for all seeds and devices.

The previous scheduler paused after at most 32 search steps even when those
steps took much less than its 8-ms work budget. Each timer yield incurred
scheduling delay. The uniqueness solver also repeatedly scanned the complete
board to build each candidate list. It now maintains row/column/box bit masks,
and the scheduler yields only when its work-time budget is spent. Abort signals
are still checked at every search yield. The UI candidate/hint logic is unchanged.

All 20 baseline puzzles are retained in tests/fixtures/generated-puzzles.json.
They match exactly after optimization. Tests also cover unique/ambiguous/invalid
boards, input immutability and cancellation with a controlled clock. The seeded
shuffle and clue targets are unchanged, preserving daily-puzzle compatibility.

To measure the current source:

```sh
npx --no-install tsx scripts/benchmark-generation.ts current
```

Detailed results are written to the ignored .cache/generation-current.json.
The 0.3.2 baseline was collected with the same benchmark before changing the solver.
