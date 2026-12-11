$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $projectRoot
try {
    $env:JAVA_HOME = (Get-ChildItem '.android-tools/jdk' -Directory | Select-Object -First 1).FullName
    $env:Path = "$env:JAVA_HOME\bin;$env:Path"
    $env:ANDROID_HOME = Join-Path $projectRoot '.android-tools/sdk'
    $env:ANDROID_USER_HOME = Join-Path $projectRoot '.android-tools/android-user'
    $env:GRADLE_USER_HOME = Join-Path (Split-Path $projectRoot -Parent) '.g'
    npm.cmd run build:android:web
    if ($LASTEXITCODE -ne 0) { throw 'Web build failed' }
    npm.cmd exec cap -- sync android
    if ($LASTEXITCODE -ne 0) { throw 'Android sync failed' }
    & .\android\gradlew.bat -p android assembleDebug --no-daemon --no-watch-fs --max-workers=2 --console=plain
    if ($LASTEXITCODE -ne 0) { throw 'APK build failed' }
    $apk = Join-Path $projectRoot 'android/app/build/outputs/apk/debug/app-debug.apk'
    & .\.android-tools\sdk\build-tools\35.0.0\apksigner.bat verify --verbose $apk
    if ($LASTEXITCODE -ne 0) { throw 'APK signature verification failed' }
    New-Item -ItemType Directory -Force public/downloads | Out-Null
    Copy-Item -LiteralPath $apk -Destination public/downloads/stackd-v0.4.apk
    Copy-Item -LiteralPath $apk -Destination public/downloads/stackd-latest.apk
    Get-FileHash public/downloads/stackd-v0.4.apk -Algorithm SHA256
} finally { Pop-Location }
