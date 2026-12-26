param([string]$AndroidSdk, [string]$JavaHome, [string]$GradleCache, [string]$TestKeystore)
$ErrorActionPreference='Stop'
$projectRoot=(Resolve-Path (Join-Path $PSScriptRoot '..')).ProviderPath
Set-Location -LiteralPath $projectRoot
if($AndroidSdk){$env:ANDROID_HOME=$AndroidSdk}
if($JavaHome){$env:JAVA_HOME=$JavaHome}
if(-not $env:ANDROID_HOME){throw 'ANDROID_HOME fehlt.'}
if(-not $env:JAVA_HOME){throw 'JAVA_HOME fehlt.'}
if(-not(Test-Path (Join-Path $env:JAVA_HOME 'bin/jlink.exe'))){throw 'Vollständiges JDK mit jlink erforderlich.'}
if($TestKeystore){if(-not(Test-Path -LiteralPath $TestKeystore)){throw 'Expliziter Testschlüssel fehlt.'}}elseif(-not(Test-Path (Join-Path $projectRoot '../Android-Keys/FreeSud/password.dpapi'))){throw 'Dauerhaftes FreeSud-Schlüsselprofil fehlt; siehe docs/SIGNING.md.'}
$env:GRADLE_USER_HOME=if($GradleCache){$GradleCache}else{Join-Path $projectRoot '../.cache/gradle'}
$env:EXPO_NO_TELEMETRY='1'
$env:CI='1'
$env:CMAKE_VERSION='3.31.6'
# Windows short paths hide the ++ in clang++.exe; select the C++ driver explicitly.

npx expo prebuild --platform android --no-install
if($LASTEXITCODE -ne 0){throw 'Expo prebuild fehlgeschlagen.'}
Push-Location android
try {
 .\gradlew.bat assembleRelease --init-script ../scripts/windows-cmake.gradle --no-daemon --max-workers=4 '-PreactNativeArchitectures=arm64-v8a,x86_64' '-Pandroid.cmakeVersion=3.31.6'
 if($LASTEXITCODE -ne 0){throw 'Android-Build fehlgeschlagen.'}
} finally {Pop-Location}
New-Item -ItemType Directory -Force artifacts | Out-Null
$buildTools=Join-Path $env:ANDROID_HOME 'build-tools/37.0.0'
# Default: the dedicated permanent FreeSud key; the explicit legacy test override is local only.
if($TestKeystore){
 & (Join-Path $buildTools 'apksigner.bat') sign --ks $TestKeystore --ks-key-alias androiddebugkey --ks-pass pass:android --key-pass pass:android --out artifacts/FreeSud-android.apk android/app/build/outputs/apk/release/app-release.apk
 if($LASTEXITCODE -ne 0){throw 'Test-Signierung fehlgeschlagen.'}
}else{
 & (Join-Path $PSScriptRoot 'sign-android.ps1') -InputApk (Join-Path $projectRoot 'android/app/build/outputs/apk/release/app-release.apk') -OutputApk (Join-Path $projectRoot 'artifacts/FreeSud-android.apk') -AndroidSdk $env:ANDROID_HOME -JavaHome $env:JAVA_HOME
}
$appVersion=(Get-Content app.json -Raw | ConvertFrom-Json).expo.version
Copy-Item -LiteralPath artifacts/FreeSud-android.apk -Destination "artifacts/FreeSud-$appVersion.apk" -Force
Write-Output "APK: artifacts/FreeSud-$appVersion.apk (lokale FreeSud-Signatur, kein F-Droid-Release)."




