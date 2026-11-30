# Contributing

Use a supported Node version (24.13.1 locally), `npm ci` and `npm run check`. Do not change dependency versions without `npx expo install` and matching SDK 58 documentation. Run the logical-hint tests after changing deductions: no deduction may exclude the actual solution.

Translations use semantic keys and matching interpolation placeholders. Original code and artwork are contributed under the project MIT license; retain existing notices. Third-party assets require recorded provenance and compatible redistribution rights.

Never commit signing keys, generated native directories, caches, personal game storage, credentials or test backups. Keep `app.json`, package/lock versions, localized changelogs and the disabled recipe synchronized. Read docs/FDROID.md before packaging or enabling the draft. Do not create release tags before the required release checks pass.
