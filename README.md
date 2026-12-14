# Va4play

<div align="center">
  <img src="logo.jpg" alt="Va4play" width="160">
</div>

<div align="center">

![Version](https://img.shields.io/badge/version-2.5.1-ff8e5e?style=flat-square)
![Platform](https://img.shields.io/badge/platform-Windows-0078d4?style=flat-square)
![Electron](https://img.shields.io/badge/Electron-31-47848f?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

**A fast, beautiful music player for Windows — search & stream, local music, Telegram import, and a UI that changes color with every song.**

</div>

---

## ✨ Features

- 🔍 **Search & stream** — search your favorite music sites and play instantly (auto-detects site search)
- 🎨 **Dynamic color theme** — the whole app recolors itself from the album art of the playing track
- 🖥️ **Glassmorphism dark UI** — frosted sidebars, glass mini-player, immersive full-screen now-playing view with a wavy seekbar
- 📁 **Local music** — add songs or entire folders from your PC; they play right alongside online tracks
- ✈️ **Telegram import** — log in with your phone number (2FA supported) and import audio from your Saved Messages straight into the library
- 📚 **Library** — playlists, daily mixes, favorites, queue, and a dedicated Telegram tab
- 🏠 **Home** — daily suggested mix + recently played
- 🌐 **Persian-friendly** — bundled Vazirmatn font so Persian titles render beautifully

## 📸 Screenshots

| Home | Now Playing |
| --- | --- |
| ![Home](docs/home.png) | ![Now Playing](docs/playing.png) |

| Library | Telegram login |
| --- | --- |
| ![Library](docs/library.png) | ![Telegram](docs/telegram.png) |

## 📦 Install

Grab the latest installer from [**Releases**](../../releases): `Va4play-Setup-x.y.z.exe` — one-click install, no dependencies needed.

## 🛠️ Build from source

```bash
npm install
npm run dist        # builds dist/Va4play-Setup-<version>.exe
npm start           # run in dev mode
```

Requires [Node.js](https://nodejs.org) 18+ on Windows.

## 🗂️ Project layout

```
├── main.js          # Electron main process (streaming, tags, Telegram IPC)
├── preload.js       # context bridge (api.*)
├── index.html       # entire UI: markup, styles, app logic
├── assets/fonts/    # Nunito + Vazirmatn (Persian)
├── build/icon.png   # app icon
└── docs/            # screenshots
```

## ⚠️ Disclaimer

The Telegram feature is for personal use with your own account. Streaming depends on third-party websites — availability is not guaranteed.

---

## فارسی

**Va4play** یه پلیر موزیک سریع و خوشگل برای ویندوزه:

- جستجو و پخش آنلاین از سایت‌های موزیک مورد علاقه‌ت
- آهنگ‌های لوکال کامپیوتر کنار آهنگ‌های آنلاین
- ورود با تلگرام (کد + رمز دو مرحله‌ای) و ایمپورت آهنگ‌های Saved Messages
- تم داینامیک: کل رنگ اپ با هر آهنگ عوض می‌شه
- پلی‌لیست، میکس روزانه، علاقه‌مندی‌ها و صف پخش

**نصب:** از بخش [Releases](../../releases) فایل `Va4play-Setup-x.y.z.exe` رو بگیر و نصب کن.

**بیلد از سورس:** Node.js 18+ لازمه:

```bash
npm install
npm run dist
```
