# Third-party notices

FreeSud code, documentation and the original Sudoku-grid app icon are MIT licensed (see LICENSE). The scaffold originated from Letruno/Expo; retained notices remain in LICENSE. No Letruno word lists or CC0 word datasets are included in FreeSud.

## Included assets

- `assets/brand.svg` and derived app/store icons: original FreeSud artwork, MIT; reproducible with `npm run icons:generate`.
- Ionicons artwork/font used by `@expo/vector-icons`: MIT, copyright Ionic. Full text: `LICENSES/Ionicons-MIT.txt`; source: https://github.com/ionic-team/ionicons/blob/v5.5.4/LICENSE.
- React Native Vector Icons: MIT, copyright Joel Arvidsson; text copied from the installed package's vendored LICENSE.
- Screenshots under fastlane are genuine native Android-emulator captures of FreeSud, covered by the project MIT license. They contain no imported commercial Sudoku screenshots or account profiles.

## Dependency records

`assets/legal/notices.json` contains full available notices for offline viewing under Settings → Licenses. `docs/dependency-licenses.json` inventories the locked npm closure, including tooling, optional and uninstalled platform packages; an npm non-dev flag is not proof that code is in the APK. `docs/bundled-js-licenses.json` records packages observed in the latest release source map. Run `npm run licenses:generate` after a release build.

Upstream root-license fallbacks for packages whose npm archives omit notices are recorded by path. Downloaded upstream notices have source URLs and checksums in `LICENSES/upstream-sources.json`; normalized retained texts have checksums in `LICENSES/checksums.json`.

These files are **not a complete native/Android license audit**. Remaining npm notice gaps and native/AAR/embedded C++ notices must be reviewed before publication. The F-Droid recipe stays disabled until the remaining checks in docs/FDROID.md pass. A generated inventory alone is not a compliance conclusion.
