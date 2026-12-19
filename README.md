# স্বাতী কীবোর্ড (Swati Keyboard)

A Bangla keyboard built from Swati's own engine (Avro Phonetic rules, the 1.6 lakh-word Avro dictionary and Swati's word memory).

| | Web | Android | iPhone / iPad |
|---|---|---|---|
| Phonetic (Avro): `ami` → আমি | ✓ | ✓ | ✓ |
| Word suggestions (phonetic and Bangla letters) | ✓ | ✓ | ✓ |
| Fixed Bangla-letter layout | ✓ | ✓ | ✓ |
| Voice typing (spoken দাঁড়ি, কমা… become punctuation) | ✓ in Chrome | ✓ phone's recogniser | ✗ (Apple doesn't allow it) |
| Types in every app | – (types inside the page) | ✓ | ✓ |

Tap **অ⇄** (or the mode button above the keys) to switch: ফোনেটিক → বাংলা → English.

## Folders

```
shared/     the one copy of the engine and keyboard logic. Change things here.
  avro-phonetic.js, swati-suggest.js, avro-dict.json.gz   from Swati (OmicronLab Avro, MPL)
  layouts.js          every key of every layout
  keyboard-core.js    what each key does (used by all three)
  keyboard-ui.js, keyboard.css   drawing and touch (web and Android)
web/        keyboard.html: one self-contained page
android/    Android Studio project (Kotlin)
ios/        Xcode project spec (Swift) for the iPhone keyboard
build.py    copies shared/ into web, android and ios. Run it after any change in shared/.
```

## Web

Upload `web/keyboard.html` to the Swati repository next to `index.html`. It will be at
`https://ishtiaque-chowdhury.github.io/Swati_bangla/keyboard.html`. It works offline once opened, and the phone's own keyboard stays closed while you type in it.
Voice typing needs Chrome (Android, Windows, Mac) and internet. Speech goes to Google, as in Swati.

## Android

1. Install **Android Studio** (free), then choose **File › Open** and pick the `android` folder. Let it sync; the first time it downloads Gradle and the Android SDK.
2. Connect your phone with USB debugging on, then press **Run ▶**. Or use **Build › Build App Bundle(s) / APK(s) › Build APK(s)** and copy the APK to the phone.
3. Open **স্বাতী কীবোর্ড** on the phone and follow the three steps: turn it on in Settings, pick it, and allow the microphone if you want voice typing.

Android shows a standard warning when you turn on any keyboard that isn't from the phone's maker. Swati's keyboard has no internet permission, so it cannot send what you type anywhere. Voice typing uses the phone's speech recogniser (usually Google). Bangla must be available there.

To publish on Google Play: **Build › Generate Signed App Bundle**, then upload it in the Play Console (one-time $25 developer fee).

## iPhone / iPad

You need a Mac with Xcode.
1. `brew install xcodegen`, then run `xcodegen` inside the `ios` folder and open `SwatiKeyboard.xcodeproj`.
2. In **Signing & Capabilities**, choose your Apple ID team for both targets. With a free Apple ID the app runs on your own phone for 7 days at a time. The App Store needs the $99/year developer program.
3. Run it on the phone, then go to **Settings › General › Keyboard › Keyboards › Add New Keyboard › স্বাতী বাংলা**.

The iPhone keyboard doesn't ask for "Full Access", so it can't use the internet. Apple doesn't let keyboards use the microphone, so there is no voice key. Use the web keyboard or Swati for voice.

## Licences

The Avro Phonetic code and dictionary are © OmicronLab under the Mozilla Public License (see the headers in `shared/`). pako is MIT. The new keyboard code (layouts, core, UI, Android, iPhone) is yours to licence. Keep the MPL headers on the Avro files and make changes to those files available if you distribute the app.
