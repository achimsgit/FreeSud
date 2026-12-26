param([Parameter(Mandatory=$true)][string]$InputApk, [string]$OutputApk, [string]$AndroidSdk, [string]$JavaHome, [string]$KeyDirectory)
$ErrorActionPreference='Stop'
$projectRoot=(Resolve-Path (Join-Path $PSScriptRoot '..')).ProviderPath
if(-not $AndroidSdk){$AndroidSdk=$env:ANDROID_HOME}
if(-not $JavaHome){$JavaHome=$env:JAVA_HOME}
if(-not $AndroidSdk -or -not $JavaHome){throw 'ANDROID_HOME und JAVA_HOME angeben.'}
if(-not $KeyDirectory){$KeyDirectory=Join-Path $projectRoot '../Android-Keys/FreeSud'}
$KeyDirectory=(Resolve-Path -LiteralPath $KeyDirectory -ErrorAction Stop).ProviderPath
$inputPath=(Resolve-Path -LiteralPath $InputApk -ErrorAction Stop).ProviderPath
if(-not $OutputApk){$version=(Get-Content (Join-Path $projectRoot 'app.json') -Raw | ConvertFrom-Json).expo.version;$OutputApk=Join-Path $projectRoot "artifacts/FreeSud-$version.apk"}
$outputPath=[IO.Path]::GetFullPath($OutputApk)
if([IO.Path]::GetExtension($outputPath) -ne '.apk'){throw 'Ausgabe muss eine APK-Datei sein.'}
$keystore=Join-Path $KeyDirectory 'release.p12'
$vault=Join-Path $KeyDirectory 'password.dpapi'
$certificate=Join-Path $KeyDirectory 'certificate.der'
foreach($file in @($keystore,$vault,$certificate)){if(-not(Test-Path -LiteralPath $file)){throw 'Vollständiges FreeSud-Schlüsselprofil fehlt.'}}
Add-Type -AssemblyName System.Security
$plain=[Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($vault),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
$previousPassword=$env:FREESUD_APK_PASSWORD
$previousJava=$env:JAVA_HOME
try {
 $env:FREESUD_APK_PASSWORD=[Text.Encoding]::UTF8.GetString($plain)
 $env:JAVA_HOME=$JavaHome
 $tools=Join-Path $AndroidSdk 'build-tools/37.0.0'
 New-Item -ItemType Directory -Path ([IO.Path]::GetDirectoryName($outputPath)) -Force | Out-Null
 & (Join-Path $tools 'apksigner.bat') sign --ks $keystore --ks-type PKCS12 --ks-key-alias freesud --ks-pass env:FREESUD_APK_PASSWORD --key-pass env:FREESUD_APK_PASSWORD --out $outputPath $inputPath
 if($LASTEXITCODE -ne 0){throw 'FreeSud-Signierung fehlgeschlagen.'}
 $details=& (Join-Path $tools 'apksigner.bat') verify --verbose --print-certs $outputPath
 if($LASTEXITCODE -ne 0){throw 'APK-Signaturprüfung fehlgeschlagen.'}
 $expected=(Get-FileHash -LiteralPath $certificate -Algorithm SHA256).Hash.ToLowerInvariant()
 if(($details -join "`n") -notmatch [regex]::Escape("certificate SHA-256 digest: $expected")){throw 'Unerwarteter APK-Signierer.'}
 & (Join-Path $tools 'zipalign.exe') -c -P 16 4 $outputPath
 if($LASTEXITCODE -ne 0){throw 'APK-Ausrichtung fehlgeschlagen.'}
 Write-Output "Signierte FreeSud-APK: $outputPath"
 Write-Output "Zertifikat SHA-256: $expected"
} finally {
 if($null -eq $previousPassword){Remove-Item Env:FREESUD_APK_PASSWORD -ErrorAction SilentlyContinue}else{$env:FREESUD_APK_PASSWORD=$previousPassword}
 $env:JAVA_HOME=$previousJava
 [Array]::Clear($plain,0,$plain.Length)
}
