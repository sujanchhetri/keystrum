<p align="center"><img src="app-icon.png" width="128" alt="KeyStrum icon"></p>

<h1 align="center">KeyStrum</h1>
<p align="center"><b>A typing tutor you play like a rhythm game — in your language.</b><br>
Keys ride down a glowing note highway, one lane per finger, and you strike each one as it crosses the line.</p>

<p align="center">
  <a href="https://sujanchhetri.itch.io/keystrum"><img src="https://img.shields.io/badge/Play%20on-itch.io-fa5c5c?style=for-the-badge&logo=itchdotio&logoColor=white" alt="Play on itch.io"></a>
  <a href="https://github.com/sujanchhetri/keystrum/releases/latest"><img src="https://img.shields.io/github/v/release/sujanchhetri/keystrum?style=for-the-badge&label=Download&color=29c5f6" alt="Download"></a>
</p>

<p align="center">
  <a href="https://sujanchhetri.itch.io/keystrum"><b>▶ Play free on itch.io</b></a> ·
  <a href="https://sujanchhetri.github.io/keystrum/">Play on GitHub Pages</a> ·
  <a href="https://github.com/sujanchhetri/keystrum/releases/latest">Download for Windows / macOS / Linux</a>
</p>

---

Inspired by classic touch-typing tutors like Typeshala, rebuilt with the feel of Guitar Hero: timing judgements, streaks, multipliers and star power — so practice feels like a set, not a chore.

## On itch.io

KeyStrum is free on **[sujanchhetri.itch.io/keystrum](https://sujanchhetri.itch.io/keystrum)**. Play right in the browser, or grab the Windows, macOS and Linux builds. It's pay-what-you-want: free to play, and a small tip helps fund new language packs. Comments and ratings on itch are the best way to tell me what to build next.

## Languages

| Language | Layouts |
|---|---|
| English | QWERTY · Dvorak · Colemak |
| नेपाली Nepali | Traditional (Typeshala layout) · Romanized |
| हिन्दी Hindi | InScript |
| Español Spanish | Spain |
| Français French | AZERTY |
| Deutsch German | QWERTZ |

**No layout install needed.** KeyStrum reads which physical key you press, so you can learn Nepali Traditional or French AZERTY on an ordinary English keyboard.

Every language is one JSON file in [`web/packs/`](web/packs/). **Want your language or layout? See [CONTRIBUTING.md](CONTRIBUTING.md).** Packs other than English were written without a native-speaker review, so word and sentence fixes are very welcome.

## Features

- **Finger lanes** — 8 colour-coded lanes, one per finger, so correct finger placement becomes muscle memory. Space arrives as a full-width bar for your thumbs.
- **Two modes**
  - **Flow** — notes keep a steady beat with a backing kick and hi-hat. Hits are graded *Perfect / Great / Good*.
  - **Learn** — the highway waits for each correct key. Great for beginners.
- **Lessons for every layout** — Home row → Top row → Bottom row → Shift layer → Number row → Common words → Sentences → your own pasted text. Built automatically from each language pack.
- **Shift, conjuncts and accents** — Shift notes carry a ⇧ badge, Devanagari conjuncts like क्ष become a run of notes, and accents typed with dead keys (é = ´ then e) are taught as two-note combos.
- **Four difficulties** — Easy (~14 WPM) to Expert (~52 WPM). On Hard and Expert, let the rock meter run dry and the crowd boos you off.
- **Rhythm-game scoring** — streaks, ×2–×4 multipliers, star power (press **Enter**) for double points.
- **Results** — WPM, accuracy, star rating, best streak, and the keys you missed most along with the finger that should press them.
- **On-screen keyboard** that highlights the next key and works with touch.
- Best scores and settings are saved locally. No account, no tracking ([privacy policy](https://sujan.najusdigital.com/keystrum/privacy.html)). Web and desktop are ad-free; the Android app offers one optional rewarded ad to keep playing after being booed off.
- Fonts and language packs are bundled, so it works offline.

## Controls

| Key | Action |
|---|---|
| The key shown on the note (hold Shift for ⇧ notes) | Strike the note |
| `Enter` | Start from menu · fire star power in game |
| `Esc` | Pause / resume |

## Platforms

| Platform | How |
|---|---|
| Any browser | **[itch.io](https://sujanchhetri.itch.io/keystrum)** (also on [GitHub Pages](https://sujanchhetri.github.io/keystrum/)) |
| Android / iPhone | Open the web version → *Add to Home Screen* (installs as an offline app) |
| Android | Coming to Google Play (closed testing). Build steps in [docs/PLAY_STORE.md](docs/PLAY_STORE.md) |
| Windows / macOS / Linux | Download from [itch.io](https://sujanchhetri.itch.io/keystrum) (works with the itch app) or the [Releases](https://github.com/sujanchhetri/keystrum/releases) page |

## Tech

The game is dependency-free HTML5 Canvas + Web Audio in [`web/`](web/): `index.html` (game), `core.js` (keyboard positions, pack compiler, text tokenizer) and `packs/` (languages).
Desktop apps are built with **[Tauri 2](https://tauri.app)** (Rust), which wraps the same page in the system's native webview — installers are about 2 MB instead of the ~100 MB an Electron app would be. Tauri 2 can also target Android and iOS from the same project.

```
web/              The game: index.html, core.js, packs/, PWA manifest, service worker, icons
tools/            check-packs.mjs: validates every language pack
src-tauri/        Tauri desktop/mobile shell (Rust)
.github/workflows release.yml → installers · pages.yml → web version · check-packs.yml → pack CI
```

### Run and build locally

Prerequisites: [Node.js](https://nodejs.org) and [Rust](https://rustup.rs), plus the [Tauri system dependencies](https://tauri.app/start/prerequisites/) for your OS.

```bash
npm install
npm run dev      # open the desktop app in development mode
npm run build    # build installers into src-tauri/target/release/bundle/
```

Or serve the web version: `npx serve web` (opening the file directly works, but only English loads without a server).

### Release a new version

Bumping the version on `main` now publishes everywhere automatically: GitHub release (desktop installers), Android `.aab` for Google Play, and itch.io via butler (web build + Windows, macOS and Linux). The itch.io step needs the `BUTLER_API_KEY` secret.

#### Manual steps (for reference)

1. Bump `version` in `src-tauri/tauri.conf.json` (and `package.json`, `src-tauri/Cargo.toml`).
2. Push to `main`. That's it — GitHub Actions notices the new version, builds every platform and publishes a release with the installers. If the version is already released, it skips.

### Mobile builds (optional)

```bash
npx tauri android init && npx tauri android build   # needs Android Studio + NDK
npx tauri ios init && npx tauri ios build           # needs macOS + Xcode
```

## License

MIT © Sujan Chhetri
