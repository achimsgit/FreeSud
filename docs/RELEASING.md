# Release checklist

1. Review docs/FDROID.md and current upstream policy; resolve every submission blocker.
2. Increment package.json/package-lock.json/app.json version and Android versionCode together. Add both localized changelogs named with the Android code; synchronize the recipe.
3. Run npm ci, npm run licenses:generate, npm run check and dependency/native/security review. Check git diff for secrets, user data and generated native files.
4. Build unsigned from a clean Linux checkout; run F-Droid lint/scanner/build. Verify permissions, unsigned status, native libraries and output provenance.
5. Sign only for private testing with the development key or with the separately chosen production process. Test on real Android and offline; verify saves/notes/hints, both languages, dark mode and legal notices.
6. Capture honest current native screenshots; update metadata and notices. Regenerate the bundled-JS inventory after the final build.
7. Commit the reviewed sources. Create a release tag only after required checks pass. Pin the F-Droid recipe to that immutable tag or commit; enable it only after successful review.
8. Submit to F-Droid separately. Do not represent a private test APK or disabled recipe as an approved store release.

Never commit a signing key, credentials, build caches, personal test backups or generated android/ios directories.
