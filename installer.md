# Android APK

Uses CMake **3.31.6** (Ninja 1.12+) on Windows via `app.config.js` so long paths under `.cxx` work.

Builds **arm64-v8a only** (typical phones). A universal APK (all ABIs) is ~80MB+; arm64-only is much smaller.

```powershell
npx expo prebuild -p android --clean; if ($?) { Remove-Item -Recurse -Force android\app\.cxx -ErrorAction SilentlyContinue; cd android; .\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a }
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

Splash (logo + name) is set via `expo-splash-screen` — rebuild the APK after splash changes.
