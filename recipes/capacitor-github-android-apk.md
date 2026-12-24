---
slug: capacitor-github-android-apk
title: Capacitor GitHub Actions debug APK build
tags: [capacitor, android, github-actions, apk, ci, game]
difficulty: easy
trust: community
stack: [capacitor, android, github-actions]
min_deps: ["Node.js 22", "JDK 21"]
tested: ["GitHub Actions ubuntu-latest"]
contributor: "Agent Cookbook contributors"
source_repo: ""
---

# Capacitor GitHub Actions debug APK build

## Agent brief

- Use when a Capacitor Android game or app needs a remote debug APK from GitHub Actions.
- Copy a working repo workflow first; do not invent a new Android SDK setup action.
- Install SDK packages with the runner `sdkmanager`; skip `android-actions/setup-android@v3`.
- Default packages: `platforms;android-36`, matching `build-tools`, and `platform-tools`.
- Game vs app does not change APK packaging: `npm ci`, Capacitor sync, `assembleDebug`, upload artifact.
- Copy app-only secrets only when that project already uses them: backend vars, FCM, release keystore.
- Keep `android/gradlew` LF-only so the Linux runner can execute the wrapper.

## Copy-paste implementation

```yaml
name: Build Android

on:
  workflow_dispatch:
  push:
    branches: [main]
  pull_request:

jobs:
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 45
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21

      - uses: actions/cache@v4
        with:
          path: ~/.gradle/caches
          key: gradle-${{ runner.os }}-${{ hashFiles('android/**/*.gradle', 'android/gradle/wrapper/gradle-wrapper.properties') }}
          restore-keys: gradle-${{ runner.os }}-

      - name: Install Android SDK
        run: |
          SDKMANAGER="$(find "$ANDROID_HOME/cmdline-tools" -name sdkmanager -type f | head -n 1)"
          yes | "$SDKMANAGER" --sdk_root="$ANDROID_HOME" --licenses >/dev/null 2>&1 || true
          "$SDKMANAGER" --sdk_root="$ANDROID_HOME" "platforms;android-36" "build-tools;36.0.0" "platform-tools"

      - run: npm ci
      - run: npm run build && npx cap sync android

      - name: Build debug APK
        working-directory: android
        run: chmod +x ./gradlew && ./gradlew assembleDebug --stacktrace

      - uses: actions/upload-artifact@v4
        with:
          name: android-apk-${{ github.run_number }}
          path: android/app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
```

## Integration steps

1. Confirm the project already builds a debug APK locally or in another working Capacitor repo.
2. Add `.github/workflows/build-android.yml` from the snippet; match `compileSdk` and build-tools to `android/variables.gradle`.
3. Add `"cap:sync": "npm run build && npx cap sync"` if the workflow calls that script.
4. Convert `android/gradlew` to LF and keep it executable in CI with `chmod +x`.
5. Push a branch or open a PR; download the numbered `android-apk` artifact from the successful run.
6. For a game greybox, stop at the debug APK. Add signing or store upload only when those secrets already exist.

## Pitfalls

- **`setup-android@v3` default packages:** Current cmdline-tools reject legacy `tools` with `Failed to find package 'tools'`. The job dies in about 20 seconds.
- **Inventing CI:** A sibling Capacitor repo may already document this exact SDK failure and the `sdkmanager` fix.
- **Game vs app mix-up:** Three.js or other game code still ships as web assets inside Capacitor. Do not add a second native Android game toolchain for this APK path.
- **App secrets on a game:** Backend variables, `google-services.json`, and release keystores are app features. A debug game APK does not need them.
- **CRLF `gradlew`:** Windows checkouts can break the Linux shebang. Store the wrapper with LF endings.
- **SDK mismatch:** If `variables.gradle` is not API 36, install that project's platform and build-tools instead.

## Verification

1. The workflow reaches `assembleDebug` and uploads `android/app/build/outputs/apk/debug/app-debug.apk`.
2. `gh run view` for that workflow run shows success, and the artifact downloads as an APK.
3. A deliberate `setup-android@v3` default-packages run fails on `tools` and is not used as the fix.
4. Install the debug APK on a device or emulator and confirm the Capacitor WebView launches.
