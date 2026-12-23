# Bhojpe KDS — Android app

Capacitor 6 shell around the KDS React build (`../frontend`), talking to the live KDS server
`https://kds.bhojpe.com` (API calls go native via CapacitorHttp, so server CORS does not matter).
Screen stays on while the app is open.

Build the APK (needs JDK 17 + Android SDK):

    npm install
    npm run apk        # web build → www/, cap sync, gradlew assembleDebug
    # APK: android/app/build/outputs/apk/debug/app-debug.apk

If the Gradle download times out, download the zip with curl and point
`android/gradle/wrapper/gradle-wrapper.properties` distributionUrl at it (file:///…) for that run.
