<div align="center">

<img src="logo.jpg" alt="Va4play" width="140" style="border-radius:24px">

# 🎵 Va4play

**A fast, beautiful music player for Windows.**
Search & stream · Local music · Telegram import · Synced lyrics · 10-band EQ — with a theme that repaints itself for every song.

![Version](https://img.shields.io/badge/version-2.6.0-ff8e5e?style=for-the-badge&labelColor=1c1712)
![Platform](https://img.shields.io/badge/Windows-10%20%2F%2011-0078d4?style=for-the-badge&labelColor=1c1712&logo=windows)
![Electron](https://img.shields.io/badge/Electron-31-47848f?style=for-the-badge&labelColor=1c1712&logo=electron)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge&labelColor=1c1712)

[⬇️ Download latest](../../releases/latest) · [📦 All releases](../../releases) · [🐛 Report a bug](../../issues)

</div>

---

## ✨ What's inside

| | Feature | |
|---|---|---|
| 🔍 | **Search & stream** | Search your favorite music sites and play instantly — results filtered to the best quality (320 kbps) |
| 🎨 | **Dynamic theme** | The entire app recolors itself from the album art of the playing track |
| 🎤 | **Synced lyrics** | Time-synced lyrics in the full-screen player (via LRCLIB) — remix-proof search, click any line to jump, cached offline |
| 🎚️ | **10-band EQ + Auto Volume** | Full equalizer with presets, plus automatic loudness leveling between tracks |
| 📁 | **Local music** | Add songs or entire folders from your PC — they live right next to your online tracks |
| ✈️ | **Telegram import** | Log in with your phone number (2FA supported) and import audio from Saved Messages into the library |
| 📚 | **Library** | Playlists, Daily Mixes refreshed every day, favorites, play queue, and a dedicated Telegram tab |
| 🏠 | **Home** | Fresh suggested mixes daily + recently played |
| 🖥️ | **Glassmorphism UI** | Frosted panels, glass mini-player, immersive full-screen now-playing view with a wavy seekbar |
| 🌐 | **Persian-friendly** | Bundled Vazirmatn font so Persian titles render beautifully |

## 🎹 Keyboard & system shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause |
| `→` / `←` | Next / Previous track |
| `N` / `P` | Next / Previous track |
| `Ctrl+F` | Focus search |
| Media keys | Play-pause / Next / Previous — even when minimized to tray |

Closing the window minimizes Va4play to the **system tray** (right-click the tray icon to quit or control playback).

## 📸 Screenshots

| Home | Now Playing |
| --- | --- |
| ![Home](docs/home.png) | ![Now Playing](docs/playing.png) |

| Library | Telegram login |
| --- | --- |
| ![Library](docs/library.png) | ![Telegram](docs/telegram.png) |

## 📦 Install

Grab the latest build from [**Releases**](../../releases/latest):

- `Va4play-Setup-x.y.z.exe` — one-click installer, no dependencies needed
- `Va4play-Portable-x.y.z.zip` — unzip anywhere and run `Va4play.exe`, nothing gets installed

## 🛠️ Build from source

```bash
npm install
npm run dist        # builds dist/Va4play-Setup-<version>.exe
npm start           # run in dev mode
```

Requires [Node.js](https://nodejs.org) 18+ on Windows.

## 🗂️ Project layout

```
├── main.js          # Electron main process (streaming, tags, Telegram IPC, tray, media keys)
├── preload.js       # context bridge (api.*)
├── index.html       # entire UI: markup, styles, app logic
├── assets/fonts/    # Nunito + Vazirmatn (Persian)
├── build/icon.png   # app icon
└── docs/            # screenshots
```

<details>
<summary><b>❓ FAQ</b></summary>

**Lyrics didn't load for my song?**
Lyrics come from [LRCLIB](https://lrclib.net) and need a synced (`.lrc`) version to exist. Va4play automatically strips tags like *(Remix)*, *(Slowed Reverb)*, *(feat. …)* from the title and retries before giving up.

**Is Telegram login safe?**
It uses your own account via MTProto — credentials stay on your machine. Intended for personal use only.

**Where are playlists stored?**
Everything (playlists, favorites, EQ, lyrics cache) lives in the app's local storage on your PC — no account, no cloud.

</details>

## ⚠️ Disclaimer

Streaming depends on third-party websites — availability is not guaranteed. The Telegram feature is for personal use with your own account.

---

<div align="center">

## فارسی

**Va4play** یک پخش‌کننده موسیقی سریع و مدرن برای ویندوز است که تجربه گوش دادن به موسیقی را — چه آنلاین و چه آهنگ‌های شخصی — در یک برنامه یکپارچه و زیبا گرد هم می‌آورد. تمامی امکانات آن به شرح زیر است:

- 🔍 **جستجو و پخش آنلاین** — موسیقی مورد علاقه خود را از سایت‌های موسیقی جستجو و بدون وقفه پخش کنید؛ نتایج به‌صورت خودکار به بالاترین کیفیت (۳۲۰ کیلوبیت) محدود می‌شوند.
- 📁 **پخش موسیقی محلی** — آهنگ‌های روی کامپیوتر خود را به‌صورت تکی یا کل یک پوشه اضافه کنید؛ آهنگ‌های محلی در کنار آهنگ‌های آنلاین، در یک کتابخانه مشترک قرار می‌گیرند.
- ✈️ **وارد کردن از تلگرام** — با شماره تلفن خود وارد شوید (پشتیبانی کامل از کد تأیید و رمز دو مرحله‌ای) و فایل‌های صوتی پیام‌های ذخیره‌شده (Saved Messages) را مستقیماً به کتابخانه برنامه منتقل کنید.
- 🎤 **متن ترانه همزمان** — متن آهنگ در صفحه تمام‌صفحه با پیشروی آهنگ هم‌گام نمایش داده می‌شود؛ با کلیک روی هر خط، پخش به همان لحظه پرش می‌کند. جستجوی متن ترانه حتی برای نسخه‌های ریمیکس و اسلوود نیز به‌صورت هوشمند انجام می‌شود و نتایج به‌صورت آفلاین ذخیره می‌شوند.
- 🎚️ **اکولایزر ۱۰ باندی + بلندی صدای خودکار** — صدا را سلیقه خودتان تنظیم کنید (پریست‌های آماده یا حالت سفارشی)؛ تنظیم خودکار بلندی صدا اختلاف بلندی بین آهنگ‌ها را از بین می‌برد تا نیازی به دست بردن روی ولوم نباشد.
- 🎨 **تم پویا** — رنگ‌بندی کل برنامه بر اساس کاور آهنگ در حال پخش، به‌صورت خودکار تغییر می‌کند و هر آهنگ حال‌وهوای بصری خودش را می‌سازد.
- 📚 **کتابخانه کامل** — پلی‌لیست‌های شخصی، میکس‌های پیشنهادی که هر روز بازسازی می‌شوند، علاقه‌مندی‌ها، صف پخش و بخش اختصاصی فایل‌های تلگرام.
- 🖥️ **System Tray و میان‌برها** — با بستن پنجره، برنامه در System Tray باقی می‌ماند و از طریق مدیاکلیدهای کیبورد (Play/Pause، بعدی، قبلی) حتی در حالت مینیمایز قابل کنترل است؛ میان‌برهای صفحه‌کلید (Space، فلش‌ها، N/P) هم برای کار سریع فراهم‌اند.
- 🌐 **مناسب برای کاربران فارسی‌زبان** — فونت وزیرمتن به‌صورت پیش‌فرض همراه برنامه است تا عنوان‌های فارسی به‌زیباترین شکل نمایش داده شوند.

### نصب

از بخش [Releases](../../releases/latest) فایل `Va4play-Setup-x.y.z.exe` را دانلود و نصب کنید — نصب با یک کلیک انجام می‌شود و به هیچ پیش‌نیاز اضافه‌ای نیاز ندارد. اگر نسخه نصبی نمی‌خواهید، فایل پرتابل `Va4play-Portable-x.y.z.zip` را باز کنید و `Va4play.exe` را اجرا کنید؛ هیچ چیزی روی سیستم نصب نمی‌شود.

### ساخت از سورس

برای بیلد از سورس به [Node.js](https://nodejs.org) نسخه ۱۸ یا بالاتر روی ویندوز نیاز دارید:

```bash
npm install
npm run dist
```

### سلب مسئولیت

پخش آنلاین به سایت‌های شخص ثالث وابسته است و تضمینی برای در دسترس بودن دائمی آن وجود ندارد. قابلیت تلگرام صرفاً برای استفاده شخصی با حساب کاربری خودتان است.

</div>
