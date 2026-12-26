# Promptling Quest for Android

The browser game as an Android app. The whole game is packed inside the APK, so it runs without a server. Only the Online Arena, the trading post, the standings and live events use the internet. For live events the app asks the server every three minutes while it is open.

It always runs in landscape and fills the whole screen. `bridge.js` zooms the page so that every phone gets the same layout, and `app.css` holds the layout fixes for phones.

## Install it

Copy `dist/promptling-quest-<version>.apk` to a phone (Android 8 or newer), open it and allow installing from that source. Or, with USB debugging on:

```bash
adb install -r dist/promptling-quest-1.0.11.apk
```

## Build it

You need JDK 21 and the Android SDK. Android Studio can open this folder directly. From a terminal in this folder:

```bash
./gradlew apk
```

The result is in `dist/`. If the SDK is not found, put its path in `local.properties`, for example `sdk.dir=/Users/you/Library/Android/sdk`.

The build copies `index.html`, `css/` and `js/` from the folder above, so after changing the game just build again. For a new release, raise `versionCode` and `versionName` in `app/build.gradle.kts`.

## Folders

| Path | What it is |
| --- | --- |
| `app/src/main/kotlin/` | `MainActivity`: shows the game full screen, handles Back, the keyboard and the camera cutout |
| `app/src/main/assets/native/` | Added to the game in the app only: Back button, pausing the music, a smaller typing panel, the fonts |
| `app/src/main/res/` | Icon, colors, name and theme |
| `app/build.gradle.kts` | App id, version, signing and the step that packs the game |
| `gradle/libs.versions.toml` | Library versions |
| `dist/` | Finished APKs (not in git) |

If the game starts using another font, add its file to `assets/native/fonts/` and `fonts.css`. The app does not load fonts from the internet.

## Signing

Without a key of your own, the APK is signed with this computer's debug key. That is fine for installing it yourself, but Google Play does not accept it.

For a public release, create a keystore, copy `keystore.properties.example` to `keystore.properties` and fill it in. Keep the keystore safe: updates must be signed with the same key. Changing the key means uninstalling the app first, which deletes the save, so copy a save code from the laptop's Tips page before that.
