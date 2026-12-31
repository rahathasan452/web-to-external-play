# Privacy Policy — Web to External Play

**Last updated:** January 1, 2027

**Web to External Play** (Desktop and Android editions) runs locally in your browser and on your device.

- **No tracking or analytics:** This extension does not collect, sell, or transmit your browsing history, watch history, or personal data to any developer-owned server.
- **Local storage only:** Preferences (preferred player, subtitle language, sort mode, max quality, watch history, and optional SubDL API key) are stored locally in `chrome.storage.local` on your device. Captured per-tab stream URLs stay in volatile `chrome.storage.session` memory and are cleared when the tab closes or navigates.
- **Direct third-party requests:** When you actively search for subtitles, probe a stream playlist, or launch a video, your browser or local handler sends requests directly to the selected services (`v3.sg.media-imdb.com`, `v3-cinemeta.strem.io`, `api.tvmaze.com`, `opensubtitles-v3.strem.io`, `rest.opensubtitles.org`, `api.gestdown.info`, `yifysubtitles.ch`, `yts-subs.com`, and—only if you enter your own key—`api.subdl.com`).
- **Permissions justification:**
  - `webRequest` + `<all_urls>`: detect video/subtitle network requests and preserve `Referer`/`Origin` headers required by media players.
  - `tabs`: read the active tab's URL and title to auto-fill media metadata and page-mode playback.
  - `storage`: save local preferences, watch history, and per-tab detected streams.
  - `scripting`: pause in-page `<video>`/`<audio>` on launch, scan existing DOM `<video>` tags, and trigger the local `mpvplay://` or Android `intent://` handoff.
  - `contextMenus` *(desktop)*: provide the right-click **Play in mpv** menu item.
  - `downloads` *(Android)*: save selected subtitle files to your device's Downloads folder.
