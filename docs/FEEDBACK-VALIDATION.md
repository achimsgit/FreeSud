# FreeSud 0.4.0 validation

- npm run check: 57 tests passed; TypeScript, Expo lint and metadata checks passed. Disabled F-Droid draft retained.
- Windows local source-based Android release build passed; arm64-v8a and x86_64. This is not a clean Linux F-Droid build or scanner result.
- APK signing certificate verified and 16-KiB ZIP alignment checked. Certificate SHA-256: 0c2d003bdd33b4d7233ee53532b1c523985dcc5026a8d96cf43bb908b51d5906.
- Final APK: 53582284 bytes; SHA-256 88359a810f5b95d1efce80e9655a96116b264b601f086dc0b327b88f362c773e.
- Final source-map contents checked for secure native randomness adapter, live feedback subscription and category icons.
- Separate fresh emulator FreeSud_Feedback040: English/German feedback screen; airplane-mode new game and cold restart; Continue present after restart. Same-key reinstall of final APK preserved the test game. No application crash recorded during these checks.
- Native synthetic channel: clipboard pairing, signed encrypted suggestion, decrypted receiver verification, encrypted question visible in the Android dialog and signed answer returned. Synthetic channel is independent of the personal inbox. No private pairing code, topic, message text or key is recorded here.
- Original emulator game data was backed up and verified unchanged by hash; its initial network state was restored and emulator closed. No phone installation was removed.
- Personal receiver status remained unpaired with no pending items. Five-minute local Codex automation configured; requires this Windows profile, computer and Codex availability.
- Download QR generated separately from the private pairing QR and decoded back to the exact versioned URL.

Not yet certified: physical-device behaviour, F-Droid scanner/clean Linux build, full native dependency license review. Twelve npm installation-closure notice entries remain for review; the draft stays disabled. The new signing key cannot update older differently signed APKs; see SIGNING.md before installation.
