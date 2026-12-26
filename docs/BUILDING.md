# Building FreeSud

## Toolchain and source

Use the exact versions from `package-lock.json`: Expo 58.1.0, React Native 0.88.1 and React 19.3.0. Locally tested Node: 24.14.0 / npm 11.9.0; full OpenJDK 21.0.13.1 (requires `jlink`). The generated template currently requests SDK platform android-37.0, build-tools 37.0.0, NDK 27.1.12297006 and Gradle 9.4.1; Windows uses CMake 3.31.6 for long-path support. Recheck generated template values after SDK changes. No proprietary IDE or EAS account/service is required.

```sh
git clone https://github.com/achimsgit/FreeSud.git
cd FreeSud
npm ci
npm run check
```

Build-time dependency retrieval requires network access. Gameplay works offline. Direct APK builds allow a voluntary GitHub update check; F-Droid builds block networking. Never hand-edit generated `android/` or `ios/`; settings are in app.json, app.config.js and plugins/withFdroid.cjs.

## Windows private test APK

Set `ANDROID_HOME` and `JAVA_HOME`, then run `npm run build:android`. Alternatively pass `-AndroidSdk`, `-JavaHome`, optional `-GradleCache` and `-TestKeystore` to scripts/build-android.ps1. Output: `artifacts/FreeSud-android.apk` and `artifacts/FreeSud-<version>.apk`, ARM64 + x86-64, minimum Android 7/API 24. Since 0.4.0, signing uses the dedicated private FreeSud profile in `../Android-Keys/FreeSud`; its random password is protected with Windows DPAPI. See SIGNING.md. The optional TestKeystore override is for explicit legacy local testing only.

This is development-key signing, despite the Release variant name. It is for private testing, not a public production release. The Gradle init script selects C++ driver mode explicitly because Windows short paths can hide `clang++`'s filename. Do not disable Windows security or alter global long-path settings for this script.

The direct APK's update button reads stable GitHub Releases; a source push alone is not an APK update. See [UPDATES.md](UPDATES.md). F-Droid builds set `FREESUD_FDROID=1` and never use this updater.

## Unsigned F-Droid candidate (Linux)

On a clean Linux host with a supported Node, OpenJDK 21, Android SDK/NDK and required CMake installed:

```sh
bash scripts/build-fdroid.sh
```

The script performs locked installation, source checks, Expo Android prebuild and Gradle assembleRelease. `FREESUD_FDROID=1` sets release signing to null via the config plugin. Expected output: `android/app/build/outputs/apk/release/app-release-unsigned.apk`. It must not carry a developer signature. Android Expo autolinking is configured with buildFromSource=[".*"], and the F-Droid script forces expo.core.buildFromSource=true to avoid the native prebuilt archive shipped inside expo-modules-core. Unused npm prebuilts still require scanner review; this setting alone is not scanner acceptance. Do not commit or supply private signing keys; F-Droid's signing policy is chosen during review.

A Windows unsigned build is useful validation of the plugin, but does not replace a clean Linux/F-Droid build or scanner run. See docs/FDROID.md for the exact outstanding gates and version review.

## Assets and notices

`npm run icons:generate` reproduces the project artwork. `npm run licenses:generate` collects retained license text and reports gaps; after a release build it also refreshes the bundled-JS source-map inventory. Review third-party/native notices separately. Store screenshots must be recaptured from the current native build, not a browser preview.

The direct APK also supports optional personally paired feedback. See FEEDBACK.md. F-Droid mode disables it along with network access. New feedback dependencies require renewed review before enabling the disabled draft.
