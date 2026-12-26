# F-Droid preparation — 2026-11-30

Status: **prepared for packaging review; not submitted, accepted or publication-ready**.

Repository: https://github.com/achimsgit/FreeSud. Application ID: `de.achimsweb.freesud`. Candidate: version `0.4.0`, version code `9`. The disabled draft is `fdroid/metadata/de.achimsweb.freesud.yml`.

## Prepared

- MIT project license, preserved scaffold attribution and original reproducible icons.
- Offline local-only gameplay; no ads, accounts, purchases or analytics services.
- F-Droid builds block network/audio/overlay/storage permissions and disable the GitHub updater. Direct APK builds allow a manual GitHub check. OTA code updates remain disabled.
- German and English store metadata, changelog, privacy statement and build/release documentation.
- Locked npm dependencies, source checks, logical-hint tests and metadata validation.
- Offline full-text license viewer, npm inventory and an observed bundled-JS inventory; remaining gaps are visible.
- Expo config plugin and local source-based script for an unsigned APK; no EAS service needed.
- Public GitHub source target and source-check workflow.
- Historical 0.2.0 Windows unsigned build, offline emulator smoke test and German/English native screenshots; evidence in [FDROID-REVIEW-2026-11-30.md](FDROID-REVIEW-2026-11-30.md). These do not validate the changed 0.4.0 interface.

## Required before submission or enabling the draft

- [ ] Finish a clean Linux build on the actual F-Droid-supported toolchain. Check Node/npm supplied by the selected Debian packages; do not bypass package engine checks.
- [ ] Run the F-Droid scanner and inspect npm prebuilt executables, Hermes, Expo native prebuilts, Maven/Gradle repositories, embedded JARs/AARs and C++ libraries. No blanket node_modules scan exclusions are permitted.
- [ ] Resolve the remaining notice gaps from docs/dependency-licenses.json. Distinguish build-only packages from distributed components. Complete native/AAR/embedded-code notices and confirm all dependency sources are permitted.
- [ ] Run `fdroid rewritemeta`, `fdroid lint`, scanner and the isolated build in fdroiddata.
- [ ] Test the installable candidate on a real Android device, including airplane mode, restart, saves, both languages, dark theme, hints/notes and license viewer. Emulator checks do not replace this.
- [ ] Recapture and visually inspect 0.4.0 German/English native screenshots; the retained 0.2.0 images need refreshing before submission. Recheck store copy against the final submitted release.
- [ ] Decide the public signing/update strategy. Development-key APKs are not production releases; a future F-Droid signature may prevent in-place updates over private test APKs.
- [ ] Review current inclusion policy: normally at least three months of active development, with exceptions for proven users, authors maintaining other F-Droid apps or event-only apps. This project began on 2026-11-30; no exception is claimed. Do not fabricate age, users or acceptance.
- [ ] After all checks pass, create an immutable tested release tag, replace `commit: main`, then review/remove the draft's disable field. No release tag is created by this preparation work.
- [ ] Submit a packaging request or metadata merge request. This is a separate publication step and has not been authorized or performed here.

## Environment limits

The available workstation is Windows. Only the Docker Desktop WSL distribution was found, with the Docker engine stopped; no clean Linux/F-Droid environment was available during preparation. Actual F-Droid tools/scanner and native-license acceptance are not implied by npm tests or a local Gradle build.

## Policy references

- https://f-droid.org/docs/Submitting_to_F-Droid_Quick_Start_Guide/
- https://f-droid.org/docs/Inclusion_Policy/
- https://f-droid.org/docs/Build_Metadata_Reference/
- https://f-droid.org/docs/All_About_Descriptions_Graphics_and_Screenshots/

## 0.4.0 feedback review

Direct APK: optional ntfy.sh transport after explicit personal pairing. F-Droid mode keeps INTERNET blocked and disables the feedback UI and background polling. New Expo Crypto/Clipboard/SecureStore and noble dependencies require renewed source/native/license review. Previous APK/screenshot evidence remains historical. See FEEDBACK.md.
