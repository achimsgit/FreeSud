# FreeSud 0.3.0

Offline Sudoku for Android, without advertising, accounts, analytics or purchases. German and English are included. Project code and original artwork are MIT licensed; dependency licenses remain applicable.

Source: https://github.com/achimsgit/FreeSud

## Play

- Four clue-count difficulty levels and daily puzzles generated locally with a unique solution.
- Saved games, local statistics and eleven achievements.
- Pencil notes, automatic candidates, note highlighting and undo.
- Progressive explanations for naked singles, hidden singles, locked candidates and naked pairs, plus illustrated examples.
- Dark theme and a saved language choice.

Difficulty currently depends on clue count rather than a full logical rating. If supported techniques cannot find a deduction, the app says so and offers an optional solution reveal. It does not pretend that a solution lookup is a logical explanation.

## Development

```sh
npm ci
npm run check
npm start
```

Expo SDK 58 / React Native 0.88.1. Use Expo Go for a development preview. Native release APKs embed their JavaScript and assets. INTERNET is enabled for the optional, explicitly paired feedback channel; gameplay works offline.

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

## Optional private suggestions (0.3.0)

The optional personally paired suggestion channel uses ntfy.sh and requires internet only when enabled. Sudoku remains offline. See [feedback setup](docs/FEEDBACK.md) and [privacy](PRIVACY.md). The historical 0.2.0 APK review does not certify 0.3.0.
