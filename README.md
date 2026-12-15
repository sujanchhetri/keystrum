<p align="center"><img src="app-icon.png" width="128" alt="KeyStrum icon"></p>

<h1 align="center">KeyStrum</h1>
<p align="center"><b>A typing tutor you play like a rhythm game.</b><br>
Letters ride down a glowing note highway — one lane per finger — and you strike each key as it crosses the line.</p>

<p align="center">
  <a href="https://sujanchhetri.github.io/keystrum/">▶ Play in your browser</a> ·
  <a href="https://github.com/sujanchhetri/keystrum/releases/latest">⬇ Download for Windows / macOS / Linux</a>
</p>

---

Inspired by classic touch-typing tutors like Typeshala, rebuilt with the feel of Guitar Hero: timing judgements, streaks, multipliers and star power — so practice feels like a set, not a chore.

## Features

- **Finger lanes** — 8 colour-coded lanes, one per finger, so correct finger placement becomes muscle memory. Space arrives as a full-width bar for your thumbs.
- **Two modes**
  - **Flow** — notes keep a steady beat with a backing kick and hi-hat. Hits are graded *Perfect / Great / Good*.
  - **Learn** — the highway waits for each correct key. Great for beginners.
- **Lessons** — Home row → G & H → Top row → Bottom row → All letters → Sentences → Numbers → your own pasted text.
- **Four difficulties** — Easy (~14 WPM) to Expert (~52 WPM). On Hard and Expert, let the rock meter run dry and the crowd boos you off.
- **Rhythm-game scoring** — streaks, ×2–×4 multipliers, star power (press **Enter**) for double points.
- **Results** — WPM, accuracy, star rating, best streak, and the keys you missed most along with the finger that should press them.
- **On-screen keyboard** that highlights the next key and works with touch.
- Best scores and settings are saved locally. No account, no tracking.

## Controls

| Key | Action |
|---|---|
| Any letter / number / punctuation | Strike the note |
| `Enter` | Start from menu · fire star power in game |
| `Esc` | Pause / resume |

## Platforms

| Platform | How |
|---|---|
| Any browser | [GitHub Pages](https://sujanchhetri.github.io/keystrum/) |
| Android / iPhone | Open the web version → *Add to Home Screen* (installs as an offline app) |
| Windows / macOS / Linux | Native installers on the [Releases](https://github.com/sujanchhetri/keystrum/releases) page |

## Tech

The game is a single dependency-free HTML5 Canvas + Web Audio page in [`web/`](web/).
Desktop apps are built with **[Tauri 2](https://tauri.app)** (Rust), which wraps the same page in the system's native webview — installers are about 2 MB instead of the ~100 MB an Electron app would be. Tauri 2 can also target Android and iOS from the same project.

```
web/              The game (index.html), PWA manifest, service worker, icons
src-tauri/        Tauri desktop/mobile shell (Rust)
.github/workflows release.yml → installers on tag · pages.yml → web version
```

### Run and build locally

Prerequisites: [Node.js](https://nodejs.org) and [Rust](https://rustup.rs), plus the [Tauri system dependencies](https://tauri.app/start/prerequisites/) for your OS.

```bash
npm install
npm run dev      # open the desktop app in development mode
npm run build    # build installers into src-tauri/target/release/bundle/
```

Or just open `web/index.html` in a browser.

### Release a new version

1. Bump `version` in `src-tauri/tauri.conf.json` (and `package.json`).
2. `git tag v1.0.1 && git push --tags`
3. GitHub Actions builds every platform and attaches the installers to a new release.

### Mobile builds (optional)

```bash
npx tauri android init && npx tauri android build   # needs Android Studio + NDK
npx tauri ios init && npx tauri ios build           # needs macOS + Xcode
```

## License

MIT © Sujan Chhetri
