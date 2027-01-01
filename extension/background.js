const STREAM_REGEX = /\.(m3u8|mpd|mp4|mkv|webm|mov)(\?|#|$)/i;
const SUB_REGEX = /\.(vtt|srt|ass|ssa)(\?|#|$)/i;
const SUB_THUMB_SKIP_REGEX = /(?:^|[\/._\-?&])(thumb(?:nail)?s?|sprites?|storyboards?|trickplay|previews?|chapters?|metadata|vtt_thumbs)(?:$|[\/._\-?&])/i;
const SEGMENT_SKIP_REGEX = /(\.(ts|m4s|cmfv|cmfa|aac|mp3|jpg|jpeg|png|webp|gif|svg|css|js|woff2?)(\?|#|$)|googlevideo\.com\/videoplayback|\/seg[-_]?\d+|\/chunk[-_]?\d+)/i;
const AD_SKIP_REGEX = /(doubleclick|googlesyndication|google-analytics|googletagmanager|adservice|pixel|favicon|preview|thumb|sprite|banner|logo)/i;
const VARIANT_REGEX = /(\/(144|240|360|480|720|1080|1440|2160)p?\/|playlist_\d+|chunklist|variant|media-\d+)/i;
const MASTER_REGEX = /(master|index|manifest)[^\/]*\.m3u8/i;
const AUDIO_ONLY_REGEX = /(\/audio[-_]|audio[-_]?(en|eng|track|only|hi|bn|es|fr|ja|ko|ar)|\.m4a(\?|$))/i;
const JUNK_REGEX = /(\/intro|\/trailer|\/teaser|\/promo|\/preroll|\/bumper|[_\/-]ad[_\/-]|[-_](intro|trailer|teaser)\.mp4)/i;

const STREAM_MIME_REGEX = /(application\/vnd\.apple\.mpegurl|application\/x-mpegurl|audio\/mpegurl|application\/dash\+xml|video\/(mp4|webm|x-matroska|quicktime))/i;
const SKIP_MIME_REGEX = /(video\/mp2t|video\/iso\.segment|image\/|text\/html|text\/css|application\/javascript)/i;
const SUB_MIME_REGEX = /(text\/vtt|application\/x-subrip|text\/x-ssa|text\/x-ass|application\/ttml\+xml)/i;

const MAX_REQ_META = 500;
const MAX_SITE_SUBS = 1000;
const reqMeta = new Map();

// Comprehensive language table: [code3, code2, displayName, aliases]
const LANG_DEFS = [
  ["eng", "en", "English", ["en", "eng", "english", "en-us", "en-gb", "us", "uk"]],
  ["ben", "bn", "Bengali", ["bn", "ben", "bengali", "bangla", "bn-bd", "bn-in"]],
  ["ara", "ar", "Arabic", ["ar", "ara", "arabic", "ar-sa", "ar-eg"]],
  ["spa", "es", "Spanish", ["es", "spa", "spanish", "espanol", "español", "es-es", "es-419", "es-mx", "latino"]],
  ["fre", "fr", "French", ["fr", "fre", "fra", "french", "francais", "français", "fr-fr", "fr-ca"]],
  ["ger", "de", "German", ["de", "ger", "deu", "german", "deutsch", "de-de"]],
  ["por", "pt", "Portuguese", ["pt", "por", "pob", "pb", "portuguese", "portugues", "português", "pt-br", "pt-pt", "brazilian"]],
  ["rus", "ru", "Russian", ["ru", "rus", "russian", "russkiy"]],
  ["jpn", "ja", "Japanese", ["ja", "jp", "jpn", "japanese"]],
  ["ita", "it", "Italian", ["it", "ita", "italian", "italiano"]],
  ["hin", "hi", "Hindi", ["hi", "hin", "hindi"]],
  ["tur", "tr", "Turkish", ["tr", "tur", "turkish", "turkce", "türkçe"]],
  ["pol", "pl", "Polish", ["pl", "pol", "polish", "polski"]],
  ["alb", "sq", "Albanian", ["sq", "alb", "sqi", "albanian", "shqip"]],
  ["kor", "ko", "Korean", ["ko", "kr", "kor", "korean"]],
  ["ind", "id", "Indonesian", ["id", "ind", "indonesian", "bahasa"]],
  ["vie", "vi", "Vietnamese", ["vi", "vie", "vietnamese"]],
  ["tha", "th", "Thai", ["th", "tha", "thai"]],
  ["chi", "zh", "Chinese", ["zh", "chi", "zho", "chinese", "zh-cn", "zh-tw", "zh-hk", "chs", "cht", "mandarin", "cantonese"]],
  ["dut", "nl", "Dutch", ["nl", "dut", "nld", "dutch", "nederlands"]],
  ["swe", "sv", "Swedish", ["sv", "swe", "swedish", "svenska"]],
  ["nor", "no", "Norwegian", ["no", "nb", "nn", "nor", "nob", "norwegian", "norsk"]],
  ["dan", "da", "Danish", ["da", "dan", "danish", "dansk"]],
  ["fin", "fi", "Finnish", ["fi", "fin", "finnish", "suomi"]],
  ["cze", "cs", "Czech", ["cs", "cz", "cze", "ces", "czech"]],
  ["gre", "el", "Greek", ["el", "gr", "gre", "ell", "greek"]],
  ["rum", "ro", "Romanian", ["ro", "rum", "ron", "romanian"]],
  ["hun", "hu", "Hungarian", ["hu", "hun", "hungarian", "magyar"]],
  ["heb", "he", "Hebrew", ["he", "iw", "heb", "hebrew"]],
  ["per", "fa", "Persian", ["fa", "per", "fas", "persian", "farsi"]],
  ["ukr", "uk", "Ukrainian", ["uk", "ukr", "ukrainian"]],
  ["may", "ms", "Malay", ["ms", "may", "msa", "malay"]],
  ["tgl", "tl", "Tagalog", ["tl", "fil", "tgl", "tagalog", "filipino"]],
  ["urd", "ur", "Urdu", ["ur", "urd", "urdu"]],
  ["tam", "ta", "Tamil", ["ta", "tam", "tamil"]],
  ["tel", "te", "Telugu", ["te", "tel", "telugu"]],
  ["mal", "ml", "Malayalam", ["ml", "mal", "malayalam"]],
  ["bul", "bg", "Bulgarian", ["bg", "bul", "bulgarian"]],
  ["hrv", "hr", "Croatian", ["hr", "hrv", "croatian"]],
  ["srp", "sr", "Serbian", ["sr", "srp", "scc", "serbian"]],
  ["slo", "sk", "Slovak", ["sk", "slo", "slk", "slovak"]],
  ["slv", "sl", "Slovenian", ["sl", "slv", "slovenian"]],
  ["est", "et", "Estonian", ["et", "est", "estonian"]],
  ["lav", "lv", "Latvian", ["lv", "lav", "latvian"]],
  ["lit", "lt", "Lithuanian", ["lt", "lit", "lithuanian"]],
  ["amh", "am", "Amharic", ["am", "amh", "amharic"]],
  ["cat", "ca", "Catalan", ["ca", "cat", "catalan"]],
  ["ice", "is", "Icelandic", ["is", "ice", "isl", "icelandic"]],
  ["bos", "bs", "Bosnian", ["bs", "bos", "bosnian"]],
  ["mac", "mk", "Macedonian", ["mk", "mac", "mkd", "macedonian"]]
];

const LANG_LOOKUP = new Map();
for (const [code3, code2, name, aliases] of LANG_DEFS) {
  const entry = { lang: code3, lang2: code2, langName: name };
  LANG_LOOKUP.set(code3, entry);
  LANG_LOOKUP.set(code2, entry);
  LANG_LOOKUP.set(name.toLowerCase(), entry);
  for (const a of aliases) LANG_LOOKUP.set(a.toLowerCase(), entry);
}

function normalizeLang(raw) {
  if (!raw || typeof raw !== "string") return { lang: "und", lang2: "", langName: "Unknown" };
  let cleaned = raw.trim().toLowerCase();
  cleaned = cleaned.replace(/\s*\((sdh|cc|hi|forced|auto|hearing\s*impaired)\)\s*/gi, " ").trim();
  cleaned = cleaned.replace(/\b(sdh|cc|hi|forced)\b/gi, "").trim();
  if (LANG_LOOKUP.has(cleaned)) return LANG_LOOKUP.get(cleaned);
  // Check hyphen/underscore base (e.g. en-US, pt_BR)
  const base = cleaned.split(/[-_\s(/]/)[0];
  if (base && LANG_LOOKUP.has(base)) return LANG_LOOKUP.get(base);
  // Match substring language name
  for (const [, , name, aliases] of LANG_DEFS) {
    const lowName = name.toLowerCase();
    if (cleaned.includes(lowName)) return LANG_LOOKUP.get(lowName);
    for (const a of aliases) {
      if (a.length >= 4 && cleaned.includes(a)) return LANG_LOOKUP.get(a);
    }
  }
  return { lang: "und", lang2: "", langName: raw.trim().slice(0, 24) || "Unknown" };
}

function tryDecodeBase64Token(token) {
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
    if (/^https?:\/\//i.test(decoded) || /\.(srt|vtt|ass|ssa)(\?|#|$)/i.test(decoded) || /\/(srt|vtt|sub|subtitle)/i.test(decoded)) {
      return decoded;
    }
  } catch {}
  return "";
}

function unwrapSubUrl(rawUrl) {
  let cur = rawUrl || "";
  for (let depth = 0; depth < 2; depth++) {
    let next = "";
    try {
      const u = new URL(cur);
      for (const k of ["url", "u", "src", "file", "link", "target", "sub", "path", "data", "id"]) {
        const v = u.searchParams.get(k);
        if (!v) continue;
        if (/^https?:\/\//i.test(v)) { next = v; break; }
        const dec = tryDecodeBase64Token(v);
        if (dec) { next = dec; break; }
      }
      if (!next) {
        const segs = u.pathname.split("/").filter(Boolean);
        for (let i = segs.length - 1; i >= 0; i--) {
          const dec = tryDecodeBase64Token(segs[i]);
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

function isBase64ProxiedSubUrl(url) {
  const inner = unwrapSubUrl(url);
  if (inner === url) return false;
  return SUB_REGEX.test(inner) || /\/(srt|vtt|ass|subtitles?)\//i.test(inner);
}

function extractQualityTag(text) {
  if (!text) return "";
  const parts = [];
  if (/blu-?ray|bdrip|brrip/i.test(text)) parts.push("BluRay");
  else if (/web-?dl/i.test(text)) parts.push("WEB-DL");
  else if (/webrip|web/i.test(text)) parts.push("WEB");
  else if (/hdtv/i.test(text)) parts.push("HDTV");
  else if (/hdrip/i.test(text)) parts.push("HDRip");
  else if (/dvdrip/i.test(text)) parts.push("DVDRip");

  const resM = text.match(/\b(2160p|4k|1080p|720p|480p)\b/i);
  if (resM) parts.push(resM[1].toLowerCase() === "4k" ? "4K" : resM[1].toLowerCase());
  return parts.join(" · ");
}

function cleanDisplaySubName(raw) {
  if (!raw || typeof raw !== "string") return "";
  let s = raw.trim();
  try { s = decodeURIComponent(s); } catch {}
  s = s.replace(/\.(srt|vtt|ass|ssa|sub|gz|zip)$/i, "");
  // Strip pure numeric leading archive ID if real title follows (e.g. 773236_Dark.S01E01...)
  s = s.replace(/^\d{5,10}[_-](?=[A-Za-z])/, "");
  s = s.replace(/\s{2,}/g, " ").trim();
  return s;
}

function looksOpaqueToken(str) {
  if (!str) return true;
  if (/^[a-f0-9]{16,}$/i.test(str)) return true;
  if (/^[A-Za-z0-9+/_=-]{36,}$/.test(str) && !/[.\s]/.test(str)) return true;
  return false;
}

function inferLangFromText(text) {
  if (!text) return { lang: "und", lang2: "", langName: "Unknown" };
  const low = text.toLowerCase();
  if (/\b(bangla|bengali)\b|[._\/-](bn|ben)[._\/-]/i.test(low)) return LANG_LOOKUP.get("ben");
  if (/\benglish\b|[._\/-](en|eng|en-us|en-gb)[._\/-]/i.test(low)) return LANG_LOOKUP.get("eng");
  if (/\barabic\b|[._\/-](ar|ara)[._\/-]/i.test(low)) return LANG_LOOKUP.get("ara");
  if (/\bspanish\b|[._\/-](es|spa)[._\/-]/i.test(low)) return LANG_LOOKUP.get("spa");
  if (/\bfrench\b|[._\/-](fr|fre|fra)[._\/-]/i.test(low)) return LANG_LOOKUP.get("fre");
  if (/\bgerman\b|[._\/-](de|ger|deu)[._\/-]/i.test(low)) return LANG_LOOKUP.get("ger");
  if (/\bportuguese\b|[._\/-](pt|por|pob|pt-br)[._\/-]/i.test(low)) return LANG_LOOKUP.get("por");
  if (/\brussian\b|[._\/-](ru|rus)[._\/-]/i.test(low)) return LANG_LOOKUP.get("rus");
  if (/\bjapanese\b|[._\/-](ja|jpn)[._\/-]/i.test(low)) return LANG_LOOKUP.get("jpn");
  if (/\bitalian\b|[._\/-](it|ita)[._\/-]/i.test(low)) return LANG_LOOKUP.get("ita");
  if (/\bhindi\b|[._\/-](hi|hin)[._\/-]/i.test(low)) return LANG_LOOKUP.get("hin");
  if (/\bturkish\b|[._\/-](tr|tur)[._\/-]/i.test(low)) return LANG_LOOKUP.get("tur");
  if (/\bpolish\b|[._\/-](pl|pol)[._\/-]/i.test(low)) return LANG_LOOKUP.get("pol");
  if (/\balbanian\b|[._\/-](sq|alb|sqi)[._\/-]/i.test(low)) return LANG_LOOKUP.get("alb");
  if (/\bkorean\b|[._\/-](ko|kor)[._\/-]/i.test(low)) return LANG_LOOKUP.get("kor");
  if (/\bindonesian\b|[._\/-](id|ind)[._\/-]/i.test(low)) return LANG_LOOKUP.get("ind");
  if (/\bvietnamese\b|[._\/-](vi|vie)[._\/-]/i.test(low)) return LANG_LOOKUP.get("vie");
  if (/\bthai\b|[._\/-](th|tha)[._\/-]/i.test(low)) return LANG_LOOKUP.get("tha");
  if (/\bchinese\b|[._\/-](zh|chi|zho|zh-cn|zh-tw)[._\/-]/i.test(low)) return LANG_LOOKUP.get("chi");
  if (/\bdutch\b|[._\/-](nl|dut|nld)[._\/-]/i.test(low)) return LANG_LOOKUP.get("dut");
  if (/\bpersian\b|\bfarsi\b|[._\/-](fa|per|fas)[._\/-]/i.test(low)) return LANG_LOOKUP.get("per");
  if (/\bhebrew\b|[._\/-](he|heb)[._\/-]/i.test(low)) return LANG_LOOKUP.get("heb");
  if (/\bukrainian\b|[._\/-](uk|ukr)[._\/-]/i.test(low)) return LANG_LOOKUP.get("ukr");
  if (/\burdu\b|[._\/-](ur|urd)[._\/-]/i.test(low)) return LANG_LOOKUP.get("urd");
  return { lang: "und", lang2: "", langName: "Unknown" };
}

function normalizeSiteSubItem(raw, fallbackReferer, fallbackFrameId) {
  if (!raw || !raw.url || typeof raw.url !== "string") return null;
  const url = raw.url.trim();
  if (!/^https?:\/\//i.test(url)) return null;
  if (SUB_THUMB_SKIP_REGEX.test(url)) return null;

  const innerUrl = unwrapSubUrl(url);
  if (SUB_THUMB_SKIP_REGEX.test(innerUrl)) return null;

  // Extract filename from inner URL first, then outer URL
  let urlFilename = "";
  let urlHost = "";
  try {
    const iu = new URL(innerUrl);
    urlHost = iu.hostname;
    const parts = iu.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || "";
    if (last && !looksOpaqueToken(last)) {
      urlFilename = cleanDisplaySubName(last);
    }
  } catch {}

  if (!urlFilename) {
    try {
      const ou = new URL(url);
      urlHost = urlHost || ou.hostname;
      const parts = ou.pathname.split("/").filter(Boolean);
      const last = parts[parts.length - 1] || "";
      if (last && !looksOpaqueToken(last)) {
        urlFilename = cleanDisplaySubName(last);
      }
    } catch {}
  }

  let langInfo = normalizeLang(raw.lang || "");
  let langConfidence = langInfo.lang !== "und" ? "explicit" : "none";
  if (langInfo.lang === "und" && raw.label) {
    const fromLabel = normalizeLang(raw.label);
    if (fromLabel.lang !== "und") {
      langInfo = fromLabel;
      langConfidence = "explicit";
    }
  }
  if (langInfo.lang === "und") {
    // Only infer language from the decoded clean filename or decoded non-proxy path — NEVER from raw Base64 proxy tokens!
    const safeInferSource = innerUrl !== url ? `${urlFilename} ${innerUrl}` : urlFilename;
    langInfo = inferLangFromText(safeInferSource);
    if (langInfo.lang !== "und") langConfidence = "inferred";
  }

  const rawLabelClean = cleanDisplaySubName(raw.label || "");
  const labelIsJustLang = rawLabelClean && (normalizeLang(rawLabelClean).langName.toLowerCase() === rawLabelClean.toLowerCase() || rawLabelClean.length <= 3);

  let name = "";
  if (rawLabelClean && !labelIsJustLang && !looksOpaqueToken(rawLabelClean)) {
    name = rawLabelClean;
  } else if (urlFilename && !looksOpaqueToken(urlFilename)) {
    name = urlFilename;
  } else if (rawLabelClean && !looksOpaqueToken(rawLabelClean)) {
    name = rawLabelClean;
  } else if (langInfo.lang !== "und") {
    name = `${langInfo.langName} Subtitle`;
  } else {
    name = urlHost ? `Subtitle (${urlHost})` : "Site Subtitle";
  }

  let format = (raw.format || "").toLowerCase().replace(/^\./, "");
  if (!format) {
    const extM = (innerUrl + " " + url).match(/\.(srt|vtt|ass|ssa|m3u8)(\?|#|$)/i);
    if (extM) format = extM[1].toLowerCase() === "m3u8" ? "hls" : extM[1].toLowerCase();
  }
  if (!format) format = "srt";

  const qualityTag = raw.qualityTag || extractQualityTag(`${name} ${urlFilename}`);
  const hi = Boolean(raw.hi || /\b(sdh|hi|cc|hearing[\s._-]*impaired)\b/i.test(`${raw.label || ""} ${name}`));
  const dedupeKey = innerUrl !== url ? innerUrl.toLowerCase() : url.toLowerCase();

  return {
    url,
    innerUrl: innerUrl !== url ? innerUrl : "",
    dedupeKey,
    name,
    lang: langInfo.lang,
    lang2: langInfo.lang2,
    langName: langInfo.langName,
    langConfidence,
    format,
    qualityTag,
    hi,
    originType: raw.originType || "network",
    active: Boolean(raw.active),
    frameId: typeof raw.frameId === "number" ? raw.frameId : (typeof fallbackFrameId === "number" ? fallbackFrameId : -1),
    referer: raw.referer || fallbackReferer || "",
    ts: Date.now()
  };
}

function mergeSiteSubs(state, incomingItems) {
  if (!Array.isArray(incomingItems) || incomingItems.length === 0) return false;
  if (!Array.isArray(state.subs)) state.subs = [];

  let changed = false;
  const byUrl = new Map();
  const byDedupe = new Map();
  for (const s of state.subs) {
    if (!s || !s.url) continue;
    byUrl.set(s.url, s);
    if (s.dedupeKey) byDedupe.set(s.dedupeKey, s);
  }

  for (const item of incomingItems) {
    if (!item || !item.url) continue;
    const existing = byUrl.get(item.url) || (item.dedupeKey ? byDedupe.get(item.dedupeKey) : null);
    if (existing) {
      let itemChanged = false;
      existing.ts = item.ts;
      if (item.active && !existing.active) { existing.active = true; itemChanged = true; }
      if (item.referer && !existing.referer) { existing.referer = item.referer; itemChanged = true; }
      if (item.frameId >= 0 && existing.frameId < 0) { existing.frameId = item.frameId; itemChanged = true; }
      const canUpgradeLang = item.lang !== "und" && (
        !existing.lang ||
        existing.lang === "und" ||
        (item.langConfidence === "explicit" && existing.langConfidence !== "explicit")
      );
      if (canUpgradeLang) {
        existing.lang = item.lang;
        existing.lang2 = item.lang2;
        existing.langName = item.langName;
        existing.langConfidence = item.langConfidence || "explicit";
        itemChanged = true;
      }
      // Prefer richer non-generic release name
      const existingGeneric = !existing.name || /^Subtitle\b|^Site Subtitle$|Subtitle$/i.test(existing.name) || looksOpaqueToken(existing.name);
      const incomingGeneric = !item.name || /^Subtitle\b|^Site Subtitle$|Subtitle$/i.test(item.name) || looksOpaqueToken(item.name);
      if (!incomingGeneric && (existingGeneric || (item.originType === "catalog" && item.name.length > existing.name.length))) {
        existing.name = item.name;
        itemChanged = true;
      }
      if (item.qualityTag && !existing.qualityTag) { existing.qualityTag = item.qualityTag; itemChanged = true; }
      if (item.hi && !existing.hi) { existing.hi = true; itemChanged = true; }
      if (item.format && existing.format === "srt" && item.format !== "srt") { existing.format = item.format; itemChanged = true; }
      if (itemChanged) changed = true;
    } else {
      state.subs.push(item);
      byUrl.set(item.url, item);
      if (item.dedupeKey) byDedupe.set(item.dedupeKey, item);
      changed = true;
    }
  }

  if (state.subs.length > MAX_SITE_SUBS) {
    // Keep active and richest catalog items first
    state.subs.sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0) || (b.ts || 0) - (a.ts || 0));
    state.subs = state.subs.slice(0, MAX_SITE_SUBS);
  }
  return changed;
}

function getTabKey(tabId) {
  return `tab_${tabId}`;
}

function getHeader(headers, name) {
  if (!Array.isArray(headers)) return "";
  const lower = name.toLowerCase();
  const found = headers.find((h) => h.name && h.name.toLowerCase() === lower);
  return found && found.value ? found.value : "";
}

function getOrigin(url) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

function pruneReqMeta() {
  if (reqMeta.size <= MAX_REQ_META) return;
  const excess = reqMeta.size - MAX_REQ_META;
  let removed = 0;
  for (const key of reqMeta.keys()) {
    reqMeta.delete(key);
    removed++;
    if (removed >= excess) break;
  }
}

function detectKind(url, contentType) {
  const lower = (url || "").toLowerCase();
  const ct = (contentType || "").toLowerCase();

  if (lower.includes(".m3u8") || /mpegurl/.test(ct)) {
    if (MASTER_REGEX.test(url)) return "MASTER";
    if (!VARIANT_REGEX.test(url) && !AUDIO_ONLY_REGEX.test(url)) return "MASTER";
    return "HLS";
  }
  if (lower.includes(".mpd") || /dash\+xml/.test(ct)) return "DASH";
  if (lower.includes(".mkv") || /x-matroska/.test(ct)) return "MKV";
  if (lower.includes(".webm") || /video\/webm/.test(ct)) return "WEBM";
  if (lower.includes(".mp4") || lower.includes(".mov") || /video\/(mp4|quicktime)/.test(ct)) return "MP4";
  return "VIDEO";
}

function extractQuality(url) {
  const m = (url || "").match(/(?:^|[^0-9])(2160|1440|1080|720|480|360|240)p?(?:[^0-9]|$)/i);
  if (!m) return "";
  return `${m[1]}p`;
}

function classifyStream(url, contentType, sizeBytes) {
  const kind = detectKind(url, contentType);
  const quality = extractQuality(url);
  const isAudio = AUDIO_ONLY_REGEX.test(url);
  const isDirectVideo = kind === "MP4" || kind === "WEBM" || kind === "MKV" || kind === "VIDEO";
  const isSmallDirect = isDirectVideo && sizeBytes > 0 && sizeBytes < 2 * 1024 * 1024;
  const isJunk = JUNK_REGEX.test(url) || isSmallDirect;

  let score = 0;
  if (kind === "MASTER") score += 120;
  else if (kind === "HLS") score += 60;
  else if (kind === "DASH") score += 50;
  else if (kind === "MKV") score += 35;
  else if (kind === "MP4" || kind === "WEBM") score += 25;
  else score += 15;

  if (isDirectVideo) {
    if (sizeBytes >= 50 * 1024 * 1024) score += 70;
    else if (sizeBytes >= 10 * 1024 * 1024) score += 35;
  }

  if (quality === "2160p") score += 14;
  else if (quality === "1440p") score += 12;
  else if (quality === "1080p") score += 10;
  else if (quality === "720p") score += 6;

  if (kind === "HLS" && VARIANT_REGEX.test(url)) score -= 25;
  if (isAudio) score -= 100;
  if (isJunk) score -= 100;

  return { kind, quality, isAudio, isJunk, score };
}

async function getTabState(tabId) {
  const key = getTabKey(tabId);
  const data = await chrome.storage.session.get(key);
  return data[key] || { streams: [], subs: [], pageUrl: "" };
}

async function saveTabState(tabId, state) {
  const key = getTabKey(tabId);
  await chrome.storage.session.set({ [key]: state });
  const visibleCount = state.streams.filter((s) => !s.isAudio && !s.isJunk).length;
  const count = visibleCount > 0 ? visibleCount : state.streams.length;
  try {
    await chrome.action.setBadgeText({
      tabId,
      text: count > 0 ? String(count) : ""
    });
    if (count > 0) {
      await chrome.action.setBadgeBackgroundColor({
        tabId,
        color: "#16a34a"
      });
    }
  } catch {
    // Tab may have closed
  }
}

// Serialize concurrent writes per tab
const writeQueues = new Map();
function enqueueTabUpdate(tabId, updater) {
  const prev = writeQueues.get(tabId) || Promise.resolve();
  const next = prev
    .then(async () => {
      const state = await getTabState(tabId);
      const changed = updater(state);
      if (changed) {
        await saveTabState(tabId, state);
      }
    })
    .catch(() => {});
  writeQueues.set(tabId, next);
  return next;
}

function recordStream(tabId, frameId, url, referer, origin, contentType, sizeBytes, hint) {
  enqueueTabUpdate(tabId, (state) => {
    const now = Date.now();
    const applyHint = (meta) => {
      if (!hint || typeof hint !== "object") return meta;
      if (hint.kind === "MASTER") {
        meta.kind = "MASTER";
        meta.score = Math.max(meta.score, 130);
      } else if (hint.kind === "DASH" && meta.kind === "VIDEO") {
        meta.kind = "DASH";
        meta.score = Math.max(meta.score, 90);
      } else if (hint.kind === "HLS" && meta.kind === "VIDEO") {
        meta.kind = "HLS";
        meta.score = Math.max(meta.score, 70);
      }
      if (hint.quality && !meta.quality) meta.quality = hint.quality;
      return meta;
    };

    const existing = state.streams.find((s) => s.url === url);
    if (existing) {
      existing.ts = now;
      if (typeof frameId === "number" && frameId >= 0) existing.frameId = frameId;
      if (!existing.referer && referer) existing.referer = referer;
      if (!existing.origin && origin) existing.origin = origin;
      if (sizeBytes > 0 && (!existing.sizeBytes || sizeBytes > existing.sizeBytes)) {
        existing.sizeBytes = sizeBytes;
      }
      if (contentType && !existing.contentType) {
        existing.contentType = contentType;
      }
      const meta = applyHint(classifyStream(existing.url, existing.contentType || contentType, existing.sizeBytes || 0));
      if (existing.kind === "MASTER" && meta.kind !== "MASTER") {
        meta.kind = "MASTER";
        meta.score = Math.max(meta.score, 130);
      }
      existing.kind = meta.kind;
      existing.quality = meta.quality || existing.quality;
      existing.isAudio = meta.isAudio;
      existing.isJunk = meta.isJunk;
      existing.score = Math.max(existing.score || 0, meta.score);
      state.streams.sort((a, b) => b.score - a.score || b.ts - a.ts);
      return true;
    }

    const meta = applyHint(classifyStream(url, contentType, sizeBytes));
    state.streams.push({
      url,
      frameId: typeof frameId === "number" ? frameId : -1,
      referer,
      origin,
      contentType: contentType || "",
      sizeBytes: sizeBytes || 0,
      kind: meta.kind,
      quality: meta.quality,
      isAudio: meta.isAudio,
      isJunk: meta.isJunk,
      score: meta.score,
      ts: now
    });
    state.streams.sort((a, b) => b.score - a.score || b.ts - a.ts);
    if (state.streams.length > 40) state.streams = state.streams.slice(0, 40);
    return true;
  });
}

function recordSub(tabId, frameId, url, referer, contentType) {
  let fmt = "";
  if (contentType) {
    if (contentType.includes("vtt")) fmt = "vtt";
    else if (contentType.includes("ssa") || contentType.includes("ass")) fmt = "ass";
    else if (contentType.includes("subrip")) fmt = "srt";
  }
  const normalized = normalizeSiteSubItem({
    url,
    format: fmt,
    referer,
    frameId,
    originType: "network",
    active: true
  }, referer, frameId);
  if (!normalized) return;

  enqueueTabUpdate(tabId, (state) => mergeSiteSubs(state, [normalized]));
}

function clearStaleFrameStreams(tabId, frameId, newFrameUrl) {
  if (!frameId || frameId <= 0 || !newFrameUrl) return;
  let newBase = "";
  try {
    const u = new URL(newFrameUrl);
    newBase = `${u.origin}${u.pathname}`;
  } catch {
    return;
  }

  enqueueTabUpdate(tabId, (state) => {
    const beforeStreams = state.streams.length;
    const beforeSubs = state.subs.length;

    const shouldDrop = (item) => {
      if (item.frameId !== frameId) return false;
      if (!item.referer) return true;
      try {
        const ru = new URL(item.referer);
        return `${ru.origin}${ru.pathname}` !== newBase;
      } catch {
        return true;
      }
    };

    state.streams = state.streams.filter((s) => !shouldDrop(s));
    state.subs = state.subs.filter((s) => !shouldDrop(s));
    return state.streams.length !== beforeStreams || state.subs.length !== beforeSubs;
  });
}

chrome.webRequest.onBeforeSendHeaders.addListener(
  (details) => {
    if (details.tabId < 0) return;
    const url = details.url || "";
    if (!url.startsWith("http")) return;

    // Auto-clear stale streams when an embedded player iframe navigates to a different server/episode
    if (details.type === "sub_frame" && details.frameId > 0) {
      clearStaleFrameStreams(details.tabId, details.frameId, url);
      return;
    }

    const referer = getHeader(details.requestHeaders, "referer") || details.initiator || "";
    const origin = getHeader(details.requestHeaders, "origin") || (referer ? getOrigin(referer) : "");

    if (details.requestId) {
      reqMeta.set(details.requestId, { referer, origin, ts: Date.now() });
      pruneReqMeta();
    }

    if (AD_SKIP_REGEX.test(url) || SEGMENT_SKIP_REGEX.test(url)) return;

    const isStream = STREAM_REGEX.test(url);
    const isSub = !isStream && !SUB_THUMB_SKIP_REGEX.test(url) && (SUB_REGEX.test(url) || isBase64ProxiedSubUrl(url));
    if (!isStream && !isSub) return;

    if (isStream) {
      recordStream(details.tabId, details.frameId, url, referer, origin, "", 0);
    } else if (isSub) {
      recordSub(details.tabId, details.frameId, url, referer, "");
    }
  },
  { urls: ["<all_urls>"] },
  ["requestHeaders", "extraHeaders"]
);

chrome.webRequest.onHeadersReceived.addListener(
  (details) => {
    if (details.tabId < 0) return;
    const url = details.url || "";
    if (!url.startsWith("http")) return;
    if (AD_SKIP_REGEX.test(url) || SEGMENT_SKIP_REGEX.test(url)) return;

    const contentType = getHeader(details.responseHeaders, "content-type").split(";")[0].trim().toLowerCase();
    if (contentType && SKIP_MIME_REGEX.test(contentType)) return;

    const rawLen = getHeader(details.responseHeaders, "content-length");
    const sizeBytes = rawLen && /^\d+$/.test(rawLen.trim()) ? parseInt(rawLen.trim(), 10) : 0;

    const isStream = STREAM_REGEX.test(url) || (contentType && STREAM_MIME_REGEX.test(contentType));
    const isSub = !isStream && !SUB_THUMB_SKIP_REGEX.test(url) && (
      SUB_REGEX.test(url) ||
      (contentType && SUB_MIME_REGEX.test(contentType)) ||
      isBase64ProxiedSubUrl(url)
    );
    if (!isStream && !isSub) return;

    const meta = (details.requestId && reqMeta.get(details.requestId)) || {};
    const referer = meta.referer || details.initiator || "";
    const origin = meta.origin || (referer ? getOrigin(referer) : "");

    if (isStream) {
      recordStream(details.tabId, details.frameId, url, referer, origin, contentType, sizeBytes);
    } else if (isSub) {
      recordSub(details.tabId, details.frameId, url, referer, contentType);
    }
  },
  { urls: ["<all_urls>"] },
  ["responseHeaders", "extraHeaders"]
);

function cleanupReq(details) {
  if (details && details.requestId) {
    reqMeta.delete(details.requestId);
  }
}
chrome.webRequest.onCompleted.addListener(cleanupReq, { urls: ["<all_urls>"] });
chrome.webRequest.onErrorOccurred.addListener(cleanupReq, { urls: ["<all_urls>"] });

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url) {
    chrome.storage.session.remove(`${getTabKey(tabId)}_locked`).catch(() => {});
    enqueueTabUpdate(tabId, (state) => {
      state.streams = [];
      state.subs = [];
      state.pageUrl = changeInfo.url;
      return true;
    });
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.storage.session.remove([getTabKey(tabId), `${getTabKey(tabId)}_locked`]).catch(() => {});
  writeQueues.delete(tabId);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.action === "clearTab" && typeof msg.tabId === "number") {
    enqueueTabUpdate(msg.tabId, (state) => {
      state.streams = [];
      state.subs = [];
      return true;
    }).finally(() => {
      try { sendResponse({ ok: true }); } catch {}
    });
    return true;
  }

  if (msg && msg.action === "recordSiteSubs" && Array.isArray(msg.subs)) {
    const tabId = typeof msg.tabId === "number"
      ? msg.tabId
      : (sender && sender.tab && typeof sender.tab.id === "number" ? sender.tab.id : -1);
    if (tabId < 0) return false;
    const frameId = sender && typeof sender.frameId === "number" ? sender.frameId : -1;
    const fallbackRef = (typeof msg.frameUrl === "string" && msg.frameUrl) || (sender && sender.url) || "";
    const normalized = [];
    for (const raw of msg.subs.slice(0, 1000)) {
      const item = normalizeSiteSubItem(raw, fallbackRef, frameId);
      if (item) normalized.push(item);
    }
    if (normalized.length > 0) {
      enqueueTabUpdate(tabId, (state) => mergeSiteSubs(state, normalized));
    }
    return false;
  }

  if (msg && msg.action === "recordSiteStreams" && Array.isArray(msg.streams)) {
    const tabId = typeof msg.tabId === "number"
      ? msg.tabId
      : (sender && sender.tab && typeof sender.tab.id === "number" ? sender.tab.id : -1);
    if (tabId < 0) return false;
    const frameId = sender && typeof sender.frameId === "number" ? sender.frameId : -1;
    const fallbackRef = (typeof msg.frameUrl === "string" && msg.frameUrl) || (sender && sender.url) || "";
    for (const raw of msg.streams.slice(0, 30)) {
      if (!raw || typeof raw.url !== "string" || !/^https?:\/\//i.test(raw.url)) continue;
      if (AD_SKIP_REGEX.test(raw.url) || SEGMENT_SKIP_REGEX.test(raw.url)) continue;
      const ref = (typeof raw.referer === "string" && raw.referer) || fallbackRef;
      const ori = (typeof raw.origin === "string" && raw.origin) || (ref ? getOrigin(ref) : "");
      const kind = typeof raw.kind === "string" ? raw.kind.toUpperCase() : "";
      const ct = (kind === "MASTER" || kind === "HLS")
        ? "application/vnd.apple.mpegurl"
        : (kind === "DASH" ? "application/dash+xml" : "");
      recordStream(tabId, frameId, raw.url, ref, ori, ct, 0, {
        kind,
        quality: typeof raw.quality === "string" ? raw.quality : ""
      });
    }
    return false;
  }

  return false;
});

// --- Global Helpers for Alt+P Hotkey & Right-Click Context Menu ---
function encodeBase64Url(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function recordWatchHistory(entry) {
  if (!entry || !entry.url) return;
  try {
    const data = await chrome.storage.local.get({ watchHistory: [] });
    const list = Array.isArray(data.watchHistory) ? data.watchHistory : [];
    const filtered = list.filter((item) => item && item.url !== entry.url);
    filtered.unshift({
      url: entry.url,
      mode: entry.mode || "stream",
      referer: entry.referer || "",
      origin: entry.origin || "",
      title: entry.title || entry.url,
      ts: Date.now()
    });
    await chrome.storage.local.set({ watchHistory: filtered.slice(0, 10) });
  } catch {}
}

function cleanQuickTitle(raw) {
  let t = (raw || "").trim();
  t = t.replace(/^\(\d+\)\s*/, "");
  t = t.replace(/\s+[\|\-\u2013\u2014]\s+[^\|\-\u2013\u2014]{2,40}$/, "");
  t = t.replace(/^\s*watch\s+/i, "");
  t = t.replace(/\s{2,}/g, " ").trim();
  return t;
}

async function triggerLaunchInTab(tabId, payload, autoPause) {
  const b64 = encodeBase64Url(payload);
  const uri = `mpvplay://open?d=${b64}`;
  try {
    await chrome.scripting.executeScript({
      target: { tabId, allFrames: false },
      func: (launchUri, shouldPause) => {
        if (shouldPause) {
          document.querySelectorAll("video, audio").forEach((el) => {
            try { el.pause(); } catch {}
          });
        }
        const a = document.createElement("a");
        a.href = launchUri;
        a.style.display = "none";
        document.documentElement.appendChild(a);
        a.click();
        setTimeout(() => { try { a.remove(); } catch {} }, 500);
      },
      args: [uri, Boolean(autoPause)]
    });
    if (autoPause) {
      await chrome.scripting.executeScript({
        target: { tabId, allFrames: true },
        func: () => {
          document.querySelectorAll("video, audio").forEach((el) => {
            try { el.pause(); } catch {}
          });
        }
      }).catch(() => {});
    }
  } catch {}
}

function pickBestSiteSub(subs, subLang) {
  if (!Array.isArray(subs) || subs.length === 0) return null;
  const want = (subLang || "dual").toLowerCase();
  const score = (s) => {
    let sc = 0;
    const lang = (s.lang || "und").toLowerCase();
    if (want === "dual") {
      if (lang === "ben") sc += 45;
      else if (lang === "eng") sc += 40;
    } else if (lang === want) {
      sc += 45;
    } else if (lang === "eng") {
      sc += 15;
    }
    if (s.active) sc += 15;
    if (s.format === "srt") sc += 6;
    else if (s.format === "vtt") sc += 4;
    else if (s.format === "ass") sc += 3;
    if (s.qualityTag && /web|bluray/i.test(s.qualityTag)) sc += 3;
    if (s.hi) sc -= 2;
    return sc;
  };
  const ranked = [...subs].sort((a, b) => score(b) - score(a) || (b.ts || 0) - (a.ts || 0));
  return ranked[0] || null;
}

async function quickLaunchForTab(tab, override) {
  if (!tab || !tab.id) return;
  const prefs = await chrome.storage.local.get({
    player: "mpv",
    subLang: "dual",
    autoSub: true,
    autoPause: true,
    reuseMpv: false,
    ytdlMaxHeight: "1080",
    subdlKey: "",
    wyzieKey: ""
  });

  const state = await getTabState(tab.id);
  const mainStreams = (state.streams || []).filter((s) => !s.isAudio && !s.isJunk);
  const topStream = mainStreams.length > 0 ? mainStreams[0] : (state.streams && state.streams[0]) || null;

  let targetUrl = "";
  let mode = "stream";
  let referer = "";
  let origin = "";

  if (override && override.url) {
    targetUrl = override.url;
    mode = override.mode || "page";
    referer = override.referer || "";
    origin = override.origin || (referer ? getOrigin(referer) : "");
  } else if (topStream && topStream.url) {
    targetUrl = topStream.url;
    mode = "stream";
    referer = topStream.referer || tab.url || "";
    origin = topStream.origin || (referer ? getOrigin(referer) : "");
  } else if (tab.url && /^https?:\/\//i.test(tab.url)) {
    targetUrl = tab.url;
    mode = "page";
  } else {
    return;
  }

  const title = cleanQuickTitle((override && override.title) || tab.title || "");
  const bestSub = mode === "stream" ? pickBestSiteSub(state.subs, prefs.subLang) : null;
  const payload = {
    url: targetUrl,
    mode,
    action: prefs.reuseMpv ? "replace" : "new",
    ytdlMaxHeight: parseInt(prefs.ytdlMaxHeight, 10) || 1080,
    referer,
    origin,
    title,
    season: 0,
    episode: 0,
    subUrl: bestSub ? bestSub.url : "",
    subName: bestSub ? bestSub.name : "",
    siteSubLang: bestSub && bestSub.lang && bestSub.lang !== "und" ? bestSub.lang : "",
    siteSubReferer: bestSub && bestSub.referer ? bestSub.referer : "",
    subLang: prefs.subLang,
    autoSub: Boolean(prefs.autoSub),
    player: prefs.player || "mpv"
  };
  if (prefs.subdlKey) payload.subdlKey = prefs.subdlKey;
  if (prefs.wyzieKey) payload.wyzieKey = prefs.wyzieKey;

  await recordWatchHistory({ url: targetUrl, mode, referer, origin, title });
  await triggerLaunchInTab(tab.id, payload, prefs.autoPause);
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "play-link-mpv",
      title: "Web to External Play",
      contexts: ["link", "video", "page"]
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== "play-link-mpv" || !tab) return;
  if (info.linkUrl && /^https?:\/\//i.test(info.linkUrl)) {
    quickLaunchForTab(tab, { url: info.linkUrl, mode: "page", title: info.selectionText || "" });
  } else if (info.srcUrl && /^https?:\/\//i.test(info.srcUrl)) {
    const ref = info.frameUrl || info.pageUrl || tab.url || "";
    quickLaunchForTab(tab, { url: info.srcUrl, mode: "stream", referer: ref, origin: ref ? getOrigin(ref) : "" });
  } else {
    quickLaunchForTab(tab, null);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "quick-play-mpv") return;
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tabs && tabs[0]) {
    quickLaunchForTab(tabs[0], null);
  }
});
