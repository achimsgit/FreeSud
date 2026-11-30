# Packaging verification — 2026-11-30

Candidate: FreeSud 0.2.0, Android version code 2, application ID `de.achimsweb.freesud`.
Application source built from commit `9b432d205799ff75158804c17e827f651981b5e6`; subsequent documentation/screenshots do not change the application bundle.

## Observed checks

- Local unsigned Android Release build succeeded on Windows in 21m14s, with ARM64 and x86-64, Expo native source mode and `FREESUD_FDROID=1`.
- Node 24.14.0, npm 11.9.0, Temurin OpenJDK 21.0.13.1+2, Gradle 9.4.1, Android build-tools 37.0.0, NDK 27.1.12297006 and CMake 3.31.6.
- `aapt2` confirmed package/version and both native architectures. Final manifest permissions: `android.permission.VIBRATE` and the application's signature-level `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. No INTERNET permission.
- Unsigned APK: `apksigner verify` correctly rejected it as unsigned (missing signing manifest); `zipalign -c -P 16 4` passed.
- A separate copy signed with the local Android development key passed APK v2/v3 signature verification and installed successfully over the previous test build. No signing key or APK is committed.
- Cold start in airplane mode on AOSP Android 36 x86-64 emulator succeeded. Home, saved game with candidate highlights, tips and full-text license view were checked in German and English. Eight unmodified native screenshots (1080×2400) are retained in the two Fastlane locale directories. This is an emulator smoke test, not full real-device acceptance.
- Existing local game/preferences were backed up before testing and restored afterwards with matching SHA-256; airplane mode and non-root ADB were restored. The test did not replace the user's saved game.
- `npm run check`: ten tests, TypeScript, Expo lint and metadata validation. GitHub source-check workflow passed for the application commit: https://github.com/achimsgit/FreeSud/actions/runs/46450554852.
- The corrected Gradle inventory task succeeded and recorded 145 transformed runtime class artifacts in [android-class-artifacts.json](android-class-artifacts.json). This inventory excludes native libraries and other AAR contents; those still require review.

## Local artifact hashes (SHA-256)

| Artifact | SHA-256 |
| --- | --- |
| FreeSud-0.2.0-unsigned.apk | `ca7a5f5dccd882f604e378cbf0b63c2c4f9ae6f60c4cb8ab0de160187395f3d3` |
| FreeSud-android.apk (development-signed test copy) | `2d564836f93efc9295b679ad85979d25c217988368793e7ed47af012bffcfe75` |

These identify local artifacts; they are not reproducible-build or F-Droid approval claims.

## Outstanding release gates

The recipe remains disabled. No release tag or F-Droid submission was created. A clean Linux/F-Droid build, actual scanner/lint, native and embedded-code license/source review, twelve npm notice gaps, real-device acceptance, signing strategy and inclusion-policy eligibility remain open. See [FDROID.md](FDROID.md) and [DEPENDENCY-REVIEW.md](DEPENDENCY-REVIEW.md). The Windows source-mode build and JavaScript tests do not establish F-Droid compatibility.
