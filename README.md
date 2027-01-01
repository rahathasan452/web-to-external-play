# Web to External Play

<p align="center">
  <img src="./assets/logo.png" alt="Web to External Play logo" width="128" height="128" />
</p>

**1-click browser-to-`mpv` / `PotPlayer` launcher** with automatic **stream sniffing**, real **`Referer` / `Origin` headers**, **instant playback via Named Pipe IPC**, **multi-source English & Bangla subtitles**, and **`yt-dlp` support** for YouTube and 1,000+ sites—for **Windows** and **Android**.

[![Release](https://img.shields.io/github/v/release/likhonmain/web-to-external-play?style=flat-square)](https://github.com/likhonmain/web-to-external-play/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Android-lightgrey?style=flat-square)](#)

---

## Downloads (Latest Release)

Grab pre-packaged ZIPs from the [**Releases page**](https://github.com/likhonmain/web-to-external-play/releases/latest):

| Asset | Purpose |
| --- | --- |
| `web-to-external-play-windows-v1.4.0.zip` | **Recommended All-in-One Windows Pack** — Chrome/Edge/Brave extension + 1-click `handler\Install_Handler.bat` + standalone GUI + portable `mpv` pack |
| `web-to-external-play-windows-extension-v1.4.0.zip` | Standalone Chrome / Edge / Brave / Opera MV3 extension (**works with PotPlayer out of the box — zero setup required**) |
| `web-to-external-play-windows-handler-v1.4.0.zip` | Windows `mpvplay://` protocol handler (`Install_Handler.bat`) + standalone GUI (`PlayInPlayer.bat`) |
| `web-to-external-play-mpv-config-v1.4.0.zip` | Portable `mpv` cinema pack (ModernZ, thumbfast, SponsorBlock, quality switcher, Kalpurush Bangla font setup) |
| `web-to-external-play-android-v1.3.2.zip` | Unpacked Android MV3 extension archive (for Android Chromium browsers with extension support) |

---

## Features

### Desktop (Windows)
- **Clean Apple HIG UI (Light & Dark Mode):** Follows your OS appearance automatically with a streamlined Home view (Player, Language/Auto-Sub toggle, and a single `Choose Subtitle` disclosure row) plus focused `Subtitles`, `Recent`, and `Settings` screens.
- **Full Website & External Subtitle Engine:**
  - **Site Subtitles (`Site` tab):** Automatically captures complete website subtitle catalogs from page `fetch`/`XHR` JSON responses, HLS `#EXT-X-MEDIA:TYPE=SUBTITLES`, DOM `<track>` elements, and direct `.srt`/`.vtt`/`.ass`/`.ssa` streams—decoding Base64 proxy URLs into clean release names, normalizing 50 languages, and filtering out thumbnail `.vtt` tracks.
  - **External Subtitles (`External` tab):** Typo-tolerant title search across **IMDb**, **Cinemeta**, and **TVMaze** with Season & Episode ▲▼ steppers (auto-parsed from tab titles like `Dark - S1:E1` and URLs like `/watch/<id>/<season>/<episode>`). Searches **OpenSubtitles REST**, **OpenSubtitles v3** (real release filenames + deduplication), **YIFY/YTS**, **Gestdown/Addic7ed** (exact show matching), plus optional **SubDL** and **Wyzie** API keys—with automatic episode-mismatch filtering.
- **Clean track names in `mpv` & `PotPlayer`:** Never displays raw Base64 URLs or cryptic temp IDs (`sub_chosen_*`). Saves files with clean human-readable names and real content-detected extensions (`.srt`/`.vtt`/`.ass`), and attaches explicit `<title>` and `<lang>` via `mpv` JSON IPC `sub-add`.
- **Live subtitle swap without restarting playback:** Clicking any subtitle from **either** the `Site` or `External` tab live-injects directly into your running **`mpv`** or **`PotPlayer`** window—zero restart, zero seek loss.
- **Instant stream detection & smart quality ranking:** Captures `.m3u8`, `.mpd`, `.mp4`, `.mkv`, `.webm`, and subtitle tracks by both URL and HTTP `Content-Type` (ignoring `.ts`/`.m4s` segment spam and `googlevideo` chunks). Automatically probes up to 8 `.m3u8` playlists to rank confirmed **Video + Audio** `MASTER` streams and highest resolutions at the top with color-coded quality tiers (**Green** Best/Video+Audio → **Blue** HD → **Amber** SD → **Red** Low/`Encrypted`).
- **Anti-403 playback:** Preserves the exact `Referer`, `Origin`, and Chrome `User-Agent` headers on every request.
- **Reuse & Queue next episode:** Play inside your running `mpv` window or click **`+ Queue`** / **`+`** to append the next episode.
- **1,000+ platforms via `yt-dlp`:** Built-in **`Play Page URL`** button auto-promotes on YouTube, Twitch, Vimeo, Reddit, X, Facebook, TikTok, Instagram, etc.
- **Zero-setup `PotPlayer` support + instant Handler launch:** Works on the very first click with **only** the Chrome extension via PotPlayer's built-in `potplayer:` protocol (passing `User-Agent`, `Referer`, `Origin`, and direct `.srt`/`.vtt` subtitles—zero scripts or handler required). When using the optional Windows Handler (`Settings → PotPlayer Launch → Handler`), PotPlayer auto-detects from the Windows Registry, launches **immediately**, and live-injects downloaded `.zip`/`.gz` subtitles in the background via `/current`.
- **Global hotkey & right-click:** Press **`Alt+P`** on any tab or right-click any video link → **`Web to External Play`**.
- **Auto-pause & Watch History:** Automatically pauses browser `<video>`/`<audio>` on launch and keeps your last 10 videos under **`Recent`**.

### Android
- **1-tap `.crx` install** (`web-to-external-play-android-v1.3.2.crx`) for **Android Chromium browsers with extension support** (Lemur, Mises, Kiwi, Edge Canary, Ultimatum) — opens as a full-screen extension tab so Android's native `intent://` handler fires immediately without `ERR_UNKNOWN_URL_SCHEME`.
- **True 1-tap auto-popup with Video + Subtitles + Anti-403 Headers** via the tiny open-source **Companion Bridge APK** (`android/bridge-app/`): automatically downloads/extracts site or external subtitles (`.srt`/`.vtt`/`.ass`, `.zip`/`.gz`, `Referer`-protected) and fires native `Intent.ACTION_VIEW` with `subs`, `subs.enable`, `subs.name`, and exact `headers` (`User-Agent`, `Referer`, `Origin`) directly into **`mpvKt`**, **`mpvEx`**, **`mpv-android`**, **`MX Player`**, or **`Any`**.
- **Zero-APK Direct Intent fallback** selectable in **Settings → Launch Method** (synchronous native `intent://` link for video URL + title).
- Full two-section **`Site` | `External`** subtitle browser with language filtering, 1-tap subtitle lock + launch, and per-row clean-filename subtitle downloads.
- See [`android/README.md`](./android/README.md) for the 3-step Android setup guide.

### Portable `mpv` Cinema Pack (`mpv-portable-backup/`)
Includes ready-to-use `mpv` user configs (never modifies `mpv.exe`):
- **ModernZ** modern OSC + **`thumbfast`** live seekbar thumbnails.
- **SponsorBlock** (`sponsorblock_minimal.lua`) auto-skip on YouTube.
- **Interactive quality switcher** (`quality_switcher.lua` — **`Alt+q`** / **`F2`**).
- **`Kalpurush`** Bangla subtitle shaping + `deband=yes` + `profile=high-quality` + auto-resume (`save-position-on-quit=yes`).
- 1-click **`restore_mpv_config.ps1`** and **`sync_backup.ps1`** scripts.

---

## Windows Setup

### Option A: PotPlayer Only (Zero Setup — Works on First Click)
1. Download `web-to-external-play-windows-v1.4.0.zip` (or `web-to-external-play-windows-extension-v1.4.0.zip`) and extract it into a permanent folder.
2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`), enable **Developer mode**, click **Load unpacked**, and select the `extension` folder (where `manifest.json` is).
3. Pin **Web to External Play**, select **PotPlayer**, and click **Play** → allow the **"Open PotPlayer"** prompt. Done!

### Option B: Full Setup (`mpv` + Auto `.zip`/`.gz` Subtitles + `yt-dlp`)
1. *(Optional)* Install `mpv` and/or `yt-dlp`:
   ```powershell
   winget install --id shinchiro.mpv -e
   winget install --id yt-dlp.yt-dlp -e
   ```
2. Extract `web-to-external-play-windows-v1.4.0.zip` into a permanent folder and **double-click `handler\Install_Handler.bat`** *(no admin required)* — or run:
   ```powershell
   powershell -ExecutionPolicy Bypass -File ".\handler\register_protocol.ps1"
   ```
3. Load the `extension` folder in `chrome://extensions` (**Developer mode** → **Load unpacked**).
4. *(Optional for PotPlayer users who installed the handler)* Open **Settings → PotPlayer Launch** and switch to **Handler (Full)** for automatic `.zip`/`.gz` subtitle downloads, `yt-dlp`, and clean window titles.

*(Optional)* Restore the cinema `mpv` pack by running `.\mpv-portable-backup\restore_mpv_config.ps1`. Install the **Kalpurush** font on Windows for crisp Bangla conjunct rendering.

---

## Hotkeys Cheat Sheet

| Context | Key | Action |
| --- | --- | --- |
| **Browser** | `Alt+P` | Pause tab video & launch immediately in `mpv` |
| **Popup** | `Esc` | Close open sub-panel (`Pick` / `Settings` / `Recent`) |
| **mpv** | `Up` / `Down` | Volume `+5%` / `-5%` |
| **mpv** | `Left` / `Right` | Seek `-5s` / `+5s` |
| **mpv** | `Tab` / `Shift+Tab` | Skip `+85s` / `-85s` (anime / TV intro skip) |
| **mpv** | `J` / `V` | Cycle subtitles / toggle visibility |
| **mpv** | `Alt+q` or `F2` | Interactive quality switcher (HLS tracks / `yt-dlp` reload) |
| **mpv** | `Alt+n` | Toggle Night Mode / Dialogue Boost (`dynaudnorm`) |
| **mpv** | `z` / `x` | Adjust subtitle timing delay |

---

## Repository Structure

```text
web-to-external-play/
├── extension/              # Desktop Chromium MV3 extension
├── handler/                # Windows mpvplay:// URI handler + instant IPC injector
├── mpv-portable-backup/    # Portable mpv.conf, input.conf, Lua scripts & restore/sync scripts
├── android/                # Android MV3 extension, Companion Bridge APK (Kotlin), phone mpv.conf & guide
├── PlayInPlayer.bat        # Standalone WinForms GUI fallback launcher
├── PlayInPlayer.ps1        # Standalone WinForms GUI fallback app
├── PRIVACY.md              # Store-ready privacy policy
└── LICENSE                 # MIT License
```

---

## Troubleshooting

- **Nothing happens when clicking Play in `mpv` or `PotPlayer (Handler)` mode:** Make sure you double-clicked `handler\Install_Handler.bat` once from a permanent folder to register the `mpvplay://` Windows protocol. For PotPlayer with zero setup, switch **Settings → PotPlayer Launch** to **Direct (No Setup)**.
- **Amber `ENCRYPTED` badge on a `.m3u8` stream:** Some streaming hosts return HTTP `200` with obfuscated Base64 ciphertext instead of a plain `#EXTM3U` playlist. External players cannot play encrypted playlists—switch to another server/mirror on the page or watch that server in the browser.
- **Launch diagnostics on Windows (Handler mode):** Check `%TEMP%\PlayInPlayer_subs\last_launch.log` for decoded URLs, headers, matched IMDb IDs, and subtitle download results. (Optional SubDL/Wyzie API keys are **never** logged.)
- **PotPlayer path detection:** The handler automatically reads PotPlayer's install path from the Windows Registry (`HKCU`/`HKLM` `SOFTWARE\DAUM\PotPlayer64`, `App Paths`, and `Classes\potplayer`), plus standard `Program Files` paths and `PATH`.

---

## License

Released under the [MIT License](./LICENSE).
