# Dependency review worksheet

## JavaScript

`npm run licenses:generate` records the complete locked npm installation closure and collects full available non-dev notices. The current local release source-map snapshot covers 40 npm packages and each observed JavaScript package has a retained notice source. This scope excludes native libraries and is refreshed after the final build.

Twelve installed npm entries still lack a root notice/final retained fallback in the installation inventory: @react-native/debugger-frontend, babel-plugin-react-compiler, bplist-parser, client-only, fb-dotslash, hermes-compiler, jimp-compact, react-devtools-core, server-only, stream-buffers, structured-headers and tr46. Many are build/development tooling, but that classification and exact version provenance must be confirmed rather than assumed from the npm dev flag. Inspect vendored code, Unicode data and nested notices as well.

## Native Android artifacts

After `assembleRelease`, collect the resolved release runtime artifacts:

```sh
cd android
./gradlew --init-script ../scripts/native-inventory.gradle :app:freeSudDependencyInventory
```

The output is `artifacts/android-dependencies.json`, intentionally ignored. It records public component coordinates and SHA-256 checksums without local file paths. Compare against POM license declarations and actual JAR/AAR/native-library notices. A declared SPDX identifier or trusted Maven host alone does not establish compliance.

Review at least React Native, Hermes, Expo modules/core and their embedded C++ libraries, fbjni, AndroidX, Kotlin/coroutines, native support libraries, fonts and transitive components. Record source URLs, exact versions, licenses, retained texts and whether each binary comes from a permitted source. Confirm app-specific dependency omissions in the final APK.

## F-Droid scanner

Run the real scanner on the clean Linux build recipe. Inspect npm .so/.aar/.jar/.exe archives and unused bundled prebuilts before considering any precise scanner exception. Android Expo autolinking uses buildFromSource=[".*"] and the F-Droid script passes expo.core.buildFromSource=true. Those settings prevent intentional use of Expo native prebuilts, but do not automatically remove bundled archives or grant scanner approval.

No blanket scanignore or scandelete exceptions are included. Hermes/Android SDK exceptions in upstream policy are not a blanket exemption for other compiled code. See docs/FDROID.md before enabling the recipe or tagging a release.
