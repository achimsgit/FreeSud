# FreeSud 0.4.0

Offline Sudoku for Android, without advertising, accounts, analytics or purchases. German and English are included. Project code and original artwork are MIT licensed; dependency licenses remain applicable.

Source: https://github.com/achimsgit/FreeSud

## Play

- Four clue-count difficulty levels and fixed daily calendars for 2026/2027, all with a unique solution.
- Daily challenges use Hard, disable hints/single solving and restart instantly on a wrong number. Past days can be caught up; future days are locked. Each fully completed month earns an original FreeSud trophy. [Daily calendars and seeds](docs/DAILY.md).
- Saved games, local statistics and eleven general achievements, plus 100 difficulty/category milestone badges and 20 best-time awards.
- Pencil notes, automatic candidates, note highlighting and undo.
- Selecting a noted empty cell highlights those digits on the number pad.
- “Solve all singles” fills only the naked and hidden singles already present when tapped. Newly unlocked singles wait for another tap.
- Fast mask-based uniqueness checks with time-budgeted UI pauses, preserving seeded/daily puzzles and cancellation.
- Cancellable puzzle-generation overlay; the previous game is kept until generation succeeds.
- Progressive explanations for naked/hidden singles, locked candidates, naked/hidden pairs, naked/hidden triples, X-Wing and XY-Wing. Illustrated examples, candidate previews and exact per-cell exclusions. [Hint details](docs/HINTS.md).
- Full-screen completion celebration with newly unlocked achievements, all award categories, and first/improved/tied best times. Results can be reopened without counting a game twice.
- A silent one-second firework on a newly completed game; reduced-motion settings are respected and reviewing a result never replays it.
- Dark theme and a saved language choice.
- Android home-screen widget with New game and Daily challenge buttons, opening the game directly. New games remember the last selected difficulty. [Add the widget](docs/WIDGET.md).
- Manual update check and APK download from GitHub Releases in the direct Android build; the F-Droid build uses its store client instead. [Update instructions](docs/UPDATES.md).

Difficulty currently depends on clue count rather than a full logical rating. If supported techniques cannot find a deduction, the app says so and offers an optional solution reveal. It does not pretend that a solution lookup is a logical explanation.

Milestones at 1, 10, 20, 50 and 100 solves are tracked separately for each difficulty:
all solves, no explained hints, no “Solve all singles”, no automatic notes, and
no use of any of those three aids. Manual notes and automatic cleanup of existing
notes are allowed in the last category. Each category has its own fastest solve.
Using an aid remains recorded after undo and restart. Historical results without
the new usage flags are not treated as proof of aid-free play; their general
solve counts and known hint counts remain available.

## Development

```sh
npm ci
npm run check
npm start
```

Expo SDK 58 / React Native 0.88.1. Use Expo Go for a development preview; the home-screen widget requires a native build. Native release APKs embed their JavaScript and assets. The direct APK can contact GitHub for a manual update check. F-Droid builds block network permissions and use the store update channel. No remote JavaScript updates run.

## Build and distribution

- [Build instructions](docs/BUILDING.md): local test APK and unsigned source-based F-Droid candidate.
- [F-Droid preparation and remaining checks](docs/FDROID.md).
- [Release checklist](docs/RELEASING.md), [changelog](CHANGELOG.md), [privacy](PRIVACY.md).
- [License](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md), full offline notices under `assets/legal/` and `LICENSES/`.

**Prepared for packaging review; not yet submitted to or approved by F-Droid.** No production signing key or release tag is included.

## Add a language

Texts live in `src/i18n/de.ts` and `en.ts`. New translations implement `Record<keyof typeof de, string>` and are registered in `src/i18n/index.ts` with a display name and date locale. The settings selector expands automatically. Tests check matching keys and placeholders. Saved games use stable internal identifiers and survive language changes.

## Contributions

See [CONTRIBUTING.md](CONTRIBUTING.md). Use Expo config plugins for generated native configuration; do not commit `android/`, `ios/`, signing material, caches or user game data.

## Private suggestions

The direct APK offers optional personally paired encrypted suggestions and questions through ntfy.sh. Sudoku remains fully offline; no account is required. The F-Droid variant keeps networking disabled. See [feedback setup](docs/FEEDBACK.md) and [privacy](PRIVACY.md).
