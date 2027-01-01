# Web to External Play — Android Edition

A mobile-friendly companion to the Windows setup: **sniffs `.m3u8` / `.mp4` / `.mpd` streams** in **Lemur Browser** or **Mises Browser**, **auto-launches `mpvKt`, `mpvEx`, `mpv-android`, or `MX Player` with 1 tap**, and automatically attaches **subtitles + anti-403 `Referer`/`Origin`/`User-Agent` headers** via the tiny open-source **Companion Bridge APK**.

---

## Step 1: Install Your Browser & External Player
1. **Browser (with Chrome extension support):**
   - **Lemur Browser** (Play Store) — easiest `.crx` sideloading.
   - Or **Mises Browser** / **Kiwi Browser**.
2. **External Player (pick any one):**
   - **mpvKt** (`live.mehiz.mpvkt`, recommended — modern Material UI on `libmpv`)
   - **mpvEx** (`app.marlboroadvance.mpvex`, Material 3 Expressive fork on `libmpv`)
   - **mpv-android** (`is.xyz.mpv`)
   - **MX Player** (`com.mxtech.videoplayer.pro` / `com.mxtech.videoplayer.ad`)

---

## Step 2: Install the Companion Bridge APK (Recommended — Full 1-Tap Launch)
Android browsers cannot attach `Uri[]` subtitle arrays or custom HTTP headers inside a browser `intent://` link. The tiny open-source **Companion Bridge APK** (`android/bridge-app/`) solves this just like the Windows protocol handler:

1. Download **`web-to-external-play-android-bridge-v1.3.3.apk`** from the [Releases page](https://github.com/rahathasan452/web-to-external-play/releases/latest) and install it on your phone.
2. Open **External Play Bridge** once to confirm it detects your installed player (`mpvKt`, `mpvEx`, `mpv-android`, or `MX Player`).
3. You never have to open it again — it runs transparently in the background when you tap **Play** in the extension:
   - Decodes the video URL, title, `Referer`, `Origin`, and `User-Agent`.
   - Downloads & extracts the best or chosen subtitle (`.srt`/`.vtt`/`.ass`, including `.zip`, `.gz`, and `Referer`-locked site subtitles) into a clean filename.
   - Immediately pops up your chosen player via native `Intent.ACTION_VIEW` with video, subtitle (`subs` / `subs.enable` / `subs.name`), and anti-403 `headers` preloaded.

> **Prefer no APK?** Open the extension's **Settings → Launch Method → Direct Intent**. Tapping **Play** still auto-pops up your player synchronously with video URL + title (without auto-attached subtitles or custom headers), and you can tap the download icon on any subtitle to save it manually to `Download/`.

---

## Step 3: Install the Android Extension (1-Tap `.crx`)
1. Download **`web-to-external-play-android-v1.3.3.crx`** from the [Releases page](https://github.com/rahathasan452/web-to-external-play/releases/latest) directly on your phone.
2. Open your Android Chromium browser (**Lemur**, **Mises**, **Kiwi**, **Edge Canary**, or **Ultimatum**) → **Extensions** → enable **Developer mode**.
3. Tap **`+ (from .zip/.crx/.user.js)`** (or **Install from local file**) and pick `web-to-external-play-android-v1.3.3.crx`.
   - *(Alternative)* If your browser prefers unpacked folders, download `web-to-external-play-android-v1.3.3.zip`, extract it, and load the extracted folder.
4. When you tap the **Web to External Play** toolbar icon on any video page, it opens in a full-screen browser tab (which Android Chromium requires for native `intent://` launching without `ERR_UNKNOWN_URL_SCHEME`) with a **`‹`** button in the top-left to jump right back to your video tab.

---

## Step 4: Paste the Phone `mpv.conf` (for Bangla & Resume)
1. Open **mpvKt**, **mpvEx**, or **mpv-android** → **Settings → Advanced → Edit `mpv.conf`**.
2. Paste the contents of [`mpv.conf`](./mpv.conf).
3. *(Optional, for sharp Bangla shaping with Kalpurush)* Copy `C:\Windows\Fonts\kalpurush.ttf` from your PC to your phone's `mpv` fonts folder (or select a Bengali system font in mpv settings).

---

## How 1-Tap Subtitle Switching Works on Android
- On launch, the extension automatically attaches the best matching **Site Subtitle** in your preferred language.
- Want a different subtitle (from **Site** or **External** search)? Open **Choose Subtitle** → tap any subtitle row:
  - In **Bridge APK** mode, tapping any subtitle row immediately selects it and plays your video with that exact subtitle loaded — zero manual downloading or picking files from a folder.
  - Only in **Direct Intent** mode (without Bridge APK) does tapping a subtitle save the file to `Download/`.

---

## Building the Companion Bridge APK from Source
The entire Android Companion Bridge is ~200 lines of pure Kotlin in [`android/bridge-app/`](./bridge-app/) with zero telemetry and zero third-party SDKs (only `androidx.core:core-ktx` for `FileProvider`). GitHub Actions automatically builds and signs the release APK via [`.github/workflows/build-android-bridge.yml`](../.github/workflows/build-android-bridge.yml).
