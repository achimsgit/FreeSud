#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export EXPO_NO_TELEMETRY=1 CI=1 FREESUD_FDROID=1 CMAKE_VERSION=3.31.6
node scripts/check-toolchain.mjs
command -v java >/dev/null
command -v javac >/dev/null
command -v jlink >/dev/null
if [[ "${1:-}" != "--installed" ]]; then
  npm ci --no-audit --no-fund
fi
npm run check
npx --no-install expo prebuild --platform android --no-install
(
 cd android
 ./gradlew :app:assembleRelease --no-daemon --max-workers=4 \
   -PreactNativeArchitectures=arm64-v8a,x86_64 -Pexpo.core.buildFromSource=true -Pandroid.cmakeVersion=3.31.6
)
test -f android/app/build/outputs/apk/release/app-release-unsigned.apk
printf '%s\n' 'Unsigned F-Droid candidate: android/app/build/outputs/apk/release/app-release-unsigned.apk'
