# KeyStrum on Google Play

Everything needed to publish KeyStrum on Google Play: listing text, graphics, app content answers and the release steps.

## 1. Build the app bundle (.aab)

1. Add two repository secrets (Settings → Secrets and variables → Actions → New repository secret):
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEYSTORE_B64`
   The values come from the private `KeyStrum-signing-secrets.txt` file. Never commit the key.
2. Actions → **Build Android app (Google Play)** → **Run workflow**. It also runs by itself whenever the version in `src-tauri/tauri.conf.json` changes on main.
3. When it finishes, open the run and download the artifact `KeyStrum-<version>-android-aab`. Unzip it to get `KeyStrum-<version>.aab`.

Package name: `com.sujanchhetri.keystrum` (permanent once published). Version code is worked out from the version number (1.1.0 → 1001000), so bump the version for every Play upload.

## 2. Create the app in Play Console

Play Console → **Create app**:
- App name: `KeyStrum: Typing Rhythm Game`
- Default language: English (United States) – en-US
- App or game: **Game**
- Free or paid: **Free**
- Accept the declarations

## 3. Store listing (Grow users → Store presence → Main store listing)

**App name** (28/30)
```
KeyStrum: Typing Rhythm Game
```

**Short description** (71/80)
```
Learn touch typing like a rhythm game. Nepali, Hindi, English and more.
```

**Full description** (1437/4000)
```
Learn to touch type the way you learn your favourite songs: one note at a time.

KeyStrum turns typing practice into a rhythm game. Letters ride down a glowing note highway, one coloured lane for each finger. Strike each key as it crosses the line to build streaks, multipliers and star power.

★ 6 LANGUAGES, 9 KEYBOARD LAYOUTS
• English: QWERTY, Dvorak, Colemak
• नेपाली Nepali: Traditional (the Typeshala layout) and Romanized
• हिन्दी Hindi: InScript
• Español (Spanish), Français (AZERTY), Deutsch (QWERTZ)

No keyboard layout to install. KeyStrum teaches the layout itself, so you can learn Nepali or French typing on any keyboard.

★ TWO WAYS TO PLAY
• Learn mode: every note waits at the line until you press the right key. Perfect for beginners.
• Flow mode: notes keep a steady beat. Hit them on time for Perfect, Great or Good.
• 4 difficulties, from Easy (about 14 WPM) to Expert (about 52 WPM)

★ LESSONS FOR EVERY LAYOUT
Home row → Top row → Bottom row → Shift layer → Number row → Common words → Sentences → Your own text

★ KNOW WHAT TO PRACTISE
After every run you get your WPM, accuracy and a star rating, plus the keys you missed most and the finger that should press each one.

★ WORKS YOUR WAY
• Plays great with a Bluetooth or USB keyboard
• Tap the on-screen keyboard if you don't have one
• Works offline
• No ads, no accounts, no data collected

KeyStrum is free and open source: github.com/sujanchhetri/keystrum
```

**Graphics** (files in `docs/play/`)
- App icon: `icon-512.png` (512×512)
- Feature graphic: `feature-graphic-1024x500.png`
- Phone screenshots: `phone-1-rhythm.png` … `phone-6-menu.png` (1080×1920, upload in order)
- Video (optional): the YouTube trailer link

**Category**: Game → **Educational** · Tags: Educational, Music, Puzzle (pick what Play offers)
**Contact details**: your email (required), website `https://sujanchhetri.itch.io/keystrum`
**Privacy policy**: `https://sujan.najusdigital.com/keystrum/privacy.html`

## 4. App content (Policy → App content)

| Section | Answer |
|---|---|
| Privacy policy | `https://sujan.najusdigital.com/keystrum/privacy.html` |
| Ads | **No**, the app does not contain ads |
| App access | **All functionality is available without special access** |
| Content rating | Fill in the IARC questionnaire: category **Game**. Answer **No** to violence, fear, sexuality, language, drugs, gambling, user interaction/chat, sharing location and digital purchases. Expected rating: Everyone / PEGI 3 |
| Target audience | **13+** keeps review simplest. If you want to market to younger children, add the under-13 age groups; KeyStrum has no ads or data collection, but Google's Families policy then applies and review is stricter |
| Data safety | **Does your app collect or share any of the required user data types? No.** Data is stored only on the device (scores and settings) and never sent anywhere, so nothing counts as collected |
| Government apps | No |
| Financial features | None |
| Health | None |
| News app | No |

## 5. Closed test (required for new personal accounts)

New personal developer accounts must run a closed test with **at least 12 testers opted in for 14 days in a row** before applying for production. Internal testing does not count.

1. Test and release → Testing → **Closed testing** → Create track (or use "Alpha").
2. **Testers**: create an email list with at least 12 Google accounts (aim for 15–20 in case some drop out).
3. **Create new release** → upload the `.aab` → release name `1.1.0` → notes:
   ```
   First test release of KeyStrum. Please play a few rounds in Learn and Flow mode and send feedback.
   ```
4. **Countries**: select all (or the ones your testers are in).
5. Review → **Start rollout to Closed testing**. Google reviews it (usually hours to a few days).
6. Share the **opt-in link** with testers. They must open it, tap **Become a tester**, install from Play, and stay opted in for all 14 days.
7. Ask testers to actually play and send feedback through Play. Avoid uploading new builds during the 14 days unless something is broken.

## 6. Apply for production

After 14 days with 12+ testers: Dashboard → **Apply for production**. Answer the questions specifically:
- How you recruited testers and what feedback they gave
- What you changed because of it (even small fixes)
- Why the app is ready (e.g. "tested on phones with on-screen and Bluetooth keyboards across 9 layouts")

Then create a **Production** release with the same or a newer `.aab`.

## Updating later

1. Bump `version` in `src-tauri/tauri.conf.json`, `package.json` and `src-tauri/Cargo.toml`.
2. Push to main → the Android workflow builds a new signed `.aab` (and the desktop installers are released too).
3. Upload the new `.aab` to the track in Play Console.
