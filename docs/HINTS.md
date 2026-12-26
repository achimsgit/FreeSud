# Logical hints and lessons

Normal games offer nine techniques, in order: naked single, hidden single,
locked candidates (pointing), naked pair, hidden pair, naked triple, hidden triple,
X-Wing and XY-Wing. Hard daily challenges intentionally have no hint/single buttons.

`findLogicalHint` works solely from complete candidates. Hidden subsets require
two/three digits confined to exactly two/three cells in a unit; naked triples
require three cells with exactly three digits between them. X-Wing supports row
and column orientations, with exactly two matching positions per base line.
XY-Wing requires a bivalue pivot XY seeing wings XZ and YZ, and excludes Z only
from cells seeing both wings. A deduction is offered only if it removes a current
candidate. Earlier valid exclusions are respected; user pencil notes are not
treated as proof. `findHint` checks incorrect entries first and keeps its explicit
solution-reveal fallback when no supported logical step is available.

The three explanation stages show the pattern, its reasoning and exact
cell-to-candidate exclusions. Candidate previews do not mutate notes. Only the
Apply action fills candidates and applies the logical exclusions, retaining the
existing assistance tracking. Preview candidates to be removed are crossed out
at the final stage. Subset targets are listed individually so a group of digits
is never incorrectly presented as removable from every target cell.

The five additional original diagrams in `techniqueExamples.ts` show schematic
candidates, with row/column coordinates for X-Wing and XY-Wing. All descriptions
and diagrams have German and English labels. They illustrate patterns, not full
playable puzzles. Definitions can also be found at:

- https://hodoku.sourceforge.net/en/tech_hidden.php
- https://hodoku.sourceforge.net/en/tech_naked.php
- https://hodoku.sourceforge.net/en/tech_fishb.php
- https://hodoku.sourceforge.net/en/tech_wings.php

Tests enumerate independent unit assignments for subsets, digit placements for
X-Wing and local assignments for XY-Wing. They reject near-matching patterns and
include reachable positions from generated Hard puzzles (seeds 36, 53, 187 and
527), in addition to the general randomized soundness checks.
