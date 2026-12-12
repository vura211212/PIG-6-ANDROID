# PIG 6 — Android GitHub project (fresh package)

This project packages the PIG 6 mobile browser game as an Android app using Capacitor 6. The game and Three.js are copied into the app's local web assets, so the 3D engine does not need to be downloaded from a CDN when the app launches.

## Build an APK on GitHub

1. Create a new empty GitHub repository. Do not add a README or license from GitHub's setup screen.
2. Put the contents of this folder into the repository root. Keep the `.github/workflows/build-android.yml` path exactly as shown. Do not rename `.github`.
3. Commit and push the files to `main` (or `master`).
4. Open the repository's **Actions** tab and choose **Build PIG 6 Android APK**.
5. Press **Run workflow** if the build has not started automatically.
6. When the run is green, open it and download **PIG-6-Android-debug-APK** from **Artifacts**. Unzip that artifact to get `app-debug.apk`.

## Important: uploading the `.github` folder

Some browser upload flows do not include dot-directories. The safest options are:

- Use GitHub Desktop: clone your repository, copy all project contents into the cloned folder (including `.github`), then commit and push.
- Or create the workflow directly on GitHub: choose **Add file → Create new file**, enter the exact filename `.github/workflows/build-android.yml`, paste the workflow contents from that file, and commit it.

The folder must not be named `github`, `github-workflows`, or `.github.txt`.

## Local build

Requirements: Node.js 20+, JDK 17, and Android Studio / Android SDK.

```bash
npm install
npm run android:prepare
cd android
./gradlew assembleDebug
```

The APK will be created at:

`android/app/build/outputs/apk/debug/app-debug.apk`

## Project layout

```text
.
├── .github/
│   └── workflows/
│       └── build-android.yml
├── game/
│   └── index.html
├── scripts/
│   ├── build-web.mjs
│   ├── check-project.mjs
│   └── prepare-android.mjs
├── capacitor.config.json
├── package.json
└── README.md
```

## App details

- App name: `PIG 6`
- Android application ID: `com.gloryk.pig6`
- Orientation: landscape
- Build type: debug APK for testing

A debug APK is for sideload testing. Publishing on Google Play requires a release build signed with your own protected keystore. Do not commit signing keys or passwords to the repository.
