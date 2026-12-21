# Android APK

```powershell
npx expo prebuild -p android; if ($?) { cd android; .\gradlew.bat assembleRelease -DCMAKE_OBJECT_PATH_MAX=128 }
```

Output: `android/app/build/outputs/apk/release/app-release.apk`
