# Changelog

## 0.4.0

- Optional personally paired encrypted suggestions and questions in the direct APK.
- Private local receiver with verified device identity, duplicate handling and review holds.
- Dedicated permanent APK signing key; older differently signed installations require a fresh install and lose local data on uninstall. See docs/SIGNING.md.
- Preserves the 0.3.5 calendar, monthly trophies, advanced hints, widget and update flow.

## 0.3.5 — Android version code 8 — advanced hints and daily calendars

- Add hidden pairs, naked/hidden triples, X-Wing in both orientations and XY-Wing to logical hints and illustrated lessons.
- Preview explanatory candidates without changing saved notes; list eliminations per target cell.
- Bundle fixed seeds, unique Hard puzzles and solutions for all 730 dates in 2026 and 2027.
- Add a Monday-first calendar with past-day catch-up and date-based future locks.
- Disable hints and single solving in new daily challenges; wrong entries instantly reset the same puzzle, timer, notes and undo history.
- Add 24 month/year achievements with 12 original themed FreeSud trophy designs and year plaques; show new trophies on the completion screen.
- Preserve older statistics; an unfinished legacy daily game continues as a regular practice game and cannot grant a strict-calendar trophy.

## 0.3.4 — Android version code 7 — home-screen launch widget

- Add a resizable Android home-screen widget with New game and Daily challenge buttons.
- Start directly after saved data has loaded; resume today's unfinished daily game.
- Remember the selected difficulty for new games, including after an app restart.
- Generate the native provider/resources through an Expo config plugin; no new dependencies, permissions or background polling.

## 0.3.3 — Android version code 6 — fireworks and faster generation

- Add a silent 1.05-second firework after a fresh completion, respecting reduced motion and not replaying on result review.
- Replace repeated board scans during uniqueness search with row/column/box masks.
- Pause generation by elapsed work budget instead of every 32 search steps.
- Preserve existing seeded puzzles, uniqueness checks and cancellation; record before/after measurements in docs/PERFORMANCE.md.

## 0.3.2 — Android version code 5 — victory screen

- Celebrate completed games with a full-screen result, time, mistakes and hints.
- Show every category at the played difficulty, newly earned milestones and all general awards.
- Distinguish first, improved and tied personal records; show the gap when slower.
- Reopen the last result without changing saved statistics.

## 0.3.1 — Android version code 4 — APK update test

- Solve only the singles present at the time of the tap; newly unlocked singles wait for the next tap.

- Increase the installed version to exercise the manual update flow from 0.3.0.
- Publish the verified APK through a tag-triggered GitHub release after source checks.
- Keep the same signing certificate, application ID and save format.

## 0.3.0 — Android version code 3 — private test candidate

- Add an explicit GitHub release check and APK download link; no background checking or silent installation. F-Droid builds exclude this channel.

- Highlight the selected cell's pencil notes on the number pad, including dark mode.
- Add “Solve all singles” beside Hint; repeat naked and hidden singles until stable,
  refuse incorrect boards and preserve the distinction from a solution reveal.
- Add 1/10/20/50/100 solve milestones for each difficulty and assistance category,
  plus fastest-solve awards for each category. Preserve assistance usage after undo.
- Keep historical results without assuming unrecorded aid usage was absent.
- Generate puzzles cooperatively with a cancellable overlay, including during
  uniqueness search; cancelling preserves the current game and daily puzzle seed.
- Add German and English labels and regression tests for these behaviors.

## 0.2.0 — Android version code 2 — preparation candidate

- Home screen with new game, daily challenge, settings, statistics and technique examples.
- Eleven locally stored achievements, with earned awards in colour.
- Four difficulty levels, uniquely solvable offline puzzles and local saves.
- German/English localization, dark theme and accessible action labels.
- Notes, automatic candidates and matching-note highlighting.
- Progressive logical hints for singles, hidden singles, locked candidates and naked pairs.
- Offline license viewer, original app icons, privacy/build documentation and disabled F-Droid recipe.
- Native release network permissions blocked; source-based unsigned build path prepared.

This is an unreleased packaging candidate, not a published F-Droid release. Earlier 0.1.0/code-1 APKs were private development tests.
