(() => {
  if (window.__wepSubSnifferInstalled) return;
  window.__wepSubSnifferInstalled = true;

  const MSG_TAG = "__wep_site_subs_v1";
  const STREAM_MSG_TAG = "__wep_site_streams_v1";
  const THUMB_SKIP_RE = /(?:^|[\/._\-?&])(thumb(?:nail)?s?|sprites?|storyboards?|trickplay|previews?|chapters?|metadata|vtt_thumbs)(?:$|[\/._\-?&])/i;
  const MEDIA_SKIP_RE = /\.(m3u8|mpd|mp4|mkv|webm|mov|ts|m4s|m4a|mp3|aac|ogg|wav|flac|jpg|jpeg|png|webp|gif|svg|ico|woff2?|ttf|otf|css|js|wasm|pdf)(\?|#|$)/i;
  const STATIC_ASSET_SKIP_RE = /\.(css|woff2?|ttf|otf|svg|ico|wasm|ts|m4s|cmfv|cmfa)(\?|#|$)/i;
  const STREAM_EXT_RE = /\.(m3u8|mpd|mp4|mkv|webm|mov)(\?|#|$)/i;
  const STREAM_CONTAINER_KEYS = /^(sources?|streams?|files?|playlist|playlists|hls|dash|media|videos?|qualities|variants|links|urls)$/i;
  const STREAM_URL_KEYS = ["file", "url", "src", "hls", "stream", "m3u8", "mpd", "manifest", "playlist", "video", "link", "uri"];
  const SUB_EXT_RE = /\.(srt|vtt|ass|ssa|sub|sbv|dfxp|ttml)(\?|#|$)/i;
  const SUB_URL_HINT_RE = /(subtitles?|captions?|texttracks?|\/subs?\/|\/srt\/|\/vtt\/|\/ass\/|wyzie|opensubtitles|subdl|addic7ed|gestdown|yifysubtitles|yts-subs|chuaxin|subencoding)/i;
  const RESPONSE_URL_HINT_RE = /(sub|caption|track|wyzie|opensub|subdl|source|embed|media|server|episode|movie|watch|stream|player|play|api|info|data|m3u8|hls|mpd|dash|video|film|series|tv|anime|catalog|manifest|playlist|master|proxy|cdn|vault)/i;
  const SUB_CONTAINER_KEYS = /^(subtitles?|subs|captions?|tracks?|texttracks?|sub_list|subtitlelist|subtitle_list|caption_tracks|captiontracks|available_subtitles|availablesubtitles|versions|files|languages)$/i;
  const URL_FIELD_KEYS = ["url", "file", "src", "link", "href", "downloadUrl", "download_url", "subUrl", "sub_url", "subtitleUrl", "subtitle_url", "vtt", "srt", "uri", "path"];
  const LABEL_FIELD_KEYS = ["release", "release_name", "releaseName", "fileName", "filename", "subtitleFileName", "subFileName", "name", "title", "version", "label", "display", "description", "text"];
  const LANG_FIELD_KEYS = ["language", "lang", "langCode", "lang_code", "srclang", "srcLang", "iso639", "iso_639", "languageName", "language_name", "locale", "display", "label"];
  const MAX_INSPECT_BYTES = 3500000;
  const MAX_BINARY_PEEK_BYTES = 524288;

  let pendingBatch = [];
  let pendingStreams = [];
  let flushTimer = null;
  const sentKeys = new Set();
  const sentStreamKeys = new Set();

  function scheduleFlush() {
    if (flushTimer || (pendingBatch.length === 0 && pendingStreams.length === 0)) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      if (pendingStreams.length > 0) {
        const sBatch = pendingStreams.splice(0, 30);
        try {
          window.postMessage({
            [STREAM_MSG_TAG]: true,
            streams: sBatch,
            frameUrl: location.href
          }, "*");
        } catch {}
      }
      if (pendingBatch.length > 0) {
        const batch = pendingBatch.splice(0, 250);
        try {
          window.postMessage({
            [MSG_TAG]: true,
            subs: batch,
            frameUrl: location.href
          }, "*");
        } catch {}
      }
      if (pendingBatch.length > 0 || pendingStreams.length > 0) scheduleFlush();
    }, 80);
  }

  function queueStream(item) {
    if (!item || !item.url || !/^https?:\/\//i.test(item.url)) return;
    if (THUMB_SKIP_RE.test(item.url) || SUB_EXT_RE.test(item.url)) return;
    if (/googlevideo\.com\/videoplayback/i.test(item.url)) return;
    const key = `${item.url}|${item.kind || ""}`;
    if (sentStreamKeys.has(key)) return;
    sentStreamKeys.add(key);
    if (sentStreamKeys.size > 400) sentStreamKeys.clear();
    pendingStreams.push({
      url: item.url,
      kind: item.kind || "",
      quality: item.quality || "",
      referer: item.referer || location.href,
      origin: item.origin || location.origin
    });
    scheduleFlush();
  }

  function resolveAbsUrl(raw, base) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed || /^(data:|blob:|javascript:|mailto:|#)/i.test(trimmed)) return "";
    try {
      const u = new URL(trimmed, base || location.href);
      if (u.protocol !== "http:" && u.protocol !== "https:") return "";
      return u.href;
    } catch {
      return "";
    }
  }

  function tryDecodeBase64String(token) {
    if (!token || typeof token !== "string" || token.length < 16 || token.length > 2048) return "";
    let clean = token.trim();
    try { clean = decodeURIComponent(clean); } catch {}
    clean = clean.replace(/\.(srt|vtt|ass|ssa)$/i, "");
    if (!/^[A-Za-z0-9+/_=-]{16,}$/.test(clean)) return "";
    const b64 = clean.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4;
    const padded = pad === 2 ? b64 + "==" : (pad === 3 ? b64 + "=" : (pad === 1 ? "" : b64));
    if (!padded) return "";
    try {
      const bin = atob(padded);
      let printable = 0;
      for (let i = 0; i < bin.length; i++) {
        const c = bin.charCodeAt(i);
        if ((c >= 32 && c <= 126) || c >= 160) printable++;
      }
      if (bin.length < 8 || printable / bin.length < 0.9) return "";
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const decoded = new TextDecoder("utf-8", { fatal: false }).decode(bytes).trim();
      if (/^https?:\/\//i.test(decoded) || SUB_EXT_RE.test(decoded) || /\/(srt|vtt|sub|subtitle)/i.test(decoded)) {
        return decoded;
      }
    } catch {}
    return "";
  }

  function unwrapInnerUrl(rawUrl) {
    let cur = rawUrl;
    for (let depth = 0; depth < 2; depth++) {
      let next = "";
      try {
        const u = new URL(cur);
        for (const k of ["url", "u", "src", "file", "link", "target", "sub", "path", "data", "id"]) {
          const val = u.searchParams.get(k);
          if (!val) continue;
          if (/^https?:\/\//i.test(val)) { next = val; break; }
          const dec = tryDecodeBase64String(val);
          if (dec) { next = dec; break; }
        }
        if (!next) {
          const segs = u.pathname.split("/").filter(Boolean);
          for (let i = segs.length - 1; i >= 0; i--) {
            const dec = tryDecodeBase64String(segs[i]);
            if (dec) { next = dec; break; }
          }
        }
      } catch {
        break;
      }
      if (!next || next === cur) break;
      cur = next;
    }
    return cur;
  }

  function looksLikeSubtitleUrl(url) {
    if (!url || THUMB_SKIP_RE.test(url)) return false;
    const inner = unwrapInnerUrl(url);
    if (THUMB_SKIP_RE.test(inner)) return false;
    if (SUB_EXT_RE.test(url) || SUB_EXT_RE.test(inner)) return true;
    if (MEDIA_SKIP_RE.test(url) || MEDIA_SKIP_RE.test(inner)) return false;
    if (SUB_URL_HINT_RE.test(url) || SUB_URL_HINT_RE.test(inner)) return true;
    return false;
  }

  function isLikelyLanguageOnly(str) {
    if (!str) return true;
    const s = str.trim();
    if (s.length <= 3 && /^[a-zA-Z]{2,3}$/.test(s)) return true;
    if (/^[a-zA-Z]{2,3}[-_][a-zA-Z0-9]{2,4}$/.test(s)) return true;
    if (/^(english|bengali|bangla|arabic|spanish|french|german|portuguese|russian|japanese|italian|hindi|turkish|polish|albanian|korean|indonesian|vietnamese|thai|chinese|dutch|swedish|norwegian|danish|finnish|czech|greek|romanian|hungarian|hebrew|persian|farsi|ukrainian|malay|tagalog|filipino|urdu|tamil|telugu|bulgarian|croatian|serbian|slovak|slovenian|estonian|latvian|lithuanian|amharic|catalan|basque|galician|icelandic|macedonian|bosnian|georgian|armenian|azerbaijani|kazakh|mongolian|nepali|sinhala|burmese|khmer|lao|swahili)(\s*\([^)]*\))?(\s*(sdh|cc|hi|forced|auto))?$/i.test(s)) {
      return true;
    }
    return false;
  }

  function pickStringField(obj, keys, skipLangOnly) {
    for (const k of keys) {
      const v = obj[k];
      if (typeof v === "string" && v.trim()) {
        const s = v.trim();
        if (skipLangOnly && isLikelyLanguageOnly(s)) continue;
        return s;
      }
    }
    return "";
  }

  function queueSub(item) {
    if (!item || !item.url) return;
    if (THUMB_SKIP_RE.test(item.url) || THUMB_SKIP_RE.test(item.label || "")) return;
    const key = `${item.url}|${item.label || ""}|${item.lang || ""}`;
    if (sentKeys.has(key)) return;
    sentKeys.add(key);
    if (sentKeys.size > 4000) sentKeys.clear();
    pendingBatch.push(item);
    scheduleFlush();
  }

  function extractSubtitleEntry(obj, baseUrl, ctxLang, inSubContext) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;

    const kindVal = typeof obj.kind === "string" ? obj.kind.toLowerCase() : "";
    const typeVal = typeof obj.type === "string" ? obj.type.toLowerCase() : "";
    if (kindVal && /^(thumbnails?|chapters?|metadata|video|audio)$/i.test(kindVal)) return false;
    if (typeVal && /^(video|audio|image|thumbnail|poster|storyboard)$/i.test(typeVal)) return false;

    let rawUrl = "";
    for (const k of URL_FIELD_KEYS) {
      if (typeof obj[k] === "string" && obj[k].trim()) {
        rawUrl = obj[k].trim();
        break;
      }
    }
    if (!rawUrl) return false;
    const absUrl = resolveAbsUrl(rawUrl, baseUrl);
    if (!absUrl) return false;
    if (THUMB_SKIP_RE.test(absUrl)) return false;

    const inner = unwrapInnerUrl(absUrl);
    if (MEDIA_SKIP_RE.test(absUrl) || MEDIA_SKIP_RE.test(inner)) {
      if (!SUB_EXT_RE.test(absUrl) && !SUB_EXT_RE.test(inner)) return false;
    }

    const fmtVal = typeof obj.format === "string" ? obj.format.toLowerCase().replace(/^\./, "") : "";
    const hasSubFmt = /^(srt|vtt|ass|ssa|sub|ttml|sbv|webvtt)$/i.test(fmtVal);
    const hasSubKind = /^(subtitles?|captions?|text|srt|vtt|ass)$/i.test(kindVal) || /^(subtitles?|captions?|srt|vtt|ass)$/i.test(typeVal);
    const urlIsSub = looksLikeSubtitleUrl(absUrl);
    const hasHiField = typeof obj.isHearingImpaired === "boolean" || typeof obj.hearingImpaired === "boolean" || typeof obj.hearing_impaired === "boolean";
    const hasRelField = typeof obj.release === "string" || typeof obj.release_name === "string" || typeof obj.releaseName === "string" || typeof obj.subtitleFileName === "string" || typeof obj.fileName === "string";

    if (!urlIsSub && !hasSubKind && !hasSubFmt && !(inSubContext && (hasHiField || hasRelField || ctxLang || obj.lang || obj.language || obj.label || obj.display || obj.srclang))) {
      return false;
    }

    let label = pickStringField(obj, LABEL_FIELD_KEYS, true);
    if (!label) {
      label = pickStringField(obj, ["display", "label", "name", "title"], false);
    }
    let lang = "";
    for (const k of LANG_FIELD_KEYS) {
      const v = obj[k];
      if (typeof v === "string" && v.trim()) {
        if (k === "display" || k === "label") {
          if (isLikelyLanguageOnly(v.trim())) { lang = v.trim(); break; }
        } else {
          lang = v.trim();
          break;
        }
      }
    }
    if (!lang && ctxLang) lang = ctxLang;

    let qualityTag = "";
    if (typeof obj.quality === "string" && obj.quality.trim()) qualityTag = obj.quality.trim();
    else if (typeof obj.source === "string" && /^(web|web-dl|webrip|bluray|bdrip|hdrip|dvdrip|hdtv)/i.test(obj.source.trim())) {
      qualityTag = obj.source.trim();
    }

    const hi = Boolean(obj.isHearingImpaired || obj.hearingImpaired || obj.hearing_impaired || obj.hi || obj.sdh);

    queueSub({
      url: absUrl,
      label,
      lang,
      format: hasSubFmt ? (fmtVal === "webvtt" ? "vtt" : fmtVal) : "",
      qualityTag,
      hi,
      referer: location.href,
      originType: "catalog"
    });
    return true;
  }

  function scanJsonForSubs(root, baseUrl, urlHint) {
    if (!root || typeof root !== "object") return;
    const stack = [{ node: root, depth: 0, ctxLang: "", inSubContext: Boolean(urlHint) }];
    let visited = 0;

    while (stack.length > 0 && visited < 8000) {
      const { node, depth, ctxLang, inSubContext } = stack.pop();
      visited++;
      if (!node || typeof node !== "object" || depth > 7) continue;

      if (Array.isArray(node)) {
        const limit = Math.min(node.length, 1500);
        for (let i = 0; i < limit; i++) {
          const item = node[i];
          if (!item || typeof item !== "object") continue;
          if (!Array.isArray(item)) {
            const matched = extractSubtitleEntry(item, baseUrl, ctxLang, inSubContext);
            if (matched) continue;
            // Language group object: { language: "English", versions: [...] } or { label: "English", subtitles: [...] }
            let nextLang = ctxLang;
            if (typeof item.language === "string" && isLikelyLanguageOnly(item.language)) nextLang = item.language;
            else if (typeof item.lang === "string" && isLikelyLanguageOnly(item.lang)) nextLang = item.lang;
            else if (typeof item.name === "string" && isLikelyLanguageOnly(item.name)) nextLang = item.name;
            else if (typeof item.label === "string" && isLikelyLanguageOnly(item.label)) nextLang = item.label;
            stack.push({ node: item, depth: depth + 1, ctxLang: nextLang, inSubContext });
          } else {
            stack.push({ node: item, depth: depth + 1, ctxLang, inSubContext });
          }
        }
        continue;
      }

      if (extractSubtitleEntry(node, baseUrl, ctxLang, inSubContext)) continue;

      const keys = Object.keys(node);
      for (let i = 0; i < keys.length && i < 120; i++) {
        const k = keys[i];
        const val = node[k];
        if (!val || typeof val !== "object") continue;
        const keyIsSub = SUB_CONTAINER_KEYS.test(k);
        const keyIsLang = isLikelyLanguageOnly(k);
        stack.push({
          node: val,
          depth: depth + 1,
          ctxLang: keyIsLang ? k : ctxLang,
          inSubContext: inSubContext || keyIsSub || (inSubContext && keyIsLang)
        });
      }
    }
  }

  function scanHlsForSubs(text, baseUrl) {
    if (!text || text.indexOf("#EXT-X-MEDIA") === -1) return;
    const lines = text.split(/\r?\n/);
    for (const line of lines) {
      if (!/^#EXT-X-MEDIA:/i.test(line) || !/TYPE=SUBTITLES/i.test(line)) continue;
      const uriM = line.match(/URI="([^"]+)"/i);
      if (!uriM || !uriM[1]) continue;
      const absUrl = resolveAbsUrl(uriM[1], baseUrl);
      if (!absUrl) continue;
      const nameM = line.match(/NAME="([^"]+)"/i);
      const langM = line.match(/LANGUAGE="([^"]+)"/i);
      queueSub({
        url: absUrl,
        label: (nameM && nameM[1]) || "",
        lang: (langM && langM[1]) || "",
        format: /\.vtt(\?|$)/i.test(absUrl) ? "vtt" : (/\.srt(\?|$)/i.test(absUrl) ? "srt" : "hls"),
        qualityTag: "HLS",
        hi: /SDH|CC|HEARING/i.test((nameM && nameM[1]) || ""),
        referer: location.href,
        originType: "hls"
      });
    }
  }

  function inspectHlsBody(url, text) {
    scanHlsForSubs(text, url);
    if (!url || !/^https?:\/\//i.test(url)) return;
    const isMaster = /#EXT-X-STREAM-INF/i.test(text);
    const isMedia = !isMaster && /#EXTINF:/i.test(text);
    if (!isMaster && !isMedia) return;
    if (isMedia) {
      // Ignore subtitle-only HLS media playlists (.vtt / .srt segments)
      const nonCommentLines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).slice(0, 6);
      if (nonCommentLines.length > 0 && nonCommentLines.every((l) => /\.(vtt|webvtt|srt)(\?|#|$)/i.test(l))) {
        return;
      }
    }
    let quality = "";
    if (isMaster) {
      let maxH = 0;
      for (const m of text.matchAll(/RESOLUTION=\d+x(\d+)/gi)) {
        const h = parseInt(m[1], 10);
        if (Number.isFinite(h) && h > maxH) maxH = h;
      }
      if (maxH > 0) quality = `${maxH}p`;
    }
    queueStream({
      url,
      kind: isMaster ? "MASTER" : "HLS",
      quality,
      referer: location.href,
      origin: location.origin
    });
  }

  function scanJsonForStreams(root, baseUrl) {
    if (!root || typeof root !== "object") return;
    const visited = new WeakSet();
    let nodes = 0;

    function walk(val, depth, inStreamCtx) {
      if (!val || typeof val !== "object" || depth > 7 || nodes > 1200) return;
      if (visited.has(val)) return;
      visited.add(val);
      nodes++;

      if (Array.isArray(val)) {
        for (let i = 0; i < val.length && i < 80; i++) {
          const item = val[i];
          if (typeof item === "string" && inStreamCtx) {
            const abs = resolveAbsUrl(item, baseUrl);
            if (abs && STREAM_EXT_RE.test(abs)) {
              queueStream({ url: abs, kind: /\.m3u8/i.test(abs) ? "HLS" : (/\.mpd/i.test(abs) ? "DASH" : "MP4") });
            }
          } else if (item && typeof item === "object") {
            walk(item, depth + 1, inStreamCtx);
          }
        }
        return;
      }

      const typeHint = typeof val.type === "string" ? val.type.toLowerCase() : (typeof val.format === "string" ? val.format.toLowerCase() : "");
      const isExplicitStreamType = /^(hls|m3u8|dash|mpd|mp4|webm|video|application\/x-mpegurl|application\/vnd\.apple\.mpegurl|application\/dash\+xml)$/i.test(typeHint);
      const qVal = typeof val.quality === "string" || typeof val.label === "string"
        ? String(val.quality || val.label).match(/\b(2160|1440|1080|720|480|360)p?\b/i)
        : null;
      const quality = qVal ? `${qVal[1]}p` : "";

      for (const k of STREAM_URL_KEYS) {
        const raw = val[k];
        if (typeof raw !== "string" || raw.length < 8) continue;
        const abs = resolveAbsUrl(raw, baseUrl);
        if (!abs || SUB_EXT_RE.test(abs) || THUMB_SKIP_RE.test(abs)) continue;
        const keyImpliesHls = /^(hls|m3u8|manifest|playlist|stream)$/i.test(k);
        const keyImpliesDash = /^(mpd|dash)$/i.test(k);
        if (STREAM_EXT_RE.test(abs) || isExplicitStreamType || (inStreamCtx && (keyImpliesHls || keyImpliesDash))) {
          let kind = "";
          if (/master|index|manifest/i.test(abs) && (/\.m3u8/i.test(abs) || keyImpliesHls || /hls|m3u8|mpegurl/.test(typeHint))) kind = "MASTER";
          else if (/\.m3u8/i.test(abs) || keyImpliesHls || /hls|m3u8|mpegurl/.test(typeHint)) kind = "HLS";
          else if (/\.mpd/i.test(abs) || keyImpliesDash || /dash|mpd/.test(typeHint)) kind = "DASH";
          else kind = "MP4";
          queueStream({ url: abs, kind, quality });
        }
      }

      for (const [k, v] of Object.entries(val)) {
        if (v && typeof v === "object") {
          walk(v, depth + 1, inStreamCtx || STREAM_CONTAINER_KEYS.test(k));
        }
      }
    }

    walk(root, 0, false);
  }

  function inspectTextResponse(url, contentType, text) {
    if (!text || text.length < 4 || text.length > MAX_INSPECT_BYTES) return;
    const trimmed = text.trimStart();
    const ct = (contentType || "").toLowerCase();

    // Direct subtitle body loaded via fetch/XHR (preserves real HTTP URL before player turns it into blob:)
    if (trimmed.startsWith("WEBVTT") || /^\[Script Info\]/i.test(trimmed) || /^\d+\r?\n\d{2}:\d{2}:\d{2}[,\.]\d{3}\s*-->\s*/.test(trimmed)) {
      if (url && /^https?:\/\//i.test(url) && !THUMB_SKIP_RE.test(url)) {
        const fmt = trimmed.startsWith("WEBVTT") ? "vtt" : (/^\[Script Info\]/i.test(trimmed) ? "ass" : "srt");
        queueSub({
          url,
          label: "",
          lang: "",
          format: fmt,
          qualityTag: "",
          hi: false,
          referer: location.href,
          originType: "network",
          active: true
        });
      }
      return;
    }

    if (trimmed.startsWith("#EXTM3U")) {
      inspectHlsBody(url, trimmed);
      return;
    }

    if (trimmed.startsWith("<MPD") || (/^<\?xml/i.test(trimmed) && /<MPD[\s>]/i.test(trimmed.slice(0, 1024)))) {
      if (url && /^https?:\/\//i.test(url)) {
        queueStream({ url, kind: "DASH", quality: "", referer: location.href, origin: location.origin });
      }
      return;
    }

    const looksJson = trimmed[0] === "{" || trimmed[0] === "[";
    if (!looksJson && !ct.includes("json")) return;
    try {
      const parsed = JSON.parse(trimmed);
      const urlHint = SUB_URL_HINT_RE.test(url || "");
      scanJsonForSubs(parsed, url || location.href, urlHint);
      scanJsonForStreams(parsed, url || location.href);
    } catch {}
  }

  function inspectArrayBufferResponse(url, contentType, buf) {
    if (!(buf instanceof ArrayBuffer) || buf.byteLength < 7 || buf.byteLength > MAX_BINARY_PEEK_BYTES) return;
    const u8 = new Uint8Array(buf);
    let off = 0;
    // Skip UTF-8 BOM or leading ASCII whitespace
    if (u8.length >= 3 && u8[0] === 0xEF && u8[1] === 0xBB && u8[2] === 0xBF) off = 3;
    while (off < u8.length && off < 32 && (u8[off] === 0x20 || u8[off] === 0x09 || u8[off] === 0x0A || u8[off] === 0x0D)) off++;
    if (off + 7 > u8.length) return;
    const b0 = u8[off];
    // Fast 1-byte check: '#' (#EXTM3U), '<' (<MPD / <?xml), 'W' (WEBVTT), '{' / '[' (JSON)
    const isHls = b0 === 0x23 && u8[off + 1] === 0x45 && u8[off + 2] === 0x58 && u8[off + 3] === 0x54 && u8[off + 4] === 0x4D && u8[off + 5] === 0x33 && u8[off + 6] === 0x55;
    const isXml = b0 === 0x3C && ((u8[off + 1] === 0x4D && u8[off + 2] === 0x50 && u8[off + 3] === 0x44) || u8[off + 1] === 0x3F);
    const isVtt = b0 === 0x57 && u8[off + 1] === 0x45 && u8[off + 2] === 0x42 && u8[off + 3] === 0x56 && u8[off + 4] === 0x54 && u8[off + 5] === 0x54;
    if (!isHls && !isXml && !isVtt) return;
    try {
      const text = new TextDecoder("utf-8", { fatal: false }).decode(u8);
      inspectTextResponse(url, contentType, text);
    } catch {}
  }

  function shouldInspectRequest(url, contentType, contentLength) {
    if (!url || STATIC_ASSET_SKIP_RE.test(url)) return false;
    const ct = (contentType || "").toLowerCase();
    if (/^(audio|video|font)\//i.test(ct) && !ct.includes("mpegurl")) return false;
    if (ct.includes("text/vtt") || ct.includes("subrip") || ct.includes("x-ssa") || ct.includes("x-ass") || ct.includes("mpegurl") || ct.includes("dash+xml")) return true;
    if (SUB_EXT_RE.test(url) || SUB_URL_HINT_RE.test(url) || STREAM_EXT_RE.test(url)) return true;
    if (ct.includes("json")) return true;
    // Allow small text/plain, octet-stream, or disguised-MIME responses to be peeked for #EXTM3U / <MPD
    if ((ct.includes("text/plain") || ct.includes("octet-stream") || ct.includes("xml") || !ct) && (!contentLength || contentLength <= MAX_BINARY_PEEK_BYTES)) return true;
    if (RESPONSE_URL_HINT_RE.test(url) && (ct.includes("text/") || !ct || (!contentLength || contentLength <= MAX_BINARY_PEEK_BYTES))) return true;
    return false;
  }

  // 1) Hook window.fetch passively via Response.clone()
  try {
    const origFetch = window.fetch;
    if (typeof origFetch === "function") {
      window.fetch = function (...args) {
        const reqUrl = typeof args[0] === "string"
          ? args[0]
          : (args[0] && typeof args[0].url === "string" ? args[0].url : "");
        const promise = origFetch.apply(this, args);
        promise.then((resp) => {
          try {
            if (!resp || !resp.ok || resp.type === "opaque") return;
            const finalUrl = resp.url || resolveAbsUrl(reqUrl, location.href);
            const ct = (resp.headers && resp.headers.get("content-type")) || "";
            const cl = parseInt((resp.headers && resp.headers.get("content-length")) || "0", 10) || 0;
            if (cl > MAX_INSPECT_BYTES) return;
            if (!shouldInspectRequest(finalUrl, ct, cl)) return;
            const ctLow = ct.toLowerCase();
            if (ctLow.includes("octet-stream") || ctLow.startsWith("image/")) {
              resp.clone().arrayBuffer().then((buf) => {
                inspectArrayBufferResponse(finalUrl, ct, buf);
              }).catch(() => {});
            } else {
              resp.clone().text().then((txt) => {
                inspectTextResponse(finalUrl, ct, txt);
              }).catch(() => {});
            }
          } catch {}
        }).catch(() => {});
        return promise;
      };
    }
  } catch {}

  // 2) Hook XMLHttpRequest passively
  try {
    const origOpen = XMLHttpRequest.prototype.open;
    const origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, url, ...rest) {
      try { this.__wepUrl = resolveAbsUrl(String(url || ""), location.href); } catch {}
      return origOpen.call(this, method, url, ...rest);
    };
    XMLHttpRequest.prototype.send = function (...args) {
      try {
        this.addEventListener("load", function () {
          try {
            if (this.status < 200 || this.status >= 300) return;
            const finalUrl = this.responseURL || this.__wepUrl || "";
            const ct = this.getResponseHeader("content-type") || "";
            const cl = parseInt(this.getResponseHeader("content-length") || "0", 10) || 0;
            if (this.responseType === "arraybuffer") {
              inspectArrayBufferResponse(finalUrl, ct, this.response);
              return;
            }
            if (!shouldInspectRequest(finalUrl, ct, cl)) return;
            if (this.responseType === "json" && this.response && typeof this.response === "object") {
              scanJsonForSubs(this.response, finalUrl, SUB_URL_HINT_RE.test(finalUrl));
              scanJsonForStreams(this.response, finalUrl);
            } else if (!this.responseType || this.responseType === "text") {
              inspectTextResponse(finalUrl, ct, this.responseText || "");
            }
          } catch {}
        }, { passive: true });
      } catch {}
      return origSend.apply(this, args);
    };
  } catch {}

  // 3) Scan DOM <track>, <video>, <source> elements & observe dynamically added ones
  function scanMediaElement(el) {
    if (!el || (el.tagName !== "VIDEO" && el.tagName !== "SOURCE")) return;
    const candidates = [el.getAttribute && el.getAttribute("src"), el.currentSrc, el.src];
    for (const raw of candidates) {
      const abs = resolveAbsUrl(raw, location.href);
      if (!abs || SUB_EXT_RE.test(abs) || THUMB_SKIP_RE.test(abs)) continue;
      const kind = /\.m3u8/i.test(abs) ? "HLS" : (/\.mpd/i.test(abs) ? "DASH" : "MP4");
      queueStream({ url: abs, kind, quality: "", referer: location.href, origin: location.origin });
    }
  }
  function scanTrackElement(track) {
    if (!track || track.tagName !== "TRACK") return;
    const kind = (track.kind || "").toLowerCase();
    if (kind && kind !== "subtitles" && kind !== "captions") return;
    const src = resolveAbsUrl(track.getAttribute("src") || track.src || "", location.href);
    if (!src || THUMB_SKIP_RE.test(src)) return;
    queueSub({
      url: src,
      label: (track.label || "").trim(),
      lang: (track.srclang || "").trim(),
      format: /\.vtt(\?|$)/i.test(src) ? "vtt" : (/\.srt(\?|$)/i.test(src) ? "srt" : (/\.ass(\?|$)/i.test(src) ? "ass" : "")),
      qualityTag: "",
      hi: /SDH|CC|HEARING/i.test(track.label || ""),
      referer: location.href,
      originType: "dom-track",
      active: Boolean(track.default)
    });
  }

  function scanAllTracks() {
    try {
      document.querySelectorAll("track").forEach(scanTrackElement);
      document.querySelectorAll("video, source").forEach(scanMediaElement);
    } catch {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scanAllTracks, { once: true });
  } else {
    scanAllTracks();
  }

  try {
    const obs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" && m.target) {
          if (m.target.tagName === "TRACK") scanTrackElement(m.target);
          else if (m.target.tagName === "VIDEO" || m.target.tagName === "SOURCE") scanMediaElement(m.target);
        } else if (m.addedNodes && m.addedNodes.length > 0) {
          for (const node of m.addedNodes) {
            if (!node || node.nodeType !== 1) continue;
            if (node.tagName === "TRACK") scanTrackElement(node);
            else if (node.tagName === "VIDEO" || node.tagName === "SOURCE") scanMediaElement(node);
            else if (node.querySelectorAll) {
              const tracks = node.querySelectorAll("track");
              if (tracks.length > 0) tracks.forEach(scanTrackElement);
              const media = node.querySelectorAll("video, source");
              if (media.length > 0) media.forEach(scanMediaElement);
            }
          }
        }
      }
    });
    const startObs = () => {
      if (document.documentElement) {
        obs.observe(document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["src", "label", "srclang", "kind"]
        });
      }
    };
    if (document.documentElement) startObs();
    else document.addEventListener("DOMContentLoaded", startObs, { once: true });
  } catch {}
})();
