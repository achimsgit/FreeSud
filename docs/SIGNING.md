# FreeSud signing from 0.4.0

The owner explicitly authorized a new dedicated FreeSud key after the previously documented local Android debug keystore was unavailable. The private PKCS12 profile is outside this repository in `../Android-Keys/FreeSud`:

- `release.p12`, alias `freesud`: permanent RSA-3072 signing key, self-signed SHA256withRSA certificate, 30-year validity.
- `password.dpapi`: a randomly generated password encrypted for the current Windows user using DPAPI. It is never stored in source code, printed or passed as a plaintext command argument.
- `certificate.der` / `certificate.sha256`: public certificate and its fingerprint.

An additional encrypted copy is retained locally under `%USERPROFILE%/.android/FreeSud-signing-backup`, outside C:\temp and OneDrive. It still requires this Windows user profile to decrypt the DPAPI password.

The entire private directory is ignored by Git. Preserve it and the Windows user profile. A copy of password.dpapi alone is not a portable recovery password on a different computer. Prepare an encrypted offline backup of the key and its password before relying on it for long-term distribution; do not publish either of them or place them in the public source repository.

Use `scripts/sign-android.ps1 -InputApk <APK> -AndroidSdk <SDK> -JavaHome <JDK>` to sign with the protected profile, verify the expected certificate and check 16-KiB ZIP alignment. `build-android.ps1` uses this profile by default. Its optional legacy TestKeystore parameter is for explicitly selected local tests only.

## One-time change from 0.3.5

The previous public 0.3.5 certificate SHA-256 was `d1376a0c8533c783c9cc20d7c53b424696ac5bed5c31866fc6919ea88ec0f295`.
The new permanent certificate SHA-256 is `0c2d003bdd33b4d7233ee53532b1c523985dcc5026a8d96cf43bb908b51d5906`.

Android cannot install a differently signed APK over the existing application. A new key does not provide a signing lineage from the old one. Do not tell users to uninstall without making the data-loss consequence clear: FreeSud 0.3.5 has no user-facing save export and app backup is disabled. Existing saves cannot be transferred through a normal update with this new signature. Old APK downloads remain untouched. From the first installation signed with the new key onward, retain this exact key for all compatible updates.

The original emulator had an older template-signed installation with a third certificate. Its game data was backed up and confirmed unchanged by hash; that emulator was closed. The new signed distribution APK was fresh-install tested in the separate FreeSud_Feedback040 emulator. Reinstalling the final candidate with the same new key preserved the test game. No test-only APK is published. This is not an F-Droid approval or submission. F-Droid's own signing remains a separate decision.
