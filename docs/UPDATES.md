# APK updates

The direct Android APK shows “Check for a new version” in the game and settings.
It contacts `https://api.github.com/repos/achimsgit/FreeSud/releases/latest` only
after a tap. It never installs silently, requests package-install privileges,
or downloads executable JavaScript. Game progress is not transmitted.

When a newer stable release with an uploaded APK is found, the user can tap
“Download APK”. This opens its HTTPS GitHub download in the browser. The user
then opens the downloaded file and confirms Android's installation prompt.
Android may ask the user to allow that browser to install apps. If installation
is rejected, do not uninstall the existing app: uninstalling loses local saves.

## Preparing the next version

1. Increase the three-part version in package.json, package-lock.json and app.json,
   and increase android.versionCode. Keep the application ID unchanged.
2. Update both locale changelogs and the disabled F-Droid recipe. Run source checks,
   build and test. F-Droid submission gates remain separate; see FDROID.md.
3. Keep the same signing key as the installed APK. Back it up privately. For public
   distribution, choose and protect a production key before releasing. A switch
   between test, production and F-Droid signatures can prevent an in-place update.
4. On GitHub, create a stable release in achimsgit/FreeSud with tag `vX.Y.Z`
   (a bare `X.Y.Z` is also accepted). Attach the signed APK with the exact name
   `FreeSud-X.Y.Z.apk`. Publish only after the APK upload is complete.
5. On the preceding installed version, tap the check button, download, and verify
   an in-place Android update preserves the game and achievements.

Draft/prerelease tags, wrong names, empty uploads and APK URLs outside this
repository are not offered. Equal or older versions are not offered. A missing
release reports that no newer installable version is available. Offline,
rate-limit, incomplete-release and other errors show a retry message with a
12-second request timeout. No GitHub token is embedded in the app.

Source commits/pushes alone do not create binary releases. The maintainer can
publish an explicitly authorized test APK by preparing releases/android.json,
release notes and the matching version tag as described in RELEASING.md.
The workflow publishes only after successful checks and APK size/hash verification.
This does not certify F-Droid readiness.

## F-Droid

With `FREESUD_FDROID=1`, app.config.js sets the update source to F-Droid, hides the
built-in checker and blocks INTERNET/ACCESS_NETWORK_STATE. The F-Droid client
handles updates. F-Droid packages must not offer the developer's separately
signed GitHub APK as a replacement.
